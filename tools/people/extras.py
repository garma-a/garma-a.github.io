# Things people wear that no wardrobe had: hood, long coat, headscarf, gown, cap, glasses, headset, stethoscope, badge.
import numpy as np
from scipy.spatial import cKDTree
from human import *


def plain(colour, n=8):
    c = [int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return np.ones((n, n, 4), np.float32) * np.array([*c, 1], np.float32)


def grid(P, close=False, flip=False):
    """P: rows × columns × 3 → points and quads, with a texture that lies flat on it."""
    n, m = P.shape[:2]
    i = np.arange(n - 1)[:, None] * m
    a = np.arange(m - 1)[None]
    q = np.stack([i + a, i + a + 1, i + m + a + 1, i + m + a], -1).reshape(-1, 4)
    if not flip:
        q = q[:, ::-1]
    lu = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2).mean(0))])
    lv = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1))])
    k = max(lu[-1], lv[-1])
    uv = np.stack([np.broadcast_to(lu / k, (n, m)), 1 - np.broadcast_to((lv / k)[:, None], (n, m))], -1).reshape(-1, 2)
    return P.reshape(-1, 3), q, uv


def near(p, v, only=None):
    k = np.where((REG < 10) if only is None else np.isin(REG, only) & (REG < 10))[0]
    d, i = cKDTree(p[k]).query(v, k=6)
    w = 1 / (d + 0.05) ** 2
    w /= w.sum(1, keepdims=True)
    return (WB()[k[i]] * w[..., None]).sum(1)


_W = None


def WB():
    global _W
    if _W is None:
        _W = weights()
    return _W


def solid(name, n):
    W = np.zeros((n, len(NAMES)), np.float32)
    W[:, NAMES.index(name)] = 1
    return W


