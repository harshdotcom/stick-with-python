---
title: Count and group with dictionaries
lead: Most work with dictionaries comes down to two moves. Count how often something occurs, or put things into groups. Learn both by hand, then use the ready-made tools.
docs: "collections: Counter and defaultdict | https://docs.python.org/3/library/collections.html; dict.setdefault | https://docs.python.org/3/builtins/stdtypes.html#dict.setdefault"
---
::: strip
```scene alt="Dev looks at a row of fruit and makes a mark in a table for each one."
ground(204); person(48,202,{who:'dev',pose:'point',look:'r',mood:'happy',say:'One more.',sx:46}); cells(112,62,['fig',['plum'],['fig','y'],'fig'],{cw:50,h:30,size:14}); cabinet(120,116,[['fig:  1 + 1','y'],'plum: 1'],{w:130,rh:36,size:15}); arrow([237,96],[215,113],{c:'b'})
```
**Counting**: the thing is the key, the number is the value. See it again, add 1.

```scene alt="Asha sorts four name cards into two trays, one marked 4 and one marked 5."
ground(204); const a=person(48,202,{who:'asha',pose:'give',look:'r',mood:'happy'}); held(a,'Meera',{size:13,dy:-4}); crate(142,86,150,40,'Asha Ravi',{mono:true,size:14}); crate(142,152,150,40,'Meera Kabir',{mono:true,size:14}); text(302,111,'4',{mono:true,size:16,anchor:'start'}); text(302,177,'5',{mono:true,size:16,anchor:'start'}); text(216,66,'trays by length of the name',{size:14}); arrow([108,132],[136,168],{c:'b'})
```
**Grouping**: the group is the key, and the value is a **list** of its members.

```scene alt="Om has a card but there is no tray for it. Py puts a new empty tray in front of him."
ground(204); const o=person(52,202,{who:'om',pose:'give',look:'r',mood:'oh'}); held(o,'Om',{size:13}); crate(132,158,84,38,'[ ]',{mono:true,size:16,fill:'g'}); person(270,202,{who:'py',pose:'give',look:'l',mood:'happy',say:'New tray for 2.',sx:248}); 
```
The first member of a group needs a new, empty tray. That is the only tricky part.
:::

## Count by hand

::: trace Counting letters
```python run
seen = {}
for ch in "ana":
    seen[ch] = seen.get(ch, 0) + 1
print(seen)
```
@ 1 | An empty dictionary.
@ 3 | First "a": `get` finds nothing and returns 0. Plus 1 makes 1.
@ 3 | "n" is new as well.
@ 3 | "a" again. This time `get` finds 1, and it becomes 2.
@ 4 | Two times "a", once "n".
:::

`seen.get(ch, 0) + 1` is worth learning by heart. It reads: "what I have so far, or 0, plus one more".

## Group by hand

```python run type
names = ["Asha", "Ravi", "Meera", "Om", "Kabir"]
groups = {}
for name in names:
    size = len(name)
    if size not in groups:
        groups[size] = []
    groups[size].append(name)
print(groups)
```

The two lines with `if` have a short form. `setdefault(key, start)` returns the value of the key, and if there is none, it stores `start` first:

```python run
groups = {}
for name in ["Asha", "Ravi", "Meera", "Om"]:
    groups.setdefault(len(name), []).append(name)
print(groups)
```

## Let Python do it

The module `collections` has a tool for each move.

```python run
from collections import Counter, defaultdict

votes = Counter(["tea", "coffee", "tea", "juice", "tea", "juice"])
print(votes)
print(votes["tea"], votes["water"])
print(votes.most_common(2))

groups = defaultdict(list)
for name in ["Asha", "Ravi", "Meera", "Om"]:
    groups[len(name)].append(name)
print(dict(groups))
```

A `Counter` is a dictionary that counts whatever you give it, and answers 0 for the unknown. A `defaultdict(list)` creates an empty list whenever a new key is touched.

::: trap A look that leaves a trace
```python run
from collections import defaultdict

groups = defaultdict(list)
if groups["Zoya"]:
    print("found")
print(dict(groups))
```
With a `defaultdict`, reading a key with `[...]` **creates** it. To only look, ask `"Zoya" in groups`, or use `groups.get("Zoya")`.
:::

## Turn it round

A third move: swap keys and values, so that you can ask from the other side.

```python run
phones = {"Asha": 101, "Om": 102}
who = {}
for name, number in phones.items():
    who[number] = name
print(who[102])
```

This works only if the values are all different. If two people share a number, the later one wins and the first one is lost.

::: exercise The most frequent word
Take the text `"the cat and the dog and the bird"`. Print how often each word occurs and the word that occurs most. Do the counting by hand, without `Counter`.
---
```python run
text = "the cat and the dog and the bird"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)

best = ""
for word, n in counts.items():
    if n > counts.get(best, 0):
        best = word
print(best)
```
A shorter end is `max(counts, key=counts.get)`. The idea of a `key` comes in [sorting](@sorting).
:::

::: quiz Why does `counts[word] += 1` fail for a new word?
- [x] It has to read the old value first, and there is none
- [ ] `+=` does not work in a dictionary
- [ ] The word must be a number
---
`counts[word] += 1` means `counts[word] = counts[word] + 1`. The reading part raises the `KeyError`.
:::

::: recap
- Count: `counts[x] = counts.get(x, 0) + 1`, or `Counter(items)`.
- Group: `groups.setdefault(key, []).append(x)`, or a `defaultdict(list)`.
- `most_common(3)` gives the three most frequent, with their numbers.
- Reading a missing key of a `defaultdict` creates it.
:::
