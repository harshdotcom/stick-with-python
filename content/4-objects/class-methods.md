---
title: Methods of the class itself
lead: "Sometimes you need an action before there is any object: make one from a line of text, or from today's date. That is work for the class."
docs: "classmethod | https://docs.python.org/3/library/functions.html#classmethod; staticmethod | https://docs.python.org/3/library/functions.html#staticmethod"
---
::: strip
```scene alt="Zoya brings a slip with 14:30. The main door of the class Time wants two separate numbers and says no."
ground(204); door(256,204,{w:60,label:'Time(h, m)',mono:true,size:13}); const p=person(64,202,{who:'zoya',look:'r',pose:'give',mood:'worried'}); held(p,'"14:30"',{dx:18}); cross(186,130)
```
The main door, `__init__`, wants two numbers. Zoya has one piece of text.

```scene alt="A side door labelled from_text. Dev takes the slip, splits it into 14 and 30."
ground(204); door(272,204,{open:true,w:46,label:'from_text',mono:true,size:13}); const p=person(52,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); held(p,'"14:30"',{dx:14}); person(190,202,{who:'dev',look:'l',pose:'cross',mood:'happy'}); box(150,52,30,26,'14',{mono:true,fill:'g'}); box(196,52,30,26,'30',{mono:true,fill:'g'}); arrow([112,92],[146,66],{bend:-.2,c:'b'})
```
A **class method** is a side door. It takes the text, splits it, and then uses the main door.

```scene alt="Out comes a Time object with hours 14 and minutes 30. Zoya is happy."
ground(204); cabinet(112,96,['hours: 14','minutes: 30'],{w:110,rh:30}); text(167,86,'a Time object',{size:15}); person(56,202,{who:'dev',look:'r',pose:'point',mood:'happy'}); person(272,202,{who:'zoya',look:'l',pose:'cheer',mood:'happy'})
```
What comes out is an ordinary object, as if made at the main door.
:::

## A second way to make an object

```python run type hl=6-9
class Time:
    def __init__(self, hours, minutes):
        self.hours = hours
        self.minutes = minutes

    @classmethod
    def from_text(cls, text):
        hours, minutes = text.split(":")
        return cls(int(hours), int(minutes))

    def __repr__(self):
        return f"Time({self.hours}, {self.minutes})"


print(Time(9, 5))
print(Time.from_text("14:30"))
```

You call it on the **class**: `Time.from_text(...)`. There is no object yet, so there is no `self`. The first argument is the class, and by habit it is called `cls`. `cls(14, 30)` is the same as `Time(14, 30)`.

You have used such side doors already: `dict.fromkeys("abc")`, `date.today()`, `datetime.fromisoformat("2027-01-26")`.

## Why cls and not Time?

Because a class can have children, which you meet in the [next lesson](@inheritance). `cls` is then the child that was asked:

```python run
class Time:
    def __init__(self, hours, minutes):
        self.hours = hours
        self.minutes = minutes

    @classmethod
    def from_text(cls, text):
        hours, minutes = text.split(":")
        return cls(int(hours), int(minutes))


class TrainTime(Time):
    pass


t = TrainTime.from_text("14:30")
print(type(t).__name__)
```

With `return Time(...)` written there, a `TrainTime` would come out as a plain `Time`.

## A method that needs neither

A **static method** gets no `self` and no `cls`. It is an ordinary function that lives in the class because it belongs to the subject.

```python run
class Time:
    @staticmethod
    def is_valid(hours, minutes):
        return 0 <= hours < 24 and 0 <= minutes < 60


print(Time.is_valid(23, 59), Time.is_valid(24, 0))
```

| Kind | First argument | Use it for |
| --- | --- | --- |
| ordinary method | `self`, the object | work with one object |
| `@classmethod` | `cls`, the class | other ways to make objects, counters of the class |
| `@staticmethod` | nothing | a small helper on the same subject |

If you are unsure about a static method, write a plain function outside the class. That is never wrong.

::: trap A class method cannot see an object
```python error=AttributeError
class Shop:
    def __init__(self, city):
        self.city = city

    @classmethod
    def where(cls):
        return cls.city


Shop("Pune").where()
```
Although it was called through an object, `cls` is the class. The city lives in the object, and the class has none.
:::

::: predict Which class is it?
```python run
class Animal:
    @classmethod
    def who(cls):
        return cls.__name__


class Cat(Animal):
    pass


print(Animal.who(), Cat.who(), Cat().who())
```
---
`Animal Cat Cat`. `cls` is the class you asked, or the class of the object you asked, not the class where the method was written.
:::

::: exercise From a row of a table
A CSV file gives rows like `["Panchatantra", "200"]`. Write a class `Book` with a class method `from_row` that takes such a list, turns the pages into a number and returns a book.
---
```python run
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    @classmethod
    def from_row(cls, row):
        title, pages = row
        return cls(title.strip(), int(pages))

    def __repr__(self):
        return f"Book({self.title!r}, {self.pages})"


rows = [["Panchatantra", "200"], [" Ramayana", "480"]]
print([Book.from_row(row) for row in rows])
```
`__init__` stays short and strict. The untidy outside world is cleaned up in `from_row`.
:::

::: quiz What do you gain by `Time.from_text("14:30")` over an `if` for text in `__init__`?
- [ ] It runs faster
- [ ] Class methods can return two objects
- [x] Each way in has a name and one job
---
An `__init__` that accepts everything soon becomes a list of guesses. `from_text`, `from_minutes` and `now` each say what they expect.
:::

::: recap
- `@classmethod` gives the method the class, called `cls`.
- Its best use is a second way to make objects: `from_text`, `from_row`.
- Return `cls(...)`, so that child classes work too.
- `@staticmethod` is a plain function kept inside a class.
:::
