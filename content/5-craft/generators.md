---
title: Generators
lead: A normal function runs, returns and is gone. A function with yield hands out a value, pauses in the middle, and carries on from the same spot when you ask again.
docs: "Generators | https://docs.python.org/3/tutorial/classes.html#generators; Yield expressions | https://docs.python.org/3/reference/expressions.html#yield-expressions"
---
::: strip
```scene alt="Ravi carries a tall stack of boxes numbered 1 to 5 and looks worried. A label says return a list."
ground(204); const r=person(100,202,{who:'ravi',look:'r',mood:'worried',pose:'hold'}); [1,2,3,4,5].forEach((n,i)=>box(126,164-i*27,34,27,String(n),{mono:true,fill:'y'})); person(256,202,{who:'zoya',look:'l',mood:'oh'}); text(252,222,'still waiting',{size:14})
```
With `return`, a function makes everything first and hands over the whole pile. The caller waits, and the pile needs room.

```scene alt="Ravi hands one box with the number 1 to Zoya. A sign beside him says yield 1."
ground(204); const r=person(86,202,{who:'ravi',look:'r',mood:'happy',pose:'give'}); held(r,'1',{w:30,h:28,dx:12}); person(232,202,{who:'zoya',look:'l',mood:'happy',pose:'give'}); text(86,60,'yield 1',{mono:true,size:16})
```
With `yield`, the function makes one value, hands it over, and stops right there.

```scene alt="Ravi stands asleep with a bookmark in his script at the line yield 1. Zoya calls next."
ground(204); person(62,202,{who:'ravi',mood:'asleep'}); paper(104,92,92,72,'yield 1\nyield 2\nyield 3',{hl:1,size:13}); text(150,182,'paused here',{size:13.5,c:'soft'}); person(262,202,{who:'zoya',look:'l',mood:'happy',say:'next!'})
```
He keeps his place and his local names. The next `next()` wakes him, and he goes on after that line.
:::

## Pause and carry on

A function with `yield` in it is a **generator function**. Calling it runs nothing. It gives you a generator, which is an [iterator](@iterators) that writes itself.

```python run type
def countdown(start):
    while start > 0:
        yield start
        start -= 1

for number in countdown(3):
    print(number)
```

Compare this with the two classes of the last lesson. The place is kept for you, and `StopIteration` comes by itself when the function ends.

::: trace Two workers, taking turns
```python run
def greet():
    name = "Asha"
    yield name
    name = "Om"
    yield name

g = greet()
first = next(g)
second = next(g)
print(first, second)
```
@ 7 | Calling `greet()` ran none of its lines. `g` is a generator that has not started.
@ 2 | `next(g)` wakes it. Now Python is inside `greet`, and `name` is tied to "Asha".
@ ?9 | At `yield` it handed over "Asha" and paused. We are back outside.
@ 4 | The second `next(g)` goes on **after** the first yield, not from the top.
@ end | Both values arrived, one at a time.
:::

::: predict In which order do these lines print?
```python run
def boil():
    print("water on")
    yield "tea"
    print("cup washed")

pot = boil()
print("ready")
print(next(pot))
```
---
"ready" comes first, because `boil()` only prepares the generator. "cup washed" never prints: nobody asked a second time, so the function is still paused at `yield`.
:::

## Why it matters: room

A list of a million numbers needs a place for each one. A generator needs a place for one number and a bookmark.

```python run vary local
import sys

def squares(n):
    for i in range(n):
        yield i * i

as_list = [i * i for i in range(1_000_000)]
as_generator = squares(1_000_000)
print(sys.getsizeof(as_list), "bytes for the list")
print(sys.getsizeof(as_generator), "bytes for the generator")
print(sum(as_generator) == sum(as_list))
```

`getsizeof` counts only the list itself, not the number objects in it, so the real difference is even larger.

A generator can even go on for ever, because it only works when someone asks:

```python run
def ticket_numbers():
    number = 100
    while True:
        yield number
        number += 1

tickets = ticket_numbers()
print(next(tickets), next(tickets), next(tickets))
```

::: trap A generator is used up after one pass
```python run
def evens(limit):
    for n in range(0, limit, 2):
        yield n

numbers = evens(7)
print(max(numbers))
print(sum(numbers))
```
`max` walked to the end, so `sum` found nothing and said 0. No error, only a wrong number. Call `evens(7)` again, or keep a list.
:::

::: exercise Running total
Write a generator `running_total(amounts)` that yields the sum so far after each amount. For 100, 50 and 25 it gives 100, 150 and 175.
---
```python run
def running_total(amounts):
    total = 0
    for amount in amounts:
        total += amount
        yield total

print(list(running_total([100, 50, 25])))
```
The local name `total` survives every pause. That is the whole trick.
:::

::: quiz What does the line `g = countdown(3)` do?
- [ ] It runs the function until the first `yield`
- [x] It makes a generator and runs none of the function's lines
- [ ] It makes the list `[3, 2, 1]`
---
The first line of the function runs at the first `next()`, or when a loop asks for the first time.
:::

::: recap
- `yield` hands out a value and pauses the function with all its local names.
- Calling a generator function runs nothing until someone asks for a value.
- A generator holds one value at a time, so it needs little room and may be endless.
- It can be used once. Call the function again for a second pass.
:::
