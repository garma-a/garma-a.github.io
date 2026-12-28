"""The free jacaranda from Poly Haven has almost four million triangles. This keeps its trunk and limbs, and for
some of the sprays of leaves one larger card that is bent in the middle. It writes a small glTF for bake.mjs.

    python tree.py <folder of jacaranda_tree with the 1k glTF> <folder for street_tree>
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SPRAYS, GROW = 2300, 4.8
SIZE = np.array([0.29, 0.4, 0.29])  # A street tree is slimmer than one in a park.

source, out = Path(sys.argv[1]), Path(sys.argv[2])
gltf = json.loads((source / "jacaranda_tree_1k.gltf").read_text())
buffer = np.memmap(source / "jacaranda_tree.bin", dtype=np.uint8, mode="r")


def read(number):
    a = gltf["accessors"][number]
    view = gltf["bufferViews"][a["bufferView"]]
    kind = np.dtype({5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]])
    wide = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[a["type"]]
    at = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(buffer[at : at + a["count"] * wide * kind.itemsize].tobytes(), kind).reshape(-1, wide)


def part(name):
    for piece in gltf["meshes"][0]["primitives"]:
        if gltf["materials"][piece["material"]]["name"].endswith(name):
            corners = read(piece["indices"])[:, 0].astype(np.int64).reshape(-1, 3)
            # Every island of the model has its own run of corners.
            low, high = corners.min(1), np.maximum.accumulate(corners.max(1))
            island = np.cumsum(np.r_[False, low[1:] > high[:-1]])
            return [read(piece["attributes"][k]) for k in ("POSITION", "NORMAL", "TEXCOORD_0")] + [corners, island]


def only(points, ways, places, corners):
    used, index = np.unique(corners, return_inverse=True)
    return points[used], ways[used], places[used], index.reshape(-1, 3)


def limbs():
    trunk = part("trunk")[:4]
    points, ways, places, corners, island = part("branches")
    count = island[-1] + 1
    belongs = np.zeros(len(points), np.int64)
    belongs[corners.ravel()] = np.repeat(island, 3)
    low, high = np.full((count, 3), 1e9), np.full((count, 3), -1e9)
    np.minimum.at(low, belongs, points)
    np.maximum.at(high, belongs, points)
    long = np.linalg.norm(high - low, axis=1)
    thick = only(points, ways, places, corners[long[island] > 1.2])
    # The bark repeats along the branches, and on the sheet it only fits once.
    return trunk, (thick[0], thick[1], thick[2] % 1, thick[3])


def sprays():
    points, _, places, corners, island = part("leaves")
    count = island[-1] + 1
    belongs = np.zeros(len(points), np.int64)
    belongs[corners.ravel()] = np.repeat(island, 3)
    size = np.maximum(np.bincount(belongs, minlength=count), 1).astype(float)

    def mean(rows):
        return np.stack([np.bincount(belongs, rows[:, k], count) / size for k in range(rows.shape[1])], 1)

    middle, centre = mean(points.astype(float)), mean(places.astype(float))
    d, e = points - middle[belongs], places - centre[belongs]
    a, b = np.zeros((count, 2, 2)), np.zeros((count, 3, 2))
    for i in range(2):
        for j in range(2):
            a[:, i, j] = np.bincount(belongs, e[:, i] * e[:, j], count)
        for k in range(3):
            b[:, k, i] = np.bincount(belongs, d[:, k] * e[:, i], count)
    # Where one step in the picture leads in the tree.
    step = b @ np.linalg.inv(a + np.eye(2) * 1e-9)
    low, high = np.full((count, 2), 9.0), np.full((count, 2), -9.0)
    np.minimum.at(low, belongs, places)
    np.maximum.at(high, belongs, places)
    long = np.linalg.norm(step[:, :, 0], axis=1) * (high - low)[:, 0]
    whole = np.flatnonzero((long > 0.12) & ((high - low)[:, 0] < 0.95) & ((high - low).min(1) > 0.2))
    chosen = np.random.default_rng(5).choice(whole, SPRAYS, replace=False)

    crown = np.array([-0.5, 10.5, -0.3])
    out_points, out_ways, out_places, out_corners = [], [], [], []
    for n in chosen:
        along, across = step[n, :, 0], step[n, :, 1]
        up = np.cross(along, across)
        up /= np.linalg.norm(up) + 1e-9
        bend = np.linalg.norm(along) * (high - low)[n, 0] * 0.12
        outward = (middle[n] - crown) / (np.linalg.norm(middle[n] - crown) + 1e-9)
        base = len(out_points)
        for i, u in enumerate((low[n, 0], (low[n, 0] + high[n, 0]) / 2, high[n, 0])):
            for v in (low[n, 1], high[n, 1]):
                at = middle[n] + GROW * (along * (u - centre[n, 0]) + across * (v - centre[n, 1]) + up * bend * (1 if i == 1 else -0.6))
                out_points.append(at)
                # Light sees a crown as one round thing, not as a thousand cards.
                way = outward * 0.8 + np.array([0, 0.45, 0]) + up * np.sign(up @ outward or 1) * 0.35
                out_ways.append(way / np.linalg.norm(way))
                out_places.append((u, v))
        out_corners += [[base, base + 2, base + 1], [base + 1, base + 2, base + 3], [base + 2, base + 4, base + 3], [base + 3, base + 4, base + 5]]
    return np.array(out_points), np.array(out_ways), np.array(out_places), np.array(out_corners)


def save(parts):
    out.mkdir(parents=True, exist_ok=True)
    blob, views, accessors, pieces = b"", [], [], []
    for number, (points, ways, places, corners) in enumerate(parts):
        ways = ways / SIZE
        ways = ways / np.linalg.norm(ways, axis=1, keepdims=True)
        piece = {"attributes": {}, "material": number}
        for name, rows, kind, code in (("POSITION", points * SIZE, "<f4", "VEC3"), ("NORMAL", ways, "<f4", "VEC3"), ("TEXCOORD_0", places, "<f4", "VEC2"), (None, corners.reshape(-1, 1), "<u4", "SCALAR")):
            data = np.asarray(rows).astype(kind)
            views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": data.nbytes})
            accessors.append({"bufferView": len(views) - 1, "componentType": 5125 if name is None else 5126, "count": len(data), "type": code, "min": data.min(0).tolist(), "max": data.max(0).tolist()})
            blob += data.tobytes()
            if name:
                piece["attributes"][name] = len(accessors) - 1
            else:
                piece["indices"] = len(accessors) - 1
        pieces.append(piece)
    art = lambda name: Image.open(source / "textures" / f"jacaranda_tree_{name}_1k.jpg").convert("RGB")
    leaves = np.array(art("leaves_diff"))
    # The leaves were photographed on black. Dark edges get the green of the leaf next to them.
    solid = np.clip((leaves.max(2).astype(float) - 22) / 30, 0, 1)
    green = leaves[solid > 0.9].mean(0)
    colour = np.where(solid[..., None] > 0.6, leaves, green)
    Image.fromarray(np.dstack([colour, solid * 255]).astype(np.uint8), "RGBA").save(out / "leaves_diff.png")
    names = ["trunk", "branches", "leaves"]
    images, materials = [], []
    for name in names:
        maps = {}
        for slot, end in (("base", "diff"), ("normal", "nor_gl"), ("rough", "arm")):
            path = out / f"{name}_{end}.png"
            if not path.exists():
                art(f"{name}_{end}").save(path)
            images.append({"uri": path.name})
            maps[slot] = {"index": len(images) - 1}
        materials.append({"name": f"street_tree_{name}", "normalTexture": maps["normal"], "pbrMetallicRoughness": {"baseColorTexture": maps["base"], "metallicRoughnessTexture": maps["rough"]}})
    (out / "street_tree.bin").write_bytes(blob)
    whole = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "street_tree"}], "meshes": [{"primitives": pieces}], "materials": materials, "textures": [{"source": i} for i in range(len(images))], "images": images, "accessors": accessors, "bufferViews": views, "buffers": [{"uri": "street_tree.bin", "byteLength": len(blob)}]}
    (out / "street_tree_1k.gltf").write_text(json.dumps(whole))
    print({name: len(piece[3]) for name, piece in zip(names, parts)}, f"{len(blob) / 1e6:.1f} MB")


save([*limbs(), sprays()])
