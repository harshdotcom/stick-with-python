---
title: Keep it in a database
lead: "A list in the program is empty again after every restart. A database keeps the data, and SQLModel lets one class be both: a table in the database and a checked Python object."
docs: "SQL databases | https://fastapi.tiangolo.com/tutorial/sql-databases/; SQLModel | https://sqlmodel.tiangolo.com/"
---
::: strip
```scene alt="Py wakes up after a restart and holds an empty list. Zoya asks where her order is."
ground(204); person(84,202,{who:'py',look:'r',pose:'shrug',mood:'oh',say:'Restarted.\nWhat order?'}); box(134,130,58,30,'[ ]',{mono:true,size:17,dash:true}); person(262,202,{who:'zoya',look:'l',mood:'sad'})
```
What lives in the memory of a program dies with the program.

```scene alt="Meera puts a card into the drawer of a cabinet called drink with columns id, name, price."
ground(204); const m=person(56,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); held(m,'lassi',{fill:'g',dx:16}); cabinet(172,92,[['id name  price','s'],'1  chai  15','2  milk  20'],{w:134,rh:28,size:13}); text(239,84,'table drink',{size:14}); arrow([142,142],[166,154])
```
A **table** is a cabinet outside the program. Each row is one thing, each column one field.

```scene alt="A session is a tray: two cards lie on it. Only with commit do they go into the cabinet."
ground(204); person(60,202,{who:'asha',look:'r',pose:'hold',mood:'happy',say:'commit()',smono:true}); box(78,132,96,5,'',{fill:'k',r:1}); box(94,108,34,24,'A',{fill:'y'}); box(132,108,34,24,'B',{fill:'y'}); text(130,160,'session',{size:14}); arrow([182,124],[222,124]); cabinet(228,96,['A','B'],{w:78,rh:30}); tick(267,176,9)
```
A **session** is the tray in between. You collect changes on it, and `commit` puts them away together.
:::

## One class, two jobs

SQLModel is made by the author of FastAPI. It joins Pydantic, which you know, with SQLAlchemy, the most used database library of Python. It writes the [SQL](@sqlite) for you.

```sh plain
$ python -m pip install sqlmodel
```

```python run type
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    price: int


engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    chai = Drink(name="chai", price=15)
    session.add(chai)
    session.add(Drink(name="lassi", price=40))
    session.commit()
    session.refresh(chai)
    print(chai)

with Session(engine) as session:
    cheap = select(Drink).where(Drink.price < 20)
    print(session.exec(cheap).all())
```

Four words to keep:

- `table=True` makes a table out of the class. Without it you have an ordinary Pydantic model.
- The **engine** knows where the database is and keeps the connections. One for the whole program.
- The **session** is the tray for one piece of work. A new one each time.
- `select(...)` describes a question. `session.exec(...)` asks it.

The `id` is `None` until the database has given the row a number. `primary_key=True` says that this number names the row. `refresh` reads the row back, so that your object knows its `id`.

## Together with FastAPI

Both pieces are [resources](@resources), and now their length of life matters: the tables are made once, when the server starts. A session lives for one request.

```python run file=main.py
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    price: int


engine = create_engine(
    "sqlite:///tea.db", connect_args={"check_same_thread": False}
)


def create_tables():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
app = FastAPI(dependencies=[Depends(create_tables, scope="lifespan")])


@app.get("/drinks")
def list_drinks(session: SessionDep) -> list[Drink]:
    return session.exec(select(Drink).order_by(Drink.name)).all()


@app.get("/drinks/{number}")
def read_drink(number: int, session: SessionDep) -> Drink:
    drink = session.get(Drink, number)
    if drink is None:
        raise HTTPException(status_code=404, detail="No such drink")
    return drink


# try it
from fastapi.testclient import TestClient

with TestClient(app) as client:
    with Session(engine) as session:
        session.add(Drink(name="lassi", price=40))
        session.add(Drink(name="chai", price=15))
        session.commit()
    print(client.get("/drinks").json())
    print(client.get("/drinks/2").json())
    print(client.get("/drinks/9").status_code)
```

`session.get(Drink, 2)` fetches one row by its primary key, or gives `None`.

SQLite normally allows a connection only in the thread that opened it. FastAPI may use several threads for one request, so `check_same_thread=False` lifts that rule. Each request still has its own session, and that is what keeps it safe. Other databases, such as PostgreSQL, do not know this argument, so leave it out there.

::: note A database that forgets on purpose
For tests and small examples, `create_engine("sqlite://", ...)` makes a database in memory. Such a database belongs to one connection, so it also needs `poolclass=StaticPool`, which keeps using the same one. The next lessons do it that way.
:::

::: predict Is the lassi in the database at the end?
```python run
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str


engine = create_engine("sqlite:///tea.db")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    session.add(Drink(name="lassi"))

with Session(engine) as session:
    print(session.exec(select(Drink)).all())
```
---
No. It lay on the tray, and nobody said `commit()`. When the session closes, everything that was not committed is thrown away. This is also your safety net: if an error stops the request halfway, no half order stays behind.
:::

::: trap create_all does not change a table
`create_all` makes tables that are missing. If a table exists, it leaves it alone, even if your class has a new field by now. Then you read `no such column: drink.price`. While you are learning, delete the file `tea.db` and start again. In a real project, a tool called Alembic writes such changes down as **migrations**.
:::

::: exercise Only the cheap ones
Add a query parameter `max_price` to `GET /drinks` that filters in the database, not in Python.
---
```python run file=main.py
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlmodel import Field, Session, SQLModel, StaticPool, create_engine, select


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    price: int


engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


app = FastAPI()


@app.get("/drinks")
def list_drinks(
    session: Annotated[Session, Depends(get_session)], max_price: int | None = None
) -> list[Drink]:
    question = select(Drink)
    if max_price is not None:
        question = question.where(Drink.price <= max_price)
    return session.exec(question).all()


# try it
with Session(engine) as session:
    session.add_all([Drink(name="chai", price=15), Drink(name="lassi", price=40)])
    session.commit()
client = TestClient(app)
print(len(client.get("/drinks").json()))
print(client.get("/drinks?max_price=20").json())
```
A question is an object. You can build it up step by step before you ask it.
:::

::: quiz How long should one `Session` live in an API?
- [ ] As long as the server runs
- [x] As long as one request
- [ ] As long as one SQL statement
---
A shared session would mix the changes of different guests on one tray. The **engine** is the thing that lives long.
:::

::: recap
- A class with `table=True` is a table, and each object of it is a row.
- One engine for the program, one session for each request.
- `add` puts a change on the tray, `commit` stores everything together.
- `select(...).where(...)` asks, `session.get(Drink, 2)` fetches by primary key.
- Tables are created in a lifespan dependency, and changed later with migrations.
:::
