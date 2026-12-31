---
title: "Threads: helpers in one kitchen"
lead: A thread is a second reader of your program. It runs at its own pace, in the same memory, so it can wait while the others carry on.
docs: "concurrent.futures | https://docs.python.org/3/library/concurrent.futures.html; threading | https://docs.python.org/3/library/threading.html"
---
::: strip
```scene alt="Zoya hands over three slips that say job. Three helpers stand ready."
ground(204); const z=person(42,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); [0,1,2].forEach(i=>box(100,66+i*34,42,26,'job',{fill:'y',size:13})); text(121,52,'pool.submit',{mono:true,size:13}); ['ravi','kabir','dev'].forEach((n,i)=>person(186+i*52,202,{who:n,k:.86,look:'l'}))
```
You hand jobs to a **pool**. A few helpers, the threads, wait there for work.

```scene alt="Zoya holds a ticket that says future while Ravi waits at a door."
ground(204); const z=person(60,202,{who:'zoya',look:'r',pose:'hold',mood:'happy',say:'A ticket!'}); held(z,'future',{size:13,dx:6,dy:-2}); door(200,204,{label:'slow server',w:46,h:80}); person(280,202,{who:'ravi',look:'l',mood:'calm',k:.95}); clock(200,64,17)
```
For each job you get a ticket at once: a **future**. The answer is not there yet, but it has a place.

```scene alt="Zoya calls future.result(), and Ravi hands her a card that says done."
ground(204); const z=person(72,202,{who:'zoya',look:'r',pose:'give',mood:'happy',say:'future.result()',smono:true}); held(z,'done',{fill:'g',dx:14}); person(236,202,{who:'ravi',look:'l',pose:'give',mood:'happy'}); arrow([190,146],[142,146])
```
`future.result()` gives you the answer. If it is not ready, you wait there.
:::

## A pool of helpers

```python run type vary
import time
from concurrent.futures import ThreadPoolExecutor

def fetch(city):
    time.sleep(0.5)                       # pretend to ask a server
    return f"{city}: 31 degrees"

cities = ["Pune", "Delhi", "Chennai", "Kochi"]
start = time.perf_counter()

with ThreadPoolExecutor(max_workers=4) as pool:
    for line in pool.map(fetch, cities):
        print(line)

print(f"{time.perf_counter() - start:.1f} seconds, not 2.0")
```

`pool.map` looks like the ordinary `map`: a function and the things to use it on. Each call runs in some thread. The results come back **in the order of the input**, no matter who finishes first.

The `with` block ends when all jobs are done. After it, no thread of the pool is left.

Why does this help? While a thread waits in `sleep`, or for a real server, it does not need the processor. Meanwhile another thread can go on, so the four waits overlap.

## Futures, one by one

`submit` hands over a single job and returns its future. `as_completed` gives you the futures in the order in which they **finish**.

```python run
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def cook(dish, seconds):
    time.sleep(seconds)
    return f"{dish} is ready"

with ThreadPoolExecutor() as pool:
    futures = [
        pool.submit(cook, "rice", 0.9),
        pool.submit(cook, "tea", 0.1),
        pool.submit(cook, "dal", 0.5),
    ]
    print("all jobs handed over")
    for future in as_completed(futures):
        print(future.result())
```

::: predict The second job fails. What does the reader see?
```python error=ZeroDivisionError local
from concurrent.futures import ThreadPoolExecutor

def share(people):
    return 100 / people

with ThreadPoolExecutor() as pool:
    good = pool.submit(share, 4)
    bad = pool.submit(share, 0)
    print("both handed over")

print(good.result())
print(bad.result())
```
---
The error does not appear when the job fails. The future **keeps** it, and raises it at the moment you call `bad.result()`. So "both handed over" and `25.0` come first.
:::

::: trap An error that nobody reads is lost
```python run
from concurrent.futures import ThreadPoolExecutor

def save(note):
    raise OSError("the disk is full")

with ThreadPoolExecutor() as pool:
    pool.submit(save, "buy milk")

print("Everything saved!")
```
Nothing was saved, and nothing complains. If you use `submit`, always call `result()`, even when the job returns nothing. `pool.map` raises errors too, but only while you go through its results.
:::

## One memory, shared by all

Threads live in the same process. They see the same objects. That makes it easy to pass things around, and easy to get into each other's way.

```python run
from concurrent.futures import ThreadPoolExecutor

seen = []

def visit(name):
    seen.append(name)          # every thread appends to the same list

with ThreadPoolExecutor() as pool:
    list(pool.map(visit, ["Asha", "Ravi", "Om"]))

print(sorted(seen))
```

One `append` is safe. A change in several steps is not, and the [next lesson](@locks) shows what goes wrong.

::: exercise Check many addresses
`exists(url)` waits 0.2 seconds and says whether an address ends in `.org`. Check six addresses with a pool, and print only the ones that are missing, in the order of the list.
---
```python run
import time
from concurrent.futures import ThreadPoolExecutor

def exists(url):
    time.sleep(0.2)
    return url.endswith(".org")

urls = ["a.org", "b.com", "c.org", "d.net", "e.org", "f.org"]

with ThreadPoolExecutor(max_workers=6) as pool:
    answers = pool.map(exists, urls)
    for url, ok in zip(urls, answers):
        if not ok:
            print("missing:", url)
```
Because `map` keeps the order, `zip` brings each address together with its own answer.
:::

::: deep How many threads?
Without `max_workers`, Python takes the number of processors plus 4, but never more than 32. For jobs that only wait, more can be fine. Each thread needs memory and some care from the operating system, so for thousands of waits [asyncio](@asyncio) is the better tool. Be polite too: a server may not like 100 questions from you at once.
:::

::: quiz What is a future?
- [ ] The result of a job
- [ ] A thread that has not started yet
- [x] A ticket for a result that will come later
---
You hold it at once, while the job is still running. `result()` waits if necessary, then returns the value or raises the error of the job.
:::

::: recap
- `ThreadPoolExecutor` keeps a few threads ready. `with` waits until all jobs are done.
- `pool.map` keeps the order of the input. `submit` returns a future.
- A future holds the result **or** the error. Ask with `result()`.
- Threads share all objects, for good and for bad.
:::
