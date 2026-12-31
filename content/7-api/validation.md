---
title: Check what comes in
lead: The right type is not enough. A price of minus five is a number too. Write the rules of your shop next to the fields, once.
docs: "Fields | https://fastapi.tiangolo.com/tutorial/body-fields/; Pydantic fields | https://pydantic.dev/docs/validation/latest/concepts/fields/; Pydantic validators | https://pydantic.dev/docs/validation/latest/concepts/validators/"
---
::: strip
```scene alt="Dev stands at a gate with a measuring board. The allowed area from 1 to 500 is green. A box with 15 fits, and it goes through."
ground(204); person(52,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'15 fits.'}); box(130,60,26,120,'',{fill:'g',r:2}); line(156,60,166,60); line(156,180,166,180); text(172,65,'500',{anchor:'start',mono:true,size:14}); text(172,185,'1',{anchor:'start',mono:true,size:14}); arrow([222,122],[164,122]); box(226,106,64,32,'15',{mono:true,fill:'y',size:17}); text(143,48,'price',{mono:true,size:14})
```
The type says "a number". A **constraint** says which numbers: more than 0, at most 500.

```scene alt="Three boxes arrive at the gate: minus 5, chai with a digit, and an unknown field. Each gets a red cross."
ground(204); person(48,202,{who:'dev',look:'r',pose:'stop',say:'No, no and no.',sx:80}); [['price: -5',88],['name: "ch4i"',124],['colour: "red"',160]].forEach(([t,y])=>{box(116,y-14,128,28,t,{mono:true,size:13.5}); cross(270,y,8)})
```
A value outside the limits, a name with a digit, a field nobody asked for: all stopped at the door.

```scene alt="Dev hands Zoya a list with three points, one for each mistake."
ground(204); person(62,202,{who:'dev',look:'r',pose:'give'}); paper(106,96,104,84,'1 price\n2 name\n3 colour',{size:14}); person(262,202,{who:'zoya',look:'l',pose:'give',mood:'happy',say:'All at once!'})
```
The client gets **all** mistakes in one answer, and can mend them in one go.
:::

## Rules on a field

`Field` holds the rules. The type stays on the left, the rules go to the right of the `=`.

```python run type file=main.py
from fastapi import FastAPI
from pydantic import BaseModel, Field


class DrinkIn(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    price: int = Field(gt=0, le=500)
    cups_left: int = Field(default=10, ge=0)


app = FastAPI()


@app.post("/drinks")
def add_drink(drink: DrinkIn):
    return drink


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.post("/drinks", json={"name": "chai", "price": 15}).json())

answer = client.post("/drinks", json={"name": "x", "price": -5})
for problem in answer.json()["detail"]:
    print(problem["loc"], problem["msg"])
```

A `Field` without a default leaves the field required. The rules also appear on the docs page, so whoever uses your API can read them there.

## Read a 422

Each problem in `detail` is a small dict with the same keys. Learn to read one and you can read all.

| Key | Tells you |
| --- | --- |
| `loc` | where: `["body", "price"]`, or `["query", "limit"]` |
| `msg` | what is wrong, for people |
| `type` | what is wrong, for programs: `greater_than`, `missing` |
| `input` | what came in |
| `ctx` | the limits that were broken, if there are any |

## A rule of your own

Some rules do not fit into `gt` or `max_length`. Write a function. It runs after the rules in `Field`. Raise `ValueError` if the value is wrong. What it returns becomes the value of the field, so it may also tidy up.

```python run
from pydantic import BaseModel, Field, ValidationError, field_validator


class DrinkIn(BaseModel):
    name: str = Field(min_length=2)
    price: int = Field(gt=0)

    @field_validator("name")
    @classmethod
    def tidy_name(cls, value: str) -> str:
        if any(c.isdigit() for c in value):
            raise ValueError("a name has no digits")
        tidy = value.strip().lower()
        if len(tidy) < 2:
            raise ValueError("a name needs two letters")
        return tidy


print(DrinkIn(name="  Ginger Chai ", price=18))
try:
    DrinkIn(name="ch4i", price=15)
except ValidationError as e:
    print(e.errors()[0]["msg"])
```

The length is checked again after `strip`: three spaces are long enough for `min_length`, but they are no name.

A rule that looks at **several** fields belongs to the whole model. With `mode="after"` it runs when every field is already checked:

```python run
from typing import Self

from pydantic import BaseModel, ValidationError, model_validator


class HappyHour(BaseModel):
    start: int
    end: int

    @model_validator(mode="after")
    def in_order(self) -> Self:
        if self.end <= self.start:
            raise ValueError("end must be after start")
        return self


print(HappyHour(start=16, end=18))
try:
    HappyHour(start=18, end=16)
except ValidationError as e:
    print(e.errors()[0]["msg"])
```

## Refuse what you did not ask for

Unknown fields are thrown away without a word. That hides spelling mistakes. With `extra="forbid"` the client hears about them.

```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict


class OrderIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    drink: str
    cups: int = 1


app = FastAPI()


@app.post("/orders")
def add_order(order: OrderIn):
    return order


# try it
client = TestClient(app)
answer = client.post("/orders", json={"drink": "chai", "cup": 3})
print(answer.status_code, answer.json()["detail"][0]["loc"])
```

Without it, this guest would have received one cup and a bad mood.

::: predict Which of the two fields does Pydantic complain about?
```python run
from pydantic import BaseModel, Field, ValidationError


class DrinkIn(BaseModel):
    price: int = Field(gt=0)
    cups_left: int = Field(default=-1, ge=0)


print(DrinkIn(price=15))
try:
    DrinkIn(price=0, cups_left=-1)
except ValidationError as e:
    print([p["loc"][0] for p in e.errors()])
```
---
In the first call, about none, although the default `-1` breaks its own rule. In the second call, about both. Defaults are **not checked**, because Pydantic trusts the author of the class. A value that comes from outside is always checked. Add `validate_default=True` to the `Field` if you want both.
:::

::: trap Checking the shape is not checking the truth
`price: 15` fits the form perfectly, even if the chai costs 25. A client can write whatever it likes. So take from the client only what it may decide (which drink, how many), and look up the rest yourself. The price comes from **your** menu.
:::

::: exercise A strict order
Write `OrderIn`: `drink` at least 2 letters, `cups` from 1 to 20, `phone` with exactly ten digits (`Field(pattern=r"^\d{10}$")`, a [regular expression](@regex)), and no unknown fields. Test it with one good and one bad order.
---
```python run
from pydantic import BaseModel, ConfigDict, Field, ValidationError


class OrderIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    drink: str = Field(min_length=2)
    cups: int = Field(default=1, ge=1, le=20)
    phone: str = Field(pattern=r"^\d{10}$")


print(OrderIn(drink="chai", phone="9000000001"))
try:
    OrderIn(drink="c", cups=50, phone="12", tip=5)
except ValidationError as e:
    for problem in e.errors():
        print(problem["loc"][0], "|", problem["type"])
```
:::

::: quiz Two fields of one request are wrong. How many answers does the client need to learn about both?
- [x] One, with two entries in `detail`
- [ ] Two, because checking stops at the first mistake
- [ ] One, but it says only "invalid data"
---
Pydantic checks all fields first and then reports everything it found.
:::

::: recap
- `Field(gt=0, max_length=40)` keeps the rules next to the field.
- A 422 lists every problem, with its place and its reason.
- `@field_validator` checks or tidies one field, `@model_validator` compares several.
- `extra="forbid"` turns unknown fields into an error.
- Rules check the shape. Whether it is true, you must look up yourself.
:::
