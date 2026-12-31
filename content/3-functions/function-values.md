---
title: "Functions are values too"
lead: A function is an object like a number or a list. You can give it a second name, put it in a dictionary, and hand it to another function.
docs: "Lambda expressions | https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions; Key functions | https://docs.python.org/3/howto/sorting.html#key-functions"
---
::: strip
```scene alt="Ravi presses the button of a machine called shout and gets HEY."
ground(204); person(48,202,{who:'ravi',look:'r',pose:'point',mood:'happy',say:'shout("hey")',smono:true}); machine(136,112,82,52,'shout',{size:15}); arrow([236,138],[258,138]); box(262,125,48,28,'HEY',{fill:'g',mono:true,size:14})
```
With brackets you **run** the machine, and get what comes out.

```scene alt="Ravi carries the whole machine to Tara without running it."
ground(204); const a=person(76,202,{who:'ravi',look:'r',pose:'hold',mood:'happy',say:'shout',smono:true}); machine(114,118,72,44,'shout',{size:14}); person(262,202,{who:'tara',look:'l',pose:'give',mood:'happy'}); text(172,186,'the machine itself',{size:14})
```
Without brackets you hand over the machine **itself**. Nothing runs yet.

```scene alt="Tara runs the machine she was given, once for each of three words."
ground(204); person(48,202,{who:'tara',look:'r',pose:'point',mood:'happy',say:'One for each.'}); machine(124,104,72,40,'shout',{size:14}); ['HEY','TEA','GO'].forEach((t,i)=>box(236,82+i*32,52,27,t,{fill:'g',mono:true,size:14})); arrow([214,118],[232,98]); arrow([214,124],[232,128]); arrow([214,130],[232,158])
```
Whoever holds it can run it: later, often, or never.
:::

## With and without brackets

```python run type
def shout(text):
    return text.upper() + "!"

print(shout("hey"))
yell = shout
print(yell("tea"))
print(yell is shout)
```

`yell = shout` ties a second name to the same function object, exactly as with numbers and lists. `shout("hey")` runs it.

::: trace A name for a function
```python run
def shout(text):
    return text.upper()

yell = shout
result = yell("tea")
print(result)
```
@ 1 | `def` makes a function object and ties the name `shout` to it. Nothing inside has run.
@ 4 | A second name for the same function.
@ ?2 | Now the brackets: the function runs, with `text` tied to "tea".
@ ?6 | Line 5 is over. `result` holds what came back, a text.
@ 6 | That is printed.
:::

## Hand a function to a function

The most useful case is one you have already met: `sorted` with a `key`. You hand over a function, and `sorted` runs it on each item to find out what to compare.

```python run
words = ["banana", "fig", "apple"]
print(sorted(words, key=len))

def last_letter(word):
    return word[-1]

print(sorted(words, key=last_letter))
```

`key=len`, not `key=len()`. You are not measuring anything. You are saying what to measure with. `max` and `min` take a `key` as well.

## lambda: a function without a name

For a tiny function that you use once, there is a short form.

```python run
friends = [("Asha", 24), ("Om", 9), ("Ravi", 31)]
print(sorted(friends, key=lambda person: person[1]))
print(max(friends, key=lambda person: person[1]))
```

`lambda person: person[1]` means: take `person`, give back `person[1]`. One expression, no `return`, no name. If it needs more than that, write a `def`: it gets a name, and the name explains it.

## A table of actions

Functions can live in a dictionary. That replaces a long chain of `if` and `elif`.

```python run
def add(a, b):
    return a + b

def multiply(a, b):
    return a * b

actions = {"+": add, "x": multiply}

for sign in ["+", "x"]:
    print(sign, actions[sign](6, 7))
```

`actions[sign]` finds the function, and the brackets after it run it.

::: trap Brackets too early
```python error=TypeError
def shout(text):
    return text.upper()

def three_times(action, text):
    for _ in range(3):
        print(action(text))

three_times(shout("hey"), "hey")
```
`shout("hey")` runs at once and gives the text "HEY". The function then receives a text and tries to call it. Hand over `shout`, without brackets.
:::

::: predict What does this print?
```python run
def hello():
    return "hi"

print(hello == hello())
print(hello() == "hi")
```
---
`hello` is a function, `hello()` is the text it returns. They are different things, so the first line is `False`.
:::

::: exercise Sort by price
Given `menu = {"tea": 15, "samosa": 20, "water": 10}`, print the names from cheap to dear. Hint: `menu.get` is a function too.
---
```python run
menu = {"tea": 15, "samosa": 20, "water": 10}
print(sorted(menu, key=menu.get))
print(sorted(menu, key=lambda name: menu[name]))
```
Going through a dict gives its keys. `menu.get` turns each key into its price, and that is what gets compared.
:::

::: quiz You want a button to run `save` when it is pressed. Which line is right?
- [x] `button.on_press(save)`
- [ ] `button.on_press(save())`
- [ ] `button.on_press("save")`
---
The button needs the function, to run it later. With brackets, `save` would run now, and the button would get whatever it returned.
:::

::: recap
- `f` is the function, `f()` is what it returns.
- Functions can be tied to names, stored and handed over like any object.
- `sorted`, `max` and `min` take a `key` function.
- `lambda x: ...` is a nameless function of one expression.
:::
