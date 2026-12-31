---
title: Teach + and < your type
lead: "a + b is a question that Python asks your objects. Answer it well, and money, time and distances can be added, compared and sorted like numbers."
docs: "Emulating numeric types | https://docs.python.org/3/reference/datamodel.html#emulating-numeric-types; functools.total_ordering | https://docs.python.org/3/library/functools.html#functools.total_ordering"
---
::: strip
```scene alt="Dev holds 30 rupees and Zoya holds 12. Between them a plus sign."
ground(204); const a=person(60,202,{who:'dev',look:'r',pose:'give',mood:'happy'}), b=person(260,202,{who:'zoya',look:'l',pose:'give',mood:'happy'}); held(a,'Rs 30',{w:56,dx:12}); held(b,'Rs 12',{w:56,dx:-12}); text(160,142,'+',{size:34})
```
Dev and Zoya put their money together. For us that is one obvious step.

```scene alt="Py asks Dev: can you add her? Dev says yes, 42."
ground(204); person(48,202,{who:'py',look:'r',pose:'point',say:'Can you add\nZoya\'s money?',sx:74}); person(170,202,{who:'dev',look:'l',mood:'happy',pose:'wave',say:'Yes: 42.',sx:206}); person(276,202,{who:'zoya',look:'l'})
```
Py asks the left one first, through `__add__`.

```scene alt="Dev shrugs: no idea. Py turns to Zoya, who waves and says: I can do it."
ground(204); person(48,202,{who:'dev',mood:'worried',pose:'shrug',say:'No idea.'}); person(156,202,{who:'py',look:'r',pose:'point'}); person(262,202,{who:'zoya',look:'l',mood:'happy',pose:'wave',say:'I can do it.',sx:252})
```
If the left one says `NotImplemented`, Py asks the right one, through `__radd__`.
:::

## Money, in whole paise

Money is a good example, because plain floats are wrong for it: `0.1 + 0.2` is not `0.3`. We count paise, as whole numbers.

```python run type hl=8-11
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __repr__(self):
        return f"Money({self.paise})"

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.paise + other.paise)

    def __str__(self):
        return f"Rs {self.paise // 100}.{self.paise % 100:02}"


tea = Money(1250)
samosa = Money(2005)
total = tea + samosa
print(total)
print(tea, samosa)
```

`tea + samosa` calls `tea.__add__(samosa)`. The method makes a **new** object and leaves both old ones alone. Nobody expects `a + b` to change `a`.

## A sum starts with 0

::: predict Can you sum a list of Money?
```python error=TypeError
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.paise + other.paise)


print(sum([Money(1250), Money(2005)]))
```
---
No. `sum` starts with the number 0 and does `0 + Money(1250)`. The `0` does not know `Money`. Then Python asks `Money` for `__radd__`, the right-hand version of `+`, and there is none.
:::

`__radd__` answers when the object stands on the right. Here we accept only the 0 that `sum` brings:

```python run
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __repr__(self):
        return f"Money({self.paise})"

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.paise + other.paise)

    def __radd__(self, other):
        if other == 0:
            return self
        return NotImplemented

    def __mul__(self, times):
        if not isinstance(times, int):
            return NotImplemented
        return Money(self.paise * times)


print(sum([Money(1250), Money(2005)]))
print(Money(1250) * 3)
```

Each operator has its method: `-` is `__sub__`, `*` is `__mul__`, `/` is `__truediv__`, `//` is `__floordiv__`. The versions with an `r` in front are for the right side.

## Which is smaller?

For `<` you write `__lt__`, "less than". `sorted`, `min` and `max` need nothing else. For all six comparisons, add `__eq__` and let `functools.total_ordering` make the rest. It is a [decorator](@decorators) for classes.

```python run
from functools import total_ordering


@total_ordering
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __repr__(self):
        return f"Money({self.paise})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.paise == other.paise

    def __lt__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.paise < other.paise

    def __hash__(self):
        return hash(self.paise)


prices = [Money(2005), Money(1250), Money(9900)]
print(sorted(prices))
print(max(prices))
print(Money(5) >= Money(5), Money(5) > Money(9))
```

::: trap Clever operators
```python plain
cart + "rice"        # add an item?
cart - "rice"        # remove one? one or all?
user1 + user2        # what could that be?
```
An operator should mean what everybody expects. If you have to explain it, a method with a name is better: `cart.add("rice")`.
:::

::: exercise A duration
Write a class `Duration` that holds minutes. Two durations can be added, and `str` shows `2h 05m`. Add 50 and 75 minutes.
---
```python run
class Duration:
    def __init__(self, minutes):
        self.minutes = minutes

    def __add__(self, other):
        if not isinstance(other, Duration):
            return NotImplemented
        return Duration(self.minutes + other.minutes)

    def __str__(self):
        hours, minutes = divmod(self.minutes, 60)
        return f"{hours}h {minutes:02}m"


print(Duration(50) + Duration(75))
```
The object stores one plain number. The hours only appear when somebody looks.
:::

::: quiz `Money(100) + "tea"` : `__add__` returns `NotImplemented`. What happens?
- [ ] The result is `NotImplemented`
- [ ] The result is `Money(100)`
- [x] Python asks the text, and then raises a `TypeError`
---
`NotImplemented` is a message to Python, never the final result. When both sides give up, you get a clear `TypeError` that names both types.
:::

::: recap
- `a + b` asks `a.__add__(b)`. If that gives `NotImplemented`, it asks `b.__radd__(a)`.
- Return a new object. Do not change the old ones.
- `__lt__` is enough for sorting. `total_ordering` adds the rest.
- Use an operator only when its meaning is obvious.
:::
