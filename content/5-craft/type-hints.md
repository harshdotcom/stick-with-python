---
title: Type hints
lead: A type hint is a label that says what belongs in a name. Python does not check it. A second tool does, before the program ever runs.
docs: "typing | https://docs.python.org/3/library/typing.html; mypy: type hints cheat sheet | https://mypy.readthedocs.io/en/stable/cheat_sheet_py3.html"
---
::: strip
```scene alt="Two boxes with the labels name str and age int. Asha puts the word Om into the first one."
ground(204); const a=person(58,202,{who:'asha',look:'r',pose:'give',mood:'happy'}); held(a,'"Om"',{dx:14,size:13}); crate(150,150,64,52,'name:\nstr',{mono:true,size:13}); crate(238,150,64,52,'age:\nint',{mono:true,size:13})
```
A hint is a label on the box: here goes text, there goes a whole number.

```scene alt="Py puts the word nine into the box labelled age int and does not look at the label."
ground(204); const p=person(110,202,{who:'py',look:'r',pose:'give',mood:'calm'}); held(p,'"nine"',{dx:16,size:13,fill:'r'}); crate(214,150,72,52,'age: int',{mono:true,size:13}); text(160,46,'Py does not read the labels',{size:15,c:'soft'})
```
When the program runs, Py ignores the labels. The wrong thing goes in, and the trouble comes later.

```scene alt="Dev with a magnifier checks the program on paper and points at the wrong line before Py gets it."
ground(204); paper(28,104,120,78,'age = 9\nage = "nine"',{hl:2,size:13}); glass(124,140,13); person(208,202,{who:'dev',look:'l',pose:'point',mood:'oh',say:'Stop: not an int!'}); person(286,202,{who:'py',look:'l',k:.72,mood:'calm'})
```
A **type checker** reads the labels in advance, without running anything, and finds the mistake.
:::

## Writing them

```python run type
def greet(name: str, times: int = 1) -> str:
    return " ".join(["Hello", name]) * times

message: str = greet("Asha")
print(message)
```

After a name comes `: type`. After the brackets of a function comes `-> type`, for what it returns. A function that returns nothing has `-> None`.

| You mean | You write |
| --- | --- |
| a list of numbers | `list[int]` |
| a dict from text to price | `dict[str, float]` |
| a tuple of exactly two | `tuple[str, int]` |
| a tuple of any length | `tuple[int, ...]` |
| text, or nothing at all | `str \| None` |
| a function: int in, text out | `Callable[[int], str]` |
| anything you can loop over | `Iterable[str]` |

`Callable` and `Iterable` come from `collections.abc`. For arguments, ask for as little as you need: a function that only loops should take `Iterable[str]`, and then lists, tuples, sets and generators all fit.

::: predict Does Python stop here?
```python run
def double(n: int) -> int:
    return n * 2

print(double("ha"))
```
---
No. It prints `haha`. Hints change nothing when the program runs. They help people, editors, and the checker you will meet now.
:::

## Let mypy read it

**mypy** is a type checker that you install with pip. Here is a function that sometimes finds nobody:

```python plain file=people.py
ages = {"Asha": 24, "Om": 9}

def age_of(name: str) -> int | None:
    return ages.get(name)

def next_birthday(name: str) -> int:
    return age_of(name) + 1

print(next_birthday("Asha"))
```

The program works for Asha, so a quick test would find nothing wrong. mypy looks at every possible path:

```sh run with=people.py exit=1
$ mypy people.py
```

It is right. For "Ravi" there is no age, and `None + 1` would crash. The cure is to say what should happen then:

```python plain file=people_ok.py hl=7-9
ages = {"Asha": 24, "Om": 9}

def age_of(name: str) -> int | None:
    return ages.get(name)

def next_birthday(name: str) -> int:
    age = age_of(name)
    if age is None:
        raise ValueError(f"no age for {name}")
    return age + 1

print(next_birthday("Asha"))
```

```sh run with=people_ok.py
$ mypy people_ok.py
$ python people_ok.py
```

After the `if`, mypy knows that `age` cannot be `None` any more. This is called **narrowing**. `isinstance` works the same way.

## Say more than str

`Literal` allows only certain values. `TypedDict` describes a dictionary with fixed keys, such as one from a JSON file:

```python plain file=order.py
from typing import Literal, NotRequired, TypedDict

type Size = Literal["small", "large"]

class Order(TypedDict):
    item: str
    size: Size
    note: NotRequired[str]

good: Order = {"item": "tea", "size": "small"}
bad: Order = {"item": "tea", "size": "huge"}
```

```sh run with=order.py exit=1
$ mypy order.py
```

`type Size = ...` gives a long type a short name. For your own data, a [dataclass](@dataclasses) is usually the better choice, because its hints also become the fields of a real object.

::: trap Any switches the checker off
`Any` means "do not check this". A function without hints takes and returns `Any`, so mypy stays silent about it, and the silence spreads. In a new project, start with `mypy --strict`, which also reports missing hints.
:::

::: exercise Label it
Add hints to this function. `prices` maps names to rupees, and the discount may be left out.

`def cheapest(prices, discount=None): ...` returns the name of the cheapest item, or `None` for an empty dict.
---
```python run
def cheapest(prices: dict[str, float], discount: float | None = None) -> str | None:
    if not prices:
        return None
    return min(prices, key=lambda name: prices[name])

print(cheapest({"tea": 20.0, "coffee": 45.0}))
print(cheapest({}))
```
`float` also accepts whole numbers: type checkers let an `int` go wherever a `float` is asked for.
:::

::: quiz Who reads your type hints?
- [x] People, editors and type checkers, and some libraries
- [ ] Python, which refuses values of the wrong type
- [ ] Nobody, they are comments
---
The language itself does not enforce them. But they are kept, so a library can look them up. FastAPI does exactly that: it reads your hints and [checks requests](@path-parameters) with them.
:::

::: recap
- `name: str`, `-> int`, `list[int]`, `str | None`.
- Python does not enforce hints. A checker such as mypy reads them before you run.
- `X | None` forces you to think about "nothing found".
- `Literal`, `TypedDict` and `type` aliases say more than `str` and `dict`.
:::
