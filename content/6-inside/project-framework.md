---
title: "Project: your own web framework"
lead: In the next part you will use FastAPI. Here you build a tiny one yourself, with decorators, type hints and async. After that, nothing about it is magic.
docs: "inspect.signature | https://docs.python.org/3/library/inspect.html#inspect.signature; typing.get_type_hints | https://docs.python.org/3/library/typing.html#typing.get_type_hints; ASGI | https://asgi.readthedocs.io/en/latest/introduction.html"
---
::: strip
```scene alt="Zoya hands a slip that says GET /square/7 to Py at a counter."
ground(204); person(52,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); box(86,112,112,28,'GET /square/7',{mono:true,size:12.5,fill:'y'}); table(200,204,70,{h:58}); person(280,202,{who:'py',look:'l',mood:'happy',pose:'stand'}); text(150,60,'a request is a line of text',{size:14.5})
```
A **request** says what somebody wants: a method, `GET`, and a path, `/square/7`.

```scene alt="Py looks at a board with paths and functions and finds the matching one."
ground(204); person(48,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'Which function?'}); cabinet(104,84,['/            home',['/square/{n}  square','y'],'/hello/{who} hello'],{w:204,rh:33,size:12.5})
```
The framework has a table: this path belongs to that function. This is called **routing**.

```scene alt="The text 7 is turned into the number 7, goes through the function, and 49 comes back as JSON."
ground(204); box(12,100,40,30,"'7'",{mono:true}); arrow([56,115],[82,115]); text(69,102,'int',{size:13,mono:true}); machine(104,86,96,58,'square(7)',{size:14}); arrow([218,115],[240,115]); box(246,100,64,30,'49',{mono:true,fill:'g'}); person(64,202,{who:'om',look:'r',mood:'happy',k:.8}); text(200,176,'"7" is text. The hint n: int\nsays what it should become.',{size:14})
```
It turns the text into what the function asks for, calls it, and sends the result back.
:::

## Step 1: a table of functions

You know from [decorators](@decorators) that a decorator gets a function and can keep it. That is all `@app.get(...)` does.

```python run type
class App:
    def __init__(self):
        self.routes = {}

    def get(self, path):
        def register(func):
            self.routes["GET", path] = func     # write it into the table
            return func                         # and leave it unchanged
        return register

    def handle(self, method, path):
        func = self.routes.get((method, path))
        if func is None:
            return 404, "not found"
        return 200, func()

app = App()

@app.get("/")
def home():
    return "Welcome"

print(list(app.routes))
print(app.handle("GET", "/"))
print(app.handle("GET", "/tea"))
```

`200` and `404` are the numbers that web servers use for "fine" and "not found".

## Step 2: parts of the path that vary

`/square/7` and `/square/12` belong to the same function. The path is a pattern with a gap: `/square/{n}`. A [regular expression](@regex) can find what stands in the gap.

```python run
import re

path = "/square/{n}"
pattern = re.sub(r"\{(\w+)\}", r"(?P<\1>[^/]+)", path)
print(pattern)

match = re.fullmatch(pattern, "/square/7")
print(match.groupdict())
```

The gap got a name, and we have a dict with the values. But `'7'` is text.

## Step 3: let the type hints decide

The function already says what it wants: `def square(n: int)`. Python keeps the hints, and we can read them.

```python run
import inspect
from typing import get_type_hints

def square(n: int, loud: bool = False) -> int:
    return n * n

print(get_type_hints(square))
print(list(inspect.signature(square).parameters))
print(get_type_hints(square)["n"]("7") + 1)     # int("7") + 1
```

A type such as `int` is also a function that converts. So the hint is not only for readers. It becomes a **conversion**, and if the conversion fails, a clear message.

## The framework

All three steps together, plus errors on purpose:

```python run file=mini.py quiet
"""A web framework in about seventy lines."""
import json
import re
from typing import get_type_hints


class HTTPError(Exception):
    def __init__(self, status, detail):
        super().__init__(detail)
        self.status, self.detail = status, detail


class App:
    def __init__(self):
        self.routes = []

    def route(self, method, path):
        pattern = re.sub(r"\{(\w+)\}", r"(?P<\1>[^/]+)", path)

        def register(func):
            self.routes.append((method, pattern, func))
            return func
        return register

    def get(self, path):
        return self.route("GET", path)

    def handle(self, method, path):
        """The whole journey: find, convert, call, answer."""
        try:
            func, texts = self.find(method, path)
            return 200, func(**self.convert(func, texts))
        except HTTPError as e:
            return e.status, {"detail": e.detail}

    def find(self, method, path):
        for m, pattern, func in self.routes:
            match = re.fullmatch(pattern, path)
            if match and m == method:
                return func, match.groupdict()
        raise HTTPError(404, "Not Found")

    def convert(self, func, texts):
        hints, values = get_type_hints(func), {}
        for name, text in texts.items():
            kind = hints.get(name, str)
            try:
                values[name] = kind(text)
            except ValueError:
                raise HTTPError(
                    422, f"{name}: {text!r} is not a valid {kind.__name__}"
                )
        return values

    async def __call__(self, scope, receive, send):
        """The door for real servers. See the last step."""
        status, value = self.handle(scope["method"], scope["path"])
        await send({
            "type": "http.response.start",
            "status": status,
            "headers": [(b"content-type", b"application/json")],
        })
        await send({
            "type": "http.response.body",
            "body": json.dumps(value).encode(),
        })
```

