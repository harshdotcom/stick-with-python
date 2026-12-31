---
title: Passwords
lead: You never need to know a password. You only need to check, later, that someone typed the same one again.
docs: "OAuth2 with password and hashing | https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/; OWASP Password Storage | https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"
---
::: strip
```scene alt="Ravi, a thief in this scene, opens a cabinet in which passwords are written in plain letters."
ground(204); cabinet(26,92,['asha: chai123',['zoya: monsoon','r'],'om: om2018'],{w:142,rh:32,size:14}); person(238,202,{who:'ravi',look:'l',pose:'point',mood:'happy',say:'I can read\nthem all.'})
```
Plain passwords in a table. One leak, and every account is open, here and wherever people used the same password again.

```scene alt="A password goes into a machine called hash and scrambled letters come out. The way back is crossed out."
box(8,82,76,32,'chai123',{mono:true,size:14,fill:'y'}); machine(120,66,72,64,'hash'); box(228,82,84,32,'$x9Kq..',{mono:true,size:14,fill:'g'}); arrow([86,98],[103,98]); arrow([209,98],[226,98]); arrow([262,162],[60,162],{c:'r',dash:true}); cross(160,162,10); text(160,196,'there is no way back',{size:15})
```
A **hash** is a one-way scrambler. You store what comes out and throw away what went in.

```scene alt="Tara the guard scrambles the typed password again and compares it with the stored one. They match."
ground(204); person(54,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'chai123',smono:true}); person(256,202,{who:'tara',look:'l',pose:'hold',mood:'happy',say:'Same result.'}); box(112,96,86,28,'$x9Kq..',{mono:true,size:14,fill:'g'}); box(112,134,86,28,'$x9Kq..',{mono:true,size:14}); text(155,88,'typed now',{size:13,c:'soft'}); text(155,178,'stored',{size:13,c:'soft'})
```
At login you scramble again and compare. Nobody has to know the password.
:::

## Hash and verify

The package `pwdlib` (`pip install "pwdlib[argon2]"`) brings **Argon2**, a hash made for passwords.

```python run type vary local file=hashes.py
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

first = password_hash.hash("chai123")
second = password_hash.hash("chai123")
print(first)
print(second)
print("same text?   ", first == second)
print("right one?   ", password_hash.verify("chai123", first))
print("wrong one?   ", password_hash.verify("chai124", first))
```

The same password gave two different texts. Each hash gets its own random **salt**, stored inside the text, so a thief cannot see that two people chose the same password, nor use a ready-made list of answers. `verify` reads the salt from the stored text and does the work again.

The text also says how hard the work was: `m=65536` is 64 MiB of memory and `t=3` is three rounds. That cost is on purpose.

::: predict SHA-256 is also a one-way hash. Why not use it?
```python run vary local
import hashlib
import time
from pwdlib import PasswordHash

start = time.perf_counter()
for n in range(100_000):
    hashlib.sha256(str(n).encode()).hexdigest()
fast = (time.perf_counter() - start) / 100_000

password_hash = PasswordHash.recommended()
start = time.perf_counter()
password_hash.hash("chai123")
slow = time.perf_counter() - start

print(f"one SHA-256: {fast * 1_000_000:.1f} microseconds")
print(f"one Argon2:  {slow * 1000:.0f} milliseconds")
```
---
Because it is **fast**. A thief with your table tries millions of common passwords each second. Argon2 makes every single guess slow and hungry for memory. You pay that price once per login. The thief pays it for every guess.
:::

## A login that gives nothing away

```python run local file=main.py hl=13,25,27
from typing import Annotated

from fastapi import FastAPI, Form, HTTPException
from fastapi.testclient import TestClient
from pwdlib import PasswordHash
from pydantic import BaseModel

app = FastAPI()
password_hash = PasswordHash.recommended()

# In a real app these rows live in the database.
accounts = {"asha": password_hash.hash("chai123")}
DUMMY = password_hash.hash("nobody has this one")


class Login(BaseModel):
    username: str
    password: str


@app.post("/login")
def login(form: Annotated[Login, Form()]) -> dict[str, str]:
    stored = accounts.get(form.username)
    # Unknown name? Do the slow work anyway, against a dummy.
    correct = password_hash.verify(form.password, stored or DUMMY)
    if stored is None or not correct:
        raise HTTPException(401, "Incorrect username or password")
    return {"hello": form.username}


# try it
client = TestClient(app)
for name, word in [("asha", "chai123"), ("asha", "tea"), ("nobody", "tea")]:
    answer = client.post("/login", data={"username": name, "password": word})
    print(answer.status_code, answer.json())
```

Two details matter here.

- **One message for both mistakes.** "No such user" would tell a stranger which names exist.
- **The same time for both mistakes.** Without the dummy, an unknown name would be answered at once, and a known one after the slow hash. A stopwatch would give the names away.

The function is a plain `def`, so FastAPI runs this slow work in a thread and the server keeps answering others. [Async or def](@async-or-def) shows what happens otherwise.

::: trap The password in the log
A line like `print(form)` during debugging writes passwords into a log file that many people can read, and that backups keep for years. Log **that** a login failed, when, and for which account id. Never log what was typed. Pydantic can help: a field of type `SecretStr` prints as stars.

```python run local
from pydantic import BaseModel, SecretStr

class Login(BaseModel):
    username: str
    password: SecretStr

form = Login(username="asha", password="chai123")
print(form)
print(len(form.password.get_secret_value()))
```
:::

::: exercise Set a new password
Write `change(accounts, name, old, new)`. It checks the old password, refuses a new one with fewer than 12 characters, and stores the new hash. It returns a short text that says what happened.
---
```python run local
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()
accounts = {"om": password_hash.hash("om likes long walks")}

def change(accounts, name, old, new):
    if not password_hash.verify(old, accounts[name]):
        return "the old password is wrong"
    if len(new) < 12:
        return "too short"
    accounts[name] = password_hash.hash(new)
    return "changed"

print(change(accounts, "om", "guess", "a much longer secret"))
print(change(accounts, "om", "om likes long walks", "short"))
print(change(accounts, "om", "om likes long walks", "a much longer secret"))
print(password_hash.verify("a much longer secret", accounts["om"]))
```
Length helps more than strange signs. A sentence is easy to remember and hard to guess.
:::

::: quiz A user writes: "I forgot my password, please mail it to me." What can you do?
- [ ] Look it up in the table and send it
- [ ] Run the hash backwards
- [x] Send a link with which they set a new one
---
You do not have the password, and that is the point. A site that can mail you your old password stores it in a readable form.
:::

::: recap
- Store a hash, never a password.
- Use a slow password hash such as Argon2, not SHA-256.
- The salt inside each hash makes equal passwords look different.
- Answer a wrong name and a wrong password in the same way and in the same time.
- Passwords never go into logs.
:::
