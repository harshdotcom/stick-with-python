---
title: Tokens
lead: Typing a password for every request would be madness. After the login, the server hands out a signed slip of paper, and the slip does the talking.
docs: "OAuth2 with JWT tokens | https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/; PyJWT usage | https://pyjwt.readthedocs.io/en/stable/usage.html"
---
::: strip
```scene alt="Zoya says her password once at the desk, and Tara hands her a slip of paper with a stamp."
ground(204); person(52,202,{who:'zoya',look:'r',pose:'give',mood:'happy',say:'My password.'}); const t=person(258,202,{who:'tara',look:'l',pose:'give'}); paper(142,92,60,64,2); ring(184,138,11,11,{fill:'r'}); text(172,82,'your slip',{size:14})
```
Login, once. The server checks the password and writes a **token**: who you are, until when, and a stamp.

```scene alt="Later Zoya shows only the slip. Py looks at the stamp and lets her in without opening the cabinet."
ground(204); const z=person(50,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); paper(88,112,44,48,1); ring(118,146,9,9,{fill:'r'}); person(196,202,{who:'py',look:'l',pose:'point',mood:'happy',say:'The stamp\nis ours.'}); door(284,204,{open:true,w:36})
```
Every later request shows the slip. The server only looks at the stamp and the date.

```scene alt="Ravi changed the name on his slip to admin. The stamp no longer fits, and Py refuses."
ground(204); person(48,202,{who:'ravi',look:'r',pose:'give',mood:'worried'}); paper(84,106,62,56,'admin',{size:13,hl:1}); ring(132,148,9,9,{fill:'r'}); cross(132,148,8); person(250,202,{who:'py',look:'l',pose:'stop',mood:'angry',say:'You changed it.'})
```
Change one letter, and the stamp does not fit any more.
:::

## Make one by hand

The most common slip is a **JWT**, a JSON Web Token. It has three parts with dots between them: header, payload, signature. You can build it with the standard library.

```python run type vary file=by_hand.py
import base64
import hashlib
import hmac
import json

SECRET = b"a long random key that only the server knows"


def pack(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def sign(text: str) -> str:
    return pack(hmac.digest(SECRET, text.encode(), hashlib.sha256))


def make(payload: dict) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    parts = [pack(json.dumps(p).encode()) for p in (header, payload)]
    body = ".".join(parts)
    return body + "." + sign(body)


token = make({"sub": "zoya"})
for part in token.split("."):
    print(part)

body, _, signature = token.rpartition(".")
print("real:  ", hmac.compare_digest(signature, sign(body)))
forged = make({"sub": "admin"}).rpartition(".")[0]
print("forged:", hmac.compare_digest(signature, sign(forged)))
```

The signature is a hash of the first two parts **and** the secret. Anyone can change the payload. Nobody without the secret can make the signature that fits it.

::: predict The token looks like nonsense. Is the payload secret?
```python run
import base64

part = "eyJzdWIiOiAiem95YSJ9"
print(base64.urlsafe_b64decode(part))
```
---
No. Base64 is only another way to write letters down. Everyone who holds a token can read it. It is **signed**, not hidden. So a token never contains a password, a phone number or anything else you would not print on a postcard.
:::

## The real thing in FastAPI

PyJWT (`pip install pyjwt`) does the packing and the checks. `OAuth2PasswordBearer` finds the token in the `Authorization: Bearer ...` header, and it gives the page `/docs` its Authorize button.

```python run local file=main.py hl=26,27,28,33,46
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.testclient import TestClient
from pwdlib import PasswordHash
from pydantic import BaseModel

SECRET_KEY = "only for this page, a real one comes from the settings"
password_hash = PasswordHash.recommended()
accounts = {"zoya": password_hash.hash("monsoon in july")}
DUMMY = password_hash.hash("nobody has this one")

app = FastAPI()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


def make_token(name: str, minutes: int = 30) -> str:
    end = datetime.now(UTC) + timedelta(minutes=minutes)
    payload = {"sub": name, "exp": end}
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def current_name(token: Annotated[str, Depends(oauth2_scheme)]) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        headers = {"WWW-Authenticate": "Bearer"}
        raise HTTPException(401, "Please log in", headers=headers) from None
    return payload["sub"]


@app.post("/token")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]) -> Token:
    stored = accounts.get(form.username, DUMMY)
    correct = password_hash.verify(form.password, stored)
    if form.username not in accounts or not correct:
        raise HTTPException(401, "Incorrect username or password")
    return Token(access_token=make_token(form.username))


@app.get("/me")
def me(name: Annotated[str, Depends(current_name)]) -> dict[str, str]:
    return {"name": name}


# try it
client = TestClient(app)
form = {"username": "zoya", "password": "monsoon in july"}
token = client.post("/token", data=form).json()["access_token"]
slips = {"good": token, "too old": make_token("zoya", minutes=-1),
         "changed": token[:-4] + "aaaa"}
for what, value in slips.items():
    answer = client.get("/me", headers={"Authorization": f"Bearer {value}"})
    print(f"{what:8}", answer.status_code, answer.json())
print("none    ", client.get("/me").status_code)
```

`sub`, the subject, says who. `exp` says until when, and PyJWT refuses the token after that by itself. The login sends a **form**, not JSON, because the OAuth2 rules say so. `Depends()` with empty brackets uses the type beside it, `OAuth2PasswordRequestForm`, as the helper that reads this form.

::: trap Who chooses the algorithm?
The header of the token names an algorithm, and the header comes from the visitor. A server that believes it can be tricked: `none` means "no signature at all". That is why you pass a fixed list, `algorithms=["HS256"]`.

```python run local
import jwt

key = "the real key of the server, long enough"
forged = jwt.encode({"sub": "admin"}, None, algorithm="none")
try:
    jwt.decode(forged, key, algorithms=["HS256"])
except jwt.InvalidTokenError as error:
    print(type(error).__name__, "-", error)
```
Never take that list from the token itself.
:::

::: note A slip cannot be taken back
The server keeps no list of tokens, so a stolen one works until it ends. Keep the life short, often 5 to 30 minutes. If "log out everywhere" must work at once, give every user a version number in the database, put it into the token, and compare the two at each request. Raise the number, and all old slips stop working.
:::

::: exercise How long is it still good?
Read a token without checking it, only to look inside, and print the seconds that are left. PyJWT does this with `options={"verify_signature": False}`.
---
```python run local
from datetime import UTC, datetime, timedelta
import jwt

key = "a key for this exercise, 32 bytes or more"
end = datetime.now(UTC) + timedelta(minutes=5)
token = jwt.encode({"sub": "om", "exp": end}, key)
inside = jwt.decode(token, options={"verify_signature": False})
left = inside["exp"] - datetime.now(UTC).timestamp()
print(inside["sub"], 290 < left <= 300)
```
Fine for curiosity, never for a decision. Without the signature, those are only claims by a stranger.
:::

::: quiz Someone copies a token from Zoya's laptop. What can they do?
- [ ] Nothing, it only works on her laptop
- [x] Everything Zoya can do, until the token ends
- [ ] Read her password
---
Whoever holds the slip is let in. So send it only over HTTPS, keep it out of web addresses and logs, and keep its life short.
:::

::: recap
- After one login, a signed token stands in for the password.
- A JWT is header, payload and signature. Everybody can read it, only the server can sign it.
- `exp` ends it. `algorithms=[...]` is your list, never the visitor's.
- A stolen token works until it ends, so keep it short-lived.
:::
