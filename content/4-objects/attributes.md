---
title: Shared or its own?
lead: "An attribute can live in the object or in its class. Python looks in the object first, then in the class. One wrong place, and all objects share one list."
docs: "Class and instance variables | https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables; Built-in functions: getattr, setattr, vars | https://docs.python.org/3/library/functions.html#getattr"
---
::: strip
```scene alt="Three friends each hold a box of their own with a colour in it: red, blue, green. Above them hangs one shared sign: wheels = 2."
ground(196); sign(196,196,'wheels = 2',{h:134,fill:'b',mono:true}); [['ravi','red'],['asha','blue'],['kabir','green']].forEach(([w,c],i)=>{const p=person([34,122,254][i],194,{who:w,pose:'hold',look:'r',mood:'happy'}); held(p,c,{size:12,dx:3,dy:4})}); text(190,20,'the class: one sign for all',{size:14})
```
The colour belongs to each bike. The number of wheels is the same for all, so it hangs once, in the **class**.

```scene alt="Om asks about wheels. His own box has no wheels in it, so Py points up at the sign of the class."
ground(204); cabinet(24,150,['colour: red'],{w:104,rh:28}); text(76,142,'the object',{size:14}); const p=person(172,202,{who:'py',look:'l',pose:'up',mood:'happy',k:.95}); box(190,30,106,30,'wheels = 2',{fill:'b',mono:true,size:14}); text(243,78,'the class',{size:14}); arrow([84,122],[182,46],{bend:-.2,c:'b'}); person(278,202,{who:'om',look:'l',mood:'oh',k:.9})
```
`bike.wheels`: Py looks in the object first. Not there? Then in its class.

```scene alt="Three friends pull on strings to one shared basket. One of them put a mango in and all are surprised."
ground(204); const c=cells(120,58,['"mango"'],{cw:80,h:32,size:13}); text(160,46,'one list',{size:14}); const a=person(44,202,{who:'zoya',look:'r',pose:'pull',mood:'happy'}); const b=person(276,202,{who:'dev',look:'l',pose:'pull',mood:'oh'}); const d=person(160,202,{who:'om',mood:'oh',pose:'up',k:1}); string(a.hr,[122,92]); string(b.hr,[198,92]); string(d.hr,[172,92],{sag:2})
```
The trap: a **list** in the class. Zoya puts in one mango, and everybody has a mango.
:::

## Two places for a value

```python run type hl=2
class Bike:
    wheels = 2                      # in the class: one for all

    def __init__(self, colour):
        self.colour = colour        # in the object: one for each


red = Bike("red")
blue = Bike("blue")
print(red.colour, blue.colour)
print(red.wheels, blue.wheels, Bike.wheels)
```

A **class attribute** is written directly in the class body. An **instance attribute** is written through `self`. When you *read* `red.wheels`, Python looks in the object and then in the class.

*Writing* is different. `red.wheels = 3` writes into the object, never into the class:

```python run
class Bike:
    wheels = 2


red = Bike()
blue = Bike()
red.wheels = 3              # makes an attribute in red only
print(red.wheels, blue.wheels, Bike.wheels)
print(vars(red), vars(blue))
```

`vars(red)` shows what the object itself holds. `red` now has its own `wheels`, which hides the one in the class. `blue` holds nothing, and still answers 2.

## The shared list

::: trace One basket for everybody
```python run
class Basket:
    items = []

    def add(self, thing):
        self.items.append(thing)

zoya = Basket()
dev = Basket()
zoya.add("mango")
print(dev.items)
z = zoya.items
d = dev.items
```
@ 8 | Two baskets, both empty as objects: `items` is not in them, it is in the class.
@ 5 | `self.items` is only **read** here. Python finds the list in the class, and `append` changes that list.
@ 10 | Dev's basket finds the same list, with a mango in it.
@ end | Two names for the two "own" lists show it: there is one list.
:::

Nothing here is written with `self.items = ...`, so no object ever gets a list of its own. The cure is one line in `__init__`:

```python run
class Basket:
    def __init__(self):
        self.items = []             # a new list for each object

    def add(self, thing):
        self.items.append(thing)


zoya = Basket()
dev = Basket()
zoya.add("mango")
print(zoya.items, dev.items)
```

::: idea Where does it belong?
What differs from object to object goes into `__init__`. What is the same for all, and does not change, may stay in the class.
:::

You have met this trap before, in another coat: a [default list](@default-trap) in a function is also made only once.

::: predict Counting how many were made
```python run
class Ticket:
    made = 0

    def __init__(self):
        self.made += 1


Ticket()
Ticket()
t = Ticket()
print(t.made, Ticket.made)
```
---
1 and 0. `self.made += 1` reads 0 from the class, adds 1, and writes the result into the **object**. The class never changes. To count, write to the class by name: `Ticket.made += 1`.
:::

## Names you only know while the program runs

`getattr` reads an attribute whose name is in a text, and can take a default. `hasattr` asks whether there is one.

```python run
class Bike:
    wheels = 2


b = Bike()
print(getattr(b, "wheels"))
print(getattr(b, "bell", "no bell"))
print(hasattr(b, "bell"))
```

::: trap A spelling mistake makes a new attribute
```python run
class Bike:
    def __init__(self, colour):
        self.colour = colour


b = Bike("red")
b.color = "blue"            # color, not colour
print(b.colour)
print(vars(b))
```
No error: Python lets you add any attribute at any time. The object now has two of them, and the wrong one was painted. [Slots](@slots) and [type hints](@type-hints) can catch this.
:::

::: exercise Members with numbers
Write a class `Member` with a name. Each member gets a number: the first 1, the next 2, and so on. Keep the last number in the class.
---
```python run
class Member:
    last_number = 0

    def __init__(self, name):
        Member.last_number += 1
        self.number = Member.last_number
        self.name = name


for name in ["Asha", "Ravi", "Om"]:
    m = Member(name)
    print(m.number, m.name)
print(Member.last_number)
```
The counter belongs to the class and is changed through the class. The number of each member belongs to the object.
:::

::: quiz `Shop.tax = 18` and `s = Shop()`. What does `s.tax = 5` do?
- [ ] It changes the tax for all shops
- [x] It gives `s` a `tax` of its own
- [ ] It stops with an error
---
Assigning through an object writes into that object. All others still find 18 in the class.
:::

::: recap
- Reading looks in the object first, then in the class.
- Writing through an object writes into the object, not into the class.
- A list or dict in the class body is shared by all objects.
- `vars(obj)` shows what an object itself holds.
:::
