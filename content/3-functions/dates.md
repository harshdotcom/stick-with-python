---
title: "Dates and times"
lead: A date is not a text and not a number. Use the types made for it, and always know in which time zone a time is meant.
docs: "datetime | https://docs.python.org/3/library/datetime.html; zoneinfo | https://docs.python.org/3/library/zoneinfo.html"
---
::: strip
```scene alt="Asha stands between two calendar sheets, 5 January and 2 February, and counts the days between them."
ground(204); const s=(x,m,d)=>{box(x,80,66,70,'',{fill:'w'}); box(x,80,66,22,m,{fill:'r',size:14}); text(x+33,138,d,{size:28})}; s(14,'Jan','5'); s(240,'Feb','2'); arrow([84,120],[132,120]); arrow([236,120],[188,120]); person(160,202,{who:'asha',mood:'happy',pose:'shrug',say:'28 days'})
```
Take one date from another, and you get a **duration**. Python knows the length of every month.

```scene alt="Two clocks show different times. One is labelled Delhi, the other London."
ground(204); person(76,202,{who:'ravi',look:'r',mood:'happy',k:.8,pose:'wave'}); person(244,202,{who:'tara',look:'l',mood:'calm',k:.8}); clock(76,30,22,90,195); clock(244,30,22,-90,30); text(76,74,'Delhi 09:30',{size:14}); text(244,74,'London 04:00',{size:14});
```
The same moment has a different time in every zone. A time without a zone is only half a time.

```scene alt="Py holds a card with 2027-01-05, year first."
ground(204); person(60,202,{who:'py',look:'r',pose:'give',mood:'happy'}); box(112,116,190,40,'2027-01-05',{mono:true,size:22,fill:'g'}); text(146,176,'year',{size:14}); text(212,176,'month',{size:14}); text(266,176,'day',{size:14})
```
Write dates as text like this: year, month, day. Nobody can misread it, and it sorts correctly.
:::

## Dates

```python run type
from datetime import date, timedelta

start = date(2027, 1, 5)
end = date(2027, 2, 2)
print(end - start)
print((end - start).days)
print(start + timedelta(weeks=1))
print(start.year, start.month, start.weekday())
```

`end - start` gives a `timedelta`, a length of time. You can add it to a date. `weekday()` counts from Monday = 0, so 1 is a Tuesday. `date.today()` gives today.

Dates that do not exist are refused:

```python error=ValueError
from datetime import date

print(date(2027, 2, 29))
```

## Times, with a zone

A `datetime` is a date with a time. One without a zone is called **naive**, one with a zone **aware**. Make them aware.

```python run
from datetime import datetime, UTC
from zoneinfo import ZoneInfo

call = datetime(2027, 1, 5, 9, 30, tzinfo=ZoneInfo("Asia/Kolkata"))
print(call)
print(call.astimezone(ZoneInfo("Europe/London")))
print(call.astimezone(UTC))
```

All three lines show the same moment. **UTC** is the common reference time of the world. A good habit: store and calculate in UTC, and turn it into the zone of the reader when you show it. For the present moment, write `datetime.now(UTC)`.

::: note On Windows
Windows has no list of time zones that Python can use. If `ZoneInfo` complains, install one with `pip install tzdata`.
:::

::: trap You cannot compare the two kinds
```python error=TypeError
from datetime import datetime, UTC

now = datetime.now(UTC)
deadline = datetime(2027, 1, 5, 12, 0)
print(now < deadline)
```
`deadline` has no zone, so nobody can say whether it is before or after. Give it one: `datetime(2027, 1, 5, 12, 0, tzinfo=UTC)`.
:::

## From text and to text

```python run
from datetime import date, datetime

print(date(2027, 1, 5).isoformat())
print(date.fromisoformat("2027-01-05"))

day = date(2027, 1, 5)
print(day.strftime("%d %B %Y"))
print(f"{day:%a, %d.%m.}")

print(datetime.strptime("05/01/2027", "%d/%m/%Y").date())
```

For files and other programs, use the **ISO** form: `isoformat` and `fromisoformat`. For people, `strftime` writes any pattern: `%d` day, `%m` month, `%Y` year, `%B` name of the month, `%a` short name of the day, `%H` hour, `%M` minute. `strptime` reads a pattern.

::: predict One month later?
```python run
from datetime import date, timedelta

print(date(2027, 1, 31) + timedelta(days=30))
```
---
2 March. A `timedelta` knows days and seconds, but not months, because a month has no fixed length. "One month after 31 January" is a question that people must answer, not a calculation.
:::

::: exercise How long until then?
Write `days_until(today, target)` with both dates as ISO text. It returns the number of days. If the target is in the past, raise a ValueError.
---
```python run
from datetime import date

def days_until(today, target):
    days = (date.fromisoformat(target) - date.fromisoformat(today)).days
    if days < 0:
        raise ValueError(f"{target} is in the past")
    return days

print(days_until("2026-12-30", "2027-01-26"))
```
The function takes `today` as an argument instead of asking the clock. So you can test it, and it gives the same answer tomorrow.
:::

::: quiz Your app has users in Pune and in Berlin. How do you store when a message was sent?
- [ ] In the local time of the sender, without a zone
- [x] In UTC, and convert it for each reader
- [ ] As a text like "half past nine"
---
UTC has no summer time and means the same for everyone. Convert at the last moment, when you show it.
:::

::: recap
- `date` for days, `datetime` for moments, `timedelta` for lengths of time.
- Aware times carry a zone: `datetime.now(UTC)`, `ZoneInfo("Asia/Kolkata")`.
- `isoformat` and `fromisoformat` for programs, `strftime` for people.
- There is no timedelta of one month.
:::
