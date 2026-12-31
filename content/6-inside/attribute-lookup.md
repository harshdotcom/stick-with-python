---
title: Where the dot looks
lead: "When you write obj.name, Python asks several places in a fixed order. Learn the order once, and properties, methods and defaults stop being magic."
docs: "Customizing attribute access | https://docs.python.org/3/reference/datamodel.html#customizing-attribute-access; Descriptor guide | https://docs.python.org/3/howto/descriptor.html"
---
::: strip
```scene alt="Zoya asks Py for tea.price. Py stands before two sets of drawers, one labelled object and one labelled class."
ground(204); person(48,202,{who:'zoya',look:'r',say:'tea.price?',smono:true}); person(118,202,{who:'py',look:'r',pose:'point',mood:'think'}); text(198,130,'object',{size:14}); cabinet(168,140,['name','size'],{w:60,rh:28,size:13}); text(274,130,'class',{size:14}); cabinet(242,140,['price','pour()'],{w:66,rh:28,size:13})
```
`tea.price` is a question. Py has to find out who knows the answer.

```scene alt="Py opens the drawers of the object and finds no price."
ground(204); person(70,202,{who:'py',look:'r',pose:'point',mood:'calm',say:'Not here.'}); text(190,112,'the object',{size:14}); cabinet(140,124,['name: "Assam"','size: 250'],{w:112,rh:30,size:12.5}); cross(280,154,10)
```
First the object's own drawer, its `__dict__`. No `price` there.

```scene alt="Py opens the drawers of the class and finds price 40."
ground(204); person(70,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'Found: 40'}); text(190,92,'the class',{size:14}); cabinet(140,104,[['price: 40','y'],'pour()','__init__'],{w:112,rh:30,size:12.5}); tick(280,119,10)
```
Then its class, and the classes that class builds on.
:::

## Two drawers

```python run type
class Tea:
    price = 40

    def __init__(self, name):
        self.name = name

tea = Tea("Assam")
print(tea.__dict__)
print(tea.price)
tea.price = 55
print(tea.__dict__)
print(Tea.price)
```

Reading looks in both drawers. **Writing** goes into the object's own drawer, and there it hides the value of the class. The class itself did not change.

::: trace Reading finds the class, writing fills the object
```python run
class Tea:
    price = 40

a = Tea()
b = Tea()
a.price = 55
Tea.price = 45
print(a.price, b.price)
```
@ 5 | Both objects are empty. Both answer 40, from the class.
@ 6 | Now `a` has a price of its own.
@ 7 | The class changes. `a` keeps its own answer, `b` follows the class.
@ 8 | 55 and 45.
:::

## The full order

There is one more player. A **descriptor** is an object in the class that wants to answer for itself, such as a property or a method. The next lesson builds one. With it, `obj.name` asks in this order:

```scene w=640 h=250 alt="Five steps going down: 1 data descriptor in the class, such as a property. 2 the object's own dict. 3 other descriptors in the class, such as methods. 4 plain values in the class. 5 the method __getattr__." cap="The first one that has an answer wins."
const S=['a property or other data descriptor in the class',"the object's own __dict__",'a method or other plain descriptor in the class','an ordinary value in the class','__getattr__, if the class has one']; S.forEach((t,i)=>{box(24+i*22,14+i*46,34,34,String(i+1),{mono:true,fill:'y',size:17}); text(70+i*22,36+i*46,t,{anchor:'start',size:16}); if(i<4) arrow([33+i*22+10,50+i*46],[52+i*22+4,60+i*46+2],{head:6})}); person(590,238,{who:'py',look:'l',pose:'point',k:.95})
```

Steps 3 and 4 are really one search: Python takes the name from the first class in the family that has it, and then looks whether it is a descriptor. If nobody answers, you get an `AttributeError`.

Step 1 before step 2 has a purpose: a property cannot be bypassed by a value of the same name in the object. Step 3 after step 2 has one too: you can replace a method on one single object.

```python run
class Lamp:
    @property
    def watts(self):
        return 9

    def label(self):
        return "a lamp"

lamp = Lamp()
lamp.__dict__["watts"] = 100
lamp.__dict__["label"] = lambda: "my lamp"
print(lamp.watts)
print(lamp.label())
```

The property wins over the object's drawer. The method loses to it.

## The last resort

`__getattr__` is called only when everything else has failed.

```python run
class Settings:
    def __init__(self, **values):
        self.values = values

    def __getattr__(self, name):
        if name in self.values:
            return self.values[name]
        raise AttributeError(f"no setting called {name!r}")

s = Settings(theme="dark", size=14)
print(s.theme, s.size)
print(hasattr(s, "colour"))
```

`hasattr` tries the lookup and catches the `AttributeError`. That is why `__getattr__` has to raise exactly this error, and not return `None`.

Its sibling `__getattribute__` runs for **every** lookup. It *is* the order above. You will rarely need to replace it.

::: trap A lookup inside the lookup
```python error=RecursionError
class Broken:
    def __getattr__(self, name):
        return self.data[name]

print(Broken().colour)
```
There is no `data`, so `self.data` calls `__getattr__` again, which looks for `data` again. Set the attributes that `__getattr__` uses in `__init__`, before anything can ask for them.
:::

::: note Special methods skip the object
For `len(x)` or `x + y`, Python looks at the class only. A `__len__` that you put on a single object is ignored.
:::

::: exercise A polite default
Write a class `Loose` whose objects return `"unknown"` for every attribute that does not exist. Set a `name` in `__init__` and check that it still works.
---
```python run
class Loose:
    def __init__(self, name):
        self.name = name

    def __getattr__(self, name):
        return "unknown"

om = Loose("Om")
print(om.name, om.age)
```
Try `hasattr(om, "anything")`: it is always true now. Convenient for a moment, confusing later.
:::

::: quiz A class has `colour = "red"`. You write `x.colour = "blue"` on one object. What happens to the others?
- [ ] They turn blue as well
- [x] Nothing. The new value lives in `x` only
- [ ] Python raises an error
---
Assigning through an object writes into that object. To change it for all, assign to the class.
:::

::: recap
- Reading asks: data descriptor, object, other descriptor, class value, `__getattr__`.
- Writing goes to the object, unless a data descriptor stands in the way.
- `__getattr__` runs only when nothing was found, and must raise `AttributeError`.
- Special methods such as `__len__` are looked up on the class.
:::
