---
title: Docs that write themselves
lead: Your types, names and docstrings already say almost everything. FastAPI collects them into one description, and draws a page from it where people can try your API.
docs: "Metadata and docs URLs | https://fastapi.tiangolo.com/tutorial/metadata/; Example data | https://fastapi.tiangolo.com/tutorial/schema-extra-example/; Path operation configuration | https://fastapi.tiangolo.com/tutorial/path-operation-configuration/"
---
::: strip
```scene alt="Py walks along three doors with a notepad and writes down what is on each sign."
ground(204); person(60,202,{who:'py',look:'r',pose:'read',mood:'happy',walk:true,say:'GET, menu, a list ...'}); paper(80,126,30,36,2); [['GET',160],['POST',220],['PATCH',280]].forEach(([t,x])=>{door(x,204,{w:44,h:82,fill:'b'}); text(x,142,t,{mono:true,size:13,free:true})})
```
FastAPI reads your functions: paths, types, limits, docstrings.

```scene alt="The notes become one file called openapi.json, held up by Py."
ground(204); person(72,202,{who:'py',look:'r',pose:'give',mood:'happy'}); paper(116,78,176,108,'openapi.json\n{"paths":\n  {"/menu": ...}}',{size:14,hl:1})
```
It writes them into **one** file in a standard form called OpenAPI.

```scene alt="Kabir reads the docs page on a laptop and presses Try it out. A robot next to him reads the same file."
ground(204); table(110,204,100,{h:48}); laptop(160,156,'/docs',{w:72,h:46,fill:'g'}); person(62,202,{who:'kabir',look:'r',pose:'point',mood:'happy',say:'I can try it!',sx:80}); box(246,130,48,40,'',{fill:'s'}); dot(260,146,3); dot(280,146,3); line(262,158,278,158); line(270,130,270,118); dot(270,116,3); line(256,170,256,202); line(284,170,284,202); text(270,222,'other tools',{size:14})
```
People get a page to click on. Programs read the same file and build clients from it.
:::

## Look at what is there

Start any of your apps with `fastapi dev` and open two addresses:

- `/docs`, a page with a button "Try it out" for each path.
- `/openapi.json`, the description behind it, for programs.

The page is only as good as your names. Compare what a reader learns from these two:

```python run type file=main.py
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(
    title="Tea stall",
    summary="Menu and orders of a small tea stall.",
    version="1.2.0",
)


class Drink(BaseModel):
    name: str = Field(description="As on the board", examples=["ginger chai"])
    price: int = Field(description="In rupees", gt=0, examples=[18])


@app.get("/x")
def f(a: int = 0):
    return []


@app.get("/drinks", tags=["menu"])
def list_drinks(max_price: int = 500) -> list[Drink]:
    """Show the drinks of today.

    The list is sorted by name. Drinks that are sold out are **not** in it.
    """
    return []


# try it
info = app.openapi()
print(info["info"])
for path, methods in info["paths"].items():
    print(path, "|", methods["get"]["summary"], "|", methods["get"].get("description"))
```

The name of the function became the summary, "List Drinks". The [docstring](@functions) became the description, and may contain Markdown. The type became the shape of the answer.

## Sort the page

A `tag` puts paths into a group. A page with forty paths needs groups, and a sentence for each.

```python run
from fastapi import FastAPI

app = FastAPI(openapi_tags=[
    {"name": "menu", "description": "What we sell. Anyone may look."},
    {"name": "orders", "description": "What guests want. Needs a sign-in."},
])


@app.get("/drinks", tags=["menu"])
def list_drinks(): ...


@app.get("/orders", tags=["orders"], summary="Orders of today")
def list_orders(): ...


@app.get("/old-menu", tags=["menu"], deprecated=True)
def old_menu(): ...


@app.get("/ping", include_in_schema=False)
def ping(): ...


for path, methods in app.openapi()["paths"].items():
    print(path, methods["get"]["tags"], methods["get"].get("deprecated", False))
```

`deprecated=True` strikes the path through: it still works, but nobody should start to use it. `include_in_schema=False` leaves it out of the page.

## Say what can go wrong

FastAPI cannot see which exceptions you raise. Tell it, so that readers know what to expect:

```python run
from fastapi import FastAPI, HTTPException

app = FastAPI()


@app.get("/drinks/{number}", responses={404: {"description": "No such drink"}})
def read_drink(number: int) -> str:
    if number != 1:
        raise HTTPException(status_code=404, detail="No such drink")
    return "chai"


answers = app.openapi()["paths"]["/drinks/{number}"]["get"]["responses"]
for code, answer in answers.items():
    print(code, answer["description"])
```

::: predict You leave out the path `/ping` with `include_in_schema=False`. Can a stranger still call it?
---
Yes. The setting hides it from the page, not from the world. A secret address is not a lock. Real locks come with [passwords](@passwords) and [permissions](@permissions).
:::

::: trap The docs are public too
In production, everybody who can reach your API can read `/docs`. For a public API that is a gift. For an internal one, turn it off:

```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI(openapi_url=None)
client = TestClient(app)
print(client.get("/docs").status_code, client.get("/openapi.json").status_code)
```

Without `openapi.json` there is nothing to draw a page from, so both are gone.
:::

::: exercise Make it readable
Improve this so that a stranger understands the page: `@app.get("/o/{i}")`, `def g(i: int): return {"d": "chai", "c": 2}`.
---
```python run file=main.py
from typing import Annotated

from fastapi import FastAPI, Path
from pydantic import BaseModel, Field

app = FastAPI(title="Tea stall")


class Order(BaseModel):
    drink: str = Field(examples=["chai"])
    cups: int = Field(examples=[2])


@app.get("/orders/{number}", tags=["orders"])
def read_order(
    number: Annotated[int, Path(description="As printed on the bill", ge=1)],
) -> Order:
    """Show one order."""
    return Order(drink="chai", cups=2)


# try it
operation = app.openapi()["paths"]["/orders/{number}"]["get"]
print(operation["summary"], "|", operation["description"])
print(operation["parameters"][0]["description"])
```
:::

::: quiz Where does the docs page get its information from?
- [ ] From a file that you keep up to date by hand
- [x] From `/openapi.json`, which FastAPI builds out of your code
- [ ] From requests it has seen
---
So the paths and types on the page cannot be out of date. If you change a type, the page changes with it.
:::

::: recap
- `/docs` is for people, `/openapi.json` is for programs, and both come from your code.
- Good names, return types and docstrings are the documentation.
- `tags` make groups, `examples` show what is meant, `responses` names the errors.
- `include_in_schema=False` hides a path but does not protect it.
:::
