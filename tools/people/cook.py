# Cooks one character: shape, clothes, pose, one picture for everything, few bones. usage: cook.py name [name…]
import sys, json, re, warnings

warnings.filterwarnings("ignore")
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt
from human import *

TEX = A + "textures/"
CI = lambda k, id: next(c for c in CAT[k] if c["id"] == id)
HEX = lambda h: np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
KIND = {"cloth": 0, "skin": 1, "hair": 2, "eye": 3, "shiny": 4}


def rgba(f):
    return np.asarray(Image.open(f if f[0] == "/" else TEX + f).convert("RGBA")).astype(np.float32) / 255


_c = {}


def pic(f):
    if f not in _c:
        _c[f] = rgba(f)
    return _c[f]


def arc(a, b):
    a = a / np.linalg.norm(a)
    b = b / np.linalg.norm(b)
    v = np.cross(a, b)
    c = a @ b
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def turn(axis, t):
    x, y, z = axis / np.linalg.norm(axis)
    c, s = np.cos(t), np.sin(t)
    C = 1 - c
    return np.array(
        [
            [c + x * x * C, x * y * C - z * s, x * z * C + y * s],
            [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
            [z * x * C - y * s, z * y * C + x * s, c + z * z * C],
        ]
    )


def mix(R, S, t):
    D = S @ R.T
    ang = np.arccos(np.clip((np.trace(D) - 1) / 2, -1, 1))
    if ang < 1e-5:
        return R
    ax = np.array([D[2, 1] - D[1, 2], D[0, 2] - D[2, 0], D[1, 0] - D[0, 1]])
    return turn(ax, ang * t) @ R


def frame(d, a):
    d = d / np.linalg.norm(d)
    a = a - d * (a @ d)
    a /= np.linalg.norm(a)
    return np.stack([d, a, np.cross(d, a)], 1)


def pose(p, curl=1.0, apart=0.03):
    """Matrices for every bone, from the A pose to arms and legs straight down."""
    J = {n: p[META["joints"][b["head"]]].mean(0) for n, b in zip(NAMES, BONES)}
    R = {}
    for s, g in (("L", 1), ("R", -1)):
        down = np.array([g * 0.17, -1, 0.0])
        fore = np.array([g * 0.09, -1, 0.1])
        U = arc(J["lowerarm01." + s] - J["upperarm01." + s], down)
        L = arc(U @ (J["wrist." + s] - J["lowerarm01." + s]), fore) @ U
        hd = J["finger3-1." + s] - J["wrist." + s]
        ac = J["finger5-1." + s] - J["finger2-1." + s]
        H = frame(np.array([g * -0.03, -1, 0.05]), np.array([-g * 0.28, 0, -1.0])) @ frame(hd, ac).T
        R["shoulder01." + s] = mix(np.eye(3), U, 0.42)
        R["clavicle." + s] = turn(np.array([0, 0, 1.0]), -g * 0.1)
        R["upperarm01." + s] = R["upperarm02." + s] = U
        R["lowerarm01." + s] = mix(L, H, 0.3)
        R["lowerarm02." + s] = mix(L, H, 0.7)
        R["wrist." + s] = H
        across = H @ (ac / np.linalg.norm(ac))
        palm = np.cross(H @ hd, across) * g
        mid_ = H @ (J["finger3-2." + s] - J["finger3-1." + s])
        for f in range(1, 6):
            q = H
            if f > 1:
                own = H @ (J[f"finger{f}-2.{s}"] - J[f"finger{f}-1.{s}"])
                q = mix(H, arc(own, mid_) @ H, 0.7)
            for k in range(1, 4):
                a = (0.16 + 0.05 * f if f > 1 else 0.12) * curl * (1.25 if k > 1 else 1)
                # the fingers close toward the palm, which looks at the leg
                q = turn(across, a * g) @ q if f > 1 else turn(across, a * g * 0.6) @ q
                R[f"finger{f}-{k}.{s}"] = q
        T = arc(J["lowerleg01." + s] - J["upperleg01." + s], np.array([g * apart, -1, 0.0]))
        S = arc(J["foot." + s] - J["lowerleg01." + s], np.array([g * apart * 0.4, -1, -0.02]))
        R["upperleg01." + s] = R["upperleg02." + s] = T
        R["lowerleg01." + s] = R["lowerleg02." + s] = S
        R["foot." + s] = np.eye(3)
    G = {}

    def go(n):
        if n in G:
            return G[n]
        b = BONES[NAMES.index(n)]
        P = go(b["parent"]) if b.get("parent") else (np.eye(3), np.zeros(3))
        r = R.get(n)
        if r is None:
            r = P[0]
        at = P[0] @ J[n] + P[1]
        G[n] = (r, at - r @ J[n])
        return G[n]

    M = np.stack([np.concatenate([go(n)[0], go(n)[1][:, None]], 1) for n in NAMES])
    JJ = {n: G[n][0] @ J[n] + G[n][1] for n in NAMES}
    return M, JJ


def bend(v, W, M):
    w = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    X = np.einsum("vb,bij->vij", w, M)
    return np.einsum("vij,vj->vi", X[:, :, :3], v) + X[:, :, 3]


SMALL = [
    "hips",
    "body",
    "head",
    "lids",
    "eyeL",
    "eyeR",
    "shoulderL",
    "elbowL",
    "handL",
    "shoulderR",
    "elbowR",
    "handR",
    "thighL",
    "kneeL",
    "footL",
    "thighR",
    "kneeR",
    "footR",
]


def smallmap():
    """The site calls the side on the left of the picture L. For the body itself that is its right."""
    m = np.zeros((len(NAMES), len(SMALL)), np.float32)
    I = SMALL.index
    for i, n in enumerate(NAMES):
        s = "L" if n.endswith(".R") else "R" if n.endswith(".L") else ""
        b = n.split(".")[0]
        r = {
            "root": {"hips": 1},
            "pelvis": {"hips": 1},
            "spine05": {"hips": 0.55, "body": 0.45},
            "neck01": {"body": 1},
            "neck02": {"body": 0.55, "head": 0.45},
            "neck03": {"head": 1},
            "shoulder01": {"body": 0.6, "shoulder" + s: 0.4},
            "eye": {"eye" + s: 1},
            "orbicularis03": {"lids": 1},
            "lowerarm02": {"elbow" + s: 0.8, "hand" + s: 0.2},
        }.get(b)
        if r is None:
            r = (
                {"body": 1}
                if b.startswith(("spine", "breast", "clavicle"))
                else (
                    {"shoulder" + s: 1}
                    if b.startswith("upperarm")
                    else (
                        {"elbow" + s: 1}
                        if b.startswith("lowerarm")
                        else (
                            {"hand" + s: 1}
                            if b.startswith(("wrist", "finger", "metacarpal"))
                            else (
                                {"thigh" + s: 1}
                                if b.startswith("upperleg")
                                else {"knee" + s: 1} if b.startswith("lowerleg") else {"foot" + s: 1} if b.startswith(("foot", "toe")) else {"head": 1}
                            )
                        )
                    )
                )
            )
        for k, v in r.items():
            m[i, I(k)] = v
    return m


SM = smallmap()


class Part:
    """fv/fu: quads (a triangle repeats its last corner). col: rgba picture, nor: normal picture. W: weights on all bones."""

    def __init__(s, name, v, fv, fu, uv, W, kind, col, nor=None, rough=0.8, want=1.0, both=False, bump=1.0):
        s.__dict__.update(locals())
        del s.__dict__["s"]
        s.shade = np.ones(len(v), np.float32)
        s.mask = None


def quad(a):
    s = a["faceSizes"].astype(int)
    o = np.concatenate([[0], np.cumsum(s)]).astype(int)
    k = np.minimum(np.arange(4)[None], s[:, None] - 1) + o[:-1, None]
    return a["faceVerts"][k].astype(int), a["faceUVs"][k].astype(int), a["uvs"].reshape(-1, 2).astype(np.float64)


WB = weights()


def fitted(p, f):
    m, a, v, r, w = proxy(p, f)
    W = (WB[r] * np.clip(w, 0, None)[..., None]).sum(1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    fv, fu, uv = quad(a)
    return a, v, fv, fu, uv, W


def islands(fu, n):
    q = np.arange(n)
    while True:
        low = q[fu].min(1)
        o = q.copy()
        np.minimum.at(q, fu.ravel(), np.repeat(low, 4))
        q = q[q]
        if (q == o).all():
            return q[fu[:, 0]]


def tinted(im, colour, keep=0.0):
    """Paints a grey picture of cloth in a colour, keeping its folds."""
    g = im[..., :3].mean(-1, keepdims=True)
    g = g / max(1e-3, np.percentile(g, 70))
    o = im.copy()
    o[..., :3] = np.clip(HEX(colour) * (g**1.15), 0, 1)
    return o


def faces(c):
    e = {"torso/torso-scale-horiz-decr": 0.75, "torso/torso-vshape-decr": 0.4} if c["shape"]["gender"] > 0.5 else {"torso/torso-scale-horiz-decr": 0.3}

    def add(n, v):
        for s in (("l-", "r-") if n.split("/")[-1].startswith("l-") else ("",)):
            e[n.replace("l-", s, 1) if s else n] = v

    for n, v in c.get("face", {}).items():
        add(n, v)
    s = c.get("smile", 0.5)
    q = "expression/units/caucasian/"
    for n, v in (
        ("mouth-corner-puller", 0.55 * s),
        ("mouth-upward-retraction", 0.12 * s),
        ("eye-left-slit", 0.16 * s),
        ("eye-right-slit", 0.16 * s),
        ("eyebrows-left-up", 0.14 * s),
        ("eyebrows-right-up", 0.14 * s),
    ):
        e[q + n] = v
    return e


def assemble(c):
    """c is the recipe of the character."""
    p = shape(**{**c["shape"], "extra": faces(c)})
    hide = np.zeros(len(p), bool)
    parts = []
    from extras import EXTRA

    c["_p"] = p
    for kind, want, o in (("outfits", 1.0, c.get("trousers")), ("outfits", 1.0, c.get("outfits")), ("shoes", 0.8, c.get("shoes"))):
        if not o:
            continue
        q = CI(kind, o["id"])
        a, v, fv, fu, uv, W = fitted(p, q["file"])
        dv = a["deleteVerts"].astype(int)
        hide[dv[p[dv, 1] < p[META["joints"][BONES[NAMES.index("spine05")]["head"]]].mean(0)[1] - 0.3] if o.get("only_legs") else dv] = True
        m = q["material"]
        img = pic(m["diffuse"])
        nor = pic(m["normal"]) if m.get("normal") else None
        if o.get("light"):
            cc = islands(fv, len(v))
            lone = np.zeros(len(fv), bool)
            for i in np.unique(cc):
                g = cc == i
                b = v[np.unique(fv[g])]
                if b[:, 1].min() > 5.9 and 0.2 < np.ptp(b[:, 0]) < 0.8 and not o.get("bow"):
                    lone |= g
            fv, fu = fv[~lone], fu[~lone]
        if o.get("only_legs") or kind == "outfits":
            v = v + normals(v, fv) * (np.clip((-4.8 - v[:, 1]) / 1.2, 0, 1) * 0.09)[:, None]
        isl = islands(fu, len(uv))
        waist = p[META["joints"][BONES[NAMES.index("spine05")]["head"]]].mean(0)[1] - 0.35
        dye = pic(m["dye"]) if m.get("dye") else img
        solid = pic(m["solid"] if m.get("solid") else m["dye"].replace("_dye", "_solid")) if m.get("dye") else img
        group = {}
        for i in np.unique(isl):
            f = isl == i
            y = v[fv[f]].mean(1)[:, 1]
            leg = np.median(y) < waist
            key = ("legs" if leg else "top") if kind == "outfits" else "top"
            if kind == "outfits" and o.get("light") and not leg:
                u = uv[fu[f]].mean(1)
                lum = np.median(
                    img[
                        np.clip(((1 - u[:, 1]) * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((u[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1), :3
                    ].mean(1)
                )
                mid = v[fv[f]].reshape(-1, 3)
                if np.ptp(mid[:, 0]) < 0.4 and np.ptp(mid[:, 1]) < 0.4 and not o.get("buttons"):
                    continue
                key = "shirt" if lum > o.get("bright", 0.45) else key
            group.setdefault(key, []).append(f)
        if o.get("no_legs"):
            group.pop("legs", None)
        if o.get("only_legs"):
            group = {"legs": group["legs"]}
        for key, fs in group.items():
            f = np.any(fs, 0)
            t = o.get(key)
            im = img
            if t:
                im = tinted(dye if o.get(key + "_dye") else solid, t)
            if o.get(key + "_shade"):
                im = im.copy()
                im[..., :3] *= np.array(o[key + "_shade"], np.float32)
            parts.append(
                Part(
                    key if kind == "outfits" else "shoes",
                    v,
                    fv[f],
                    fu[f],
                    uv,
                    W,
                    "cloth" if kind == "outfits" else "shiny",
                    im,
                    nor,
                    o.get("rough", 0.86) if kind == "outfits" else 0.5,
                    want,
                    both=True,
                )
            )
    if c.get("hair"):
        h = c["hair"]
        q = CI("hair", h["id"])
        a, v, fv, fu, uv, W = fitted(p, q["file"])
        m = q["material"]
        im = pic(m["diffuse"])
        if h.get("tint"):
            al = im[..., 3]
            im = tinted(pic(m["dye"]) if m.get("dye") else im, h["tint"])
            im[..., 3] = cv2.resize(al, im.shape[1::-1], interpolation=cv2.INTER_AREA)
        parts.append(Part("hair", v, fv, fu, uv, W, "hair", im, None, 0.62, h.get("want", 1.1), both=True))
    for kind, id, want in (("eyebrows", c.get("brows", "eyebrow001"), 2.2), ("eyelashes", c.get("lashes", "eyelashes01"), 1.2)):
        if not id:
            continue
        q = CI(kind, id)
        a, v, fv, fu, uv, W = fitted(p, q["file"])
        im = pic(q["material"]["diffuse"]).copy()
        im[..., :3] = HEX(c["hair"].get("brow", c["hair"].get("tint") or "#2a1c14") if c.get("hair") else c.get("browtint", "#2a1c14")) * 0.8
        parts.append(Part(kind, v, fv, fu, uv, W, "hair", im, None, 0.7, want, both=True))
    a, v, fv, fu, uv, W = fitted(p, "proxies/eyes_high-poly.pack")
    im = pic(CI("eyes", c.get("eyes", "brown"))["material"]["diffuse"])
    at = uv[fu].mean(1)
    al = im[np.clip(((1 - at[:, 1]) * im.shape[0]).astype(int), 0, im.shape[0] - 1), np.clip((at[:, 0] * im.shape[1]).astype(int), 0, im.shape[1] - 1), 3]
    f = al > 0.5
    W = np.zeros_like(W)
    W[np.arange(len(v)), np.where(v[:, 0] > 0, NAMES.index("eye.L"), NAMES.index("eye.R"))] = 1
    parts.append(Part("eyes", v, fv[f], fu[f], uv, W, "eye", im, None, 0.12, 2.6))
    skin = pic("skin_%s.jpg" % c["skin"]).copy()
    skin[..., :3] = np.clip(skin[..., :3] * np.array(c.get("skintint", (1, 1, 1)), np.float32), 0, 1)
    for e in c.get("extras", []):
        r = EXTRA[e["kind"]](c, p, parts, hide, e)
        parts += r
    keep = (REG[FV].max(1) < 10) & ~hide[FV].all(1)
    fvb = FV[keep].astype(int)
    fub = FU[keep].astype(int)
    head = REG[fvb].min(1) <= 1
    hand = REG[fvb].min(1) == 6
    isl = islands(fub, len(UV))
    for n, f, w in (("head", np.isin(isl, np.unique(isl[REG[fvb].max(1) == 0])), 2.7),):
        parts.append(Part("head", p, fvb[f], fub[f], UV, WB, "skin", skin, None, 0.55, 2.7))
        rest = ~f
    hf = np.isin(isl, np.unique(isl[REG[fvb].min(1) == 6])) & rest
    if hf.any():
        parts.append(Part("hands", p, fvb[hf], fub[hf], UV, WB, "skin", skin, None, 0.6, 1.5))
    rest &= ~hf
    if rest.any():
        parts.append(Part("body", p, fvb[rest], fub[rest], UV, WB, "skin", skin, None, 0.6, 1.0))
    return p, parts


def pack(parts, size, pad=5):
    """Finds a place in one picture for every piece of texture, as large as fits."""
    box = []
    for k, q in enumerate(parts):
        isl = islands(q.fu, len(q.uv))
        B = []
        area3 = lambda f: 0.5 * np.linalg.norm(np.cross(q.v[q.fv[f][:, 2]] - q.v[q.fv[f][:, 0]], q.v[q.fv[f][:, 3]] - q.v[q.fv[f][:, 1]]), axis=1).sum()
        for i in np.unique(isl):
            f = np.where(isl == i)[0]
            u = q.uv[q.fu[f]].reshape(-1, 2)
            B.append([u.min(0), u.max(0), list(f)])
        go = True
        while go:
            go = False
            for i in range(len(B)):
                for j in range(i + 1, len(B)):
                    lo = np.maximum(B[i][0], B[j][0])
                    hi = np.minimum(B[i][1], B[j][1])
                    d = np.maximum(hi - lo, 0)
                    s = min(np.prod(B[i][1] - B[i][0]), np.prod(B[j][1] - B[j][0])) + 1e-12
                    if d[0] * d[1] > 0.5 * s:
                        B[i] = [np.minimum(B[i][0], B[j][0]), np.maximum(B[i][1], B[j][1]), B[i][2] + B[j][2]]
                        del B[j]
                        go = True
                        break
                if go:
                    break
        H, Wd = q.col.shape[:2]
        for lo, hi, f in B:
            f = np.array(f)
            t = q.uv[q.fu[f]] * np.array([Wd, H])
            at = abs(((t[:, 2] - t[:, 0])[:, 0] * (t[:, 3] - t[:, 1])[:, 1] - (t[:, 2] - t[:, 0])[:, 1] * (t[:, 3] - t[:, 1])[:, 0])).sum() / 2 + 1e-9
            dens = min(np.sqrt(area3(f) / at), 0.08) * q.want  # dm per source pixel, times how much we care
            box.append(dict(part=k, f=f, lo=lo, hi=hi, w=max((hi - lo)[0] * Wd * dens, 0.02), h=max((hi - lo)[1] * H * dens, 0.02), src=(hi - lo) * np.array([Wd, H])))

    def fit(s):
        o = sorted(range(len(box)), key=lambda i: -box[i]["h"])
        sky = np.zeros(size, int)
        at = {}
        for i in o:
            b = box[i]
            w = int(np.ceil(b["w"] * s)) + 2 * pad
            h = int(np.ceil(b["h"] * s)) + 2 * pad
            if w > size or h > size:
                return None
            m = np.lib.stride_tricks.sliding_window_view(sky, w).max(1)
            x = int(m.argmin())
            y = int(m[x])
            if y + h > size:
                return None
            sky[x : x + w] = y + h
            at[i] = (x, y, w, h)
        return at

    lo, hi = 1.0, 400.0
    best = None
    for _ in range(16):
        s = (lo + hi) / 2
        r = fit(s)
        if r:
            best = r
            lo = s
        else:
            hi = s
    return box, best, lo


def bake(parts, size, nsize):
    box, at, s = pack(parts, size)
    C = np.zeros((size, size, 4), np.float32)
    N = np.zeros((size, size, 3), np.float32)
    N[..., :2] = 0.5
    N[..., 2] = 0.8
    M = np.zeros((size, size), np.uint8)
    uvs = [np.zeros((len(q.fu), 4, 2)) for q in parts]
    for i, b in enumerate(box):
        q = parts[b["part"]]
        x, y, w, h = at[i]
        Hs, Ws = q.col.shape[:2]
        pw, ph = w - 10, h - 10
        sx = max((b["hi"] - b["lo"])[0] * Ws / pw, 1e-3)
        sy = max((b["hi"] - b["lo"])[1] * Hs / ph, 1e-3)
        x0 = b["lo"][0] * Ws - 5 * sx
        y0 = (1 - b["hi"][1]) * Hs - 5 * sy

        def cut(im):
            k = max(1, int(min(sx, sy)))
            X0, Y0 = int(np.floor(x0)) - 2 * k, int(np.floor(y0)) - 2 * k
            X1, Y1 = int(np.ceil(x0 + w * sx)) + 2 * k, int(np.ceil(y0 + h * sy)) + 2 * k
            ys = np.clip(np.arange(Y0, Y1), 0, im.shape[0] - 1)
            xs = np.clip(np.arange(X0, X1), 0, im.shape[1] - 1)
            z = im[np.ix_(ys, xs)]
            if k > 1:
                z = cv2.blur(z, (k, k))
            A2 = np.array([[sx, 0, x0 - X0 + sx / 2 - 0.5], [0, sy, y0 - Y0 + sy / 2 - 0.5]])
            return cv2.warpAffine(z, A2, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

        z = cut(q.col)
        C[y : y + h, x : x + w] = z if z.ndim == 3 else z[..., None]
        n = N[y : y + h, x : x + w]
        if q.nor is not None:
            t = cut(q.nor)
            n[..., :2] = t[..., :2]
            if q.bump != 1:
                n[..., :2] = 0.5 + (n[..., :2] - 0.5) * q.bump
        n[..., 2] = q.rough
        u = q.uv[q.fu[b["f"]]]
        px = (u[..., 0] * Ws - x0) / sx + x
        py = ((1 - u[..., 1]) * Hs - y0) / sy + y
        uvs[b["part"]][b["f"]] = np.stack([px / size, py / size], -1)
        for t in np.stack([px, py], -1):
            cv2.fillConvexPoly(M, np.round(t * 8).astype(np.int32), 255, shift=3)
    # colour runs a little over every edge, so that small copies of the picture have no dark seams
    return C, N, M, uvs


def occlusion(P, F, Nv, rays=40, far=0.55):
    import bpy
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector

    t = BVHTree.FromPolygons([tuple(x) for x in P], [tuple(x) for x in F])
    rng = np.random.default_rng(3)
    d = rng.normal(size=(rays, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    o = np.zeros(len(P))
    for i, (x, n) in enumerate(zip(P, Nv)):
        if not np.isfinite(n).all() or (n == 0).all():
            continue
        k = d * np.sign(d @ n)[:, None]
        w = np.clip(k @ n, 0.05, None)
        at = Vector(x + n * 0.012)
        hit = 0
        for kk, ww in zip(k, w):
            r = t.ray_cast(at, Vector(kk), far)
            if r[0] is not None:
                hit += ww * (1 - (r[3] / far) * 0.6)
        o[i] = hit / w.sum()
    return o


def normals(P, F):
    n = np.cross(P[F[:, 2]] - P[F[:, 0]], P[F[:, 3]] - P[F[:, 1]])
    N = np.zeros_like(P)
    for k in range(4):
        np.add.at(N, F[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


def cook(name, c, out="out/", size=1024, quick=False):
    p, parts = assemble(c)
    M, J = pose(p, c.get("curl", 1))
    tall = c.get("tall", 1.95)
    parts = [q for q in parts if len(q.fv)]
    for q in parts:
        q.v0 = q.v
        q.n = normals(q.v, q.fv)
        q.v = bend(q.v, q.W, M) if q.kind != "eye" else bend(q.v, q.W, M)
    low = min(q.v[np.unique(q.fv)][:, 1].min() for q in parts)
    top = bend(p[:13380], WB[:13380], M)[REG[:13380] == 0][:, 1].max()
    k = tall / (top - low)
    mid = (J["upperleg01.L"] + J["upperleg01.R"]) / 2
    move = np.array([0, low, mid[2]])
    place = lambda v: (v - move) * k
    for q in parts:
        q.v = place(q.v)
    C, N, mask, uvs = bake(parts, size, size)
    from paint import paint

    paint(c, C, N, parts, uvs, size, {k: place(v) for k, v in J.items()})
    M_ = cv2.dilate(mask, np.ones((3, 3), np.uint8))
    idx = distance_transform_edt(M_ == 0, return_distances=False, return_indices=True)
    C = C[idx[0], idx[1]]
    N = N[idx[0], idx[1]]
    Image.fromarray((np.clip(C, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{out}{name}-c.png")
    Image.fromarray((np.clip(N, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{out}{name}-n.png")
    # one list of points, each with its own place in the picture
    V = np.concatenate([q.v for q in parts])
    off = np.cumsum([0] + [len(q.v) for q in parts])
    FF = np.concatenate([q.fv + o for q, o in zip(parts, off)])
    Nv = np.concatenate([normals(q.v, q.fv) for q in parts])
    solid = np.concatenate([q.fv + o for q, o in zip(parts, off) if q.name not in ("eyelashes", "eyebrows", "lens")])
    ao = occlusion(V, [list(dict.fromkeys(f)) for f in solid.tolist()], Nv, 12 if quick else 40)
    used = np.zeros(len(V), bool)
    pos, nor, tex, kind, ocl, wei, part, tris = [], [], [], [], [], [], [], []
    seen = {}
    for pi, (q, o) in enumerate(zip(parts, off)):
        w = q.W @ SM
        w /= w.sum(1, keepdims=True)
        for f, u in zip(q.fv, uvs[pi]):
            ids = []
            for a, b in zip(f, u):
                key = (pi, int(a), round(b[0] * size * 4), round(b[1] * size * 4))
                if key not in seen:
                    seen[key] = len(pos)
                    pos.append(q.v[a])
                    nor.append(Nv[o + a])
                    tex.append(b)
                    kind.append(KIND[q.kind])
                    ocl.append(min(1, ao[o + a] + 1 - q.shade[a]))
                    wei.append(w[a])
                    part.append(pi)
                ids.append(seen[key])
            tris.append(ids[:3])
            if ids[3] != ids[2]:
                tris.append([ids[0], ids[2], ids[3]])
    j = lambda n: place(J[n])
    mid = lambda a, b: (a + b) / 2
    eye = lambda s: q_eye(parts, s)
    B = {"hips": j("root"), "body": j("spine04"), "head": j("neck03"), "eyeL": eye(-1), "eyeR": eye(1)}
    B["hips"] = np.array([0, j("upperleg01.L")[1] + 0.03, 0])
    B["lids"] = mid(B["eyeL"], B["eyeR"])
    for s, g in (("L", "R"), ("R", "L")):
        for a, b in (("shoulder", "upperarm01"), ("elbow", "lowerarm01"), ("hand", "wrist"), ("thigh", "upperleg01"), ("knee", "lowerleg01"), ("foot", "foot")):
            B[a + s] = j(b + "." + g)
    up = {
        "hips": None,
        "body": "hips",
        "head": "body",
        "lids": "head",
        "eyeL": "head",
        "eyeR": "head",
        "shoulderL": "body",
        "elbowL": "shoulderL",
        "handL": "elbowL",
        "shoulderR": "body",
        "elbowR": "shoulderR",
        "handR": "elbowR",
        "thighL": "hips",
        "kneeL": "thighL",
        "footL": "kneeL",
        "thighR": "hips",
        "kneeR": "thighR",
        "footR": "kneeR",
    }
    json.dump(
        {"bones": [[n, up[n], *[round(float(x), 4) for x in B[n]]] for n in SMALL], "parts": [q.name for q in parts], "count": len(pos), "tris": len(tris), "grip": {}},
        open(f"{out}{name}.json", "w"),
    )
    np.concatenate(
        [
            np.array(pos, np.float32),
            np.array(nor, np.float32),
            np.array(tex, np.float32),
            np.array(kind, np.float32)[:, None],
            np.array(ocl, np.float32)[:, None],
            np.array(part, np.float32)[:, None],
            np.array(wei, np.float32),
        ],
        1,
    ).astype("<f4").tofile(f"{out}{name}.v")
    np.array(tris, "<u4").tofile(f"{out}{name}.i")
    print(name, len(pos), "points", len(tris), "triangles", [(q.name, len(q.fv)) for q in parts])


def q_eye(parts, s):
    q = next(q for q in parts if q.name == "eyes")
    v = q.v[np.unique(q.fv)]
    v = v[np.sign(v[:, 0]) == s]
    return (v.min(0) + v.max(0)) / 2


if __name__ == "__main__":
    from cast import CAST
    import time

    for n in sys.argv[1:]:
        if n.startswith("-"):
            continue
        t = time.time()
        cook(n, CAST[n], quick="-q" in sys.argv)
        print(round(time.time() - t, 1), "s")
