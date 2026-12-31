---
title: "Project: the tea stall"
lead: "Everything together: users, tokens, a database, rules and tests, in five small files that you can read in one evening and build on for years."
docs: "Bigger applications | https://fastapi.tiangolo.com/tutorial/bigger-applications/; SQL databases | https://fastapi.tiangolo.com/tutorial/sql-databases/"
---
::: strip
```scene alt="Asha points at a plan with four boxes. Arrows lead from models to auth, from both to orders, and from orders to main."
ground(204); person(56,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'First the plan.'}); paper(130,58,176,132,0); box(140,78,62,34,'models',{fill:'y',size:14}); box(234,78,62,34,'auth',{fill:'b',size:14}); box(140,138,62,34,'orders',{fill:'b',size:14}); box(234,138,62,34,'main',{fill:'g',size:14}); arrow([204,95],[231,95]); arrow([240,114],[200,136]); arrow([171,114],[171,135]); arrow([204,155],[231,155])
```
Each file has one job. The arrows only lead forwards, so no two files need each other.

```scene alt="Zoya orders two chai. Kabir asks for her order and is refused. Dev the staff member marks it as ready."
ground(204); person(40,202,{who:'zoya',look:'r',mood:'happy',k:.95}); box(66,104,62,34,'order 1',{fill:'y',size:14}); person(166,202,{who:'kabir',look:'l',mood:'sad',k:.95,say:'Not yours.',sfill:'r'}); person(270,202,{who:'dev',look:'l',mood:'happy',k:.95,say:'Ready!',sfill:'g'})
```
Guests see their own orders. Staff see all of them and change the state.

```scene alt="Dev runs seven tests and every one gets a tick."
ground(204); person(64,202,{who:'dev',look:'r',pose:'cheer',mood:'happy'}); [0,1,2,3,4,5,6].forEach(i=>{box(140,42+i*22,110,18,'',{r:3}); line(148,51+i*22,214,51+i*22,{c:'dim'}); tick(270,51+i*22,7)})
```
The tests say when you are done.
:::

Make a folder, and type the files in this order. In a larger project they would live in a package with one router per file, as in [routers](@routers).

## 1. What we store

```python run local file=models.py type
from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(unique=True, index=True)
    password_hash: str
    role: str = "guest"


class Drink(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(unique=True)
    price: int                                  # whole rupees


class OrderIn(SQLModel):
    drink_id: int
    cups: int = Field(default=1, ge=1, le=10)


class Order(OrderIn, table=True):
    id: int | None = Field(default=None, primary_key=True)
    drink_id: int = Field(foreign_key="drink.id")
    owner_id: int = Field(foreign_key="user.id", index=True)
    total: int                                  # the price at that moment
    state: str = "new"


class OrderOut(SQLModel):
    id: int
    drink_id: int
    cups: int
    total: int
    state: str
```

`OrderIn` is what a guest may send, `OrderOut` what a guest gets back, `Order` the row. The owner and the total are set by us, never by the request. The total is stored, because tomorrow the price may be different.

## 2. Settings and database

```python run local file=db.py with=models.py
from collections.abc import Iterator
from functools import lru_cache
from typing import Annotated

from fastapi import Depends
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import Engine
from sqlmodel import Session, SQLModel, create_engine

import models  # noqa: F401  (so that the tables are known)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TEA_", env_file=".env")
    secret_key: str                             # no default: no key, no start
    database_url: str = "sqlite:///tea.db"
    token_minutes: int = 30


@lru_cache
def settings() -> Settings:
    return Settings()


def get_engine() -> Iterator[Engine]:
    engine = create_engine(settings().database_url,
                           connect_args={"check_same_thread": False})
    SQLModel.metadata.create_all(engine)
    yield engine
    engine.dispose()


EngineDep = Annotated[Engine, Depends(get_engine, scope="lifespan")]


def get_session(engine: EngineDep) -> Iterator[Session]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
```

The engine is made once at startup and closed at the end. A session is made for each request. `connect_args` is only for SQLite: take it out if you move to PostgreSQL.

## 3. Who is asking

