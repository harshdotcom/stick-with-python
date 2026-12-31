---
title: Methods that Python calls
lead: "Names with two underscores on each side are doors for Python itself. Fill in __repr__, and print knows what to show. Fill in __bool__, and if knows how to decide."
docs: "Special method names | https://docs.python.org/3/reference/datamodel.html#special-method-names; object.__repr__ | https://docs.python.org/3/reference/datamodel.html#object.__repr__"
---
::: strip
```scene alt="Py looks at a closed box and says only: Book object at 0x7f3a. Meera is confused."
ground(204); const p=person(84,202,{who:'py',look:'r',pose:'point',say:'<Book object at 0x7f3a...>',smono:true,ssize:12.5,sx:100}); box(140,146,64,54,'?',{size:26}); person(262,202,{who:'meera',look:'l',mood:'worried'})
```
Without help, Python can only say what kind of object it is, and where it lies in memory.

```scene alt="Asha points at a card for the box. The card says __repr__, the label."
ground(204); const a=person(66,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); box(140,146,64,54,'',{}); paper(118,82,184,44,'__repr__',{size:14}); text(262,107,'the label',{size:14,c:'soft',free:true}); arrow([172,130],[172,143],{c:'b'})
```
You write one method, `__repr__`. It is the label on the box.

```scene alt="Py reads the label aloud: Book, Panchatantra. Meera is happy."
ground(204); const p=person(84,202,{who:'py',look:'r',pose:'point',mood:'happy',say:"Book('Panchatantra')",smono:true,ssize:13,sx:104}); box(140,146,64,54,'',{fill:'w'}); box(148,162,48,20,'label',{size:12,fill:'y'}); person(262,202,{who:'meera',look:'l',mood:'happy'})
```
Now `print`, lists and error messages all read the label. You never call it yourself. Python does.
:::

## A label for people who debug

```python run vary
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages


print(Book("Panchatantra", 200))
```

Not wrong, but useless when you look for a mistake. Give the class a better text:

```python run type hl=6,7
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __repr__(self):
        return f"Book({self.title!r}, {self.pages})"


b = Book("Panchatantra", 200)
print(b)
print([b, Book("Ramayana", 480)])
```

A good `__repr__` looks like the code that would make the object. `!r` in the f-string asks for the repr of the title, with its quotes.

Methods with two underscores on both sides are called **special methods**, or dunder methods, from "double underscore". You define them. Python calls them, when it meets `print`, `==`, `+`, `len()` or `if`.

## One text for programmers, one for users

`__str__` is the friendly version. `print` and f-strings use it. Lists, the interactive prompt and debuggers use `__repr__`.

```python run
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __repr__(self):
        return f"Book({self.title!r}, {self.pages})"

    def __str__(self):
        return f"{self.title}, {self.pages} pages"


b = Book("Panchatantra", 200)
print(b)
print(f"You borrowed {b}.")
print([b])
print(repr(b))
```

::: idea If you write only one, write __repr__
When a class has no `__str__`, Python uses `__repr__` in its place. The other way round it does not.
:::

::: trap Printing where you must return
```python error=TypeError
class Book:
    def __repr__(self):
        print("a book")


print(Book())
```
`__repr__` must **return** a text. This one prints and returns `None`. The message says `__str__`, because `print` asks for that one first.
:::

## Is it empty? __bool__

`if` asks an object whether it counts as true. By default, every object of your own class does. `__bool__` changes that:

```python run
class Basket:
    def __init__(self):
        self.items = []

    def __bool__(self):
        return len(self.items) > 0


basket = Basket()
if not basket:
    print("Nothing to pay.")
basket.items.append("rice")
if basket:
    print("Go to the counter.")
```

## Objects you can call

With `__call__`, an object works like a function that remembers things. Compare it with a [closure](@closures).

```python run
class Greeter:
    def __init__(self, word):
        self.word = word
        self.count = 0

    def __call__(self, name):
        self.count += 1
        return f"{self.word}, {name}"


hello = Greeter("Namaste")
print(hello("Asha"))
print(hello("Om"))
print(hello.count)
```

::: predict Which text appears?
```python run
class Seat:
    def __init__(self, number):
        self.number = number

    def __str__(self):
        return f"seat {self.number}"

    def __repr__(self):
        return f"Seat({self.number})"


seats = [Seat(1), Seat(2)]
print(seats)
print(*seats)
```
---
The list shows its elements with `__repr__`. In the second line, `*` hands each seat to `print` on its own, and `print` uses `__str__`.
:::

::: exercise A clock time
Write a class `Time` with hours and minutes. `repr` gives `Time(7, 5)`, `str` gives `07:05`, and midnight counts as false.
---
```python run
class Time:
    def __init__(self, hours, minutes):
        self.hours = hours
        self.minutes = minutes

    def __repr__(self):
        return f"Time({self.hours}, {self.minutes})"

    def __str__(self):
        return f"{self.hours:02}:{self.minutes:02}"

    def __bool__(self):
        return self.hours != 0 or self.minutes != 0


print(repr(Time(7, 5)), Time(7, 5), bool(Time(0, 0)))
```
Midnight as false is legal, but is it wise? `if meeting_time:` would skip a meeting at midnight. Python's own `datetime.time` once did this and gave it up in version 3.5. Define `__bool__` only for things that can be empty.
:::

::: quiz A class has only `__repr__`. What does `print(obj)` show?
- [x] The text from `__repr__`
- [ ] `<... object at 0x...>`
- [ ] An error, because `__str__` is missing
---
`print` asks for `str(obj)`. Without a `__str__` of your own, that falls back to `__repr__`.
:::

::: recap
- Special methods are called by Python, not by you.
- `__repr__` is the label for programmers. Write it for every class.
- `__str__` is the friendly text for `print`.
- `__bool__` decides in an `if`, and `__call__` lets an object be called.
:::
