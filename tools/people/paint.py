# Paints what only shows up close: folds and seams of clothes, ribs, stubble, warm skin. Works on the finished picture.
import numpy as np, cv2
from extras import noise


def maps(parts, uvs, size):
    P = np.full((size, size, 3), np.nan, np.float32)
    K = np.full((size, size), -1, np.int16)
    S = np.zeros((size, size), np.float32)
    for k, (q, u) in enumerate(zip(parts, uvs)):
        T = np.concatenate([u[:, [0, 1, 2]], u[:, [0, 2, 3]]]) * size - 0.5
        X = np.concatenate([q.v[q.fv[:, [0, 1, 2]]], q.v[q.fv[:, [0, 2, 3]]]])
        M = np.concatenate([q.mask[q.fv[:, [0, 1, 2]]], q.mask[q.fv[:, [0, 2, 3]]]]) if q.mask is not None else None
        for i, (t, x) in enumerate(zip(T, X)):
            lo = np.floor(t.min(0)).astype(int) - 1
            hi = np.ceil(t.max(0)).astype(int) + 2
            lo = np.maximum(lo, 0)
            hi = np.minimum(hi, size)
            a, b, c = t
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-9 or (hi <= lo).any():
                continue
            gx = np.arange(lo[0], hi[0])[None]
            gy = np.arange(lo[1], hi[1])[:, None]
            w0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / d
            w1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / d
            w2 = 1 - w0 - w1
            e = -0.6 / max(1, np.sqrt(abs(d))) - 1e-4
            m = (w0 >= e) & (w1 >= e) & (w2 >= e)
            if not m.any():
                continue
            y, xx = np.nonzero(m)
            w = np.stack([w0[m], w1[m], w2[m]], -1)
            P[y + lo[1], xx + lo[0]] = w @ x
            K[y + lo[1], xx + lo[0]] = k
            if M is not None:
                S[y + lo[1], xx + lo[0]] = w @ M[i]
    return P, K, S


def folds(X, J, kind):
    """Height of the cloth in metres: folds gather where the body bends."""
    x, y, z = X[..., 0], X[..., 1], X[..., 2]
    g = lambda d, w: np.exp(-((d / w) ** 2))
    thick = {"thick": 1.25, "shirt": 0.85, "coat": 1.05, "gown": 1.3, "soft": 0.7}.get(kind, 1)
    f = {"thick": 0.72, "shirt": 1.15, "gown": 0.6}.get(kind, 0.9)
    q = X * np.array([1, 1, 1.0]) * f
    warp = noise(q * 9, 1)[..., None] * np.array([0.03, 0.05, 0.03])
    q = q + warp
    ridge = lambda s, seed: (1 - np.abs(noise(q * np.array(s), seed))) ** 2.2
    ex = abs(J["lowerarm01.L"][0])
    ey = J["lowerarm01.L"][1]
    wy = J["wrist.L"][1]
    sx = abs(J["upperarm01.L"][0])
    sy = J["upperarm01.L"][1]
    hip = J["upperleg01.L"][1]
    arm = np.clip((np.abs(x) - sx * 0.98) / 0.03, 0, 1) * (y > wy - 0.1)
    side = np.sign(x)
    a = np.arctan2(z - J["lowerarm01.L"][2], (np.abs(x) - ex))
    around = ridge((9, 26, 9), 11) * 0.6 + ridge((16, 44, 16), 12) * 0.4
    sleeve = around * (g(y - ey, 0.07) * 1.15 + g(y - wy - 0.03, 0.07) * 1.0 + g(y - sy + 0.14, 0.07) * 0.45 + 0.16) * (0.55 + 0.45 * np.cos(a - 0.6))
    tw = noise(X * 3.1, 7) * 0.5
    d1 = y * np.cos(0.75) + np.abs(x) * np.sin(0.75)
    q2 = np.stack([(np.abs(x) + tw * 0.05) * 7, d1 * 22, z * 8], -1) * f
    diag = (1 - np.abs(noise(q2, 21))) ** 2.4
    vert = (1 - np.abs(noise(np.stack([x * 17 + y * 2.0 * side, y * 3.4, z * 17], -1) * f, 23))) ** 2.6
    body = diag * (g(y - sy + 0.2, 0.11) * 0.75 * np.clip(np.abs(x) / 0.12, 0, 1) + g(y - hip - 0.13, 0.09) * 0.95 + 0.12) + vert * (
        g(y - hip - 0.02, 0.13) * 0.45 + 0.12
    )
    h = (sleeve * arm + body * (1 - arm)) * 0.0085 * thick
    return h + noise(X * 26 * f, 31) * 0.0006 * thick


