---
title: Your first API
lead: Five lines of Python, and your function answers questions from any browser. FastAPI connects a path to a function and carries the messages.
docs: "First steps | https://fastapi.tiangolo.com/tutorial/first-steps/; FastAPI CLI | https://fastapi.tiangolo.com/fastapi-cli/"
---
::: strip
```scene alt="Asha pins a sign that says GET /menu to a door. Behind it is her function."
ground(204); const d=door(212,204,{w:62,h:104,fill:'b'}); text(212,130,'menu()',{mono:true,size:14,free:true}); person(84,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'This door is mine.'}); sign(142,204,'GET\n/menu',{mono:true,size:13,h:30})
```
You write a function and put a sign on its door: `@app.get("/menu")`.

```scene alt="Zoya arrives with a slip that says GET /menu. Py points her to the right door."
ground(204); const z=person(52,202,{who:'zoya',look:'r',pose:'give',walk:true}); held(z,'GET /menu',{fill:'w',w:86,dx:30,dy:-4,size:12.5}); person(196,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'That door.'}); door(276,204,{w:50,h:96,fill:'b'}); text(276,136,'menu',{mono:true,size:13,free:true})
```
A request comes in. FastAPI compares the method and the path with all the signs.

```scene alt="The function gives back a Python dict. Py turns it into JSON text and sends it out."
ground(204); door(46,204,{w:50,h:96,fill:'b'}); box(78,122,84,30,"{'chai': 15}",{mono:true,size:10.5}); person(196,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'200, and as JSON.'}); box(230,122,84,30,'{"chai":15}',{mono:true,size:11.5,fill:'g'})
```
Your function returns ordinary Python. FastAPI turns it into JSON and adds the 200.
:::

## Install it, write it, start it

Do this in a [virtual environment](@venv). The word in square brackets brings the usual companions along: a server, the `fastapi` command and tools for tests and forms.

```sh plain
$ python -m pip install "fastapi[standard]"
```

```python run type file=main.py
from fastapi import FastAPI

app = FastAPI()


@app.get("/menu")
def read_menu():
    return {"chai": 15, "coffee": 25}


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
answer = client.get("/menu")
print(answer.status_code)
print(answer.json())
```

The lines under `# try it` are not part of the API. A **TestClient** sends requests to your app without a network, so that you see the answer at once. On these pages every example ends like that. In a real project those lines live in a [test file](@api-testing).

To open the door for browsers, start the development server in the same folder:

```sh plain
$ fastapi dev main.py
```

Then open `http://127.0.0.1:8000/menu`. `127.0.0.1` is your own computer, and 8000 is the number of the door. The server watches your file and starts again each time you save it. Stop it with Ctrl+C.

Now open `http://127.0.0.1:8000/docs`. FastAPI has read your functions and built a page where you can try each one. You will come to love [that page](@api-docs).

## What the decorator does

`@app.get("/menu")` is a [decorator](@decorators) like any other. It takes your function, writes it into a list next to the path and the method, and hands the function back unchanged. You built the same thing yourself in [the mini framework](@project-framework).

```python run
from fastapi import FastAPI

app = FastAPI()


@app.get("/menu")
def read_menu():
    return {"chai": 15}


print(read_menu())          # still your ordinary function
for path, methods in app.openapi()["paths"].items():
    print(path, list(methods))
```

FastAPI calls such a function a **path operation**: one method on one path. The name of the function does not matter to the client. It matters to you, and it appears in the docs.

::: predict What does the second request get?
```python run
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/menu")
def read_menu():
    return ["chai", "coffee"]


client = TestClient(app)
print(client.get("/menu").json())
print(client.get("/Menu").status_code)
print(client.post("/menu").status_code)
```
---
`404`, because paths are compared letter by letter, and capital letters count. The third gets `405`: the door exists, but nobody hung a `POST` sign on it.
:::

::: trap The file has another name
```text
$ fastapi dev
Starting FastAPI in development mode

Could not find a default file to run, please provide an explicit path
```
Without a path, the command looks for a few usual names such as `main.py`, `app.py` or `app/main.py`. Say which file you mean, or write it down once in `pyproject.toml`:

```toml
[tool.fastapi]
entrypoint = "tea:app"
```

That reads: from the file `tea.py`, take the object `app`.
:::

::: note A free gift: HEAD
For each `GET` path, FastAPI also answers `HEAD`: the same status and headers, without the body. Programs use it to ask "is it there, and how big?".
:::

::: exercise Two doors
Add a second path, `/today`, that returns the drink of the day and its price. Ask both paths.
---
```python run file=main.py
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/menu")
def read_menu():
    return {"chai": 15, "coffee": 25}


@app.get("/today")
def read_today():
    return {"drink": "ginger chai", "price": 18}


# try it
client = TestClient(app)
for path in ["/menu", "/today"]:
    print(path, client.get(path).json())
```
:::

::: quiz What does your function have to return, so that the client receives JSON?
- [ ] A text that you built with `json.dumps`
- [x] Ordinary Python: a dict, a list, a number, a text
- [ ] A `Response` object in every case
---
FastAPI does the turning. If you return a text that is already JSON, it is turned a second time, and the client gets one long text in quotes.
:::

::: recap
- `app = FastAPI()` makes the app, `@app.get("/path")` hangs a function on a path.
- `fastapi dev main.py` starts a server that reloads when you save.
- `/docs` is a page made from your code, for trying things.
- Return ordinary Python, and FastAPI makes JSON.
- `TestClient` asks your app without a network.
:::
