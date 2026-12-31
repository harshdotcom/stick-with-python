---
title: Test your API
lead: A test is a guest who orders the same thing every day and tells you at once when the taste has changed.
docs: "Testing | https://fastapi.tiangolo.com/tutorial/testing/; Overriding dependencies | https://fastapi.tiangolo.com/advanced/testing-dependencies/; pytest fixtures | https://docs.pytest.org/en/stable/how-to/fixtures.html"
---
::: strip
```scene alt="Dev orders one chai from Py. On a list between them, 201, chai and 20 rupees each get a tick."
ground(204); person(58,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'One chai.'}); paper(112,92,84,78,'201\nchai\n20 rupees',{size:12.5}); tick(208,112,8); tick(208,132,8); tick(208,152,8); person(270,202,{who:'py',look:'l',pose:'give',mood:'happy'})
```
A test plays the guest: send a request, compare the answer with a list.

```scene alt="The real cabinet with orders, users and money is crossed out. An arrow leads to a smaller one, for the test, with orders and users."
ground(204); cabinet(20,110,['orders','users','money'],{w:84,rh:28,size:13}); cross(62,150,16); arrow([116,150],[164,150]); cabinet(178,122,[['orders','y'],['users','y']],{w:84,rh:28,size:13}); text(62,96,'the real one',{size:14,c:'soft'}); text(212,108,'for the test',{size:14}); person(292,202,{who:'dev',look:'l',mood:'happy',k:.95})
```
The app must not notice, but behind it stands a small database made only for this test.

```scene alt="After the test the used database goes into the bin, and Dev takes a fresh, empty one."
ground(204); box(66,70,66,34,'used',{fill:'s',dash:true}); arrow([100,110],[100,158]); bin(100,203); person(186,202,{who:'dev',look:'r',pose:'give',mood:'happy',say:'A fresh one.'}); box(230,116,66,38,'empty',{fill:'y'})
```
Every test starts with a fresh one. No test can spoil the next.
:::

## The app to test

```python run local file=main.py
from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Field, Session, SQLModel, create_engine, select

engine = create_engine("sqlite:///shop.db")
app = FastAPI()


class OrderIn(SQLModel):
    drink: str = Field(min_length=2)
    cups: int = Field(default=1, ge=1, le=10)


class Order(OrderIn, table=True):
    id: int | None = Field(default=None, primary_key=True)


def get_session() -> Iterator[Session]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


@app.post("/orders", status_code=201)
def create_order(data: OrderIn, session: SessionDep) -> Order:
    order = Order.model_validate(data)
    session.add(order)
    session.commit()
    session.refresh(order)
    return order


@app.get("/orders/{order_id}")
def read_order(order_id: int, session: SessionDep) -> Order:
    order = session.get(Order, order_id)
    if order is None:
        raise HTTPException(404, "No such order")
    return order


@app.get("/orders")
def list_orders(session: SessionDep) -> list[Order]:
    return list(session.exec(select(Order)).all())
```

`TestClient` calls the app directly, without a server and without a network. That makes a test take milliseconds.

## The tests

Fixtures prepare what a test needs. `dependency_overrides` is the switch: wherever the app asks for `get_session`, it gets ours.

```python test type file=test_main.py with=main.py hl=11-13,20-23
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, StaticPool, create_engine

from main import Order, app, get_session


@pytest.fixture
def session():
    # one database in memory, new for every single test
    engine = create_engine("sqlite://", poolclass=StaticPool,
                           connect_args={"check_same_thread": False})
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture
def client(session):
    app.dependency_overrides[get_session] = lambda: session
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()


def test_create_and_read_back(client):
    answer = client.post("/orders", json={"drink": "chai", "cups": 2})
    assert answer.status_code == 201
    created = answer.json()
    assert created["drink"] == "chai"
    assert client.get(f"/orders/{created['id']}").json() == created


def test_starts_empty(client):
    assert client.get("/orders").json() == []


def test_unknown_order(client):
    answer = client.get("/orders/999")
    assert answer.status_code == 404
    assert answer.json() == {"detail": "No such order"}


@pytest.mark.parametrize("cups", [0, 11, "many"])
def test_refuses_strange_numbers(client, session, cups):
    answer = client.post("/orders", json={"drink": "chai", "cups": cups})
    assert answer.status_code == 422
    assert session.get(Order, 1) is None      # and nothing was saved
```

`StaticPool` keeps one single connection. A database in memory exists only as long as its connection, so without it every new connection would find an empty one.

::: predict Remove `app.dependency_overrides.clear()`. What can go wrong?
---
The replacement stays in the app for all later tests, also in other files. They would talk to the database of an old test, and fail or, worse, pass for the wrong reason. A fixture cleans up after its `yield`, always.
:::

## Log in without logging in

Hashing passwords in every test is slow and not what you want to know. Replace the dependency that finds the user:

```python run local
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()

def current_role() -> str:
    raise HTTPException(401, "Please log in")

@app.get("/reports")
def reports(role: Annotated[str, Depends(current_role)]):
    if role != "staff":
        raise HTTPException(403, "Staff only")
    return {"orders": 12}

client = TestClient(app)
print("stranger", client.get("/reports").status_code)
for role in ("guest", "staff"):
    app.dependency_overrides[current_role] = lambda: role
    print(role, client.get("/reports").status_code)
app.dependency_overrides.clear()
```

Keep a few tests with the **real** login as well. Otherwise nobody tests the door itself.

::: trap Only sunny days
Many test files check that a right request gives a 200, and nothing else. Most damage happens elsewhere. For every path ask: what if the input is wrong, what if nobody is logged in, what if the thing belongs to **someone else**, what if it does not exist? The third question has its own [lesson](@permissions).
:::

::: note Startup and shutdown
`with TestClient(app) as client:` runs the lifespan [resources](@resources), so they start before the first request and are cleaned up at the end. Set your overrides before the `with`, because those resources are made at startup.
:::

::: exercise A test that fails first
Someone wants `GET /orders?drink=chai` to return only orders with that drink. Write the test first, for an app that does not have the filter yet. What does it say?
---
```python test file=test_filter.py with=main.py exit=1
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, StaticPool, create_engine
from main import app, get_session

def test_filter_by_drink():
    engine = create_engine("sqlite://", poolclass=StaticPool,
                           connect_args={"check_same_thread": False})
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        app.dependency_overrides[get_session] = lambda: session
        client = TestClient(app)
        for drink in ("chai", "coffee"):
            client.post("/orders", json={"drink": drink})
        found = client.get("/orders?drink=chai").json()
        assert [order["drink"] for order in found] == ["chai"]
```
It fails, and it fails for the right reason: the unknown parameter was ignored and both orders came back. Now write the filter until the test passes. A test that has never failed has not proved anything.
:::

::: quiz Why does each test get its own database?
- [ ] Because SQLite allows only one test
- [ ] To make the tests slower and safer
- [x] So that the order of the tests, or one failed test, cannot change the result of another
---
Tests that lean on each other break in groups, and you search for the mistake in the wrong place.
:::

::: recap
- `TestClient(app)` sends requests without a server.
- `app.dependency_overrides[real] = replacement` swaps the database or the user.
- One fresh database in memory for every test, with `StaticPool`.
- Test the refusals too: 401, 403, 404, 422.
:::
