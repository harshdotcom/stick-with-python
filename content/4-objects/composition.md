---
title: Has a, not is a
lead: "Inheritance ties two classes together for ever. Often it is better to put one object inside another and ask it to do the work."
docs: "Classes | https://docs.python.org/3/tutorial/classes.html; Data model: objects, values and types | https://docs.python.org/3/reference/datamodel.html"
---
::: strip
```scene alt="A tall tower of class plans leans over Kabir: Robot, FlyingRobot, SwimmingRobot, FlyingSwimmingRobot."
ground(204); [['Robot','w'],['FlyingRobot','w'],['SwimmingRobot','w'],['FlyingSwimmingRobot','r']].forEach(([t,f],i)=>box(24+i*7,166-i*42,168,36,t,{mono:true,size:13,fill:f})); person(264,202,{who:'kabir',look:'l',mood:'worried',pose:'stop'})
```
One class for each mix of abilities. With a third ability, the tower doubles again.

```scene alt="Asha holds a robot body with two open sockets. Beside it lie parts: wings, fins, wheels."
ground(204); person(48,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); box(110,96,80,66,'Robot',{size:16}); box(120,140,26,16,'',{dash:true}); box(154,140,26,16,'',{dash:true}); [['Wings',56],['Fins',100],['Wheels',144]].forEach(([t,y])=>box(228,y,74,32,t,{fill:'y',size:15})); arrow([224,72],[178,134],{c:'b',bend:.2})
```
Better: one robot with a place for **parts**. Each part is a small class of its own.

```scene alt="Py says move. The robot passes the word to its Wings part, which answers: flying."
ground(204); person(48,202,{who:'py',look:'r',pose:'point',say:'move()',smono:true,mood:'happy'}); box(116,104,80,66,'Robot',{size:16}); arrow([202,136],[232,136],{c:'b'}); box(236,120,72,34,'Wings',{fill:'y',size:15}); bubble(262,62,'flying',[270,114],{size:14.5})
```
The robot does not know how to fly. It asks its part. To change it, change the part.
:::

## The class that grew too many children

A shop sends messages: by mail, by SMS, some with a log. With inheritance, it began like this:

```python run
class MailOrder:
    def send(self, text):
        return f"mail: {text}"


class SmsOrder(MailOrder):
    def send(self, text):
        return f"sms: {text[:20]}"


class LoggedMailOrder(MailOrder):
    def send(self, text):
        print("log:", text)
        return super().send(text)


class LoggedSmsOrder(SmsOrder):
    def send(self, text):
        print("log:", text)
        return super().send(text)


print(LoggedSmsOrder().send("Your rice is on the way"))
```

Two ways to send and one extra already make four classes, and the log is written twice. Add WhatsApp and a retry, and you need twelve.

## Take it apart

Ask of each word: **is** an order a mail? No. An order **has** a way to send. So the way to send becomes an object of its own, and the order holds one. This is **composition**.

```python run type hl=20,23
class Mail:
    def send(self, text):
        return f"mail: {text}"


class Sms:
    def send(self, text):
        return f"sms: {text[:20]}"


class Logged:
    def __init__(self, inner):
        self.inner = inner

    def send(self, text):
        print("log:", text)
        return self.inner.send(text)


class Order:
    def __init__(self, item, sender):
        self.item = item
        self.sender = sender

    def ship(self):
        return self.sender.send(f"Your {self.item} is on the way")


print(Order("rice", Mail()).ship())
print(Order("dal", Logged(Sms())).ship())
```

- `Order` knows only one thing about its sender: it has a method `send`.
- `Logged` holds any sender, writes the log, and passes the text on. It works for mail, SMS, and everything that is still to come.
- A new way to send is one new class. Nothing else changes.

Handing work to an object inside is called **delegation**.

::: trace Who does the work?
```python run
class Wings:
    def move(self):
        return "flying"

class Robot:
    def __init__(self, part):
        self.part = part

    def move(self):
        answer = self.part.move()
        return answer

r = Robot(Wings())
print(r.move())
```
@ 13 | A `Wings` object is made first and handed to the robot.
@ 7 | The robot holds it: `r.part`.
@ 14 | `r.move()` starts, and `self` is the robot.
@ 10 | The robot asks its part. Now `self` is the `Wings` object.
@ end | The answer came from the part, and the robot passed it on.
:::

## When is which right?

| Ask | Then |
| --- | --- |
| Is B a kind of A, and usable wherever A is? | Inheritance may fit |
| Does B have an A, or use one? | Composition |
| Do I only want to save typing? | Composition, or a function |
| Could it change while the program runs? | Composition |

::: trap Inheriting from list
```python run
class Cart(list):
    def add(self, name, price):
        self.append((name, price))


cart = Cart()
cart.add("rice", 90)
cart.append("oops")         # allowed, a cart is a list
cart.reverse()
print(cart)
```
A `Cart` that *is* a list also has all 11 list methods, and many of them can break your rule that every entry has a name and a price. Put a list **inside** the cart and offer only what makes sense for a cart.
:::

::: predict Change the part while it runs
```python run
class Wings:
    def move(self): return "flying"


class Wheels:
    def move(self): return "rolling"


class Robot:
    def __init__(self, part): self.part = part
    def move(self): return self.part.move()


r = Robot(Wings())
print(r.move())
r.part = Wheels()
print(r.move())
```
---
First `flying`, then `rolling`. The part is an ordinary attribute, so it can be exchanged at any time. An object cannot change its parents that easily.
:::

::: exercise A cart that keeps its rule
Write `Cart` with a list inside. It can `add(name, price)`, refuse prices below 0 with a `ValueError`, and give a `total()`.
---
```python run
class Cart:
    def __init__(self):
        self._lines = []

    def add(self, name, price):
        if price < 0:
            raise ValueError("a price cannot be below 0")
        self._lines.append((name, price))

    def total(self):
        return sum(price for name, price in self._lines)


cart = Cart()
cart.add("rice", 90)
cart.add("dal", 120)
print(cart.total())
```
There is one door in, `add`, and the rule stands at that door.
:::

::: quiz A `Hospital` works with `Doctor` objects. How do you write it?
- [ ] `class Hospital(Doctor)`
- [ ] `class Doctor(Hospital)`
- [x] A `Hospital` with a list of doctors inside
---
A hospital has doctors. It is not one, and a doctor is not a hospital.
:::

::: recap
- "Is a kind of": inheritance. "Has" or "uses": composition.
- Give an object its parts through `__init__`.
- The outer object hands work on to its parts.
- When in doubt, compose. It is easier to change later.
:::
