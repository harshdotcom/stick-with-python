---
title: Middleware and CORS
lead: "Some work belongs to every request: a stopwatch, a request number, a rule for browsers. Middleware is a door that every request passes twice."
docs: "Middleware | https://fastapi.tiangolo.com/tutorial/middleware/; CORS | https://fastapi.tiangolo.com/tutorial/cors/"
---
::: strip
```scene alt="A request walks through a door on its way to the kitchen. Tara at the door looks at her watch."
ground(204); person(48,202,{who:'zoya',look:'r',walk:true,pose:'give'}); person(150,202,{who:'tara',look:'l',pose:'hold',say:'In at 10:00.'}); door(204,204,{open:true,w:36}); person(284,202,{who:'py',look:'l',mood:'happy'})
```
On the way in, the request passes the door before your function runs.

```scene alt="The answer comes back through the same door and gets a stamp from Tara."
ground(204); person(284,202,{who:'py',look:'l',pose:'give',mood:'happy'}); door(204,204,{open:true,w:36}); person(150,202,{who:'tara',look:'l',pose:'give',mood:'happy',say:'Took 3 ms.'}); box(84,122,34,28,'200',{mono:true,size:13,fill:'g'}); person(40,202,{who:'zoya',look:'r',mood:'happy'}); arrow([246,166],[226,166]); arrow([112,166],[72,166])
```
On the way out, the answer passes the **same** door, and can still get a note.

```scene alt="Two doors behind each other, marked B and A, like the layers of an onion. An arrow goes in through B then A and comes out through A then B."
box(14,34,292,166,'',{r:14,fill:'s'}); box(74,64,172,106,'',{r:12,fill:'y'}); box(118,92,84,50,'your code',{fill:'b',size:14}); text(42,58,'B',{size:17}); text(92,86,'A',{size:17}); arrow([4,106],[114,106]); arrow([114,130],[4,130])
```
Several doors wrap around each other. The one added last stands outside: first in, last out.
:::

## A stopwatch for every request

```python run type local vary file=main.py hl=11-17
import time
import uuid

from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

app = FastAPI()


@app.middleware("http")
async def measure(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)          # everything behind this door
    took = (time.perf_counter() - start) * 1000
    response.headers["X-Request-ID"] = uuid.uuid4().hex[:8]
    response.headers["X-Took-Ms"] = f"{took:.1f}"
    return response


@app.get("/drinks")
def list_drinks() -> list[str]:
    return ["masala chai", "filter coffee"]


# try it
client = TestClient(app)
for path in ("/drinks", "/nothing-here"):
    answer = client.get(path)
    notes = answer.headers
    print(answer.status_code, notes["x-request-id"], notes["x-took-ms"])
```

`call_next` hands the request on and waits for the answer. Code above it runs on the way in, code below it on the way out. Even the 404 passed the door: middleware sees every request, also those that match no path.

::: predict In which order do these lines appear?
```python run local
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

app = FastAPI()

@app.middleware("http")
async def door_a(request: Request, call_next):
    print("A in")
    response = await call_next(request)
    print("A out")
    return response

@app.middleware("http")
async def door_b(request: Request, call_next):
    print("B in")
    response = await call_next(request)
    print("B out")
    return response

@app.get("/")
def home():
    print("    my function")

TestClient(app).get("/")
```
---
B was added last, so it is the outer door. In through B, then A. Out through A, then B.
:::

::: note Middleware or dependency?
A [dependency](@dependencies) can be chosen for each path, it can hand a value to your function, and it appears in the docs. Use middleware only for things that truly belong to **every** request.
:::

## CORS: a rule for browsers

Your API runs at `api.teastall.in`, the web page at `teastall.in`. When the page calls the API, the browser stops and asks: does this API want calls from pages of that **origin**?

```scene w=640 h=236 alt="A browser stands between the page of teastall.in and the API. It asks the API whether pages from there may read the answer, and the API says yes for this one origin."
ground(210); laptop(82,150,'teastall.in',{w:112,h:58}); text(82,176,'a page',{size:14}); person(238,208,{who:'tara',look:'r',pose:'point',say:'May pages from teastall.in\nread this?',sx:262}); text(238,227,'the browser',{size:14}); person(520,208,{who:'py',look:'l',pose:'give',mood:'happy',say:'Yes, that one.'}); text(520,227,'your API',{size:14}); arrow([146,118],[206,118]); arrow([290,150],[466,150]); arrow([466,172],[290,172],{c:'g'}); text(378,194,'Access-Control-Allow-Origin',{size:12.5,mono:true})
```

An origin is scheme, host and port together. `http://localhost:5173` and `http://localhost:8000` are two different ones, which is why everybody meets this during development. You answer with a ready-made middleware:

```python run local hl=9,10,11,12
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://teastall.in"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization"],
)

@app.get("/drinks")
def list_drinks() -> list[str]:
    return ["masala chai"]

# try it
client = TestClient(app)
for origin in ("https://teastall.in", "https://evil.example"):
    answer = client.get("/drinks", headers={"Origin": origin})
    allowed = answer.headers.get("access-control-allow-origin")
    print(origin, answer.status_code, allowed)
```

Look closely: the second request got **200 and the data**. The server answered. Only the header is missing, and so the browser will not let the page read the answer. CORS protects people in browsers. It does not protect your API from a script or from `curl`. For that you need [permissions](@permissions).

::: trap The star
"It does not work, so I allow everything." The FastAPI docs forbid `allow_origins=["*"]` together with `allow_credentials=True`: with cookies you must name the origins. But no error stops you. The middleware then says yes to every origin that asks, so a page on any site can call your API with the login of its visitor and act in that person's name. Write the list, and keep it in the [settings](@settings).
:::

::: exercise Refuse during maintenance
Write a middleware that answers every request with status 503 and `{"detail": "Back soon"}` while a variable `closed` is true, but still lets `/health` through. A middleware may return its own answer and never call `call_next`.
---
```python run local
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

app = FastAPI()
closed = True

@app.middleware("http")
async def maintenance(request: Request, call_next):
    if closed and request.url.path != "/health":
        return JSONResponse({"detail": "Back soon"}, status_code=503)
    return await call_next(request)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/drinks")
def list_drinks():
    return ["masala chai"]

client = TestClient(app)
print(client.get("/health").status_code, client.get("/drinks").json())
closed = False
print(client.get("/drinks").json())
```
:::

::: quiz A page gets a CORS error in the browser, but `curl` shows the data. What is wrong?
- [ ] The API is down
- [ ] The visitor is not logged in
- [x] The API did not name the origin of the page as allowed
---
`curl` does not ask that question, only browsers do. Add the exact origin, with scheme and port, to `allow_origins`.
:::

::: recap
- Middleware wraps the whole app: in through the door, out through the same door.
- The middleware added last is the outermost one.
- CORS tells browsers which pages may read your answers. It is not a lock.
- Name the origins. No star together with credentials.
:::
