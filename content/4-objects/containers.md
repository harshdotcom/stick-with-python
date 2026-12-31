---
title: Your own container
lead: "len(x), x[0], y in x and for y in x are questions to an object. Answer them with four short methods, and your class behaves like a list."
docs: "Emulating container types | https://docs.python.org/3/reference/datamodel.html#emulating-container-types; collections.abc | https://docs.python.org/3/library/collections.abc.html"
---
::: strip
```scene alt="A closed chest labelled Playlist. Py asks how many are inside, and nobody can say."
ground(204); box(150,146,96,56,'Playlist',{fill:'s',size:16}); person(74,202,{who:'py',look:'r',mood:'think',pose:'think',say:'How many inside?',sx:86}); person(286,202,{who:'om',look:'l',mood:'worried',pose:'shrug'})
```
Your class holds songs, but Py cannot see into it: `len(playlist)` fails.

```scene alt="The chest now has four small windows with the names len, getitem, contains, iter."
ground(204); person(48,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); box(104,72,204,130,'',{fill:'s'}); text(206,64,'Playlist',{size:15}); [['__len__',108,86],['__getitem__',208,86],['__contains__',108,146],['__iter__',208,146]].forEach(([t,x,y])=>box(x,y,96,44,t,{mono:true,size:12,fill:'y'}))
```
Four small windows, four special methods. Py knows each of them by name.

```scene alt="Py now asks len, and gets 3. Om is happy."
ground(204); cells(118,140,['a','b','c'],{cw:36,h:36,fill:'g'}); text(172,130,'Playlist',{size:15}); person(62,202,{who:'py',look:'r',mood:'happy',pose:'point',say:'len(p) is 3',smono:true,ssize:13,sx:74}); person(276,202,{who:'om',mood:'happy',pose:'cheer'})
```
Now `len`, `[ ]`, `in` and `for` all work, and the inside stays yours.
:::

## Four questions, four methods

| You write | Python calls |
| --- | --- |
| `len(p)` | `p.__len__()` |
| `p[0]`, `p["name"]` | `p.__getitem__(0)`, `p.__getitem__("name")` |
| `x in p` | `p.__contains__(x)` |
| `for x in p` | `p.__iter__()` |

```python run type hl=8-18
class Playlist:
    def __init__(self, name):
        self.name = name
        self._songs = []

    def add(self, song):
        self._songs.append(song)

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, place):
        return self._songs[place]

    def __contains__(self, song):
        return song.casefold() in (s.casefold() for s in self._songs)

    def __iter__(self):
        return iter(self._songs)


p = Playlist("Monsoon")
p.add("Barsaat")
p.add("Megha")
p.add("Rimjhim")
print(len(p), p[0], p[-1])
print("megha" in p)
for song in p:
    print(song, end=" ")
print()
```

The class holds a list and passes the questions on. That is [composition](@composition) at work. `iter(self._songs)` asks the list for its own way of being walked through. How that works inside is the first lesson of [part 5](@iterators).

What you gain over a plain list: you decide the rules. Here `in` ignores capital letters, and nobody can delete songs, because you offered no way to do it.

## Gifts from Python

With these few methods, much more works at once:

```python run
class Playlist:
    def __init__(self, songs):
        self._songs = list(songs)

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, place):
        return self._songs[place]


p = Playlist(["Megha", "Barsaat", "Rimjhim"])
print(sorted(p))
print(p[0:2])
print("Megha" in p)
first, *rest = p
print(first, rest)
print(bool(Playlist([])))
```

- Without `__iter__`, Python tries `p[0]`, `p[1]`, and so on, until an `IndexError` comes.
- Without `__contains__`, `in` walks through and compares.
- Without `__bool__`, an object with length 0 counts as false.
- `p[0:2]` hands a `slice` object to `__getitem__`. The inner list knows what to do with it.

## Let an ABC do the rest

The module `collections.abc` has ready-made parents for containers. Write the few methods it demands, and it gives you the others. For a `Sequence`, two are enough:

```python run hl=4
from collections.abc import Sequence


class Playlist(Sequence):
    def __init__(self, songs):
        self._songs = list(songs)

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, place):
        return self._songs[place]


p = Playlist(["Megha", "Barsaat", "Megha"])
print(p.count("Megha"), p.index("Barsaat"))
print(list(reversed(p)))
print(isinstance(p, Sequence))
```

`count`, `index`, `in`, `for` and `reversed` came from `Sequence`. There are also `Mapping` for things like a dict, `MutableSequence` and `MutableMapping` for things that can change, and `Set`.

::: trap Handing out the inner list
```python run
class Playlist:
    def __init__(self):
        self._songs = ["Megha"]

    def songs(self):
        return self._songs


p = Playlist()
p.songs().append(42)
print(p.songs())
```
The method handed out the real list itself, and now anybody can put anything in. Return a copy, `list(self._songs)`, or a tuple.
:::

::: predict What does len accept?
```python error=ValueError
class Debt:
    def __len__(self):
        return -5


print(len(Debt()))
```
---
A length must be a whole number, 0 or more. Python checks the answer of `__len__` and refuses anything else.
:::

::: exercise Days that start at 1
Write a class `Month` with a list of temperatures. `month[1]` is the first day, `month[0]` and days after the end raise an `IndexError`. `len(month)` works too.
---
```python run
class Month:
    def __init__(self, temperatures):
        self._t = list(temperatures)

    def __len__(self):
        return len(self._t)

    def __getitem__(self, day):
        if not 1 <= day <= len(self._t):
            raise IndexError(f"there is no day {day}")
        return self._t[day - 1]


june = Month([31, 33, 30])
print(june[1], june[3], len(june))
try:
    june[0]
except IndexError as error:
    print(error)
```
Without the check, `june[0]` would give `self._t[-1]`, the last day. Careful: `for t in june` now gives nothing at all, and no error. Python asks for `june[0]` first, gets the `IndexError`, and takes it for the end. To be used in a loop, this class needs its own `__iter__`.
:::

::: quiz A class has only `__len__` and `__getitem__` with numbers from 0. Does `for x in obj` work?
- [x] Yes, Python asks for 0, 1, 2 until `IndexError`
- [ ] No, `__iter__` is required
- [ ] Only if it inherits from `list`
---
This is an old rule that still holds. For new classes, write `__iter__`, or inherit from `Sequence`, so that readers and type checkers see it too.
:::

::: recap
- `__len__`, `__getitem__`, `__contains__` and `__iter__` make a container.
- Keep a list or dict inside and pass the questions on.
- `collections.abc.Sequence` adds the rest for two methods.
- Do not hand out the inner list. Give a copy.
:::
