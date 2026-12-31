---
title: The GIL, and life without it
lead: In the usual Python, only one thread at a time may run Python code. This one rule explains why threads speed up waiting but not computing, and it is slowly going away.
docs: "Python support for free threading | https://docs.python.org/3/howto/free-threading-python.html; What's new in Python 3.14 | https://docs.python.org/3/whatsnew/3.14.html"
---
::: strip
```scene alt="Three figures stand in a row, but only Asha holds the card that says GIL."
ground(204); const a=person(66,202,{who:'asha',look:'r',pose:'hold',mood:'happy',say:'x = x + 1',smono:true}); held(a,'GIL',{dx:4}); person(180,202,{who:'dev',look:'l',mood:'calm'}); person(262,202,{who:'kabir',look:'l',mood:'calm'}); text(220,48,'waiting for a turn',{size:14,c:'soft'})
```
There is one talking stick, the **GIL**. Only the thread that holds it runs Python code.

```scene alt="Asha stands at a door waiting for a server. The GIL card has gone to Dev, who works."
ground(204); door(46,204,{w:44,h:86,label:'server'}); person(106,202,{who:'asha',look:'l',mood:'calm'}); const d=person(196,202,{who:'dev',look:'r',pose:'hold',mood:'happy',say:'My turn!'}); held(d,'GIL',{dx:4}); person(286,202,{who:'kabir',look:'l'})
```
A thread that waits puts the stick down. That is why threads help with waiting.

```scene alt="Three figures each work at their own board at the same time. No GIL card is needed."
ground(204); [['asha',38],['dev',142],['kabir',246]].forEach(([n,x])=>{person(x,202,{who:n,look:'r',pose:'point',mood:'happy',k:.95}); cells(x+36,111,['+'],{cw:26,h:26,fill:'g'})}); text(160,44,'free-threaded Python',{size:15})
```
Python also comes in a **free-threaded** build without the stick. There, threads compute side by side.
:::

## What the GIL is

GIL stands for **global interpreter lock**. It is a single lock around the whole interpreter. Every object in CPython counts how many names point to it (you saw this in [memory](@memory)). Two threads that change the same counter at the same instant would ruin it. The GIL prevents that in the cheapest way: one at a time.

A thread gives the GIL back when it waits for something: a file, the network, `sleep`. If it does not wait, the others may ask for a turn after 5 milliseconds.

```python run
import sys

print("Is the GIL on?", sys._is_gil_enabled())
print("A turn lasts about", sys.getswitchinterval(), "seconds")
```

## Threads do not speed up computing

```python run type vary
import time
from concurrent.futures import ThreadPoolExecutor

def compute(n):
    total = 0
    for i in range(n):
        total += i * i
    return total

jobs = [3_000_000] * 4

start = time.perf_counter()
for n in jobs:
    compute(n)
print(f"one by one:   {time.perf_counter() - start:.2f} s")

start = time.perf_counter()
with ThreadPoolExecutor(4) as pool:
    list(pool.map(compute, jobs))
print(f"four threads: {time.perf_counter() - start:.2f} s")
```

Four threads, four processors, and nothing gained. They take turns with the one stick. For computing you need [processes](@processes).

## What it protects, and what it does not

The GIL protects **Python itself**: its counters, its lists and dicts on the inside. It does not protect **your** thoughts. A thread can lose its turn in the middle of your change. Even the short line `sold += 1` is more than one step.

```python run
import dis

def sell():
    global sold
    sold += 1

steps = [i.opname for i in dis.get_instructions(sell)]
print([s for s in steps if "GLOBAL" in s or "BINARY" in s])
```

Load, add, store: three steps. Python does not promise that they stay together. The CPython of today changes threads only at certain points, such as a function call or the next round of a loop, so this line alone often goes well. In `sold = sold + price()` there is a call between the reading and the writing, and sales really do get lost.

::: trap "I have a GIL, so I need no locks"
This is the most common wrong idea about the GIL. The race from [the last lesson](@locks) ran on a Python **with** the GIL. Whenever a step reads something and writes a value that depends on it, use a lock.
:::

## Python without the GIL

Since Python 3.13 there is a second build of CPython without the GIL, and since 3.14 it is officially supported (PEP 779). It is a separate download or option. From 3.15 on, the installer for macOS includes it by default. The program is usually called `python3.14t`, with a `t` for threads.

```sh plain
$ uv python install 3.14t
$ uv run --python 3.14t python main.py
```

What changes:

- Threads really compute side by side.
- One thread alone is a little slower. The documentation speaks of roughly 5 to 10 percent in 3.14, and 1 to 8 percent on average for 3.15, depending on the machine.
- Built-in types such as `list` and `dict` have small locks of their own. Your multi-step changes need your locks, as always.
- An extension written in C that is not prepared for it turns the GIL **on again** when you import it, and Python prints a warning.

```python run
import sys
import sysconfig

built_without = sysconfig.get_config_var("Py_GIL_DISABLED") == 1
print("free-threaded build:", built_without)
print("GIL on right now:   ", sys._is_gil_enabled())
```

Ask both questions. The first is about the build, the second about this moment.

::: exercise Which will be faster?
For each job, say whether four threads help on the usual build, and on the free-threaded one: (a) download 40 files, (b) count the words in 40 texts that are already in memory, (c) one single long sum.
---
(a) Both: it is waiting. (b) Only the free-threaded build: it is computing in Python. (c) Neither, as long as it is one job. Somebody has to cut it into pieces first.
:::

::: quiz What does the GIL guarantee?
- [ ] That your program has no races
- [x] That only one thread at a time runs Python code in one interpreter
- [ ] That a program uses only one thread
---
You can have many threads. They take turns. A turn can end in the middle of your change, so the races stay possible.
:::

::: recap
- The usual CPython has one lock for the whole interpreter, the GIL.
- Threads that wait give it back, so waiting overlaps. Computing does not.
- The GIL protects Python's inside, not your multi-step changes.
- A free-threaded build is officially supported since 3.14. `sys._is_gil_enabled()` tells you what runs now.
:::
