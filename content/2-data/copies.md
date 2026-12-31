---
title: Shallow and deep copies
lead: Sometimes you want your own copy. A quick copy makes a new outer list but shares everything inside it, and only a deep copy goes all the way down.
docs: "copy, shallow and deep copy operations | https://docs.python.org/3/library/copy.html"
---
::: strip
```scene alt="Meera has a cabinet with two folders in it. Kabir wants one like it."
ground(204); const m=person(50,202,{who:'meera',pose:'point',look:'r'}); cabinet(112,116,['folder A','folder B'],{w:88,rh:42}); person(262,202,{who:'kabir',look:'l',mood:'happy',say:'One for me too?'})
```
A list of lists is like a cabinet with folders in it.

```scene alt="Two cabinets, both with strings to the same two folders in the middle."
cabinet(14,70,['0','1'],{w:46,rh:42}); cabinet(258,70,['0','1'],{w:46,rh:42}); paper(124,30,70,62,3,{fill:'y'}); paper(124,122,70,62,3,{fill:'y'}); arrow([60,90],[120,64],{c:'b'}); arrow([60,134],[120,150],{c:'b'}); arrow([258,90],[198,64],{c:'b'}); arrow([258,134],[198,150],{c:'b'}); text(37,60,'mine',{mono:true,size:14}); text(281,60,'copy',{mono:true,size:14}); text(160,212,'two cabinets, the same folders',{size:15})
```
A **shallow** copy is a new cabinet that points to the same folders.

```scene alt="Two cabinets, each with its own two folders."
cabinet(14,70,['0','1'],{w:46,rh:42}); cabinet(258,70,['0','1'],{w:46,rh:42}); paper(92,40,48,50,3,{fill:'y'}); paper(92,124,48,50,3,{fill:'y'}); paper(180,40,48,50,3,{fill:'g'}); paper(180,124,48,50,3,{fill:'g'}); arrow([60,90],[89,68],{c:'b'}); arrow([60,134],[89,148],{c:'b'}); arrow([258,90],[231,68],{c:'b'}); arrow([258,134],[231,148],{c:'b'}); text(37,60,'mine',{mono:true,size:14}); text(281,60,'copy',{mono:true,size:14}); text(160,212,'nothing is shared',{size:15})
```
A **deep** copy also copies the folders, and what is in them.
:::

## The quick copy

For a flat list, one that holds only numbers and text, these three do the same job:

```python run type
mine = [3, 1, 2]
one = mine.copy()
two = list(mine)
three = mine[:]
one.append(9)
print(mine, one)
print(two == mine, two is mine, three is mine)
```

The copy is equal but not the same object, so changing one leaves the other alone. Numbers and text can never change, so it does no harm that both lists hold the same ones.

## Where the quick copy stops

::: trace A shallow copy shares the inside
```python run
week = [["swim"], ["read"]]
plan = week.copy()
plan.append(["rest"])
plan[0].append("run")
print(week)
```
@ 1 | A list that holds two lists.
@ 2 | `plan` is a new outer list, but its arrows go to the same inner lists.
@ 3 | A new member goes into `plan` only. So far, so good.
@ 4 | Now we change an **inner** list, and that one is shared.
@ 5 | `week` has changed too, although we only spoke to `plan`.
:::

`copy.deepcopy` copies everything it can reach:

```python run
from copy import deepcopy

week = [["swim"], ["read"]]
plan = deepcopy(week)
plan[0].append("run")
print(week)
print(plan)
```

`from copy import deepcopy` fetches a tool that comes with Python. You will read more about it in [modules](@modules).

::: predict Which one changes?
```python run
team = ["Asha", ["Om", "Dev"]]
other = team[:]
other[0] = "Tara"
other[1][0] = "Zoya"
print(team)
```
---
`other[0] = ...` ties a place of the **new** outer list to something else, so `team` keeps Asha. `other[1][0] = ...` reaches into the inner list, which both share, so Om is gone in both.
:::

::: trap Copying everything, to be safe
A deep copy of a big structure costs time and memory, every time. Often the better answer is not to change the thing at all: build a new list with what you need, and leave the old one as it is. Reach for `deepcopy` when you must change nested data and someone else still needs the original.
:::

::: exercise A fresh board
`empty` is a board of three rows. Make a `game` that starts as a copy, and put `"X"` in its middle. `empty` must stay empty. Do it once with `deepcopy` and once with a loop that copies each row.
---
```python run
from copy import deepcopy

empty = [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]]

game = deepcopy(empty)
game[1][1] = "X"

second = []
for row in empty:
    second.append(row.copy())
second[1][1] = "X"

print(game == second)
print(empty)
```
The loop works because the rows themselves hold only text.
:::

::: quiz When is a shallow copy enough?
- [x] When the members themselves never change, like numbers and text
- [ ] When the list is short
- [ ] Never, always use `deepcopy`
---
What counts is not the length but whether the shared members can change.
:::

::: recap
- `items.copy()`, `list(items)` and `items[:]` copy the outer list only.
- Inner lists are then shared, and a change inside shows in both.
- `copy.deepcopy` copies everything, at a price.
- Building a new list is often better than copying and changing.
:::
