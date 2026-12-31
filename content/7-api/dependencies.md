---
title: Dependencies
lead: Many functions need the same thing first. Write one helper that fetches it, and let FastAPI call the helper and hand over the result.
docs: "Dependencies | https://fastapi.tiangolo.com/tutorial/dependencies/; Sub-dependencies | https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/; Testing dependencies | https://fastapi.tiangolo.com/advanced/testing-dependencies/"
---
::: strip
```scene alt="Meera, tagged greet, says: First I need to know the guest. A sign beside her reads: needs guest."
ground(196); person(84,194,{who:'meera',look:'r',pose:'point',mood:'calm',say:'First I need\nto know the guest.',sx:110,tag:'greet'}); sign(236,196,'needs:\nguest',{h:58,fill:'y',mono:true,size:14})
```
A function says in its arguments **what it needs**. It does not say how to get it.

```scene alt="Py sends Om the helper running to fetch the guest book."
ground(204); person(64,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'get_guest, go!'}); const o=person(178,202,{who:'om',look:'r',run:true,pose:'give',mood:'happy'}); cabinet(238,120,['guests'],{w:70,rh:32}); text(178,222,'the helper',{size:14})
```
FastAPI sees the need and calls the **helper** first.

```scene alt="Om puts the name Kabir into Meera's hand. She starts to work."
ground(196); const o=person(78,194,{who:'om',look:'r',pose:'give',mood:'happy'}); held(o,'"Kabir"',{fill:'g',dx:34,dy:-6}); person(236,194,{who:'meera',look:'l',pose:'give',mood:'happy',say:'Now I can start.',tag:'greet'})
```
What the helper returns lands in the argument. Then the function runs.
:::

## One helper, many functions

```python run type file=main.py
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()


def get_guest(x_guest: Annotated[str, Header()]) -> str:
    if x_guest not in ("Asha", "Kabir"):
        raise HTTPException(status_code=403, detail="Not on the guest list")
    return x_guest


GuestDep = Annotated[str, Depends(get_guest)]


@app.get("/hello")
def hello(guest: GuestDep):
    return f"Hello, {guest}"


@app.get("/tab")
def read_tab(guest: GuestDep, limit: int = 10):
    return {"guest": guest, "limit": limit}


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.get("/hello", headers={"X-Guest": "Asha"}).json())
print(client.get("/tab", headers={"X-Guest": "Kabir"}).json())
print(client.get("/tab", headers={"X-Guest": "Ravi"}).status_code)
```

`Depends(get_guest)` means: call this function, and give me what it returns. The helper is an ordinary function, and it can ask for path, query, headers and body exactly like a path operation. If it raises, your function never starts.

The line `GuestDep = Annotated[...]` gives the need a name, so that each function says it in one word.

::: note Headers and underscores
A header is called `X-Guest`, but a Python name cannot hold a `-`. FastAPI translates `x_guest` for you.
:::

## Helpers that need helpers

A helper may have needs of its own. FastAPI works from the bottom up, and asks each helper **only once** per request, even if several functions need it.

```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_menu() -> dict[str, int]:
    print("reading the menu")
    return {"chai": 15, "lassi": 40}


MenuDep = Annotated[dict[str, int], Depends(get_menu)]


def get_price(drink: str, menu: MenuDep) -> int:
    print("looking up the price")
    return menu[drink]


PriceDep = Annotated[int, Depends(get_price)]


@app.get("/bill")
def bill(cups: int, price: PriceDep, menu: MenuDep):
    return {"total": cups * price, "choices": len(menu)}


# try it
print(TestClient(app).get("/bill?drink=lassi&cups=2").json())
```

"reading the menu" appears once, although `get_price` and `bill` both need it. `drink` comes from the query of the request, although only the helper asks for it.

