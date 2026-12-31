---
title: Functions
lead: Give a few lines a name, and from then on you can do all of them with one word. This is how big programs stay easy to read.
docs: "Defining functions | https://docs.python.org/3/tutorial/controlflow.html#defining-functions; Documentation strings | https://docs.python.org/3/tutorial/controlflow.html#documentation-strings"
---
::: strip
```scene alt="Asha writes a recipe card with the title make tea and three steps."
ground(204); person(56,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); paper(116,76,150,96,'def make_tea():\n  boil water\n  add leaves\n  pour',{size:13,hl:1}); text(192,62,'one recipe',{size:15,c:'soft'})
```
**def** writes a recipe and gives it a name. Nothing is cooked yet.

```scene alt="Ravi says make tea with brackets. Py takes the card and works through it."
ground(204); person(56,202,{who:'ravi',look:'r',pose:'up',mood:'happy',say:'make_tea()',smono:true}); const p=person(250,202,{who:'py',look:'l',pose:'read'}); paper(150,104,74,60,4);
```
The brackets **call** it. Py follows the recipe from its first line.

```scene alt="Zoya wants tea for two. She puts a 2 into the opening of the recipe."
ground(204); const z=person(50,202,{who:'zoya',look:'r',pose:'give',mood:'happy',say:'make_tea(2)',smono:true}); held(z,'2',{dx:6}); arrow([116,130],[140,130]); paper(148,82,156,84,'def make_tea(cups):\n  boil cups * 200\n  ...',{size:12.5,hl:1})
```
A **parameter** is an opening in the recipe. Each caller can put something else in.
:::

## Write it once, use it often

```python run type
def greet(name):
    print(f"Hello {name}!")
    print("Tea is ready.")

greet("Zoya")
greet("Om")
```

`def` makes a function object and ties the name `greet` to it. The indented lines are its **body**. They wait until somebody calls.

`name` is the **parameter**, the opening. `"Zoya"` is the **argument**, what is put in. During the call, `name` is tied to that object.

::: trace Into the function and back
```python run
def add_tip(price):
    tip = price // 10
    print(price + tip)

bill = 200
add_tip(bill)
print("paid")
```
@ 5 | Python has read the recipe but not run it. `bill` is 200.
@ 6 | The call opens a room of its own. In there, `price` is tied to the same 200.
@ 2 | `tip` lives only inside this room.
@ 3 | The result is printed.
@ end | The room is closed. `price` and `tip` are gone, `bill` is still here.
:::

## Several openings

```python run
def order(drink, cups, sugar):
    print(f"{cups} x {drink}, sugar: {sugar}")

order("chai", 2, True)
order(cups=1, sugar=False, drink="coffee")
```

Arguments are matched by their place, or by their name. With names the order does not matter, and the reader sees what `True` means.

::: predict Which line comes first?
```python run
def shout():
    print("HEY")

print("start")
shout()
print("end")
```
---
"start". The `def` at the top only stores the recipe. "HEY" appears at the moment of the call.
:::

::: trap Without brackets nothing happens
```python run
def shout():
    print("HEY")

shout
print("done")
```
`shout` alone is only the name of the recipe. It is not an error, so nobody warns you. The brackets do the calling.
:::

::: trap One argument too few
```python error=TypeError
def greet(name):
    print("Hello", name)

greet()
```
The message says exactly what is missing. An opening without something to put in cannot work, unless it has a [default](@arguments).
:::

## Say what it is for

A text right under the `def` is a **docstring**. `help` shows it, and so does your editor.

```python run
def add_tip(price):
    """Print the price with a tip of ten percent."""
    print(price + price // 10)

help(add_tip)
```

::: exercise A line of stars
Write a function `banner(text)` that prints the text with a line of `=` above and below, exactly as long as the text.
---
```python run
def banner(text):
    line = "=" * len(text)
    print(line)
    print(text)
    print(line)

banner("Tea stall")
```
:::

::: quiz When do the lines in the body of a function run?
- [ ] When Python reads the `def`
- [x] Each time the function is called
- [ ] Once, at the end of the program
---
Writing a recipe does not cook anything. A function that is never called never runs.
:::

::: recap
- `def name(parameters):` stores a recipe under a name.
- `name(arguments)` runs it.
- Parameters are the openings, arguments are what you put in.
- Names made inside a function live only during that call.
:::
