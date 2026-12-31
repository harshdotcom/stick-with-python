---
title: WebSockets
lead: HTTP is a letter for every question. A WebSocket is a phone call. The line stays open, and both sides may speak at any time.
docs: "WebSockets | https://fastapi.tiangolo.com/advanced/websockets/; Testing WebSockets | https://fastapi.tiangolo.com/advanced/testing-websockets/"
---
::: strip
```scene alt="Zoya sends a letter to Py and gets a letter back. Then it is over."
ground(204); person(52,202,{who:'zoya',look:'r',pose:'give'}); person(268,202,{who:'py',look:'l',pose:'give'}); arrow([98,118],[222,118]); arrow([222,150],[98,150]); text(160,108,'GET',{size:15,mono:true}); text(160,172,'200',{size:15,mono:true,c:'g'})
```
HTTP: one question, one answer, done. The server never speaks first.

```scene alt="Zoya and Py hold the two ends of one line, and both speak."
ground(204); const z=person(52,202,{who:'zoya',look:'r',pose:'pull',mood:'happy',say:'Two chai!'}); const p=person(268,202,{who:'py',look:'l',pose:'pull',mood:'happy',say:'One is ready.'}); string(z.hr,p.hr,{sag:22})
```
WebSocket: one line stays open. Either side speaks whenever it has something to say.

```scene alt="Py holds three lines, to Asha, Om and Ravi, and calls to all of them at once."
ground(204); const p=person(56,202,{who:'py',look:'r',pose:'pull',mood:'happy',say:'Fresh samosa!'}); [['asha',158],['om',222],['ravi',286]].forEach(([w,x])=>{person(x,202,{who:w,look:'l',mood:'happy',k:.9}); string(p.hr,[x-13,166],{sag:16})})
```
Hold on to every open line, and you can tell everybody at once: a **broadcast**.
:::

## An echo

```python run type local file=main.py hl=9-11
from fastapi import FastAPI, WebSocket
from fastapi.testclient import TestClient

app = FastAPI()


@app.websocket("/ws")
async def talk(socket: WebSocket) -> None:
    await socket.accept()                    # pick up the phone
    async for words in socket.iter_text():   # wait for the other side
        await socket.send_text(f"You said: {words}")


# try it
with TestClient(app).websocket_connect("/ws") as line:
    line.send_text("one chai")
    print(line.receive_text())
    line.send_text("two chai")
    print(line.receive_text())
```

A path function for HTTP ends with `return`. This one stays in its loop for as long as the call lasts, and the loop ends when the other side hangs up. It must be `async def`: hundreds of open lines wait on one event loop, and each costs very little while it is silent.

`receive_json` and `send_json` do the same with JSON.

## Many lines at once

To speak to everybody you need a list of who is there. Put it into a class of its own.

```python run local file=room.py hl=20,37,39,40
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.testclient import TestClient

app = FastAPI()


class Room:
    def __init__(self) -> None:
        self.lines: dict[str, WebSocket] = {}

    async def join(self, name: str, socket: WebSocket) -> None:
        await socket.accept()
        self.lines[name] = socket
        await self.tell_all(f"{name} is here")

    def leave(self, name: str) -> None:
        self.lines.pop(name, None)

    async def tell_all(self, words: str) -> None:
        for name, socket in list(self.lines.items()):
            try:
                await socket.send_text(words)
            except (WebSocketDisconnect, RuntimeError):
                self.leave(name)             # the line was already dead


room = Room()


@app.websocket("/room/{name}")
async def enter(socket: WebSocket, name: str) -> None:
    await room.join(name, socket)
    try:
        while True:
            words = await socket.receive_text()
            await room.tell_all(f"{name}: {words}")
    except WebSocketDisconnect:
        pass                                 # hanging up is not an error
    finally:
        room.leave(name)
    await room.tell_all(f"{name} has left")


# try it
client = TestClient(app)
with client.websocket_connect("/room/asha") as asha:
    print(asha.receive_text())
    with client.websocket_connect("/room/om") as om:
        print(asha.receive_text(), "|", om.receive_text())
        om.send_text("chai, please")
        print(asha.receive_text())
    print(asha.receive_text())
```

Here we ask for each message with `receive_text`. When the other side hangs up, it raises `WebSocketDisconnect`. That is the normal end of every call, so catch it and tidy up in `finally`.

::: trap Changing a list while walking through it
`tell_all` loops over `list(self.lines.items())`, a copy. While it waits at `await`, another guest may join or leave, and that changes the dictionary. Without the copy you would sometimes, on busy days only, see `RuntimeError: dictionary changed size during iteration`.
:::

::: note One process, one room
The room lives in the memory of one process. With several workers there are several rooms, and guests in different ones do not hear each other. Then the workers need something in the middle that passes messages on, such as Redis.
:::

## Who is calling?

A browser cannot add an `Authorization` header to a WebSocket. Common ways are a cookie, or a short-lived token in the address or in the first message. To refuse, raise a `WebSocketException` with a close code instead of an `HTTPException`:

```python run local
from typing import Annotated
from fastapi import Depends, FastAPI, Query, WebSocket
from fastapi import WebSocketDisconnect, WebSocketException, status
from fastapi.testclient import TestClient

app = FastAPI()
tickets = {"t-81": "zoya"}

def caller(ticket: Annotated[str, Query()]) -> str:
    if ticket not in tickets:
        raise WebSocketException(status.WS_1008_POLICY_VIOLATION)
    return tickets[ticket]

@app.websocket("/ws")
async def talk(socket: WebSocket, name: Annotated[str, Depends(caller)]):
    await socket.accept()
    await socket.send_text(f"Hello {name}")

client = TestClient(app)
with client.websocket_connect("/ws?ticket=t-81") as line:
    print(line.receive_text())
try:
    with client.websocket_connect("/ws?ticket=stolen") as line:
        pass
except WebSocketDisconnect as end:
    print("refused with code", end.code)
```

The test client shows you the code 1008. A real server refuses before the line is open, so a browser learns only that the connection failed.

Dependencies, path and query parameters work as in every other path. CORS does **not**: browsers let any page open a WebSocket to you. If you use cookies, compare the `origin` header with your own list.

::: exercise Count the cups
Write a WebSocket that receives JSON such as `{"cups": 2}` and answers each time with the total so far, as JSON.
---
```python run local
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.testclient import TestClient

app = FastAPI()

@app.websocket("/cups")
async def count(socket: WebSocket) -> None:
    await socket.accept()
    total = 0
    try:
        while True:
            total += (await socket.receive_json())["cups"]
            await socket.send_json({"total": total})
    except WebSocketDisconnect:
        print("bye, total was", total)

with TestClient(app).websocket_connect("/cups") as line:
    for cups in (2, 3):
        line.send_json({"cups": cups})
        print(line.receive_json())
```
`total` is a local name, so every caller has their own. That is a nice difference to a global counter.
:::

::: quiz For which of these do you really need a WebSocket?
- [ ] A page that shows when an order is ready
- [x] A board on which two people draw together
- [ ] Sending a form
---
Drawing together sends many small messages in both directions. For news in one direction, [Server-Sent Events](@streaming) are easier. For a form, one HTTP request is enough.
:::

::: recap
- `accept`, then a loop of `receive` and `send`, all with `await`.
- `WebSocketDisconnect` is the normal end. Tidy up in `finally`.
- Keep the open lines in one object and loop over a copy.
- Several workers do not share memory. A broadcast then needs a messenger in the middle.
:::