def legs(X, J):
    x, y, z = X[..., 0], X[..., 1], X[..., 2]
    g = lambda d, w: np.exp(-((d / w) ** 2))
    k = J["lowerleg01.L"][1]
    hip = J["upperleg01.L"][1]
    q = X + noise(X * 8, 2)[..., None] * 0.04
    r = (1 - np.abs(noise(q * np.array([10, 30, 10]), 41))) ** 2.3
    r2 = (1 - np.abs(noise(q * np.array([7, 17, 9]), 43))) ** 2.2
    return (r * (g(y - k, 0.09) * 0.9 + g(y - 0.12, 0.09) * 1.25 + g(y - hip + 0.02, 0.06) * 0.6) + r2 * 0.22) * 0.0085


def paint(c, C, N, parts, uvs, size, J):
    P, K, S = maps(parts, uvs, size)
    ok = np.isfinite(P[..., 0])
    X = np.where(ok[..., None], P, 0)
    H = np.zeros((size, size), np.float32)
    names = [q.name for q in parts]
    hip = J["upperleg01.L"][1]
    is_ = lambda *n: np.isin(K, [i for i, q in enumerate(names) if q in n])
    cloth = c.get("cloth", "shirt")
    t = is_("top", "hood", "coat", "scarf")
    H[t] = folds(X[t], J, cloth)
    l = is_("legs")
    H[l] = legs(X[l], J) * (0.55 if c.get("denim", True) else 1)
    for n in ("gown", "coat"):
        t = is_(n)
        if t.any():
            x = X[t]
            a = np.arctan2(x[:, 0], x[:, 2])
            H[t] = (
                (1 - np.abs(noise(np.stack([a * (5 if n == "gown" else 4), x[:, 1] * 1.6, np.abs(x[:, 0]) * 0], -1), 51))) ** 2.2
                * np.clip((1.55 - x[:, 1]) / 0.7, 0.15, 1)
                * 0.013
                + (1 - np.abs(noise(x * np.array([9, 7, 9]), 52))) ** 2 * 0.004
            ) * (1 if n == "gown" else 0.7)
    t = is_("scarf")
    if t.any():
        x = X[t]
        a = np.arctan2(x[:, 0], x[:, 2])
        neck = np.clip((1.72 - x[:, 1]) / 0.16, 0.12, 1)
        H[t] = (1 - np.abs(noise(np.stack([a * 1.6 + x[:, 1] * 5, x[:, 1] * 24 + np.abs(a) * 3.2, a * 0], -1), 61))) ** 2 * 0.009 * neck
    if cloth == "thick":
        # a hoodie: ribbed cuffs and hem, and the big pocket in front
        t = is_("top")
        x = X[t]
        low = x[:, 1] < x[:, 1].min() + 0
        wrist = J["wrist.L"][1]
        hem = np.percentile(x[np.abs(x[:, 0]) < 0.12][:, 1], 0.5)
        a = np.arctan2(x[:, 0], x[:, 2])
        arm = np.abs(x[:, 0]) > abs(J["upperarm01.L"][0]) * 0.98 + 0.01
        aa = np.arctan2(np.abs(x[:, 0]) - abs(J["wrist.L"][0]), x[:, 2] - J["wrist.L"][2])
        rib = np.clip((hem + 0.055 - x[:, 1]) / 0.006, 0, 1) * (~arm)
        cuff = np.clip((np.percentile(x[arm][:, 1], 0.5) + 0.05 - x[:, 1]) / 0.006, 0, 1) * arm if arm.any() else 0 * rib
        h = H[t]
        h = h * (1 - np.maximum(rib, cuff) * 0.8) + rib * (np.sin(a * 150) * 0.0011 - 0.003) + cuff * (np.sin(aa * 46) * 0.0011 - 0.003)
        if c.get("pocket", True):
            py = (x[:, 1] - hem) / 0.2
            px = np.abs(x[:, 0]) / 0.155
            inside = (x[:, 2] > 0) & (py > 0.34) & (py < 1.18) & (px < 1 - np.clip(py - 0.62, 0, 1) * 0.62) & ~arm
            e = np.minimum.reduce([(py - 0.34) * 0.2, (1.18 - py) * 0.2, (1 - np.clip(py - 0.62, 0, 1) * 0.62 - px) * 0.155])
            h = h + inside * (0.0035 - 0.0022 * np.exp(-(((e - 0.009) / 0.0018) ** 2)))
        H[t] = h
    # slopes, measured in real length on the body, not in dots
    dx = np.zeros_like(H)
    dy = np.zeros_like(H)
    lx = np.linalg.norm(np.roll(X, -1, 1) - np.roll(X, 1, 1), axis=2)
    ly = np.linalg.norm(np.roll(X, -1, 0) - np.roll(X, 1, 0), axis=2)
    same = (np.roll(K, -1, 1) == K) & (np.roll(K, 1, 1) == K) & (np.roll(K, -1, 0) == K) & (np.roll(K, 1, 0) == K) & ok
    med = np.median(lx[same])
    good = same & (lx > med * 0.15) & (lx < 0.05) & (ly > med * 0.15) & (ly < 0.05)
    B = cv2.GaussianBlur(H, (0, 0), 0.7)
    dx[good] = ((np.roll(B, -1, 1) - np.roll(B, 1, 1)) / np.maximum(lx, 1e-6))[good]
    dy[good] = ((np.roll(B, -1, 0) - np.roll(B, 1, 0)) / np.maximum(ly, 1e-6))[good]
    k = c.get("folds", 1.0) * 1.15
    sl = lambda v: np.clip(v * k, -1.1, 1.1)
    nx = N[..., 0] * 2 - 1
    ny = N[..., 1] * 2 - 1
    nx = nx - sl(dx)
    ny = ny + sl(dy)
    l_ = np.sqrt(nx * nx + ny * ny + 1)
    s_ = np.where(cloth_mask(names, K), 1, 0)
    N[..., 0] = np.where(s_, nx / l_, N[..., 0] * 2 - 1) * 0.5 + 0.5
    N[..., 1] = np.where(s_, ny / l_, N[..., 1] * 2 - 1) * 0.5 + 0.5
    # valleys darker, ridges lighter, and a little life in every flat colour
    low = cv2.GaussianBlur(H, (0, 0), 9) - H
    fab = np.clip(1 - low / 0.006 * 0.17, 0.7, 1.12) * (1 + noise(X * 7, 71) * 0.045 + noise(X * 60, 72) * 0.03)
    m = cloth_mask(names, K)
    C[..., :3] = np.where(m[..., None], C[..., :3] * fab[..., None], C[..., :3])
    h = is_("head")
    if h.any():
        x = X[h]
        q = C[h][:, :3]
        ey = J["eye.L"]
        b = c.get("beard", 0)
        # warm cheeks and nose, a cooler chin: nobody has one colour of skin
        cheek = np.exp(-(((np.abs(x[:, 0]) - 0.045) / 0.022) ** 2) - ((x[:, 1] - ey[1] + 0.042) / 0.022) ** 2) * (x[:, 2] > ey[2] - 0.03)
        q = q * (1 + cheek[:, None] * np.array([0.05, -0.05, -0.04]) * c.get("blush", 1))
        q *= 1 + (noise(x * 330, 81) * 0.022 + noise(x * 90, 82) * 0.03)[:, None]
        if b:
            lip = J["oris05"]
            mouth = (J["oris03.L"] + J["oris03.R"]) / 2 if "oris03.L" in J else lip
            my = (lip[1] + J["oris01"][1]) / 2 if "oris01" in J else lip[1]
            up = 1 - np.clip((x[:, 1] - (my + 0.022 + np.clip(np.abs(x[:, 0]) - 0.03, 0, 1) * 0.9)) / 0.044 + 0.35, 0, 1)
            down = np.clip((x[:, 1] - (my - 0.115)) / 0.03, 0, 1)
            back = np.clip((x[:, 2] - (ey[2] - 0.115)) / 0.02, 0, 1)
            lips = (x[:, 0] / 0.031) ** 2 + ((x[:, 1] - my) / 0.0125) ** 2
            keep = np.clip((lips - 1) / 0.5, 0, 1)
            soul = 1
            grain = (
                np.clip(0.5 + noise(x * np.array([700, 260, 700]), 91) * 0.75, 0, 1) * 0.5 + np.clip(0.5 + noise(x * np.array([1100, 420, 1100]), 92) * 0.8, 0, 1) * 0.5
            )
            w = up * down * back * keep * (0.86 + 0.14 * noise(x * 40, 93))
            # close hair: the skin shows through, most of all where the beard ends
            w = np.clip(w * w * (3 - 2 * w) * (b * 0.66 + 0.55 * (grain - 0.45) * b), 0, 0.85)
            t = np.array([int(c["hair"]["tint"][i : i + 2], 16) / 255 for i in (1, 3, 5)])
            q = q * (1 - w[:, None]) + t * 0.75 * w[:, None]
        C[h, :3] = np.clip(q, 0, 1)
        r = N[..., 2]
        oily = np.exp(-((x[:, 0] / 0.03) ** 2)) * (x[:, 2] > ey[2] - 0.01)
        r[h] = 0.58 - 0.1 * oily + noise(x * 150, 83) * 0.05
        N[..., 2] = r


def cloth_mask(names, K):
    return np.isin(K, [i for i, q in enumerate(names) if q in ("top", "legs", "hood", "coat", "gown", "scarf", "shirt")])
