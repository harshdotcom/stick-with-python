---
title: Deploy
lead: Your laptop closes at night. A server does not. Here is the way from your folder to an address that anyone can open.
docs: "Deployment concepts | https://fastapi.tiangolo.com/deployment/concepts/; FastAPI in containers | https://fastapi.tiangolo.com/deployment/docker/; Behind a proxy | https://fastapi.tiangolo.com/advanced/behind-a-proxy/"
---
::: strip
```scene alt="Dev stands at a laptop called localhost and says: Works for me! A red cross stands between the laptop and Om, who is sad."
ground(204); person(58,202,{who:'dev',look:'r',mood:'happy',say:'Works for me!'}); laptop(154,202,'localhost',{w:92,h:56}); person(268,202,{who:'om',look:'l',mood:'sad'}); cross(214,150,9)
```
`localhost` means "this machine". Nobody else can come in, and it sleeps when you do.

```scene alt="Zoya outside, then Tara the proxy with a lock, then Py the app, then the database cabinet, in a row."
ground(204); person(34,202,{who:'zoya',look:'r',mood:'happy',k:.9}); person(118,202,{who:'tara',look:'l',pose:'stop',k:.9}); lock(118,82,1); person(204,202,{who:'py',look:'l',k:.9}); cabinet(248,130,['orders','users'],{w:62,rh:36,size:12.5}); arrow([54,164],[96,164]); arrow([140,164],[182,164]); arrow([222,164],[244,164]); text(118,222,'proxy',{size:14}); text(204,222,'your app',{size:14}); text(279,120,'database',{size:13})
```
On a server, a **proxy** stands in front. It holds the certificate for HTTPS and passes requests on.

```scene alt="Three identical Pys side by side. From the left, one arrow leads to each of them."
ground(204); [92,176,260].forEach((x,i)=>person(x,202,{who:'py',look:'l',mood:'happy',label:''})); text(176,222,'three workers, three memories',{size:14}); arrow([26,60],[78,78]); arrow([26,54],[160,72]); arrow([26,48],[244,72]); 
```
Several **workers** share the guests. Each one is a process with a memory of its own.
:::

## Run it for real

`fastapi dev` is for your desk: it restarts at every change and listens only to your own machine. `fastapi run` is for everybody else.

```python run local file=main.py
import os

from fastapi import FastAPI

app = FastAPI()


@app.get("/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@app.get("/who")
def who() -> str:
    return f"process {os.getpid()}"
```

This is a real run, with two workers. The `&` leaves the server working in the background.

```sh run vary with=main.py
$ fastapi run main.py --port 8765 --workers 2 > server.log 2>&1 &
$ sleep 5; curl -s http://127.0.0.1:8765/health; echo
$ for i in $(seq 40); do curl -s http://127.0.0.1:8765/who; echo; done | sort | uniq -c
$ kill %1
```

Two different processes answered. So nothing that must be shared may live in a global name: no counters, no logged-in users, no [room](@websockets). It belongs in the database.

::: hand How many workers?
One worker of your app needs 180 MB. The server has 1 GB of memory and 2 processor cores, and the system itself uses 300 MB. How many workers fit, and how many make sense?
---
(1000 − 300) ÷ 180 = 3.9, so **three** fit. With two cores, two or three are sensible. More workers than that only wait for each other. Leave some room: a server without free memory kills processes without asking.
:::

::: trap Two workers both create the tables
Work that must happen **once**, such as changing the database, does not belong at the start of the app, because every worker starts the app. Run it as a step of its own, before the workers start. A tool such as **Alembic** keeps these changes as small numbered files, called migrations, and remembers which ones the database already has. `create_all` only makes missing tables. It never changes one that exists.
:::

## A box with everything inside

A **container** packs your code, Python and all packages into one image that runs the same everywhere. This is the file from the FastAPI documentation:

```docker
FROM python:3.14

WORKDIR /code

COPY ./requirements.txt /code/requirements.txt

RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

COPY ./app /code/app

CMD ["fastapi", "run", "app/main.py", "--port", "80"]
```

The list of packages is copied, and the packages are installed, **before** your code is copied. Docker keeps finished steps, so a change in your code does not install everything again. The square brackets in `CMD` matter as well: with them, the server gets the stop signal and can close its [resources](@resources). If something else already starts several containers, use one worker in each.

Never copy secrets into an image. Everyone who gets the image can read them. Give them as environment variables when it starts, and let the [settings](@settings) class refuse to start if one is missing.

## Behind the proxy

The proxy (nginx, Caddy, Traefik, or the one of your provider) speaks HTTPS with the world and plain HTTP with your app. Two things need to be told.

- **Who is really asking?** Your app sees only the proxy. It passes the true address in headers, and you say whose headers you trust: `fastapi run --forwarded-allow-ips="10.0.0.5"`. Use `"*"` only if nobody but the proxy can reach the app, because anyone can write such a header.
- **Is there a prefix?** If the world sees `/api/v1/drinks` but the proxy cuts off `/api/v1`, start with `fastapi run --root-path /api/v1`. Your paths stay as they are, and the docs page finds its files.

The **health check** is for machines. Every few seconds something asks `/health`, and restarts or skips a server that stays silent. Keep it quick, and do not let it fail only because another service is slow, or all your servers restart together.

::: predict A guest is in the middle of an order when you publish a new version. What should happen?
---
Start the new one, wait until its health check is good, send new guests there, and only then let the old one finish its last requests and stop. This is a **rolling** change, and most platforms do it for you. It has one condition: for a few minutes, old and new code work on the same database. So first **add** the new column, and delete the old one in a later version.
:::

## Where to put it

A small rented server, a platform that takes your container, a Kubernetes cluster at work, or FastAPI Cloud, which is made by the FastAPI team and started with `fastapi deploy`: FastAPI runs in all of them. For a first project choose the one with the fewest parts that you have to look after yourself. Compare the price, the place where the data lives, and how you would leave again.

::: exercise Your launch list
Write down what you would check on the evening before the launch. Aim for eight points.
---
A good list: secrets come from the environment, and none is in Git. Debug is off. HTTPS works and HTTP leads to it. CORS names the real page. The migration ran on a **copy** of the data. There is a backup, and somebody has tried to restore it. The health check answers. You can see logs and errors, and you know how to go back to the last version.
:::

::: quiz Why does `fastapi run` listen on 0.0.0.0 and `fastapi dev` on 127.0.0.1?
- [ ] 0.0.0.0 is faster
- [x] 0.0.0.0 accepts visitors from other machines, 127.0.0.1 only from this one
- [ ] 127.0.0.1 is encrypted
---
Inside a container this matters at once: a server on 127.0.0.1 hears only the container itself. Neither of the two is encrypted. HTTPS is the job of the proxy.
:::

::: recap
- `fastapi dev` for your desk, `fastapi run` for the world.
- Each worker has its own memory. Shared things belong in the database.
- A container carries code and packages. Secrets come from outside.
- A proxy does HTTPS. Tell the app which proxy to trust and which prefix is cut off.
- Migrations run once, before the app. Add first, delete later.
:::
