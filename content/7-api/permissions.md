---
title: Permissions
lead: "Knowing who asks is half the work. The other half is a second question: may this person do this, to this thing?"
docs: "Get the current user | https://fastapi.tiangolo.com/tutorial/security/get-current-user/; Broken Object Level Authorization | https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/"
---
::: strip
```scene alt="Om stands at a door without a slip. Tara asks who he is. The sign says 401."
ground(204); person(60,202,{who:'om',look:'r',mood:'oh'}); person(178,202,{who:'tara',look:'l',pose:'stop',say:'Who are you?'}); door(272,204,{label:'401',mono:true})
```
**401**: I don't know you. Log in first, then ask again.

```scene alt="Zoya shows her slip. Tara knows her, but the door is for staff only. The sign says 403."
ground(204); person(52,202,{who:'zoya',look:'r',pose:'give'}); paper(90,116,38,42,1); person(186,202,{who:'tara',look:'l',pose:'stop',say:'Hello Zoya.\nStaff only.'}); door(278,204,{label:'403',mono:true,fill:'r'})
```
**403**: I know you, and the answer is no. Logging in again changes nothing.

```scene alt="Zoya asks for order 8. It belongs to Kabir, so Py says there is no such order for her."
ground(204); person(48,202,{who:'zoya',look:'r',pose:'point',say:'Order 8?'}); cabinet(108,100,['7: zoya',['8: kabir','r']],{w:88,rh:32,size:14}); person(262,202,{who:'py',look:'l',pose:'shrug',say:'Not one\nof yours.'})
```
The question most often forgotten: the door is open for her, but is **this order** hers?
:::

## From token to user to role

Dependencies stack up like steps. Each one asks a single question.

```python run type local file=main.py hl=37,38,50,51
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


class User(BaseModel):
    id: int
    name: str
    role: str = "guest"


users = {1: User(id=1, name="zoya"), 2: User(id=2, name="kabir"),
         3: User(id=3, name="dev", role="staff")}
orders = {7: {"drink": "masala chai", "owner_id": 1},
          8: {"drink": "filter coffee", "owner_id": 2}}


# The last lesson shows how to read a real token. Here it is only the user id.
def current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    user = users.get(int(token)) if token.isdecimal() else None
    if user is None:
        raise HTTPException(401, "Please log in",
                            headers={"WWW-Authenticate": "Bearer"})
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def staff_only(user: CurrentUser) -> User:
    if user.role != "staff":
        raise HTTPException(403, "Staff only")
    return user


@app.get("/reports", dependencies=[Depends(staff_only)])
def reports() -> dict[str, int]:
    return {"orders today": len(orders)}


@app.get("/orders/{order_id}")
def read_order(order_id: int, user: CurrentUser) -> dict:
    order = orders.get(order_id)
    if order is None or order["owner_id"] != user.id:
        raise HTTPException(404, "No such order")
    return order


# try it
client = TestClient(app)

def ask(path, who=None):
    headers = {"Authorization": f"Bearer {who}"} if who else {}
    answer = client.get(path, headers=headers)
    name = users[who].name if who else "nobody"
    print(path, "as", name, answer.status_code, answer.json())

ask("/reports")
ask("/reports", 1)
ask("/reports", 3)
ask("/orders/7", 1)
ask("/orders/8", 1)
ask("/orders/99", 1)
```

`reports` does not need the user, only the check, so the dependency stands in the decorator. `read_order` needs the user to compare.

Look at the last two answers. Order 8 exists and order 99 does not, and Zoya cannot tell the difference. A 403 for order 8 would have said "it is there".

::: trap The number in the address
This is the most common serious hole in APIs. OWASP lists it as number one, **broken object level authorization**.

```python run local
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
orders = {7: {"owner": "zoya", "phone": "98000 00007"},
          8: {"owner": "kabir", "phone": "98000 00008"}}

def current_name() -> str:
    return "zoya"            # imagine a perfect login here

@app.get("/orders/{order_id}", dependencies=[Depends(current_name)])
def read_order(order_id: int) -> dict:
    return orders[order_id]  # nobody asks whose order it is

client = TestClient(app)
for n in (7, 8):
    print(client.get(f"/orders/{n}").json())
```
The login is fine. The visitor only counts upwards: 7, 8, 9. Random ids make guessing harder, but they do not repair it. The comparison with the owner does.
:::

## Put the owner into the question

With a database, do not load first and compare later. Ask only for rows that belong to this user, and forgetting becomes much harder.

```python run local
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Order(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    drink: str
    owner_id: int


def own_order(session: Session, order_id: int, user_id: int) -> Order | None:
    question = select(Order).where(Order.id == order_id)
    return session.exec(question.where(Order.owner_id == user_id)).first()


engine = create_engine("sqlite://")
SQLModel.metadata.create_all(engine)
with Session(engine) as session:
    session.add(Order(drink="chai", owner_id=1))
    session.add(Order(drink="coffee", owner_id=2))
    session.commit()
    print(own_order(session, 1, user_id=1))
    print(own_order(session, 2, user_id=1))
```

::: idea Three questions for every path
Who is asking? May someone like that do this at all? Is this particular thing theirs?
:::

::: exercise Staff may read every order
Change the rule in `read_order`: the owner may read the order, and so may staff. Write the decision as a small function that needs no web at all, and try four cases.
---
```python run
def may_read(order: dict, user_id: int, role: str) -> bool:
    return role == "staff" or order["owner_id"] == user_id

order = {"drink": "filter coffee", "owner_id": 2}
for user_id, role in [(2, "guest"), (1, "guest"), (3, "staff"), (1, "admin")]:
    print(user_id, role, may_read(order, user_id, role))
```
An unknown role gets nothing. Rules should say who **may**, so that everything you forgot is closed.
:::

::: quiz A logged-in guest calls `DELETE /drinks/3`, which only staff may do. Which answer fits?
- [ ] 401
- [x] 403
- [ ] 200, but nothing is deleted
---
The guest is known, so 401 would be wrong: a new login would not help. A 200 would be a lie. If the drink itself were a secret, 404 would also be a good answer.
:::

::: recap
- 401 means "who are you?", 403 means "I know you, and no".
- Put each question into its own dependency and stack them.
- Compare the owner of the thing with the user, on every path that takes an id.
- For things of other people, 404 gives away the least.
:::
