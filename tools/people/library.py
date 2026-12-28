import gzip, json, struct, numpy as np

T = {"Float32Array": np.float32, "Uint32Array": np.uint32, "Uint16Array": np.uint16, "Int16Array": np.int16, "Uint8Array": np.uint8}


def load(path):
    b = gzip.decompress(open(path, "rb").read())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8 : 8 + n])
    start = 8 + n
    start += (-start) % 4
    return h["meta"], {a["name"]: np.frombuffer(b, T[a["type"]], a["length"], start + a["offset"]) for a in h["arrays"]}
