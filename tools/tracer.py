"""Runs a program and writes down, before every line, which names point to which objects."""
import inspect, io, json, sys, types

src = open(sys.argv[1]).read()
events, objs_kept = [], []
out = io.StringIO()
ATOMS = (int, float, complex, str, bytes, bool, type(None), range)
MAX = 30


def short(v):
    r = repr(v)
    return r if len(r) <= MAX else r[: MAX - 1] + "…"


def is_atom(v):
    return isinstance(v, ATOMS) or type(v).__name__ in ("date", "datetime", "timedelta", "Decimal", "Fraction") or type(v).__module__ == "enum"


def snap(frames):
    objs = {}

    def ref(v):
        if is_atom(v):
            key = f"{type(v).__name__}:{id(v)}"
            objs.setdefault(key, {"k": "atom", "t": type(v).__name__, "v": short(v)})
            return key
        key = str(id(v))
        if key in objs:
            return key
        o = objs[key] = {"t": type(v).__name__}
        item = lambda x: {"v": short(x)} if is_atom(x) else {"r": ref(x)}
        if isinstance(v, (list, tuple, set, frozenset)) or type(v).__name__ == "deque":
            vals = sorted(v, key=repr) if isinstance(v, (set, frozenset)) else list(v)
            o["k"], o["items"] = "seq", [item(x) for x in vals[:8]]
            if len(vals) > 8:
                o["more"] = len(vals) - 8
            if hasattr(v, "_fields"):
                o["k"], o["items"] = "map", [[n, item(getattr(v, n))] for n in v._fields]
        elif isinstance(v, dict):
            o["k"], o["items"] = "map", [[short(k), item(x)] for k, x in list(v.items())[:8]]
        elif isinstance(v, types.FunctionType):
            o["k"], o["v"] = "atom", v.__name__ + "()"
            o["t"] = "function"
        elif isinstance(v, types.MethodType):
            o["k"], o["v"] = "atom", v.__name__ + "()"
        elif isinstance(v, type):
            o["k"], o["v"], o["t"] = "atom", "class " + v.__name__, "class"
        elif type(v).__module__ == "__main__" and hasattr(v, "__dict__"):
            o["k"], o["items"] = "map", [[n, item(x)] for n, x in vars(v).items()]
        elif isinstance(v, types.GeneratorType):
            o["k"], o["v"] = "atom", {"GEN_CREATED": "not started", "GEN_RUNNING": "running", "GEN_SUSPENDED": "paused", "GEN_CLOSED": "finished"}[inspect.getgeneratorstate(v)]
        else:
            o["k"], o["v"] = "atom", type(v).__name__
        objs_kept.append(v)
        return key

    fs = []
    for f in frames:
        top = f.f_code.co_name == "<module>"
        vs = [[n, ref(v)] for n, v in f.f_locals.items() if not n.startswith("__") and n != "annotations" and not isinstance(v, types.ModuleType) and not (isinstance(v, (type, types.FunctionType, types.BuiltinFunctionType)) and getattr(v, "__module__", "") != "__main__")]
        fs.append({"name": "" if top else f.f_code.co_name, "vars": vs})
    return {"frames": fs, "objs": objs}


def tracer(frame, event, arg):
    if frame.f_code.co_filename != "main.py":
        return None
    if frame.f_code.co_name.startswith("<") and frame.f_code.co_name != "<module>":
        return None
    if event in ("line", "return"):
        stack, f = [], frame
        while f and f.f_code.co_filename == "main.py":
            if not (f.f_code.co_name.startswith("<") and f.f_code.co_name != "<module>") and f.f_code.co_qualname not in CLASSES:
                stack.append(f)
            f = f.f_back
        s = snap(stack[::-1])
        s.update(line=frame.f_lineno, ev=event, out=out.getvalue())
        if event == "return" and frame.f_code.co_name != "<module>":
            s["ret"] = short(arg) if is_atom(arg) else type(arg).__name__
        events.append(s)
    return tracer


import ast
CLASSES = {n.name for n in ast.walk(ast.parse(src)) if isinstance(n, ast.ClassDef)}
ns = {"__name__": "__main__"}
main = types.ModuleType("__main__"); sys.modules["__main__"] = main; main.__dict__.update(ns)
code = compile(src, "main.py", "exec")
real, sys.stdout = sys.stdout, out
if len(sys.argv) > 2:
    sys.stdin = io.StringIO(sys.argv[2].replace("\\n", "\n"))
err = None
sys.settrace(tracer)
try:
    exec(code, main.__dict__)
except BaseException as e:
    err = type(e).__name__ + ": " + str(e)
finally:
    sys.settrace(None)
    sys.stdout = real
print(json.dumps({"events": events, "err": err, "out": out.getvalue()}))
