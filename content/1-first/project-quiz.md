---
title: "Project: guess my number"
lead: A small game with everything from part 1. Build it in four steps, and run it after every one.
docs: "random: generate pseudo-random numbers | https://docs.python.org/3/library/random.html"
---
::: strip
```scene alt="Py hides a number behind the back. Om guesses 50."
ground(204); person(84,202,{who:'py',look:'r',mood:'happy',say:'1 to 100.\nGuess!'}); box(34,128,30,26,'?',{fill:'y',size:17}); person(232,202,{who:'om',look:'l',k:1.25,mood:'happy',say:'50'})
```
Py thinks of a number. You guess.

```scene alt="Py points up and says: higher."
ground(204); person(84,202,{who:'py',look:'r',pose:'up',mood:'happy',say:'Higher!'}); person(232,202,{who:'om',look:'l',k:1.25,mood:'think',say:'75'})
```
After every guess comes a hint: higher or lower.

```scene alt="Om cheers. Py shows the number 62."
ground(204); const p=person(84,202,{who:'py',look:'r',pose:'give',mood:'happy'}); held(p,'62',{fill:'g',size:18,w:42,h:32,dx:8}); person(232,202,{who:'om',look:'l',k:1.25,mood:'happy',pose:'cheer',say:'Yes! In 4 tries.'})
```
When it is right, the game says how many tries you needed.
:::

## Step 1: one guess

Begin with a fixed number. A secret that changes makes it hard to see whether the program works.

```python run stdin="50"
secret = 62
guess = int(input("Your guess: "))
print()
if guess == secret:
    print("Yes!")
elif guess < secret:
    print("Higher!")
else:
    print("Lower!")
```

Test all three paths before you go on: 62, 50 and 70.

## Step 2: again and again

We do not know how many guesses it takes. That calls for `while`.

```python run stdin="50\n75\n62"
secret = 62
guess = 0
tries = 0
while guess != secret:
    guess = int(input("Your guess: "))
    tries += 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
print(f"Yes! In {tries} tries.")
```

`guess = 0` is a trick, so that the question in the `while` has something to look at in the first round.

## Step 3: functions

The comparison is thinking, the rest is talking. Pull them apart. Then you can test the thinking without playing.

```python run type
def hint(guess, secret):
    """Say which way to go."""
    if guess < secret:
        return "Higher!"
    if guess > secret:
        return "Lower!"
    return "Yes!"

print(hint(50, 62))
print(hint(75, 62))
print(hint(62, 62))
```

## Step 4: the whole game

`random.randint(1, 100)` gives a number from 1 to 100, both included. And we do not let a wrong key stop the game: `isdecimal` asks a text whether it is made of digits only.

```python run file=guess.py stdin="fifty\n50\n75\n62" local
import random

def hint(guess, secret):
    """Say which way to go."""
    if guess < secret:
        return "Higher!"
    if guess > secret:
        return "Lower!"
    return "Yes!"

def ask():
    """Ask until the answer is a whole number."""
    while True:
        text = input("Your guess: ").strip()
        if text.isdecimal():
            return int(text)
        print("Digits only, please.")

def play(secret):
    """Play one round and return the number of tries."""
    tries = 0
    while True:
        guess = ask()
        tries += 1
        answer = hint(guess, secret)
        print(answer)
        if guess == secret:
            return tries

random.seed(112)      # take this line out for a real game
tries = play(random.randint(1, 100))
print(f"You needed {tries} tries.")
```

`random.seed` makes the "random" numbers the same in every run. That is good for testing. Without it, every game is new.

::: hand How many guesses do you need at most?
If you always guess in the middle, each answer throws away half of the numbers.
---
100, 50, 25, 12, 6, 3, 1: after 6 wrong guesses only one number is left, so the 7th is always right. This way of searching is called **binary search**, and it comes back in [big-O](@big-o).
:::

::: exercise Make it yours
Choose one: a limit of seven tries, a second round ("Again? y/n"), or the other way round, where you think of a number and the program guesses.
---
The program that guesses keeps two numbers, the lowest and the highest that are still possible. Here `secret` stands in for you.

```python run
secret = 62
low = 1
high = 100
while True:
    guess = (low + high) // 2
    print(guess, end=" ")
    if guess == secret:
        break
    if guess < secret:
        low = guess + 1
    else:
        high = guess - 1
print("found")
```
:::

::: quiz Why does `play` return the number of tries, and not print it?
- [ ] Printing is not allowed in functions
- [x] The caller can then decide what to do with it
- [ ] It is faster
---
Today we print it. Tomorrow you may want to keep a high score. The function does not have to change for that.
:::

::: recap
- Start with the smallest thing that runs, and grow it in steps.
- Fix what is random while you test.
- Separate thinking (functions that return) from talking (`input` and `print`).
- You have built a complete program. Part 2 gives you places to keep many things.
:::
