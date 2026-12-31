---
title: functools
lead: Tools that take a function and give you a better one. It can remember its answers, have some arguments filled in, or choose by type.
docs: "functools | https://docs.python.org/3/library/functools.html"
---
::: strip
```scene alt="Zoya asks Kabir for the route to Pune. Kabir sweats over a map."
ground(204); person(60,202,{who:'zoya',look:'r',mood:'happy',say:'Route to Pune?'}); const k=person(236,202,{who:'kabir',look:'l',mood:'think',pose:'hold'}); paper(158,130,58,46,4); clock(286,58,18)
```
The first question takes real work.

```scene alt="Kabir writes the answer on a card and puts it in a drawer labelled Pune."
ground(204); person(76,202,{who:'kabir',look:'r',mood:'happy',pose:'give'}); cabinet(162,94,['Delhi: 9 h',['Pune: 3 h','y'],'Goa: 11 h'],{w:122,rh:28,size:14}); arrow([122,134],[156,134],{c:'b'}); text(222,82,'the cache',{size:14.5}); line(170,178,170,203); line(276,178,276,203)
```
He writes the answer on a card, with the question as its label.

```scene alt="Zoya asks the same again. Kabir points at the drawer and answers at once."
ground(204); person(56,202,{who:'zoya',look:'r',mood:'oh',say:'Route to Pune?'}); person(180,202,{who:'kabir',look:'l',mood:'happy',say:'3 hours.',pose:'back'}); cabinet(236,120,['Delhi',['Pune','g'],'Goa'],{w:70,rh:27,size:13})
```
The same question again costs nothing. That is `@cache`.
:::

## Remember the answer

```python run type
from functools import cache

@cache
def route_hours(city):
    print("working hard on", city)
    return len(city) * 2

print(route_hours("Pune"))
print(route_hours("Pune"))
print(route_hours.cache_info())
```

`@cache` keeps every answer for as long as the program runs. `@lru_cache(maxsize=1000)` keeps the thousand used most recently and drops the rest. "LRU" means least recently used.

The classic example is a function that asks itself the same things over and over:

```python run
from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
```

Without the cache, this would need more than 10,000,000,000,000,000 calls. With it, 81.

::: trap Two ways to misuse a cache
```python error=TypeError
from functools import cache

@cache
def total(prices):
    return sum(prices)

total([10, 20])
```
The question becomes a dictionary key, so every argument must be [hashable](@equality). A tuple works: `total((10, 20))`.

The second mistake has no error message: caching something that **changes**, such as the time, a file or a price from the web. The cache will happily repeat an old answer for ever.
:::

For a value that an object works out once and then keeps, there is `cached_property`:

```python run
from functools import cached_property

class Report:
    def __init__(self, sales):
        self.sales = sales

    @cached_property
    def total(self):
        print("adding up")
        return sum(self.sales)

report = Report([100, 250])
print(report.total)
print(report.total)
```

## Fill in some arguments

`partial` takes a function and some of its arguments, and gives you a function that needs only the rest.

```python run
from functools import partial

def send(channel, sender, message):
    print(f"[{channel}] {sender}: {message}")

alert = partial(send, "alerts", "server-1")
alert("disk is full")
alert("disk is fine again")
```

It is handy where something wants a function without arguments, for instance a button: `on_click=partial(delete, order_id)`.

## One name, different types

`singledispatch` looks at the type of the first argument and picks the version that fits. Others can add their own types later, without touching your function.

```python run
from datetime import date
from functools import singledispatch

@singledispatch
def show(value):
    return str(value)

@show.register
def _(value: float):
    return f"{value:,.2f}"

@show.register
def _(value: date):
    return value.strftime("%d %b %Y")

for thing in [1234.5, date(2026, 12, 30), "plain text"]:
    print(show(thing))
```

::: deep reduce
`reduce(f, items)` folds a row into one value: it applies `f` to the first two items, then to that result and the third, and so on.

```python run
from functools import reduce

print(reduce(lambda a, b: a * b, [2, 3, 4]))
```
For the usual cases there are clearer names: `sum`, `math.prod`, `max`, `any`, `"".join`. Reach for `reduce` only when none of them fits.
:::

::: predict How often does "asked" print?
```python run
from functools import cache

@cache
def price(item, currency="INR"):
    print("asked")
    return 100

price("tea")
price("tea")
price("tea", currency="INR")
```
---
Twice. To us, `price("tea")` and `price("tea", currency="INR")` mean the same. The cache compares the arguments as you wrote them, so these are two different questions.
:::

::: exercise Clear and count
Write a cached function `square(n)`. Call it for 2, 3, 2 and 2, and print how many answers came from the cache.
---
```python run
from functools import cache

@cache
def square(n):
    return n * n

for n in [2, 3, 2, 2]:
    square(n)
print(square.cache_info().hits)
```
`square.cache_clear()` would empty the drawer again. Tests often need that.
:::

::: quiz Which function is safe to cache?
- [ ] `current_temperature(city)`
- [ ] `append_to_log(message)`
- [x] `distance_km(city_a, city_b)`
---
Cache a function whose answer depends only on its arguments and which does nothing else. The temperature changes, and a cached `append_to_log` would write each message only once.
:::

::: recap
- `@cache` remembers answers. The arguments must be hashable.
- Cache only functions whose answer never changes for the same arguments.
- `cached_property` works a value out once per object.
- `partial` fills in arguments. `singledispatch` picks a version by type.
:::
