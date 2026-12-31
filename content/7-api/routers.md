---
title: Routers
lead: One file with forty paths is hard to read. A router collects the paths that belong together, and the app plugs the routers in.
docs: "Bigger applications | https://fastapi.tiangolo.com/tutorial/bigger-applications/; FastAPI CLI | https://fastapi.tiangolo.com/fastapi-cli/"
---
::: strip
```scene alt="Ravi stands in front of a very long sheet full of paths and holds his head."
ground(204); person(76,202,{who:'ravi',look:'r',mood:'dizzy',pose:'shrug',say:'Where was it?'}); paper(156,20,110,182,'GET  /drinks\nPOST /drinks\nGET  /orders\nGET  /guests\nPOST /orders\nGET  /bills\nPOST /guests',{size:12.5})
```
Everything in one file. It works, but nobody finds anything.

```scene alt="Two small boxes with labels drinks and orders, each with its own paths. Asha is happy."
ground(204); person(52,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'One box each.'}); [['drinks',104],['orders',214]].forEach(([t,x])=>{ box(x,104,98,28,t,{fill:'y',mono:true,size:14.5}); box(x,132,98,60,'GET  /\nPOST /',{mono:true,size:14}) })
```
A **router** is a small app without a server. It holds the paths of one subject.

```scene alt="Py plugs the two boxes into a big one called app."
ground(204); person(48,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'Click.'}); box(170,66,136,130,'',{fill:'b'}); text(238,86,'app',{mono:true,size:15}); box(182,98,112,36,'/drinks',{fill:'y',mono:true,size:14.5}); box(88,146,76,36,'/orders',{fill:'y',mono:true,size:14.5}); arrow([180,164],[220,164]); box(224,146,70,36,'',{dash:true,fill:'n'})
```
The app includes the routers. From outside it looks like one piece.
:::

## Two files and a main file

Everything about drinks goes into `drinks.py`. The router carries what all its paths share: the beginning of the path, the tag, and if needed a check.

```python run type file=drinks.py
from fastapi import APIRouter

router = APIRouter(prefix="/drinks", tags=["menu"])


@router.get("/")
def list_drinks():
    return ["chai", "lassi"]


@router.get("/{number}")
def read_drink(number: int):
    return {"number": number}
```

```python run file=orders.py
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException


def staff_only(x_staff: Annotated[str, Header()] = ""):
    if x_staff != "yes":
        raise HTTPException(status_code=403, detail="Staff only")


router = APIRouter(
    prefix="/orders", tags=["orders"], dependencies=[Depends(staff_only)]
)


@router.get("/")
def list_orders():
    return [{"number": 7, "drink": "chai"}]
```

The main file only plugs things together:

```python run file=main.py with=drinks.py,orders.py
from fastapi import FastAPI

import drinks
import orders

app = FastAPI(title="Tea stall")
app.include_router(drinks.router)
app.include_router(orders.router)

# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.get("/drinks/").json())
print(client.get("/drinks/2").json())
print(client.get("/orders/").status_code)
print(client.get("/orders/", headers={"X-Staff": "yes"}).json())
```

The check stands on the router, once. A path that somebody adds next month is protected from its first day.

::: note Import the file, not the router
`import drinks` and then `drinks.router`. If you wrote `from drinks import router` and `from orders import router`, the second name would replace the first.
:::

## A bigger house

When the files multiply, put them into a [package](@modules). This layout is a good start for almost every API:

```text
tea-stall/
    pyproject.toml
    tea/
        __init__.py        may be empty, makes the folder a package
        main.py            the app, only plugs things together
        settings.py        what differs from machine to machine
        database.py        engine and session
        models.py          tables and shapes
        dependencies.py    helpers that several routers need
        routers/
            __init__.py
            drinks.py
            orders.py
    tests/
        test_drinks.py
```

In `tea/main.py` you then write `from tea.routers import drinks, orders`. Tell the `fastapi` command once where the app is:

```toml
[tool.fastapi]
entrypoint = "tea.main:app"
```

From the folder `tea-stall`, `fastapi dev` now works without a file name.

Import in one direction only: `main` knows the routers, the routers know `dependencies`, and `dependencies` knows `database`. If a router imported `main`, you would get a [circle](@imports-inside).

## The same router, a second address

A prefix can also be added while plugging in. That is how versions of an API are often made:

```python run
from fastapi import APIRouter, FastAPI
from fastapi.testclient import TestClient

router = APIRouter(prefix="/drinks")


@router.get("/")
def list_drinks():
    return ["chai"]


app = FastAPI()
app.include_router(router, prefix="/v1")

# try it
client = TestClient(app)
print(client.get("/v1/drinks/").json(), client.get("/drinks/").status_code)
```

::: predict A client leaves out the last slash. What happens?
```python run
from fastapi import APIRouter, FastAPI
from fastapi.testclient import TestClient

router = APIRouter(prefix="/drinks")


@router.get("/")
def list_drinks():
    return ["chai"]


app = FastAPI()
app.include_router(router)
answer = TestClient(app, follow_redirects=False).get("/drinks")
print(answer.status_code, answer.headers["location"])
```
---
A `307`: "look over there", at the same address with the slash. Browsers follow it by themselves. It costs an extra trip, so choose one style, with or without the slash, and keep to it. `@router.get("")` gives you the path without one.
:::

::: trap The prefix has a rule
```python error=AssertionError
from fastapi import APIRouter

router = APIRouter(prefix="/drinks/")
```
A prefix starts with `/` and must not end with one. The paths inside bring their own.
:::

::: exercise Guests move out
Write a router for guests with the prefix `/guests` and two paths: all guests, and one guest by name (404 if unknown). Plug it in.
---
```python run file=guests.py
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/guests", tags=["guests"])
GUESTS = {"om": 9, "asha": 24}


@router.get("/")
def list_guests():
    return list(GUESTS)


@router.get("/{name}")
def read_guest(name: str):
    if name not in GUESTS:
        raise HTTPException(status_code=404, detail="No such guest")
    return {"name": name, "age": GUESTS[name]}
```

```python run file=main.py with=guests.py
from fastapi import FastAPI
from fastapi.testclient import TestClient

import guests

app = FastAPI()
app.include_router(guests.router)

# try it
client = TestClient(app)
for path in ["/guests/", "/guests/om", "/guests/ravi"]:
    print(path, client.get(path).json())
```
:::

::: quiz All paths under `/admin` must check a password. Where does the check belong?
- [ ] In the first line of every function
- [x] In `dependencies=` of the admin router
- [ ] In the docs page
---
A check that must be repeated will one day be forgotten. On the router it is written once and counts for all.
:::

::: recap
- `APIRouter(prefix=..., tags=..., dependencies=...)` collects paths and what they share.
- `app.include_router(drinks.router)` plugs it in.
- One file per subject, and a main file that only connects.
- `entrypoint` in `pyproject.toml` tells the `fastapi` command where the app is.
- Imports go one way: main, routers, dependencies, database.
:::
