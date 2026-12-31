---
title: Enums, a fixed set of choices
lead: "An order is open, paid or sent, and nothing else. An Enum gives each choice a name, and a spelling mistake becomes an error instead of a silent bug."
docs: "enum | https://docs.python.org/3/library/enum.html; Enum guide | https://docs.python.org/3/howto/enum.html"
---
::: strip
```scene alt="Ravi writes payed on a slip. Py compares it with paid and says False. Nobody notices."
ground(204); const p=person(58,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(p,'"payed"',{fill:'r',dx:16}); box(134,72,60,28,'"paid"',{mono:true}); person(262,202,{who:'py',look:'l',mood:'calm',say:'Not equal.',sx:256})
```
A state kept as text. `"payed"` is not `"paid"`, and Py does not complain. The order is never sent.

```scene alt="Three switches with the names OPEN, PAID, SENT on a panel. Asha points at PAID, which is lit."
ground(204); person(56,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); box(116,72,184,92,'',{fill:'w'}); text(208,64,'Status',{size:15}); [['OPEN','s'],['PAID','y'],['SENT','s']].forEach(([t,f],i)=>{ring(146+i*62,108,17,17,{fill:f}); text(146+i*62,148,t,{mono:true,size:13,free:true})})
```
An **Enum** is a panel with a fixed set of switches. You pick one. You cannot type a new one.

```scene alt="Ravi asks for Status.PAYED. Py stops him at once: no such member."
ground(204); person(60,202,{who:'ravi',look:'r',mood:'oh',say:'Status.PAYED',smono:true,ssize:13,sx:66}); person(250,202,{who:'py',look:'l',pose:'stop',mood:'angry',say:'No such one.',sx:246}); cross(156,150)
```
A wrong name stops the program at once, in the line where the mistake is.
:::

## Names for the choices

```python run type
from enum import Enum


class Status(Enum):
    OPEN = "open"
    PAID = "paid"
    SENT = "sent"


order = Status.PAID
print(order)
print(order.name, order.value)
print(order is Status.PAID)
```

`Status.PAID` is a **member**. Each member exists exactly once, so `is` and `==` both work. A member has a `name`, for the code, and a `value`, for the outside world: a file, a database, a web page.

```python error=AttributeError
from enum import Enum


class Status(Enum):
    OPEN = "open"
    PAID = "paid"


print(Status.PAYED)
```

## From a value back to a member

When you read "paid" from a file, call the class with the value. Unknown values are refused, right at the door.

```python run
from enum import Enum


class Status(Enum):
    OPEN = "open"
    PAID = "paid"
    SENT = "sent"


print(Status("paid"))
try:
    Status("lost")
except ValueError as error:
    print(error)

for status in Status:
    print(status.name, end=" ")
print(len(Status))
```

::: trap A member is not its value
```python run
from enum import Enum


class Status(Enum):
    PAID = "paid"


print(Status.PAID == "paid")
print(Status.PAID.value == "paid")
```
That is on purpose: an order status and a piece of text are two different things. Turn text into a member once, when it enters your program, and compare members after that.
:::

## Choices with behaviour

An Enum is a class, so it can have methods. `match` works well with it.

```python run
from enum import Enum, auto


class Light(Enum):
    RED = auto()
    GREEN = auto()
    YELLOW = auto()

    def next(self):
        match self:
            case Light.RED:
                return Light.GREEN
            case Light.GREEN:
                return Light.YELLOW
            case Light.YELLOW:
                return Light.RED


light = Light.RED
for _ in range(4):
    print(light.name, end=" ")
    light = light.next()
print()
print(Light.RED.value, Light.YELLOW.value)
```

`auto()` gives the values 1, 2, 3 for you. Use it when only the names matter.

## Two useful relatives

`StrEnum` members **are** texts. They compare equal to text and print as text, which helps with JSON and web pages. With `auto()`, the value is the name in small letters.

`Flag` members can be combined with `|`, for choices of which several may be on.

```python run
from enum import Flag, StrEnum, auto


class Size(StrEnum):
    SMALL = auto()
    LARGE = auto()


class Right(Flag):
    READ = auto()
    WRITE = auto()
    DELETE = auto()


print(Size.SMALL, Size.SMALL == "small")
om = Right.READ | Right.WRITE
print(om)
print(Right.WRITE in om, Right.DELETE in om)
```

::: predict Two names, one value
```python run
from enum import Enum


class Colour(Enum):
    RED = 1
    CRIMSON = 1
    BLUE = 2


print(len(Colour), Colour.CRIMSON)
```
---
Only two members. `CRIMSON` has the same value as `RED`, so it is a second name for the same member, an **alias**. If that would be a mistake, put `@unique` from the `enum` module above the class, and Python refuses it.
:::

::: exercise Tea sizes with prices
Write an Enum `Tea` with `SMALL` for 10 and `LARGE` for 18 rupees, and a method `total(cups)`. Print the total for three large teas, and the names of all sizes in a list.
---
```python run
from enum import Enum


class Tea(Enum):
    SMALL = 10
    LARGE = 18

    def total(self, cups):
        return self.value * cups


print(Tea.LARGE.total(3))
print([size.name for size in Tea])
```
Careful: if two sizes cost the same one day, one of them becomes an alias. When the value is not unique, keep the prices in a dictionary `{Tea.SMALL: 10, ...}`.
:::

::: quiz A web form sends the text "sent". What is the right first step?
- [x] `status = Status(text)`
- [ ] `status = Status.text`
- [ ] Keep the text and compare it wherever it is needed
---
`Status(text)` looks the member up by its value, and raises `ValueError` for anything unknown. From then on, the rest of the program can rely on it.
:::

::: recap
- An Enum is a fixed set of named choices.
- `Status.PAID` is a member, with a `name` and a `value`.
- `Status("paid")` goes from the value to the member, or fails.
- `StrEnum` members are texts, and `Flag` members can be combined.
:::
