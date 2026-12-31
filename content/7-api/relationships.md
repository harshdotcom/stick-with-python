---
title: Tables that know each other
lead: An order belongs to a drink. The order keeps the number of the drink, and SQLModel turns that number back into an object when you need it.
docs: "Relationship attributes | https://sqlmodel.tiangolo.com/tutorial/relationship-attributes/; Relationships in FastAPI | https://sqlmodel.tiangolo.com/tutorial/fastapi/relationships/"
---
::: strip
```scene alt="Two tables. Orders 7 and 8 both have drink_id 1. Strings run from there to row 1, chai, in the drink table."
text(74,48,'order',{size:15}); text(256,48,'drink',{size:15}); cabinet(14,60,[['id drink_id','s'],'7  1','8  1','9  2'],{w:112,rh:29,size:13.5}); cabinet(206,60,[['id name','s'],['1  chai','y'],'2  lassi'],{w:98,rh:29,size:13.5}); string([92,104],[204,104],{sag:-6}); string([92,133],[204,108],{sag:4}); string([92,162],[204,133],{sag:8}); person(270,222,{who:'meera',k:.56,look:'l',pose:'point',mood:'happy'})
```
Each order keeps the **number** of its drink. That column is a **foreign key**.

```scene alt="Meera holds order 7 and says order.drink.name. The string leads her to chai."
ground(204); const m=person(62,202,{who:'meera',look:'r',pose:'pull',mood:'happy',say:'order.drink.name',smono:true,sx:84}); box(134,86,72,36,'order 7',{fill:'w',size:14}); const d=box(236,130,72,36,'chai',{fill:'y',size:15}); string(m.hr,[136,122],{sag:8}); string([206,106],[236,146],{sag:2})
```
In Python you do not handle numbers. You follow the string: `order.drink.name`.

```scene alt="Om runs again and again and is dizzy: 100 trips. Dev carries one box with the numbers 1, 2, 3, all at once: 2 trips."
ground(204); person(48,202,{who:'om',look:'r',run:true,mood:'dizzy',say:'Again!'}); [0,1,2].forEach(i=>arrow([84,134+i*17],[124,134+i*17],{c:'r'})); person(216,202,{who:'dev',look:'r',pose:'carry',mood:'happy'}); box(180,36,72,28,'1, 2, 3',{fill:'g',mono:true,size:13}); text(216,26,'all at once',{size:14}); text(104,222,'100 trips',{size:14,c:'r'}); text(216,222,'2 trips',{size:14,c:'g'})
```
But count how often you walk to the cabinet. One trip for all is better than one trip for each.
:::

## A number that points

`foreign_key="drink.id"` ties the column to the other table. `Relationship` is not a column. It is the string between the two objects, and `back_populates` names the other end of it.

```python run type file=models.py
from sqlmodel import Field, Relationship, SQLModel


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    price: int
    orders: list["Order"] = Relationship(back_populates="drink")


class Order(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cups: int
    drink_id: int = Field(foreign_key="drink.id", index=True)
    drink: Drink = Relationship(back_populates="orders")
```

`"Order"` stands in quotes, because the class does not exist yet at that line.

```python run with=models.py
from sqlmodel import Session, SQLModel, create_engine

from models import Drink, Order

engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    chai = Drink(name="chai", price=15)
    session.add_all([Order(cups=2, drink=chai), Order(cups=5, drink=chai)])
    session.commit()

with Session(engine) as session:
    order = session.get(Order, 1)
    print(order.drink_id, order.drink.name)
    print([o.cups for o in order.drink.orders])
```

You gave the order a drink **object**. SQLModel stored the drink first, took its new `id` and wrote it into `drink_id`.

## Show them together

A plain answer of a row holds only its columns, not the relationships. For an order with its drink inside, describe that shape:

```python run file=main.py with=models.py
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlmodel import Session, SQLModel, StaticPool, create_engine, select

from models import Drink, Order


class DrinkOut(SQLModel):
    name: str
    price: int


class OrderOut(SQLModel):
    id: int
    cups: int
    drink: DrinkOut


engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


app = FastAPI()


@app.get("/orders", response_model=list[OrderOut])
def list_orders(session: Annotated[Session, Depends(get_session)]):
    return session.exec(select(Order)).all()


# try it
from fastapi.testclient import TestClient

with Session(engine) as session:
    session.add(Order(cups=2, drink=Drink(name="chai", price=15)))
    session.commit()
print(TestClient(app).get("/orders").json())
```

