---
title: Everything is an object
lead: "Numbers, text, functions, classes, even types: each one is an object with an identity, a type and a value. Know these three and Python has no special cases left."
docs: "Objects, values and types | https://docs.python.org/3/reference/datamodel.html#objects-values-and-types; id() | https://docs.python.org/3/library/functions.html#id"
---
::: strip
```scene alt="Kabir looks at a box through a magnifier. Three labels on the box say identity, type and value."
ground(204); const k=person(56,202,{who:'kabir',look:'r',pose:'point',mood:'think'}); glass(108,122,12); cabinet(150,82,['id    7f3a10','type  int',['value 42','y']],{w:146,rh:34,size:14}); text(223,68,'one object',{size:15})
```
Open any object and you find three things: **which** one it is, **what kind** it is, and **what it holds**.

```scene alt="Four boxes: the number 5, a list, a function and a class. Asha points at all of them."
ground(204); person(40,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'All objects.'}); box(98,96,40,40,'5',{mono:true,fill:'w',size:18}); box(152,96,76,40,'[1, 2]',{mono:true,fill:'w'}); box(98,152,76,36,'len()',{mono:true,fill:'b'}); box(188,152,112,36,'class int',{mono:true,fill:'b'})
```
The number, the list, the function and the class stand in the same row. None of them is special.

```scene alt="Ravi puts the function greet into a box called a list, next to a number and a text."
ground(204); const r=person(70,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(r,'greet()',{fill:'b',dx:20}); arrow([160,128],[196,150]); crate(204,150,92,52,''); box(212,162,30,28,'5',{mono:true}); box(248,162,40,28,'"hi"',{mono:true}); text(250,226,'a list',{size:14})
```
So a function can go wherever a number can go: into a list, into a call, behind a new name.
:::

## Identity, type, value

```python run type
a = [1, 2]
b = [1, 2]
c = a

print(a == b, a is b)
print(a == c, a is c)
print(type(a))
```

`==` compares **values**. `is` compares **identities**: is it one and the same object? The function `id()` shows the identity as a number. In CPython, the Python you most likely use, that number is the address in memory.

- The **identity** never changes while the object lives.
- The **type** says what the object can do. It stays fixed too.
- The **value** can change only if the type allows it. A list is *mutable*. An `int` or a `str` is *immutable*.

::: trace Same value, two identities
```python run
a = [1, 2]
b = [1, 2]
c = a
c.append(3)
print(a, b)
```
@ 2 | Two lists with equal values. Two objects.
@ 3 | `c` is a second name for the first list. `a is c` is true.
@ 4 | The value of that object changes. Its identity does not.
@ 5 | `b` never noticed.
:::

## Functions, classes, types

```python run
def greet():
    return "hello"

for thing in [5, "tea", greet, len, int, type]:
    print(type(thing).__name__)
```

`int` is an object of type `type`, because a class is an object whose job is to make objects. And `type` is its own type. The circle has to close somewhere.

Every class builds on `object`. That is why every object understands `str(x)`, `x == y` and `x.__class__`.

```python run
for thing in [5, len, int, None]:
    print(isinstance(thing, object))
print(bool.__mro__)
```

An object can also carry extra notes. A function takes new attributes, as the objects of your own classes do:

```python run
def pay(amount):
    """Pay an amount in rupees."""
    return amount

pay.currency = "INR"
print(pay.__name__, pay.__doc__, pay.currency)
```

Frameworks rest on this. A decorator can take your function, read its name, parameters and notes, and store it in a list for later.

## Shared small objects

::: predict Equal numbers. Are they the same object?
```python run
a = int("256")
b = int("256")
c = int("257")
d = int("257")
print(a is b, c is d)
```
---
`True False`, in CPython 3.14. It makes the integers from -5 to 256 once, at the start, and hands out the same objects each time, because they are needed so often. In 3.15 the shared range reaches up to 1024. This is a saving inside CPython, not a promise of the language.
:::

Something similar happens to text. Names in your code, such as attributes and functions, are **interned**: kept once and shared, so that comparing them is fast. `sys.intern` does it by hand.

```python run
import sys

a = "".join(["red", "_", "tea"])
b = "".join(["red", "_", "tea"])
print(a == b, a is b)
print(sys.intern(a) is sys.intern(b))
```

::: trap Never compare values with is
```python run
total = int("1200")
print(total == 1200)
print(total is int("1200"))
```
Code with `is` can pass every test with small numbers and fail with large ones. Use `is` only for things that exist once: `None`, `True`, `False` and your own marker objects.
:::

::: exercise A menu of functions
Make a dictionary `actions` with the keys `"up"` and `"shout"`. The values are the functions `str.upper` and one of your own that adds `"!"`. Run both on `"tea"` in a loop.
---
```python run
def shout(text):
    return text + "!"

actions = {"up": str.upper, "shout": shout}
for name, action in actions.items():
    print(name, action("tea"))
```
There are no brackets after the names in the dictionary. `shout` is the function object, `shout("tea")` is a call.
:::

::: quiz `x is y` is true. What do you know for sure?
- [ ] Only that they have equal values
- [ ] That both are numbers or text
- [x] That there is one object with two names
---
And therefore a change made through one name is visible through the other, if the object can change at all.
:::

::: recap
- Every object has an identity, a type and a value.
- `is` asks for the identity, `==` for the value.
- Functions, classes and types are objects too.
- Shared small numbers and interned text are savings of CPython. Never rely on them.
:::
