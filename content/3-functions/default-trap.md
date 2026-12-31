---
title: "The default that remembers"
lead: A default value is made once, when Python reads the def line, not each time you call. With a list as a default, that surprises everybody once.
docs: "Default argument values | https://docs.python.org/3/tutorial/controlflow.html#default-argument-values; Why are default values shared between objects? | https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects"
---
::: strip
```scene alt="Py puts one basket next to the function when he reads the def line."
ground(204); person(58,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'One basket. Done.'}); machine(150,96,122,44,'add(item)',{size:13}); crate(172,166,78,34,'[ ]',{mono:true,fill:'y'}); text(211,217,'the default',{size:13})
```
When Python reads `def add(item, basket=[])`, it makes **one** basket and keeps it with the function.

```scene alt="Asha calls add with apple. The apple goes into the one basket."
ground(204); const a=person(54,202,{who:'asha',look:'r',pose:'give',mood:'happy',say:'add("apple")',smono:true}); held(a,'apple',{size:12}); arrow([124,150],[164,176]); crate(172,166,128,34,"['apple']",{mono:true,fill:'y',size:13}); text(236,217,'the same basket',{size:13})
```
Asha calls without a basket. Her apple goes into that one.

```scene alt="Ravi calls add with pen and finds an apple already lying in the basket."
ground(204); const a=person(54,202,{who:'ravi',look:'r',pose:'give',mood:'oh',say:"Whose apple\nis this?"}); held(a,'pen',{size:12}); crate(150,166,150,34,"['apple', 'pen']",{mono:true,fill:'r',size:13}); text(226,217,'still the same basket',{size:13})
```
Ravi calls next, also without a basket. The apple is still there.
:::

## See it happen

```python run type
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add("apple"))
print(add("pen"))
```

You wanted two baskets with one thing each. You got one basket with two things.

::: trace One list for all calls
```python run
def add(item, basket=[]):
    basket.append(item)
    return basket

a = add("apple")
b = add("pen")
print(a is b)
```
@ ?2 | First call. Nobody gave a basket, so `basket` is tied to the list that was made with the function.
@ 2 | "apple" goes into that list.
@ ?6 | Line 5 is over. The function returned the list, and `a` is tied to it.
@ ?2 | Second call. `basket` is tied to the **same** list, and the apple is in it.
@ ?7 | Line 6 is over. `b` is a second name for the list that `a` already holds.
@ 7 | `a is b` asks whether both names hold one object. They do.
:::

Python keeps the defaults on the function, and you can look at them:

```python run
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add.__defaults__)
add("apple")
print(add.__defaults__)
```

## The fix that everybody uses

Use `None` as the default, and make the list **inside** the function. The body runs on every call, so every call gets a new list.

```python run hl=1-3
def add(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add("apple"))
print(add("pen"))
print(add("milk", ["bread"]))
```

::: idea The rule
Never use a list, a dict or a set as a default. Use `None` and build it inside. Numbers, text, `True`, `None` and tuples are safe, because nobody can change them.
:::

::: trap A default can be too old as well
```python run vary
import time

def stamp(when=time.time()):
    return when

first = stamp()
time.sleep(0.05)
print(first == stamp())
```
`time.time()` ran once, when Python read the `def` line. Every call gets that same old moment. The fix is the same: `when=None`, and ask for the time inside.
:::

::: predict Does the second call see the change?
```python run
def visit(place, seen={"home"}):
    seen.add(place)
    return len(seen)

print(visit("park"))
print(visit("park"))
print(visit("shop"))
```
---
The set is shared too. The first call makes it two places. The second adds "park" again, which a set ignores. The third makes it three. The function remembers between calls, and nothing in the call shows it.
:::

::: exercise Repair it
This function should give each new player their own scores. Fix it.

```python run
def new_player(name, scores={}):
    scores["level"] = 1
    return {"name": name, "scores": scores}

asha = new_player("Asha")
om = new_player("Om")
om["scores"]["level"] = 9
print(asha)
```
---
```python run
def new_player(name, scores=None):
    if scores is None:
        scores = {}
    scores["level"] = 1
    return {"name": name, "scores": scores}

asha = new_player("Asha")
om = new_player("Om")
om["scores"]["level"] = 9
print(asha)
```
:::

::: quiz When is the default in `def f(x=[])` created?
- [x] Once, when Python runs the `def` line
- [ ] On every call without an argument
- [ ] On the first call only
---
The `def` line is an instruction like any other. Running it makes the function object, and the defaults with it. Calls only use what is there.
:::

::: recap
- Defaults are made once, with the function.
- A list, dict or set as a default is shared by all calls.
- Write `=None`, then `if x is None: x = []` inside.
- The same goes for `time.time()` and other values that should be fresh.
:::
