---
title: Tools for loops
lead: enumerate counts along, zip walks through two rows side by side, and any and all answer a question about a whole row.
docs: "Looping techniques | https://docs.python.org/3/tutorial/datastructures.html#looping-techniques; Built-in functions | https://docs.python.org/3/builtins/functions.html"
---
::: strip
```scene alt="Tara gives each friend in the row a number card: 1, 2 and 3."
ground(204); person(46,202,{who:'tara',pose:'give',look:'r',mood:'happy'}); ['ravi','meera','om'].forEach((n,i)=>{const p=person(130+i*70,202,{who:n,look:'l'}); box(118+i*70,140,26,26,String(i+1),{mono:true,fill:'y',size:15})})
```
`enumerate`: every member comes with its number.

```scene alt="Two rows of friends face each other and shake hands in pairs."
[['asha','kabir'],['ravi','zoya'],['om','dev']].forEach(([a,b],i)=>{ person(30+i*102,190,{who:a,look:'r',k:.78,pose:'give'}); person(86+i*102,190,{who:b,look:'l',k:.78,pose:'give'}); }); ground(191); text(160,34,'names and jobs, two by two',{size:15.5})
```
`zip`: the first with the first, the second with the second.

```scene alt="Py asks a row of three whether all have their hand up. Two do, one does not."
ground(204); person(42,202,{who:'py',look:'r',say:'All of you?',sx:52}); person(140,202,{who:'ravi',look:'l',pose:'up',mood:'happy'}); person(210,202,{who:'zoya',look:'l',pose:'up',mood:'happy'}); person(280,202,{who:'om',look:'l',mood:'sad'}); cross(288,66,8)
```
`all` needs every one of them. `any` is happy with one.
:::

## Count along

You need the member and its number? Beginners write a counter by hand. `enumerate` does it for you.

```python run type
queue = ["Ravi", "Meera", "Om"]
for number, name in enumerate(queue, start=1):
    print(f"{number}. {name}")
```

Without `start`, it begins with 0, like the index. Now you know why you rarely see `for i in range(len(queue))` in good Python: if you want the members, loop over the members.

## Side by side

```python run
names = ["Asha", "Ravi", "Om"]
marks = [9, 7, 8]
for name, mark in zip(names, marks):
    print(name, mark)
print(dict(zip(names, marks)))
```

`zip` takes one member of each row at a time and makes a tuple of them, which the loop [unpacks](@unpacking). `dict(zip(keys, values))` is the shortest way from two lists to a dictionary.

::: trap One row is shorter
```python run
names = ["Asha", "Ravi", "Om"]
marks = [9, 7]
for name, mark in zip(names, marks):
    print(name, mark)
```
Om disappears, and nobody tells you. If the rows **must** have the same length, say so:

```python error=ValueError
names = ["Asha", "Ravi", "Om"]
marks = [9, 7]
for name, mark in zip(names, marks, strict=True):
    print(name, mark)
```
:::

## Backwards, summed up, questioned

```python run
steps = ["mix", "bake", "eat"]
for step in reversed(steps):
    print(step)

marks = [9, 7, 8]
print(sum(marks), min(marks), max(marks))
print(sum(marks) / len(marks))
```

`any` and `all` take a row of true-or-false values. They are most useful with a test for each member, written right inside the brackets:

```python run
marks = [9, 7, 8]
print(any(m < 5 for m in marks))
print(all(m >= 5 for m in marks))
```

Read the first one as "is any mark below 5?". The form `test for m in marks` hands over one answer after the other. You will meet it again in [comprehensions](@comprehensions).

::: predict An empty row
```python run
print(any([]))
print(all([]))
```
---
In an empty row there is not one that is true, so `any` is `False`. There is also not one that breaks the rule, so `all` is `True`. This is logic, not a mistake, but it can surprise you: "all orders are paid" is true when there are no orders.
:::

::: trace What enumerate and zip hand over
```python run
days = ["Mon", "Tue"]
hours = [3, 5]
for pair in zip(days, hours):
    day, h = pair
    print(day, h)
```
@ 2 | Two separate lists.
@ 3 | The first round. `pair` is a tuple with one member of each list.
@ 4 | Unpacked into two names. Most people write `for day, h in zip(...)` and save this line.
@ 5 | The first pair is printed.
@ 4 | The second round, with the second members.
@ end | Both lists are finished, and so is the loop.
:::

::: exercise Who did better?
`first = [5, 8, 6]` and `second = [7, 8, 4]` are the points of two games in three rounds. Print for each round, numbered from 1, whether it got "better", "same" or "worse". Then print whether every round of the second game had at least 4 points.
---
```python run
first = [5, 8, 6]
second = [7, 8, 4]
for number, (a, b) in enumerate(zip(first, second), start=1):
    if b > a:
        word = "better"
    elif b == a:
        word = "same"
    else:
        word = "worse"
    print(number, word)
print(all(points >= 4 for points in second))
```
`enumerate` gives a number and a pair. The brackets in `(a, b)` open the pair.
:::

::: quiz What does `list(zip([1, 2, 3], "ab"))` give?
- [ ] An error, because the rows differ in length
- [x] `[(1, 'a'), (2, 'b')]`
- [ ] `[(1, 'a'), (2, 'b'), (3, None)]`
---
`zip` stops with the shortest row. Only `strict=True` turns a difference into an error.
:::

::: recap
- `for i, x in enumerate(items, start=1)` counts along.
- `for a, b in zip(xs, ys)` walks side by side and stops at the shorter one. Add `strict=True` to be safe.
- `reversed` goes backwards, `sum`, `min` and `max` sum a row up.
- `any(test for x in items)` and `all(test for x in items)` ask about the whole row.
:::
