---
title: Waiting is not working
lead: Many slow programs do nothing for most of the time. They wait. Before you pick a tool to speed a program up, find out whether it waits or computes.
docs: "Concurrent execution | https://docs.python.org/3/library/concurrency.html; asyncio | https://docs.python.org/3/library/asyncio.html; concurrent.futures | https://docs.python.org/3/library/concurrent.futures.html"
---
::: strip
```scene alt="Ravi stands beside one pot, looks at the clock and waits. Two more pots stand cold."
ground(204); const pot=(x,f)=>{box(x-22,164,44,30,'',{fill:f,r:3}); line(x-28,162,x+28,162); path(`M${x-14} 204L${x-14} 194M${x+14} 204L${x+14} 194`)}; pot(120,'r'); pot(200,'w'); pot(272,'w'); path('M112 152Q106 144 112 136M126 152Q120 144 126 136',{c:'dim'}); person(48,202,{who:'ravi',look:'r',pose:'hips',mood:'worried',say:'Is it done?'}); clock(200,60,20); text(236,146,'still cold',{size:14,c:'soft'})
```
**One after the other.** Ravi watches one pot until it is done. He works for a second and waits for ten minutes.

```scene alt="Asha stands between three hot pots. One cook, many pots."
ground(204); const pot=(x)=>{box(x-22,164,44,30,'',{fill:'r',r:3}); line(x-28,162,x+28,162); path(`M${x-14} 204L${x-14} 194M${x+14} 204L${x+14} 194`); path(`M${x-6} 152Q${x-12} 144 ${x-6} 136M${x+8} 152Q${x+2} 144 ${x+8} 136`,{c:'dim'})}; pot(40); pot(204); pot(276); person(122,202,{who:'asha',look:'r',pose:'both',mood:'happy',say:'While that boils ...'})
```
**Concurrency.** One cook, many pots. While one boils, she stirs another. This helps when there is waiting.

```scene alt="Three cooks each chop at their own table at the same time."
ground(204); ['kabir','meera','dev'].forEach((n,i)=>{const x=50+i*106; person(x,202,{who:n,pose:'hold',look:'r',mood:'happy'}); table(x+8,204,46,{h:52}); box(x+20,140,20,12,'',{fill:'g',r:3})}); text(160,48,'three knives, three boards',{size:15})
```
**Parallelism.** Many cooks, each cutting at the same moment. This helps when there is real work for the hands.
:::

## Two kinds of slow

A program that asks a server, reads a disk or waits for a person is **waiting**. People call this I/O-bound (input and output set the speed). A program that resizes photos or adds up ten million numbers is **computing**, or CPU-bound.

Python can show you the difference. `perf_counter` measures time on the wall clock. `process_time` counts only the time in which the processor worked for you.

```python run type vary
import time

def wait():
    time.sleep(0.5)                 # like asking a slow server

def compute():
    sum(i * i for i in range(3_000_000))

for job in (wait, compute):
    wall, cpu = time.perf_counter(), time.process_time()
    job()
    wall, cpu = time.perf_counter() - wall, time.process_time() - cpu
    kind = "computing" if cpu > wall / 2 else "waiting"
    print(f"{job.__name__}: {wall:.2f} s passed, {cpu:.2f} s of work: {kind}")
```

Measure first. The two kinds need different tools, and the wrong tool can make a program slower, and harder to read.

## The same jobs, three ways

Three jobs each wait 0.4 seconds. One after the other, the waits add up. Side by side, they overlap.

```python run vary
import asyncio
import time
from concurrent.futures import ThreadPoolExecutor

def ask(n):
    time.sleep(0.4)

async def ask_async(n):
    await asyncio.sleep(0.4)

async def all_async():
    await asyncio.gather(*(ask_async(n) for n in range(3)))

start = time.perf_counter()
for n in range(3):
    ask(n)
print(f"one by one: {time.perf_counter() - start:.1f} s")

start = time.perf_counter()
with ThreadPoolExecutor() as pool:
    list(pool.map(ask, range(3)))
print(f"threads:    {time.perf_counter() - start:.1f} s")

start = time.perf_counter()
asyncio.run(all_async())
print(f"asyncio:    {time.perf_counter() - start:.1f} s")
```

You will build each of these in the next lessons. For now, look only at the numbers.

## Which tool for which job

| Your program | Tool | In the kitchen |
|---|---|---|
| waits for a few things, ordinary code | [threads](@threads) | a few helpers in one kitchen |
| waits for hundreds or thousands of things | [asyncio](@asyncio) | one cook, very many pots |
| computes | [processes](@processes) | several kitchens |
| computes on big tables of numbers | [NumPy](@native) | a machine that chops |
| is fast enough | nothing | leave it alone |

::: idea The first question
Is it waiting or computing? Waiting: threads or asyncio. Computing: processes, or a faster way to compute.
:::

::: hand How much can it help?
A report takes 10 seconds: 8 seconds waiting for four servers (2 each), 2 seconds computing. You ask all four servers at the same time. How long does it take now? And if you had asked for more processors instead?
---
The four waits overlap: 2 seconds. The computing stays: 2 seconds. Together **4 seconds** instead of 10.

More processors without overlapping the waits: at best the 2 seconds of computing shrink. It still takes more than **8 seconds**. The part that you do not touch sets the limit. This rule has a name, Amdahl's law.
:::

::: predict A program downloads 50 files, one after the other. It uses 3% of the processor. Will a faster processor help?
---
Hardly. For 97% of the time it waits for the network. Overlap the waits, and the same slow processor will do.
:::

::: trap Side by side is not free
Every tool in the table brings new mistakes: two workers change the same thing, one waits for another for ever, an error gets lost. If a program is fast enough one step at a time, keep it that way. It is the easiest to read and to repair.
:::

::: exercise Sort them
Waiting or computing? (a) finding all prime numbers below 50 million, (b) checking whether 200 web pages still exist, (c) a chat server with 5,000 quiet users, (d) making thumbnails of 2,000 photos. Name a tool for each.
---
(a) Computing: processes, or NumPy. (b) Waiting: threads are the least work, asyncio is fine too. (c) Waiting, very many at once: asyncio. (d) Mostly computing: processes. Reading the files is waiting, but the resizing takes longer.
:::

::: quiz One cook looks after five pots. What is that?
- [ ] Parallelism, because five things cook
- [x] Concurrency, because one worker switches between several jobs
- [ ] Neither, because only one person works
---
Concurrency is about **handling** many things in the same period. Parallelism is about **doing** many things at the same instant. One cook can never chop two onions at once.
:::

::: recap
- Waiting (I/O-bound) and computing (CPU-bound) are different problems.
- Concurrency overlaps the waits. Parallelism adds more hands.
- Waiting: threads or asyncio. Computing: processes or a faster library.
- Measure first, and keep simple code when it is fast enough.
:::
