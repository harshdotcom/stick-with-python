---
title: Two names, one list
lead: Assignment never copies. When two names hold the same list, a change made through one name shows through the other.
docs: "Why did changing list y also change list x? | https://docs.python.org/3/faq/programming.html#why-did-changing-list-y-also-change-list-x; Identity comparisons | https://docs.python.org/3/reference/expressions.html#is-not"
---
::: strip
```scene alt="Asha and Ravi each hold a string. Both strings are tied to the same shopping list."
ground(196); const a=person(50,194,{who:'asha',pose:'pull',look:'r',tag:'mine'}); const b=person(270,194,{who:'ravi',pose:'pull',look:'l',tag:'yours'}); const c=paper(118,52,84,84,'milk\nrice',{size:15}); string(a.hr,[118,120]); string(b.hr,[202,120])
```
`yours = mine` gives the list a second name. There is still **one** list.

```scene alt="Ravi writes tea on the shared list."
ground(196); const a=person(50,194,{who:'asha',pose:'pull',look:'r',tag:'mine'}); const b=person(270,194,{who:'ravi',pose:'pull',look:'l',mood:'happy',tag:'yours',say:'I add tea.'}); paper(118,52,84,84,'milk\nrice\ntea',{size:15,hl:3}); string(a.hr,[118,120]); string(b.hr,[202,120])
```
Ravi adds something through his name.

```scene alt="Asha looks at the list, sees tea on it, and is surprised."
ground(196); const a=person(50,194,{who:'asha',pose:'pull',look:'r',mood:'oh',tag:'mine',say:'Tea?'}); const b=person(270,194,{who:'ravi',pose:'pull',look:'l',tag:'yours'}); paper(118,52,84,84,'milk\nrice\ntea',{size:15,hl:3}); string(a.hr,[118,120]); string(b.hr,[202,120])
```
Asha sees it through hers. Nobody made a copy, so nobody has a private list.
:::

## Watch it happen

::: trace One list, two strings
```python run
mine = ["milk", "rice"]
yours = mine
yours.append("tea")
yours = ["soap"]
print(mine)
```
@ 1 | One list, one name.
@ 2 | `yours` is tied to the same list. No copy.
@ 3 | `append` changes that one list. Both names see it.
@ 4 | `=` does something else: it ties `yours` to a new list. The old list is not touched.
@ 5 | `mine` still holds the old list, with the tea in it.
:::

Two things look alike and are not. `yours.append(...)` **changes the object**. `yours = ...` **moves the string**. Only the first one can surprise the other name.

::: idea Ask which one it is
Does this line change an object, or does it tie a name to another object? Changing is seen by everyone who holds the object. Tying concerns one name only.
:::

This is also what happens when you hand a list to a function. The parameter is one more name for your list:

```python run type
def add_tax(prices):
    prices.append("tax")

basket = ["milk", "rice"]
add_tax(basket)
print(basket)
```

## Same, or equal?

`==` asks whether two objects have the same **value**. `is` asks whether they are the very same **object**.

```python run
a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b)
print(a == c, a is c)
```

```scene cap="Two equal lists on the left, one list with two names on the right." alt="Left: a and b point to two separate boxes that both hold 1 and 2, marked equal. Right: a and c point to one box, marked is." w=560 h=170
const a=tag(60,45,'a'), b=tag(60,115,'b'); cells(130,30,['1','2'],{cw:32}); cells(130,100,['1','2'],{cw:32}); string(a.r,[130,45],{sag:5}); string(b.r,[130,115],{sag:5}); text(130,158,'a == b, but not a is b',{size:15}); const c=tag(330,45,'a'), d=tag(330,115,'c'); cells(410,64,['1','2'],{cw:32}); string(c.r,[410,74],{sag:3}); string(d.r,[410,86],{sag:6}); text(410,158,'a is c, and so a == c',{size:15}); line(265,16,265,140,{c:'dim'})
```

Use `==` nearly always. The one regular use of `is` is with `None`: `if result is None:`.

::: trap `is` with numbers and text
`x is 5` or `name is "Om"` can be true on one machine and false on another, because Python is allowed to reuse such objects or not. Python even warns when it reads such a line. Compare values with `==`.
:::

::: predict Three rows
```python run
row = [0, 0]
grid = [row, row, row]
grid[0][1] = 9
print(grid)
```
---
There is one row, and the grid holds it three times. The same happens with `[[0, 0]] * 3`. To get three separate rows, write three lists, or build them in a loop. [Comprehensions](@comprehensions) do it in one line.
:::

::: exercise Repair the function
`best_two(scores)` should return the two highest scores, but it ruins the list of the caller: afterwards `results` is sorted too. (`sort(reverse=True)` puts the highest first.) Find the cause and repair it.

```python run
def best_two(scores):
    scores.sort(reverse=True)
    return scores[:2]

results = [5, 9, 7]
print(best_two(results))
print(results)
```
---
`scores` is a second name for `results`, and `sort` changes the list in place. `sorted` makes a new list and leaves the old one alone:

```python run
def best_two(scores):
    return sorted(scores, reverse=True)[:2]

results = [5, 9, 7]
print(best_two(results))
print(results)
```
:::

::: quiz `a` is a list. After `b = a`, which line changes what `a` shows?
- [ ] `b = [1, 2, 3]`
- [ ] `b = b + [4]`
- [x] `b.append(4)`
---
The first two tie `b` to another list. Only `append` changes the shared one. (`b += [4]` would also change it: for lists, `+=` works in place.)
:::

::: recap
- `b = a` makes a second name, never a copy.
- Changing the object is seen through every name. Tying a name to something else is not.
- A function that gets your list gets the real one.
- `==` compares values, `is` compares objects. Use `is` for `None`.
:::
