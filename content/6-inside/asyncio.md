---
title: "asyncio: one cook, many pots"
lead: An async function can pause at a wait and let others go on. One thread is enough to look after thousands of waits.
docs: "Coroutines and tasks | https://docs.python.org/3/library/asyncio-task.html; Developing with asyncio | https://docs.python.org/3/library/asyncio-dev.html"
---
::: strip
```scene alt="Meera puts a pot on and says: await."
ground(204); const pot=x=>{box(x-24,160,48,32,'',{fill:'r',r:3}); line(x-30,158,x+30,158); line(x-14,192,x-14,204); line(x+14,192,x+14,204)}; const m=person(76,202,{who:'meera',look:'r',pose:'give',mood:'happy',say:'await boil()',smono:true}); pot(190); path('M182 148Q176 140 182 132M198 148Q192 140 198 132',{c:'dim'}); text(262,112,'this takes\na while',{size:14,c:'soft'})
```
`await` means: this will take a while. Do not stand here. Come back when it is ready.

```scene alt="Meera moves on to a second pot while the first one boils."
ground(204); const pot=(x,f)=>{box(x-24,160,48,32,'',{fill:f,r:3}); line(x-30,158,x+30,158); line(x-14,192,x-14,204); line(x+14,192,x+14,204)}; pot(56,'r'); path('M48 148Q42 140 48 132M64 148Q58 140 64 132',{c:'dim'}); person(166,202,{who:'meera',look:'r',pose:'give',walk:true,mood:'happy',say:'Meanwhile ...'}); pot(260,'y')
```
In the meantime the same Meera looks after something else.

```scene alt="A green tick over the first pot. Meera turns back to it."
ground(204); const pot=(x,f)=>{box(x-24,160,48,32,'',{fill:f,r:3}); line(x-30,158,x+30,158); line(x-14,192,x-14,204); line(x+14,192,x+14,204)}; pot(66,'g'); tick(66,136,10); person(170,202,{who:'meera',look:'l',pose:'give',walk:true,mood:'happy',say:'Back to you.'}); pot(270,'r'); path('M262 148Q256 140 262 132M278 148Q272 140 278 132',{c:'dim'})
```
When the first pot is ready, she goes on **exactly where she had paused**.
:::

## async and await

A function that starts with `async def` is a **coroutine function**. It may contain `await`. `asyncio.run` starts the first one, and with it the **event loop**, which decides who goes on next.

```python run type
import asyncio

async def boil(what, seconds):
    print(what, "goes on the stove")
    await asyncio.sleep(seconds)          # pause here, let others run
    print(what, "is ready")
    return what

async def main():
    done = await asyncio.gather(boil("rice", 0.3), boil("tea", 0.1))
    print(done)

asyncio.run(main())
```

Rice starts, pauses, tea starts, pauses. After 0.1 seconds tea goes on, later rice. No second thread is needed. `gather` waits for all of them and keeps their order.

`asyncio.sleep` stands for any wait here: a web request, a database, a message from a user. Real programs use libraries that offer an `await` for these.

## await alone does not overlap

```python run vary
import asyncio
import time

async def ask(n):
    await asyncio.sleep(0.3)
    return n

async def main():
    start = time.perf_counter()
    a = await ask(1)
    b = await ask(2)
    print(f"await, await: {time.perf_counter() - start:.1f} s")

    start = time.perf_counter()
    a, b = await asyncio.gather(ask(1), ask(2))
    print(f"gather:       {time.perf_counter() - start:.1f} s")

asyncio.run(main())
```

`await ask(1)` says: finish this, then go to the next line. To let two waits overlap, both must be **started** before you wait. `gather` does that. The [next lesson](@tasks) shows the tool for real programs.

::: trap The forgotten await
```python run stderr
import asyncio

async def save(note):
    print("saved:", note)

async def main():
    save("buy milk")               # no await
    print("done")

asyncio.run(main())
```
Calling a coroutine function does **not** run it. It only makes a coroutine object, like a recipe that nobody cooks. Python warns you with "was never awaited". Take that warning seriously: the note was not saved.
:::

::: trap One blocker stops everyone
```python run vary
import asyncio
import time

async def polite():
    for _ in range(3):
        await asyncio.sleep(0.1)
        print("  polite works a little")

async def rude():
    time.sleep(0.5)                # waits without letting go
    print("rude is finished")

async def main():
    await asyncio.gather(rude(), polite())

asyncio.run(main())
```
There is only one cook. `time.sleep` is not `await asyncio.sleep`: it holds the whole kitchen. The same is true for a long computation, or for a library that knows nothing of `async`. In [async tools](@async-tools) you will see how to send such work to a thread.
:::

::: idea Between two awaits, nobody interrupts you
A coroutine gives up its turn only at an `await`. The code in between runs in one piece. That makes races much rarer than with threads. They are still possible when you read something, `await`, and then write.
:::

::: predict In what order do the letters come?
```python run
import asyncio

async def one():
    print("A")
    await asyncio.sleep(0)         # let the others have a turn
    print("B")

async def two():
    print("C")
    print("D")

async def main():
    await asyncio.gather(one(), two())

asyncio.run(main())
```
---
A, then the pause, then C and D together (there is no `await` between them), then B.
:::

::: exercise A slow quiz
`ask(question, seconds)` waits, then returns the question in capital letters. Ask three questions at the same time and print the answers, with one line that says how many there were.
---
```python run
import asyncio

async def ask(question, seconds):
    await asyncio.sleep(seconds)
    return question.upper()

async def main():
    answers = await asyncio.gather(
        ask("tea?", 0.3), ask("rice?", 0.1), ask("dal?", 0.2)
    )
    for a in answers:
        print(a)
    print(len(answers), "answers")

asyncio.run(main())
```
The order is that of the questions, although "rice?" was answered first.
:::

::: quiz What does `await x` do?
- [ ] It starts x in a new thread
- [x] It pauses this coroutine until x is done, and lets others run meanwhile
- [ ] It stops the whole program until x is done
---
`time.sleep` would stop everything. `await` stops only the one who says it.
:::

::: recap
- `async def` makes a coroutine function. Calling it runs nothing yet.
- `await` pauses here and lets the event loop run others.
- `asyncio.run(main())` starts everything. You call it once, from ordinary code.
- Never block inside async code: no `time.sleep`, no long sums.
:::
