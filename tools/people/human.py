import sys, json, numpy as np
import os
import library as pack

A = os.environ.get("PEOPLE_DATA", "node_modules/ara3d-data/assets") + "/"
META, B = pack.load(A + "base.pack")
TM, T = pack.load(A + "targets.pack")
CAT = json.load(open(A + "catalog.json"))
BASE = B["positions"].reshape(-1, 3).astype(np.float64)
FV = B["faceVerts"].reshape(-1, 4)
FU = B["faceUVs"].reshape(-1, 4)
UV = B["uvs"].reshape(-1, 2)
REG = B["regions"]
BONES = META["bones"]
NAMES = [b["name"] for b in BONES]


def delta(name):
    o, n, s = TM["targets"][name]
    i = np.cumsum(T["idx"][o : o + n].astype(np.int64))
    g = (
        lambda a: np.cumsum((T[a + "lo"][o : o + n].astype(np.uint16) | (T[a + "hi"][o : o + n].astype(np.uint16) << 8)).astype(np.int64))
        .astype(np.uint16)
        .astype(np.int16)
        .astype(np.float64)
        * s
    )
    return i, np.stack([g("x"), g("y"), g("z")], 1)


def tri(v):  # min average max weights
    return {"min": max(0, 1 - 2 * v), "average": 1 - abs(2 * v - 1), "max": max(0, 2 * v - 1)}


def shape(gender=1.0, age=25, race=(("caucasian", 0.6), ("african", 0.4)), muscle=0.5, weight=0.5, height=0.5, prop=0.6, extra={}):
    """gender 0 female 1 male."""
    p = BASE.copy()
    w = {}
    ages = {"young": 1 - max(0, (age - 25) / 65), "old": max(0, (age - 25) / 65)}
    for g, gw in (("female", 1 - gender), ("male", gender)):
        for a, aw in ages.items():
            if gw * aw <= 0:
                continue
            for r, rw in race:
                w[f"macrodetails/{r}-{g}-{a}"] = gw * aw * rw
            for m, mw in tri(muscle).items():
                for k, kw in tri(weight).items():
                    f = gw * aw * mw * kw
                    if f <= 0:
                        continue
                    w[f"macrodetails/universal-{g}-{a}-{m}muscle-{k}weight"] = f
                    h = tri(height)
                    for e in ("min", "max"):
                        w[f"macrodetails/height/{g}-{a}-{m}muscle-{k}weight-{e}height"] = f * h[e]
                    for e, v in (("ideal", max(0, 2 * prop - 1)), ("uncommon", max(0, 1 - 2 * prop))):
                        w[f"macrodetails/proportions/{g}-{a}-{m}muscle-{k}weight-{e}proportions"] = f * v
    w.update(extra)
    miss = []
    for n, v in w.items():
        if v == 0:
            continue
        if n not in TM["targets"]:
            miss.append(n)
            continue
        i, d = delta(n)
        p[i] += d * v
    if miss:
        print("missing", miss[:4], len(miss))
    return p


def proxy(p, f):
    m, a = pack.load(A + f)
    r = a["refs"].reshape(-1, 3)
    w = a["weights"].reshape(-1, 3)
    o = a["offsets"].reshape(-1, 3)
    s = np.array([abs(p[c[0]][k] - p[c[1]][k]) / c[2] if c else 1 for k, c in enumerate(m.get("scale") or [None] * 3)])
    v = (p[r] * w[..., None]).sum(1) + o * s
    return m, a, v, r, w


def weights():
    W = np.zeros((len(BASE), len(NAMES)), np.float32)
    o = B["wOff"]
    v = np.repeat(np.arange(len(BASE)), np.diff(o))
    W[v, B["wBone"]] = B["wVal"]
    return W


def joint(p, n):
    return p[META["joints"][n]].mean(0)
