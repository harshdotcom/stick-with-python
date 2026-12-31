---
title: Classes that make classes
lead: "A class is an object, so something must have made it. That something is type. You will seldom replace it, but you will often want to act when a class is born."
docs: "Customizing class creation | https://docs.python.org/3/reference/datamodel.html#customizing-class-creation; type() | https://docs.python.org/3/library/functions.html#type"
---
::: strip
```scene alt="A machine called Dog produces an object, rex."
ground(204); machine(100,108,96,62,'Dog',{size:17}); arrow([214,139],[238,139]); box(244,122,58,34,'rex',{mono:true,fill:'g'}); person(44,202,{who:'asha',look:'r',mood:'happy'}); text(148,92,'a class makes objects',{size:14})
```
You know this machine: a class makes objects.

```scene alt="A larger machine called type produces the machine Dog."
ground(204); machine(100,108,96,62,'type',{size:17,fill:'y'}); arrow([214,139],[238,139]); box(244,122,58,34,'Dog',{mono:true,fill:'b'}); person(44,202,{who:'kabir',look:'r',mood:'oh'}); text(148,92,'type makes classes',{size:14})
```
Where does the machine come from? From another machine. It is called `type`.

```scene alt="A new class Csv arrives at a door. Tara writes its name on a list as it enters."
ground(204); door(52,202,{open:true}); box(92,150,56,34,'Csv',{mono:true,fill:'b'}); arrow([152,167],[180,167]); person(214,202,{who:'tara',look:'l',pose:'read',mood:'happy',say:'Noted.'}); paper(250,112,62,70,'Pdf\nCsv',{hl:2,size:12.5})
```
Often you only want to notice each new class. For that there is a much simpler tool.
:::

## What the class statement does

Here are two ways to make a class:

```python run type
class Dog:
    legs = 4

    def speak(self):
        return "woof"

Cat = type("Cat", (), {"legs": 4, "speak": lambda self: "meow"})

print(Dog().speak(), Cat().speak())
print(type(Dog), type(Cat))
```

`type` with three arguments takes a name, a tuple of parents and a dictionary with the contents. The `class` statement runs its indented block, collects the names in such a dictionary, and calls `type`.

So the class of an object is `Dog`, and the class of `Dog` is `type`. A class that makes classes is called a **metaclass**.

## Act when a class is born

Say you write exporters, one class for each format, and want a list of all of them without keeping it by hand. `__init_subclass__` runs in the parent each time somebody inherits from it.

```python run
class Exporter:
    formats = {}

    def __init_subclass__(cls, *, ending, **kwargs):
        super().__init_subclass__(**kwargs)
        cls.ending = ending
        Exporter.formats[ending] = cls

class Csv(Exporter, ending="csv"):
    def save(self, rows):
        return "\n".join(",".join(row) for row in rows)

class Tabs(Exporter, ending="tsv"):
    def save(self, rows):
        return "\n".join("\t".join(row) for row in rows)

def export(rows, ending):
    return Exporter.formats[ending]().save(rows)

print(list(Exporter.formats))
print(export([["tea", "40"], ["milk", "30"]], "csv"))
```

This is a **plugin registry** in ten lines. A new format is one more class. Nothing else has to change.

::: trace The registry fills itself
```python run
class Base:
    known = []

    def __init_subclass__(cls):
        Base.known.append(cls.__name__)
        registered_names = Base.known

class A(Base):
    pass

class B(Base):
    pass

names = Base.known
print(names)
```
@ 6 | The class `A` is being made. The parent notes its name.
@ 6 | The same for `B`. No object of either class exists yet.
@ 14 | Both are known.
:::

Together with `__set_name__` from the [descriptors](@descriptors), this covers nearly everything that people once needed a metaclass for.

## A real metaclass

A metaclass inherits from `type`. Its `__new__` can look at the contents **before** the class exists, and refuse.

```python error=TypeError
class Strict(type):
    def __new__(meta, name, bases, body):
        for key, value in body.items():
            if callable(value) and not key.startswith("_") and not value.__doc__:
                raise TypeError(f"{name}.{key} needs a docstring")
        return super().__new__(meta, name, bases, body)

class Service(metaclass=Strict):
    def start(self):
        """Start the service."""

    def stop(self):
        pass
```

The error appears as soon as the class is defined, before anyone makes a `Service` object. The standard library uses metaclasses for `Enum` and for abstract base classes.

::: idea Take the smallest tool
A function that returns a class, or a class decorator, is simplest. `__init_subclass__` comes next, `__set_name__` for single attributes. A metaclass is the last choice: everyone who inherits from your class gets it, and two different ones do not mix.
:::

::: trap Two metaclasses in one family
```python error=TypeError
class M1(type): pass
class M2(type): pass

class A(metaclass=M1): pass
class B(metaclass=M2): pass

class C(A, B): pass
```
Python cannot decide which machine should make `C`. This can happen when you combine classes from two libraries.
:::

::: exercise Count the children
Write a class `Shape` that counts how many classes inherit from it, in `Shape.count`. Test with `Circle` and `Square`.
---
```python run
class Shape:
    count = 0

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Shape.count += 1

class Circle(Shape): pass
class Square(Shape): pass

print(Shape.count)
```
Write `Shape.count += 1`, not `cls.count += 1`. The second would give each child a counter of its own.
:::

::: quiz When does `__init_subclass__` run?
- [ ] When an object of the subclass is made
- [x] When a class that inherits is defined
- [ ] When the parent class is defined
---
Defining a class is something that happens while the program runs, line by line, like everything else.
:::

::: recap
- `type` is the class of classes. `type(name, parents, contents)` makes one.
- `__init_subclass__` runs in the parent for every new child class.
- With it, a plugin registry fills itself.
- A metaclass can check or change a class before it exists. Use it last.
:::