And a program that uses it. Compare it with a real FastAPI program later. You will hardly see a difference.

```python run file=shop.py with=mini.py
from mini import App, HTTPError

app = App()
prices = {"tea": 40, "rice": 60}

@app.get("/")
def home():
    return {"message": "Welcome"}

@app.get("/square/{n}")
def square(n: int):
    return {"n": n, "square": n * n}

@app.get("/prices/{what}")
def price(what: str):
    if what not in prices:
        raise HTTPError(404, f"we do not sell {what}")
    return {"what": what, "rupees": prices[what]}

if __name__ == "__main__":
    for path in ["/", "/square/7", "/square/seven", "/prices/gold"]:
        print(path, "->", *app.handle("GET", path))
```

Look at `/square/seven`. Nobody wrote a check for it. The hint `n: int` was enough.

## Test it

The functions are still ordinary functions, and `handle` needs no network. So tests are short and fast.

```python test file=test_shop.py with=mini.py,shop.py
from shop import app, square

def test_plain_function():
    assert square(3) == {"n": 3, "square": 9}

def test_route_converts():
    assert app.handle("GET", "/square/12") == (200, {"n": 12, "square": 144})

def test_wrong_type():
    status, answer = app.handle("GET", "/square/x")
    assert status == 422
    assert "not a valid int" in answer["detail"]

def test_unknown_path():
    assert app.handle("GET", "/nothing/here")[0] == 404
```

## The last step: the plug for a server

A server speaks with the network. A framework decides what to answer. Between them there is an agreed plug, so that every server fits every framework. In Python it is called **ASGI**. An ASGI app is something you can call with three things:

```scene w=640 h=220 alt="A server and an app side by side. An arrow with scope and receive goes to the app, an arrow with send comes back." cap="`scope` describes the request. `receive` fetches its body. `send` gives the answer back, first the head, then the body."
ground(200); person(58,198,{who:'dev',look:'r',mood:'happy'}); box(96,72,130,76,'server\n(network)',{fill:'s',size:17}); box(424,72,130,76,'your app\n(answers)',{fill:'b',size:17}); person(596,198,{who:'py',look:'l',mood:'happy'}); arrow([232,88],[418,88],{label:'scope, receive',mono:true,size:14}); arrow([418,132],[232,132],{label:'send',mono:true,size:14})
```

Our `App` already has this door, the method `__call__` at the end of `mini.py`. To see it work, we play the server ourselves:

```python run with=mini.py,shop.py
import asyncio
from shop import app

async def fake_server(path):
    scope = {"type": "http", "method": "GET", "path": path}
    messages = []

    async def receive():                      # a GET has no body
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message):
        messages.append(message)

    await app(scope, receive, send)
    head, body = messages
    return head["status"], body["body"]

async def main():
    paths = ["/square/9", "/prices/tea", "/nothing"]
    for answer in await asyncio.gather(*map(fake_server, paths)):
        print(*answer)

asyncio.run(main())
```

A real server such as Uvicorn does the same, only with real connections, thousands at a time, on an [event loop](@event-loop). For full requests it needs a few more details than ours, but the plug is this one.

::: trap The order of the routes
```python run with=mini.py
from mini import App

app = App()

@app.get("/users/{name}")
def user(name: str):
    return f"user {name}"

@app.get("/users/me")
def me():
    return "this is you"

print(app.handle("GET", "/users/me"))
```
The first pattern that fits wins, and `{name}` fits "me" as well. Write the exact path **above** the one with a gap. FastAPI goes through its routes in the same order.
:::

::: exercise Values after the question mark
Add query parameters: in `/search?word=tea&limit=2`, everything after the `?` is a list of names and values. Write `split_query(path)` that returns the bare path and a dict. `urllib.parse` has `urlsplit` and `parse_qsl`.
---
```python run
from urllib.parse import parse_qsl, urlsplit

def split_query(path):
    parts = urlsplit(path)
    return parts.path, dict(parse_qsl(parts.query))

print(split_query("/search?word=masala%20tea&limit=2"))
print(split_query("/search"))
```
In `handle`, you would add this dict to `texts` before `convert`. Then `limit: int` is converted by the same three lines as `n`.
:::

::: quiz How does our framework know that `n` should be a number?
- [ ] It tries `int` on everything that looks like a number
- [x] It reads the type hint of the function with `get_type_hints`
- [ ] The path pattern says so
---
The path only says that there is a gap with the name `n`. The function says what belongs in it. FastAPI is built on this one idea.
:::

## What FastAPI adds

Yours can find a function, convert, answer in JSON and plug into a server. FastAPI does the same, and adds bodies checked by pydantic, a page of documentation made from your hints, shared helpers called dependencies, sign-in, and years of care for special cases. When something there surprises you, think of these seventy lines.

::: recap
- `@app.get(path)` writes your function into a table.
- A path with a gap is a pattern. What fills the gap becomes an argument.
- Type hints can be read while the program runs, and used to convert and to check.
- ASGI is the plug between server and app: `scope`, `receive`, `send`.
:::