```python run local file=auth.py with=models.py,db.py
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlmodel import select

from db import SessionDep, settings
from models import User

router = APIRouter(tags=["users"])
password_hash = PasswordHash.recommended()
DUMMY = password_hash.hash("nobody has this password")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


class SignUp(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    password: str = Field(min_length=12, max_length=200)


@router.post("/users", status_code=201)
def sign_up(data: SignUp, session: SessionDep) -> dict[str, str]:
    session.add(User(name=data.name,
                     password_hash=password_hash.hash(data.password)))
    try:
        session.commit()
    except IntegrityError:
        raise HTTPException(409, "This name is taken") from None
    return {"name": data.name}


@router.post("/token")
def log_in(form: Annotated[OAuth2PasswordRequestForm, Depends()],
           session: SessionDep) -> dict[str, str]:
    question = select(User).where(User.name == form.username)
    user = session.exec(question).first()
    known = user.password_hash if user else DUMMY
    if not password_hash.verify(form.password, known) or user is None:
        raise HTTPException(401, "Incorrect username or password")
    end = datetime.now(UTC) + timedelta(minutes=settings().token_minutes)
    token = jwt.encode({"sub": str(user.id), "exp": end},
                       settings().secret_key, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}


def current_user(token: Annotated[str, Depends(oauth2_scheme)],
                 session: SessionDep) -> User:
    try:
        data = jwt.decode(token, settings().secret_key, algorithms=["HS256"])
        user = session.get(User, int(data["sub"]))
    except (jwt.InvalidTokenError, KeyError, ValueError):
        user = None
    if user is None:
        raise HTTPException(401, "Please log in",
                            headers={"WWW-Authenticate": "Bearer"})
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def staff_only(user: CurrentUser) -> User:
    if user.role != "staff":
        raise HTTPException(403, "Staff only")
    return user


Staff = Annotated[User, Depends(staff_only)]
```

There is no way to sign up as staff. The first staff member gets the role directly in the database.

## 4. Drinks and orders

```python run local file=orders.py with=models.py,db.py,auth.py
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from sqlmodel import select

from auth import CurrentUser, Staff
from db import SessionDep
from models import Drink, Order, OrderIn, OrderOut

router = APIRouter()


class NewDrink(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    price: int = Field(ge=1, le=1000)


class Change(BaseModel):
    state: Literal["ready", "cancelled"]


@router.get("/drinks", tags=["drinks"])
def list_drinks(session: SessionDep) -> list[Drink]:
    return list(session.exec(select(Drink).order_by(Drink.name)))


@router.post("/drinks", status_code=201, tags=["drinks"])
def add_drink(data: NewDrink, staff: Staff, session: SessionDep) -> Drink:
    drink = Drink(**data.model_dump())
    session.add(drink)
    session.commit()
    session.refresh(drink)
    return drink


@router.post("/orders", status_code=201, tags=["orders"],
             response_model=OrderOut)
def create_order(data: OrderIn, user: CurrentUser,
                 session: SessionDep) -> Order:
    drink = session.get(Drink, data.drink_id)
    if drink is None:
        raise HTTPException(422, "No such drink")
    order = Order(**data.model_dump(), owner_id=user.id,
                  total=drink.price * data.cups)
    session.add(order)
    session.commit()
    session.refresh(order)
    return order


@router.get("/orders", tags=["orders"], response_model=list[OrderOut])
def list_orders(user: CurrentUser, session: SessionDep,
                limit: Annotated[int, Query(ge=1, le=100)] = 20,
                offset: Annotated[int, Query(ge=0)] = 0) -> list[Order]:
    question = select(Order).order_by(Order.id).limit(limit).offset(offset)
    if user.role != "staff":
        question = question.where(Order.owner_id == user.id)
    return list(session.exec(question))


@router.get("/orders/{order_id}", tags=["orders"], response_model=OrderOut)
def read_order(order_id: int, user: CurrentUser,
               session: SessionDep) -> Order:
    order = session.get(Order, order_id)
    if order is None or (user.role != "staff" and order.owner_id != user.id):
        raise HTTPException(404, "No such order")
    return order


@router.patch("/orders/{order_id}", tags=["orders"], response_model=OrderOut)
def change_order(order_id: int, change: Change, staff: Staff,
                 session: SessionDep) -> Order:
    order = session.get(Order, order_id)
    if order is None:
        raise HTTPException(404, "No such order")
    if order.state != "new":
        raise HTTPException(409, f"Order is already {order.state}")
    order.state = change.state
    session.add(order)
    session.commit()
    session.refresh(order)
    return order
```

## 5. The app

```python run local file=main.py with=models.py,db.py,auth.py,orders.py
from fastapi import FastAPI

import auth
import orders

app = FastAPI(title="Tea stall", max_body_size=100_000)
app.include_router(auth.router)
app.include_router(orders.router)


@app.get("/health", tags=["machines"])
def health() -> dict[str, bool]:
    return {"ok": True}
```

Put a line such as `TEA_SECRET_KEY=...` into a file `.env`, with a value from `openssl rand -hex 32`. Then run `fastapi dev` and open `/docs`. The Authorize button works, because the app has a `/token` path.

