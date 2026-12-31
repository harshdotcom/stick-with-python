---
title: Make it faster, in the right order
lead: "First a better plan, then a better container, then the tools that are already there. Fine-tuning comes last, and usually you never get to it."
docs: "Time complexity of built-in types | https://docs.python.org/3/library/time-complexity.html; functools.cache | https://docs.python.org/3/library/functools.html#functools.cache; Performance questions | https://docs.python.org/3/faq/programming.html#performance"
---
::: strip
```scene alt="Ravi runs back and forth between a house and a shop, carrying one egg each time."
ground(204); door(36,202,{label:'home'}); door(286,202,{label:'shop',fill:'y'}); const r=person(160,202,{who:'ravi',look:'l',run:true,pose:'give',mood:'dizzy',say:'Trip 7 of 12'}); ring(118,132,5,7,{fill:'w'})
```
Twelve eggs, twelve trips. Better shoes will not help much.

```scene alt="Asha walks home once with a box of twelve eggs."
ground(204); door(36,202,{label:'home'}); door(286,202,{label:'shop',fill:'y'}); const a=person(160,202,{who:'asha',look:'l',walk:true,pose:'give',mood:'happy',say:'One trip.'}); box(88,124,50,24,'12',{fill:'w',mono:true})
```
A better **plan** beats better shoes. Always look here first.

```scene alt="A staircase with five steps: plan, storage, built in, cache, native. Dev stands on the first."
const at=steps(12,212,5,60,24); ['plan','storage','built in','cache','native'].forEach((t,i)=>{const [x,y]=at(i); text(x,y+16,t,{size:13,free:true})}); person(at(0)[0],at(0)[1],{who:'dev',look:'r',pose:'point',mood:'happy',k:.95})
```
Five steps, from the left: a better plan, better storage, built-in tools, a cache, native code. Most programs are fast enough after two steps.
:::

## Step 1: a better plan

A shop has the sales of ten years, day by day, and wants the best 365 days in a row. The obvious way adds 365 numbers for each possible start. The better way slides: add the new day, drop the old one.

```python run type
def slow(sales, days):
    steps, best = 0, 0
    for start in range(len(sales) - days + 1):
        steps += days
        best = max(best, sum(sales[start:start + days]))
    return best, steps

def sliding(sales, days):
    window = sum(sales[:days])
    steps, best = days, window
    for i in range(days, len(sales)):
        steps += 1
        window += sales[i] - sales[i - days]
        best = max(best, window)
    return best, steps

sales = [(day * 37) % 101 for day in range(3650)]
print(slow(sales, 365))
print(sliding(sales, 365))
```

The same answer with about 330 times fewer steps. Fine-tuning the slow version would never win that much.

## Step 2: the right container

```python run
from collections import deque

def moved(queue_length):
    """How many items a list moves when you take out the first, again and again."""
    return sum(range(queue_length))

print(moved(10_000))
line = deque(range(10_000))
count = 0
while line:
    line.popleft()
    count += 1
print(count)
```

`list.pop(0)` moves everyone else up by one, 50 million moves for this queue. A `deque` moves nobody. In the same way, a set beats a list for `in`, as [counting steps](@big-o) showed.

## Step 3: what is already there

Built-in functions do their loop in C. Your loop runs through the [bytecode](@bytecode) for every round.

```python run vary
import timeit

data = list(range(100_000))

def by_hand():
    total = 0
    for x in data:
        total += x
    return total

assert by_hand() == sum(data)
hand = min(timeit.repeat(by_hand, number=20, repeat=5))
built_in = min(timeit.repeat(lambda: sum(data), number=20, repeat=5))
print(f"sum() is about {hand / built_in:.0f} times faster here")
```

`sum`, `min`, `max`, `sorted`, `any`, `all`, `str.join`, `Counter` and `itertools` are shorter to read **and** faster.

For text in pieces, collect and join:

```python run
lines = []
for cup in range(1, 4):
    lines.append(f"cup {cup}")
print(", ".join(lines))
```

`text += piece` may copy the whole text each time, which is O(n²) in total. CPython can sometimes avoid the copy, but nothing promises that it will.

## Step 4: remember

If a function always gives the same answer for the same question, ask once.

```python run
from functools import cache

calls = 0

@cache
def ways(stairs):
    """How many ways up, taking one or two steps at a time?"""
    global calls
    calls += 1
    if stairs <= 1:
        return 1
    return ways(stairs - 1) + ways(stairs - 2)

print(ways(80))
print(calls, "calls")
```

Without `@cache` this would need more than 10¹⁶ calls. With it, each number is worked out once.

::: trap A cache keeps its answers
```python run
from functools import cache

prices = {"tea": 40}

@cache
def price(name):
    return prices[name]

print(price("tea"))
prices["tea"] = 50
print(price("tea"))
```
The world changed, the memory did not. Cache only what depends on nothing but its arguments. And `@cache` never forgets, so with endlessly many different questions use `@lru_cache(maxsize=1000)`.
:::

## Step 5: leave Python for a moment

If one tight loop over numbers is still too slow, hand it to code written in C or Rust. NumPy does this for whole arrays, and [native code](@native) shows how. By then you know from [measuring](@measure) that it is worth the trouble.

::: idea Stop when it is fast enough
Decide beforehand what "enough" is: the page answers in 200 ms, the report is ready before the meeting. Then stop. Every trick makes the code a little harder to read, and you pay for that each time somebody changes it.
:::

::: exercise Rescue this report
For each order, this looks through all customers. With 5,000 orders and 5,000 customers that is up to 25 million steps. Make it quick without changing the result.

```python run
customers = [(1, "Asha"), (2, "Ravi"), (3, "Meera")]
orders = [(101, 3), (102, 1), (103, 3)]

for order, customer_id in orders:
    for number, name in customers:
        if number == customer_id:
            print(order, name)
```
---
```python run
customers = [(1, "Asha"), (2, "Ravi"), (3, "Meera")]
orders = [(101, 3), (102, 1), (103, 3)]

names = dict(customers)
for order, customer_id in orders:
    print(order, names[customer_id])
```
Build the dictionary once, 5,000 steps, then 5,000 direct lookups. Together 10,000 and no longer 25 million. This is the most common rescue of all. One difference to know: the first version skips an order with an unknown customer, the second stops with a `KeyError`.
:::

::: quiz A program is too slow. What do you do first?
- [ ] Rewrite the inner loop in C
- [x] Measure where the time goes
- [ ] Put `@cache` on every function
---
Without a measurement you do not know which step of the staircase to climb, or for which function.
:::

::: recap
- The order: plan, container, built-in tools, remembering, native code.
- A better plan can save a factor of hundreds. Fine-tuning saves percent.
- Turn a search inside a loop into a dictionary or a set.
- Join pieces of text at the end.
- Cache only answers that never change, and stop when it is fast enough.
:::
