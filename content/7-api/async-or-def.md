---
title: async def or def?
lead: FastAPI accepts both kinds of function and treats them differently. Choosing wrongly can freeze the whole server, so this is worth ten careful minutes.
docs: "Concurrency and async / await | https://fastapi.tiangolo.com/async/; Advanced dependencies | https://fastapi.tiangolo.com/advanced/advanced-dependencies/"
---
::: strip
```scene alt="One waiter, Py, takes an order from Asha and walks on to Ravi while the kettle works by itself."
const kettle=(x,y,f,k=1)=>{path(`M${x-13*k} ${y}L${x-10*k} ${y-24*k}H${x+10*k}L${x+13*k} ${y}Z`,{fill:f}); path(`M${x+12*k} ${y-9*k}L${x+22*k} ${y-20*k}`); path(`M${x-8*k} ${y-24*k}C${x-8*k} ${y-38*k} ${x+8*k} ${y-38*k} ${x+8*k} ${y-24*k}`)}; ground(204); person(40,202,{who:'asha',look:'r',mood:'happy'}); person(150,202,{who:'py',look:'r',walk:true,mood:'happy',say:'Tell me when\nit boils.'}); person(280,202,{who:'ravi',look:'l',pose:'wave',mood:'happy'}); kettle(92,203,'b')
```
`async def` with `await`: **one** waiter who never stands still. While the kettle works, Py serves the next guest.

```scene alt="Py stares at the kettle. Asha and Ravi wait and are cross."
const kettle=(x,y,f,k=1)=>{path(`M${x-13*k} ${y}L${x-10*k} ${y-24*k}H${x+10*k}L${x+13*k} ${y}Z`,{fill:f}); path(`M${x+12*k} ${y-9*k}L${x+22*k} ${y-20*k}`); path(`M${x-8*k} ${y-24*k}C${x-8*k} ${y-38*k} ${x+8*k} ${y-38*k} ${x+8*k} ${y-24*k}`)}; ground(204); person(38,202,{who:'asha',look:'r',mood:'angry'}); person(100,202,{who:'ravi',look:'r',mood:'sad',say:'Hello?'}); person(216,202,{who:'py',look:'r',pose:'hold'}); kettle(276,203,'r',1.25)
```
`async def` with a **blocking** call inside: the only waiter stares at the kettle. Everybody waits.

```scene alt="Py hands the waiting to three helpers who each watch a kettle."
const kettle=(x,y,f,k=1)=>{path(`M${x-13*k} ${y}L${x-10*k} ${y-24*k}H${x+10*k}L${x+13*k} ${y}Z`,{fill:f}); path(`M${x+12*k} ${y-9*k}L${x+22*k} ${y-20*k}`); path(`M${x-8*k} ${y-24*k}C${x-8*k} ${y-38*k} ${x+8*k} ${y-38*k} ${x+8*k} ${y-24*k}`)}; ground(204); person(52,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'Helpers!'}); [138,204,270].forEach((x,i)=>{person(x,202,{who:['dev','kabir','tara'][i],k:.86,look:'r'}); kettle(x+31,203,'b',.72)})
```
Plain `def`: FastAPI gives the function to a helper **thread**, and the waiter stays free.
:::

## Measure it

Three paths, each needs 0.2 seconds. We send five requests to each at the same moment.

```python run type local vary file=main.py hl=11-13,17-19,23-25
import asyncio
import time

from fastapi import FastAPI
from httpx2 import ASGITransport, AsyncClient

app = FastAPI()


@app.get("/awaits")
async def awaits():
    await asyncio.sleep(0.2)     # gives the waiter back
    return "tea"


@app.get("/blocks")
async def blocks():
    time.sleep(0.2)              # keeps the waiter
    return "tea"


@app.get("/thread")
def thread():
    time.sleep(0.2)              # keeps a helper, not the waiter
    return "tea"


# try it
async def main():
    transport = ASGITransport(app)
    async with AsyncClient(transport=transport, base_url="http://t") as client:
        for path in ("/awaits", "/blocks", "/thread"):
            start = time.perf_counter()
            await asyncio.gather(*(client.get(path) for _ in range(5)))
            took = time.perf_counter() - start
            print(f"{path:8} {took:.1f} seconds for 5 guests")


asyncio.run(main())
```

