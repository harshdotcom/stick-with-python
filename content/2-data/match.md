---
title: match and case
lead: A long chain of elif asks many questions about the same thing. match looks at the shape of the thing once, picks the case that fits, and names its parts on the way.
docs: "match statements | https://docs.python.org/3/tutorial/controlflow.html#match-statements; The match statement | https://docs.python.org/3/reference/compound_stmts.html#the-match-statement"
---
::: strip
```scene alt="Meera holds a parcel in front of a wall with three openings: a square, a circle and a long slot."
ground(204); const m=person(50,202,{who:'meera',pose:'give',look:'r',mood:'think'}); held(m,'',{w:30,h:30}); box(150,40,150,164,'',{fill:'s'}); ring(256,82,20,20,{fill:'p'}); box(176,64,36,36,'',{fill:'p',r:0}); box(172,136,104,26,'',{fill:'p',r:12}); arrow([106,122],[170,90],{c:'b'})
```
Different openings for different shapes. Only one fits.

```scene alt="Py compares a list of two words with three cards from top to bottom. The second card fits and is ticked."
const p=person(40,202,{who:'py',look:'r',pose:'point'}); ground(204); text(48,40,'["go", "north"]',{mono:true,size:13,anchor:'start'}); [['["quit"]','w'],['["go", where]','y'],['_','w']].forEach(([t,f],i)=>{box(118,64+i*42,150,32,t,{mono:true,size:14,fill:f})}); cross(290,80,7); tick(290,122,8)
```
Python goes through the cases **from the top** and takes the first that fits.

```scene alt="The word north has received its own name tag: where."
const t=tag(80,112,'where',{size:17}); const b=box(180,92,96,40,'"north"',{mono:true,size:17}); string(t.r,b.l,{sag:10}); text(160,60,'a name in the pattern catches the value',{size:15}); text(160,176,'no index, no slicing',{size:14.5,c:'soft'})
```
A name inside the pattern is tied to whatever stands in that place.
:::

## Compare with plain values

```python run type
def meaning(code):
    match code:
        case 200:
            return "fine"
        case 301 | 302:
            return "moved"
        case 404:
            return "not found"
        case _:
            return "something else"

print(meaning(200), meaning(302), meaning(500))
```

`|` means "or". `_` fits everything, so it stands last, like `else`. If no case fits and there is no `_`, nothing happens at all.

So far an `if` chain would do as well. The strength of `match` is what comes now.

## Look at the shape

```python run
def act(line):
    match line.split():
        case ["quit"]:
            return "bye"
        case ["go", where]:
            return f"walking {where}"
        case ["take", *things]:
            return f"taking {len(things)}: {things}"
        case []:
            return "say something"
        case _:
            return "I do not understand"

for line in ["go north", "take rope lamp", "quit", "", "sing"]:
    print(act(line))
```

`["go", where]` fits a row of **exactly two** members, whose first one is `"go"`. The second one may be anything, and it gets the name `where`. A `*` catches the rest, as in [unpacking](@unpacking).

Dictionaries can be matched too. Here extra keys do no harm:

```python run
def describe(event):
    match event:
        case {"type": "click", "x": x, "y": y}:
            return f"click at {x},{y}"
        case {"type": "key", "key": ("q" | "Q")}:
            return "quit"
        case {"type": "key", "key": str(k)}:
            return f"key {k}"
        case {"type": other}:
            return f"ignored: {other}"

print(describe({"type": "click", "x": 4, "y": 9, "time": 12}))
print(describe({"type": "key", "key": "a"}))
print(describe({"type": "key", "key": "Q"}))
print(describe({"type": "scroll"}))
```

`str(k)` fits only if the value is a text, and then names it `k`.

## A second condition

An `if` after the pattern is called a **guard**. The case counts only if the guard is true as well.

```python run
def spot(point):
    match point:
        case (0, 0):
            return "the centre"
        case (x, y) if x == y:
            return f"on the diagonal, {x}"
        case (x, y):
            return f"at {x} and {y}"

print(spot((0, 0)), spot((3, 3)), spot((3, 5)), sep=" | ")
```

`sep` says what `print` puts between its values.

::: trace Which case, which names?
```python run
word = ["go", "north"]
match word:
    case ["quit"]:
        print("bye")
    case ["go", where]:
        print("to", where)
```
@ 1 | A row of two texts.
@ 5 | The first case did not fit: it wants a row of one. This one fits, and `where` is tied to `'north'`.
@ 6 | Only the lines of this one case run.
:::

::: trap A bare name is a net, not a comparison
```python error=SyntaxError
HOME = 1
AWAY = 2
place = 2
match place:
    case HOME:
        print("at home")
    case AWAY:
        print("away")
```
`case HOME:` does **not** compare with the value of `HOME`. It catches anything and calls it `HOME`, so the cases below could never be reached. Python notices that here. Write the value itself, or use names with a dot, such as those of an [enum](@enums).
:::

::: predict Which line is printed?
```python run
match [1, 2, 3]:
    case [a, b]:
        print("two")
    case [a, *rest]:
        print("one and", rest)
    case [a, b, c]:
        print("three")
```
---
The first case needs exactly two members. The second fits, and so the third, which would fit as well, is never looked at. Put the more precise cases first.
:::

::: exercise A small calculator
Write `calc(text)` for lines such as `"add 3 4"`, `"double 5"` and `"help"`. `add` takes any number of numbers. Everything else returns "unknown command".
---
```python run
def calc(text):
    match text.split():
        case ["add", *numbers] if numbers:
            return sum(int(n) for n in numbers)
        case ["double", n]:
            return int(n) * 2
        case ["help"]:
            return "add, double, help"
        case _:
            return "unknown command"

for line in ["add 3 4", "add 1 2 3 4", "double 5", "help", "add"]:
    print(line, "->", calc(line))
```
The guard `if numbers` sends a lonely `add` to the last case.
:::

::: quiz What does `case [x, y]:` fit?
- [ ] Every row that holds at least two members
- [x] A list or tuple with exactly two members
- [ ] Any two-letter text
---
For "at least two" you would write `[x, y, *_]`. Text is on purpose not treated as a row here.
:::

::: recap
- `match thing:` tries the cases from the top and takes the first that fits.
- Patterns can be values, rows, dictionaries, and combinations with `|`.
- A name in a pattern catches the value. `_` fits all and catches nothing.
- `case pattern if test:` adds a condition.
- For a simple yes or no, `if` is still the better choice.
:::
