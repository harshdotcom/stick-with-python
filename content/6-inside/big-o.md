---
title: Counting steps
lead: "How does the work grow when the data grows? That question matters more than any trick. Its answer is written with a big O."
docs: "Time complexity of built-in types | https://docs.python.org/3/library/time-complexity.html; bisect | https://docs.python.org/3/library/bisect.html; heapq | https://docs.python.org/3/library/heapq.html"
---
::: strip
```scene alt="Zoya walks along a queue of people and asks each one: Are you Om? Om stands at the far end."
ground(204); person(44,202,{who:'zoya',look:'r',walk:true,mood:'worried',say:'Are you Om?',sx:70}); ['ravi','asha','kabir','om'].forEach((n,i)=>person(118+i*56,202,{who:n,look:'l',k:.86})); text(200,222,'one after the other',{size:14,c:'soft'})
```
In a row you ask one after the other. Twice as many people, twice as many questions: **O(n)**.

```scene alt="A thick sorted book lies open. Asha points at the middle and crosses out one half."
ground(204); person(44,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'After M. Right half.',sx:86}); cells(104,140,[['A','s'],['F','s'],['K','s'],['M','y'],'P','T','Z'],{cw:29,h:36,size:14}); path('M104 184H191',{c:'r'}); text(148,200,'gone',{size:13.5,c:'r'})
```
In a **sorted** book you open the middle and drop one half. Twice the pages cost one more look: **O(log n)**.

```scene alt="Dev goes straight to a drawer with the label Om."
ground(204); person(60,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'Straight there.'}); cabinet(150,96,['"asha"','"kabir"',['"om"','y'],'"ravi"'],{w:120,rh:27,size:13.5}); arrow([108,140],[146,162],{c:'g'})
```
In a dictionary the label itself says which drawer. The size does not matter: **O(1)**.
:::

## Count, don't guess

```python run type
def steps_in_row(names, wanted):
    steps = 0
    for name in names:
        steps += 1
        if name == wanted:
            break
    return steps

def steps_in_half(numbers, wanted):
    steps, low, high = 0, 0, len(numbers)
    while low < high:
        steps += 1
        middle = (low + high) // 2
        if numbers[middle] < wanted:
            low = middle + 1
        else:
            high = middle
    return steps

for n in [1_000, 1_000_000]:
    data = range(n)
    print(n, steps_in_row(data, n - 1), steps_in_half(data, n - 1))
```

A thousand times more data means a thousand times more steps for the first function, and ten more for the second.

The **O** keeps only what matters for large n. Whether a search takes n steps or 2n + 5, it is O(n), because both double when n doubles.

```scene w=640 h=250 alt="Bars for a thousand items: O(1) one step, O(log n) 10 steps, O(n) 1000 steps, O(n log n) about 10,000 steps, O(n squared) a million steps, a bar that leaves the picture." cap="Steps for 1,000 items. The last bar would be a thousand times longer than the third."
[['O(1)','1',2,'g'],['O(log n)','10',4,'g'],['O(n)','1,000',26,'y'],['O(n log n)','about 10,000',260,'y'],['O(n²)','1,000,000',400,'r']].forEach(([a,b,l,c],i)=>{const y=22+i*44; text(112,y+19,a,{anchor:'end',mono:true,size:15}); box(124,y,l,28,'',{fill:c,r:2}); text(i==4?150:134+l,y+19,b,{anchor:'start',size:15,free:true})}); arrow([532,212],[610,212],{c:'r'}); path('M516 196L526 226M524 196L534 226',{sw:3})
```

## What your collections cost

These are the costs in CPython, on average.

| Operation | list | dict, set | deque |
| --- | --- | --- | --- |
| look up by position or key | O(1) | O(1) | O(n) in the middle |
| is it in there? | O(n) | **O(1)** | O(n) |
| add at the end | O(1) | O(1) | O(1) |
| add or remove at the front | **O(n)** | - | **O(1)** |
| go through all | O(n) | O(n) | O(n) |
| sort | O(n log n) | - | - |

A list has to move everyone up when you take out the first. A `deque` from `collections` is made for both ends.

Sometimes you always need the **smallest** of a changing pile. `heapq` gives it in O(log n), without sorting everything again.

```python run
import heapq

jobs = [(3, "sweep"), (1, "stop the leak"), (2, "call Meera")]
heapq.heapify(jobs)
heapq.heappush(jobs, (1, "answer the door"))
while jobs:
    print(heapq.heappop(jobs))
```

And in a sorted list, `bisect` finds the place by halving:

```python run
import bisect

limits = [40, 60, 75, 90]
grades = "FDCBA"
for points in [35, 60, 88, 95]:
    print(points, grades[bisect.bisect_right(limits, points)])
```

## Read it from the code

- One loop over the data: O(n).
- A loop inside a loop, both over the data: O(n²).
- Two loops one **after** the other: still O(n).
- The data shrinks by half each time: O(log n).

::: trap The hidden loop
```python run
def common(a, b):
    steps = 0
    found = []
    for x in a:
        steps += len(b)      # what "x in b" costs at worst
        if x in b:
            found.append(x)
    return len(found), steps

evens = list(range(0, 4000, 2))
threes = list(range(0, 6000, 3))
print(common(evens, threes))
print(len(set(evens) & set(threes)))
```
There is only one `for`, but `x in b` walks through the whole list when it finds nothing. That makes it O(n²): up to four million steps. With sets it takes a few thousand.
:::

::: hand How long will it take?
A program with two nested loops needs 1 second for 1,000 orders. How long for 100,000?
---
100 times the data, and 100² = 10,000 times the work. **10,000 seconds**, almost three hours. An O(n) program would need 100 seconds. This is why a program can be fine in the test and stand still in real life.
:::

::: exercise Find the pair
Given a list of prices, is there a pair that adds up to 100? The obvious way compares every pair, O(n²). Write it with one loop and a set.
---
```python run
def pair(prices, total=100):
    seen = set()
    for price in prices:
        if total - price in seen:
            return total - price, price
        seen.add(price)
    return None

print(pair([20, 45, 70, 55, 10]))
print(pair([20, 45, 70]))
```
Each price is looked at once, and the set answers in O(1). The price for it is some memory.
:::

::: quiz You test `name in names` a million times on the same 10,000 names. What helps most?
- [ ] A faster computer
- [ ] Sorting the list first
- [x] Making a set of the names once
---
Building the set costs 10,000 steps, once. After that each question is O(1) and no longer O(n). A plain list would not even use the sorting.
:::

::: recap
- Big O says how the work grows with the data.
- O(1) and O(log n) stay quick, O(n) grows evenly, O(n²) breaks at size.
- `in` is slow on a list and quick on a set or dictionary.
- `deque` for both ends, `heapq` for the smallest, `bisect` for sorted lists.
- For small data none of this matters. Write what is clearest.
:::
