---
title: Duck typing, ABCs and Protocols
lead: "Python rarely asks what an object is. It asks what the object can do. There are two ways to write such an expectation down."
docs: "abc | https://docs.python.org/3/library/abc.html; typing.Protocol | https://docs.python.org/3/library/typing.html#typing.Protocol; Glossary: duck typing | https://docs.python.org/3/glossary.html#term-duck-typing"
---
::: strip
```scene alt="Py asks only: play()? Zoya, Kabir and Om each answer with a sound: la, dum, ting."
ground(204); [['zoya','la'],['kabir','dum'],['om','ting']].forEach(([w,s],i)=>person(56+i*76,202,{who:w,mood:'happy',pose:'cheer',say:s})); person(282,202,{who:'py',look:'l',mood:'happy',say:'play()?',smono:true,ssize:12.5,sy:36})
```
Py needs somebody who can `play()`. Whoever has that method may join. This is **duck typing**.

```scene alt="Tara guards a door labelled Player. Ravi brings only play(), and she stops him: stop() is missing."
ground(204); door(272,204,{label:'Player',w:46}); person(206,202,{who:'tara',look:'l',pose:'stop',mood:'angry',say:'stop() is\nmissing.',sx:196}); const p=person(54,202,{who:'ravi',look:'r',pose:'give',mood:'oh'}); held(p,'play()',{dx:18,size:13})
```
An **ABC** is a guarded club. You join by inheriting, and an incomplete member is stopped at the door.

```scene alt="Dev compares an object with a drawn outline that has the holes play and stop. It fits."
ground(204); person(52,202,{who:'dev',look:'r',pose:'point',mood:'happy'}); box(116,84,92,96,'',{dash:true}); text(162,74,'Protocol',{size:15}); box(126,98,72,28,'play()',{mono:true,size:13,dash:true}); box(126,138,72,28,'stop()',{mono:true,size:13,dash:true}); box(236,98,72,28,'play()',{mono:true,size:13,fill:'g'}); box(236,138,72,28,'stop()',{mono:true,size:13,fill:'g'}); tick(272,60,10)
```
A **Protocol** is an outline. Any object that fits it is right, without joining anything.
:::

## If it can quack

"If it walks like a duck and quacks like a duck, it is a duck." The function below never asks for a class. It calls `.play()`, and that is all it needs.

```python run type
class Flute:
    def play(self):
        return "tuu"


class Phone:
    def play(self):
        return "ring"


def concert(things):
    return " ".join(thing.play() for thing in things)


print(concert([Flute(), Phone(), Flute()]))
```

`Flute` and `Phone` have no common parent. You have used this all along: `for` works with everything that can be walked through, `print` with everything that has a text.

The weak point: a missing method shows only when it is called, perhaps far from the mistake. For larger programs you can write the expectation down.

## ABC: join the club

An **abstract base class** names the methods that every child must have. `@abstractmethod` marks them.

```python error=TypeError
from abc import ABC, abstractmethod


class Player(ABC):
    @abstractmethod
    def play(self): ...

    @abstractmethod
    def stop(self): ...


class Radio(Player):
    def play(self):
        return "news"


radio = Radio()
```

You cannot make a `Radio` until it has both methods. The error comes early, when the object is made, and it names what is missing. An ABC can also hold finished methods for all its children:

```python run
from abc import ABC, abstractmethod


class Player(ABC):
    @abstractmethod
    def play(self): ...

    def play_twice(self):
        return f"{self.play()} {self.play()}"


class Radio(Player):
    def play(self):
        return "news"


print(Radio().play_twice())
print(isinstance(Radio(), Player))
```

`...` is a real Python value called `Ellipsis`. As a body it means: nothing here on purpose.

## Protocol: fit the outline

A `Protocol` also names methods, but nobody has to inherit from it. A class fits if it has the methods. This is duck typing written down, and tools like mypy can [check it](@type-hints) before the program runs.

```python run
from typing import Protocol


class CanPlay(Protocol):
    def play(self) -> str: ...


class Flute:
    def play(self) -> str:
        return "tuu"


def show(thing: CanPlay) -> None:
    print(thing.play())


show(Flute())
print(CanPlay in Flute.__mro__)
```

`Flute` has never heard of `CanPlay`. So a protocol also works for classes from other people, which you cannot change.

If you want to ask while the program runs, mark the protocol:

```python run
from typing import Protocol, runtime_checkable


@runtime_checkable
class CanPlay(Protocol):
    def play(self) -> str: ...


class Flute:
    def play(self) -> str:
        return "tuu"


print(isinstance(Flute(), CanPlay), isinstance("tea", CanPlay))
```

::: trap The check at run time is shallow
```python run
from typing import Protocol, runtime_checkable


@runtime_checkable
class CanPlay(Protocol):
    def play(self) -> str: ...


class Chess:
    def play(self, black, white, minutes):
        return 42


print(isinstance(Chess(), CanPlay))
```
`isinstance` only looks whether there is something called `play`. It does not look at the arguments or the result. A type checker does.
:::

| You want | Use |
| --- | --- |
| a small script | duck typing, nothing to write |
| shared code, and a stop for incomplete children | an ABC |
| to describe what a function needs, for any class | a Protocol |

::: predict Does it work?
```python run
class Notebook:
    def __init__(self):
        self.text = ""

    def write(self, text):
        self.text += text


book = Notebook()
print("Hello", "Om", file=book)
print(repr(book.text))
```
---
Yes. `print` only needs an object with a `write` method, and a `Notebook` has one. That it is no real file does not matter. The line break at the end came from `print` as well.
:::

::: exercise Shapes that must have an area
Write an ABC `Shape` with an abstract `area()` and a finished method `describe()` that returns, for example, `Square: 9`. Write `Square` and use it.
---
```python run
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self): ...

    def describe(self):
        return f"{type(self).__name__}: {self.area()}"


class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2


print(Square(3).describe())
```
`describe` lives once in the parent and relies on `area`, which every child promises to have.
:::

::: quiz Your function needs objects with a `price`. They come from three libraries. What do you write down?
- [ ] An ABC, and ask the three libraries to inherit from it
- [ ] `if type(x) is ...` for each class
- [x] A Protocol with a `price`
---
You cannot make other people's classes inherit from yours. A protocol asks only for the shape.
:::

::: recap
- Duck typing: use the method, don't ask for the class.
- An ABC refuses to make objects that lack a method.
- A Protocol describes a shape. Any class that has it fits.
- `isinstance` with a protocol checks names only.
:::
