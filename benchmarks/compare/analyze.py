"""Verify the recorded paired comparisons and report ratios of medians."""
from pathlib import Path
import json
import math
from statistics import median

ROOT = Path(__file__).resolve().parent / "results"


def read(name):
    return json.loads((ROOT / (name + ".json")).read_text())


def rows(name):
    return [json.loads(s) for s in (ROOT / (name + ".jsonl")).read_text().splitlines()]


def show(label, pair, n):
    a, b = pair
    assert len(a) == len(b) == n
    assert all(math.isfinite(v) and v > 0 for v in [*a, *b])
    x, y = median(a), median(b)
    wins = sum(u > v for u, v in zip(a, b))
    print(f"{label:36} {x:10.5f} {y:10.5f} {x/y:6.3f}x  {wins}/{n}")


print(f"{'milliseconds':36} {'old':>10} {'new':>10}  ratio    wins")
grid, api = read("grid"), read("api")
assert len(grid["trials"]) == 32 and len(api["trials"]) == 14
assert not grid["adapter"]["isFallbackAdapter"]
assert (api["n"], api["m"], api["steps"]) == (94893, 3260967, 300)
for c in [32, 256]:
    trials = [r for r in grid["trials"] if r["cutoff"] == c]
    pair = [[r for r in trials if r["variant"] == name] for name in ("baseline", "optimized")]
    for group in pair:
        assert [r["seed"] for r in group] == list(range(201, 209))
        for r in group:
            assert r["n"] == api["n"] and r["sha256"] == api["sha256"]
            assert r["visits"] == r["arcs"] * r["steps"] == 6616827000
            assert r["steps"] == 1000 and r["G"] == 256 and r["theta"] == 0
            assert max(r["initial"]["replay"], r["replay"]) < 1e-5
    show(f"Audited Grid{c} / step", [[r["ms"] for r in group] for group in pair], 8)
    for probe in ("initial", "final"):
        errors = [100 * median((r["initial"] if probe == "initial" else r)["relativeL2"]
                               for r in group) for group in pair]
        print(f"  {probe} relative L2 (%)           {errors[0]:10.5f} {errors[1]:10.5f}")
    runs = [r for r in api["trials"] if r["cutoff"] == c and not r["warmup"]]
    assert [r["seed"] for r in runs] == list(range(301, 307))
    assert all(min(r["meanEdge"]) > 0 for r in runs)
    show(f"layoutGPU Grid{c} / 300 steps", list(zip(*(r["times"] for r in runs))), 6)

for r in rows("host"):
    show(f"Host only {r['n']} / call", r["times"], 10)
for r in rows("force"):
    assert r["positionsByteIdentical"]
    show(f"Force {r['nodes']} {r['initial']} / step", [r["baseline"], r["optimized"]], 11)
for r in rows("raster"):
    show(f"Raster {r['n']}/{r['m']} {r['zoom']}x {r['mode']}", r["samples_ms"], 21)

graph, star = read("graph"), read("star")
assert graph["nodes"] == star["count"] and graph["byteIdentical"]
show("Starweave generation", graph["times"], 10)
assert len(star["checks"]) == 6
assert all(c["error"] == c["mismatch"] == c["max"] == 0 for c in star["checks"])
assert star["wrong"] == 0 and len(star["queries"]) == 12
show("Starweave pick", star["pick"], 12)
for r in star["measurements"]:
    show(f"Starweave {r['scale']}x links={r['links']} / frame", r["times"], 9)
