---
title: Classes make objects
lead: "Some values belong together, and so do the actions that change them. A class is the plan for such a thing. Each object made from it has its own values."
docs: "Classes, a first look | https://docs.python.org/3/tutorial/classes.html#a-first-look-at-classes; Class definitions | https://docs.python.org/3/reference/compound_stmts.html#class-definitions"
---
::: strip
```scene alt="Ravi carries loose slips of paper: a name, a balance, an owner. One of them falls."
ground(204); const p=person(110,202,{who:'ravi',look:'r',mood:'worried',pose:'shrug'}); box(18,58,62,26,'"Asha"',{mono:true,size:13,fill:'y'}); box(156,72,46,26,'500',{mono:true,size:13,fill:'y'}); box(18,140,56,26,'"Om"',{mono:true,size:13,fill:'y'}); box(228,88,46,26,'80',{mono:true,size:13,fill:'y'}); arrow([251,120],[251,194],{dash:true,c:'dim'}); text(224,46,'whose 80 is this?',{size:15})
```
Loose values: which balance belongs to whom? One slip gets lost, and nobody can tell.

```scene alt="Asha holds a plan on paper with the title class Account and the words owner, balance, deposit."
ground(204); person(62,202,{who:'asha',look:'r',pose:'read',mood:'happy'}); paper(98,92,150,96,'class Account:\n  owner\n  balance\n  deposit()',{size:13,hl:1}); text(172,82,'one plan',{size:15})
```
A **class** is a plan. It says which values belong together, and which actions go with them.

```scene alt="Two cabinets made from the same plan. One says owner Asha, balance 500, the other owner Om, balance 80."
ground(204); cabinet(26,62,['owner "Asha"',['balance 500','y']],{w:122,rh:32}); cabinet(172,62,['owner "Om"',['balance 80','y']],{w:122,rh:32}); person(88,202,{who:'asha',mood:'happy',k:.52}); person(232,202,{who:'om',mood:'happy',k:.7}); text(160,40,'two objects',{size:15})
```
From one plan you can make as many **objects** as you like. Each has its own values.
:::

## The problem first

Here is an account made of loose parts:

```python run
owner = "Asha"
balance = 500

def deposit(balance, amount):
    return balance + amount

balance = deposit(balance, 200)
print(owner, balance)
```

It works for one account. With two hundred accounts you must carry every owner and every balance together, by hand, into every function. A class puts the values and the actions into one thing.

## Your first class

```python run type hl=1,2,6
class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount


asha = Account("Asha", 500)
om = Account("Om", 80)
asha.deposit(200)
print(asha.owner, asha.balance)
print(om.owner, om.balance)
```

- `class Account:` starts the plan. In a class name every word starts with a capital letter, and there is no `_`, as in `SavingsAccount`.
- `Account("Asha", 500)` makes a new object. Python then calls `__init__` to fill it.
- `self.owner = owner` stores a value **in the object**. Such a value is called an **attribute**.
- A function inside a class is a **method**. You call it with a dot: `asha.deposit(200)`.

An object made from a class is also called an **instance** of that class.

::: trace Two objects, filled one after the other
```python run
class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

asha = Account("Asha", 500)
om = Account("Om", 80)
asha.deposit(200)
print(asha.balance, om.balance)
```
@ 9 | Python makes an empty `Account` and enters `__init__`. The name `self` is tied to the new object.
@ 3 | `self.owner = ...` puts the first value into it.
@ 4 | Now it is complete. `__init__` ends, and the object is handed back.
@ 10 | `Account(...)` runs again, with a second new object. `self` is tied to that one now.
@ 11 | `asha.deposit(200)`: inside, `self` is Asha's object.
@ 7 | So only her balance changes.
@ end | Two objects, two balances.
:::

## What self is

`self` is an ordinary parameter. There is no magic in the word, only a habit that everybody follows. Python fills it in for you: the object in front of the dot becomes the first argument.

```python run
class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount


om = Account("Om", 80)
om.deposit(20)
Account.deposit(om, 20)     # the same call, written out in full
print(om.balance)
```

::: idea The dot fills in self
`om.deposit(20)` means `Account.deposit(om, 20)`. The object before the dot becomes `self`.
:::

::: trap Forgetting self in the method
```python error=TypeError
class Account:
    def __init__(self, balance):
        self.balance = balance

    def show():
        print("some money")


a = Account(500)
a.show()
```
"Takes 0 positional arguments but 1 was given": the 1 is the object itself, which Python passes along. Write `def show(self):`.
:::

::: predict A local name or an attribute?
```python run
class Counter:
    def __init__(self):
        self.count = 0

    def press(self):
        count = self.count + 1


c = Counter()
c.press()
c.press()
print(c.count)
```
---
0. In `press`, `count` without `self.` is a local name. It disappears when the method ends. Only `self.count = ...` changes the object.
:::

::: exercise A water bottle
Write a class `Bottle` with a size and a level that starts at 0, both in millilitres. `fill(amount)` adds water, but never above the size. `drink(amount)` takes water, never below 0.
---
```python run
class Bottle:
    def __init__(self, size):
        self.size = size
        self.level = 0

    def fill(self, amount):
        self.level = min(self.size, self.level + amount)

    def drink(self, amount):
        self.level = max(0, self.level - amount)


b = Bottle(750)
b.fill(1000)
b.drink(200)
print(b.level)
```
The rule "never above the size" now lives in one place. Nobody who uses a `Bottle` has to remember it.
:::

::: quiz When does `__init__` run?
- [ ] Once, when Python reads the class
- [ ] Each time a method is called
- [x] Each time a new object is made
---
Python makes the object first, then calls `__init__` with that object as `self`. The class body itself is read once.
:::

::: recap
- A class is a plan for objects that hold values and have actions.
- `Account("Asha", 500)` makes a new object, and `__init__` fills it.
- `self.name` is an attribute: a value kept in the object.
- `self` is the object before the dot, passed as the first argument.
:::
