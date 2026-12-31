---
title: Query parameters
lead: "The part of an address after the question mark holds wishes: how many, which kind, in which order. Arguments that are not in the path come from there."
docs: "Query parameters | https://fastapi.tiangolo.com/tutorial/query-params/; String validations | https://fastapi.tiangolo.com/tutorial/query-params-str-validations/; Query parameter models | https://fastapi.tiangolo.com/tutorial/query-param-models/"
---
::: strip
```scene alt="Zoya says: Chai. Two cups, no sugar. The path /chai stands on one card, the wishes cups=2 and sugar=no on two more."
ground(204); person(64,202,{who:'zoya',look:'r',pose:'point',mood:'happy',say:'Chai. Two cups, no sugar.',sx:110}); box(120,104,78,30,'/chai',{mono:true,fill:'y',size:16}); text(206,124,'?',{size:20}); box(218,86,88,28,'cups=2',{mono:true,size:13.5}); box(218,120,88,28,'sugar=no',{mono:true,size:13.5}); text(212,176,'/chai?cups=2&sugar=no',{mono:true,size:13,c:'b'})
```
The path says **what**. After the `?` come the wishes, as `name=value`, with `&` between them.

```scene alt="Om orders only chai. Py fills in cups 1 and sugar yes from a list of usual values."
ground(204); person(50,202,{who:'om',look:'r',pose:'point',mood:'happy',say:'Chai!'}); person(150,202,{who:'py',look:'r',pose:'point',mood:'think',say:'The usual, then.'}); cabinet(200,104,[['cups = 1','y'],['sugar = yes','y']],{w:106,rh:30,size:13}); text(253,94,'defaults',{size:14,c:'soft'})
```
No wish? Then the **default** of your argument counts.

```scene alt="Kabir asks for limit=9999. Tara stops him with a sign: at most 100."
ground(204); const k=person(58,202,{who:'kabir',look:'r',pose:'give',mood:'calm'}); held(k,'limit=9999',{fill:'w',w:88,size:12.5,dx:28,dy:-4}); person(206,202,{who:'tara',look:'l',pose:'stop'}); sign(276,204,'at most\n100',{fill:'r',h:58,size:14.5})
```
A wish needs a limit. Otherwise one guest can order the whole kitchen.
:::

## Defaults make them optional

FastAPI looks at the arguments of your function. Names that stand in the path come from the path. All other plain values come from the query.

```python run type file=main.py
from fastapi import FastAPI

app = FastAPI()
DRINKS = ["chai", "coffee", "lassi", "lime soda", "milk", "water"]


@app.get("/drinks")
def list_drinks(start: int = 0, limit: int = 3):
    return DRINKS[start : start + limit]


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.get("/drinks").json())
print(client.get("/drinks?start=4").json())
print(client.get("/drinks?start=1&limit=2").json())
print(client.get("/drinks?limit=many").status_code)
```

An argument **with** a default may be left out. An argument **without** one must be there, or the client gets a 422. For "may be missing, and then I want to know it", use `None`:

```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
PRICES = {"chai": 15, "coffee": 25, "lassi": 40}


@app.get("/drinks")
def list_drinks(max_price: int | None = None, hot: bool = False):
    found = [d for d, p in PRICES.items() if max_price is None or p <= max_price]
    return {"found": found, "hot": hot}


# try it
client = TestClient(app)
print(client.get("/drinks").json())
print(client.get("/drinks?max_price=25&hot=yes").json())
```

A `bool` understands `true`, `1`, `yes` and `on`, and their opposites.

## Rules for a wish

`Query` inside `Annotated` adds rules, exactly like `Path` in [the last lesson](@path-parameters). The default stays where defaults always stand, after the `=`.

```python run
from typing import Annotated

from fastapi import FastAPI, Query
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/search")
def search(
    q: Annotated[str, Query(min_length=2, max_length=30)],
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    tag: Annotated[list[str], Query()] = [],
):
    return {"q": q, "limit": limit, "tag": tag}


# try it
client = TestClient(app)
print(client.get("/search?q=chai&tag=hot&tag=sweet").json())
for wrong in ["/search", "/search?q=c", "/search?q=chai&limit=9999"]:
    problem = client.get(wrong).json()["detail"][0]
    print(problem["loc"], problem["msg"])
```

A name may appear several times in a query. For that you need a list **and** the `Query()` marker. Without the marker, FastAPI would look for a list in the [body](@request-body).

::: note An empty list as default?
In [the default trap](@default-trap) you learned to avoid `= []`. Here it does no harm: FastAPI gives each request its own copy of the default.
:::

## The same wishes in many places

Every list in your API needs `start` and `limit`. Put wishes that belong together into a Pydantic model, a class whose fields have types. More about such models comes in the next lesson.

```python run
from typing import Annotated

from fastapi import FastAPI, Query
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field


class Page(BaseModel):
    start: int = Field(0, ge=0)
    limit: int = Field(20, ge=1, le=100)


PageDep = Annotated[Page, Query()]
app = FastAPI()


@app.get("/drinks")
def list_drinks(page: PageDep):
    return {"table": "drinks", "page": page}


@app.get("/orders")
def list_orders(page: PageDep, open_only: bool = True):
    return {"table": "orders", "page": page, "open_only": open_only}


# try it
client = TestClient(app)
print(client.get("/drinks?limit=5").json())
print(client.get("/orders?start=40&open_only=no").json())
```

::: predict Which of these gets a 422?
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/tea")
def tea(sugar: int, milk: int = 0):
    return sugar + milk


client = TestClient(app)
for query in ["?sugar=1", "?milk=1", "?sugar=1&honey=3"]:
    print(query, client.get("/tea" + query).status_code)
```
---
Only `?milk=1`: `sugar` has no default, so it must be there. The unknown wish `honey` is ignored, which is what most of the web does.
:::

::: trap A misspelled wish is ignored, not refused
A client sends `?limt=5` and gets 20 drinks. No error, only a surprise. If that matters, use a model with `model_config = {"extra": "forbid"}`, and unknown names get a 422.
:::

::: exercise Sort the menu
Give `GET /drinks` a wish `sort` that may only be `name` or `price`, with `name` as default. Hint: `Literal["name", "price"]` from `typing` allows only those texts.
---
```python run file=main.py
from typing import Literal

from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
DRINKS = [{"name": "lassi", "price": 25}, {"name": "chai", "price": 15},
          {"name": "coffee", "price": 40}]


@app.get("/drinks")
def list_drinks(sort: Literal["name", "price"] = "name"):
    return [d["name"] for d in sorted(DRINKS, key=lambda d: d[sort])]


# try it
client = TestClient(app)
print(client.get("/drinks").json())
print(client.get("/drinks?sort=price").json())
print(client.get("/drinks?sort=colour").status_code)
```
:::

::: quiz In `def read(table: int, q: str = "")` with the path `/tables/{table}`, where does `q` come from?
- [ ] From the path
- [x] From the query, because it is not in the path
- [ ] From a header
---
FastAPI decides by the name. `table` stands in the path, `q` does not.
:::

::: recap
- Plain arguments that are not in the path come from `?name=value`.
- A default makes a wish optional, `None` lets you see that it was missing.
- `Annotated[int, Query(le=100)] = 20` sets limits. Always limit how much one request may ask for.
- Lists need the `Query()` marker.
- A Pydantic model with `Query()` groups wishes that travel together.
:::