`OrderOut` must stop somewhere. If the drink inside also showed its orders, and each order its drink, the answer would run in a circle.

::: trap One question becomes a hundred
```python run hl=20,21 with=models.py
from sqlalchemy import event
from sqlmodel import Session, SQLModel, create_engine, select

from models import Drink, Order

engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)
with Session(engine) as session:
    for name in ["chai", "lassi", "milk"]:
        session.add(Order(cups=1, drink=Drink(name=name, price=20)))
    session.commit()


@event.listens_for(engine, "before_cursor_execute")
def show(conn, cursor, statement, *rest):
    print("SQL:", " ".join(statement.split()))


with Session(engine) as session:
    for order in session.exec(select(Order)):
        print("  ", order.drink.name)
```
One question for the orders, and then one more for the drink of **each** order. With 100 orders that is 101 trips. It is called the **N+1 problem**. In a test with three rows nobody notices, and in real life the page can take seconds.
:::

The cure is one word more. `selectinload` tells the session to fetch all drinks it will need in a second trip:

```python run with=models.py
from sqlalchemy import event
from sqlalchemy.orm import selectinload
from sqlmodel import Session, SQLModel, create_engine, select

from models import Drink, Order

engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)
with Session(engine) as session:
    for name in ["chai", "lassi", "milk"]:
        session.add(Order(cups=1, drink=Drink(name=name, price=20)))
    session.commit()


@event.listens_for(engine, "before_cursor_execute")
def show(conn, cursor, statement, *rest):
    print("SQL:", " ".join(statement.split()))


with Session(engine) as session:
    question = select(Order).options(selectinload(Order.drink))
    for order in session.exec(question):
        print("  ", order.drink.name)
```

Two trips, whether there are three orders or a thousand (for very many, SQLAlchemy asks in blocks of 500). While you develop, `create_engine(..., echo=True)` prints every SQL statement. Look at it now and then.

::: predict The session is closed. Can you still follow the string?
```python run with=models.py
from sqlmodel import Session, SQLModel, create_engine

from models import Drink, Order

engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)
with Session(engine) as session:
    session.add(Order(cups=2, drink=Drink(name="chai", price=15)))
    session.commit()

with Session(engine) as session:
    order = session.get(Order, 1)

print(order.cups)
try:
    print(order.drink.name)
except Exception as e:
    print(type(e).__name__)
```
---
The columns are there, because they were loaded. The drink was never fetched, and without a session nobody can fetch it now: `DetachedInstanceError`. Follow the strings while the session is open, or load them ahead with `selectinload`.
:::

::: note SQLite looks away
SQLite checks foreign keys only if it is told to with `PRAGMA foreign_keys = ON`, for each connection. Without it, an order for a drink that does not exist is stored without a word. PostgreSQL always checks.
:::

::: exercise Cups per drink
Print each drink with the number of cups ordered, in **one** question. Hint: `select(Drink.name, func.sum(Order.cups)).join(Order).group_by(Drink.name)`.
---
```python run with=models.py
from sqlmodel import Session, SQLModel, create_engine, func, select

from models import Drink, Order

engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    chai = Drink(name="chai", price=15)
    lassi = Drink(name="lassi", price=40)
    for drink, cups in [(chai, 2), (lassi, 1), (chai, 5)]:
        session.add(Order(cups=cups, drink=drink))
    session.commit()

    question = (
        select(Drink.name, func.sum(Order.cups))
        .join(Order)
        .group_by(Drink.name)
        .order_by(Drink.name)
    )
    for name, cups in session.exec(question):
        print(name, cups)
```
Adding up is work for the database. It does not have to send you every row first.
:::

::: quiz 50 orders are listed, each with the name of its drink, without `selectinload`. All drinks are different. How many SQL questions?
- [ ] 1
- [ ] 50
- [x] 51
---
One for the orders and one for each of the 50 drinks: N+1. If several orders share a drink, the session remembers it and asks fewer times.
:::

::: recap
- A foreign key stores the number of a row in another table.
- `Relationship` lets you write `order.drink` and `drink.orders`.
- Say in the response model how deep the answer goes.
- Following strings in a loop costs one question each. `selectinload` fetches them together.
- Watch the SQL with `echo=True` while you develop.
:::
