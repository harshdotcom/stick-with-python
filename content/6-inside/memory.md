---
title: How memory is kept clean
lead: Every object counts how many strings are tied to it. When the count reaches zero, CPython removes the object at once. Only circles need a second helper.
docs: "Garbage collector interface | https://docs.python.org/3/library/gc.html; weakref | https://docs.python.org/3/library/weakref.html; sys.getrefcount() | https://docs.python.org/3/library/sys.html#sys.getrefcount"
---
::: strip
```scene alt="Two people hold strings to one box. A counter on the box shows 2."
ground(196); const m=person(52,194,{who:'meera',pose:'pull',look:'r',tag:'a',mood:'happy'}); const k=person(268,194,{who:'kabir',pose:'pull',look:'l',tag:'b',mood:'happy'}); box(120,70,80,44,'[1, 2]',{mono:true}); box(138,44,44,22,'2',{mono:true,fill:'y',size:13}); string(m.hr,[122,114]); string(k.hr,[198,114])
```
Two strings lead to the list, so its **reference count** is 2.

```scene alt="Only Meera still holds a string. The counter shows 1."
ground(196); const m=person(52,194,{who:'meera',pose:'pull',look:'r',tag:'a',mood:'happy'}); person(268,194,{who:'kabir',look:'l'}); box(120,70,80,44,'[1, 2]',{mono:true}); box(138,44,44,22,'1',{mono:true,fill:'y',size:13}); string(m.hr,[122,114])
```
`del b` cuts one string. The list stays, because somebody still needs it.

```scene alt="Nobody holds a string. The box drops into a bin and the counter shows 0."
ground(204); person(60,202,{who:'meera',look:'r',mood:'calm'}); box(172,62,80,40,'[1, 2]',{mono:true,dash:true,tc:'dim'}); box(190,36,44,22,'0',{mono:true,fill:'r',size:13}); arrow([212,108],[212,158],{c:'r'}); bin(212,202)
```
The last string is gone. The count is 0, and CPython frees the memory immediately.
:::

## Count the strings

`sys.getrefcount` shows the count. The call itself ties one more string while it looks, so at the top level of a program the number is one higher than you expect.

```python run type
import sys

tea = ["green", "black"]
print(sys.getrefcount(tea))
shelf = tea
box = [tea]
print(sys.getrefcount(tea))
del shelf
print(sys.getrefcount(tea))
```

A list counts as a holder too: its places hold strings, as names do. The exact numbers are a detail of CPython, and newer versions skip some of the counting to save time.

`del shelf` does not delete the object. It removes the **name** and cuts its string. The object goes only when nobody is left.

```python run
class Cup:
    def __init__(self, name):
        self.name = name

    def __del__(self):
        print(self.name, "is cleared away")

first = Cup("red cup")
second = first
del first
print("one name left")
second = None
print("no name left")
```

The method `__del__` runs when the object is removed. It is useful here to watch, but don't build on it. For files and connections, use `with`.

::: trace A function cleans up after itself
```python run
def total(prices):
    parts = [p * 2 for p in prices]
    return sum(parts)

bill = total([10, 20])
print(bill)
```
@ ?3 | Inside the function, `parts` holds a new list.
@ ?6 | The function has ended. Its names are gone, and with them the last string to both lists. Only the result stays.
:::

A few objects are never removed: `None`, `True`, small numbers and others that every program needs. They are **immortal**, and their count is a fixed, very large number.

## Circles

Now two objects hold each other.

```scene w=640 h=210 alt="Two boxes, node a and node b, hold strings to each other, and each has the count 1. No person holds either. Dev from the garbage collector finds them." cap="Nobody outside holds either box, yet each count is 1. Counting alone would keep them for ever."
ground(190); box(90,78,110,48,'node a',{mono:true,fill:'w'}); box(290,78,110,48,'node b',{mono:true,fill:'w'}); box(122,52,46,22,'1',{mono:true,fill:'y',size:13}); box(322,52,46,22,'1',{mono:true,fill:'y',size:13}); arrow([202,90],[288,90],{c:'b'}); arrow([288,116],[202,116],{c:'b'}); person(530,188,{who:'dev',look:'l',pose:'point',mood:'think',say:'Who can reach these?'}); text(245,160,'a circle',{size:15,c:'soft'})
```

```python run
import gc

class Node:
    def __init__(self, name):
        self.name = name
        self.friend = None

    def __del__(self):
        print(self.name, "removed")

a, b = Node("a"), Node("b")
a.friend, b.friend = b, a
del a, b
print("names are gone, the circle still stands")
gc.collect()
print("done")
```

The **garbage collector** looks from time to time for groups of objects that only hold each other, and removes them. It runs by itself. You can call `gc.collect()`, but you seldom need to.

## A string that does not hold

Sometimes you want to know an object without keeping it alive, for example in a cache. A **weak reference** does that.

```python run
import weakref

class Photo:
    pass

photo = Photo()
look = weakref.ref(photo)
print(look() is photo)
del photo
print(look())
```

Call the weak reference to get the object, or `None` if it is gone. Instances of your own classes, functions and sets can be watched this way. Plain lists, dictionaries, numbers and text cannot.

::: trap A forgotten holder
```python run
history = []

def load(name):
    data = [name] * 1000
    history.append(data)
    return len(data)

for name in ["asha", "ravi", "om"]:
    load(name)
print(len(history), "lists are still in memory")
```
Python almost never loses memory by accident. What people call a leak is usually a list or dictionary at the top level that only ever grows. Something still holds a string.
:::

::: exercise When does it go?
Predict the order of the three printed lines, then run it with the class `Cup` from above: make a cup in a list, delete the name, print `"list"`, then clear the list.
---
```python run
class Cup:
    def __del__(self):
        print("cleared")

cup = Cup()
shelf = [cup]
del cup
print("list")
shelf.clear()
print("end")
```
`list`, `cleared`, `end`. The list held the last string until `clear()` cut it.
:::

::: quiz What does `del x` do?
- [ ] It frees the memory of the object behind `x`
- [x] It removes the name `x`. The object goes only if nothing else holds it
- [ ] It asks the garbage collector to run
---
Names and objects are two different things. `del` works on the name.
:::

::: recap
- CPython counts the references to each object and frees it at zero.
- `del` and leaving a function cut strings. They do not destroy objects directly.
- The garbage collector finds circles that nobody outside can reach.
- A weak reference watches an object without keeping it alive.
- Growing memory usually means a container that still holds things.
:::
