---
title: "Project: a lending library"
lead: "Books, members, loans and rules. You build a small library in four steps, and every idea of this part finds its place in it."
docs: "Classes | https://docs.python.org/3/tutorial/classes.html; dataclasses | https://docs.python.org/3/library/dataclasses.html; User-defined exceptions | https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions"
---
::: strip
```scene alt="Om stands at a desk and asks Tara for a book. Shelves with books stand behind her."
ground(204); cabinet(200,4,['Panchatantra',['Ramayana','y'],'Malgudi Days'],{w:114,rh:27,size:12.5}); person(60,202,{who:'om',look:'r',mood:'happy',pose:'point',k:1.1,say:'Ramayana,\nplease.',sx:66}); const t=table(116,204,78); person(256,202,{who:'tara',look:'l',mood:'happy',k:.84})
```
Om wants a book. Tara, who runs the desk, knows the rules.

```scene alt="Tara writes a loan card with book, member and due date."
ground(204); person(58,202,{who:'tara',look:'r',mood:'happy',pose:'point'}); text(196,60,'one Loan',{size:16}); cabinet(108,72,[['book: Ramayana','y'],'member: Om','due: 24 January'],{w:178,rh:34,size:14})
```
She writes a card that ties the three things together: which book, who, until when.

```scene alt="Ravi asks for the same book. Tara says: it is lent until 24 January."
ground(204); person(58,202,{who:'ravi',look:'r',mood:'oh',pose:'point',say:'And for me?'}); person(248,202,{who:'tara',look:'l',pose:'stop',say:'Lent until\n24 January.',sx:236}); box(114,150,86,30,'Ramayana',{dash:true,size:14,tc:'dim'})
```
The book cannot be lent twice. That is a **rule**, and it belongs in the class, not in the head of the person at the desk.
:::

## Step 1: what things are there?

Look for the nouns: book, member, loan, library. Then ask what each one is. A book and a loan are bundles of values, so they become frozen dataclasses. The library has behaviour and rules, so it becomes an ordinary class.

Then ask what can go wrong. Each answer becomes an exception with a common parent, so that a caller can catch one or all.

```python run type file=library.py
"""A small lending library."""
from dataclasses import dataclass
from datetime import date, timedelta


class LibraryError(Exception):
    """Something the rules do not allow."""


class NotFound(LibraryError):
    pass


class AlreadyLent(LibraryError):
    pass


class TooManyBooks(LibraryError):
    pass


@dataclass(frozen=True)
class Book:
    isbn: str
    title: str


@dataclass(frozen=True)
class Loan:
    book: Book
    member: str
    due: date

    def days_late(self, today):
        return max(0, (today - self.due).days)


class Library:
    LOAN_DAYS = 14
    MAX_BOOKS = 2
    FINE_PER_DAY = 5

    def __init__(self, books):
        self._books = {book.isbn: book for book in books}
        self._loans = {}

    def __len__(self):
        return len(self._books)

    def __contains__(self, isbn):
        return isbn in self._books

    def available(self):
        return [b for isbn, b in self._books.items() if isbn not in self._loans]

    def loans_of(self, member):
        return [loan for loan in self._loans.values() if loan.member == member]

    def lend(self, isbn, member, today):
        if isbn not in self._books:
            raise NotFound(f"no book with the number {isbn}")
        if isbn in self._loans:
            raise AlreadyLent(f"lent until {self._loans[isbn].due}")
        if len(self.loans_of(member)) >= self.MAX_BOOKS:
            raise TooManyBooks(f"{member} already has {self.MAX_BOOKS} books")
        due = today + timedelta(days=self.LOAN_DAYS)
        loan = Loan(self._books[isbn], member, due)
        self._loans[isbn] = loan
        return loan

    def give_back(self, isbn, today):
        """Take a book back and return the fine in rupees."""
        if isbn not in self._loans:
            raise NotFound("this book is not lent")
        loan = self._loans.pop(isbn)
        return loan.days_late(today) * self.FINE_PER_DAY
```

Type it in pieces: first the exceptions and dataclasses, then the library with `lend`, then the rest.

Look at what is **not** there. No `print`, no `input`, no `date.today()`. The class gets the day as an argument, so you can try out the 24th of January on any day of the year.

## Step 2: use it

