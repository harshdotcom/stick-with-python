---
title: Descriptors
lead: "A descriptor is an object in a class that answers when someone reads or writes an attribute. Properties, methods and class methods are all built from it."
docs: "Descriptor guide | https://docs.python.org/3/howto/descriptor.html; Implementing descriptors | https://docs.python.org/3/reference/datamodel.html#implementing-descriptors"
---
::: strip
```scene alt="Ravi wants to put minus 5 into the price drawer. Tara, the guard, holds up her hand."
ground(204); const r=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'calm'}); held(r,'-5',{fill:'r'}); person(168,202,{who:'tara',look:'l',pose:'stop',mood:'angry',say:'Not below zero.'}); cabinet(222,128,[['price: 40','y'],'name'],{w:86,rh:30,size:12.5})
```
Nobody should write nonsense into an attribute. So put a guard in front of it.

```scene alt="Ravi gives 55 to Tara, who puts it into the price drawer."
ground(204); const r=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(r,'55',{fill:'g'}); person(168,202,{who:'tara',look:'l',pose:'back',mood:'happy',say:'Fine.'}); cabinet(222,128,[['price: 55','g'],'name'],{w:86,rh:30,size:12.5})
```
A **descriptor** stands in front of the drawer. Every write passes it.

```scene alt="Tara guards three different drawers in three cabinets: price, weight and stock."
ground(204); person(48,202,{who:'tara',look:'r',pose:'point',mood:'happy',say:'One guard, many doors.',sx:90}); ['price','weight','stock'].forEach((t,i)=>{box(104+i*70,120,62,82,'',{fill:'w'}); box(110+i*70,130,50,26,t,{mono:true,fill:'y',size:12})})
```
You write the check once and use it for as many attributes as you like.
:::

## A guard for one attribute

You know the property. It guards one attribute of one class. If `price`, `weight` and `stock` all need the same check, you would write three nearly equal properties. Write a class instead:

```python run type
class Positive:
    def __set_name__(self, owner, name):
        self.key = "_" + name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        return getattr(obj, self.key)

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError(f"{self.key[1:]} must be above 0, not {value}")
        setattr(obj, self.key, value)

class Tea:
    price = Positive()
    weight = Positive()

    def __init__(self, price, weight):
        self.price = price
        self.weight = weight

tea = Tea(40, 250)
print(tea.price, tea.weight)
print(tea.__dict__)
```

Three methods make it work:

- `__set_name__` runs once, when the class is made. It tells the descriptor under which name it stands.
- `__get__` runs when somebody reads `tea.price`.
- `__set__` runs when somebody writes `tea.price = ...`.

The descriptor sits in the **class**, so one `Positive` guards the price of all teas. The value must go into the object itself, here under `_price`.

```scene w=640 h=210 alt="An arrow from tea.price = 55 to the descriptor Positive in the class Tea, and from there to the drawer _price in the object tea."
box(16,70,150,40,'tea.price = 55',{mono:true,fill:'y'}); arrow([170,90],[222,90]); text(300,40,'in the class',{size:15}); box(228,54,146,72,'Positive\n__set__(tea, 55)',{mono:true,fill:'b',size:13}); arrow([378,90],[438,90]); text(530,40,'in the object',{size:15}); cabinet(446,54,[['_price: 55','g'],'_weight: 250'],{w:168,rh:36,size:14}); text(320,176,'Python turns the assignment into a call',{size:16})
```

::: predict And with a wrong value?
```python error=ValueError
class Positive:
    def __set_name__(self, owner, name):
        self.key = "_" + name

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError(f"{self.key[1:]} must be above 0, not {value}")
        setattr(obj, self.key, value)

class Tea:
    price = Positive()

tea = Tea()
tea.price = 40
tea.price = -5
```
---
The first write passes. The second is stopped inside `__set__`, and the message names the right attribute, because `__set_name__` told the guard where it stands.
:::

## How a function becomes a method

A function has a `__get__` too. That is the whole secret of `self`.

```python run
class Dog:
    def bark(self):
        return f"{self.name} barks"

rex = Dog()
rex.name = "Rex"
plain = Dog.__dict__["bark"]
print(type(plain).__name__)
bound = plain.__get__(rex, Dog)
print(type(bound).__name__)
print(bound(), "|", rex.bark())
```

`rex.bark` finds the function in the class and calls its `__get__`. That returns a small object, a *bound method*, which remembers `rex` and passes it as the first argument.

::: trace The method remembers its object
```python run
class Dog:
    def bark(self):
        return self.name

rex = Dog()
rex.name = "Rex"
action = rex.bark
print(action())
```
@ 6 | The object holds only its name. `bark` lives in the class.
@ 7 | The dot has bound the function to `rex`. `action` is that bound method.
@ ?3 | Called without arguments, it still knows its `self`.
@ end | It prints Rex.
:::

## Data or not

A descriptor with `__set__` (or `__delete__`) is a **data descriptor**. It beats the object's own drawer. One with only `__get__` does not. Functions are of the second kind.

The second kind allows a neat trick: work out a value once, store it in the object under the same name, and never be asked again.

```python run
class once:
    def __init__(self, function):
        self.function = function
        self.name = function.__name__

    def __get__(self, obj, owner=None):
        value = self.function(obj)
        obj.__dict__[self.name] = value
        return value

class Report:
    @once
    def total(self):
        print("adding up")
        return 10 + 20

r = Report()
print(r.total)
print(r.total)
```

The standard library has it ready as `functools.cached_property`.

::: trap The value in the wrong place
```python run
class Bad:
    def __get__(self, obj, owner=None):
        return self.value

    def __set__(self, obj, value):
        self.value = value

class Tea:
    price = Bad()

a, b = Tea(), Tea()
a.price = 40
b.price = 90
print(a.price)
```
`self` is the descriptor, and there is one for the whole class. All teas now share one price. Store in `obj`, never in `self`.
:::

::: exercise Text with a limit
Write a descriptor `Short` that takes a limit, `Short(5)`, and refuses longer text with a `ValueError`. Try it with a class `Badge` that has a `name`.
---
```python run
class Short:
    def __init__(self, limit):
        self.limit = limit

    def __set_name__(self, owner, name):
        self.key = "_" + name

    def __get__(self, obj, owner=None):
        return self if obj is None else getattr(obj, self.key)

    def __set__(self, obj, value):
        if len(value) > self.limit:
            raise ValueError(f"at most {self.limit} letters")
        setattr(obj, self.key, value)

class Badge:
    name = Short(5)

badge = Badge()
badge.name = "Asha"
print(badge.name)
try:
    badge.name = "Maximilian"
except ValueError as e:
    print("refused:", e)
```
:::

::: quiz Why must a descriptor stand in the class and not in the object?
- [x] Python looks for `__get__` and `__set__` only on objects found in the class
- [ ] Objects cannot hold other objects
- [ ] It would use too much memory
---
Put `Positive()` into `self.price` and it is an ordinary value. Nothing would ever call its methods.
:::

::: recap
- A descriptor defines `__get__`, `__set__` or `__delete__` and lives in a class.
- `__set_name__` tells it its own name.
- Values belong in the object, not in the descriptor.
- Functions are descriptors: `__get__` binds them to `self`.
- For a single attribute, a property is still the simpler tool.
:::
