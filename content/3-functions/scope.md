---
title: "Where names live"
lead: Each function call gets a room of its own. Names made inside stay inside. Python looks for a name from the inside to the outside, and stops at the first one it finds.
docs: "Python scopes and namespaces | https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces; Why am I getting an UnboundLocalError? | https://docs.python.org/3/faq/programming.html#why-am-i-getting-an-unboundlocalerror-when-the-variable-has-a-value"
---
::: strip
```scene alt="A small room called greet. Om stands inside with the tag guest. Asha stands outside and cannot see him."
ground(204); box(140,70,166,132,'',{fill:'s'}); text(150,88,'inside greet()',{size:13.5,anchor:'start'}); person(226,190,{who:'om',mood:'happy',tag:'guest',k:.95}); person(62,202,{who:'asha',look:'r',mood:'think',pose:'think',say:'guest? Where?'})
```
A name made inside a function lives in that call. From outside, nobody sees it.

```scene alt="Om, inside the room, looks out of a window and sees a tag city on the wall outside."
ground(204); box(140,70,166,132,'',{fill:'s'}); box(136,108,8,42,'',{fill:'w'}); person(226,202,{who:'om',look:'l',pose:'point',mood:'happy'}); const t=tag(62,128,'city'); arrow([188,136],[96,129],{c:'b'}); text(62,104,'outside',{size:14})
```
From inside, one can look out. If a name is not in the room, Python looks outside.

```scene alt="Four boxes inside each other, labelled local, enclosing, global and built-in."
box(14,14,292,202,'',{fill:'w'}); text(26,34,'built-in: print, len',{anchor:'start',size:14}); box(36,46,248,158,'',{fill:'b'}); text(48,66,'global: your file',{anchor:'start',size:14}); box(60,78,200,114,'',{fill:'y'}); text(72,98,'enclosing',{anchor:'start',size:14}); box(86,110,148,70,'',{fill:'g'}); text(98,130,'local: this call',{anchor:'start',size:14});
```
The order of the search: local, enclosing, global, built-in. Short: **LEGB**.
:::

## Inside stays inside

```python error=NameError
def greet():
    guest = "Om"
    print("hello", guest)

greet()
print(guest)
```

The call to `greet` made a room, tied `guest` in it, and threw the room away at the end. That is a gift: you can use short names in one function without breaking another.

::: trace Two names that look the same
```python run
size = 10

def grow(size):
    size = size + 1
    return size

print(grow(5), size)
```
@ 1 | Outside, `size` is tied to 10.
@ ?4 | The call opens a room. In it there is another `size`, tied to 5.
@ 4 | Only the inner name moves.
@ end | The room is gone. The outer `size` never changed.
:::

## Reading is free, tying is local

A function may **read** names from outside:

```python run type
rate = 0.18

def with_tax(price):
    return price + price * rate

print(with_tax(100))
```

But as soon as a function ties a name anywhere in its body, that name is local in the **whole** body. This is where the famous error comes from.

```python error=UnboundLocalError
count = 0

def click():
    count = count + 1

click()
```

Python read the function, saw `count = ...` in it, and decided: `count` is local here. When the line runs, the right side asks for the local `count`, and that has no value yet. The outer one is not even tried.

## global and nonlocal

`global count` says: do not make a local name, use the one of the file.

```python run
count = 0

def click():
    global count
    count = count + 1

click()
click()
print(count)
```

It works, but now anything in the file can change `count`, and you will search for who did. Most of the time a better way is to take a value in and give one back:

```python run
def click(count):
    return count + 1

count = 0
count = click(count)
count = click(count)
print(count)
```

`nonlocal` does the same for a function inside a function: it ties the name of the function around it.

```python run
def make_counter():
    count = 0
    def click():
        nonlocal count
        count += 1
        return count
    return click

press = make_counter()
print(press(), press(), press())
```

Why `count` is still alive after `make_counter` has ended is the story of [closures](@closures).

::: trap Hiding a built-in
```python error=TypeError
sum = 0
for price in [40, 25]:
    sum += price

print(sum([1, 2, 3]))
```
Your global `sum` stands in front of the built-in one, because global is searched first. Do not name things `list`, `sum`, `max`, `id`, `type` or `input`. If it has happened, `del sum` removes your name and the built-in shows again.
:::

::: predict An `if` does not make a room. What is printed?
```python run
if True:
    message = "made inside the if"

for i in range(3):
    pass

print(message, i)
```
---
Both names exist. In Python only functions, classes, modules and comprehensions have a room of their own. The body of an `if` or a `for` belongs to the place around it.
:::

::: exercise Without global
Rewrite this so that `spend` needs no `global`.

```python run
money = 100

def spend(amount):
    global money
    money -= amount

spend(30)
print(money)
```
---
```python run
def spend(money, amount):
    return money - amount

money = 100
money = spend(money, 30)
print(money)
```
Now the function can be tested on its own, and the line that changes `money` is where you can see it.
:::

::: quiz A function contains the line `total = total + 1` and no `global`. What happens when it runs?
- [ ] It changes the outer `total`
- [ ] It makes a new `total` that starts at 0
- [x] UnboundLocalError
---
Tying a name in a function makes it local everywhere in that function. The right side then reads a local name that has no object yet.
:::

::: recap
- Each call has its own local names, and they go away when it ends.
- Python searches local, enclosing, global, built-in, and takes the first hit.
- Reading from outside is allowed. Tying makes a local name.
- `global` and `nonlocal` tie an outer name. Prefer arguments and `return`.
:::
