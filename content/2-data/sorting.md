---
title: Sorting
lead: Sorting needs one thing from you, an answer to the question "sort by what?". You give it as a small function, the key.
docs: "Sorting techniques | https://docs.python.org/3/howto/sorting.html; sorted | https://docs.python.org/3/builtins/functions.html#sorted"
---
::: strip
```scene alt="Four friends of different height stand in no order. Meera is about to sort them."
ground(204); person(46,202,{who:'meera',pose:'think',look:'r',mood:'think'}); [['kabir',.9],['om',.86],['dev',1.05],['zoya',.75]].forEach(([n,k],i)=>person(120+i*54,202,{who:n,k,look:'l'})); text(200,44,'Sort them. By what?',{size:16})
```
By height? By age? By name? Python cannot know. You have to say it.

```scene alt="Each friend now holds a card with a number, their age. Meera reads the cards."
ground(204); person(42,202,{who:'meera',pose:'point',look:'r',mood:'happy',say:'By age.'}); [['kabir',.9,'31'],['om',.86,'9'],['dev',1.05,'24'],['zoya',.75,'19']].forEach(([n,k,t],i)=>{person(120+i*54,202,{who:n,k,look:'l'}); box(107+i*54,150,28,24,t,{mono:true,fill:'y',size:13})})
```
The **key** function gives each one a card with the value that counts.

```scene alt="The four friends stand in the order of the cards: 9, 19, 24, 31."
ground(204); [['om',.86,'9'],['zoya',.75,'19'],['dev',1.05,'24'],['kabir',.9,'31']].forEach(([n,k,t],i)=>{person(50+i*72,202,{who:n,k,look:'l',mood:'happy'}); box(36+i*72,150,28,24,t,{mono:true,fill:'g',size:13})})
```
Python sorts the cards and moves the people with them.
:::

## Two ways to sort

```python run type
marks = [7, 9, 4]
print(sorted(marks))
print(marks)
marks.sort()
print(marks)
print(sorted(marks, reverse=True))
```

`sorted(items)` takes any row, leaves it alone and **returns a new list**. `items.sort()` works only on a list, changes it **in place** and returns `None`. If in doubt, use `sorted`.

Text is sorted letter by letter, and by the number behind each letter. The capitals A to Z come before the small letters a to z:

```python run
names = ["om", "Zoya", "asha", "Dev"]
print(sorted(names))
print(sorted(names, key=str.lower))
```

## Sort by what?

`key` takes a function. Python calls it once for each member and sorts by the answers. The members themselves stay as they are.

```python run
words = ["banana", "fig", "cherry", "kiwi"]
print(sorted(words, key=len))

def age(person):
    return person["age"]

people = [
    {"name": "Kabir", "age": 31},
    {"name": "Om", "age": 9},
    {"name": "Dev", "age": 24},
]
for p in sorted(people, key=age):
    print(p["name"], p["age"])
print(max(people, key=age)["name"])
```

Note that it is `key=len` and `key=age`, without brackets. You hand over the function itself, and Python calls it.

For such tiny functions there is a short form, `lambda`. `lambda p: p["age"]` means "a function that takes `p` and returns `p["age"]`". `max` and `min` accept a key as well.

```python run
people = [("Kabir", 31), ("Om", 9), ("Dev", 24)]
print(sorted(people, key=lambda p: p[1]))
```

## Sort by two things

Return a tuple. Python compares the first members, and only if they are equal the second ones. A minus sign turns the order of a number round.

```python run
results = [("Om", 8), ("Asha", 9), ("Dev", 8), ("Tara", 9)]
print(sorted(results, key=lambda r: (-r[1], r[0])))
```

Highest points first, and equal points by name.

::: trace The key decides, equals keep their places
```python run
words = ["pear", "fig", "plum"]
words.sort(key=len)
first = words[0]
print(words)
```
@ 1 | No order yet.
@ 2 | "fig" has 3 letters and goes to the front. "pear" and "plum" are equal by this key, so they keep the order they had.
@ 4 | The same list, sorted in place.
:::

That promise has a name: sorting in Python is **stable**. You can sort by the less important thing first and by the more important one after it, and the first order survives among equals.

::: trap Sorted, and gone
```python error=TypeError
marks = [7, 9, 4]
best = marks.sort()
print(best[0])
```
`sort()` returns `None`. The list was sorted, but `best` holds nothing. Write `best = sorted(marks)`.
:::

::: trap Apples and numbers
```python error=TypeError
print(sorted([3, "2", 1]))
```
Python will not guess whether `"2"` is smaller than `3`. Say how to compare them. With `key=int`, all three are compared as whole numbers.
:::

::: exercise A league table
Each team is a tuple of name, points and goals. Print the table: most points first, then most goals, then the name. Number the lines from 1.

```python run quiet
teams = [("Lions", 6, 9), ("Bears", 7, 4), ("Hawks", 6, 11), ("Ants", 7, 4)]
```
---
```python run
teams = [("Lions", 6, 9), ("Bears", 7, 4), ("Hawks", 6, 11), ("Ants", 7, 4)]
table = sorted(teams, key=lambda t: (-t[1], -t[2], t[0]))
for place, (name, points, goals) in enumerate(table, start=1):
    print(f"{place}. {name:6} {points} {goals:>2}")
```
:::

::: quiz What does `sorted("cab")` return?
- [ ] `"abc"`
- [x] `['a', 'b', 'c']`
- [ ] An error, text cannot be sorted
---
`sorted` accepts any row and always returns a **list**. To get text back, use `"".join(sorted("cab"))`.
:::

::: recap
- `sorted(items)` returns a new list, `items.sort()` changes the list and returns `None`.
- `key=function` answers "sort by what?". `reverse=True` turns the order round.
- A tuple as key sorts by several things, with `-` for falling numbers.
- Equal members keep their order.
:::
