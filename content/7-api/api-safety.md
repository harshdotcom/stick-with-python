---
title: A safety checklist
lead: Attackers rarely break locks. They walk through doors that somebody left open. Here are the ten doors that people forget most often in APIs.
docs: "OWASP API Security Top 10 | https://api-security.owasp.org/editions/2023/en/0x11-t10/; OpenTelemetry in FastAPI | https://fastapi.tiangolo.com/advanced/opentelemetry/"
---
::: strip
```scene alt="Ravi walks past a heavily locked front door to an open side door. Tara guards only the front."
ground(204); door(62,204,{w:50}); lock(62,130,1.1); lock(62,166,1.1); person(118,202,{who:'tara',look:'l',mood:'happy'}); door(262,204,{open:true,w:40}); person(196,202,{who:'ravi',look:'r',walk:true,mood:'happy',say:'How kind.'})
```
Two locks at the front help nobody if the side door is open.

```scene alt="Py hands Zoya her order, but the paper also shows the password hash and the price the shop paid."
ground(204); person(50,202,{who:'zoya',look:'r',pose:'give',mood:'oh'}); paper(94,82,112,92,'chai, 2 cups\nhash: $x9K..\ncost: 4.10',{size:12,hl:2}); person(264,202,{who:'py',look:'l',pose:'give',mood:'happy',say:'All I know.'})
```
Send only what this guest should see. Your database knows more than that.

```scene alt="Ravi shouts one hundred orders at once. Tara counts and lets only five through."
ground(204); person(60,202,{who:'ravi',look:'r',pose:'cheer',mood:'angry',say:'1, 2, 3, 4 ...\n... 100!'}); person(206,202,{who:'tara',look:'l',pose:'stop',say:'Five a minute.'}); text(284,150,'429',{size:20,mono:true,c:'r'})
```
Count, and say stop. Otherwise one person can use up everything.
:::

## The ten, in plain words

OWASP, a non-profit for software security, collects what goes wrong in real APIs. This is their list for APIs, the edition of 2023.

| | The door | Ask yourself |
| --- | --- | --- |
| 1 | Broken object level authorization | Is order 8 really **theirs**? See [permissions](@permissions). |
| 2 | Broken authentication | Slow hashes, short-lived tokens, one answer for all login errors? |
| 3 | Broken object property level authorization | Can they read or write a **field** that is not theirs? |
| 4 | Unrestricted resource consumption | Is there a limit for size, count and speed? |
| 5 | Broken function level authorization | Does every staff path check for staff? |
| 6 | Unrestricted access to sensitive business flows | Could a script buy all tickets in a second? |
| 7 | Server side request forgery | Do we open an address that a guest gave us? |
| 8 | Security misconfiguration | Debug off, CORS narrow, versions fresh? |
| 9 | Improper inventory management | Is an old test version still online? |
| 10 | Unsafe consumption of APIs | Do we check what other services send us? |

Most of these holes need no clever trick. They only need somebody who asks. We look at three that hide well.

## Fields that nobody checked

::: predict Zoya sends one field too many. What does the shop store?
```python run local file=main.py
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
user = {"name": "zoya", "city": "Pune", "role": "guest", "hash": "$x9Kq"}

@app.patch("/me")
def change_me(changes: dict) -> dict:
    user.update(changes)
    return user

client = TestClient(app)
print(client.patch("/me", json={"city": "Goa", "role": "staff"}).json())
```
---
Zoya is staff now, and she can read her hash as well. Door 3 stood open in both directions: any field could be written, and all fields came back.
:::

Two small models close it, one for what comes in and one for what goes out:

```python run type local hl=8-10,12-14,18-19
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

app = FastAPI()
user = {"name": "zoya", "city": "Pune", "role": "guest", "hash": "$x9Kq"}

class Changes(BaseModel):
    model_config = ConfigDict(extra="forbid")
    city: str | None = None

class Me(BaseModel):
    name: str
    city: str

@app.patch("/me", response_model=Me)
def change_me(changes: Changes) -> dict:
    user.update(changes.model_dump(exclude_unset=True))
    return user

client = TestClient(app)
print(client.patch("/me", json={"city": "Goa"}).json())
answer = client.patch("/me", json={"city": "Goa", "role": "staff"})
print(answer.status_code, answer.json()["detail"][0]["msg"])
```

