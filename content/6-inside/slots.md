---
title: Slots
lead: "An ordinary object carries a dictionary for its attributes. With __slots__ it gets fixed places instead: less memory, and no surprise attributes."
docs: "__slots__ | https://docs.python.org/3/reference/datamodel.html#slots"
---
::: strip
```scene alt="Meera carries a big open bag with labels name and age and much empty room."
ground(204); person(60,202,{who:'meera',look:'r',pose:'give',mood:'worried'}); crate(118,120,170,82,''); box(128,136,64,26,'name',{mono:true,fill:'y',size:13}); box(128,168,64,26,'age',{mono:true,fill:'y',size:13}); text(238,166,'room for\nanything',{size:14,c:'soft'}); text(200,88,'a __dict__',{mono:true,size:14})
```
Each ordinary object brings a dictionary. It can take any new attribute, and it pays for that room.

```scene alt="Asha carries a slim case with exactly two places: name and age."
ground(204); person(70,202,{who:'asha',look:'r',pose:'give',mood:'happy'}); cells(126,136,[['name','y'],['age','y']],{cw:62,h:34,size:13}); text(188,120,'two slots',{size:14})
```
With `__slots__`, the object has exactly the places you listed.

```scene alt="Ravi tries to push a third thing, email, into the slim case. It is refused."
ground(204); const r=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'oh'}); held(r,'email',{fill:'r',dx:12}); cross(150,134,9); cells(172,118,[['name','y'],['age','y']],{cw:62,h:34,size:13}); text(236,178,'no place for it',{size:14})
```
A misspelt or unplanned attribute has no place, and you hear about it at once.
:::

## Fixed places

```python run type
class Point:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(3, 4)
print(p.x + p.y)
print(hasattr(p, "__dict__"))
```

You name the attributes once, in the class. For each of them, Python then makes a small [descriptor](@descriptors) that knows the position of the value inside the object.

```python error=AttributeError
class Point:
    __slots__ = ("x", "y")

p = Point()
p.x = 3
p.z = 5
```

With an ordinary class, `p.z = 5` would have worked, and a typing mistake would have hidden for weeks.

## Measure it

How much does it save? Don't guess. `tracemalloc` counts the memory that Python takes.

```python run
import tracemalloc

class Loose:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Slim:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x, self.y = x, y

def bytes_each(cls, count=50_000):
    tracemalloc.start()
    many = [cls(1, 2) for _ in range(count)]
    used, _ = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return round(used / count)

print("ordinary:", bytes_each(Loose), "bytes")
print("slots:   ", bytes_each(Slim), "bytes")
```

The numbers include the place in the list. They were measured with CPython 3.14 on 64-bit Linux, and other versions differ. Modern CPython already stores ordinary attributes compactly, so the gain is smaller than old articles say.

::: hand Is it worth it?
You keep two million points. One ordinary object takes 97 bytes, one with slots 57. How much do you save?
---
40 bytes × 2,000,000 = 80,000,000 bytes, about **80 MB**. For two hundred points it would be 8 kB, and you would not notice.
:::

## With a data class

You rarely have to write the tuple yourself:

```python run
from dataclasses import dataclass

@dataclass(slots=True)
class Point:
    x: int
    y: int = 0

p = Point(3)
print(p)
print(Point.__slots__)
```

::: trap A subclass brings the dictionary back
```python run
class Point:
    __slots__ = ("x", "y")

class Named(Point):
    pass

n = Named()
n.anything = "possible again"
print(n.__dict__)
```
Every class in the family needs its own `__slots__`, listing only what it adds. An empty tuple, `__slots__ = ()`, is enough if it adds nothing.
:::

::: trap A default value collides with a slot
```python error=ValueError
class Point:
    __slots__ = ("x", "y")
    x = 0
```
The slot `x` and the class value `x` want the same drawer. Give defaults in `__init__`, or let the data class do it.
:::

::: deep What else changes
An object with slots cannot be watched by a weak reference, unless you add `"__weakref__"` to the slots. `functools.cached_property` does not work, because it needs a `__dict__` to store its result. A class cannot inherit from two parents that both have filled slots.
:::

::: exercise Slim it down
Turn this class into one with slots, and prove that a wrong attribute is refused.

```python plain
class Seat:
    def __init__(self, row, number):
        self.row = row
        self.number = number
```
---
```python run
class Seat:
    __slots__ = ("row", "number")

    def __init__(self, row, number):
        self.row = row
        self.number = number

seat = Seat("C", 12)
try:
    seat.nubmer = 13
except AttributeError as e:
    print(e)
```
:::

::: quiz When are slots a good choice?
- [ ] Always, they make every program faster
- [x] When you make very many small objects with fixed attributes
- [ ] When attributes are added later, as the program runs
---
For a handful of objects, the freedom of the dictionary is worth more than a few bytes.
:::

::: recap
- `__slots__` lists the attributes, and the objects lose their `__dict__`.
- Unplanned attributes raise an `AttributeError`.
- It pays off with very many objects. Measure first.
- `@dataclass(slots=True)` writes them for you.
- Each subclass needs slots of its own.
:::
