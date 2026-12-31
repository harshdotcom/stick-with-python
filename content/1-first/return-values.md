---
title: Give something back
lead: "print shows something to a person. return hands something to the program. Mixing up the two is one of the most common mistakes of the first weeks."
docs: "The return statement | https://docs.python.org/3/reference/simple_stmts.html#the-return-statement; Defining functions | https://docs.python.org/3/tutorial/controlflow.html#defining-functions"
---
::: strip
```scene alt="Ravi asks the machine for the price. It only says 220 aloud, in a speech bubble. Ravi's hands stay empty."
ground(198); person(54,196,{who:'ravi',look:'r',pose:'shrug',mood:'worried'}); machine(150,106,104,68,'print',{size:18,fill:'r'}); bubble(202,46,'220!',[202,104],{size:18}); text(60,217,'hands empty',{size:14,c:'r'})
```
**print** only says it aloud. The caller gets nothing to work with.

```scene alt="The machine with return puts a box with 220 into Ravi's hand."
ground(204); const r=person(54,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(r,'220',{fill:'g',dx:10,w:42}); machine(166,106,104,68,'return',{size:18}); arrow([148,136],[126,134]);
```
**return** puts the result into your hand.

```scene alt="Ravi puts the box with 220 into the next machine, which adds delivery and gives 260."
ground(204); const r=person(38,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(r,'220',{fill:'g',w:42,dx:6}); machine(136,106,92,68,'+ delivery',{size:12.5}); arrow([246,140],[264,140]); box(270,125,42,30,'260',{mono:true,fill:'g'})
```
So you can give it a name, calculate with it, or pass it on.
:::

## return

```python run type
def with_tip(price):
    return price + price // 10

total = with_tip(200)
print(total)
print(with_tip(200) + with_tip(50))
```

A call stands for the object that comes back. Wherever a value may stand, a call may stand.

`return` also ends the function at once. What stands below it is not run any more.

```python run
def size_name(number):
    if number < 10:
        return "small"
    if number < 100:
        return "medium"
    return "large"

print(size_name(7), size_name(70), size_name(700))
```

No `else` is needed. Whoever has returned is gone.

::: predict What does the last line print?
```python run
def add(a, b):
    print(a + b)

result = add(2, 3)
print(result)
```
---
First 5, then `None`. The function **shows** 5, but it returns nothing. A function without `return` gives back `None`, Python's word for "nothing here". If you meet a `None` that you did not expect, look for a missing `return`.
:::

::: trap Calculating with nothing
```python error=TypeError
def add(a, b):
    print(a + b)

print(add(2, 3) * 10)
```
`NoneType` in a message nearly always means: something gave back `None` where you expected a value.
:::

## Two results at once

```python run
def split_bill(total, people):
    each = total // people
    rest = total % people
    return each, rest

each, rest = split_bill(1000, 3)
print(each, "each, and", rest, "left over")
```

With a comma, Python packs both into one pair, and the other side takes the pair apart. [Unpacking](@unpacking) shows how that works.

::: idea Calculate in functions, print outside
A function that returns can be tested, combined and used again. A function that prints can only be watched. Keep `print` and `input` at the edge of your program, and the thinking in functions that return.
:::

::: exercise Temperature
Write `to_fahrenheit(celsius)`, which returns the value. The rule is: times 9, divided by 5, plus 32. Then print a table for 0, 20 and 40 degrees with a loop.
---
```python run
def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

for c in [0, 20, 40]:
    print(f"{c:>3} C = {to_fahrenheit(c):>5} F")
```
The function knows nothing about tables. The loop knows nothing about the formula. That is a good division of work.
:::

::: quiz A function runs `return 5` in its second line. It has six lines. What happens to the other four?
- [ ] They run, and then 5 is returned
- [x] They do not run
- [ ] They cause an error
---
`return` ends the call at that moment.
:::

::: recap
- `return` hands an object back to the caller and ends the function.
- `print` only shows something on the screen.
- Without a `return`, a function gives back `None`.
- `return a, b` gives two results at once.
:::
