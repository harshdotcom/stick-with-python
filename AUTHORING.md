# How a lesson is written

One file per lesson, `content/<part>/<id>.md`. The order is in `tools/course.mjs`; a lesson may only use ideas from lessons above it, and links to others as `[text](@lesson-id)`.

## Shape

Front matter: `title`, `lead` (one or two plain sentences; put it in double quotes if it holds a colon), `docs` ("Title | https://...; Title | https://..." : one to three official pages, opened and checked).

Then, in this order, as far as the idea needs it:

1. `::: strip` : 2 or 3 scenes with captions, before any text. The figures ACT OUT the idea, so that someone who sees only the pictures gets it. The first scene is also the picture of the lesson in "Python in pictures", so it must stand alone.
2. Two or three `##` sections. Little theory, then code. One block has `type` (the reader types it by hand).
3. A `::: trace` where names, objects, calls or loops move. It is drawn from a real run.
4. `::: predict Question`, code, `---`, answer.
5. `::: trap Title` : the mistake people really make, with the real error message.
6. `::: exercise Title`, task, `---`, solution (run it).
7. One or two `::: quiz Question`, options `- [ ]` / `- [x]` (exactly one right, not always the same place), `---`, why.
8. `::: recap`, three to five lines.

Also there: `::: idea Title` (one yellow box, for the one rule worth keeping), `::: note`, `::: deep Title` (closed, for the curious), `::: hand` (a sum with a pencil).

About 4 to 6.5 KB with the drawings. Short plain sentences, words a learner of English knows, British spelling. No long dashes, no jokes that need explaining, no "simply" or "just". Explain a term in the sentence where it first appears. Say what is true; if something is specific to CPython or to a version, say so.

## Code blocks

- ` ```python run ` runs and shows its output. Add `type`, `hl=2,4-5` (marked lines), `file=shop.py`, `with=shop.py,main.py` (gives earlier blocks of this lesson to this one as files), `stdin="Asha\n24"`, `args="a b"`, `vary` (output differs each time: ids, times), `stderr` (may write there), `local` (never offer to run it in the page), `py=3.15`.
- ` ```python error=ValueError ` must stop with that error.
- ` ```python test file=test_x.py with=x.py ` runs pytest.
- ` ```python plain ` is a fragment; the page says "not run here". Use it rarely.
- ` ```sh run with=... ` lines starting with `$ ` are commands and really run (python, pytest, mypy, ruff exist); `sh plain` is not run.
- `text`, `toml`, `json`, `http`, `docker`, `csv` are only shown.

Lines of code stay under 78 characters. Four spaces. Names of people come from the cast.

## Trace

    ::: trace Title
    ```python run
    code
    ```
    @ 2 | what the picture shows after line 2 has run
    @ ?4 | just before line 4 runs
    @ 5 x3 | after line 5 has run for the third time from here
    @ start | ...   @ end | ...
    :::

Steps go forward in time. After a line that calls a function, the picture is inside the function. Keep it under 7 names and values short (it must stay under 640 wide, best under 430). `hide=i,x` on the code block hides names.

## Scenes

` ```scene alt="What one sees, in a sentence." ` 320 wide, 230 high (change with `w=640 h=...`; a wide one only outside a strip, never in it). Black lines on paper. y grows downwards. Feet stand on y, usually `ground(204)` and people at 202. A figure is 120 high (head at y-101), so between a head and the top there is room for one bubble. JavaScript, with these calls:

- `person(x, y, {who, look, pose, mood, say, tag, label, k})` returns `{hl, hr, head, top}` (hr: the near hand). who: py (the interpreter, yellow cap), asha, ravi, meera, kabir, zoya, om (a child, smaller), dev, tara. look: 'l', 'r' or nothing for the front. pose: stand point up hold give think shrug cheer stop hips carry read wave pull back both cross. mood: calm happy sad oh angry worried think asleep dizzy. `walk:true`, `run:true`, `sit:true`, `up:20` (in the air), `hr:[x,y]` puts the hand there (reach is 46). say: a speech bubble (`\n` for lines, `smono:true` code letters, `sx`, `sy` move it). tag: a name tag at the feet. label: a word under the feet (then ground at 196). k: size.
- `held(p, 'text', {fill, w, h, dx, dy})` a small box in the near hand. `string(from, to, {sag})` the string from a name to its object. `tag(x, y, 'name')`.
- `box(x,y,w,h,'text',{fill,mono,size,dash,r})` returns `{l,r,t,b}`; `crate` is an open box; `cells(x,y,['1',['2','y'],null],{cw,h,idx:true})` a row of cells; `cabinet(x,y,['"a": 1',['b','y']],{w,rh})` drawers.
- `text(x,y,'words',{size,anchor,mono,c})` (middle by default), `bubble(cx,y,'text',[tx,ty])`, `thought(x,y,w,h,'text',[fromx,fromy])`, `cloud`, `sign(x,y,'text')` on a post, `paper(x,y,w,h, 4 or 'code\nlines', {hl:2,size})`, `laptop(x,y,'text')`, `machine(x,y,w,h,'f(x)')` returns `{in,out}`.
- `arrow([x,y],[x,y],{bend,label,c,dash})`, `line`, `path(d,{fill,c})`, `dot`, `ring(x,y,rx,ry,{fill})`, `cross(x,y)`, `tick(x,y)`, `spark(x,y)`, `door(x,y,{open,label})`, `clock(x,y,r)`, `lock(x,y,k,{open})`, `key(x,y)`, `bin(x,y)`, `gear(x,y,r)`, `glass(x,y,r)` (magnifier), `table(x,y,w)`, `belt(x,y,w)`, `steps(x,y,n,sw,sh)`, `ground(y,x1,x2)`.
- fill: w white, p paper, y yellow, b blue, r red, g green, s sand, k black. Line and text colour c: dim soft r g b. Yellow is a name or the thing that matters now, blue is code that works, green is a result or right, red is wrong or gone.

Text in a scene is 13 to 17 (never under 12). Leave air. Every scene is checked for overlaps by the build, and looked at by a person.

## Check

    COURSE_PYTHON=... node tools/verify.mjs <ids> --show     runs the new examples and prints what they printed
    node tools/build.mjs                                      warnings, broken links
