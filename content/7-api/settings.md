---
title: Settings and secrets
lead: The same program runs on your laptop and on a server, with another database and another password. What differs between machines does not belong in the code.
docs: "Settings and environment variables | https://fastapi.tiangolo.com/advanced/settings/; Settings management | https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/"
---
::: strip
```scene alt="Ravi writes a password on the program and puts it on a public board. Tara is shocked."
ground(204); person(48,202,{who:'ravi',look:'r',pose:'give',mood:'happy',say:'Pushed!'}); paper(92,96,136,70,'app = FastAPI()\nKEY = "tiger7"',{size:13,hl:2}); person(272,202,{who:'tara',look:'l',mood:'oh',pose:'cheer',say:'Everyone\ncan read it!'})
```
A password in the code travels wherever the code goes, and it stays in the history for ever.

```scene alt="The program has a gap where the key belongs. Dev takes the key from a box called environment and puts it into the gap."
ground(204); paper(8,92,126,70,'app = FastAPI()\nKEY = ____',{size:12.5}); person(188,202,{who:'dev',look:'l',pose:'give',mood:'happy',say:'Here it is.'}); key(88,127,1); box(228,112,86,48,'KEY=tiger7',{fill:'y',mono:true,size:12}); text(271,102,'environment',{size:14})
```
Leave a gap in the code. The machine fills it from its **environment** when the program starts.

```scene alt="Two machines, laptop and server, run the same program, each with its own small box of settings."
ground(204); laptop(78,150,'tea',{w:80,h:50}); laptop(238,150,'tea',{w:80,h:50}); table(30,204,100,{h:50}); table(190,204,100,{h:50}); box(48,56,62,28,'test.db',{fill:'g',mono:true,size:12.5}); box(204,56,70,28,'shop.db',{fill:'r',mono:true,size:12.5}); text(78,222,'laptop',{size:14}); text(238,222,'server',{size:14})
```
One program, two machines, two sets of values.
:::

## A class for the settings

An **environment variable** is a name with a text that the operating system hands to a program when it starts. The package `pydantic-settings` reads them into a class and checks them like any other data.

```sh plain
$ python -m pip install pydantic-settings
```

```python run type file=settings.py
import os

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    stall_name: str = "Tea stall"
    max_cups: int = Field(default=20, ge=1)
    api_key: SecretStr


# try it: these two lines play the operating system
os.environ["MAX_CUPS"] = "8"
os.environ["API_KEY"] = "tiger7"

settings = Settings()
print(settings)
print(settings.max_cups + 1)
print(settings.api_key.get_secret_value())
```

The field `max_cups` looks for `MAX_CUPS`; capital letters do not matter. The text `"8"` became the number 8. `stall_name` was not set, so its default counts.

`SecretStr` hides its text behind stars when it is printed. That way it does not end up in your log by accident. Only `.get_secret_value()` shows it.

## A file for your laptop

Setting ten variables by hand is tedious. For your own machine, write them into a file called `.env`:

```python run
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

Path(".env").write_text('MAX_CUPS=12\nDATABASE_URL="sqlite:///test.db"\n')


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    max_cups: int = 20
    database_url: str


print(Settings())
```

::: trap The file must never reach GitHub
Write `.env` into `.gitignore` **before** the first commit. Add a file `.env.example` with the names and made-up values, so that others know what they need. If a secret was pushed once, deleting the file is not enough, because the history keeps it. Make a new secret and switch the old one off.
:::

If a value stands in both places, the real environment wins over the file. A name in `.env` that your class does not know is an error, which catches typing mistakes. Add `extra="ignore"` to the `SettingsConfigDict` if other programs share the file.

## Hand them to your functions

Make the settings a [dependency](@dependencies). With `@lru_cache` ([functools](@functools)) the class is read only once, and tests can still swap it.

```python run file=main.py
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    max_cups: int = 20


@lru_cache
def get_settings() -> Settings:
    return Settings()


SettingsDep = Annotated[Settings, Depends(get_settings)]
app = FastAPI()


@app.post("/orders")
def add_order(cups: int, settings: SettingsDep):
    if cups > settings.max_cups:
        raise HTTPException(status_code=400, detail=f"At most {settings.max_cups}")
    return {"cups": cups}


# try it
from fastapi.testclient import TestClient

client = TestClient(app)
print(client.post("/orders?cups=15").status_code)

app.dependency_overrides[get_settings] = lambda: Settings(max_cups=3)
answer = client.post("/orders?cups=15")
print(answer.status_code, answer.json())
```

::: predict A setting without a default is missing. When do you find out?
```python run
from pydantic import ValidationError
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str


try:
    settings = Settings()
    print("the server starts")
except ValidationError as e:
    print(e)
```
---
When the settings are created, so before "the server starts". That is good news. A missing password should stop the program at once, and not at the first order on a Friday evening. That is why many apps also call `get_settings()` once at start.
:::

::: exercise Closed for today
Add a setting `is_open: bool` with the default `True`. `GET /` answers 503 with "Closed today" if it is off. Try both with `os.environ`.
---
```python run file=main.py
import os
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    is_open: bool = True


app = FastAPI()


def get_settings() -> Settings:
    return Settings()


@app.get("/")
def home(settings: Annotated[Settings, Depends(get_settings)]):
    if not settings.is_open:
        raise HTTPException(status_code=503, detail="Closed today")
    return "Welcome"


# try it
client = TestClient(app)
print(client.get("/").json())
os.environ["IS_OPEN"] = "no"
print(client.get("/").json())
```
Here `@lru_cache` is left out on purpose. With it, the second request would still see the old value.
:::

::: quiz Which of these belongs in the settings, and not in the code?
- [ ] The path `/drinks`
- [ ] The rule that a price is above 0
- [x] The address of the database
---
Ask: does it differ between my laptop and the server, or must nobody see it? The address of the database is both. The other two are the same everywhere.
:::

::: recap
- What differs between machines, and every secret, lives outside the code.
- `BaseSettings` reads environment variables, converts and checks them.
- `.env` is for your own machine and stays out of git.
- `SecretStr` keeps a secret out of prints and logs.
- `get_settings` as a dependency with `@lru_cache` is read once and easy to swap in tests.
:::