```scene w=640 h=190 cap="Read it from left to right: get_menu runs first, then get_price, then your function. The menu is fetched once and handed to both." alt="Three boxes in a row: get_menu, get_price, bill. Arrows go from get_menu to get_price, from get_price to bill, and a long arrow from get_menu to bill."
box(20,86,130,46,'get_menu',{mono:true,fill:'y',size:16}); box(250,86,130,46,'get_price',{mono:true,fill:'y',size:16}); box(486,86,120,46,'bill',{mono:true,fill:'b',size:16}); arrow([154,109],[244,109]); arrow([384,109],[480,109]); arrow([90,82],[540,82],{bend:-.13,c:'b'}); text(198,132,'the menu',{size:14}); text(432,132,'the price',{size:14}); text(320,24,'the same menu',{size:14,c:'b'})
```

## Needed, but not used

Sometimes only the check matters, not the result. Then put the need into the decorator:

```python run
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()
OPEN = False


def must_be_open():
    if not OPEN:
        raise HTTPException(status_code=503, detail="We open at 7")


@app.post("/orders", dependencies=[Depends(must_be_open)])
def add_order():
    return "ordered"


# try it
answer = TestClient(app).post("/orders")
print(answer.status_code, answer.json())
```

## Swap the helper in a test

This is the quiet reason why dependencies are worth it. In a test you replace one helper, and nothing else changes: no real guest list, no database, no mail.

```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient


def get_weather() -> str:
    raise RuntimeError("this would ask a paid service")


app = FastAPI()


@app.get("/tip")
def tip(weather: Annotated[str, Depends(get_weather)]):
    return "ginger chai" if weather == "rain" else "lassi"


# try it
app.dependency_overrides[get_weather] = lambda: "rain"
print(TestClient(app).get("/tip").json())
app.dependency_overrides.clear()
```

::: predict How often is "counting" printed?
```python run
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def count():
    print("counting")
    return 1


CountDep = Annotated[int, Depends(count)]


@app.get("/")
def home(a: CountDep, b: CountDep):
    return a + b


client = TestClient(app)
client.get("/")
client.get("/")
```
---
Twice: once per request. Within one request `a` and `b` share the result. The next request starts fresh.
:::

::: trap Do not call the helper yourself
```python error=AttributeError
from fastapi import Depends


def get_guest() -> str:
    return "Asha"


guest = Depends(get_guest())
print(guest.upper())
```
Two mistakes in one line. `Depends` wants the function itself, without the brackets. And `Depends(...)` is only a note to FastAPI: in an ordinary line of code like this one, nobody reads it.
:::

::: exercise One page for all lists
Write a helper `get_page(start=0, limit=10)` that returns a `slice`, and use it for `/drinks` and `/guests`.
---
```python run file=main.py
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
DRINKS = ["chai", "coffee", "lassi", "milk"]
GUESTS = ["Asha", "Kabir", "Meera", "Om", "Zoya"]


def get_page(start: int = 0, limit: int = 10) -> slice:
    return slice(start, start + limit)


PageDep = Annotated[slice, Depends(get_page)]


@app.get("/drinks")
def list_drinks(page: PageDep):
    return DRINKS[page]


@app.get("/guests")
def list_guests(page: PageDep):
    return GUESTS[page]


# try it
client = TestClient(app)
print(client.get("/drinks?limit=2").json())
print(client.get("/guests?start=3").json())
```
:::

::: quiz A helper raises `HTTPException(403)`. What happens to the path operation?
- [x] It does not run, and the client gets the 403
- [ ] It runs, and the argument is `None`
- [ ] It runs, and FastAPI adds the 403 at the end
---
That is what makes a helper a good guard at the door.
:::

::: recap
- `Depends(helper)` lets FastAPI call the helper and hand over the result.
- `NameDep = Annotated[Type, Depends(helper)]` gives a need a short name.
- Helpers can need helpers, and each one runs once per request.
- `dependencies=[...]` in the decorator is for checks without a result.
- `app.dependency_overrides` swaps a helper in tests.
:::
