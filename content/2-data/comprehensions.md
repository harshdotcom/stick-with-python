---
title: Comprehensions
lead: "Take each member, change it, keep some, and make a new list. That is so common that Python has a one-line form for it, and it reads almost like a sentence."
docs: "List comprehensions | https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions; Displays for lists, sets and dictionaries | https://docs.python.org/3/reference/expressions.html#displays-for-lists-sets-and-dictionaries"
---
::: strip
```scene alt="A belt brings the numbers 1, 2 and 3 to Py, who puts 1, 4 and 9 on a second belt."
belt(10,160,120); [18,54,90].forEach((x,i)=>box(x,130,28,28,['1','2','3'][i],{mono:true,fill:'y'})); ground(204,130,190); person(160,202,{who:'py',look:'r',mood:'happy',pose:'both'}); belt(190,160,122); [200,238,276].forEach((x,i)=>box(x,130,28,28,['1','4','9'][i],{mono:true,fill:'g'})); text(160,40,'x * x  for each x',{mono:true,size:15})
```
Each member goes through the same small step. Out comes a **new** list.

```scene alt="Tara stands at the belt and stops the 2. Only 1 and 3 pass."
belt(10,160,300); box(24,130,28,28,'2',{mono:true,fill:'r'}); person(110,148,{who:'tara',look:'l',pose:'stop',k:.82,mood:'calm'}); [190,250].forEach((x,i)=>box(x,130,28,28,['1','3'][i],{mono:true,fill:'y'})); text(190,36,'if x is odd',{size:16}); text(38,122,'no',{size:14,c:'r'}); text(234,122,'yes',{size:14,c:'g'})
```
An `if` at the end is the guard. It lets only some members pass.

```scene alt="Kabir reads a sheet on which three parts are marked: what, for each, if."
ground(204); person(44,202,{who:'kabir',look:'r',mood:'happy',pose:'point'}); box(92,92,62,32,'x * x',{mono:true,fill:'g',size:14}); box(158,92,152,32,'for x in items',{mono:true,fill:'b',size:14}); box(158,138,96,32,'if x > 2',{mono:true,fill:'y',size:14}); text(123,82,'what',{size:14}); text(234,82,'from where',{size:14}); text(284,159,'which',{size:14})
```
Read it in this order: from where, which ones, and what to make of them.
:::

## From three lines to one

::: trace The long way first
```python run
squares = []
for x in [1, 2, 3]:
    squares.append(x * x)
print(squares)
```
@ 1 | An empty list to fill.
@ 3 | The first member goes in.
@ 3 | The second.
@ 3 | The third.
@ 4 | Done. Three lines to build one list.
:::

The same as a **list comprehension**:

```python run type
squares = [x * x for x in [1, 2, 3]]
print(squares)

names = ["asha", "ravi", "om"]
print([name.title() for name in names])
print([len(name) for name in names])
```

The square brackets say that a list will come out. First you write **what** goes in, then the loop that delivers it.

## Keep only some

```python run
marks = [9, 3, 7, 4, 8]
print([m for m in marks if m >= 5])

orders = [{"who": "Asha", "paid": True}, {"who": "Om", "paid": False}]
print([o["who"] for o in orders if not o["paid"]])
```

This `if` decides **whether** a member goes in. If you want to choose between two values instead, the choice belongs to the front, and it needs an `else`:

```python run
marks = [9, 3, 7]
print(["pass" if m >= 5 else "fail" for m in marks])
```

## Sets and dictionaries too

Curly brackets make a set, and with a colon a dictionary.

```python run
words = ["fig", "kiwi", "plum", "fig"]
print({w: len(w) for w in words})
print(sorted({len(w) for w in words}))

prices = {"tea": 20, "coffee": 35}
print({drink: p * 2 for drink, p in prices.items()})
print([[0] * 3 for _ in range(2)])
```

The last line makes two **separate** rows, which [`[row] * 2`](@aliasing) does not.

::: predict Which is it, a list, a set or a dict?
```python run
print([n for n in "banana" if n != "a"])
print(len({n for n in "banana"}))
print({n: "banana".count(n) for n in "banana"})
```
---
A list with doubles, then the size of a set without doubles, then a dictionary. In the dictionary each key appears once, although the loop met "a" three times.
:::

## When not to use one

::: trap One line that nobody can read
```python run
rows = [[1, 2], [3, 4]]
print([x * 10 for row in rows for x in row if x != 3])
```
Two loops in one comprehension are allowed. They run in the order in which you read them, outer loop first. Beyond this, write a normal `for`. One line is not better than four if the reader needs four times as long.
:::

Do not use a comprehension only to make something happen, as in `[print(x) for x in items]`. It builds a list of `None` that no one wants. For actions, a plain loop is the honest form.

::: exercise Three in one line each
Start with `temps = {"Pune": 31, "Delhi": 38, "Goa": 33}`. Make (1) a list of the cities above 32 degrees, (2) a dictionary with the temperatures in Fahrenheit, rounded (`c * 9 / 5 + 32`), and (3) a list of texts such as "Pune: 31".
---
```python run
temps = {"Pune": 31, "Delhi": 38, "Goa": 33}
print([city for city, c in temps.items() if c > 32])
print({city: round(c * 9 / 5 + 32) for city, c in temps.items()})
print([f"{city}: {c}" for city, c in temps.items()])
```
:::

::: quiz What is wrong with `[x for x in nums if x > 0 else 0]`?
- [ ] Nothing, it replaces negative numbers by 0
- [x] The `if` at the end only filters, so it cannot have an `else`
- [ ] A comprehension may not contain `if`
---
To replace values, put the choice in front: `[x if x > 0 else 0 for x in nums]`.
:::

::: recap
- `[what for x in items if test]` builds a new list.
- An `if` at the end filters. A choice `a if test else b` stands in front.
- `{...}` makes a set, `{key: value ...}` a dictionary.
- If it does not fit on one line that you can read aloud, use a loop.
:::
