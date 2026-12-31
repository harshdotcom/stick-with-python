---
title: Path parameters
lead: One sign can stand for many paths. A part in curly brackets becomes an argument of your function, already checked and in the right type.
docs: "Path parameters | https://fastapi.tiangolo.com/tutorial/path-params/; Numeric validations | https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/"
---
::: strip
```scene alt="Zoya's slip says /drinks/3. The sign below says /drinks/ and then a yellow gap called number. The 3 falls into the gap."
ground(204); person(52,202,{who:'zoya',look:'r',pose:'point',mood:'happy'}); box(112,82,84,30,'/drinks/',{fill:'w',mono:true,size:15}); box(196,82,30,30,'3',{fill:'y',mono:true,size:16}); arrow([211,115],[222,137]); box(112,140,84,30,'/drinks/',{fill:'w',mono:true,size:15}); box(196,140,88,30,'{number}',{fill:'y',mono:true,size:15}); text(172,72,'the slip',{size:14,c:'soft'}); text(172,188,'the sign',{size:14,c:'soft'})
```
`{number}` in the path is a gap. Whatever stands there goes into the argument `number`.

```scene alt="Py turns the text 3 into the number 3 before the function sees it."
ground(204); box(20,118,38,32,'"3"',{mono:true,fill:'w',size:15}); arrow([64,134],[92,134]); person(130,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'int, you said.'}); held([184,136],'3',{fill:'g',size:17,w:34,h:32}); arrow([206,136],[230,136]); box(236,112,76,48,'read_\ndrink(3)',{fill:'b',mono:true,size:12.5})
```
Everything in an address is text. Your type hint `int` makes FastAPI turn it into a number.

```scene alt="A slip says /drinks/tea. Dev stops it at the door and shows a sign 422."
ground(204); const z=person(54,202,{who:'om',look:'r',pose:'give',mood:'oh'}); held(z,'/drinks/tea',{fill:'w',w:92,size:12.5,dx:34,dy:-4}); person(218,202,{who:'dev',look:'l',pose:'stop',mood:'calm',say:'Not a number.'}); box(248,120,58,30,'422',{fill:'r',mono:true,size:17})
```
If the text does not fit the type, your function is never called. The client gets a `422`.
:::

## A gap in the path

```python run type file=main.py
from fastapi import FastAPI

app = FastAPI()
DRINKS = {1: "chai", 2: "coffee", 3: "lassi"}


@app.get("/drinks/{number}")
def read_drink(number: int):
    return {"number": number, "name": DRINKS.get(number)}


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.get("/drinks/3").json())

answer = client.get("/drinks/tea")
print(answer.status_code)
print(answer.json())
```

The name in the brackets and the name of the argument must be the same. The [type hint](@type-hints), which Python itself ignores, does three jobs here: it converts, it checks, and it fills in the docs page.

Look at the second answer. You wrote no code for it. It says where the problem is (`loc`: in the path, at `number`), what is wrong (`msg`), and what came in (`input`).

## Set limits

A drink number below 1 makes no sense. Say so with `Path`, inside `Annotated`: the type first, the extra rules after it.

```python run
from typing import Annotated

from fastapi import FastAPI, Path
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/drinks/{number}")
def read_drink(number: Annotated[int, Path(ge=1, le=500)]):
    return {"number": number}


# try it
client = TestClient(app)
print(client.get("/drinks/500").json())
print(client.get("/drinks/0").json()["detail"][0]["msg"])
```

`ge` means "greater than or equal", `le` "less than or equal". There are `gt` and `lt` too.

## Only certain words

For a choice from a fixed list, use an [enum](@enums). FastAPI accepts only its values, and the docs page shows them as a menu.

```python run
from enum import StrEnum

from fastapi import FastAPI
from fastapi.testclient import TestClient


class Size(StrEnum):
    small = "small"
    large = "large"


app = FastAPI()


@app.get("/price/{size}")
def read_price(size: Size):
    return {"size": size, "price": 15 if size is Size.small else 25}


# try it
client = TestClient(app)
print(client.get("/price/large").json())
print(client.get("/price/huge").json()["detail"][0]["msg"])
```

::: predict Two signs fit the same address. Which function answers?
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/drinks/{name}")
def read_drink(name: str):
    return f"the drink called {name}"


@app.get("/drinks/today")
def read_today():
    return "ginger chai"


client = TestClient(app)
print(client.get("/drinks/today").json())
```
---
The first one. FastAPI goes through the signs in the order in which you wrote them and takes the first that fits. `{name}` fits any single word, also `today`, so nobody ever reaches the second door.
:::

::: trap Put the exact path first
```scene cap="The wide gate stands in front, so everybody goes through it. Put the narrow door first." alt="Two doors. The first, wide one says {name} and lets everyone in. The second, narrow one says today, and below it stands: never opened."
ground(204); door(140,204,{w:84,h:100,label:'{name}',mono:true,fill:'y'}); door(262,204,{w:44,h:88,label:'today',mono:true}); person(56,202,{who:'zoya',look:'r',walk:true,mood:'happy'}); text(262,222,'never opened',{size:13,c:'soft'})
```
Write `/drinks/today` **above** `/drinks/{name}`. If the wide door is `/drinks/{number}` with `number: int`, a request for `today` even gets a 422, which is harder to understand.
:::

::: exercise A table and a drink
Write `GET /tables/{table}/drinks/{number}`. Tables go from 1 to 12. Return both values.
---
```python run file=main.py
from typing import Annotated

from fastapi import FastAPI, Path
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/tables/{table}/drinks/{number}")
def read_table_drink(table: Annotated[int, Path(ge=1, le=12)], number: int):
    return {"table": table, "number": number}


# try it
client = TestClient(app)
print(client.get("/tables/4/drinks/2").json())
print(client.get("/tables/13/drinks/2").status_code)
```
:::

::: quiz Your function says `number: int`. A client asks for `/drinks/2.5`. What happens?
- [ ] The function gets 2
- [ ] The function gets the text "2.5"
- [x] The client gets a 422, and the function does not run
---
FastAPI does not guess. A text that is not a whole number does not fit `int`.
:::

::: recap
- `{name}` in the path fills the argument with the same name.
- The type hint converts the text and refuses what does not fit, with a 422.
- `Annotated[int, Path(ge=1)]` adds limits.
- An enum allows only its own values.
- The first path that fits wins, so exact paths go first.
:::
