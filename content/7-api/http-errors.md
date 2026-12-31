---
title: Say no properly
lead: "When something is missing or not allowed, stop at once and tell the client why: with the right number, a useful sentence, and no secrets."
docs: "Handling errors | https://fastapi.tiangolo.com/tutorial/handling-errors/"
---
::: strip
```scene alt="Om asks for drink 99. Ravi looks at an empty place on the shelf and raises his hand."
ground(204); person(48,202,{who:'om',look:'r',pose:'up',mood:'happy',say:'Number 99!'}); person(168,202,{who:'ravi',look:'r',pose:'point',mood:'worried'}); cells(218,96,['1','2',null],{cw:30,h:36}); text(278,152,'99?',{mono:true,size:15,c:'r'})
```
The slip is correct, but there is no drink 99.

```scene alt="Ravi throws a flag with HTTPException 404 up in the air. The rest of his to-do list is crossed out."
ground(204); const r=person(84,202,{who:'ravi',look:'r',pose:'up',mood:'oh'}); box(96,48,150,30,'HTTPException(404)',{mono:true,fill:'r',size:12.5}); paper(206,112,92,76,'cook\nserve\nwrite bill',{size:12.5}); line(212,132,282,132,{c:'r'}); line(212,151,282,151,{c:'r'}); line(212,169,292,169,{c:'r'})
```
You **raise** an `HTTPException`. The function ends there. The lines below never run.

```scene alt="Py catches it and hands Om a polite note: 404, no drink 99."
ground(204); person(84,202,{who:'py',look:'r',pose:'give',mood:'happy'}); box(116,104,108,50,'404\nno drink 99',{fill:'w',size:14}); person(270,202,{who:'om',look:'l',pose:'give',mood:'calm',say:'Oh. OK.'})
```
FastAPI catches it and turns it into an answer that a client can understand.
:::

## Raise, do not return

```python run type file=main.py
from fastapi import FastAPI, HTTPException

app = FastAPI()
DRINKS = {1: "chai", 2: "coffee"}


@app.get("/drinks/{number}")
def read_drink(number: int):
    if number not in DRINKS:
        raise HTTPException(status_code=404, detail=f"There is no drink {number}")
    return DRINKS[number]


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.get("/drinks/1").json())
answer = client.get("/drinks/99")
print(answer.status_code, answer.json())
```

`raise` works from any depth, also from a helper function three calls below. That is the strength of [exceptions](@raising): the code in between needs no `if`.

Which number? Ask who can mend it, and what exactly is wrong.

| Code | Say it when |
| --- | --- |
| `400` | the request makes no sense in some other way |
| `401` | I do not know who you are |
| `403` | I know who you are, and you may not |
| `404` | this thing does not exist |
| `409` | it clashes with what is there, such as a name that is taken |
| `422` | the data does not fit the form (FastAPI does this for you) |

## Your own exceptions

The function that brews chai should not know about HTTP. Let it raise an exception of your shop, and translate at **one** place.

```python run
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient


class SoldOut(Exception):
    def __init__(self, drink: str):
        self.drink = drink


def brew(drink: str) -> str:
    if drink == "lassi":
        raise SoldOut(drink)
    return f"one {drink}"


app = FastAPI()


@app.exception_handler(SoldOut)
def tell_sold_out(request: Request, exc: SoldOut):
    return JSONResponse(status_code=409, content={"detail": f"No {exc.drink} today"})


@app.post("/brew/{drink}")
def make(drink: str):
    return brew(drink)


# try it
client = TestClient(app)
print(client.post("/brew/chai").json())
answer = client.post("/brew/lassi")
print(answer.status_code, answer.json())
```

Now `brew` can be tested without any web, and each path that brews gets the right answer for free.

## When it really breaks

An error that nobody caught becomes a `500`. The client reads only "Internal Server Error". You read the whole traceback in the log.

```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/bill/{guests}")
def split_bill(guests: int):
    return 300 / guests


# try it
client = TestClient(app, raise_server_exceptions=False)
print(client.get("/bill/4").json())
answer = client.get("/bill/0")
print(answer.status_code, answer.text)
```

By default a `TestClient` lets such an error through into your test, because there you want to see it. `raise_server_exceptions=False` shows what a real client would see.

This is a mistake in the program, not of the guest: `guests` should have been `Annotated[int, Path(ge=1)]`. A 500 is always a task for you.

::: predict Does the last line of the function run?
```python run
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/open")
def is_open():
    try:
        raise HTTPException(status_code=503, detail="Closed for rain")
    finally:
        print("door shut")
    print("lights on")


print(TestClient(app).get("/open").json())
```
---
No. "door shut" is printed, because `finally` always runs. Then the exception leaves the function, and "lights on" is never reached. `HTTPException` behaves like every other exception.
:::

::: trap Too much information
```python run
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/orders")
def read_orders():
    try:
        open("/srv/tea/orders-secret.db")
    except OSError as e:
        raise HTTPException(status_code=500, detail=str(e))


print(TestClient(app).get("/orders").json())
```
Now every stranger knows a path on your server. File names, SQL and the text of unknown exceptions belong in the [log](@logging). The client gets a sentence that you wrote for it.
:::

::: exercise Taken
Write `POST /drinks/{name}` that adds a drink. If it is there already, answer 409. If the menu holds three drinks, answer 400 with a reason.
---
```python run file=main.py
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()
MENU = ["chai", "coffee"]


@app.post("/drinks/{name}", status_code=201)
def add_drink(name: str):
    if name in MENU:
        raise HTTPException(status_code=409, detail=f"{name} is on the menu")
    if len(MENU) >= 3:
        raise HTTPException(status_code=400, detail="The menu is full")
    MENU.append(name)
    return MENU


# try it
client = TestClient(app)
for name in ["chai", "lassi", "milk"]:
    answer = client.post(f"/drinks/{name}")
    print(answer.status_code, answer.json())
```
:::

::: quiz A guest is signed in as Om and tries to delete the whole menu. Only Asha may do that. Which code?
- [ ] 401
- [ ] 404
- [x] 403
---
You know who it is, so 401 is wrong. The menu exists, so 404 is wrong. Om may not do it: `403 Forbidden`.
:::

::: recap
- `raise HTTPException(status_code=..., detail=...)` ends the function and answers the client.
- 4xx for mistakes of the client, 5xx for yours.
- Let deeper code raise its own exceptions, and translate them in one `@app.exception_handler`.
- An uncaught error becomes a plain 500, and the details go to the log.
- Never send the text of an unknown exception to a stranger.
:::
