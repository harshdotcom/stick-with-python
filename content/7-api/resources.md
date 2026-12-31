---
title: Open, use, clean up
lead: Some things must be given back after use, such as a file, a connection or a lock. A dependency with yield opens them before your function and closes them after it, whatever happens.
docs: "Dependencies with yield | https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/; Lifespan | https://fastapi.tiangolo.com/advanced/lifespan/"
---
::: strip
```scene alt="Om lays the table with a cup before the guest sits down."
ground(204); person(74,202,{who:'om',look:'r',pose:'give',mood:'happy',say:'Table is ready.'}); table(138,204,120,{h:46}); box(184,130,26,24,'',{fill:'y'}); path('M210 136C222 136 222 150 210 150'); text(198,222,'before yield',{mono:true,size:14})
```
Everything **before** `yield` runs first. It gets the thing ready.

```scene alt="Zoya sits at the table and drinks. Om stands beside and waits."
ground(204); person(46,202,{who:'om',look:'r',pose:'hips',say:'I wait.'}); table(140,204,104,{h:46}); box(164,130,26,24,'',{fill:'y'}); path('M190 136C202 136 202 150 190 150'); person(266,202,{who:'zoya',look:'l',pose:'give',mood:'happy',say:'Mm, chai.'}); text(46,222,'yield',{mono:true,size:14})
```
At `yield` the helper hands the thing over and **waits**. Your function works with it.

```scene alt="Zoya has left. Om wipes the table."
ground(204); const o=person(100,202,{who:'om',look:'r',pose:'point',mood:'happy',say:'All clean.'}); table(124,204,112,{h:46}); path('M136 146C142 138 150 152 157 143C163 136 170 150 177 143',{c:'b'}); person(284,202,{who:'zoya',look:'r',walk:true,k:.9}); text(180,222,'after yield',{mono:true,size:14})
```
Everything **after** `yield` runs when the guest is gone. With `finally` it runs even if the visit ended badly.
:::

## yield in a dependency

You know this shape from [context managers](@context-managers): one `yield`, with the opening above and the closing below.

```python run type file=main.py
from typing import Annotated

from fastapi import Depends, FastAPI

app = FastAPI()


def get_table():
    print("lay the table")
    try:
        yield "table 4"
    finally:
        print("wipe the table")


TableDep = Annotated[str, Depends(get_table)]


@app.get("/tea")
def serve_tea(table: TableDep, guests: int):
    print("serve at", table)
    return 60 / guests


# try it
from fastapi.testclient import TestClient

client = TestClient(app, raise_server_exceptions=False)
print(client.get("/tea?guests=3").json())
print(client.get("/tea?guests=0").status_code)
```

In the second request, the function breaks with a division by zero. The table is wiped all the same. That is the work of `finally`.

## Last in, first out

When helpers need helpers, FastAPI cleans up in the reverse order. Who came last leaves first, so that nobody loses the ground under their feet.

```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_table():
    print("lay the table")
    yield "table 4"
    print("wipe the table")


def get_cup(table: Annotated[str, Depends(get_table)]):
    print("  put a cup on", table)
    yield "cup"
    print("  take the cup away")


@app.get("/tea")
def serve_tea(cup: Annotated[str, Depends(get_cup)]):
    print("    pour into", cup)


TestClient(app).get("/tea")
```

## How long does it live?

`scope` says when the part after `yield` runs. There are three choices.

```scene w=640 h=200 cap="Three lengths of life. Most of the time the middle one, which is the default, is what you want." alt="A time line from start to stop of the server with two requests on it. The lifespan bar covers everything. A request bar covers one request with its answer. A function bar covers only the function."
line(24,176,616,176); text(24,194,'server starts',{size:13,anchor:'start'}); text(616,194,'server stops',{size:13,anchor:'end'}); box(24,28,592,30,'scope="lifespan"',{fill:'y',mono:true,size:14}); [130,380].forEach(x=>{ box(x,74,190,30,'scope="request"',{fill:'b',mono:true,size:14}); box(x,114,130,30,'"function"',{fill:'g',mono:true,size:14}); text(x+162,134,'answer',{size:13,c:'soft'}); line(x+132,150,x+132,176,{c:'dim'}); })
```

- `"function"`: clean up as soon as your function has returned, **before** the answer is sent.
- `"request"`, the default for `yield`: clean up **after** the answer is sent.
- `"lifespan"`: open once when the server starts, share it between all requests, close it when the server stops.

```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_stove():
    print("light the stove")
    yield {"cups": 0}
    print("put out the stove")


StoveDep = Annotated[dict, Depends(get_stove, scope="lifespan")]


@app.post("/cups")
def brew(stove: StoveDep):
    stove["cups"] += 1
    return stove


# try it
with TestClient(app) as client:
    print(client.post("/cups").json())
    print(client.post("/cups").json())
```

One stove for all guests. This is the place for things that are slow to open and safe to share: a pool of database connections, an HTTP client, a model loaded from the disk. If you start several worker processes, each one lights its own stove.

::: predict Why does this one fail?
```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_stove():
    yield "stove"


@app.get("/")
def home(stove: Annotated[str, Depends(get_stove, scope="lifespan")]):
    return stove


try:
    print(TestClient(app).get("/").json())
except Exception as e:
    print(type(e).__name__)
    print("...", str(e).partition(". ")[2])
```
---
Nobody started the app. A lifespan begins when the server starts, and a `TestClient` starts it only as a context manager: `with TestClient(app) as client:`. The message says exactly that.
:::

::: trap Long life cannot depend on short life
A dependency with `scope="lifespan"` may only need others with `scope="lifespan"`. The stove is lit before the first guest arrives, so it cannot ask who the guest is. FastAPI refuses such a mix with a `DependencyScopeError`.
:::

::: trap Do not swallow the error
If you write `except` around the `yield`, for example to undo something, end it with a bare `raise`. Otherwise FastAPI never hears of the real error. The client gets a 500, and your log does not say what went wrong.
:::

::: exercise A log book
Write a dependency that opens `log.txt` for adding text, hands over the file, and closes it afterwards. `POST /notes?text=...` writes one line. Show the file at the end.
---
```python run file=main.py
from pathlib import Path
from typing import Annotated, TextIO

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_log():
    with open("log.txt", "a", encoding="utf-8") as file:
        yield file


@app.post("/notes", status_code=201)
def add_note(text: str, log: Annotated[TextIO, Depends(get_log)]):
    print(text, file=log)


# try it
client = TestClient(app)
client.post("/notes", params={"text": "milk is low"})
client.post("/notes", params={"text": "milk is here"})
print(Path("log.txt").read_text(encoding="utf-8"))
```
`with` already closes the file, so no `finally` is needed.
:::

::: quiz A client that talks to a weather service takes a second to set up, and all requests may share it. Which scope?
- [x] `"lifespan"`
- [ ] `"request"`
- [ ] `"function"`
---
Set up once, use a thousand times. With `"request"` every guest would wait that second.
:::

::: recap
- Above `yield` you open, below it you clean up. `try` and `finally` make it safe.
- Clean-up runs in the reverse order of opening.
- `"request"` is the default, `"function"` ends earlier, `"lifespan"` lives as long as the server.
- Use `with TestClient(app) as client:` when there are lifespan dependencies.
:::
