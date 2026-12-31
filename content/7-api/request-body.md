---
title: Data in the body
lead: To send something new, a client puts JSON into the body of the request. You describe its shape once, as a class, and get a checked Python object.
docs: "Request body | https://fastapi.tiangolo.com/tutorial/body/; Nested models | https://fastapi.tiangolo.com/tutorial/body-nested-models/; Pydantic models | https://pydantic.dev/docs/validation/latest/concepts/models/"
---
::: strip
```scene alt="Asha draws an empty form with the fields name, price and note. It is the class DrinkIn."
ground(204); person(62,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'This is the form.'}); paper(118,82,176,108,'class DrinkIn:\n  name: str\n  price: int\n  note: str|None',{size:14,hl:1})
```
First you draw the **form**: a class that names the fields and their types.

```scene alt="Zoya hands over a filled form with name lassi and price 40. Py checks it field by field."
ground(204); const z=person(44,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); cabinet(86,106,['"name": "lassi"','"price": 40'],{w:132,rh:28,size:12.5}); person(278,202,{who:'py',look:'l',mood:'think',say:'Name, yes.\nPrice, yes.'}); tick(234,120,7); tick(234,148,7)
```
A client sends JSON. FastAPI lays it on the form and checks each field.

```scene alt="Your function receives a real object called drink with drink.name and drink.price."
ground(204); person(60,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'One drink, checked.',sx:96}); arrow([106,136],[136,136]); box(144,92,160,84,'',{fill:'b'}); text(224,116,'def add(drink):',{mono:true,size:13.5,free:true}); text(224,140,'drink.name',{mono:true,size:13.5,free:true}); text(224,162,'drink.price',{mono:true,size:13.5,free:true})
```
Your function receives an object, not raw text. If a field is wrong, it is never called.
:::

## A class is the form

The class comes from **Pydantic**, the library that FastAPI uses to check data. It looks like a [dataclass](@dataclasses), but it does what a dataclass does not: it checks the types while the program runs.

```python run type file=main.py
from fastapi import FastAPI
from pydantic import BaseModel


class DrinkIn(BaseModel):
    name: str
    price: int
    note: str | None = None


app = FastAPI()
MENU = []


@app.post("/drinks")
def add_drink(drink: DrinkIn):
    MENU.append(drink)
    return {"added": drink.name, "total": len(MENU)}


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.post("/drinks", json={"name": "lassi", "price": 40}).json())

answer = client.post("/drinks", json={"name": "lassi"})
print(answer.status_code, answer.json()["detail"][0])
```

An argument whose type is a Pydantic model comes from the body. That is the third place, after the path and the query.

`POST` means "take this new thing". A `GET` should not carry a body.

## Missing, empty, or neither

These four fields look alike and mean four different things. This table is worth a pencil.

| Field | May be left out? | May be `null`? |
| --- | --- | --- |
| `a: str` | no | no |
| `b: str = "x"` | yes, then `"x"` | no |
| `c: str \| None` | **no** | yes |
| `d: str \| None = None` | yes, then `None` | yes |

`str | None` says which values are allowed. Only the `=` says that a field may be missing.

```python run
from pydantic import BaseModel, ValidationError


class Form(BaseModel):
    a: str
    b: str = "x"
    c: str | None
    d: str | None = None


print(Form(a="hi", c=None))
try:
    Form(a="hi", b=None)
except ValidationError as e:
    for problem in e.errors():
        print(problem["loc"], problem["msg"])
```

A Pydantic model works without FastAPI too, as you see here.

## Forms inside forms

A field may itself be a model, or a list of models. FastAPI checks all the way down.

```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel


class Line(BaseModel):
    drink: str
    cups: int = 1


class OrderIn(BaseModel):
    table: int
    lines: list[Line]


app = FastAPI()


@app.post("/orders")
def add_order(order: OrderIn):
    return {"table": order.table, "cups": sum(x.cups for x in order.lines)}


# try it
client = TestClient(app)
good = {"table": 4, "lines": [{"drink": "chai", "cups": 2}, {"drink": "lassi"}]}
print(client.post("/orders", json=good).json())

bad = {"table": 4, "lines": [{"drink": "chai", "cups": "two"}]}
print(client.post("/orders", json=bad).json()["detail"][0]["loc"])
```

Read that last line from left to right: in the body, in `lines`, in the first entry (number 0), in `cups`. The client knows exactly where to look.

::: predict The price arrives as a text. What does the function get?
```python run
from pydantic import BaseModel


class DrinkIn(BaseModel):
    name: str
    price: int


drink = DrinkIn.model_validate({"name": "chai", "price": "15"})
print(repr(drink.price))
```
---
The number 15. Where it is safe, Pydantic converts: the text `"15"` is without doubt a whole number. `"15.5"` or `"cheap"` would be refused.
:::

::: trap A plain dict lets everything through
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.post("/drinks")
def add_drink(drink: dict):
    return drink["price"] * 2


client = TestClient(app)
print(client.post("/drinks", json={"price": "15"}).json())
```
With `dict` there is no form, so nobody checks. `"15" * 2` is `"1515"`, and the guest gets a bill of 1515. Describe the shape, and this cannot happen.
:::

::: exercise An order with a name
Make a model `OrderIn` with `guest` (needed), `drink` (needed), `cups` (1 if missing) and `wish` (may be missing). Return a sentence for the kitchen.
---
```python run file=main.py
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel


class OrderIn(BaseModel):
    guest: str
    drink: str
    cups: int = 1
    wish: str | None = None


app = FastAPI()


@app.post("/orders")
def add_order(order: OrderIn):
    text = f"{order.cups} x {order.drink} for {order.guest}"
    return text + (f", {order.wish}" if order.wish else "")


# try it
client = TestClient(app)
print(client.post("/orders", json={"guest": "Om", "drink": "lassi"}).json())
print(client.post("/orders", json={"guest": "Tara", "drink": "chai",
                                   "cups": 2, "wish": "no sugar"}).json())
```
:::

::: quiz A field is written `phone: str | None`. A client leaves it out. What happens?
- [ ] It becomes `None`
- [x] A 422, because the field has no default
- [ ] It becomes an empty text
---
`| None` allows the **value** `null`. It does not allow the field to be missing. For that, add `= None`.
:::

::: recap
- A class from `BaseModel` describes the JSON you expect.
- An argument with such a type is read from the body, checked and handed to you as an object.
- `= value` makes a field optional. `| None` only allows `null`.
- Models can hold models and lists of models.
- Never take a bare `dict` from a stranger.
:::
