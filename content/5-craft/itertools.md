---
title: itertools
lead: The standard library has a box of ready-made iterators. A dozen of them replace most of the fiddly loops you would write by hand.
docs: "itertools | https://docs.python.org/3/library/itertools.html"
---
::: strip
```scene alt="Two short rows of people are joined into one long row by Meera."
ground(196); ['asha','ravi'].forEach((w,i)=>person(34+i*44,194,{who:w,k:.72,look:'r'})); ['om','zoya'].forEach((w,i)=>person(238+i*46,194,{who:w,k:.72,look:'r'})); person(158,194,{who:'meera',pose:'both',mood:'happy',k:.95}); text(158,218,'chain(a, b)',{mono:true,size:15}); 
```
`chain` puts one row behind another without making a new list.

```scene alt="A long row of numbers, with boxes around groups of three."
[0,1,2].forEach(g=>cells(18+g*98,96,g<2?['1','2','3'].map((_,i)=>[String(g*3+i+1),'y']):[['7','g']],{cw:28,h:34})); person(268,202,{who:'asha',look:'l',pose:'point',mood:'happy',k:.62}); ground(204); text(130,160,'batched(row, 3)',{mono:true,size:15})
```
`batched` cuts a row into packets. The last packet may be smaller.

```scene alt="Neighbours in a row of four numbers are joined by arcs."
const c=cells(66,110,['5','8','6','9'],{cw:46,h:36,size:16}); [0,1,2].forEach(i=>path(`M${89+i*46} 106C${95+i*46} 82 ${129+i*46} 82 ${135+i*46} 106`,{c:'b'})); text(160,72,'5,8   8,6   6,9',{mono:true,size:14,c:'b'}); text(160,182,'pairwise(row)',{mono:true,size:15})
```
`pairwise` gives each item together with its neighbour.
:::

All of them are lazy, like [generators](@generators): they give one item at a time, and only when asked. Wrap them in `list` to look at the result.

## Join, cut, pair

```python run type
from itertools import batched, chain, islice, pairwise

morning = ["Asha", "Ravi"]
evening = ["Om", "Zoya", "Dev"]
print(list(chain(morning, evening)))
print(list(batched(range(7), 3)))
print(list(pairwise([100, 130, 125])))
print(list(islice(range(1000), 2, 10, 3)))
```

- `chain` walks through several iterables, one after the other. For a list of lists, use `chain.from_iterable(lists)`.
- `batched` gives tuples of at most n items: rows for a database, mails for a server.
- `pairwise` is made for differences: `[b - a for a, b in pairwise(readings)]`.
- `islice` is slicing for things that have no `[ ]`, such as generators and files. It cannot count from the end.

`count` and `cycle` never stop, so pair them with something that does:

```python run
from itertools import count, cycle

people = ["Asha", "Ravi", "Meera"]
for number, name, team in zip(count(101), people, cycle(["red", "blue"])):
    print(number, name, team)
```

## Every combination

```python run
from itertools import combinations, permutations, product

print(list(product("AB", [1, 2])))
print(list(combinations(["Asha", "Ravi", "Om"], 2)))
print(len(list(permutations("abcd"))))
```

`product` replaces nested loops. `combinations` picks groups of the size you ask for, and the order does not matter. `permutations` gives every order, and the number grows fast: 4 letters give 24, 10 letters give more than 3.6 million.

::: trap groupby only looks at neighbours
```python run
from itertools import groupby

orders = [("tea", 2), ("milk", 1), ("tea", 5)]
for product, group in groupby(orders, key=lambda order: order[0]):
    print(product, list(group))
```
"tea" appears twice! `groupby` starts a new group whenever the key **changes**. Sort by the same key first:

```python run hl=4
from itertools import groupby

orders = [("tea", 2), ("milk", 1), ("tea", 5)]
orders.sort(key=lambda order: order[0])
for product, group in groupby(orders, key=lambda order: order[0]):
    print(product, sum(amount for _, amount in group))
```

Also use each group at once, inside the loop. The moment the loop moves on, the old group is empty.
:::

::: predict What does this print?
```python run
from itertools import islice

numbers = iter(range(10))
print(list(islice(numbers, 3)))
print(list(islice(numbers, 3)))
```
---
`[0, 1, 2]` and then `[3, 4, 5]`. Both slices take from the same iterator, and it keeps its place. With a plain `range(10)` both lines would show `[0, 1, 2]`.
:::

::: exercise Did it go up?
These are temperatures, one a day. Count on how many days it was warmer than on the day before.

`readings = [21, 23, 23, 20, 24, 25]`
---
```python run
from itertools import pairwise

readings = [21, 23, 23, 20, 24, 25]
print(sum(today > before for before, today in pairwise(readings)))
```
`True` counts as 1, so `sum` counts the true answers.
:::

::: quiz You have 10,000 rows to send, 500 at a time. Which tool?
- [ ] `islice`
- [x] `batched`
- [ ] `product`
---
`for packet in batched(rows, 500): send(packet)`. The last packet holds whatever is left. If that would be a mistake, `strict=True` raises an error instead.
:::

::: recap
- `chain` joins, `islice` cuts, `batched` packs, `pairwise` gives neighbours.
- `product`, `combinations` and `permutations` replace nested loops.
- Sort before `groupby`, and use each group straight away.
- `count` and `cycle` never end: combine them with `zip` or `islice`.
:::