def tube(path, r, m=10, close=False, flat=1.0, up=None):
    path = np.asarray(path, float)
    n = len(path)
    t = np.gradient(path, axis=0) if not close else np.roll(path, -1, 0) - np.roll(path, 1, 0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    r = np.broadcast_to(r, n)
    u = np.array(up if up is not None else [0, 1, 0.0])
    a = np.cross(t, u)
    a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9
    b = np.cross(t, a)
    th = np.linspace(0, 2 * np.pi, m + 1)
    P = path[:, None] + (a[:, None] * np.cos(th)[None, :, None] * flat + b[:, None] * np.sin(th)[None, :, None]) * r[:, None, None]
    if close:
        P = np.concatenate([P, P[:1]], 0)
    return P


def ball(c, r, n=8, m=14):
    a = np.linspace(0, np.pi, n)[:, None]
    b = np.linspace(0, 2 * np.pi, m + 1)[None]
    P = np.stack([np.sin(a) * np.cos(b), np.cos(a) * np.ones_like(b), np.sin(a) * np.sin(b)], -1) * np.array(r) + np.array(c)
    return P


NECK = 7.0


def J(p, n):
    return p[META["joints"][BONES[NAMES.index(n)]["head"]]].mean(0)


def noise(x, seed=0):
    """Soft 3D noise from −1 to 1."""
    i = np.floor(x).astype(np.int64)
    f = x - i
    f = f * f * (3 - 2 * f)

    def h(a):
        n = (a[..., 0] * 374761393 + a[..., 1] * 668265263 + a[..., 2] * 1274126177 + seed * 982451653) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFF) / 32767.5 - 1

    o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                o = o + h(i + np.array([a, b, c])) * (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
    return o


def neckline(parts):
    q = next(q for q in parts if q.name == "top")
    e = np.concatenate([q.fv[:, [0, 1]], q.fv[:, [1, 2]], q.fv[:, [2, 3]], q.fv[:, [3, 0]]])
    e = e[e[:, 0] != e[:, 1]]
    s = np.sort(e, 1)
    u, n = np.unique(s, axis=0, return_counts=True)
    b = u[n == 1]
    y = q.v[b].mean(1)
    b = np.unique(b[(y[:, 1] > 5.4) & (abs(y[:, 0]) < 1.6)])
    return q.v[b]


def ring_at(points, c, angles, pick=np.max, wide=0.16):
    a = np.arctan2(points[:, 0] - c[0], points[:, 2] - c[2])
    r = np.hypot(points[:, 0] - c[0], points[:, 2] - c[2])
    o = []
    for t in angles:
        d = np.abs((a - t + np.pi) % (2 * np.pi) - np.pi)
        k = d < wide
        o.append(pick(r[k]) if k.any() else np.nan)
    o = np.array(o)
    g = np.isfinite(o)
    return np.interp(np.arange(len(o)), np.where(g)[0], o[g])


def smooth(r, n=2, wrap=True):
    for _ in range(n):
        r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4 if wrap else np.convolve(np.pad(r, 1, "edge"), [0.25, 0.5, 0.25], "valid")
    return r


def hood(c, p, parts, hide, e):
    from cook import Part

    L = neckline(parts)
    m = 48
    th = np.linspace(-np.pi, np.pi, m + 1)
    mid = L.mean(0)
    R = ring_at(L, mid, th[:-1], np.mean, 0.3)
    a = np.arctan2(L[:, 0] - mid[0], L[:, 2] - mid[2])
    o = np.argsort(a)
    Y = np.interp(th[:-1], a[o], L[o, 1], period=2 * np.pi)
    R = smooth(R, 4)
    Y = smooth(Y, 4)
    R = np.append(R, R[0])
    Y = np.append(Y, Y[0])
    prof = np.array(
        [(-0.04, -0.1), (0.02, 0.16), (0.14, 0.36), (0.34, 0.46), (0.58, 0.38), (0.78, 0.12), (0.86, -0.28), (0.8, -0.72), (0.62, -1.05), (0.36, -1.2), (0.12, -1.1)]
    )
    back = (1 - np.cos(th)) / 2
    k = 0.34 + 0.95 * back**1.6
    P = np.zeros((len(prof), m + 1, 3))
    for i, (out, up) in enumerate(prof):
        drop = up * (k if up > 0 else k * (0.55 + 0.75 * back))
        r = R + out * k * 1.15
        P[i] = np.stack([mid[0] + np.sin(th) * r, Y + drop, mid[2] + np.cos(th) * r], -1)
    d = noise(P * 1.7, 5) * 0.07 + noise(P * 3.4, 6) * 0.03
    P += (P - mid) / np.linalg.norm(P - mid, axis=2, keepdims=True) * d[..., None] * np.linspace(0, 1, len(prof))[:, None, None]
    v, q, uv = grid(P)
    out = [Part("hood", v, q, q, uv, near(p, v, [1, 2]), "cloth", plain(e["colour"], 256), None, 0.92, 1, both=True)]
    for s in (-1, 1):
        x = s * 0.42
        z = lambda y: mid[2] + 1.35 + np.interp(y, [3.8, 5.6], [0.62, 0.1])
        ys = np.linspace(Y[m // 2] - 0.05, Y[m // 2] - 1.75, 12)
        path = np.stack([x + np.sin(ys * 2) * 0.05, ys, np.array([surface(parts, x, y) + 0.06 for y in ys])], -1)
        P = tube(path, 0.045, 6, up=[0, 0, 1])
        v, q, uv = grid(P)
        out.append(Part("string", v, q, q, uv, near(p, v, [2]), "cloth", plain(e.get("string", "#d9d3e6")), None, 0.8, 0.6))
    return out


def surface(parts, x, y, names=("top",)):
    best = -9
    for q in parts:
        if q.name in names:
            u = np.unique(q.fv)
            v = q.v[u]
            k = (abs(v[:, 0] - x) < 0.4) & (abs(v[:, 1] - y) < 0.4)
            if k.sum() > 3:
                w = np.exp(-((v[k, 0] - x) ** 2 + (v[k, 1] - y) ** 2) * 12)
                f = v[k, 2] > v[k, 2].max() - 0.5
                best = max(best, (v[k, 2] * w * f).sum() / (w * f).sum())
    return best


def skirt(p, parts, y0, y1, flare, gap, rows=16, names=("top",), m=56, grow=0.03, sway=0.05):
    """A coat below the waist: it starts on the jacket and hangs down around both legs."""
    c = J(p, "spine05")
    V = np.concatenate([q.v[np.unique(q.fv)] for q in parts if q.name in names])
    arm = abs(V[:, 0]) < 2.75
    V = V[arm]
    th = np.linspace(gap[0], 2 * np.pi - gap[0], m) if gap else np.linspace(0, 2 * np.pi, m + 1)
    r0 = smooth(ring_at(V[abs(V[:, 1] - y0) < 0.35], c, th), 2, False)
    rh = smooth(ring_at(V[abs(V[:, 1] - min(y0, 1.4)) < 0.5], c, th), 3, False)
    L = np.concatenate([p[(REG == 3) | (REG == 7)]])
    hip = smooth(ring_at(L[(L[:, 1] > 0) & (L[:, 1] < 2)], c, th), 3, False) + 0.25
    big = np.maximum(np.maximum(r0, rh), hip)
    P = []
    for t in np.linspace(0, 1, rows):
        y = y0 + (y1 - y0) * t
        k = min(1, t * 2.6)
        k = k * k * (3 - 2 * k)
        r = (r0 * (1 - k) + big * k) * (1 + (flare - 1) * t**1.2) + grow * min(1, t * rows)
        r = r * (1 + sway * t * np.sin(th * 9 + np.sin(th * 3) * 1.3 + 2) * 0.8 + sway * t * np.sin(th * 5 + 1) * 0.6)
        a = th if not gap else np.linspace(gap[0] + (gap[1] - gap[0]) * t, 2 * np.pi - gap[0] - (gap[1] - gap[0]) * t, m)
        P.append(np.stack([c[0] + np.sin(a) * r, np.full(len(a), y), c[2] + np.cos(a) * r], -1))
    return np.array(P)


def hang(p, v, y0, y1, most=0.62):
    """Cloth around the legs follows both of them a little, and the hips the rest."""
    I = NAMES.index
    t = np.clip((y0 - v[:, 1]) / (y0 - y1), 0, 1)
    s = np.clip(v[:, 0] / 1.4 * 0.5 + 0.5, 0, 1)
    s = s * s * (3 - 2 * s)
    k = most * np.clip(t * 1.8, 0, 1)
    W = np.zeros((len(v), len(NAMES)), np.float32)
    W[:, I("upperleg01.L")] = k * s
    W[:, I("upperleg01.R")] = k * (1 - s)
    W[:, I("root")] = 1 - k
    up = np.clip((v[:, 1] - y0 + 0.6) / 0.6, 0, 1)[:, None]
    return W * (1 - up) + near(p, v, [2, 3]) * up


def coat(c, p, parts, hide, e):
    from cook import Part

    y0, y1 = e.get("from", 2.0), e.get("to", -3.0)
    P = skirt(p, parts, y0, y1, e.get("flare", 1.16), e.get("gap", (0.07, 0.24)), 18)
    v, q, uv = grid(P)
    for o in parts:
        if o.name == "top":
            k = ~((o.v[o.fv][:, :, 1].max(1) < y0 - 0.25) & (abs(o.v[o.fv][:, :, 0]).max(1) < 2.9))
            o.fv = o.fv[k]
            o.fu = o.fu[k]
    return [Part("coat", v, q, q, uv, hang(p, v, y0, y1), "cloth", plain(e["colour"], 256), None, 0.85, 1, both=True)]


def gown(c, p, parts, hide, e):
    from cook import Part

    y0, y1 = 4.9, -7.2
    P = skirt(p, parts, y0, y1, 1.42, None, 30, m=72, grow=0.05, sway=0.085)
    v, q, uv = grid(P)
    out = [Part("gown", v, q, q, uv, hang(p, v, 1.8, y1, 0.45), "cloth", plain(e["colour"], 256), None, 0.8, 1, both=True)]
    for s in "LR":
        a, b = J(p, "upperarm01." + s), J(p, "wrist." + s)
        el = J(p, "lowerarm01." + s)
        t = np.linspace(0, 1, 14)
        path = np.where(t[:, None] < 0.5, a + (el - a) * t[:, None] * 2, el + (b - el) * (t[:, None] * 2 - 1))
        r = np.interp(t, [0, 0.16, 0.5, 1], [0.6, 0.98, 1.2, 2.0])
        path = a + (path - a) * 0.93
        d_ = (b - a) / np.linalg.norm(b - a)
        pp = np.cross([0, 0, 1.0], d_)
        pp *= np.sign(pp[1])
        path = path + pp * np.maximum(0, r - 0.78)[:, None]
        P = tube(path, r, 28, up=[0, 0, 1.0])
        P[..., 1] -= (t[:, None] ** 2 * 0.55) * (1 - np.cos(np.linspace(0, 2 * np.pi, 29))[None] * 0)
        P += noise(P * 1.3, 9)[..., None] * 0.09
        v, q, uv = grid(P)
        W = near(p, v, [2, 4, 5])
        out.append(Part("gown", v, q, q, uv, W, "cloth", plain(e["colour"], 256), None, 0.8, 1, both=True))
    n = J(p, "neck01")
    V = np.concatenate([q.v[np.unique(q.fv)] for q in parts + out[:1] if q.name in ("top", "gown")])
    T = next(q for q in parts if q.name == "top")
    T = T.v[np.unique(T.fv)]
    from scipy.interpolate import PchipInterpolator

    ys = np.linspace(-2.6, 5.7, 20)
    xs = 1.0 + 0.12 * np.maximum(0, (4 - ys) / 6)
    zs = np.array([V[(abs(V[:, 0] - X_) < 0.5) & (abs(V[:, 1] - y) < 0.42) & (V[:, 2] > n[2])][:, 2].max() for X_, y in zip(xs, ys)])
    zs = smooth(np.maximum(zs, smooth(zs, 3, False)), 3, False) + 0.07
    ridge = lambda x_: T[abs(T[:, 0] - x_) < 0.14][T[abs(T[:, 0] - x_) < 0.14][:, 1].argmax()]
    k1 = ridge(0.95)
    bk = T[(abs(T[:, 0]) < 0.25) & (T[:, 2] < n[2] - 0.2)]
    bk = bk[bk[:, 1].argmax()]
    fz = lambda y, x_: T[(abs(T[:, 0] - x_) < 0.3) & (abs(T[:, 1] - y) < 0.25)][:, 2].max()
    half = [(x_, y, z) for x_, y, z in zip(xs, ys, zs)] + [
        (1.05, 6.3, fz(6.3, 0.99) + 0.16),
        (1.06, k1[1] + 0.17, k1[2] + 0.1),
        (0.92, k1[1] + 0.16, k1[2] - 0.45),
        (0.5, bk[1], bk[2] - 0.2),
        (0, bk[1] - 0.05, bk[2] - 0.26),
    ]
    h = np.array(half)
    full = np.concatenate([h, (h * [-1, 1, 1])[::-1][1:]])
    m_ = len(full)
    ww = np.array([[1, 0, 0]] * 20 + [[1, 0, 0], [1, -0.1, 0], [0.9, -0.45, -0.1], [0.35, -0.9, -0.2], [0, -1, -0.1]], float)
    ww = np.concatenate([ww, (ww * [-1, 1, 1])[::-1][1:]])
    t = np.linspace(0, m_ - 1, 110)
    path = PchipInterpolator(np.arange(m_), full)(t)
    w_ = np.stack([np.interp(t, np.arange(m_), ww[:, k]) for k in range(3)], -1)
    # the outer edge stays the outer edge all the way around the neck
    w_ /= np.linalg.norm(w_, axis=1, keepdims=True) + 1e-9
    k5 = np.linspace(-0.42, 0.42, 5)
    P = path[:, None] + w_[:, None] * k5[None, :, None]
    v, q, _ = grid(P)
    im = plain(e["stole"], 256)
    gold = [0.72, 0.55, 0.2, 1]
    im[:, 8:16] = im[:, -16:-8] = gold
    im[-22:-12] = im[12:22] = gold
    u = np.stack([np.tile(np.linspace(0, 1, 5), 110), np.repeat(1 - np.linspace(0, 1, 110), 5)], -1)
    out.append(Part("stole", v, q, q, u, hang(p, v, 1.8, y1, 0.45), "cloth", im, None, 0.6, 1, both=True))
    return out


def mortar(c, p, parts, hide, e):
    from cook import Part

    h = p[(REG == 0)]
    top = h[:, 1].max()
    z = (h[:, 2].max() + h[:, 2].min()) / 2 - 0.15
    col = plain(e["colour"])
    out = []
    W = lambda n: solid("head", n)
    P = np.array(
        [
            [(np.sin(a) * r[0], y, z + np.cos(a) * r[1]) for a in np.linspace(0, 2 * np.pi, 33)]
            for y, r in ((top - 1.02, (0.98, 1.18)), (top - 0.6, (0.97, 1.16)), (top - 0.1, (0.86, 1.02)), (top + 0.14, (0.6, 0.7)))
        ]
    )
    v, q, uv = grid(P)
    out.append(Part("cap", v, q, q, uv, W(len(v)), "cloth", col, None, 0.85, 1, both=True))
    s = 1.62
    y = top + 0.2
    b = np.array([[(-s, y, -s), (s, y, -s), (s, y, s), (-s, y, s)], [(-s, y + 0.07, -s), (s, y + 0.07, -s), (s, y + 0.07, s), (-s, y + 0.07, s)]], float).reshape(-1, 3)
    r = np.pi / 4
    R = np.array([[np.cos(r), 0, np.sin(r)], [0, 1, 0], [-np.sin(r), 0, np.cos(r)]])
    b = b @ R.T + [0, 0, z]
    q = np.array([[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]])
    v = b[q].reshape(-1, 3)
    q2 = np.arange(24).reshape(6, 4)
    uv = np.tile([[0, 0], [1, 0], [1, 1], [0, 1]], (6, 1)).astype(float)
    uv[8:, 1] *= 0.05
    out.append(Part("cap", v, q2, q2, uv, W(24), "cloth", col, None, 0.85, 0.8))
    path = np.array([(0, y + 0.1, z), (0.6, y + 0.12, z + 0.5), (1.2, y + 0.1, z + 0.98), (1.34, y - 0.1, z + 1.08), (1.36, y - 0.7, z + 1.1), (1.36, y - 1.25, z + 1.1)])
    t = np.linspace(0, 5, 24)
    path = np.stack([np.interp(t, range(6), path[:, k]) for k in range(3)], -1)
    P = tube(path, np.where(t > 4.1, 0.1, 0.03), 7)
    v, q, uv = grid(P)
    out.append(Part("tassel", v, q, q, uv, W(len(v)), "cloth", plain(e["tassel"]), None, 0.6, 0.8))
    return out


def eyes_at(p):
    return J(p, "eye.L"), J(p, "eye.R")


def glasses(c, p, parts, hide, e):
    from cook import Part

    l, r = eyes_at(p)
    out = []
    w, h = e.get("size", (0.255, 0.19))
    z = max(l[2], r[2]) + 0.36
    col = plain(e.get("colour", "#1c1b20"))
    gx = abs(l[0])
    for s in (-1, 1):
        a = np.linspace(0, 2 * np.pi, 29)[:-1]
        ca, sa = np.cos(a), np.sin(a)
        f = e.get("square", 0.55)
        x = np.sign(ca) * abs(ca) ** f * w
        y = np.sign(sa) * abs(sa) ** f * h
        x = x + s * (gx + 0.02)
        path = np.stack([x, l[1] - 0.03 + y - 0.02, z - np.abs(x) ** 2 * 0.22], -1)
        P = tube(path, 0.0175, 6, close=True, up=[0, 0, 1.0])
        v, q, uv = grid(P)
        out.append(Part("glasses", v, q, q, uv, solid("head", len(v)), "shiny", col, None, 0.3, 0.8))
        x0 = s * (gx + 0.02 + w)
        path = np.array(
            [
                (x0, l[1] + 0.06, z - x0**2 * 0.22),
                (s * 0.79, l[1] + 0.05, z - 0.32),
                (s * 0.84, l[1] + 0.02, z - 1.0),
                (s * 0.82, l[1] - 0.02, z - 1.42),
                (s * 0.8, l[1] - 0.25, z - 1.62),
            ]
        )
        t = np.linspace(0, 4, 14)
        path = np.stack([np.interp(t, range(5), path[:, k]) for k in range(3)], -1)
        P = tube(path, 0.017, 5)
        v, q, uv = grid(P)
        out.append(Part("glasses", v, q, q, uv, solid("head", len(v)), "shiny", col, None, 0.3, 0.6))
    a = gx + 0.02 - w
    x = np.linspace(-a, a, 7)
    P = tube(np.stack([x, l[1] + 0.06 + 0.05 * np.cos(x / a * 1.5), z - x**2 * 0.2 + 0.02], -1), 0.017, 5, up=[0, 0, 1.0])
    v, q, uv = grid(P)
    out.append(Part("glasses", v, q, q, uv, solid("head", len(v)), "shiny", col, None, 0.3, 0.8))
    return out


def headset(c, p, parts, hide, e):
    from cook import Part

    h = p[REG == 0]
    top = h[:, 1].max()
    hair = [q for q in parts if q.name == "hair"]
    ear = J(p, "eye.L")[1] - 0.12
    z = -0.02 + J(p, "head")[2] * 0 + (h[:, 2].min() + h[:, 2].max()) / 2 - 0.1
    wide = 0.86
    crown = max([q.v[np.unique(q.fv)][:, 1].max() for q in hair] + [top]) + 0.05
    a = np.linspace(-np.pi / 2, np.pi / 2, 25)
    path = np.stack([np.sin(a) * (wide + 0.12) * np.where(abs(a) > 1.2, 1, 1), ear + np.cos(a) * (crown - ear), np.full(25, z)], -1)
    out = []
    dark = plain("#1d1c22")
    col = plain(e["colour"])
    P = tube(path, 0.075, 8, up=[0, 0, 1.0], flat=1)
    P[..., 2] = z + (P[..., 2] - z) * 2.1
    v, q, uv = grid(P)
    out.append(Part("headset", v, q, q, uv, solid("head", len(v)), "shiny", dark, None, 0.45, 0.6))
    for s in (-1, 1):
        for r, x0, x1, im in ((0.42, 0.72, 0.93, dark), (0.36, 0.92, 1.06, col)):
            aa = np.linspace(0, 2 * np.pi, 25)
            P = np.array(
                [
                    [(s * x, ear + np.cos(t) * rr * 1.12, z + np.sin(t) * rr) for t in aa]
                    for x, rr in ((x0, r * 0.55), (x0, r * 0.92), (x0 + 0.05, r), (x1 - 0.05, r), (x1, r * 0.9), (x1, 0.001))
                ]
            )
            v, q, uv = grid(P, flip=s > 0)
            out.append(Part("headset", v, q, q, uv, solid("head", len(v)), "shiny", im, None, 0.4, 0.6))
    path = np.array([(-1.0, ear - 0.25, z + 0.2), (-0.98, ear - 0.6, z + 0.75), (-0.72, ear - 0.86, z + 1.3), (-0.45, ear - 0.92, z + 1.55)])
    t = np.linspace(0, 3, 12)
    path = np.stack([np.interp(t, range(4), path[:, k]) for k in range(3)], -1)
    P = tube(path, np.where(t > 2.7, 0.07, 0.022), 6)
    v, q, uv = grid(P)
    out.append(Part("headset", v, q, q, uv, solid("head", len(v)), "shiny", dark, None, 0.5, 0.5))
    return out


def stethoscope(c, p, parts, hide, e):
    from cook import Part

    n = J(p, "neck01")
    names = ("top", "coat", "shirt")
    pts = []
    V = np.concatenate([q.v[np.unique(q.fv)] for q in parts if q.name in names])
    k = n[1] / NECK
    front = lambda x, y: V[(abs(V[:, 0] - x) < 0.32) & (abs(V[:, 1] - y) < 0.35) & (V[:, 2] > n[2] - 0.2)][:, 2].max()
    over = lambda x: V[abs(V[:, 0] - x) < 0.2][V[abs(V[:, 0] - x) < 0.2][:, 1].argmax()]
    ys = np.linspace(3.5, 6.3, 9) * k
    zs = smooth(np.array([front(0.86, y) for y in ys]), 2, False)
    for i, y in enumerate(ys):
        pts.append((0.78 + 0.02 * i, y, zs[i] + 0.08))
    t1 = over(0.95)
    t2 = over(0.62)
    bk = V[(abs(V[:, 0]) < 0.25) & (V[:, 2] < n[2] - 0.1)]
    bk = bk[bk[:, 1].argmax()]
    pts += [(0.98, t1[1] + 0.1, t1[2] + 0.05), (0.72, t2[1] + 0.12, min(t2[2], t1[2]) - 0.25), (0.4, bk[1] + 0.06, bk[2] - 0.02), (0, bk[1] + 0.05, bk[2] - 0.1)]
    full = pts + [(-x, y, z) for x, y, z in pts[::-1][1:]]
    full = np.array(full)
    t = np.linspace(0, len(full) - 1, 60)
    from scipy.interpolate import PchipInterpolator

    path = PchipInterpolator(np.arange(len(full)), full)(t)
    path[1:-1] = (path[:-2] + 2 * path[1:-1] + path[2:]) / 4
    P = tube(path, 0.05, 7)
    v, q, uv = grid(P)
    out = [Part("stethoscope", v, q, q, uv, near(p, v, [1, 2]), "shiny", plain(e.get("colour", "#24324a")), None, 0.4, 0.6)]
    x, y = 0.78, 3.4 * k
    z0 = front(x, y)
    P = np.array(
        [[(x + np.cos(a) * r, y + np.sin(a) * r, z0 + z) for a in np.linspace(0, 2 * np.pi, 19)] for r, z in ((0.22, 0.02), (0.22, 0.1), (0.18, 0.14), (0.001, 0.14))]
    )
    v, q, uv = grid(P)
    out.append(Part("stethoscope", v, q, q, uv, near(p, v, [2]), "shiny", plain("#aeb4bd"), None, 0.25, 0.6))
    return out


def badge(c, p, parts, hide, e):
    from cook import Part

    names = ("top", "coat", "shirt")
    out = []
    s = e.get("side", 1)
    n = J(p, "neck01")
    x, y = s * 1.1, 4.9 * n[1] / NECK
    V = np.concatenate([q.v[np.unique(q.fv)] for q in parts if q.name in names])
    fr = lambda X: V[(abs(V[:, 0] - X) < 0.2) & (abs(V[:, 1] - y) < 0.35) & (V[:, 2] > n[2])][:, 2].max()
    zl, zr = fr(x - 0.36) + 0.06, fr(x + 0.36) + 0.06
    mz = fr(x) + 0.06
    d_ = max(0, mz - (zl + zr) / 2)
    zl += d_
    zr += d_
    im = plain("#f3f3f0", 32)
    im[3:11] = [*[int(e["colour"][i : i + 2], 16) / 255 for i in (1, 3, 5)], 1]
    im[14:26, 4:13] = [0.45, 0.5, 0.58, 1]
    im[15:17, 16:28] = im[19:21, 16:26] = im[23:25, 16:28] = [0.4, 0.42, 0.46, 1]
    v = np.array([(x - 0.36, y - 0.24, zl), (x + 0.36, y - 0.24, zr), (x + 0.36, y + 0.24, zr), (x - 0.36, y + 0.24, zl)])
    q = np.array([[0, 1, 2, 3]])
    out.append(Part("badge", v, q, q, np.array([[0, 0], [1, 0], [1, 1], [0, 1.0]]), near(p, v, [2]), "shiny", im, None, 0.35, 3, both=True))
    return out


def scarf(c, p, parts, hide, e):
    """A headscarf: one cloth that runs from the edge around the face, over the head and into the collar."""
    from cook import Part
    from scipy.interpolate import PchipInterpolator

    l, r = eyes_at(p)
    eye = (l + r) / 2
    h = p[REG == 0]
    top = h[:, 1].max()
    back = h[:, 2].min()
    n = J(p, "neck01")
    face = h[(h[:, 2] > eye[2] - 0.85) & (abs(h[:, 0]) < 0.85)]
    tree = cKDTree(face[:, :2])
    fm = face[(abs(face[:, 0]) < 0.12) & (face[:, 1] > eye[1] - 1.6) & (face[:, 1] < eye[1] - 0.7)]
    chin = fm[fm[:, 2] > fm[:, 2].max() - 0.25][:, 1].min()
    cy = eye[1] - 0.28
    zm = (back + eye[2]) / 2 - 0.05
    nk = p[(REG == 1) & (abs(p[:, 1] - (n[1] + 0.55)) < 0.2)]
    nf, nb, ns = nk[:, 2].max(), nk[:, 2].min(), abs(nk[:, 0]).max()
    T = next(q for q in parts if q.name == "top")
    L = neckline(parts)
    base = L[:, 1].min() - 0.12 if len(L) > 8 else n[1] - 0.2
    by = L[:, 1].max() + 0.02 if len(L) > 8 else n[1] + 0.3
    m = 72
    al = np.linspace(0, 2 * np.pi, m + 1)
    s, k = np.sin(al), np.cos(al)
    up = np.clip(k, 0, 1)
    dn = np.clip(-k, 0, 1)
    sd = 1 - up - dn
    y = cy + k * np.where(k > 0, 1.0, cy - chin + 0.02)
    xx = 0.67 * s
    d, i = tree.query(np.stack([xx, y], 1), k=6)
    w = 1 / (d + 0.04)
    z = (face[i, 2] * w).sum(1) / w.sum(1) + 0.055
    z = smooth(z[:-1], 4)
    z = np.append(z, z[0])
    C_ = np.stack([xx, y, z], 1)
    edge = C_ + np.stack([s * 0.045, k * 0.045, np.full(m + 1, 0.035)], 1)
    C0 = C_ + np.stack([-s * 0.0, -k * 0.0, np.full(m + 1, -0.05)], 1)
    E1 = np.stack(
        [0.965 * np.sign(s) * abs(s) ** 0.8, np.where(k > 0, cy + k * (top + 0.13 - cy), cy + k * (cy - chin + 0.3)), zm + 0.12 + dn**1.2 * (z[m // 2] - 0.42 - zm)], 1
    )
    F = np.stack(
        [0.9 * np.sign(s) * abs(s) ** 0.85, (eye[1] - 0.05) * up + (chin - 0.22) * sd + (chin - 0.62) * dn, (back - 0.13) * up + (zm - 0.3) * sd + (nf + 0.34) * dn], 1
    )
    G = np.stack([(ns + 0.32) * s, (chin - 0.35) * up + (n[1] + 0.72) * sd + (n[1] + 0.62) * dn, (nb - 0.3) * up + ((nb + nf) / 2 - 0.05) * sd + (nf + 0.3) * dn], 1)
    D = np.stack([(ns + 0.2) * s, by * up + (by - 0.02) * sd + (base + 0.02) * dn, (nb - 0.24) * up + ((nb + nf) / 2) * sd + (nf + 0.22) * dn], 1)
    D2 = D * [0.86, 1, 1] + [0, -0.45, 0]
    keys = np.stack([C0, C_, edge, E1, F, G, D, D2])
    t = np.array([0, 0.03, 0.06, 0.36, 0.62, 0.8, 0.94, 1.0])
    tt = np.concatenate([[0, 0.03, 0.06], np.linspace(0.1, 0.94, 26), [1]])
    P = PchipInterpolator(t, keys, axis=0)(tt)
    P[1:-1] = P[1:-1]
    Q = P.copy()
    for _ in range(3):
        Q[3:-2] = (Q[2:-3] + 2 * Q[3:-2] + Q[4:-1]) / 4
    P = Q
    ctr = np.array([0, 0, zm])
    o = P - np.array([0, 1, 0]) * 0 - ctr
    o[..., 1] = 0
    o /= np.linalg.norm(o, axis=2, keepdims=True) + 1e-6
    amp = np.clip((tt - 0.5) / 0.2, 0, 1) * np.clip((1 - tt) / 0.05, 0, 1)
    f = (
        1
        - abs(
            noise(
                np.stack(
                    [np.broadcast_to(s, P.shape[:2]) * 1.2, P[..., 1] * 3.1 + np.broadcast_to(abs(s), P.shape[:2]) * 1.5, np.broadcast_to(k, P.shape[:2]) * 1.2], -1
                ),
                3,
            )
        )
    ) ** 2
    P += o * (f * amp[:, None] * 0.17)[..., None]
    v, q, uv = grid(P)
    ears = (REG == 0) & ((abs(p[:, 0]) > 0.70) | (p[:, 1] > eye[1] + 0.95) | (p[:, 2] < zm + 0.1))
    hide[ears] = True
    return [Part("scarf", v, q, q, uv, near(p, v, [0, 1, 2]), "cloth", plain(e["colour"], 256), None, 0.8, 1.2, both=True)]


EXTRA = dict(hood=hood, coat=coat, gown=gown, mortar=mortar, glasses=glasses, headset=headset, stethoscope=stethoscope, badge=badge, scarf=scarf)
