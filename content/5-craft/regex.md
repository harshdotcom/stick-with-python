---
title: Regular expressions
lead: A regular expression is a pattern for text. You describe what a date or an order number looks like, and Python finds everything that fits.
docs: "Regular expression HOWTO | https://docs.python.org/3/howto/regex.html; re | https://docs.python.org/3/library/re.html"
---
::: strip
```scene alt="Under a long line of text, Kabir holds a card with three places, each for a digit from 0 to 9."
ground(204); text(160,64,'call 24 now, room 103 is free',{mono:true,size:14.5}); person(60,202,{who:'kabir',look:'r',pose:'give',mood:'think'}); cells(112,108,['0-9','0-9','0-9'],{cw:44,h:32,size:13,fill:'y'}); text(178,164,'the pattern: three digits',{size:14.5})
```
A pattern describes a **shape**: three digits in a row. It does not say which digits.

```scene alt="The card lies on the first three letters, c, a, l, and does not fit. An arrow shows that it moves on to the right."
ground(204); text(160,64,'call 24 now, room 103 is free',{mono:true,size:14.5}); [0,1,2].forEach(i=>box(35+i*8.7,48,8.7,21,'',{r:0,c:'r',fill:'n'})); arrow([64,84],[108,84],{c:'b'}); person(232,202,{who:'kabir',look:'l',pose:'point',mood:'calm'}); text(92,118,'no fit, one step on',{size:14})
```
Python lays the pattern on the text, from left to right, and moves on when it does not fit.

```scene alt="The card fits exactly over 103 and Kabir is happy."
ground(204); [0,1,2].forEach(i=>box(191+i*8.7,48,8.7,21,'',{r:0,fill:'g'})); text(160,64,'call 24 now, room 103 is free',{mono:true,size:14.5,free:true}); person(110,202,{who:'kabir',look:'r',mood:'happy',pose:'up'}); arrow([222,112],[206,78],{c:'b'}); text(232,130,'a match: "103"',{size:14.5})
```
Here it fits. The result is a **match**: what was found, and where.
:::

## Build a pattern step by step

```python run type
import re

text = "call 24 now, room 103 is free"
match = re.search(r"\d\d\d", text)
print(match.group(), match.start())
print(re.findall(r"\d+", text))
```

`\d` means "one digit". `+` means "one or more of the thing before it". Always write patterns as **raw strings**, with an `r` in front. Then Python leaves the backslashes alone, and `re` gets them.

| Piece | Fits |
| --- | --- |
| `\d` `\w` `\s` | a digit, a letter, digit or `_`, a space or line break |
| `.` | any character except a line break |
| `[aeiou]` `[^,]` | one of these, anything but a comma |
| `+` `*` `?` | one or more, none or more, none or one |
| `{4}` `{2,3}` | exactly four, two or three |
| `^` `$` `\b` | the start, the end, the edge of a word |
| `(...)` | a group you want to take out |
| `a\|b` | a or b |

## Take the parts out

Round brackets make groups. With `?P<name>` they get names, which is far easier to read a month later:

```python run
import re

line = "2026-12-30 ERROR shop: disk full"
pattern = r"(?P<day>\d{4}-\d{2}-\d{2}) (?P<level>[A-Z]+) (?P<rest>.+)"
match = re.search(pattern, line)
if match:
    print(match["day"], match["level"])
    print(match.groupdict())
```

When nothing fits, `re.search` returns `None`. So always ask `if match:` before you use it.

Three functions you will use most, besides `search`:

```python run
import re

print(re.fullmatch(r"[A-Z]{2}\d{4}", "PN1042") is not None)   # the whole text?
print(re.sub(r"\d", "#", "my pin is 4821"))                    # replace
for m in re.finditer(r"(\w+)=(\w+)", "a=1 b=2"):               # one by one
    print(m[1], "->", m[2])
```

::: trap The greedy star
```python run
import re

html = "<b>tea</b> and <b>milk</b>"
print(re.findall(r"<b>(.+)</b>", html))
print(re.findall(r"<b>(.+?)</b>", html))
```
`+` and `*` take **as much as they can** and still fit, here everything up to the last `</b>`. With a `?` behind them they take as little as possible.
:::

::: trap Search finds a piece, not the whole
```python run
import re

print(bool(re.search(r"\d{4}", "not a pin: 123456")))
print(bool(re.fullmatch(r"\d{4}", "123456")))
```
To **check** an input, use `fullmatch`. `search` is happy when the pattern fits anywhere.
:::

## When not to

A regular expression is short to write and slow to read. Often a text method says the same thing in plain words:

- `"error" in line`, not `re.search("error", line)`
- `line.split(",")`, `name.endswith(".csv")`, `text.replace("-", "")`
- For JSON, HTML, CSV and dates there are parsers. Patterns break on them sooner or later.

If a pattern grows long, use `re.VERBOSE`. It ignores spaces and allows comments:

```python run
import re

TIME = re.compile(r"""
    (?P<hour>[01]\d|2[0-3])   # 00 to 23
    :
    (?P<minute>[0-5]\d)       # 00 to 59
""", re.VERBOSE)

for text in ["09:30", "24:10"]:
    print(text, bool(TIME.fullmatch(text)))
```

::: predict What does this find?
```python run
import re
print(re.findall(r"\bin\b", "in India, begin again, all in"))
```
---
Two: the first and the last word. `\b` is the edge of a word, so the "in" inside "begin" and "again" does not count, and "India" begins with a capital letter.
:::

::: exercise Find the prices
From `"tea ₹20, coffee ₹45, water free"`, get the list `[20, 45]` of numbers.
---
```python run
import re

menu = "tea ₹20, coffee ₹45, water free"
print([int(price) for price in re.findall(r"₹(\d+)", menu)])
```
With one group in the pattern, `findall` returns only what is inside the group.
:::

::: quiz Which pattern accepts exactly "yes" or "no" as the whole answer?
- [ ] `re.search(r"yes|no", answer)`
- [ ] `re.findall(r"[yesno]+", answer)`
- [x] `re.fullmatch(r"yes|no", answer)`
---
`search` would also accept "I know nothing". But honestly, `answer in {"yes", "no"}` is better than all three.
:::

::: recap
- A pattern describes a shape. Write it as a raw string: `r"\d+"`.
- `search` finds the first place, `fullmatch` checks the whole text, `findall` collects, `sub` replaces.
- Named groups `(?P<day>...)` take the parts out.
- `+` and `*` are greedy. A `?` behind them makes them modest.
- If a text method can do it, use the text method.
:::
