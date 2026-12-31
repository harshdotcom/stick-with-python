---
title: Logging
lead: "When a program runs alone at night, nobody sees its prints. A log is its diary: with the time, how serious it was, and who wrote it."
docs: "Logging HOWTO | https://docs.python.org/3/howto/logging.html; logging | https://docs.python.org/3/library/logging.html"
---
::: strip
```scene alt="Py works at night under a clock and says something, but nobody is there."
ground(204); clock(256,56,22,-90,0); person(96,202,{who:'py',look:'r',mood:'worried',say:'disk nearly full'}); text(238,130,'3 at night,\nnobody listens',{size:15,c:'soft'})
```
`print` speaks into an empty room. In the morning the words are gone.

```scene alt="Py writes into a big book. Each line has a time and a level."
ground(204); const p=person(52,202,{who:'py',look:'r',pose:'give',mood:'calm'}); paper(100,82,200,92,'03:10 INFO    saved\n03:12 WARNING disk 91%\n03:15 ERROR   no space',{size:13,hl:3}); 
```
A **log** keeps each message with its time and its level.

```scene alt="Four messages come to a dashed line. DEBUG and INFO are stopped, WARNING and ERROR get through to Tara."
ground(204); [['DEBUG',0],['INFO',0],['WARNING',1],['ERROR',1]].forEach(([t,ok],i)=>{const y=52+i*37; box(12,y,78,28,t,{mono:true,size:13,fill:ok?'r':'w'}); if(ok) arrow([96,y+14],[196,y+14]); else {arrow([96,y+14],[132,y+14],{c:'dim'}); cross(166,y+14,7)}}); line(146,44,146,200,{dash:true}); text(146,30,'level = WARNING',{mono:true,size:14}); person(262,202,{who:'tara',look:'l',mood:'calm',pose:'point',k:.95})
```
You choose how much gets through. Quiet on most days, talkative when you are hunting a bug. You change one setting, not every message.
:::

## Five levels

```python run type stderr
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
)
log = logging.getLogger("shop")

log.debug("cart is %s", {"tea": 2})
log.info("order %s saved", 1042)
log.warning("only %d cups left", 3)
log.error("payment refused")
```

| Level | Use it for |
| --- | --- |
| `DEBUG` | details for the person hunting a bug |
| `INFO` | the normal milestones: started, saved, sent |
| `WARNING` | strange, but the program goes on |
| `ERROR` | one job failed |
| `CRITICAL` | the program itself cannot go on |

The debug line is missing, because the level is `INFO`. Everything below the level is dropped.

The log goes to **stderr**, the second output channel, so it does not mix with the real output of your program. Pass `filename="shop.log"` to `basicConfig` to write to a file, and add `%(asctime)s` to the format for the time.

## Who sets it up?

There are two roles, and they should not be mixed.

**Every module** asks for its own logger, named after itself, and writes:

```python plain
import logging

log = logging.getLogger(__name__)
```

**The main program**, once, at the start, decides the level and where it goes. A library that calls `basicConfig` would take that decision away from its users.

Because loggers have names with dots, you can turn one part up and leave the others quiet:

```python run stderr
import logging

logging.basicConfig(level=logging.WARNING, format="%(name)s: %(message)s")
logging.getLogger("shop.payment").setLevel(logging.DEBUG)

logging.getLogger("shop.cart").debug("not shown")
logging.getLogger("shop.payment").debug("shown")
```

## Log an error with its traceback

Inside `except`, `log.exception` writes your message **and** the whole traceback, and the program goes on:

```python run stderr
import logging

logging.basicConfig(format="%(levelname)s %(message)s")
log = logging.getLogger("import")

for row in ["12", "x", "30"]:
    try:
        print(int(row))
    except ValueError:
        log.exception("row %r skipped", row)
```

::: trap Printing the error and losing the rest
`except Exception as e: print(e)` keeps "invalid literal" and throws away **where** it happened. With `log.exception` you keep the place, the line and the chain of calls. At three in the morning, that is the difference between five minutes and five hours.
:::

::: trap Secrets in the diary
Logs are copied, mailed and kept for years. Never write passwords, tokens, card numbers or whole requests into them. Log the order number, not the customer's data.
:::

::: note Why %s and not an f-string?
In `log.debug("cart is %s", cart)`, the text is put together only if the message really gets out. An f-string is built every time, also when the level throws it away. Tools can also group messages by their pattern.
:::

::: predict What appears?
```python run stderr
import logging

logging.info("starting")
logging.warning("low battery")
```
---
Only the warning. Without any setup, the level is `WARNING`. That is why "my log.info does nothing" is such a common question: the main program never called `basicConfig(level=logging.INFO)`.
:::

::: exercise Choose the level
Which level fits? (a) a user typed a wrong password, (b) the program could not open its database at the start, (c) the value of a variable inside a loop, (d) the nightly copy finished.
---
(a) `INFO`, or `WARNING` if it happens many times in a row: a wrong password is normal life. (b) `CRITICAL`: nothing can work. (c) `DEBUG`. (d) `INFO`: a milestone. You will want to see it when one morning it is **missing**.
:::

::: quiz Where should `basicConfig` be called?
- [ ] In every module that writes a log
- [x] Once, where the program starts
- [ ] In the library that has the most messages
---
Modules only ask for a logger and write. One place decides what is shown and where it goes.
:::

::: recap
- `log = logging.getLogger(__name__)` in each module.
- `basicConfig(level=..., format=...)` once, in the main program.
- DEBUG, INFO, WARNING, ERROR, CRITICAL: the level decides what gets through.
- `log.exception(...)` inside `except` keeps the traceback.
- No secrets in logs.
:::
