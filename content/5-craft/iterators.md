---
title: Iterators
lead: A for loop asks for one thing at a time. Whoever answers is called an iterator, and once you know the two questions a loop asks, you can make your own objects loopable.
docs: "Iterators | https://docs.python.org/3/builtins/stdtypes.html#iterators; iter() and next() | https://docs.python.org/3/builtins/functions.html#iter; Glossary: iterable | https://docs.python.org/3/glossary.html#term-iterable"
---
::: strip
```scene alt="Tara stands beside a shelf with three boxes marked tea, milk and salt. Om stands in front and asks for a helper."
ground(204); cells(24,120,['tea','milk','salt'],{cw:48,h:34,size:13}); line(24,154,24,202); line(168,154,168,202); person(268,202,{who:'om',look:'l',pose:'point',mood:'happy',say:'Who can help me?'}); text(96,106,'the shelf: an iterable',{size:14})
```
A shelf holds things. It does not walk around with you. In Python it is an **iterable**: `iter(shelf)` gives you a helper.

```scene alt="Zoya, the helper, stands at the shelf with a pointer on the first box and hands tea to Om, who says next."
ground(204); cells(20,52,[['tea','y'],'milk','salt'],{cw:48,h:32,size:13}); const z=person(192,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); arrow([44,112],[44,90],{c:'b'}); text(44,128,'I am here',{size:13,c:'b'}); held(z,'tea',{dx:12}); person(286,202,{who:'om',look:'l',mood:'happy',say:'next!'})
```
The helper is the **iterator**. It remembers one place. Each `next()` gives you one thing and moves one place on.

```scene alt="The pointer is behind the last box. Zoya shrugs and says StopIteration. Om is surprised."
ground(204); cells(20,42,['tea','milk','salt'],{cw:40,h:30,size:12}); arrow([160,102],[160,76],{c:'r'}); person(96,202,{who:'zoya',pose:'shrug',mood:'calm'}); person(262,202,{who:'om',look:'l',mood:'oh',say:'next!'}); text(236,30,'StopIteration',{mono:true,size:13,c:'r'})
```
Nothing left. The helper raises `StopIteration`, and that is how a `for` loop knows that it is finished.
:::

## Two questions

Every `for` loop asks the same two questions. First `iter(thing)`: "who will hand me your items?" Then, again and again, `next(helper)`: "the next one, please."

You can ask them yourself:

```python run type
shelf = ["tea", "milk"]
helper = iter(shelf)
print(next(helper))
print(next(helper))
print(next(helper, "nothing left"))
```

The second argument of `next` is what you get when nothing is left. Without it, Python raises an error:

```python error=StopIteration
helper = iter(["tea"])
next(helper)
next(helper)
```

So this is a `for` loop with its cover taken off:

```python run
shelf = ["tea", "milk"]

helper = iter(shelf)
while True:
    try:
        item = next(helper)
    except StopIteration:
        break
    print(item)
```

- An **iterable** is anything that `iter()` accepts: lists, texts, dicts, sets, files, ranges.
- An **iterator** is the helper that `iter()` returns. It has a place, and it only moves forward.

::: predict One helper, two loops
```python run
numbers = iter([1, 2, 3, 4])
for n in numbers:
    if n == 2:
        break
print(list(numbers))
```
---
`[3, 4]`. The loop stopped, but the helper kept its place. `list` carried on asking from there.
:::

::: trap An iterator can be used up
```python run
names = ["Asha", "Ravi", "Om"]
pairs = zip(names, [24, 31, 9])
print(list(pairs))
print(list(pairs))
```
`zip`, `map`, `filter`, `enumerate` and open files are iterators. The first `list` took everything, so the second gets nothing, and **no error warns you**. If you need the items twice, keep them: `pairs = list(zip(...))`.
:::

## Make your own

An object becomes iterable with one method, `__iter__`, that returns an iterator. An iterator needs `__next__`, and an `__iter__` that returns itself.

```python run
class Countdown:
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        return CountdownHelper(self.start)


class CountdownHelper:
    def __init__(self, now):
        self.now = now

    def __iter__(self):
        return self

    def __next__(self):
        if self.now == 0:
            raise StopIteration
        self.now -= 1
        return self.now + 1


launch = Countdown(3)
print(list(launch))
print(list(launch))   # works again: each loop gets a new helper
```

Why two classes? The countdown is the shelf, and the helper keeps the place. If one object did both jobs, two loops over it would push each other's place forward. The [next lesson](@generators) writes the same thing in four lines.

::: exercise Every second one
Write a class `EverySecond` that takes a list and gives back items 0, 2, 4 and so on, one by one. Do not use slicing.
---
```python run
class EverySecond:
    def __init__(self, items):
        self.items = items
        self.place = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.place >= len(self.items):
            raise StopIteration
        item = self.items[self.place]
        self.place += 2
        return item


for name in EverySecond(["Asha", "Ravi", "Om", "Dev", "Tara"]):
    print(name)
```
This one is its own helper, so it can be used only once. For a short job that is fine.
:::

::: quiz What does `iter()` return when you give it something that is already an iterator?
- [ ] A fresh copy that starts at the beginning
- [ ] An error
- [x] The same iterator, at the same place
---
An iterator answers `iter()` with itself. That is why a second loop over it finds nothing left.
:::

::: recap
- `iter(thing)` asks for a helper, and `next(helper)` asks for one item.
- `StopIteration` means "nothing left". A `for` loop handles it for you.
- A list can be looped over again and again. An iterator only once.
- `zip`, `map` and files are iterators: keep a list if you need the items twice.
:::