## Too much, too fast

Limits for the size you know from [uploads](@files-forms). A limit for the **speed** counts requests per visitor in a window of time:

```python run local vary
import time
from collections import defaultdict, deque

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.testclient import TestClient

app = FastAPI()
seen: dict[str, deque[float]] = defaultdict(deque)

def five_a_minute(request: Request) -> None:
    who, now = request.client.host, time.monotonic()
    times = seen[who]
    while times and now - times[0] > 60:
        times.popleft()
    if len(times) >= 5:
        wait = str(int(60 - (now - times[0])) + 1)
        raise HTTPException(429, "Too many tries", {"Retry-After": wait})
    times.append(now)

@app.post("/token", dependencies=[Depends(five_a_minute)])
def login() -> dict[str, bool]:
    return {"ok": False}

client = TestClient(app)
answers = [client.post("/token") for _ in range(7)]
print([a.status_code for a in answers])
print("try again in", answers[-1].headers["retry-after"], "seconds")
```

This one lives in the memory of a single process and is good for learning. In real life the [proxy](@deploy) in front of the app counts, or a shared store such as Redis. Protect the login first, and everything that costs you money.

## Addresses from strangers

"Give us the address of your photo, and we fetch it." Now a stranger decides where **your server** goes, and it can reach places that the stranger cannot: the database, the router, the control address of the cloud. This is door 7, server side request forgery.

```python run
from urllib.parse import urlsplit

ALLOWED = {"images.teastall.in"}

def may_fetch(address: str) -> bool:
    parts = urlsplit(address)
    return parts.scheme == "https" and parts.hostname in ALLOWED

for address in ["https://images.teastall.in/cup.png",
                "http://169.254.169.254/latest/meta-data",
                "https://images.teastall.in@evil.example/cup.png",
                "file:///etc/passwd"]:
    print(may_fetch(address), address)
```

A list of what **is** allowed is safer than a list of what is not. Look at the third address: everything before the `@` is only a user name. Do not follow redirects either, because they can lead anywhere.

::: trap Hiding is not locking
Turning off `/docs` in production, or giving a path a strange name, keeps nobody out who really looks. Do it if you like tidiness, but every path must be safe for somebody who has read your whole documentation.
:::

::: note See what happens
You cannot react to what you do not see. FastAPI records requests, times and errors in the open format **OpenTelemetry**. With `fastapi[standard]` it is enough to set `FASTAPI_OTEL_AUTO_CONFIGURE=true`, a service name and the address of a collector. Watch the number of 401, 403 and 429 answers. A sudden mountain of them is a visitor trying doors.
:::

::: exercise Find four open doors
```python plain
app = FastAPI(debug=True)

@app.get("/users/{user_id}")
def read_user(user_id: int, session: SessionDep):
    return session.get(User, user_id)

@app.delete("/drinks/{drink_id}")
def delete_drink(drink_id: int, user: CurrentUser, session: SessionDep):
    ...
```
---
1. `debug=True` shows your code to every visitor after an error (door 8). 2. `read_user` asks nobody who they are (2). 3. It returns the whole row, with the hash and everything else (3), and for any id (1). 4. `delete_drink` wants a user, but not a **staff** user (5).
:::

::: quiz Where is the best place for a rule such as "only staff may delete drinks"?
- [ ] In the web page: hide the button
- [x] In the API, as a dependency on the path
- [ ] In the documentation
---
Anyone can call the API without your page. Hide the button too, but only to be friendly.
:::

::: recap
- Check the person, the function, the object and the field.
- One model for input with `extra="forbid"`, another one for output.
- Limit size, count and speed.
- Fetch only from hosts on your own list.
- Every path must be safe for a visitor who knows everything about it.
:::
