---
title: Generics
lead: Some functions work for every type but still promise something. Whatever kind of thing goes in, the same kind comes out. Generics let you write that promise down.
docs: "Type parameter lists | https://docs.python.org/3/reference/compound_stmts.html#type-parameter-lists; Generics in typing | https://docs.python.org/3/library/typing.html#generics; mypy: Generics | https://mypy.readthedocs.io/en/stable/generics.html"
---
::: strip
```scene alt="A machine called first. Three apples go in, one apple comes out."
ground(204); machine(112,96,92,62,'first'); [0,1,2].forEach(i=>ring(28+i*24,127,9,9,{fill:'r'})); ring(256,127,11,11,{fill:'r'}); arrow([222,127],[240,127]); person(292,202,{who:'om',look:'l',k:.9,mood:'happy'}); text(158,184,'apples in, apple out',{size:14.5})
```
Put apples into `first`, and you get an apple.

```scene alt="The same machine with three keys going in, and one key coming out."
ground(204); machine(112,96,92,62,'first'); [0,1,2].forEach(i=>key(14+i*30,124,.8)); key(234,126,1.05); person(292,202,{who:'tara',look:'l',k:.8,mood:'happy'}); text(158,184,'keys in, key out',{size:14.5})
```
Put keys into the **same** machine, and you get a key.

```scene alt="The plan of the machine on paper: list of T goes in, T comes out. Asha explains that T stands for whatever type it is."
ground(204); paper(22,78,176,58,'def first[T](\n  items: list[T]) -> T',{size:12}); person(258,202,{who:'asha',look:'l',pose:'point',mood:'happy',say:'T is any type,\nbut the same one.'})
```
The plan says so with a letter: a list of `T` goes in, a `T` comes out.
:::

## A type with a blank in it

You could write `items: list[Any]` and `-> Any`. Then the checker would forget what comes out. A **type parameter** in square brackets keeps the connection:

```python plain file=first.py
def first[T](items: list[T]) -> T:
    return items[0]

name = first(["Asha", "Om"])
number = first([3, 5])
reveal_type(name)
reveal_type(number)
print(name.upper(), number + 1)
```

`reveal_type` is a question to the checker: "what do you think this is?"

```sh run with=first.py
$ mypy first.py
```

mypy filled in the blank twice: once with `str`, once with `int`. Nobody had to say so.

This syntax needs Python 3.12 or newer. In older code you will see `T = TypeVar("T")` instead. It means the same.

## A class with a blank

```python run type
class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)


plates = Stack[str]()
plates.push("blue plate")
plates.push("red plate")
print(plates.pop(), len(plates))
```

`Stack[str]` is a stack of texts, for the checker. With `plates.push(5)`, mypy would complain and Python would not.

## Not every type will do

Sometimes `T` must be able to do something. A **bound** says what at least:

```python plain file=largest.py
from typing import Protocol

class HasPrice(Protocol):
    @property
    def price(self) -> float: ...

class Tea:
    price = 20.0

class Stone:
    weight = 3

def dearest[T: HasPrice](items: list[T]) -> T:
    return max(items, key=lambda item: item.price)

print(dearest([Tea(), Tea()]).price)
dearest([Stone()])
```

```sh run with=largest.py exit=1
$ mypy largest.py
```

`T: HasPrice` reads: any type that has a price. The [protocol](@protocols) describes the ability, and the bound asks for it.

Two more pieces you will meet:

- `def pair[K, V](key: K, value: V) -> tuple[K, V]` uses two blanks that need not be the same.
- `type Table[T] = dict[str, list[T]]` is an alias with a blank. `Table[int]` is then a dict of lists of numbers.

For a method that returns the object itself, there is `Self`. It stays right in subclasses too:

```python run
from typing import Self

class Query:
    def __init__(self) -> None:
        self.parts: list[str] = []

    def where(self, text: str) -> Self:
        self.parts.append(text)
        return self

print(Query().where("city = Pune").where("age > 18").parts)
```

::: predict Will mypy accept this call?
```python plain
def same[T](a: T, b: T) -> list[T]:
    return [a, b]

numbers: list[int] = same(1, "two")
```
---
No. The result must be a `list[int]`, so `T` is `int`, and "two" is not an `int`. Without the hint on `numbers`, mypy would look for a type that covers both, and find one: `object`.
:::

::: trap A blank that is used only once
`def show[T](item: T) -> None` has a type parameter that connects nothing. `item: object` says the same thing more plainly. Use generics when a type appears at least **twice**: in two arguments, or in an argument and the result.
:::

::: exercise last_or
Write `last_or(items, default)` that returns the last item, or the default for an empty list. The default has the same type as the items.
---
```python run
def last_or[T](items: list[T], default: T) -> T:
    return items[-1] if items else default

print(last_or(["tea", "milk"], "water"))
print(last_or([], 0))
```
`T` appears three times and ties them all together.
:::

::: quiz What does `def f[T: Animal](x: T) -> T` promise that `def f(x: Animal) -> Animal` does not?
- [ ] That `x` is an animal
- [x] That you get back the same kind you gave: a `Dog` for a `Dog`
- [ ] That Python checks the type while running
---
With the plain version, the checker only knows "some animal" afterwards, and you could not call `bark()` on the result.
:::

::: recap
- `def f[T](x: list[T]) -> T` connects what goes in with what comes out.
- `class Stack[T]` is a container for one kind of thing.
- `[T: Something]` allows only types that fit `Something`.
- `Self` is the return type of a method that returns its own object.
:::
