---
title: Dataclasses write the boring part
lead: "Most small classes need the same __init__, __repr__ and __eq__. List the fields with their types, add one decorator, and Python writes these methods for you."
docs: "dataclasses | https://docs.python.org/3/library/dataclasses.html"
---
::: strip
```scene alt="Ravi writes the same three methods on a long sheet, tired."
ground(204); person(64,202,{who:'ravi',look:'r',mood:'sad',pose:'point'}); paper(112,42,188,156,'def __init__(...):\n  self.title = title\n  self.pages = pages\ndef __repr__(...):\n  ...\ndef __eq__(...):\n  ...',{size:12})
```
The same methods again and again, for every small class.

```scene alt="Asha writes only the two fields title and pages, and puts a stamp dataclass on top."
ground(204); person(64,202,{who:'asha',look:'r',mood:'happy',pose:'point'}); paper(112,92,188,86,'class Book:\n  title: str\n  pages: int',{size:14}); box(136,56,130,30,'@dataclass',{mono:true,fill:'y',size:15})
```
Write only the **fields**. The stamp `@dataclass` does the rest.

```scene alt="Py runs a machine: a small sheet goes in, and a full class with init, repr and eq comes out."
ground(204); paper(8,112,52,46,3); arrow([64,136],[84,136]); machine(100,104,94,62,'@dataclass',{size:13}); arrow([212,136],[230,136]); cabinet(234,92,[['__init__','g'],['__repr__','g'],['__eq__','g']],{w:80,rh:28}); person(147,102,{who:'py',mood:'happy',k:.62,pose:'cheer'})
```
Python reads your list of fields and writes the methods.
:::

## Fields and one decorator

```python run type hl=4
from dataclasses import dataclass


@dataclass
class Book:
    title: str
    pages: int
    lent: bool = False


a = Book("Panchatantra", 200)
b = Book("Panchatantra", 200)
print(a)
print(a == b)
a.lent = True
print(a == b)
```

A line like `title: str` is a **field**: a name and the type you expect. Fields with a default come last. From these lines Python writes `__init__`, `__repr__` and `__eq__`, the methods from the last lessons. It is an ordinary class in every other way, and you can add methods to it.

::: trap The types are not checked
```python run
from dataclasses import dataclass


@dataclass
class Book:
    title: str
    pages: int


print(Book("Panchatantra", "two hundred"))
```
The types are for people and for tools, as you will see in [type hints](@type-hints). Python itself does not look at them when the program runs.
:::

## A default that is a list

The [default trap](@default-trap) waits here too. Dataclasses notice it and refuse:

```python error=ValueError
from dataclasses import dataclass


@dataclass
class Basket:
    items: list[str] = []
```

Give a **default factory** instead: a function that makes a new value for each object.

```python run hl=7
from dataclasses import dataclass, field


@dataclass
class Basket:
    owner: str
    items: list[str] = field(default_factory=list)


zoya, dev = Basket("Zoya"), Basket("Dev")
zoya.items.append("mango")
print(zoya)
print(dev)
```

## Check and complete: __post_init__

The written `__init__` only stores the values. If you want to check them or work something out, write `__post_init__`. It runs right after.

```python run
from dataclasses import dataclass, field


@dataclass
class Rectangle:
    width: int
    height: int
    area: int = field(init=False)

    def __post_init__(self):
        if self.width <= 0 or self.height <= 0:
            raise ValueError("both sides must be above 0")
        self.area = self.width * self.height


print(Rectangle(4, 3))
```

`init=False` means: this field is not an argument, it is filled in later.

## Frozen: objects that never change

```python error=FrozenInstanceError
from dataclasses import dataclass


@dataclass(frozen=True)
class Point:
    x: int
    y: int


p = Point(3, 4)
p.x = 100
```

`frozen=True` forbids changes, and so the class also gets a safe `__hash__`. Frozen objects can go into sets and serve as keys, as long as the values in them can. To "change" one, make a new one with `replace`:

```python run
from dataclasses import dataclass, replace


@dataclass(frozen=True, order=True, slots=True)
class Point:
    x: int
    y: int


start = Point(3, 4)
end = replace(start, x=10)
print(start, end)
print({start, Point(3, 4)} == {start})
print(sorted([end, start]))
```

| Option | What it gives |
| --- | --- |
| `frozen=True` | no changes after `__init__`, and a hash |
| `order=True` | `<`, `<=`, `>`, `>=`, comparing the fields from first to last |
| `slots=True` | less memory, and no new attributes by mistake |
| `kw_only=True` | all arguments must be named |

::: idea Begin frozen
For a class that is a bundle of values, such as a point, a price or an address, start with `frozen=True`. What cannot change cannot be changed by surprise.
:::

::: predict Which one is first?
```python run
from dataclasses import dataclass


@dataclass(order=True)
class Player:
    points: int
    name: str


print(max(Player(7, "Zoya"), Player(9, "Asha"), Player(9, "Ravi")))
```
---
The fields are compared like a tuple, in the order in which they stand. `points` decides first. Asha and Ravi are level, so the name decides, and `"Ravi"` is greater than `"Asha"`.
:::

::: exercise Something to pay for
Write a frozen dataclass `Item` with a name, a price in rupees and a quantity that is 1 by default. Refuse a negative price. Add a method `cost()`. Then sum the cost of two items.
---
```python run
from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    price: int
    quantity: int = 1

    def __post_init__(self):
        if self.price < 0:
            raise ValueError("a price cannot be below 0")

    def cost(self):
        return self.price * self.quantity


items = [Item("rice", 90, 2), Item("tea", 250)]
print(sum(item.cost() for item in items))
```
`__post_init__` may check in a frozen class. An assignment like `self.price = 0` would be refused there too.
:::

::: quiz When is an ordinary class the better choice?
- [ ] When the class has methods
- [x] When it is about behaviour and hides its values, not a bundle of values
- [ ] When there are more than three fields
---
Dataclasses can have any number of methods and fields. They fit when the values **are** the thing. An open connection or a [guarded tank](@properties) is described by what it does.
:::

::: recap
- `@dataclass` writes `__init__`, `__repr__` and `__eq__` from your fields.
- Use `field(default_factory=list)` for a list, dict or set.
- `__post_init__` checks values or works some out.
- `frozen=True` gives safe objects with a hash. `replace` makes a changed copy.
:::
