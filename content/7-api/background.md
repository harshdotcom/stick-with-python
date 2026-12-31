---
title: Background work
lead: The guest wants to hear "thank you, it's coming", not to wait while you write the receipt. Some work can happen after the answer.
docs: "Background tasks | https://fastapi.tiangolo.com/tutorial/background-tasks/"
---
::: strip
```scene alt="Asha waits at the counter while Py writes a long receipt before answering."
ground(204); person(48,202,{who:'asha',look:'r',mood:'sad',say:'Hello?'}); table(92,204,84); const p=person(228,202,{who:'py',look:'l',pose:'hold',mood:'worried'}); paper(156,114,42,54,4); text(228,58,'writing a receipt',{size:14})
```
First everything, then the answer. The guest pays for your paperwork with waiting time.

```scene alt="Py says thank you at once and Asha walks away happy. The receipt lies on the table."
ground(204); person(48,202,{who:'asha',look:'l',walk:true,mood:'happy'}); table(92,204,84); const p=person(228,202,{who:'py',look:'l',pose:'wave',mood:'happy',say:'202, got it!'}); paper(112,114,42,54,4)
```
Answer first. The status **202 Accepted** says: taken in, not finished yet.

```scene alt="Asha is gone. Now Py writes the receipt in peace."
ground(204); table(92,204,84); person(208,202,{who:'py',look:'l',pose:'hold',mood:'calm'}); paper(136,114,42,54,4); tick(158,98,8); text(52,130,'nobody\nwaits',{size:15,c:'soft'})
```
Then the work, in the same process, when the answer is already on its way.
:::

## BackgroundTasks

Ask for a `BackgroundTasks` parameter and add what should happen later: a function and its arguments.

```python run type local file=main.py hl=20-23
from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
steps = []


def write_receipt(order_id: int, name: str) -> None:
    steps.append(f"receipt {order_id} for {name}")


@app.middleware("http")
async def note(request, call_next):
    response = await call_next(request)
    steps.append(f"answer {response.status_code} leaves")
    return response


@app.post("/orders", status_code=202)
def create_order(name: str, tasks: BackgroundTasks) -> dict[str, int]:
    steps.append("order saved")
    tasks.add_task(write_receipt, 7, name)      # no brackets after the name
    return {"order_id": 7}


# try it
print(TestClient(app).post("/orders?name=asha").json())
for step in steps:
    print("-", step)
```

The receipt comes last, after the answer. A plain `def` task runs in a [thread](@async-or-def), an `async def` task on the event loop, by the same rules as your paths. A dependency may ask for `BackgroundTasks` too; all tasks end up in one list and run one after the other.

::: predict The task fails. What does the guest see?
```python run local
from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

def broken():
    raise ValueError("printer has no paper")

@app.post("/orders", status_code=202)
def create_order(tasks: BackgroundTasks):
    tasks.add_task(broken)
    return {"order_id": 8}

client = TestClient(app, raise_server_exceptions=False)
print(client.post("/orders").status_code)
```
---
Still 202. The answer had left before the task began, and nobody can take it back. So a background task must deal with its own errors: catch them, log them, and store that the receipt is missing.
:::

::: trap The session of the request
A task should not use a database object or session from the request. By the time it runs, others may have changed the row. The session may be closed already, or it stays open, and keeps its connection busy, until the task ends. Hand over the **id**, and open a new session inside the task.

```python run local file=receipts.py
from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient
from sqlmodel import Field, Session, SQLModel, StaticPool, create_engine

class Order(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    drink: str
    receipt: str | None = None

engine = create_engine("sqlite://", poolclass=StaticPool,
                       connect_args={"check_same_thread": False})
SQLModel.metadata.create_all(engine)
app = FastAPI()

def write_receipt(order_id: int) -> None:
    with Session(engine) as session:            # its own session
        order = session.get(Order, order_id)
        order.receipt = f"1 x {order.drink}, thank you"
        session.add(order)
        session.commit()

@app.post("/orders", status_code=202)
def create_order(drink: str, tasks: BackgroundTasks) -> dict[str, int]:
    with Session(engine) as session:
        order = Order(drink=drink)
        session.add(order)
        session.commit()
        tasks.add_task(write_receipt, order.id)
        return {"order_id": order.id}

number = TestClient(app).post("/orders?drink=chai").json()["order_id"]
with Session(engine) as session:
    print(session.get(Order, number).receipt)
```
:::

## When a real queue is needed

`BackgroundTasks` lives in the memory of one process. If the server restarts in the wrong second, the task is gone and nobody knows. That is fine for a receipt that can be printed again. It is not fine for a payment.

```scene w=640 h=230 alt="The app puts slips on a belt, the queue. Two workers in another place take slips from it. The belt survives when the app restarts."
ground(206); person(64,204,{who:'py',look:'r',pose:'give',mood:'happy',label:''}); text(64,224,'your app',{size:14}); belt(132,164,300); [168,228,288,348].forEach((x,i)=>box(x,134,34,28,String(i+4),{mono:true,fill:'y',size:14})); text(282,112,'the queue, kept on disk',{size:15}); person(486,204,{who:'dev',look:'l',pose:'give'}); person(584,204,{who:'meera',look:'l',pose:'read'}); text(534,224,'workers, as many as you like',{size:14})
```

A **queue** such as Celery with Redis or RabbitMQ keeps the slips outside your app. Other processes, the workers, take one slip after the other. If a worker dies, the slip can be given to another one.

| Question | BackgroundTasks | A queue |
| --- | --- | --- |
| Lasts a second or two? | yes | too much machinery |
| Must it survive a restart? | no | yes |
| Try again after an error? | you write it yourself | built in |
| Minutes of calculation? | it takes power from your answers | yes, on another machine |

::: exercise Ask how it is going
A 202 answer should tell the guest where to look. Write `POST /reports`, which starts a task and returns an address, and `GET /reports/{n}`, which says "working" or "done". Keep the state in a dictionary.
---
```python run local
from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
reports: dict[int, str] = {}

def build(number: int) -> None:
    reports[number] = "done"

@app.post("/reports", status_code=202)
def start(tasks: BackgroundTasks) -> dict[str, str]:
    number = len(reports) + 1
    reports[number] = "working"
    tasks.add_task(build, number)
    return {"look_at": f"/reports/{number}", "state": reports[number]}

@app.get("/reports/{number}")
def state(number: int) -> dict[str, str]:
    return {"state": reports[number]}

client = TestClient(app)
answer = client.post("/reports").json()
print(answer)
print(client.get(answer["look_at"]).json())
```
In a real app the state belongs in the database, because every worker process has its own dictionary.
:::

::: quiz Which of these should NOT be a background task in your app?
- [ ] Writing one line into a log table
- [ ] Sending a welcome mail
- [x] Moving money after an order
---
A mail can be sent again. If the process stops in the middle of a payment, you must be able to find out what happened. That needs a queue or a row in the database that says "to do".
:::

::: recap
- `tasks.add_task(function, arguments)` runs after the answer has left.
- An error in a task never reaches the guest. Handle and log it there.
- Give a task ids, not sessions or database objects.
- Work that must not get lost belongs in a queue or in a table.
:::
