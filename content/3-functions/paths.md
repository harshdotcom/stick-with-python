---
title: "Paths: find your way on the disk"
lead: A path is an address on the disk. pathlib turns it from a piece of text into an object that knows its parts, and what can be done with it.
docs: "pathlib | https://docs.python.org/3/library/pathlib.html"
---
::: strip
```scene alt="Three folders inside each other, home, course and data, and in the last one a file marks.csv."
const f=(x,y,t,c)=>{path(`M${x} ${y}h26l7 8h53v34h-86z`,{fill:c??'y'}); text(x+43,y+31,t,{size:14.5})}; f(14,24,'home'); f(66,82,'course'); f(118,140,'data'); path('M40 66V108H64',{}); path('M92 124V166H116',{}); paper(238,144,72,44,1); text(274,206,'marks.csv',{mono:true,size:12.5}); arrow([206,166],[234,166])
```
Folders in folders. The path says which way to go: `home/course/data/marks.csv`.

```scene alt="Ravi shouts the full address from the top. Om, already standing in course, only says data, marks.csv."
ground(196); person(70,194,{who:'ravi',look:'r',pose:'up',mood:'happy',say:'/home/course/\ndata/marks.csv',smono:true,ssize:12.5}); person(240,194,{who:'om',look:'l',mood:'happy',say:'data/marks.csv',smono:true,ssize:12.5}); text(70,218,'absolute',{size:14}); text(240,218,'relative',{size:14})
```
An **absolute** path starts at the very top. A **relative** one starts where you stand.

```scene alt="Meera holds a label cut into parts: data, marks, .csv."
ground(204); person(48,202,{who:'meera',look:'r',pose:'point',mood:'happy'}); box(112,96,58,34,'data',{mono:true}); box(178,96,64,34,'marks',{mono:true,fill:'y'}); box(246,96,52,34,'.csv',{mono:true,fill:'b'}); text(141,150,'parent',{size:14}); text(210,150,'stem',{size:14}); text(272,150,'suffix',{size:14})
```
A `Path` object knows its parts. You never cut text by hand.
:::

## Build a path

```python run type
from pathlib import Path

file = Path("data") / "marks.csv"
print(file)
print(file.name, file.stem, file.suffix, file.parent)
```

The `/` joins the parts. On Windows, Python writes the path with backslashes, and your program stays the same. That is one good reason not to glue paths together from text.

## Ask and act

```python run
from pathlib import Path

folder = Path("notes")
folder.mkdir(exist_ok=True)

file = folder / "day1.txt"
print(file.exists())
file.write_text("Learned about paths.\n", encoding="utf-8")
print(file.exists(), file.is_file(), folder.is_dir())
print(file.read_text(encoding="utf-8"))
```

- `mkdir` makes a folder. `exist_ok=True` means: no error if it is already there. `parents=True` also makes the folders above it.
- `write_text` and `read_text` open, use and close the file in one step. They are fine for small files.
- `file.open("a", encoding="utf-8")` works like `open`, when you need a mode or a loop.

## Look around

```python run
from pathlib import Path

root = Path("project")
(root / "tests").mkdir(parents=True)
for name in ["app.py", "readme.txt", "tests/test_app.py"]:
    (root / name).write_text("", encoding="utf-8")

print([p.name for p in sorted(root.iterdir())])
print([p.name for p in sorted(root.glob("*.py"))])
print([p.name for p in sorted(root.rglob("*.py"))])
```

`iterdir` gives everything in the folder. `glob` gives what fits a pattern, where `*` stands for anything. `rglob` also looks into all folders below. The order is up to the computer, so sort if it matters.

::: idea Start from your own file
`__file__` is the path of the file in which you write it, so `Path(__file__).parent` is the folder of that file. Build your paths from there, and it does not matter where the program is started.
:::

```python run local
from pathlib import Path

here = Path(__file__).parent
menu = here / "menu.txt"
print(menu.name, "is searched next to the program:", menu.parent == here)
```

::: trap Backslashes in ordinary quotes
```python run
print("C:\new\table")
```
`\n` is a new line and `\t` a jump, so the path falls apart. Use `Path("C:/new/table")`, which Windows understands as well, or a raw text: `r"C:\new\table"`.
:::

::: predict What are the new paths, and does the photo exist?
```python run
from pathlib import Path

photo = Path("trips/goa/beach.jpg")
print(photo.with_suffix(".png"))
print(photo.with_name("sunset.jpg"))
print(photo.exists())
```
---
You get two new paths, and `False`. Nothing happened on the disk: a path is an address, and an address may lead to a house that is not built yet.
:::

::: exercise How big is it?
Make a folder `box` with two text files. Then print the name and size in bytes of each file in it. The size is `path.stat().st_size`.
---
```python run
from pathlib import Path

box = Path("box")
box.mkdir(exist_ok=True)
(box / "a.txt").write_text("tea", encoding="utf-8")
(box / "b.txt").write_text("samosa", encoding="utf-8")

for path in sorted(box.iterdir()):
    print(path.name, path.stat().st_size)
```
:::

::: quiz A program with `open("data.txt")` works for you, and not when a friend starts it from another folder. Why?
- [ ] The file must be opened with `"r"`
- [x] A relative path starts in the folder where the program was started
- [ ] `open` only works in the home folder
---
The same relative path leads to different places, depending on where you stand. `Path(__file__).parent / "data.txt"` always leads to the file next to the program.
:::

::: recap
- `Path("a") / "b.txt"` builds a path that works on every system.
- `.name`, `.stem`, `.suffix` and `.parent` are its parts.
- `.exists()`, `.mkdir()`, `.read_text()` and `.glob()` ask and act.
- Start from `Path(__file__).parent` to find files next to your program.
:::
