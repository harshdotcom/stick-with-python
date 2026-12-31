---
title: Testing
lead: A test is a small program that uses your code and checks the answer. Write it once, and it guards you every day.
docs: "pytest: Get started | https://docs.pytest.org/en/stable/getting-started.html; pytest: How to write assertions | https://docs.pytest.org/en/stable/how-to/assert.html"
---
::: strip
```scene alt="Asha builds a small bridge. Dev stands beside it with a heavy weight."
ground(204); path('M96 160Q160 128 224 160',{sw:3}); line(96,160,96,202); line(224,160,224,202); person(44,202,{who:'asha',look:'r',mood:'happy',say:'It holds.'}); const d=person(276,202,{who:'dev',look:'l',mood:'calm',pose:'hold'}); held(d,'10 kg',{size:13,fill:'s',dx:-6,dy:10})
```
"It works" is a feeling. Dev wants to see it.

```scene alt="Dev puts the weight on the bridge. The bridge holds, and a green tick appears."
ground(204); path('M96 160Q160 128 224 160',{sw:3}); line(96,160,96,202); line(224,160,224,202); box(136,114,50,30,'10 kg',{size:13,fill:'s'}); tick(160,78,14); person(276,202,{who:'dev',look:'l',mood:'happy',pose:'point'}); person(44,202,{who:'asha',look:'r',mood:'happy'})
```
A test puts on a **known** weight and checks one clear thing.

```scene alt="Weeks later. The bridge was changed and now breaks under the same weight. Dev raises the alarm."
ground(204); path('M96 160L150 176',{sw:3}); path('M224 160L172 178',{sw:3}); line(96,160,96,202); line(224,160,224,202); box(136,172,50,30,'10 kg',{size:13,fill:'s'}); cross(160,120,12); person(44,202,{who:'asha',look:'r',mood:'oh'}); person(276,202,{who:'dev',look:'l',mood:'worried',say:'It broke today!',pose:'wave'})
```
Weeks later somebody changes the bridge. The same test notices on the same day.
:::

## Your first test

**pytest** is the test runner most Python projects use (`pip install pytest`). Here is a function to test:

```python plain file=shop.py
def total(prices, discount=0):
    """Add up the prices and take off the discount in percent."""
    return round(sum(prices) * (1 - discount / 100), 2)
```

And here is the test file. Its name starts with `test_`, and so does every test function:

```python test type file=test_shop.py with=shop.py
from shop import total

def test_total_with_discount():
    prices = [100, 50]                 # arrange: set the scene
    result = total(prices, discount=10)   # act: do one thing
    assert result == 135               # assert: check the answer

def test_total_of_nothing_is_zero():
    assert total([]) == 0
```

`assert` is part of Python: if the expression is true, nothing happens. If it is false, the test fails.

**Arrange, act, assert** is the shape of nearly every good test. And the name of the test says what should be true, so that a failure reads like a sentence.

## Read a failing test

Somebody "improves" `total` and forgets the discount:

```python plain file=shop_new.py
def total(prices, discount=0):
    return round(sum(prices), 2)
```

```python test exit=1 file=test_new.py with=shop_new.py
from shop_new import total

def test_total_with_discount():
    assert total([100, 50], discount=10) == 135
```

Read it from the bottom: which test failed, and why. Then look at the lines with `E`. pytest shows both sides: we got 150, and we wanted 135. The line with `>` is where it happened. That is usually all you need.

## Which cases?

You cannot test everything. Test the ordinary case, then walk along the **edges**, because that is where mistakes live:

- nothing: an empty list, an empty text, zero
- one, and many
- exactly at a limit, and one step beyond it
- what must **not** work

For the last one, `pytest.raises` checks that an error comes:

```python plain file=ticket.py
def ticket_price(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    if age < 12:
        return 50
    return 120
```

```python test file=test_ticket.py with=ticket.py
import pytest
from ticket import ticket_price

def test_child_pays_less():
    assert ticket_price(9) == 50

def test_on_the_twelfth_birthday_the_full_price_starts():
    assert ticket_price(11) == 50
    assert ticket_price(12) == 120

def test_negative_age_is_refused():
    with pytest.raises(ValueError, match="negative"):
        ticket_price(-1)
```

::: trap Decimals are not exact
```python test exit=1 file=test_sum.py
def test_sum():
    assert 0.1 + 0.2 == 0.3
```
Floats are [very close, not exact](@numbers). Compare them with `pytest.approx`: `assert 0.1 + 0.2 == pytest.approx(0.3)`.
:::

::: predict What does pytest say about this test?
```python test file=test_len.py
def test_length():
    len("tea") == 4
```
---
It passes, although 3 is not 4! The word `assert` is missing, so the comparison is made and its answer thrown away. Always see a new test **fail** once, for instance by changing the expected value for a moment.
:::

::: exercise Test the edges
`initials("Asha Rao")` should give `"AR"`. Write the function, and tests for a full name, one word, an empty text, and extra spaces.
---
```python plain file=initials.py
def initials(name):
    return "".join(word[0].upper() for word in name.split())
```

```python test file=test_initials.py with=initials.py
from initials import initials

def test_full_name():
    assert initials("Asha Rao") == "AR"

def test_one_word():
    assert initials("om") == "O"

def test_empty_text():
    assert initials("") == ""

def test_extra_spaces():
    assert initials("  Asha   Rao ") == "AR"
```
Writing the tests first is a good habit: they make you decide what "right" means before you write the code.
:::

::: quiz A user reports a bug. What do you write first?
- [ ] The fix
- [x] A test that fails because of the bug
- [ ] A comment that warns about it
---
The failing test proves that you understood the bug. When it passes, the bug is gone, and it can never come back unnoticed.
:::

::: recap
- Files and functions start with `test_`, and `pytest` finds them.
- Arrange, act, assert. One idea per test, and a name that says what is true.
- Test the edges: nothing, one, the limit, and what must fail.
- `pytest.raises` for errors, `pytest.approx` for floats.
- See each test fail once.
:::
