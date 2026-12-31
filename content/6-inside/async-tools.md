---
title: Time limits, turnstiles and queues
lead: "Four tools make async programs fit for the real world: give up in time, let only a few through, hand work over, and send slow jobs to a thread."
docs: "Timeouts | https://docs.python.org/3/library/asyncio-task.html#timeouts; Synchronization primitives | https://docs.python.org/3/library/asyncio-sync.html; Queues | https://docs.python.org/3/library/asyncio-queue.html"
---
::: strip
```scene alt="Zoya waits at a door with a clock above. She says: two seconds, no more."
ground(204); door(226,204,{w:54,h:96}); clock(226,74,20); person(96,202,{who:'zoya',look:'r',pose:'hips',mood:'worried',say:'Two seconds, no more.'})
```
**Timeout.** Wait, but not for ever.

```scene alt="A turnstile lets two people in. The others wait outside."
ground(204); line(148,204,148,112); line(124,130,172,130); line(132,114,164,146); person(210,202,{who:'asha',look:'r',mood:'happy',k:.92}); person(274,202,{who:'dev',look:'r',mood:'happy',k:.92}); person(34,202,{who:'ravi',look:'r',k:.92}); person(92,202,{who:'om',look:'r'}); text(240,56,'2 at a time',{size:15})
```
**Semaphore.** A turnstile that lets only a few in at the same moment.

```scene alt="Meera puts boxes on a belt and Kabir takes them off at the other end."
ground(204); belt(88,152,146); [100,140,180].forEach((x,i)=>box(x,126,26,26,String(i+1),{mono:true,fill:'y'})); person(50,202,{who:'meera',look:'r',pose:'give',mood:'happy',say:'put'}); person(272,202,{who:'kabir',look:'l',pose:'give',mood:'happy',say:'get'})
```
**Queue.** One puts work in, another takes it out. Neither has to know the other.
:::

## Give up in time

```python run type
import asyncio

async def slow_server():
    await asyncio.sleep(5)
    return "hello"

async def main():
    try:
        async with asyncio.timeout(0.2):
            print(await slow_server())
    except TimeoutError:
        print("no answer in time, using the old one")

asyncio.run(main())
```

When the time is up, the waiting inside the block is cancelled, and `TimeoutError` comes out of the block. Put a time limit around **every** wait for something you do not control. A program without one works for months and then hangs for a night.

## Only a few at a time

A server allows you two questions at the same moment. You have six.

```python run
import asyncio

inside = most = 0

async def ask(n, gate):
    global inside, most
    async with gate:                       # wait here for a free place
        inside += 1
        most = max(most, inside)
        await asyncio.sleep(0.05)
        inside -= 1
    return n * 10

async def main():
    gate = asyncio.Semaphore(2)
    print(await asyncio.gather(*(ask(n, gate) for n in range(6))))
    print("never more than", most, "inside")

asyncio.run(main())
```

All six tasks exist from the start. The semaphore decides who may go on. `asyncio.Lock` is the same with one place. Use it for a step with an `await` in the middle that only one task at a time may do.

## Producer and consumer

```python run
import asyncio

async def cook(orders):
    for dish in ["dosa", "idli", "vada"]:
        await asyncio.sleep(0.05)
        print("cooked", dish)
        await orders.put(dish)             # waits if the queue is full
    orders.shutdown()                      # nothing more will come

async def waiter(orders):
    try:
        while True:
            dish = await orders.get()      # waits if the queue is empty
            print("   served", dish)
    except asyncio.QueueShutDown:
        print("   kitchen closed")

async def main():
    orders = asyncio.Queue(maxsize=2)
    async with asyncio.TaskGroup() as group:
        group.create_task(cook(orders))
        group.create_task(waiter(orders))

asyncio.run(main())
```

`shutdown` exists since Python 3.13. `maxsize` matters. Without a limit, a fast producer fills the memory while a slow consumer falls behind. With a limit, the producer has to wait. This is called **back-pressure**.

## async for and async with

Some loops have to wait for each next item: lines from the network, rows from a database. An `async def` with `yield` is an **async generator**, and `async for` reads it.

```python run
import asyncio

async def countdown(n):
    while n:
        await asyncio.sleep(0.05)
        yield n
        n -= 1

async def main():
    async for n in countdown(3):
        print(n)
    print([n async for n in countdown(2)])

asyncio.run(main())
```

`async for` does not make the rounds overlap. It goes one by one, but while it waits, others can run. In the same way, `async with` is a `with` whose beginning and end may wait, such as opening and closing a connection.

## Send a blocker to a thread

A library that knows nothing of `async` would stop the loop. `asyncio.to_thread` runs it in a helper thread, and you can `await` it.

```python run
import asyncio
import time

def old_library():
    time.sleep(0.3)                        # blocks, but in its own thread
    return "42 rows"

async def tick():
    for _ in range(3):
        print("  still alive")
        await asyncio.sleep(0.05)

async def main():
    rows, _ = await asyncio.gather(asyncio.to_thread(old_library), tick())
    print(rows)

asyncio.run(main())
```

For work that **computes** for a long time, use a process pool instead. With the GIL, a computing thread would still slow the loop down.

::: predict Six waits of 0.1 seconds, a semaphore of 3. How long does it take?
---
About 0.2 seconds: two groups of three. Without the semaphore 0.1, one after the other 0.6. The semaphore costs time on purpose, to be kind to the other side.
:::

::: trap A timeout cannot stop a thread
`asyncio.timeout` around `to_thread` gives up **waiting**, but the thread runs on to its end. Python has no safe way to stop a thread from outside. If the slow library has a time limit of its own, set that one too.
:::

::: exercise Patient, but not too patient
Ask three servers that need 0.1, 0.9 and 0.2 seconds. Each may take 0.4 seconds at most. Print the answers, with "no answer" for the one that is too slow.
---
```python run
import asyncio

async def server(name, seconds):
    await asyncio.sleep(seconds)
    return f"{name}: ok"

async def ask(name, seconds):
    try:
        async with asyncio.timeout(0.4):
            return await server(name, seconds)
    except TimeoutError:
        return f"{name}: no answer"

async def main():
    for line in await asyncio.gather(
        ask("Pune", 0.1), ask("Delhi", 0.9), ask("Kochi", 0.2)
    ):
        print(line)

asyncio.run(main())
```
The limit is inside `ask`, one for each server. Around the whole `gather`, the slow one would have cost you all three.
:::

::: quiz Why give a queue a `maxsize`?
- [x] So that a fast producer waits instead of filling the memory
- [ ] So that the items come out in the right order
- [ ] Because a queue without a size does not work
---
A queue always keeps the order. The size is a brake for the faster side.
:::

::: recap
- `asyncio.timeout(seconds)` puts a limit on everything inside.
- `Semaphore(n)` lets n through at a time.
- A `Queue` with a `maxsize` links a producer and a consumer.
- `async for` and `async with` may wait at each step.
- `asyncio.to_thread(f, ...)` keeps old blocking code from stopping the loop.
:::
