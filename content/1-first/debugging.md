---
title: Find the mistake
lead: "The worst mistakes give no error at all, only a wrong answer. Then you become a detective: guess, look, and cut the search in half."
docs: "breakpoint() | https://docs.python.org/3/builtins/functions.html#breakpoint; pdb, the Python debugger | https://docs.python.org/3/library/pdb.html"
---
::: strip
```scene alt="Kabir says: 2 plus 2 is 22? The screen shows 22."
ground(204); person(66,202,{who:'kabir',look:'r',mood:'think',pose:'think',say:'2 + 2 is 22 ?'}); table(158,204,120,{h:44}); laptop(218,160,'22',{size:22,w:84,h:52})
```
No red text, but the answer is wrong. What now?

```scene alt="Kabir holds a magnifying glass over the middle of a row of five steps. The first half has a tick."
ground(204); [0,1,2,3,4].forEach(i=>box(20+i*58,120,46,34,String(i+1),{mono:true,fill:i==2?'y':'w'})); glass(159,134,19); text(68,176,'still right',{size:14,c:'g'}); text(160,64,'look in the middle',{size:16})
```
Look at the values **in the middle**. If they are right there, the mistake sits further down.

```scene alt="Only step 4 is left. Kabir has found the beetle in it."
ground(204); [0,1,2,3,4].forEach(i=>box(20+i*58,152,46,34,i==3?'':String(i+1),{mono:true,fill:i==3?'r':'w',tc:i==3?undefined:'dim'})); ring(217,169,9,7,{fill:'k'}); [[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].forEach(([a,b])=>line(217+a*7,169+b*4,217+a*14,169+b*9,{sw:1.6})); person(120,150,{who:'kabir',look:'r',pose:'point',mood:'happy',k:.8,say:'There!'})
```
Every look cuts the search in half. Soon only one line is left.
:::

## Show me the values

The simplest tool is a `print` at the right place. With `=` in an f-string you see the name as well.

```python run type
def average(numbers):
    total = 0
    for n in numbers:
        total = n
        print(f"{n = } {total = }")
    return total / len(numbers)

print(average([2, 4, 6]))
```

The average of 2, 4 and 6 is 4, not 2. The lines show why: `total` should grow, but it is replaced in every round. It must say `total += n`.

::: predict Before you look: what do you expect?
```python run
def discount(price):
    if price > 1000:
        price = price * 0.9
    if price > 500:
        price = price * 0.95
    return price

print(discount(1100))
```
---
Someone wanted 10% off above 1000, **or** 5% above 500. But 1100 gets both, because the second question is asked as well. An `elif` repairs it. The computer did exactly what was written, not what was meant.
:::

## Stop and look around

`breakpoint()` stops the program in the middle and gives you a prompt. There you can look at everything.

```text
> tea.py(4)<module>()
-> total = cups * price
(Pdb) p cups
'2'
(Pdb) n
```

| Type | It does |
| --- | --- |
| `p name` | print a value |
| `n` | run the next line |
| `s` | step into the function that is called |
| `c` | continue to the end or the next stop |
| `q` | quit |

`p cups` shows `'2'` with quotes. It is a text. Found it.

Your editor has the same tool with buttons: click beside a line number to set a stop, then start "Debug".

## A method that always works

1. **Make it happen again.** Find the smallest input that goes wrong.
2. **Say what you expect.** "After line 4, `total` should be 6."
3. **Look.** Print it, or stop there.
4. **Cut in half.** Right so far? Go down. Wrong? Go up.
5. **Change one thing**, and run again.

Explain the program aloud, line by line, to a friend or to a rubber duck. Many mistakes show themselves while you speak.

::: trap Changing five things at once
If it works afterwards, you do not know why. If it still fails, you do not know whether you made it worse. One change, one run.
:::

::: exercise Why does Om get nothing?
```python run
def find_price(menu, wish):
    for name, price in menu:
        if name == wish:
            return price
        else:
            return "not on the menu"

menu = [("chai", 20), ("samosa", 15)]
print(find_price(menu, "samosa"))
```
Each member of `menu` is a pair, and `for name, price in menu` gives a name to both halves ([unpacking](@unpacking) tells you more). Samosa is on the menu. Find out what happens in the first round.
---
In the first round the name is "chai". That is not "samosa", so the `else` returns at once, and the second row is never looked at. The "not found" belongs **after** the loop.

```python run
def find_price(menu, wish):
    for name, price in menu:
        if name == wish:
            return price
    return "not on the menu"

menu = [("chai", 20), ("samosa", 15)]
print(find_price(menu, "samosa"))
```
:::

::: quiz A program with 64 steps gives a wrong result. You check the middle each time. After how many looks is one step left?
- [ ] 32
- [x] 6
- [ ] 64
---
64, 32, 16, 8, 4, 2, 1. Six cuts. That is why guessing in the middle beats reading from the top.
:::

::: recap
- A wrong answer without an error is the hard case. Compare what you expect with what you see.
- `print(f"{x = }")` shows values, `breakpoint()` stops the program.
- Look in the middle and cut the search in half.
- One change at a time.
:::
