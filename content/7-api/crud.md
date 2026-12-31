---
title: Create, read, update, delete
lead: Four actions cover most of what an API does with a table. Each needs its own view of the data, because creating, showing and changing are not the same.
docs: "SQL databases, several models | https://fastapi.tiangolo.com/tutorial/sql-databases/; Partial updates | https://fastapi.tiangolo.com/tutorial/body-updates/"
---
::: strip
```scene alt="Four cards that say chai, in a row: a green one under Create, one with a magnifier under Read, one with a blue line under Update, and a red one over a bin under Delete. Meera and Dev stand below."
ground(204); [['Create',42],['Read',120],['Update',198],['Delete',276]].forEach(([t,x],i)=>{ text(x,64,t,{size:15}); box(x-24,86,48,40,'chai',{fill:i==0?'g':i==3?'r':'w',size:14}) }); glass(130,112,12); path('M184 118H212',{c:'b',sw:3}); bin(276,190); arrow([276,130],[276,148]); person(84,202,{who:'meera',look:'l',k:.62,pose:'up',mood:'happy'}); person(170,202,{who:'dev',look:'r',k:.62,pose:'up',mood:'happy'})
```
Create, read, update, delete. People say **CRUD** for the four together.

```scene alt="Three sheets for the same drink: the one a client sends, the one in the table, the one a client sees."
ground(204); [['DrinkCreate','name\nprice\ncost',10,'y'],['Drink','id\nname\nprice\ncost',114,'b'],['DrinkPublic','id\nname\nprice',218,'g']].forEach(([t,f,x,c])=>{ box(x,66,92,26,t,{fill:c,mono:true,size:12}); paper(x,92,92,90,f,{size:13}) }); text(160,40,'one drink, three views',{size:15}); arrow([80,196],[132,196]); arrow([188,196],[240,196])
```
The client sends no `id`, because the table gives it. The client never sees `cost`.

```scene alt="Zoya sends a small note, only price 18. Meera changes that one line of the card and leaves the rest."
ground(204); const z=person(46,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); held(z,'price: 18',{fill:'w',w:78,dx:28,dy:-4,size:13}); cabinet(180,90,['name: chai',['price: 18','y'],'cost: 4'],{w:104,rh:28,size:13.5}); arrow([156,134],[176,134]); text(232,196,'the rest stays',{size:14})
```
A change names only what changes. Everything else must stay as it was.
:::

## Views of one thing

Write the shared fields once, and build the views on top. Only one of them is a table.

```python run type file=models.py
from sqlmodel import Field, SQLModel


class DrinkBase(SQLModel):
    name: str = Field(min_length=2, max_length=40, index=True)
    price: int = Field(gt=0)


class Drink(DrinkBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cost: int


class DrinkCreate(DrinkBase):
    cost: int = Field(ge=0)


class DrinkPublic(DrinkBase):
    id: int


class DrinkUpdate(SQLModel):
    name: str | None = Field(default=None, min_length=2, max_length=40)
    price: int | None = Field(default=None, gt=0)
    cost: int | None = Field(default=None, ge=0)
```

In `DrinkUpdate` every field may be missing.

::: trap A table class does not check
```python run
from sqlmodel import Field, SQLModel


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    price: int = Field(gt=0)


print(Drink(price=-5))
```
A class with `table=True` accepts everything when you create an object, because rows are often filled step by step. So never take a table class from a client. Take `DrinkCreate`, which checks.
:::

## All of it