```python run file=main.py with=library.py
from datetime import date

from library import Book, Library, LibraryError

library = Library([
    Book("111", "Panchatantra"),
    Book("222", "Ramayana"),
    Book("333", "Malgudi Days"),
])
day = date(2027, 1, 10)

loan = library.lend("222", "Om", day)
print(f"{loan.member} has {loan.book.title} until {loan.due}")

for isbn, member in [("222", "Ravi"), ("999", "Ravi")]:
    try:
        library.lend(isbn, member, day)
    except LibraryError as error:
        print(f"{type(error).__name__}: {error}")

print("Fine:", library.give_back("222", date(2027, 1, 27)))
print([book.title for book in library.available()])
```

One `except LibraryError` catches every rule. A real mistake in the code, such as a `TypeError`, is not hidden by it.

## Step 3: check the rules

`assert` says "this must be true", and stops the program if it is not. Write one check for each rule. In [testing](@testing) you will turn these into real tests.

```python run file=check.py with=library.py
from datetime import date

from library import AlreadyLent, Book, Library, TooManyBooks

day = date(2027, 1, 10)


def new_library():
    return Library([Book(str(n), f"Book {n}") for n in range(1, 5)])


def must_raise(kind, action, *args):
    try:
        action(*args)
    except kind:
        return
    raise AssertionError(f"expected {kind.__name__}")


lib = new_library()
assert len(lib) == 4 and "1" in lib
lib.lend("1", "Om", day)
must_raise(AlreadyLent, lib.lend, "1", "Asha", day)
lib.lend("2", "Om", day)
must_raise(TooManyBooks, lib.lend, "3", "Om", day)
assert lib.give_back("1", date(2027, 1, 24)) == 0       # the last day is free
assert lib.give_back("2", date(2027, 1, 25)) == 5       # one day late
assert len(lib.available()) == 4
print("All rules hold.")
```

The most useful checks sit at the border: day 14 costs nothing, day 15 costs 5.

::: trap Rules at the desk instead of in the class
```python plain
if isbn not in library._loans:          # the desk checks ...
    library._loans[isbn] = Loan(...)    # ... and writes into the inside
```
The next desk forgets the check, and one book has two readers. If a rule must always hold, there must be only one way in, and the rule must stand there.
:::

::: predict Borrowed again
A member brings a book back on the due date, and borrows it again on the same day. Which due date does the new loan have?

```python run with=library.py
from datetime import date

from library import Book, Library

lib = Library([Book("1", "Panchatantra")])
first = lib.lend("1", "Meera", date(2027, 1, 10))
lib.give_back("1", first.due)
second = lib.lend("1", "Meera", first.due)
print(first.due, second.due)
```
---
14 days after the day of lending, so the 24th of January and then the 7th of February. `first` is still there, unchanged, although the loan is over. Frozen objects make good records of the past.
:::

## Step 4: make it grow

::: exercise Renew a loan
Add a method `renew(isbn, today)`. It gives 14 more days, counted from today. A loan that is already late cannot be renewed: raise a new `TooLate`. Hint: a `Loan` is frozen, so use `replace`.
---
```python run with=library.py
from dataclasses import replace
from datetime import date, timedelta

from library import Book, Library, LibraryError, NotFound


class TooLate(LibraryError):
    pass


class RenewingLibrary(Library):
    def renew(self, isbn, today):
        if isbn not in self._loans:
            raise NotFound("this book is not lent")
        loan = self._loans[isbn]
        if loan.days_late(today):
            raise TooLate("bring it back first")
        due = today + timedelta(days=self.LOAN_DAYS)
        self._loans[isbn] = replace(loan, due=due)
        return self._loans[isbn]


lib = RenewingLibrary([Book("1", "Ramayana")])
lib.lend("1", "Om", date(2027, 1, 10))
print(lib.renew("1", date(2027, 1, 20)).due)
try:
    lib.renew("1", date(2027, 3, 1))
except TooLate as error:
    print(error)
```
Here it is written as a child class, so that you can run it beside the first version. In your own file, put the method into `Library`.
:::

More ideas: a waiting list for lent books, a `Member` class with children who may have only one book, or saving everything in a [JSON file](@json-csv).

::: quiz Why does `lend` take `today` as an argument?
- [ ] `date.today()` is slow
- [x] So that the rules can be tried out for any day
- [ ] A class may not import `datetime`
---
Code that reads the clock by itself behaves differently each day, and cannot be checked for the 24th of January in June. Hand such things in from outside.
:::

::: recap
- Nouns become classes: bundles of values as frozen dataclasses, things with rules as ordinary classes.
- One parent exception, one child for each rule that can be broken.
- Rules stand inside the class, at the only way in.
- No printing and no clock inside, so that everything can be checked.
:::
