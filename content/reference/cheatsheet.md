---
title: Python on one page
lead: The parts you look up again and again. Under each block you find links to the lessons that explain it.
---
## Names and numbers

```python run
x = 7                     # tie the name x to 7
x += 1                    # now 8
print(x / 3, x // 3, x % 3, x ** 2)
print(int("42"), float("2.5"), str(42), round(2.567, 1))
print(f"{x:>5} {3.14159:.2f} {1234567:,} {0.256:.0%} {x = }")
```

Lessons: [names](@names), [numbers](@numbers), [f-strings](@fstrings).

## Text

```python run
s = "  Masala Chai "
print(s.strip().lower(), s.split(), len(s))
print("chai" in "masala chai", "a,b".split(","), "-".join(["a", "b"]))
print("python"[0], "python"[-1], "python"[1:4], "python"[::-1])
```

Lessons: [text](@text), [slicing](@slicing), [text and bytes](@unicode).

## Decide and repeat

```python run
n = 15
if n % 15 == 0:
    print("both")
elif n % 5 == 0:
    print("five")
else:
    print("neither")

for i, name in enumerate(["Asha", "Ravi"], start=1):
    print(i, name)

while n > 10:
    n -= 3
print(n, "even" if n % 2 == 0 else "odd")
```

Lessons: [if](@if-else), [while](@while-loops), [for](@for-loops), [break and continue](@loop-control), [match](@match).

## Which collection?

| You need | Take | Make one | Look up |
| --- | --- | --- | --- |
| A row that changes | list | `[1, 2]` | by place, `row[0]` |
| A fixed group | tuple | `(1, 2)` | by place, or take it apart |
| A value for a label | dict | `{"a": 1}` | by key, `d["a"]`, `d.get("a")` |
| Each thing once | set | `{1, 2}` | `1 in s` |

```python run
row = [3, 1, 2]
row.append(5); row.insert(0, 9); row.pop()
print(row, sorted(row), row.index(1))
ages = {"Asha": 24, "Om": 9}
ages["Dev"] = 31
for name, age in ages.items():
    print(name, age, end="; ")
print()
print([n * n for n in range(6) if n % 2], {n: n * n for n in range(3)})
first, *rest = row
print(first, rest)
```

Lessons: [lists](@lists), [dicts](@dicts), [sets](@sets), [comprehensions](@comprehensions), [choosing](@choosing).

## Functions

```python run
def order(drink, cups=1, *extras, sugar=True, **notes):
    """Return a line for the kitchen."""
    return f"{cups} {drink} {extras} {sugar} {notes}"

print(order("chai"))
print(order("chai", 2, "ginger", sugar=False, table=4))
```

Lessons: [functions](@functions), [arguments](@arguments), [scope](@scope), [decorators](@decorators).

## Errors and files

```python run
import json
from pathlib import Path

path = Path("menu.json")
with open(path, "w", encoding="utf-8") as f:
    json.dump({"chai": 20}, f)
try:
    menu = json.loads(path.read_text(encoding="utf-8"))
    print(menu["coffee"])
except KeyError as error:
    print("not on the menu:", error)
finally:
    path.unlink()
```

Lessons: [exceptions](@exceptions), [files](@files), [JSON and CSV](@json-csv).

## Classes

```python run
from dataclasses import dataclass, field

@dataclass
class Order:
    drink: str
    cups: int = 1
    notes: list[str] = field(default_factory=list)

    @property
    def price(self) -> int:
        return self.cups * 20

order = Order("chai", 2)
print(order, order.price)
```

Lessons: [classes](@classes), [dataclasses](@dataclasses), [composition](@composition), [type hints](@type-hints).

## Generators, context managers, async

```python run
import asyncio
from contextlib import contextmanager

def countdown(n):
    while n:
        yield n
        n -= 1

@contextmanager
def door(name):
    print("open", name)
    try:
        yield
    finally:
        print("close", name)

async def pour(cup):
    await asyncio.sleep(0.01)
    return f"cup {cup}"

async def main():
    print(await asyncio.gather(*(pour(c) for c in countdown(3))))

with door("kitchen"):
    asyncio.run(main())
```

Lessons: [generators](@generators), [context managers](@context-managers), [asyncio](@asyncio).

## FastAPI

```python run
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

class Order(BaseModel):
    drink: str
    cups: int = Field(default=1, ge=1, le=10)

app = FastAPI()
orders: dict[int, Order] = {}

def store() -> dict[int, Order]:
    return orders

Store = Annotated[dict, Depends(store)]

@app.post("/orders", status_code=201)
def create(order: Order, db: Store) -> dict:
    db[len(db) + 1] = order
    return {"id": len(db)}

@app.get("/orders/{number}")
def read(number: int, db: Store) -> Order:
    if number not in db:
        raise HTTPException(404, "No such order")
    return db[number]

client = TestClient(app)
print(client.post("/orders", json={"drink": "chai", "cups": 2}).json())
print(client.get("/orders/1").json(), client.get("/orders/9").status_code)
```

Lessons: [your first API](@first-api), [request body](@request-body), [dependencies](@dependencies), [errors](@http-errors).