```python run file=main.py with=models.py
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query
from sqlmodel import Session, SQLModel, StaticPool, create_engine, select

from models import Drink, DrinkCreate, DrinkPublic, DrinkUpdate

engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


def get_drink(number: int, session: SessionDep) -> Drink:
    drink = session.get(Drink, number)
    if drink is None:
        raise HTTPException(status_code=404, detail="No such drink")
    return drink


DrinkDep = Annotated[Drink, Depends(get_drink)]
app = FastAPI()


@app.post("/drinks", response_model=DrinkPublic, status_code=201)
def create_drink(data: DrinkCreate, session: SessionDep):
    drink = Drink.model_validate(data)
    session.add(drink)
    session.commit()
    session.refresh(drink)
    return drink


@app.get("/drinks", response_model=list[DrinkPublic])
def list_drinks(
    session: SessionDep,
    start: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    question = select(Drink).order_by(Drink.id).offset(start).limit(limit)
    return session.exec(question).all()


@app.get("/drinks/{number}", response_model=DrinkPublic)
def read_drink(drink: DrinkDep):
    return drink


@app.patch("/drinks/{number}", response_model=DrinkPublic)
def update_drink(data: DrinkUpdate, drink: DrinkDep, session: SessionDep):
    drink.sqlmodel_update(data.model_dump(exclude_unset=True))
    session.add(drink)
    session.commit()
    session.refresh(drink)
    return drink


@app.delete("/drinks/{number}", status_code=204)
def delete_drink(drink: DrinkDep, session: SessionDep):
    session.delete(drink)
    session.commit()


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.post("/drinks", json={"name": "chai", "price": 15, "cost": 4}).json())
client.post("/drinks", json={"name": "lassi", "price": 40, "cost": 18})
print(client.patch("/drinks/1", json={"price": 18}).json())
print(client.get("/drinks?start=1&limit=1").json())
print(client.delete("/drinks/2").status_code)
print(client.get("/drinks/2").status_code)
```

Look at `get_drink`. Three paths need "this drink, or a 404", so it is a [dependency](@dependencies), written once. Because a dependency runs only once per request, `get_drink` and your function work with the **same** session.

`order_by` belongs to paging. Without an order, a database may give the rows in any order it likes, and page 2 could repeat a drink from page 1.

::: predict The heart of a change is exclude_unset. What do the two lines print?
```python run
from pydantic import BaseModel


class DrinkUpdate(BaseModel):
    name: str | None = None
    price: int | None = None


data = DrinkUpdate.model_validate({"price": 18})
print(data.model_dump())
print(data.model_dump(exclude_unset=True))
```
---
The first dict also holds `'name': None`. Writing that into the row would wipe out the name. With `exclude_unset=True` only the fields that the client really **sent** remain.
:::

::: deep And if a client sends `"name": null`?
Then the name **was** sent, `exclude_unset` keeps it, and the database refuses to store a drink without a name: the client gets a 500. If your clients may do that, drop the empty values as well with `model_dump(exclude_unset=True, exclude_none=True)`.
:::

::: note PATCH or PUT?
`PATCH` changes some fields. `PUT` replaces the whole thing, so every field must be sent. Most APIs need only `PATCH`.
:::

::: exercise How many?
Pages are easier to draw if the client knows the total. Write a question that counts all drinks. Hint: `from sqlmodel import func`, then `select(func.count()).select_from(Drink)`, and `.one()` for the single answer.
---
```python run with=models.py
from sqlmodel import (
    Session, SQLModel, StaticPool, create_engine, func, select,
)

from models import Drink

engine = create_engine("sqlite://", poolclass=StaticPool)
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    for name, price in [("chai", 15), ("lassi", 40), ("milk", 20)]:
        session.add(Drink(name=name, price=price, cost=5))
    session.commit()
    total = session.exec(select(func.count()).select_from(Drink)).one()
    first = session.exec(select(Drink.name).order_by(Drink.id).limit(2)).all()
    print({"total": total, "items": first})
```
:::

::: quiz Why does the client not send the `id` of a new drink?
- [x] The database gives it, so that no two rows share one
- [ ] It is a secret
- [ ] Pydantic cannot check numbers
---
If clients chose the numbers, two of them would sooner or later choose the same one.
:::

::: recap
- One table class, and separate classes for creating, showing and changing.
- Table classes do not check their data, the others do.
- `model_dump(exclude_unset=True)` keeps only what the client sent.
- Fetch "this row or a 404" in one dependency.
- Always page a list, with an order and an upper limit.
:::
