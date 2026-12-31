---
title: Streaming
lead: An answer does not have to come in one piece. Send each part when it is ready, and nobody stares at an empty screen.
docs: "Server-Sent Events | https://fastapi.tiangolo.com/tutorial/server-sent-events/; Stream JSON Lines | https://fastapi.tiangolo.com/tutorial/stream-json-lines/; Stream data | https://fastapi.tiangolo.com/advanced/stream-data/"
---
::: strip
```scene alt="Py carries a tall stack of boxes, all at once. Kabir has waited a long time."
ground(204); const p=person(216,202,{who:'py',look:'l',pose:'hold',mood:'worried'}); [0,1,2,3].forEach(i=>box(150,150-i*28,36,26,String(4-i),{mono:true,fill:'y'})); person(54,202,{who:'kabir',look:'r',mood:'sad',say:'At last.'}); clock(284,60,20)
```
Collect everything, then send. Memory fills up, and the guest waits for the last piece to see the first.

```scene alt="Py hands over one box at a time. Kabir already holds box 1 and is happy, box 2 is on its way."
ground(204); const k=person(54,202,{who:'kabir',look:'r',pose:'give',mood:'happy'}); held(k,'1',{dx:6}); box(136,124,26,26,'2',{mono:true,fill:'y'}); arrow([176,160],[120,160]); const p=person(248,202,{who:'py',look:'l',pose:'give',mood:'happy',say:'And 3 ...'}); held(p,'3')
```
A **stream** hands over each piece at once. It is a [generator](@generators) with a guest at the other end.

```scene alt="Asha watches a screen that shows two lines: boiling, ready. Py on the other side calls out: Ready!"
ground(204); person(58,202,{who:'asha',look:'r',mood:'happy',pose:'hold'}); laptop(128,174,'boiling\nready!',{w:74,h:46}); person(262,202,{who:'py',look:'l',pose:'up',mood:'happy',say:'Ready!'}); arrow([222,142],[176,142],{c:'g'})
```
**Server-Sent Events** keep the line open, so that news arrives by itself, without asking again and again.
:::

## Yield, and FastAPI streams

Use `yield` in the function and give the type of the items. Each item becomes one line of JSON.

```python run type local file=main.py hl=16,22,24
import json
from collections.abc import Iterable

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()


class Order(BaseModel):
    id: int
    drink: str


def from_database() -> Iterable[Order]:
    for n in range(1, 4):                # imagine a million rows
        yield Order(id=n, drink="chai")


@app.get("/orders/export")
def export() -> Iterable[Order]:
    for order in from_database():
        yield order


# try it
with TestClient(app).stream("GET", "/orders/export") as answer:
    print(answer.headers["content-type"])
    for line in answer.iter_lines():
        print(line, "->", json.loads(line)["id"])
```

This form is called **JSON Lines**. There is no `[` at the start and no `]` at the end, so a reader can work on line one while line two is still being made. Only one order is in memory at a time.

::: predict The third piece fails. What status does the guest get?
```python run local
from collections.abc import Iterable
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/numbers")
def numbers() -> Iterable[int]:
    yield 1
    yield 2
    raise RuntimeError("the kettle broke")

client = TestClient(app, raise_server_exceptions=False)
answer = client.get("/numbers")
print(answer.status_code, answer.text.split())
```
---
200, and then the line goes dead. The status is the first thing that travels, before any piece exists, so it cannot be changed later. Even a check above the first `yield` comes too late. Put checks into a [dependency](@dependencies), which runs before the status leaves. And let the last piece say "end", so that the reader can tell a finished stream from a broken one.
:::

## News that arrives by itself

Browsers have a built-in listener for **Server-Sent Events**, `EventSource`. On the server you choose `EventSourceResponse` and yield events.

```python run local file=kitchen.py hl=15,17,22
import asyncio
from collections.abc import AsyncIterable
from typing import Annotated

from fastapi import FastAPI, Header
from fastapi.sse import EventSourceResponse, ServerSentEvent
from fastapi.testclient import TestClient

app = FastAPI()
STEPS = ["water is on", "tea is in", "ready"]


@app.get("/orders/7/news", response_class=EventSourceResponse)
async def news(
    last_event_id: Annotated[int | None, Header()] = None,
) -> AsyncIterable[ServerSentEvent]:
    begin = 0 if last_event_id is None else last_event_id + 1
    for n, step in enumerate(STEPS):
        if n < begin:
            continue
        await asyncio.sleep(0.01)
        yield ServerSentEvent(data={"step": step}, event="kitchen", id=str(n))


# try it
client = TestClient(app)
print(client.get("/orders/7/news").text)
print("--- after a lost connection ---")
print(client.get("/orders/7/news", headers={"Last-Event-ID": "1"}).text)
```

Each event is a few lines of text with an empty line after it. If the connection breaks, the browser connects again by itself and sends the last `id` it saw. Your function goes on from there. While nothing happens, FastAPI sends a small ping every 15 seconds, so that no proxy hangs up.

In the browser, this is all it takes:

```text
const news = new EventSource("/orders/7/news");
news.addEventListener("kitchen", e => console.log(JSON.parse(e.data).step));
```

The answers of AI chat pages, which appear word by word, usually travel like this.

## Bytes

For a file or a picture, choose `StreamingResponse` and yield `bytes`.

```python run local
from collections.abc import Iterable
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient

app = FastAPI()

class CSV(StreamingResponse):
    media_type = "text/csv"

@app.get("/orders.csv", response_class=CSV)
def as_csv() -> Iterable[bytes]:
    yield b"id,drink\n"
    for n in range(1, 3):
        yield f"{n},chai\n".encode()

answer = TestClient(app).get("/orders.csv")
print(answer.headers["content-type"])
print(answer.text)
```

A file that already lies on the disk needs none of this: return `FileResponse(path)`.

::: trap The list in the middle
`return [order for order in from_database()]` builds the whole list first. So does `list(...)` or `sorted(...)` anywhere on the way. One such step, and the stream is only a slow normal answer. The whole chain has to be lazy, from the database to the last `yield`.
:::

::: exercise A countdown
Write an SSE path `/countdown/{n}` that sends the numbers n to 1 and then an event with the name `end`.
---
```python run local
from collections.abc import AsyncIterable
from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/countdown/{n}", response_class=EventSourceResponse)
async def countdown(n: int) -> AsyncIterable[ServerSentEvent]:
    for left in range(n, 0, -1):
        yield ServerSentEvent(data=left)
    yield ServerSentEvent(data="go", event="end")

print(TestClient(app).get("/countdown/3").text)
```
The page should close its `EventSource` when `end` arrives. Otherwise it connects again and the countdown starts over.
:::

::: quiz Guests should see live how many are waiting in front of them. They only watch. What fits best?
- [ ] The page asks every second
- [x] Server-Sent Events
- [ ] WebSockets
---
News flows in one direction, from the server to the page. That is exactly what SSE does, over normal HTTP, with a new connection after a break. [WebSockets](@websockets) are for talking in both directions.
:::

::: recap
- `yield` items with a declared type, and FastAPI sends JSON Lines.
- `EventSourceResponse` and `ServerSentEvent` push news to a page. The `id` lets it continue after a break.
- `StreamingResponse` sends bytes.
- The status leaves first. An error in the function cannot change it, so check in a dependency.
:::
