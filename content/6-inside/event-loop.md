---
title: Build your own event loop
lead: There is no magic in asyncio. With generators, a queue and a clock, you can build a small one yourself in about forty lines.
docs: "Event loop | https://docs.python.org/3/library/asyncio-eventloop.html; Yield expressions | https://docs.python.org/3/reference/expressions.html#yield-expressions; Coroutine objects | https://docs.python.org/3/reference/datamodel.html#coroutine-objects"
---
::: strip
```scene alt="Three figures stand in a queue in front of Py, who points at the first one."
ground(204); person(52,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'Next!'}); ['asha','om','kabir'].forEach((n,i)=>person(146+i*64,202,{who:n,look:'l',k:.95})); 
```
The loop has a queue of tasks that are **ready**. It takes the first one.

```scene alt="Asha does one step and says yield. An arrow leads her back to the end of the queue."
ground(204); person(52,202,{who:'py',look:'r'}); person(138,202,{who:'asha',look:'r',walk:true,mood:'happy',say:'yield',smono:true}); person(212,202,{who:'om',look:'l'}); person(266,202,{who:'kabir',look:'l',k:.95}); arrow([176,70],[296,84],{bend:-.25,c:'b'})
```
She runs until she says `yield`. That means: enough for now. She goes back to the end.

```scene alt="Dev sleeps on a bench. A note under a clock says: wake at 0.3."
ground(204); person(66,202,{who:'py',look:'r',pose:'think'}); clock(160,70,22); text(160,112,'wake at 0.3',{size:14}); line(206,172,306,172); line(216,172,216,204); line(296,172,296,204); person(256,170,{who:'dev',look:'l',mood:'asleep',k:.86})
```
A task that has to wait for a time goes on the bench, with a note that says when to wake it.
:::

## A pause is a yield

You know from [generators](@generators) that `yield` stops a function in the middle and `next` lets it go on. That is all a coroutine needs. Here is a task that gives up its turn after each step.

```python run
def count(name, n):
    for i in range(1, n + 1):
        print(name, i)
        yield                    # pause here

a = count("Asha", 2)
b = count("Om", 2)
next(a)
next(b)
next(a)
next(b)
```

Two functions take turns in one thread, and we decide who is next. Now let a loop decide.

## Version 1: take turns

```python run type
from collections import deque

def run(*tasks):
    ready = deque(tasks)
    while ready:
        task = ready.popleft()       # first in the queue
        try:
            next(task)               # let it run to its next yield
        except StopIteration:
            continue                 # it is finished
        ready.append(task)           # back to the end

def count(name, n):
    for i in range(1, n + 1):
        print(name, i)
        yield

run(count("Asha", 3), count("Om", 1), count("Kabir", 2))
```

Nine lines, and three functions run "at the same time". Look at the output: after Om is finished, the others take turns without him.

::: trace Who is in the queue?
```python run
from collections import deque

ready = deque([["Asha", 2], ["Om", 1]])
while ready:
    task = ready.popleft()
    print(task[0], "does a step")
    task[1] -= 1
    if task[1]:
        ready.append(task)
```
@ 3 | Here a task is only a name and the number of steps it still has to do. Two tasks wait.
@ 5 | Asha is taken out of the queue.
@ 7 | She has done one step. One is left.
@ 9 | So she goes back, behind Om.
@ 7 | Om has done the only step. Nothing is left to do, so Om does not go back.
@ end | Asha did her last step. The queue is empty, and the loop ends.
:::

## Version 2: sleep without blocking

A task must be able to say **why** it pauses. So it yields a value: the number of seconds it wants to sleep. The loop keeps the sleepers in a second place, sorted by the time to wake them. A heap from `heapq` always gives you the smallest item first.