`/blocks` took five times as long. Worse: during that second **no** other path of the app could answer either, not even `/health`. The mistake makes no noise, there is no error message. It shows only under load.

::: idea When unsure, write def
Use `async def` when everything that waits inside it is awaited. Otherwise use `def`. A plain `def` costs a little for the thread, and it never freezes the server.
:::

| Inside the function | Write |
| --- | --- |
| `await` on an async library (`httpx2.AsyncClient`, an async database driver) | `async def` |
| A normal library that waits: SQLModel with a normal `Session`, `requests`, files | `def` |
| A little arithmetic, no waiting | either, `async def` saves the thread |
| Seconds of pure calculation | neither: a [process](@processes) or a [queue](@background) |

The same rule holds for dependencies.

::: predict How many of these 60 requests wait in a thread at the same time?
```python run local vary
import asyncio
import threading
import time

from fastapi import FastAPI
from httpx2 import ASGITransport, AsyncClient

app = FastAPI()
now = most = 0
lock = threading.Lock()

@app.get("/")
def slow():
    global now, most
    with lock:
        now += 1
        most = max(most, now)
    time.sleep(0.2)
    with lock:
        now -= 1

async def main():
    transport = ASGITransport(app)
    async with AsyncClient(transport=transport, base_url="http://t") as client:
        await asyncio.gather(*(client.get("/") for _ in range(60)))
    print("at the same time:", most)

asyncio.run(main())
```
---
At most 40. The thread pool that FastAPI uses holds 40 threads by default. Request 41 waits until a helper is free. For most apps that is plenty. If your threads often wait long, that is the reason to move to async libraries.
:::

## Protect a small resource

A database may allow only five connections. If 40 threads ask at once, 35 get an error. A dependency can hold the others back, politely:

```python run local vary hl=22
import asyncio
import threading
import time
from typing import Annotated

from fastapi import Depends, FastAPI
from httpx2 import ASGITransport, AsyncClient

app = FastAPI()
now = most = 0
lock = threading.Lock()

def connection():
    global now, most
    with lock:
        now += 1
        most = max(most, now)
    yield "a connection"
    with lock:
        now -= 1

Connection = Annotated[str, Depends(connection, max_concurrency=5)]

@app.get("/orders")
def orders(db: Connection):
    time.sleep(0.05)
    return []

async def main():
    transport = ASGITransport(app)
    async with AsyncClient(transport=transport, base_url="http://t") as client:
        calls = (client.get("/orders") for _ in range(30))
        answers = await asyncio.gather(*calls)
    print({a.status_code for a in answers}, "at the same time:", most)

asyncio.run(main())
```

All 30 were served, never more than five at once. Those who wait do not occupy a thread. The limit belongs to this one `Depends(...)` object, so reuse the alias, and it counts for each worker process on its own.

::: trap Mixing the two worlds
```python run local
import asyncio

async def boil() -> str:
    await asyncio.sleep(0)
    return "tea"

cup = boil()          # await is missing
print(type(cup).__name__)
cup.close()
```
Without `await`, an async function does nothing. It only hands you a coroutine, a promise that nobody keeps. In a plain `def` you cannot write `await` at all, so take the normal version of the library there.
:::

::: exercise Repair it
A colleague writes `async def report(): rows = session.exec(...).all(); return rows` with a normal SQLModel session. Name the problem and two ways to repair it.
---
The query blocks, so the whole server stands still while the database works. Way one: write `def report()`, and FastAPI uses a thread. That is one word less and usually enough. Way two: use an async driver and SQLAlchemy's `AsyncSession`, and `await` every query. Never keep `async def` with a blocking call inside.
:::

::: quiz Your function calls `time.sleep` in a library that you cannot change. Which form is right?
- [x] `def`
- [ ] `async def`
- [ ] `async def`, with `await` in front of the call
---
`await` works only on things made for it. In a plain `def` the sleeping happens in a helper thread, and other guests are served.
:::

::: recap
- `async def` runs on the one event loop. Everything slow inside must be awaited.
- Plain `def` runs in a thread pool, 40 threads by default.
- A blocking call inside `async def` freezes every path, without an error.
- `max_concurrency` on a dependency protects a small resource.
- When unsure: `def`.
:::
