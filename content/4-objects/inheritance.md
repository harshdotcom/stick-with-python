---
title: Classes that build on classes
lead: "A new class can start from an old one. It keeps what fits, replaces what differs and adds what is new. The question to ask is: is it really a kind of that?"
docs: "Inheritance | https://docs.python.org/3/tutorial/classes.html#inheritance; isinstance | https://docs.python.org/3/library/functions.html#isinstance"
---
::: strip
```scene alt="Meera holds the plan Account with deposit and show."
ground(204); person(66,202,{who:'meera',look:'r',pose:'read',mood:'happy'}); paper(104,86,158,92,'class Account\n  deposit()\n  show()',{size:14,hl:1})
```
Here is a plan that works. Now you need an account that also pays interest.

```scene alt="Kabir has a small sheet Savings, clipped to the big plan. It holds only one new line: add_interest."
ground(204); paper(148,34,158,82,'class Account\n  deposit()\n  show()',{size:13}); paper(148,136,158,62,'class Savings\n  add_interest()',{size:13,hl:1}); arrow([227,134],[227,120],{c:'b',sw:2.6}); person(70,202,{who:'kabir',look:'r',pose:'point',mood:'happy'})
```
Do not copy it. The new plan says "like `Account`, and also this". Only the new line is written.

```scene alt="Om asks for show. Py finds nothing in Savings and goes one step up to Account, where it is."
ground(204); const at=steps(150,204,2,78,42); text(189,188,'Savings',{size:15}); text(267,188,'Account',{size:15}); person(238,118,{who:'py',look:'r',pose:'point',mood:'happy',k:.7}); box(264,16,52,24,'show()',{mono:true,size:12,fill:'g'}); arrow([184,154],[212,112],{c:'b',bend:-.25}); person(58,202,{who:'om',look:'r',mood:'happy',say:'show()?',smono:true}); text(158,98,'one step up',{size:14,c:'b'})
```
`show()` is not in `Savings`? Then Python looks one step up, in the parent.
:::

## Start from what you have

```python run type hl=13,14
class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def show(self):
        return f"{self.owner}: {self.balance}"


class Savings(Account):
    def add_interest(self, percent):
        self.deposit(self.balance * percent // 100)


s = Savings("Meera", 1000)
s.deposit(500)
s.add_interest(4)
print(s.show())
```

`class Savings(Account)` reads: "a `Savings` is an `Account`, with changes". `Account` is the **parent** or base class, `Savings` the **child** or subclass. `Savings` has no `__init__` of its own, so Python finds the one in `Account`. This is **inheritance**.

## Replace what differs

A child can write a method again under the same name. This is called **overriding**. Python uses the first one it finds on the way up.

```python run
class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        return "..."

    def speak(self):
        return f"{self.name} says {self.sound()}"


class Dog(Animal):
    def sound(self):
        return "woof"


class Cat(Animal):
    def sound(self):
        return "miau"


for animal in [Dog("Moti"), Cat("Mini"), Animal("Somebody")]:
    print(animal.speak())
```

`speak` is written once, in the parent. Yet it calls the right `sound`, because `self` is a `Dog` or a `Cat`, and the search always starts at the class of the object.

::: trace The search starts at the object
```python run
class Animal:
    def sound(self):
        return "..."

    def speak(self):
        text = self.sound()
        return text

class Dog(Animal):
    def sound(self):
        return "woof"

moti = Dog()
line = moti.speak()
```
@ 13 | `moti` is a `Dog`.
@ 14 | `speak` is not in `Dog`, so Python takes the one from `Animal`. `self` is still `moti`.
@ 6 | `self.sound()` starts the search again, at `Dog`. We are inside the `sound` of the dog.
@ ?7 | Back in `speak`, with "woof".
@ end | The parent's code used the child's method.
:::

## What is it?

```python run
class Animal: pass
class Dog(Animal): pass


moti = Dog()
print(isinstance(moti, Dog), isinstance(moti, Animal))
print(type(moti) is Animal)
print(issubclass(Dog, Animal))
print(isinstance(moti, object))
```

`isinstance` says yes for the class and all its parents. That is nearly always what you want, and `type(x) is ...` is not. The last line is true for everything: every class finally builds on `object`.

::: trap A child that breaks the promise
```python error=ValueError
class Bird:
    def fly(self):
        return "up in the air"


class Penguin(Bird):
    def fly(self):
        raise ValueError("penguins cannot fly")


def clear_the_runway(birds):
    for bird in birds:
        print(bird.fly())


clear_the_runway([Bird(), Penguin()])
```
The function was right for every `Bird`. The penguin claims to be one, and then breaks it. A child must be usable **wherever the parent is**. This rule is named after Barbara Liskov. If it does not hold, the child is not a kind of that parent. Here the promise to fly should not be in `Bird` at all.
:::

::: predict Which method runs?
```python run
class A:
    def hello(self):
        return "A"


class B(A):
    pass


class C(B):
    def hello(self):
        return "C"


print(B().hello(), C().hello())
```
---
`A C`. `B` has none, so the search goes up to `A`. `C` has its own and stops there.
:::

::: exercise Two kinds of ticket
Write a class `Ticket` with a price and a method `cost()`. A `ChildTicket` costs half. A `GroupTicket` costs the price minus 20, but never less than 0. Print the cost of one of each for a price of 100.
---
```python run
class Ticket:
    def __init__(self, price):
        self.price = price

    def cost(self):
        return self.price


class ChildTicket(Ticket):
    def cost(self):
        return self.price // 2


class GroupTicket(Ticket):
    def cost(self):
        return max(0, self.price - 20)


tickets = [Ticket(100), ChildTicket(100), GroupTicket(100)]
print([t.cost() for t in tickets])
print(sum(t.cost() for t in tickets))
```
The last two lines do not ask which kind each ticket is. A new kind of ticket needs a new class, and no change here.
:::

::: quiz Which one is a good use of inheritance?
- [ ] `class Car(Engine)`, because a car needs an engine
- [ ] `class Shop(list)`, because a shop has many things
- [x] `class SavingsAccount(Account)`, because it is a kind of account
---
A car **has** an engine, it **is not** one. For "has a", put one object into another. That is [composition](@composition).
:::

::: recap
- `class Child(Parent)` starts from everything the parent has.
- Python searches from the object's own class upwards and takes the first match.
- `isinstance` is true for the class and all parents.
- Inherit only when the child can stand in for the parent everywhere.
:::
