---
title: Test tools
lead: Fixtures set the scene, parametrize repeats a test with other values, and fakes stand in for things you do not want to touch.
docs: "pytest: Fixtures | https://docs.pytest.org/en/stable/how-to/fixtures.html; pytest: Parametrize | https://docs.pytest.org/en/stable/how-to/parametrize.html; unittest.mock | https://docs.python.org/3/library/unittest.mock.html"
---
::: strip
```scene alt="Meera sets a table with a plate and a cup before Dev arrives."
ground(204); table(130,202,120,{h:52}); ring(170,146,15,4,{fill:'w'}); box(208,134,16,16,'',{fill:'b'}); person(78,202,{who:'meera',look:'r',pose:'give',mood:'happy',say:'The table is ready.'}); person(292,202,{who:'dev',look:'l',walk:true,mood:'happy',k:.95})
```
A **fixture** sets the table before each test and clears it afterwards. Every test gets a fresh one.

```scene alt="Dev has one stamp and stamps four cards with the values 0, 1, 12 and 99."
ground(204); const d=person(52,202,{who:'dev',look:'r',pose:'point',mood:'happy'}); ['0','1','12','99'].forEach((v,i)=>{box(114+i*50,108,42,52,v,{mono:true,size:16,fill:'w'}); tick(135+i*50,180,7)}); text(214,88,'one test, four values',{size:14.5})
```
**parametrize** runs one test with many values.

```scene alt="A bank made of cardboard, held up by a prop. Dev pays with toy money."
ground(204); box(186,96,104,106,'BANK\n(cardboard)',{size:15,fill:'s',dash:true}); line(290,130,308,202); const d=person(74,202,{who:'dev',look:'r',pose:'give',mood:'happy'}); held(d,'100',{fill:'g',dx:12}); text(100,48,'no real money moves',{size:14.5})
```
A **fake** looks like the real thing from the front. Tests must never pay real money or send real mail.
:::

## Fixtures

A fixture is a function that prepares something. A test asks for it by writing its name as an argument.

```python plain file=notes.py
import json

class Notes:
    def __init__(self, path):
        self.path = path

    def all(self):
        return json.loads(self.path.read_text()) if self.path.exists() else []

    def add(self, text):
        self.path.write_text(json.dumps(self.all() + [text]))
```

```python test type file=test_notes.py with=notes.py
import pytest
from notes import Notes

@pytest.fixture
def notes(tmp_path):
    return Notes(tmp_path / "notes.json")

def test_starts_empty(notes):
    assert notes.all() == []

def test_add_keeps_the_order(notes):
    notes.add("tea")
    notes.add("milk")
    assert notes.all() == ["tea", "milk"]
```

`tmp_path` is a fixture that comes with pytest: a new empty folder for each test. So the two tests cannot disturb each other, and your real notes stay untouched.

If something must be cleaned up, use `yield` in place of `return`. What stands after it runs when the test is over, exactly as in a [context manager](@context-managers):

```python plain
@pytest.fixture
def db():
    connection = open_database(":memory:")
    yield connection
    connection.close()
```

Fixtures that several test files share go into a file named `conftest.py`. pytest finds them there by itself.

## One test, many values

```python test file=test_leap.py
import pytest
from calendar import isleap

@pytest.mark.parametrize(
    ("year", "expected"),
    [(2024, True), (2026, False), (1900, False), (2000, True)],
)
def test_leap_year(year, expected):
    assert isleap(year) is expected
```

That counts as four tests. If one fails, pytest names the values, and the others still run.

## Stand-ins

How do you test code that asks for the time, or sends a message? Best is to **hand it in**. Then a test can hand in something else:

```python plain file=reminder.py
def remind(name, hour, send):
    if hour < 9:
        return False
    send(f"Good day, {name}!")
    return True
```

```python test file=test_reminder.py with=reminder.py
from reminder import remind

def test_sends_during_the_day():
    sent = []
    assert remind("Asha", 10, send=sent.append)
    assert sent == ["Good day, Asha!"]

def test_silent_in_the_early_morning():
    sent = []
    assert not remind("Asha", 7, send=sent.append)
    assert sent == []
```

`sent.append` is a **fake**: a tiny working replacement. No library is needed.

When the code fetches things itself, `monkeypatch` swaps them for the length of one test and then puts the original back:

```python plain file=config.py
import os

def api_url():
    return os.environ.get("API_URL", "http://localhost:8000")
```

```python test file=test_config.py with=config.py
from config import api_url

def test_url_from_the_environment(monkeypatch):
    monkeypatch.setenv("API_URL", "https://example.com")
    assert api_url() == "https://example.com"

def test_default(monkeypatch):
    monkeypatch.delenv("API_URL", raising=False)
    assert api_url() == "http://localhost:8000"
```

::: deep Mock objects
`unittest.mock.Mock` answers to everything and writes down how it was called:

```python run
from unittest.mock import Mock

mailer = Mock()
mailer.send("Asha", text="Hi")
mailer.send.assert_called_once_with("Asha", text="Hi")
print(mailer.send.call_count, mailer.send.call_args)
```
Use `Mock(spec=Mailer)`, so that it knows only the methods the real class has.
:::

::: trap A mock that agrees with everything
```python run
from unittest.mock import Mock

mailer = Mock()
mailer.sned("Asha")            # spelling mistake
print("no complaint")
```
The real mailer has no `sned`, but a plain mock accepts almost any name. Such a test stays green while the program is broken. Prefer small fakes, and give a mock a `spec`.
:::

::: predict How many tests does pytest count here?
```python test file=test_count.py
import pytest

@pytest.mark.parametrize("a", [1, 2])
@pytest.mark.parametrize("b", [10, 20, 30])
def test_sum_is_larger(a, b):
    assert a + b > b
```
---
Six: every `a` with every `b`. Two decorators multiply.
:::

::: exercise A cart for every test
Write a fixture `cart` that gives a list with "tea" in it. In one test, add "milk" and check the length. In a second, check that the cart holds only "tea".
---
```python test file=test_cart.py
import pytest

@pytest.fixture
def cart():
    return ["tea"]

def test_add(cart):
    cart.append("milk")
    assert len(cart) == 2

def test_fresh_cart(cart):
    assert cart == ["tea"]
```
The second test passes, because the fixture function runs again for each test.
:::

::: quiz Your function reads the clock with `datetime.now()`. What makes it easiest to test?
- [ ] Run the tests only in the morning
- [ ] Replace the whole `datetime` module by a mock
- [x] Give the function an argument for the time
---
A value that comes in as an argument needs no trick at all. Code that is easy to test is usually also easy to understand and to reuse.
:::

::: recap
- A fixture prepares things, and a test asks for it by name.
- `tmp_path` gives each test its own folder. `monkeypatch` swaps something and puts it back.
- `parametrize` runs one test for many values.
- Hand things in, and use small fakes. Mocks come last, and with a `spec`.
:::
