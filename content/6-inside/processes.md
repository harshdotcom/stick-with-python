---
title: "Processes: several kitchens"
lead: To compute on many processors at once, start more than one Python. Each has its own memory, so everything you send must be packed and carried over.
docs: "ProcessPoolExecutor | https://docs.python.org/3/library/concurrent.futures.html#processpoolexecutor; multiprocessing | https://docs.python.org/3/library/multiprocessing.html; concurrent.interpreters | https://docs.python.org/3/library/concurrent.interpreters.html"
---
::: strip
```scene alt="Two separate houses, each with its own Py inside."
ground(204); [[70,'process 1'],[238,'process 2']].forEach(([x,t],i)=>{path(`M${x-58} 204V96L${x} 58L${x+58} 96V204`,{fill:'w'}); person(x,202,{who:'py',k:.8,mood:'happy',look:'r'}); text(x,46,t,{size:15})})
```
A process is a whole Python of its own: its own Py, its own memory, its own GIL.

```scene alt="Ravi packs a list into a parcel before sending it."
ground(204); const r=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'happy',say:'Pack it!'}); cells(110,86,['4','2','9'],{cw:28}); arrow([152,120],[152,146]); crate(120,154,66,40,'pickle',{fill:'y',mono:true,size:13}); arrow([196,174],[232,174]); path('M240 204V112L276 88L312 112V204',{fill:'w'}); text(276,164,'other\nprocess',{size:14})
```
Your objects are not shared. What travels must be packed into bytes. Python calls this packing **pickle**.

```scene alt="Four figures each count on their own board at the same moment."
ground(204); ['ravi','asha','dev','zoya'].forEach((n,i)=>{const x=30+i*74; person(x,202,{who:n,look:'r',pose:'point',mood:'happy',k:.86}); cells(x+32,121,['+'],{cw:24,h:24,fill:'g'})}); text(160,54,'four processors, all busy',{size:15})
```
Now the work really runs side by side.
:::

## The same pool, another kind of worker

`ProcessPoolExecutor` has the same methods as the pool of threads.

```python run type local vary
import time
from concurrent.futures import ProcessPoolExecutor

def compute(n):
    total = 0
    for i in range(n):
        total += i * i
    return total

if __name__ == "__main__":
    jobs = [8_000_000] * 4

    start = time.perf_counter()
    for n in jobs:
        compute(n)
    print(f"one by one:     {time.perf_counter() - start:.2f} s")

    start = time.perf_counter()
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(compute, jobs))
    print(f"four processes: {time.perf_counter() - start:.2f} s")
```

It is not four times as fast. Starting the processes and carrying the parcels costs time. For small jobs, that cost can be larger than the gain.

## Why the strange if?

A new process starts almost empty. To know your functions, it **imports your file**. Everything at the left edge of the file runs again, in every worker. The line `if __name__ == "__main__":` keeps the starting part out of that: in a worker, the file has another name.

```python run local
import multiprocessing as mp

print("this file is read as", __name__)

def hello(name):
    return f"hello {name}"

if __name__ == "__main__":
    print("workers are started with:", mp.get_start_method())
    with mp.Pool(1) as pool:
        print(pool.apply(hello, ["Om"]))
```

There are two ways to start a clean worker: `spawn`, the default on Windows and macOS, and `forkserver`, the default on Linux since Python 3.14. An older way, `fork`, copies the running process. It is no longer the default anywhere, because a copy taken in the middle of a program with threads can hang.

::: trap No guard, no workers
```python plain
from concurrent.futures import ProcessPoolExecutor

def double(n):
    return 2 * n

with ProcessPoolExecutor(2) as pool:           # not under the if
    print(list(pool.map(double, [1, 2, 3])))
```
A long error follows. With `spawn`, these are the lines that matter:

```text
RuntimeError:
        An attempt has been made to start a new process before the
        current process has finished its bootstrapping phase.
concurrent.futures.process.BrokenProcessPool: A process in the process pool was terminated abruptly while the future was running or pending.
```
The worker imports the file, arrives at the pool, and would have to start workers of its own. Python stops it. Always put the starting part under `if __name__ == "__main__":`.
:::

## What can travel

Numbers, texts, lists, dicts and most of your own objects can be pickled. Functions travel only by **name**, so they must stand at the left edge of a file. A `lambda` has no name that the other side could look up.

```python run local
import pickle

def try_it(label, thing):
    try:
        print(f"{label}: {len(pickle.dumps(thing))} bytes")
    except Exception as e:
        print(f"{label}: cannot travel ({type(e).__name__})")

try_it("a number", 42)
try_it("a list of 1000", list(range(1000)))
try_it("print", print)
try_it("a lambda", lambda x: x + 1)
try_it("an open file", open(__file__))
```

::: predict The worker adds Om to the list. Who is in the list afterwards?
```python run local
from concurrent.futures import ProcessPoolExecutor

team = ["Asha", "Ravi"]

def add(name):
    team.append(name)
    return team

if __name__ == "__main__":
    with ProcessPoolExecutor(1) as pool:
        print("in the worker:", pool.submit(add, "Om").result())
    print("here:         ", team)
```
---
Here there are still two. The worker has its own `team`, made when it imported the file. A thread would have changed yours. From a pool, the worker's answer comes back with `return`.
:::

::: deep In between: interpreters
Since Python 3.14 one process can hold several interpreters, each with its own GIL. `InterpreterPoolExecutor` runs jobs in threads that each have a Python of their own. They compute side by side like processes, and like processes they do not share your objects. They are lighter to keep, but some C extensions cannot be used in them yet.

```python run local
from concurrent.futures import InterpreterPoolExecutor

def square(n):
    return n * n

if __name__ == "__main__":
    with InterpreterPoolExecutor(3) as pool:
        print(list(pool.map(square, range(5))))
```

The module `concurrent.interpreters` gives you the interpreters one by one.
:::

::: exercise Count primes on all processors
Write `count_primes(start, stop)` in the plain way (try every divisor up to the root), split 0 to 60,000 into four ranges, and add up the four answers.
---
```python run local
from concurrent.futures import ProcessPoolExecutor
from math import isqrt

def count_primes(start, stop):
    found = 0
    for n in range(max(2, start), stop):
        if all(n % d for d in range(2, isqrt(n) + 1)):
            found += 1
    return found

if __name__ == "__main__":
    edges = range(0, 60_001, 15_000)
    with ProcessPoolExecutor() as pool:
        parts = pool.map(count_primes, edges[:-1], edges[1:])
        print(sum(parts), "primes")
```
`map` with two sequences takes one item from each. Only the edges travel, not the 60,000 numbers. That is the art: send little, compute much.
:::

::: quiz When are processes worth it?
- [ ] Always, because more is faster
- [ ] When a program waits for many servers
- [x] When each job computes for much longer than its data takes to travel
---
For waiting, threads or asyncio do the same with less effort. For tiny jobs, the packing eats the gain.
:::

::: recap
- Each process is its own Python, with its own memory and GIL.
- `ProcessPoolExecutor` works like the thread pool, and really computes in parallel.
- Always start it under `if __name__ == "__main__":`.
- Everything travels as pickled bytes. Changes in the worker stay in the worker.
:::