## 6. The tests

```python test local file=test_tea.py with=models.py,db.py,auth.py,orders.py,main.py
import os

os.environ["TEA_SECRET_KEY"] = "only for tests, but long enough for HS256"

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, StaticPool, create_engine

import auth
from db import get_engine
from main import app
from models import Drink, User

PASSWORD = "a long password for tests"


@pytest.fixture(scope="session")
def hashed():
    return auth.password_hash.hash(PASSWORD)     # slow, so only once


@pytest.fixture
def client(hashed):
    engine = create_engine("sqlite://", poolclass=StaticPool,
                           connect_args={"check_same_thread": False})
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        session.add(Drink(name="masala chai", price=20))
        people = {"zoya": "guest", "kabir": "guest", "dev": "staff"}
        for name, role in people.items():
            session.add(User(name=name, password_hash=hashed, role=role))
        session.commit()
    app.dependency_overrides[get_engine] = lambda: engine
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()


def login(client, name):
    form = {"username": name, "password": PASSWORD}
    answer = client.post("/token", data=form)
    return {"Authorization": f"Bearer {answer.json()['access_token']}"}


def test_sign_up_then_log_in(client):
    new = {"name": "meera", "password": PASSWORD}
    assert client.post("/users", json=new).status_code == 201
    assert client.post("/users", json=new).status_code == 409
    assert client.get("/orders", headers=login(client, "meera")).json() == []


def test_wrong_name_and_wrong_password_look_the_same(client):
    one = client.post("/token", data={"username": "zoya", "password": "x"})
    two = client.post("/token", data={"username": "nobody", "password": "x"})
    assert one.status_code == two.status_code == 401
    assert one.json() == two.json()


def test_order_and_total(client):
    zoya = login(client, "zoya")
    two = {"drink_id": 1, "cups": 2}
    answer = client.post("/orders", json=two, headers=zoya)
    assert answer.status_code == 201
    assert answer.json() == {"id": 1, "drink_id": 1, "cups": 2,
                             "total": 40, "state": "new"}


def test_orders_are_private(client):
    zoya, kabir, dev = (login(client, n) for n in ("zoya", "kabir", "dev"))
    client.post("/orders", json={"drink_id": 1}, headers=zoya)
    assert client.get("/orders/1", headers=zoya).status_code == 200
    assert client.get("/orders/1", headers=kabir).status_code == 404
    assert client.get("/orders", headers=kabir).json() == []
    assert len(client.get("/orders", headers=dev).json()) == 1
    assert client.get("/orders/1").status_code == 401


def test_only_staff_changes_orders(client):
    zoya, dev = login(client, "zoya"), login(client, "dev")
    client.post("/orders", json={"drink_id": 1}, headers=zoya)
    def mark_ready(who):
        return client.patch("/orders/1", json={"state": "ready"}, headers=who)

    assert mark_ready(zoya).status_code == 403
    assert mark_ready(dev).json()["state"] == "ready"
    assert mark_ready(dev).status_code == 409


def test_guests_cannot_set_their_price(client):
    zoya = login(client, "zoya")
    trick = {"drink_id": 1, "total": 1, "owner_id": 2, "state": "ready"}
    answer = client.post("/orders", json=trick, headers=zoya).json()
    assert (answer["total"], answer["state"]) == (20, "new")


def test_forged_token(client):
    headers = {"Authorization": "Bearer not.a.token"}
    assert client.get("/orders", headers=headers).status_code == 401
```

Seven stories, and every one is something that must never go wrong.

::: exercise Make it yours
Choose one and write the test **before** the code. 1. A guest may cancel their own order while it is `new`. 2. `GET /report` for staff shows the sum of all totals. 3. A drink can be sold out. 4. [News](@streaming) by SSE when an order is ready.
---
A hint for the first: do not loosen `change_order`. Write `POST /orders/{order_id}/cancel`, find the order with the owner in the question, answer 404 if it is not theirs and 409 if it is no longer `new`. Then test all three, and that Kabir cannot cancel for Zoya.
:::

::: quiz The price of chai changes to 25. What happens to yesterday's orders?
- [x] Nothing, each order stored its own total
- [ ] Their totals change to the new price
- [ ] They must be deleted
---
Store what was true at that moment. History that changes afterwards is one of the most expensive mistakes in a shop.
:::

::: recap
- Models, database, auth, orders, app: each file has one job and imports only from the files above it.
- What comes in, what goes out and what is stored are three different shapes.
- The rules of the shop are written down as tests.
- You can now read, change and grow a real API. That was the goal of this part.
:::