```python run file=loop.py
import heapq
import time
from collections import deque

def run(*tasks):
    ready = deque(tasks)
    sleeping = []                         # heap of (wake time, number, task)
    number = 0
    while ready or sleeping:
        now = time.monotonic()
        while sleeping and sleeping[0][0] <= now:
            ready.append(heapq.heappop(sleeping)[2])
        if not ready:                         # nobody can run
            time.sleep(sleeping[0][0] - now)  # so sleep until the first alarm
            continue
        task = ready.popleft()
        try:
            seconds = next(task)
        except StopIteration:
            continue
        number += 1                           # breaks ties in the heap
        wake = time.monotonic() + (seconds or 0)
        heapq.heappush(sleeping, (wake, number, task))

def boil(what, seconds):
    print(what, "on the stove")
    yield seconds
    print(what, "ready")

if __name__ == "__main__":
    start = time.monotonic()
    run(boil("rice", 0.3), boil("tea", 0.1), boil("dal", 0.2))
    print(f"{time.monotonic() - start:.1f} seconds in all")
```

Three waits of 0.3, 0.1 and 0.2 seconds take 0.3 seconds. The program sleeps only when **nobody** can go on. The real loop does the same, but instead of `time.sleep` it asks the operating system: wake me at this time, **or** when something arrives from the network.

## Version 3: with real await

`await` passes a pause on, from the innermost function through all callers up to the loop. In the end there must be one small object that really yields. A class with `__await__` can do that.

```python run with=loop.py
from loop import run

class Sleep:
    def __init__(self, seconds):
        self.seconds = seconds

    def __await__(self):
        yield self.seconds                    # goes straight to our loop

async def boil(what, seconds):
    await Sleep(seconds)
    return f"{what} is ready"

async def cook(what, seconds):
    print(await boil(what, seconds))          # one await inside another

class Task:
    """Makes a coroutine work with next()."""
    def __init__(self, coroutine):
        self.coroutine = coroutine

    def __next__(self):
        return self.coroutine.send(None)      # the next() of coroutines

run(Task(cook("rice", 0.3)), Task(cook("tea", 0.1)))
```

`async`, `await`, a loop of your own, and no `asyncio` anywhere. A coroutine works much like a generator. It has no `next`, so the loop calls `send(None)` instead.

::: idea What asyncio adds
Files and sockets that wake a task, results and errors that travel to whoever awaits, cancelling, time limits, and a great deal of care. The heart is the loop that you have built: take one that is ready, let it run to its next pause, repeat.
:::

::: trap Now you see why blocking is bad
```python run with=loop.py
import time
from loop import run, boil

def rude():
    print("rude starts")
    time.sleep(0.4)
    print("rude ends")
    yield 0

run(rude(), boil("tea", 0.1))
```
While `rude` runs, the loop is inside `next(task)`. It cannot take another task or look at the clock. There is nobody else who could.
:::

::: exercise A result for the caller
Change version 1 so that `run` returns a dict with what each task returned. Hint: when a generator says `return x`, the `StopIteration` carries `x` in its attribute `value`.
---
```python run
from collections import deque

def run(**tasks):
    ready = deque(tasks.items())
    results = {}
    while ready:
        name, task = ready.popleft()
        try:
            next(task)
        except StopIteration as end:
            results[name] = end.value
        else:
            ready.append((name, task))
    return results

def add_up(numbers):
    total = 0
    for n in numbers:
        total += n
        yield
    return total

print(run(small=add_up([1, 2]), big=add_up([10, 20, 30])))
```
That is how `await` gets its value in real coroutines as well.
:::

::: quiz When does an event loop put the whole program to sleep?
- [ ] After each task
- [ ] Whenever a task says `await`
- [x] Only when no task is ready to run
---
As long as somebody can go on, the loop keeps working. That is why one thread can look after thousands of connections.
:::

::: recap
- A coroutine is a function that can pause, like a generator.
- An event loop takes a ready task, runs it to its next pause, and repeats.
- Sleepers wait in a heap, sorted by their wake time.
- `await` hands the pause up to the loop. Code that blocks holds up the loop itself.
:::
