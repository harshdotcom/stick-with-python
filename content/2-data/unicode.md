---
title: Letters, bytes and emoji
lead: A computer stores numbers, not letters. Two agreements stand between them, and most trouble with strange characters comes from mixing them up.
docs: "Unicode guide | https://docs.python.org/3/howto/unicode.html; str.casefold | https://docs.python.org/3/builtins/stdtypes.html#str.casefold; unicodedata.normalize | https://docs.python.org/3/library/unicodedata.html#unicodedata.normalize"
---
::: strip
```scene alt="A big table with the title Unicode. Asha looks up the letter A and finds the number 65."
ground(204); person(52,202,{who:'asha',pose:'point',look:'r',mood:'happy'}); cabinet(118,72,['A     65','a     97','€   8364','न   2344'],{w:150,rh:30,size:14}); text(193,56,'Unicode',{size:16})
```
**Unicode** is one big list. Every character of every script has a number in it.

```scene alt="Dev feeds the euro sign into a machine called encode. Three small boxes of numbers come out."
ground(204); const d=person(38,202,{who:'dev',pose:'give',look:'r'}); held(d,'€',{size:17}); machine(114,96,78,60,'encode',{size:14}); cells(222,110,['E2','82','AC'],{cw:30,h:30,size:13,fill:'g'}); text(267,98,'3 bytes',{size:14}); text(153,84,'UTF-8',{size:15})
```
**UTF-8** says how such a number is written down as bytes, for a file or a network.

```scene alt="Ravi reads the bytes with the wrong table and gets nonsense."
ground(204); person(58,202,{who:'ravi',pose:'hold',look:'r',mood:'dizzy'}); paper(84,96,104,56,'â‚¬ 40',{size:16}); text(136,88,'should be: € 40',{size:14}); person(262,202,{who:'kabir',look:'l',mood:'happy',say:'Wrong table.',sx:250})
```
Reading bytes with another table than the one they were written with gives nonsense.
:::

## A number for every character

```python run type
print(ord("A"), ord("a"), ord("€"))
print(chr(65), chr(8364))
print("A" < "a")
print("\u20ac")
```

`ord` gives the number of a character, its **code point**. `chr` goes back. The comparison of texts uses these numbers, which is why all capitals of English come before the small letters.

A Python `str` is a row of code points. Not bytes, and not always what you would call a letter:

```python run
print(len("cafe"))
print(len("नमस्ते"))
print(len("👍"), len("👍🏽"))
print([hex(ord(c)) for c in "👍🏽"])
```

The thumb with a skin colour is **two** code points: the thumb and the colour. A family emoji can be five or more. So `len` counts code points, and cutting such a text in the middle can take a picture apart.

## From text to bytes and back

Files and networks carry **bytes**, numbers from 0 to 255. To send text, you encode it. To read it, you decode it, with the same agreement.

```python run
text = "€ 40"
data = text.encode("utf-8")
print(data)
print(len(text), len(data))
print(list(data[:3]))
print(data.decode("utf-8"))
print(data.decode("cp1252"))
```

The `b'...'` marks a `bytes` object. UTF-8 needs one byte for an English letter, three for `€` and for most letters of Indian scripts, and four for most emoji. Use it everywhere, unless someone gives you old files in another encoding.

::: trap Bytes that are not text in this encoding
```python error=UnicodeDecodeError
data = "café".encode("cp1252")
print(data.decode("utf-8"))
```
The data was written with one table and read with another. Do not hide this with `errors="ignore"`, because that throws letters away. Find out which encoding the sender used.
:::

::: trap Bytes and text do not mix
```python error=TypeError
print("total: " + b"40")
```
Decode at the edge of your program, as soon as data comes in. Inside, work only with `str`. Encode at the last moment, when it goes out.
:::

## Equal to the eye, different to Python

The é can be stored as one code point, or as an e followed by an accent. Both look the same.

```python run
import unicodedata

one = "caf\u00e9"
two = "cafe\u0301"
print(one, two)
print(one == two, len(one), len(two))

def tidy(text):
    return unicodedata.normalize("NFC", text).casefold()

print(tidy(one) == tidy(two))
print("STRASSE".lower() == "straße", "STRASSE".casefold() == "straße".casefold())
```

`normalize("NFC", ...)` brings both to the short form. `casefold` is like `lower`, but made for comparing in all languages. If people type names, search words or e-mail addresses, tidy both sides before you compare them.

::: predict How long is it?
```python run
word = "né"
print(len(word), len(word.encode("utf-8")))
```
---
Two characters, three bytes. The n needs one byte, the é two.
:::

::: exercise A fair comparison
Write `same(a, b)`, which says whether two inputs mean the same word. Ignore capital letters, spaces at the ends, and the two ways of writing an accent. Test it with `" CAFE\u0301"` and `"café"`.
---
```python run
import unicodedata

def same(a, b):
    def tidy(text):
        return unicodedata.normalize("NFC", text.strip()).casefold()
    return tidy(a) == tidy(b)

print(same(" CAFE\u0301", "café"))
print(same("tea", "coffee"))
```
:::

::: quiz A file shows `â‚¬` where `€` should be. What happened?
- [ ] The file is damaged and the sign is lost
- [x] It was written as UTF-8 and read with another encoding
- [ ] Python cannot show the euro sign
---
The bytes are fine. Read them again as UTF-8, and the sign is back.
:::

::: recap
- A `str` is a row of Unicode code points. `ord` and `chr` go from character to number and back.
- `encode` turns text into bytes, `decode` turns bytes into text. Use UTF-8.
- `len` counts code points, and one emoji can be several.
- To compare what people typed, use `strip`, `normalize` and `casefold`.
:::
