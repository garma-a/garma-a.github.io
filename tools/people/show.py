import sys, os, json, numpy as np, bpy, math


# Photographs what cook.py made. usage: show.py picture.jpg name,name [close]
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = 12
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 3
    s.render.threads_mode = "FIXED"
    s.render.threads = 4
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.62, 0.75, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    l = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    l.data.energy = 4
    l.data.angle = 0.06
    l.data.color = (1, 0.9, 0.78)
    l.rotation_euler = (math.radians(52), 0, math.radians(-38))
    s.collection.objects.link(l)
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    return s


def shot(path, at, to, w=1600, h=700, lens=50):
    from mathutils import Vector

    s = bpy.context.scene
    c = bpy.data.objects.get("cam") or bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    if c.name not in s.collection.objects:
        s.collection.objects.link(c)
    c.data.lens = lens
    c.location = at
    c.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    s.camera = c
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.filepath = path
    s.render.image_settings.file_format = "JPEG"
    bpy.ops.render.render(write_still=True)


def add(n, at=0, rot=0):
    j = json.load(open(f"out/{n}.json"))
    d = np.fromfile(f"out/{n}.v", "<f4").reshape(j["count"], -1)
    t = np.fromfile(f"out/{n}.i", "<u4").reshape(-1, 3)
    c, s = math.cos(rot), math.sin(rot)
    P = d[:, :3]
    P = np.stack([P[:, 0] * c + P[:, 2] * s + at, P[:, 0] * s - P[:, 2] * c, P[:, 1]], 1)
    m = bpy.data.meshes.new(n)
    m.from_pydata(P.tolist(), [], t.tolist())
    l = m.uv_layers.new()
    uv = d[t.ravel(), 6:8].copy()
    uv[:, 1] = 1 - uv[:, 1]
    l.data.foreach_set("uv", uv.ravel().astype(np.float32))
    a = m.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
    q = 1 - d[:, 9]
    a.data.foreach_set("color", np.stack([q, q, q, q * 0 + 1], 1).ravel().astype(np.float32))
    m.polygons.foreach_set("use_smooth", [True] * len(t))
    m.normals_split_custom_set_from_vertices(np.stack([d[:, 3] * c + d[:, 5] * s, d[:, 3] * s - d[:, 5] * c, d[:, 4]], 1).tolist())
    k = bpy.data.materials.new(n)
    k.use_nodes = True
    N = k.node_tree
    b = N.nodes["Principled BSDF"]
    T = N.nodes.new("ShaderNodeTexImage")
    T.image = bpy.data.images.load(os.path.abspath("out") + f"/{n}-c.png")
    N.links.new(T.outputs[0], b.inputs["Base Color"])
    N.links.new(T.outputs[1], b.inputs["Alpha"])
    X = N.nodes.new("ShaderNodeTexImage")
    X.image = bpy.data.images.load(os.path.abspath("out") + f"/{n}-n.png")
    X.image.colorspace_settings.name = "Non-Color"
    S = N.nodes.new("ShaderNodeSeparateColor")
    N.links.new(X.outputs[0], S.inputs[0])
    N.links.new(S.outputs[2], b.inputs["Roughness"])
    K = N.nodes.new("ShaderNodeCombineColor")
    N.links.new(S.outputs[0], K.inputs[0])
    N.links.new(S.outputs[1], K.inputs[1])
    K.inputs[2].default_value = 1
    W = N.nodes.new("ShaderNodeNormalMap")
    N.links.new(K.outputs[0], W.inputs[1])
    N.links.new(W.outputs[0], b.inputs["Normal"])
    m.materials.append(k)
    o = bpy.data.objects.new(n, m)
    bpy.context.scene.collection.objects.link(o)
    return o


if __name__ == "__main__":
    names = sys.argv[2].split(",")
    fresh()
    close = "close" in sys.argv
    g = 0.5 if close else 1.0
    for i, n in enumerate(names):
        add(n, (i - (len(names) - 1) / 2) * g, 0.25)
    w = len(names) * g
    if close:
        shot(sys.argv[1], (0, -6, 1.8), (0, 0, 1.72), 1500, int(1500 * 0.55 / w) if w > 0.6 else 1300, 36 * 6 / w * 0.9)
    else:
        shot(sys.argv[1], (0, -9, 1.3), (0, 0, 1.0), 1500, int(1500 * 2.2 / w) if w > 2.2 else 1000, 36 * 9 / max(w, 2.4) * 0.92)
