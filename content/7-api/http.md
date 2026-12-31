---
title: How the web talks
lead: A browser asks, a server answers. The question and the answer are short pieces of text, and you can read every word of them.
docs: "An overview of HTTP | https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview; http.server | https://docs.python.org/3/library/http.server.html"
---
::: strip
```scene alt="Zoya, the client, asks for one chai. Ravi the waiter writes the order on a slip that says GET /drinks/chai."
ground(196); person(66,194,{who:'zoya',look:'r',pose:'point',mood:'happy',say:'One chai, please.',label:'client'}); const r=person(250,194,{who:'ravi',look:'l',pose:'hold',label:'waiter'}); held(r,'GET /drinks/chai',{w:134,h:26,fill:'w',size:12.5,dx:-34,dy:6})
```
A guest orders. The waiter writes a short slip: **what to do** and **with what**. That slip is a **request**.

```scene alt="Ravi hands the slip through the kitchen window to Py, who cooks."
ground(204); const r=person(64,202,{who:'ravi',look:'r',pose:'give'}); held(r,'GET',{fill:'w',dx:8}); box(150,84,150,82,'',{fill:'s'}); person(236,202,{who:'py',look:'l',pose:'give',mood:'happy',say:'Chai? Coming.'}); path('M142 166H308V174H142Z',{fill:'w'}); text(226,222,'the kitchen: your server',{size:14})
```
The kitchen reads the slip and does the work. The guest never sees the kitchen.

```scene alt="Ravi comes back to Zoya with a tray. On it a cup of chai and a note that says 200 OK."
ground(196); person(256,194,{who:'zoya',look:'l',mood:'happy',pose:'give',say:'Thank you!',label:'client'}); const r=person(92,194,{who:'ravi',look:'r',pose:'give',mood:'happy',label:'waiter'}); box(124,122,92,5,'',{fill:'k',r:1}); box(128,96,34,26,'chai',{fill:'y',size:13}); box(164,98,50,24,'200 OK',{fill:'g',mono:true,size:12})
```
The answer comes back with a number, 200 for "all fine", and the thing itself. That is a **response**.
:::

## One request, one response

Your phone, a browser or another program is the **client**. The program that waits for questions is the **server**. The rules for the slips are called **HTTP**. The server never speaks first.

In HTTP/1.1, the version we read here, a request is text. (Newer versions pack the same parts more tightly.) The first line holds the **method** (what to do) and the **path** (with what). Then come **headers**, which are extra notes as `Name: value`. An empty line ends them.

```http
GET /drinks/chai HTTP/1.1
Host: tea.example
Accept: application/json

```

This program is both sides at once: a tiny server, and a client that sends such a text and prints exactly what comes back. The server runs in a thread of its own. `daemon=True` means that this thread does not keep the program alive.

```python run type vary local
import socket
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer


class Kitchen(BaseHTTPRequestHandler):
    def do_GET(self):
        body = b'{"name": "chai", "price": 15}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


server = HTTPServer(("127.0.0.1", 0), Kitchen)
threading.Thread(target=server.serve_forever, daemon=True).start()

with socket.create_connection(server.server_address) as line:
    line.sendall(b"GET /drinks/chai HTTP/1.1\r\nHost: tea.example\r\n\r\n")
    with line.makefile("rb") as reply:
        print(reply.read().decode())
server.shutdown()
```

Read the answer from the top. The first line holds the **status code**. Then headers again: `Content-Type` says how to read the rest. After the empty line comes the **body**, here in [JSON](@json-csv).

That is the heart of the web. FastAPI writes and reads these texts for you, so that you only write the kitchen.

## The verbs

The method says what kind of thing you want. The path says which thing.

| Method | Means | At the tea stall |
| --- | --- | --- |
| `GET` | show me | the menu, one drink |
| `POST` | take this new thing | a new order |
| `PUT` | replace it completely | a new menu card |
| `PATCH` | change a part of it | only the price |
| `DELETE` | take it away | cancel the order |

A `GET` only looks. It must never change anything, because browsers, search engines and caches repeat a `GET` whenever they like.

## The numbers

```scene w=640 h=200 alt="Four signs: 2xx fine with a happy Meera, 3xx look over there with Dev, 4xx your slip is wrong with a worried Zoya, 5xx our kitchen broke with a dizzy Py."
ground(182); [['2xx','fine','g','meera','happy'],['3xx','look over there','b','dev','calm'],['4xx','your slip is wrong','y','zoya','worried'],['5xx','our kitchen broke','r','py','dizzy']].forEach(([n,t,c,who,m],i)=>{ const x=44+i*156; person(x,180,{who,mood:m,k:.92,look:who=='py'?'l':undefined}); box(x+30,66,62,32,n,{fill:c,mono:true,size:17}); text(x+34,122,t.replace(' slip',' slip\n').replace(' over',' \nover').replace(' kitchen',' kitchen\n'),{anchor:'start',size:14}) })
```

The first digit tells who has to act. **4** means that the client must change something. **5** means that the server failed, and the client did nothing wrong.

You will meet these again and again: `200` OK, `201` Created, `204` No Content, `400` Bad Request, `401` who are you, `403` you may not, `404` Not Found, `422` the data does not fit, `500` Internal Server Error.

::: predict The path exists, but this client sends the wrong method. Which family of status code comes back?
```http
DELETE /menu HTTP/1.1
Host: tea.example

```
---
A 4xx, here `405 Method Not Allowed`. The kitchen is healthy. It was the slip that asked for something this path does not offer.
:::

::: trap The server forgets you
HTTP has no memory. Each request stands alone, as if a new guest came through the door every time. If the second request needs to know who sent the first one, the client must say it again, usually in a header. You will do that in [tokens](@tokens).
:::

::: exercise Read a response
What happened here, whose turn is it to act, and how long is the body?

```http
HTTP/1.1 404 Not Found
Content-Type: application/json
Content-Length: 22

{"detail":"Not Found"}
```
---
The path on the slip does not exist. The first digit is 4, so the client must act, for example by asking for another path. The body is 22 bytes of JSON.
:::

::: quiz A guest sends a correct order, and the program in the kitchen stops with a `KeyError`. Which code fits?
- [ ] 200, because the request was correct
- [ ] 404, because a key was not found
- [x] 500, because the server failed
---
A `KeyError` is an error in your own program. The guest cannot repair it, so the number must start with 5.
:::

::: recap
- A client sends a request, and a server sends back one response.
- A request has a method, a path, headers and sometimes a body.
- A response has a status code, headers and usually a body.
- `GET` only looks. `POST`, `PUT`, `PATCH` and `DELETE` change things.
- 2 is fine, 4 is the client's mistake, 5 is the server's.
:::
