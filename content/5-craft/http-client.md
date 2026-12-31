---
title: Calling a web API
lead: Your program can ask other computers for data. You send a request, you get a response, and you plan for the day when nobody answers.
docs: "HTTPX2 quickstart | https://pydantic.dev/docs/httpx2/get-started/quickstart/; urllib.request | https://docs.python.org/3/library/urllib.request.html"
---
::: strip
```scene alt="Zoya sends a letter that says GET /weather?city=Pune towards a building called server."
ground(204); const z=person(54,202,{who:'zoya',look:'r',pose:'give',mood:'happy'}); box(98,118,116,30,'GET /weather',{mono:true,size:13,fill:'y'}); arrow([218,133],[240,133]); box(246,92,64,110,'server',{size:14.5,fill:'b'})
```
A **request** is a letter: what you want (`GET`), and from which address.

```scene alt="A parcel comes back marked 200 with JSON in it. Zoya is happy."
ground(204); person(48,202,{who:'zoya',look:'r',pose:'point',mood:'happy'}); box(94,96,118,58,'200 OK\n{"temp": 24}',{mono:true,size:13,fill:'g'}); arrow([240,125],[218,125]); box(246,92,64,110,'server',{size:14.5,fill:'b'})
```
A **response** has a number that says how it went, and usually JSON inside.

```scene alt="Zoya waits under a clock. The server is dark and asleep. She looks at a card that says give up after 5 seconds."
ground(204); clock(156,52,20,-90,60); const z=person(60,202,{who:'zoya',look:'r',mood:'worried',pose:'give'}); held(z,'max 5 s',{size:13,dx:18}); box(230,92,72,110,'server',{size:14.5,fill:'s',dash:true}); text(266,82,'z z z',{size:14})
```
Sometimes nobody answers. Decide **before** you ask how long you will wait.
:::

## Ask, check, read

This lesson uses **httpx2** (`pip install httpx2`). A client holds the settings, and `get` sends a request:

```python plain
import httpx2

with httpx2.Client(base_url="https://api.example.com", timeout=5) as client:
    response = client.get("/weather", params={"city": "Pune"})
    response.raise_for_status()
    print(response.json()["temp"])
```

To keep the examples honest and quick, the rest of this lesson talks to a small stand-in on your own machine. `MockTransport` takes a function that plays the server:

```python run type file=weather.py
import httpx2

def server(request):
    city = request.url.params.get("city")
    if city == "Pune":
        return httpx2.Response(200, json={"city": "Pune", "temp": 24})
    return httpx2.Response(404, json={"error": "unknown city"})

client = httpx2.Client(
    base_url="https://api.example.com",
    transport=httpx2.MockTransport(server),
    timeout=5,
)

if __name__ == "__main__":
    response = client.get("/weather", params={"city": "Pune"})
    print(response.status_code)
    print(response.request.url)
    print(response.json())
```

Everything else is exactly as with a real server. `params` writes the `?city=Pune` for you, and `.json()` turns the body into dicts and lists.

The first digit of the status tells you who has to act:

| Status | Meaning |
| --- | --- |
| 200 to 299 | it worked |
| 300 to 399 | look at another address |
| 400 to 499 | **your** request was wrong (404: not found, 401: who are you?) |
| 500 to 599 | the **server** has a problem, perhaps try later |

::: trap A 404 is not an error for Python
```python run with=weather.py
from weather import client

response = client.get("/weather", params={"city": "Atlantis"})
print(response.status_code, response.json().get("temp"))
```
The conversation worked. The answer was just "no". `raise_for_status()` turns every 4xx and 5xx into an error, so that you cannot overlook it:

```python error=httpx2.HTTPStatusError with=weather.py
from weather import client

client.get("/weather", params={"city": "Atlantis"}).raise_for_status()
```
:::

## Send something

`GET` reads. `POST` sends new data, here as JSON. Secrets such as an API key (a password for programs) go into a **header**, a line of extra information that travels with the request. They come from the [environment](@settings), never from the code:

```python run
import json
import httpx2

def server(request):
    if request.headers.get("Authorization") != "Bearer demo-key":
        return httpx2.Response(401)
    order = json.loads(request.content)
    return httpx2.Response(201, json={"id": 7, **order})

with httpx2.Client(
    base_url="https://api.example.com",
    headers={"Authorization": "Bearer demo-key"},
    transport=httpx2.MockTransport(server),
) as client:
    response = client.post("/orders", json={"item": "tea", "count": 2})
    print(response.status_code, response.json())
```

## When nobody answers

Three things can go wrong: no connection, no answer in time, or a server that says 5xx. For these, trying again after a short pause often helps. Wait longer each time, so that a tired server can recover:

```python run
import time
import httpx2

answers = iter([503, 503, 200])        # tired twice, then fine

def server(request):
    return httpx2.Response(next(answers), json={"temp": 24})

def get_with_retry(client, path, tries=4, pause=0.01):
    for attempt in range(1, tries + 1):
        try:
            response = client.get(path)
            if response.status_code < 500:
                return response.raise_for_status()
            problem = f"status {response.status_code}"
        except httpx2.TransportError as error:
            problem = type(error).__name__
        print(f"try {attempt}: {problem}")
        if attempt < tries:
            time.sleep(pause * 2 ** attempt)
    raise RuntimeError(f"gave up after {tries} tries")

client = httpx2.Client(base_url="https://api.example.com", transport=httpx2.MockTransport(server))
print(get_with_retry(client, "/weather").json())
```

`TransportError` covers timeouts and broken connections. A 4xx is **not** tried again: a wrong request stays wrong.

::: trap Repeating a payment
Repeat only what is safe to repeat. A `GET` changes nothing. But if a `POST /payments` times out, perhaps the money did move and only the answer got lost. Ask the server about the state first, or use an **idempotency key** if the API offers one: a number of your own that you send with every try of this payment, so that the server notices a repeat.
:::

::: note Without installing anything
The standard library has `urllib.request.urlopen(url, timeout=5)`. It is fine for one small download. For APIs, a client such as httpx2 saves you much work.
:::

::: predict What does this print?
```python run
import httpx2

client = httpx2.Client(transport=httpx2.MockTransport(lambda request: httpx2.Response(500)))
response = client.get("https://api.example.com/")
print("went well" if response.status_code else "failed")
```
---
"went well", although the server broke down. 500 is a number other than 0, so it counts as true. Compare the status, use `response.is_success`, or call `raise_for_status()`.
:::

::: exercise Name or None
With the `client` from `weather.py`, write `temperature(city)` that returns the temperature, `None` for an unknown city, and raises an error for anything else that goes wrong.
---
```python run with=weather.py
from weather import client

def temperature(city):
    response = client.get("/weather", params={"city": city})
    if response.status_code == 404:
        return None
    response.raise_for_status()
    return response.json()["temp"]

print(temperature("Pune"), temperature("Atlantis"))
```
The rest of your program now knows nothing about HTTP. If the API changes, you change one function.
:::

::: quiz The server answers 422. What is the best reaction?
- [ ] Try the same request again after a pause
- [x] Look at what you sent, because the request itself is wrong
- [ ] Ignore it, since a response did arrive
---
4xx means that the mistake is on your side. 422 in particular says: I understood the form, but a value does not fit. FastAPI sends exactly this number, as you will see in [validation](@validation).
:::

::: recap
- Request: method, address, params, headers, perhaps a body. Response: status, headers, body.
- Use one client, and always have a timeout.
- Call `raise_for_status()`, or check the status yourself.
- Repeat only after timeouts and 5xx, with growing pauses, and only what is safe.
- `MockTransport` lets tests run without a network.
:::
