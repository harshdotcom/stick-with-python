---
title: Tasks and task groups
lead: "A task is a coroutine that has already been started. A task group keeps its tasks together: all finish, or, if one fails, the others are stopped."
docs: "Task groups | https://docs.python.org/3/library/asyncio-task.html#task-groups; Task cancellation | https://docs.python.org/3/library/asyncio-task.html#task-cancellation; ExceptionGroup | https://docs.python.org/3/library/exceptions.html#exception-groups"
---
::: strip
```scene alt="Dev points and sends three helpers off."
ground(204); const d=person(60,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'Off you go!'}); ['ravi','zoya','om'].forEach((n,i)=>person(152+i*62,202,{who:n,look:'r',walk:true,mood:'happy',k:.92}))
```
A **task** runs beside you. You do not have to wait for it yet.

```scene alt="Dev stands at a gate and counts. All three come back."
ground(204); ['ravi','zoya','om'].forEach((n,i)=>person(40+i*56,202,{who:n,look:'r',walk:true,mood:'happy',k:.92})); line(210,204,210,92); line(210,92,300,92); person(262,202,{who:'dev',look:'l',mood:'happy',pose:'wave'}); text(254,64,'all back?',{size:15}); tick(302,60,8)
```
A **task group** has a gate at the end. Nobody goes on before all are back.

```scene alt="Zoya has tripped. Dev calls the others back."
ground(204); person(52,202,{who:'ravi',look:'r',pose:'stop',mood:'oh'}); const z=person(136,202,{who:'zoya',look:'l',mood:'dizzy'}); spark(170,70,13); person(262,202,{who:'dev',look:'l',pose:'stop',mood:'worried',say:'Stop, everyone!'})
```
If one fails, the group calls the others back and tells you what happened.
:::

## Start now, wait later

```python run type
import asyncio

async def bring(what, seconds):
    print("  going for", what)
    await asyncio.sleep(seconds)
    print("  back with", what)
    return what

async def main():
    task = asyncio.create_task(bring("tea", 0.2))
    print("task made, main goes on")
    await asyncio.sleep(0.1)
    print("main does something else")
    print("result:", await task)

asyncio.run(main())
```

`create_task` puts the coroutine on the list of the event loop and returns immediately. The coroutine starts to run when `main` next pauses at an `await`. `await task` waits for it and gives you what it returned.

## The task group

For several tasks, use a `TaskGroup`. The block `async with` ends only when every task is done.

```python run
import asyncio

async def price(shop, seconds, rupees):
    await asyncio.sleep(seconds)
    return shop, rupees

async def main():
    async with asyncio.TaskGroup() as group:
        a = group.create_task(price("corner shop", 0.2, 48))
        b = group.create_task(price("market", 0.1, 41))
        c = group.create_task(price("mall", 0.3, 65))
    best = min((t.result() for t in (a, b, c)), key=lambda x: x[1])
    print("best price:", best)

asyncio.run(main())
```

After the block you may call `result()` without `await`. Everything is finished, guaranteed. This is the tool to reach for first.

## When one fails

```python run
import asyncio

async def work(name, seconds, fails=False):
    try:
        await asyncio.sleep(seconds)
        if fails:
            raise ValueError(f"{name} tripped")
        print(name, "finished")
    except asyncio.CancelledError:
        print(name, "was called back")
        raise                                 # always pass this one on

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(work("Ravi", 0.1))
            group.create_task(work("Zoya", 0.2, fails=True))
            group.create_task(work("Om", 0.5))
    except* ValueError as group_error:
        for e in group_error.exceptions:
            print("problem:", e)

asyncio.run(main())
```

Ravi was already done. Zoya failed, so the group **cancelled** Om. Then it raised.

It does not raise a plain `ValueError`, because several tasks may fail in the same moment. It raises an **exception group**: one parcel with several exceptions inside. `except*`, with a star, opens the parcel and takes out the kinds it knows. What it does not know travels on.

::: trap except without the star
```python run
import asyncio

async def fail():
    raise ValueError("tripped")

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(fail())
    except ValueError:
        print("caught a ValueError")
    except Exception as e:
        print("not a ValueError, but:", type(e).__name__)
        print(e.exceptions)

asyncio.run(main())
```
The parcel is not a `ValueError`, even when there is only one inside. Around a task group, write `except* ValueError`.
:::

## Calling a task back

`task.cancel()` asks a task to stop. At the `await` where the task is waiting, a `CancelledError` is raised **inside** it. So `finally` and `with` still run, and the task can tidy up.

```python run
import asyncio

async def watch():
    try:
        while True:
            print("watching")
            await asyncio.sleep(0.1)
    finally:
        print("camera switched off")

async def main():
    task = asyncio.create_task(watch())
    await asyncio.sleep(0.25)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("the task has stopped")

asyncio.run(main())
```

::: trap Do not swallow the cancel
`CancelledError` is not an ordinary error, so `except Exception` does not catch it. If you catch it yourself in order to tidy up, end with `raise`. A task that ignores the call keeps the group waiting.
:::

::: trap A task that nobody holds
```python run
import asyncio

async def save():
    await asyncio.sleep(0.1)
    print("saved")

async def main():
    asyncio.create_task(save())
    print("main is finished")

asyncio.run(main())
```
"saved" never appears. When `main` ends, `asyncio.run` cancels whatever is still running. The event loop also holds a task only loosely, so one without a name can vanish even earlier. Keep the task, or better, make it in a group.
:::

::: exercise First answer wins
Three servers answer after 0.3, 0.1 and 0.2 seconds. Print the first answer, then cancel the other two. `asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)` returns two sets: finished and still running.
---
```python run
import asyncio

async def server(name, seconds):
    await asyncio.sleep(seconds)
    return f"{name} answered first"

async def main():
    tasks = [
        asyncio.create_task(server("Pune", 0.3)),
        asyncio.create_task(server("Delhi", 0.1)),
        asyncio.create_task(server("Kochi", 0.2)),
    ]
    done, running = await asyncio.wait(
        tasks, return_when=asyncio.FIRST_COMPLETED
    )
    for t in done:
        print(t.result())
    for t in running:
        t.cancel()
    await asyncio.gather(*running, return_exceptions=True)
    print(len(running), "called back")

asyncio.run(main())
```
The last `gather` waits until the cancelled tasks have really stopped. With `return_exceptions=True`, it does not raise their `CancelledError`.
:::

::: quiz A task group has three tasks, and one raises an error. What happens to the others?
- [ ] They run on, and the error comes at the end
- [x] They are cancelled, and then the group raises an exception group
- [ ] The error is ignored unless all three fail
---
A group is all or nothing. That is exactly why it is safer than loose tasks: nothing is left running behind your back.
:::

::: recap
- `create_task` starts a coroutine beside you. `await task` fetches the result.
- `async with asyncio.TaskGroup()` waits for all tasks and stops the rest when one fails.
- Several errors arrive as an exception group. Open it with `except*`.
- `cancel()` raises `CancelledError` inside the task. Tidy up, then pass it on.
:::
