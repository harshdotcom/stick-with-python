---
title: Control what goes out
lead: The return type of your function is a filter at the exit. Only the fields it names leave the building, whatever you hand over.
docs: "Response model and return type | https://fastapi.tiangolo.com/tutorial/response-model/; Response status code | https://fastapi.tiangolo.com/tutorial/response-status-code/"
---
::: strip
```scene alt="Asha hands over a drawer with name, price and cost. Cost is marked red: it is a secret."
ground(204); person(62,202,{who:'asha',look:'r',pose:'give',mood:'happy',say:'Here is the drink.'}); cabinet(112,98,['name: chai','price: 15',['cost: 4','r']],{w:112,rh:28,size:14}); text(236,162,'nobody\'s\nbusiness',{anchor:'start',size:14,c:'r'})
```
In your data there is more than the client may see. What the chai costs **you**, for example.

```scene alt="Tara holds a stencil called DrinkOut with two windows, name and price. Cost stays behind it."
ground(204); cabinet(20,98,['name','price',['cost','r']],{w:62,rh:28,size:14}); arrow([88,140],[116,140]); person(158,202,{who:'tara',look:'r',pose:'stop',mood:'calm',say:'DrinkOut, please.'}); box(212,84,92,92,'',{fill:'s'}); box(222,98,72,26,'name',{mono:true,size:14}); box(222,132,72,26,'price',{mono:true,size:14}); text(258,196,'the filter',{size:14})
```
You name a second model for the way out. It has holes only for the fields that may pass.

```scene alt="Zoya receives name and price. No cost."
ground(204); cabinet(44,112,[['name: chai','g'],['price: 15','g']],{w:112,rh:28,size:14}); arrow([162,140],[196,140]); person(250,202,{who:'zoya',look:'l',pose:'give',mood:'happy',say:'15? Fine.'})
```
The client gets the rest. The filter works at every request, also on the day you are tired.
:::

## The return type does the work

```python run type file=main.py
from fastapi import FastAPI
from pydantic import BaseModel


class DrinkOut(BaseModel):
    name: str
    price: int


class Drink(DrinkOut):
    cost: int


app = FastAPI()
CHAI = Drink(name="chai", price=15, cost=4)


@app.get("/drinks/chai")
def read_chai() -> DrinkOut:
    return CHAI


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(CHAI)
print(client.get("/drinks/chai").json())
```

`Drink` has everything that `DrinkOut` has, and one field more. The function promises a `DrinkOut`. FastAPI keeps that promise for you: it checks the value, throws away everything else, and describes the shape on the docs page.

Sometimes the function returns something of another type, for example a dict or a row from a database. A type checker would complain about a wrong return type. Then say the public shape in the decorator instead:

```python run hl=18-20
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel


class DrinkOut(BaseModel):
    name: str
    price: int


app = FastAPI()
ROWS = [
    {"name": "chai", "price": 15, "cost": 4},
    {"name": "lassi", "price": 40, "cost": 18},
]


@app.get("/drinks", response_model=list[DrinkOut])
def list_drinks():
    return ROWS


# try it
print(TestClient(app).get("/drinks").json())
```

::: idea One model in, one model out
Give the way in and the way out their own classes: `DrinkIn` for what a client may send, `DrinkOut` for what it may see. Then a secret field cannot slip out by accident.
:::

## The right number

Without a word from you, a success is `200`. Often another number says more:

- `201` after you created something.
- `204` after you did something and have nothing to tell. The body stays empty.

```python run
from fastapi import FastAPI, status
from fastapi.testclient import TestClient

app = FastAPI()
ORDERS = {}


@app.post("/orders/{number}", status_code=status.HTTP_201_CREATED)
def add_order(number: int, drink: str) -> dict[str, str]:
    ORDERS[number] = drink
    return {"drink": drink}


@app.delete("/orders/{number}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(number: int) -> None:
    ORDERS.pop(number, None)


# try it
client = TestClient(app)
answer = client.post("/orders/7?drink=chai")
print(answer.status_code, answer.json())
answer = client.delete("/orders/7")
print(answer.status_code, answer.content)
```

`status.HTTP_201_CREATED` is the number 201 with a readable name. Writing `201` is fine too.

::: predict The function breaks its promise. What does the client get?
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel


class DrinkOut(BaseModel):
    name: str
    price: int


app = FastAPI()


@app.get("/drink", response_model=DrinkOut)
def read_drink():
    return {"name": "chai", "cost": 4}


client = TestClient(app, raise_server_exceptions=False)
answer = client.get("/drink")
print(answer.status_code, answer.text)
```
---
A `500`. The field `price` is missing, and this time the mistake is **yours**, so the number starts with 5. The client sees no details. The log of the server shows them. Better a loud error than wrong data that looks right.
:::

::: trap Returning the whole row
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
USER = {"name": "Meera", "phone": "9000000001", "password_hash": "$argon2id$..."}


@app.get("/me")
def read_me():
    return USER


print(TestClient(app).get("/me").json())
```
No return type, no filter. It worked in the test, it looks fine in the browser, and the hash is now public. Most leaks of this kind begin with one missing type.
:::

::: exercise Order out
An order has `number`, `drink`, `phone` and `paid`. The board on the wall shows only number and drink. Write the models and `GET /board`.
---
```python run file=main.py
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel


class OrderOut(BaseModel):
    number: int
    drink: str


class Order(OrderOut):
    phone: str
    paid: bool


app = FastAPI()
ORDERS = [
    Order(number=7, drink="chai", phone="9000000001", paid=True),
    Order(number=8, drink="lassi", phone="9000000002", paid=False),
]


@app.get("/board")
def read_board() -> list[OrderOut]:
    return ORDERS


# try it
print(TestClient(app).get("/board").json())
```
:::

::: quiz You deleted an order. There is nothing to send back. Which code fits best?
- [ ] 404
- [x] 204
- [ ] 201
---
`204 No Content`: it worked, and the body is empty on purpose.
:::

::: recap
- The return type checks, filters and documents the answer.
- Use `response_model=` when the function returns another type than the public one.
- Keep separate models for the way in and the way out.
- `201` for created, `204` for done with nothing to say.
- An answer that breaks its own promise becomes a 500.
:::
