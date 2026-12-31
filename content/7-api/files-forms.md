---
title: Forms and uploads
lead: Not everything arrives as JSON. Web forms send fields, people send photos, and a careless server lets a stranger choose where the file lands.
docs: "Request files | https://fastapi.tiangolo.com/tutorial/request-files/; Request body limits | https://fastapi.tiangolo.com/advanced/request-body-limits/"
---
::: strip
```scene alt="Meera gives Py a paper form with two filled lines and a photo clipped to it."
ground(204); person(52,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); paper(96,92,92,84,'name: Meera\ncups: 2',{size:11}); box(158,136,42,34,'photo',{fill:'b',size:13}); person(258,202,{who:'py',look:'l',pose:'give',say:'A form and\na file.'})
```
A form is a list of fields. A form that also carries files is sent in parts, called **multipart**.

```scene alt="A box larger than the door stands outside. Tara measures it and says too big."
ground(204); box(24,72,116,130,'5 GB',{size:24,fill:'r'}); person(196,202,{who:'tara',look:'l',pose:'stop',say:'413, too big.'}); door(284,204,{w:36,open:false})
```
Decide how much you accept **before** somebody sends you a film.

```scene alt="Ravi hands over a file whose name is a path into the system folder. Py puts it into a drawer under a number instead."
ground(204); const r=person(44,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); box(66,84,104,28,'../../etc/x',{mono:true,size:13,fill:'r'}); person(206,202,{who:'py',look:'r',pose:'give',mood:'happy'}); cabinet(246,118,[['4f1c','g'],'8a02','c77e'],{w:62,rh:27,size:13}); arrow([122,120],[122,152],{c:'r'}); cross(122,166,8)
```
The name of the file comes from the visitor. Never use it as a place on your disk.
:::

## Fields of a form

`Form()` reads fields the way `Body` reads JSON. The nicest way is one Pydantic model for the whole form.

```python run type local file=main.py hl=11-14,18
from typing import Annotated

from fastapi import FastAPI, Form
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()


class OrderForm(BaseModel):
    name: str = Field(min_length=2)
    drink: str
    cups: int = Field(default=1, ge=1, le=10)
    takeaway: bool = False       # an empty checkbox sends nothing at all


@app.post("/orders")
def create_order(form: Annotated[OrderForm, Form()]) -> OrderForm:
    return form


# try it
client = TestClient(app)
print(client.post("/orders", data={"name": "Meera", "drink": "chai"}).json())
wrong = {"name": "M", "drink": "chai", "cups": "20"}
answer = client.post("/orders", data=wrong)
print(answer.status_code)
for error in answer.json()["detail"]:
    print(error["loc"], error["msg"])
```

A form only carries text. `"20"` was read as the number 20 because the model says `int`, and 20 is more than 10.

## Receive a file

`UploadFile` is an open file, not a pile of bytes. FastAPI has received all of it before your function starts: small ones wait in memory, large ones in a temporary file on the disk. Read it in pieces, so that a large one never fills your memory.

```python run local file=upload.py hl=16,17,21,24,25
import tempfile
import uuid
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.testclient import TestClient

app = FastAPI(max_body_size=1024 * 1024)            # 1 MiB for everything
FOLDER = Path(tempfile.mkdtemp())
KINDS = {b"\x89PNG\r\n\x1a\n": ".png", b"\xff\xd8\xff": ".jpg"}


@app.post("/photos", status_code=201)
def save_photo(photo: UploadFile) -> dict[str, str | int]:
    start = photo.file.read(8)
    ends = [end for sign, end in KINDS.items() if start.startswith(sign)]
    if not ends:
        raise HTTPException(415, "Only PNG and JPEG photos")
    photo.file.seek(0)

    name = uuid.uuid4().hex + ends[0]                  # our name, not theirs
    size = 0
    with open(FOLDER / name, "wb") as target:
        while piece := photo.file.read(64 * 1024):
            size += target.write(piece)
    return {"their_name": photo.filename or "", "our_name_length": len(name),
            "size": size}


# try it
client = TestClient(app)
png = b"\x89PNG\r\n\x1a\n" + b"0" * 200
script = b"import os"
film = png + b"0" * 2_000_000
for name, data in [("cup.png", png), ("../../cup.png", png),
                   ("cup.png", script), ("film.png", film)]:
    files = {"photo": (name, data, "image/png")}
    answer = client.post("/photos", files=files)
    print(answer.status_code, answer.text)
```

Read the four answers slowly. The third file **said** it was `cup.png` of type `image/png`, and both were lies. Only its first bytes told the truth. The fourth was stopped by `max_body_size` with a 413 before your function saw it.

::: trap Their name on your disk
```python run
from pathlib import Path

folder = Path("/srv/tea/uploads")
for name in ["cup.png", "../../../etc/cron.d/job", "/home/dev/.ssh/keys"]:
    print((folder / name).resolve())
```
Two dots climb out of the folder, and a name that starts with `/` ignores the folder altogether. A stranger could overwrite your own files. Invent the name yourself, and keep theirs only as text to show.
:::

## Limits

Without a limit, FastAPI reads as much as somebody sends. Set a small one for the app and a larger one only where it is needed:

```python run local
from fastapi import APIRouter, FastAPI, UploadFile
from fastapi.testclient import TestClient

app = FastAPI(max_body_size=100_000, form_limits={"max_files": 2})
photos = APIRouter(prefix="/photos", max_body_size=5_000_000)

@app.post("/notes")
def note(text: dict) -> dict:
    return {"ok": True}

@photos.post("/")
def upload(files: list[UploadFile]) -> list[int | None]:
    return [f.size for f in files]

app.include_router(photos)
client = TestClient(app)
print(client.post("/notes", json={"text": "x" * 200_000}).status_code)
two = [("files", (f"{n}.png", b"0" * 200_000)) for n in range(2)]
print(client.post("/photos/", files=two).json())
three = two + [("files", ("3.png", b"0"))]
print(client.post("/photos/", files=three).status_code)
```

`max_body_size` counts all bytes of a request, and the limit closest to the path wins. `form_limits` counts parts: `max_fields`, `max_files`, and `max_part_size` for one text field.

::: exercise Count the lines
Write `POST /menu` that takes a text file with one drink per line and returns how many lines it has, without loading the file into memory at once. A file object can be looped over line by line.
---
```python run local
from fastapi import FastAPI, UploadFile
from fastapi.testclient import TestClient

app = FastAPI()

@app.post("/menu")
def count(menu: UploadFile) -> dict[str, int]:
    return {"drinks": sum(1 for line in menu.file if line.strip())}

data = "masala chai\nfilter coffee\n\nlemon tea\n".encode()
files = {"menu": ("menu.txt", data)}
print(TestClient(app).post("/menu", files=files).json())
```
The lines are `bytes` here, not text. For counting, that does not matter.
:::

::: quiz How can you be fairly sure that an upload is a PNG?
- [ ] Its name ends in `.png`
- [ ] Its content type says `image/png`
- [x] Its first bytes are the signature of a PNG
---
Name and type are only claims by the sender. Even the right first bytes do not make a file harmless: never run it, keep it outside your code folder, and let an image library open it if you must be certain.
:::

::: recap
- `Annotated[Model, Form()]` reads a whole form, checked like any model.
- `UploadFile` is an open file. Read it in pieces.
- Name, extension and content type come from the visitor. Trust none of them.
- Set `max_body_size` for the app, and more only where it is needed.
:::
