/* People, 1.95 high, standing with their arms down and looking toward +z. A person is put together
   from a head, hair, clothes, hands and shoes. Arms, hands and shoes are only made once, for the
   side of +x, and mirrored later. */
import { ball, block, both, carve, clamp, creases, curve, dent, drape, egg, grow, half, hoop, join, limb, melt, mirror, move, noise, shell, smooth, strand, until } from "../clay.js";
import { cap } from "../mesh.js";

export const BONES = ["hips", "body", "head", "lids", "eyeL", "eyeR", "shoulderL", "elbowL", "handL", "shoulderR", "elbowR", "handR", "thighL", "kneeL", "footL", "thighR", "kneeR", "footR"];
/** Where every bone sits, and what it hangs on. */
export const JOINTS = {
	hips: [null, 0, 0.93, 0], body: ["hips", 0, 0.99, 0], head: ["body", 0, 1.535, -0.012], lids: ["head", 0, 1.712, 0.106], eyeL: ["head", -0.054, 1.712, 0.106], eyeR: ["head", 0.054, 1.712, 0.106],
	shoulderL: ["body", -0.196, 1.405, -0.008], elbowL: ["shoulderL", -0.212, 1.135, -0.008], handL: ["elbowL", -0.222, 0.885, -0.004],
	shoulderR: ["body", 0.196, 1.405, -0.008], elbowR: ["shoulderR", 0.212, 1.135, -0.008], handR: ["elbowR", 0.222, 0.885, -0.004],
	thighL: ["hips", -0.092, 0.905, 0], kneeL: ["thighL", -0.097, 0.5, 0.006], footL: ["kneeL", -0.1, 0.09, -0.004],
	thighR: ["hips", 0.092, 0.905, 0], kneeR: ["thighR", 0.097, 0.5, 0.006], footR: ["kneeR", 0.1, 0.09, -0.004],
};

/* Which bones pull at a corner. */
const mixed = (a, b, t) => (t <= 0.001 ? [[a, 1]] : t >= 0.999 ? [[b, 1]] : [[a, 1 - t], [b, t]]);
const onArm = (x, y) => (y > 1.02 ? mixed("elbowR", "shoulderR", smooth(1.09, 1.18, y)) : mixed("handR", "elbowR", smooth(0.86, 0.905, y)));
const onLeg = (x, y) => {
	const side = x < 0 ? "L" : "R";
	if (y > 0.75) return mixed(`thigh${side}`, "hips", Math.max(smooth(0.86, 0.985, y), smooth(0.03, 0, Math.abs(x)) * smooth(0.78, 0.88, y)));
	return y > 0.3 ? mixed(`knee${side}`, `thigh${side}`, smooth(0.42, 0.58, y)) : mixed(`foot${side}`, `knee${side}`, smooth(0.05, 0.1, y));
};
const onBody = (x, y) => mixed("hips", "body", smooth(0.9, 1.06, y));
const onNeck = (x, y) => mixed("body", "head", smooth(1.47, 1.575, y));
const only = (bone) => () => [[bone, 1]];

/* ───────── Head ───────── */
const EYE = [0.054, 1.712, 0.106];
const skull = melt(0.05, egg([0, 1.768, -0.014], [0.126, 0.142, 0.148]), egg([0, 1.655, 0.034], [0.09, 0.094, 0.098]));
function face({ jaw = 1, nose = 1, brow = 1, full = 0 } = {}) {
	const bones = melt(
		0.045,
		skull,
		mirror(egg([0.058, 1.668, 0.074], [0.044 + full, 0.042, 0.042])),
		mirror(limb([0.078 * jaw, 1.625, 0.0], [0.03 * jaw, 1.582, 0.09], 0.032, 0.026)),
		egg([0, 1.587, 0.1], [0.032 * jaw, 0.026, 0.026])
	);
	const browed = melt(0.026, bones, mirror(limb([0.022, 1.752, 0.122], [0.082, 1.754, 0.094], 0.013 * brow, 0.01 * brow)));
	const holes = carve(0.022, browed, mirror(egg([0.056, 1.713, 0.147], [0.037, 0.025, 0.032])));
	const nosed = melt(
		0.02,
		holes,
		limb([0, 1.734, 0.127], [0, 1.684, 0.152], 0.0095 * nose, 0.0125 * nose),
		ball([0, 1.673, 0.158], 0.0175 * nose),
		mirror(egg([0.0155 * nose, 1.669, 0.146], [0.0115, 0.0105, 0.0125]))
	);
	const nostrils = carve(0.005, nosed, mirror(egg([0.0095, 1.657, 0.157], [0.0045, 0.0045, 0.006])));
	// The hollow under the nose, the corners of the mouth, and a soft shadow under the lower lip.
	const mouth = carve(0.016, nostrils, egg([0, 1.6535, 0.1545], [0.0055, 0.0085, 0.008]), mirror(ball([0.0385, 1.633, 0.1265], 0.0055)), egg([0, 1.6055, 0.1395], [0.018, 0.006, 0.008]));
	const lids = melt(0.011, mouth, mirror(strand([[0.029, 1.703, 0.135], [0.054, 1.688, 0.139], [0.082, 1.7, 0.122]], [0.003, 0.0038, 0.003])));
	const ear = carve(0.008, egg([0.13, 1.702, -0.018], [0.018, 0.041, 0.028], [0, 0.35, -0.12]), egg([0.142, 1.706, -0.011], [0.0095, 0.026, 0.015], [0, 0.35, -0.12]), egg([0.14, 1.69, -0.004], [0.009, 0.012, 0.01]));
	const throat = limb([0, 1.6, -0.022], [0, 1.44, -0.03], 0.053, 0.058);
	const sinew = mirror(limb([0.05, 1.6, -0.03], [0.012, 1.452, 0.028], 0.012, 0.01));
	return melt(0.018, melt(0.03, lids, throat, sinew), mirror(ear));
}
/** Blood close to the skin: cheeks, nose, ears and chin are a little redder. */
const blush = (x, y, z) => {
	const spot = (px, py, pz, r) => Math.exp(-(((Math.abs(x) - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2) / (r * r)));
	const red = clamp(spot(0.068, 1.668, 0.1, 0.034) * 0.8 + spot(0, 1.672, 0.17, 0.02) * 0.6 + spot(0.142, 1.7, -0.01, 0.04) * 0.55 + spot(0, 1.59, 0.12, 0.025) * 0.25);
	const under = smooth(1.6, 1.55, y) * 0.12;
	return [1 - under, 1 - red * 0.26 - under, 1 - red * 0.2 - under];
};
const lips = (full = 1, smile = 1) => {
	const at = (t, y, z) => [t * 0.036, 1.634 + y + t * t * 0.0055 * smile, z - t * t * 0.0235];
	const upper = strand([at(-1, 0.0005, 0.1465), at(-0.5, 0.0045 * full, 0.1535), at(-0.12, 0.007 * full, 0.1565), at(0, 0.0052 * full, 0.1565), at(0.12, 0.007 * full, 0.1565), at(0.5, 0.0045 * full, 0.1535), at(1, 0.0005, 0.1465)], [0.0022, 0.0052, 0.0058, 0.0052, 0.0022]);
	const lower = strand([at(-0.92, -0.0015, 0.1455), at(-0.45, -0.0078 * full, 0.1525), at(0, -0.0098 * full, 0.1545), at(0.45, -0.0078 * full, 0.1525), at(0.92, -0.0015, 0.1455)], [0.002, 0.0062, 0.0068, 0.0062, 0.002]);
	return carve(0.0012, join(upper, lower), strand([at(-1, 0.0002, 0.1505), at(-0.4, -0.0012, 0.1595), at(0, -0.0006, 0.1625), at(0.4, -0.0012, 0.1595), at(1, 0.0002, 0.1505)], 0.0011, { k: 0 }));
};
const eyes = (lashes) => [
	...[-1, 1].flatMap((s) => {
		const at = [s * EYE[0], EYE[1], EYE[2]];
		const bone = only(s < 0 ? "eyeL" : "eyeR");
		const look = [s * 0.035, -0.02, 1];
		return [
			{ mesh: cap(at, 0.0328, look, 1.5, 4, 16), slot: "white", finish: "glass", bones: bone, shade: (x, y) => 0.9 - smooth(1.722, 1.745, y) * 0.35 },
			{ mesh: cap(at, 0.0334, look, 0.5, 2, 16), slot: "iris", finish: "glass", bones: bone, shade: (x, y, z) => { const r = Math.hypot(x - at[0] - look[0] * 0.033, y - at[1] + 0.0007); return 0.62 + smooth(0.0145, 0.007, r) * 0.6 - smooth(1.712, 1.728, y) * 0.35; } },
			{ mesh: cap(at, 0.0338, look, 0.235, 1, 12), slot: "black", finish: "glass", bones: bone },
			{ mesh: cap(at, 0.0343, [s * 0.035 + 0.24, 0.26, 1], 0.12, 1, 7), slot: "glint", bones: bone, glow: 1.15 },
		];
	}),
	// The upper lid is a bowl that rests on the eye. Turning it forward closes the eye.
	{ shape: mirror(until(until(shell(ball(EYE, 0.0362), 0.0021), [0, EYE[1] + 0.0112, EYE[2] + 0.034], [0, -1, 0.02], 0.002), [0, 0, EYE[2] - 0.012], [0, 0, -1], 0.002)), cell: 0.0042, fine: 3, slot: "skin", finish: "skin", bones: only("lids") },
	{ shape: mirror(strand([[0.0225, 1.7205, 0.1235], [0.036, 1.7255, 0.1385], [0.054, 1.727, 0.1425], [0.072, 1.7245, 0.137], [0.0875, 1.7175 + (lashes ? 0.004 : 0), 0.122]], lashes ? [0.0012, 0.0024, 0.003, 0.0028, 0.0014] : [0.0008, 0.0016, 0.0019, 0.0016, 0.0008])), cell: 0.0034, slot: "black", finish: "hair", bones: only("lids") },
];
const brows = (thick, arch = 0) => ({
	shape: mirror(dent(strand([[0.02, 1.7545, 0.1405], [0.044, 1.7605 + arch, 0.1365], [0.066, 1.7595 + arch, 0.1235], [0.087, 1.751, 0.1015]], [0.0045 * thick, 0.0062 * thick, 0.0054 * thick, 0.0018]), 0.001, (x, y, z) => noise(x * 420 + y * 300, y * 90, z * 90) * 0.001)),
	cell: 0.0034, fine: 0.7, slot: "brow", finish: "hair", bones: only("head"),
});
const head = (shape, { thick, arch, full, smile, lashes }) => [
	{ shape, cell: 0.0052, fine: 0.75, bright: 0.72, slot: "skin", finish: "skin", bones: onNeck, shade: blush },
	{ shape: lips(full, smile), cell: 0.003, fine: 0.45, slot: "lips", finish: "leather", bones: only("head") },
	brows(thick, arch),
	...eyes(lashes),
];

/* ───────── Hair ───────── */
/** A point on the head: `a` goes around it (0 is the face, + is the side of +x), `b` from the neck (-1) to the crown (1). */
const scalp = (a, b, out = 0) => {
	const [r, y] = [Math.sqrt(Math.max(0, 1 - b * b)), b];
	return [Math.sin(a) * r * (0.13 + out), 1.768 + y * (0.146 + out), -0.014 + Math.cos(a) * r * (0.152 + out)];
};
const luck = (n) => { const v = Math.sin(n * 91.7) * 4371.3; return v - Math.floor(v); };
/** What the hair may not cover: the face, and everything below the ears in front. */
const hairline = (shape, { front = 1.8, side = 0.05, neck = 1.6 } = {}) => {
	const cut1 = egg([0, 1.665, 0.17], [0.104, front - 1.665, 0.15]);
	return until(carve(0.008, shape, cut1, mirror(egg([0.15, 1.66, 0.06 + side], [0.05, 0.075, 0.07]))), [0, neck, -0.1], [0, -1, 0.35], 0.012);
};
const strands = (deep, much = 1) => (x, y, z) => {
	const a = Math.atan2(x, z + 0.014);
	return (Math.sin(a * 46 * much + noise(x * 20, y * 14, z * 20) * 9) * 0.5 + (noise(a * 9, y * 16, 1) - 0.5) * 1.6) * deep;
};
const bonnet = (out) => egg([0, 1.768, -0.018], [0.13 + out, 0.147 + out, 0.153 + out]);
const hair = (shape, more = {}) => ({ shape, cell: 0.0072, slot: "hair", finish: "hair", bones: only("head"), shade: (x, y, z) => 0.8 + noise(x * 46, y * 12, z * 46) * 0.42, ...more });

/** Short curls: about a hundred small twisted locks. */
const curls = (puff = 1) => {
	const locks = [];
	for (let i = 0; i < 118; i++) {
		const b = 1 - (i / 117) * 1.18;
		const a = i * 2.39996;
		const front = Math.cos(a) > 0.35;
		if (front && b < 0.34) continue;
		if (b < -0.1 && Math.cos(a) > -0.25) continue;
		const at = scalp(a, b, 0.012 + (luck(i) * 0.012 + Math.max(0, b) * 0.012) * puff);
		const up = scalp(a + 0.2, Math.min(0.99, b + 0.05), (0.04 + Math.max(0, b) * 0.012) * puff);
		const s = 0.017 + luck(i + 9) * 0.008;
		const turn = i * 1.7;
		locks.push(strand([0, 1, 2, 3, 4].map((n) => {
			const t = n / 4;
			const w = turn + t * 5.2;
			return [0, 1, 2].map((c) => at[c] + (up[c] - at[c]) * t + [Math.cos(w), Math.sin(w) * 0.5, Math.sin(w)][c] * s * 0.72);
		}), [s * 0.82, s * 0.74, s * 0.5], { steps: 2, k: 0.006 }));
	}
	return hairline(melt(0.007, bonnet(0.012), ...locks), { front: 1.803, neck: 1.63 });
};
/** Locks that run from a parting or a crown over the head. */
const swept = (list, out, options) => hairline(melt(0.008, dent(bonnet(out), 0.004, strands(0.0024)), ...list), options);
const parted = (volume = 1) => Array.from({ length: 30 }, (_, i) => {
	const t = i / 29;
	const z = 0.112 - t * 0.21;
	const high = 0.026 * volume * (1 - t * 0.5);
	const from = [-0.052, 1.902 - t * 0.012 - Math.max(0, z) * 0.32, z];
	const lift = [0.02, 1.925 + high - t * 0.02 - Math.max(0, z) * 0.25, z + 0.018 * (1 - t)];
	const over = [0.098, 1.872 + high * 0.3, z * 0.86 + 0.004];
	const end = [0.142, 1.775 - t * 0.02 + luck(i) * 0.016, z * 0.62 - 0.012];
	return strand([from, lift, over, end], [0.012, 0.0155, 0.0125, 0.0035], { steps: 4 });
}).concat(Array.from({ length: 16 }, (_, i) => {
	const z = 0.09 - (i / 15) * 0.2;
	return strand([[-0.05, 1.9 - Math.max(0, z) * 0.32, z], [-0.108, 1.862, z * 0.9], [-0.143, 1.775 + luck(i) * 0.012, z * 0.66 - 0.01]], [0.011, 0.012, 0.0032], { steps: 4 });
}));
const long = () => {
	const locks = [];
	for (let i = 0; i < 46; i++) {
		const s = i % 2 ? 1 : -1;
		const t = Math.floor(i / 2) / 22;
		const a = 0.62 + t * 2.45;
		const root = [-0.03 + s * 0.012, 1.926 - (1 - t) * 0.03, 0.1 - t * 0.17];
		const wave = 0.008 + luck(i) * 0.012;
		const down = 1.4 + luck(i + 3) * 0.06 + (t < 0.2 ? 0.06 : 0);
		const p = (b, out, w = 0) => { const q = scalp(a, b, out); return [s * (Math.abs(q[0]) + w), q[1], q[2]]; };
		const wide = 0.08 + 0.92 * Math.sin(a);
		locks.push(strand([root, p(0.72, 0.018), p(0.05, 0.02, wave * 0.3), [s * (0.112 + wave) * wide, 1.62, Math.cos(a) * 0.11 - 0.02], [s * (0.124 - wave) * wide, 1.53, Math.cos(a) * 0.112 - 0.032], [s * (0.1 + wave * 1.6) * wide, down, Math.cos(a) * 0.09 - 0.018]], [0.009, 0.0145, 0.0165, 0.0165, 0.015, 0.004], { steps: 5 }));
	}
	return melt(0.005, hairline(dent(bonnet(0.012), 0.004, strands(0.002)), { front: 1.81, neck: 1.6 }), ...locks);
};
const tied = () => {
	const locks = Array.from({ length: 34 }, (_, i) => {
		const a = -2.6 + (i / 33) * 5.2;
		const start = scalp(a, Math.cos(a) > 0.2 ? 0.52 : -0.05 - Math.max(0, -Math.cos(a)) * 0.22, 0.007);
		const middle = scalp(a * 1.05, 0.7, 0.014);
		return strand([start, middle, [0, 1.928, -0.076]], [0.006, 0.0135, 0.011], { steps: 5 });
	});
	const knot = Array.from({ length: 9 }, (_, i) => {
		const a = (i / 9) * Math.PI * 2;
		return strand([0, 1, 2, 3].map((n) => { const [b, w] = [a + n * 0.62, 0.3 + n * 0.55]; return [Math.cos(b) * 0.05 * Math.sin(w + 0.3), 1.945 + Math.cos(w) * 0.05, -0.088 + Math.sin(b) * 0.05 * Math.sin(w + 0.3)]; }), [0.013, 0.02, 0.02, 0.012], { steps: 3 });
	});
	const wisps = [strand([[0.085, 1.85, 0.096], [0.112, 1.79, 0.098], [0.116, 1.7, 0.078], [0.108, 1.66, 0.07]], [0.005, 0.006, 0.005, 0.0015]), strand([[-0.08, 1.855, 0.1], [-0.108, 1.8, 0.1], [-0.114, 1.725, 0.086]], [0.005, 0.0055, 0.0015])];
	return melt(0.007, swept(locks, 0.007, { front: 1.808, neck: 1.62 }), ball([0, 1.945, -0.088], 0.046), ...knot, ...wisps);
};
const beard = () => {
	const jaw1 = grow(face(), 0.0085);
	const area = both(0.012, dent(jaw1, 0.004, (x, y, z) => (noise(x * 150, y * 70, z * 150) - 0.5) * 0.006), join(egg([0, 1.6, 0.07], [0.135, 0.062, 0.12]), mirror(limb([0.105, 1.7, 0.012], [0.095, 1.63, 0.03], 0.024, 0.045))));
	return until(carve(0.006, area, egg([0, 1.634, 0.155], [0.036, 0.0135, 0.04]), egg([0, 1.69, 0.16], [0.05, 0.026, 0.06]), mirror(egg([0.072, 1.69, 0.115], [0.036, 0.04, 0.05]))), [0, 1.545, 0], [0, -1, 0], 0.01);
};
/** A head scarf: a smooth layer around the face, folds that cross under the chin, and an end over the shoulder. */
const scarf = () => {
	const outer = melt(0.05, egg([0, 1.772, -0.022], [0.15, 0.163, 0.17]), mirror(egg([0.13, 1.7, -0.012], [0.032, 0.066, 0.056])), egg([0, 1.62, 0.012], [0.122, 0.12, 0.115]), limb([0, 1.55, -0.012], [0, 1.45, -0.012], 0.098, 0.128), egg([0, 1.42, -0.01], [0.17, 0.065, 0.125]));
	const folds = dent(outer, 0.014, (x, y, z) => {
		const a = Math.atan2(x, z);
		const low = smooth(1.66, 1.5, y);
		const across = Math.sin((y * 62 + Math.abs(a) * 5.4 + noise(x * 9, y * 9, z * 9) * 3)) * 0.5 + 0.5;
		const over = Math.sin(y * 24 + a * 6 + noise(x * 7, y * 7, z * 7) * 3) * 0.5 + 0.5;
		return across ** 2 * 0.013 * low * smooth(1.4, 1.44, y) + over * 0.0045 * (1 - low) * smooth(0.55, 1.4, Math.abs(a));
	});
	const open = carve(0.012, folds, egg([0, 1.697, 0.16], [0.094, 0.118, 0.14]), egg([0, 1.36, 0], [0.2, 0.05, 0.13]));
	const rim = strand(Array.from({ length: 15 }, (_, i) => { const a = -2.62 + (i / 14) * 5.24; return [Math.sin(a) * 0.094, 1.703 + Math.cos(a) * 0.12, 0.106 - Math.abs(Math.sin(a)) * 0.014 - Math.max(0, Math.cos(a)) * 0.012 + Math.max(0, -Math.cos(a)) * 0.02]; }), 0.0095, { steps: 3 });
	const tail1 = dent(strand([[-0.06, 1.545, 0.075], [0.04, 1.49, 0.118], [0.115, 1.435, 0.1], [0.135, 1.32, 0.128], [0.125, 1.2, 0.142]], [0.026, 0.034, 0.038, 0.042, 0.034]), 0.01, (x, y) => (Math.sin(x * 190 + y * 20) * 0.5 + 0.5) * 0.009);
	return melt(0.012, open, rim, both(0.01, tail1, egg([0.05, 1.36, 0.115], [0.2, 0.26, 0.06])));
};

/* ───────── Bodies and clothes ───────── */
const trunk = (wide = 1, deep = 1) =>
	melt(
		0.075,
		egg([0, 1.3, -0.004], [0.156 * wide, 0.165, 0.103 * deep]),
		mirror(limb([0.05, 1.436, -0.018], [0.168 * wide, 1.392, -0.012], 0.05, 0.05)),
		egg([0, 0.9, 0], [0.15, 0.13, 0.107]),
		egg([0, 1.12, 0.002], [0.137 * wide, 0.15, 0.094 * deep]),
		egg([0, 0.975, 0], [0.148, 0.115, 0.102])
	);
const collarHole = (r = 0.068, y = 1.5) => egg([0, y, 0.004], [r, 0.05, r * 1.02]);
/** Folds that hang from the chest and pile up over the belt. */
const loose = (deep = 0.011, seed = 0) => (x, y, z) => {
	const waist = smooth(1.24, 1.04, y);
	const pile = (Math.sin(y * 88 + x * 26 + noise(x * 11 + seed, y * 9, z * 11) * 6.5) * 0.5 + 0.5) ** 2;
	const pull = (Math.sin((Math.abs(x) * 1.2 + y * 0.9) * 74 + seed + noise(x * 8, y * 8 + seed, z * 8) * 5) * 0.5 + 0.5) ** 3;
	const under = smooth(0.09, 0.15, Math.abs(x)) * smooth(1.2, 1.33, y) * smooth(1.43, 1.36, y);
	return pile * deep * waist * smooth(0.89, 0.95, y) + pull * deep * 1.1 * under;
};
const hem = (y, r = 0.0045) => (x, py) => Math.exp(-(((py - y) / 0.007) ** 2)) * r;
const seams = (...folds) => (x, y, z) => folds.reduce((sum, fold) => sum + fold(x, y, z), 0);

const cloth = (slot, more = {}) => ({ cell: 0.0095, slot, finish: "cloth", bones: onBody, shade: (x, y, z) => 0.93 + noise(x * 15, y * 11, z * 15) * 0.13, ...more });
const sleeveOf = (r, end, folds) => {
	const arm = melt(0.03, ball([0.18, 1.388, -0.01], 0.056 * r), limb([0.194, 1.366, -0.008], [0.212, 1.135, -0.008], 0.055 * r, 0.047 * r), limb([0.212, 1.135, -0.008], [0.222, 0.87, -0.002], 0.047 * r, 0.039 * r));
	return until(dent(arm, 0.014, folds), [0, end, 0], [0.05, -1, 0], 0.007);
};
const elbowFolds = seams(creases([0.212, 1.135, -0.008], [0.07, -1, 0], 0.075, 0.0125, 4, 1), creases([0.215, 0.95, 0], [0.04, -1, 0], 0.055, 0.009, 4, 5), creases([0.19, 1.34, 0], [0.2, -1, 0.2], 0.05, 0.0075, 3, 2));
const forearm = { shape: melt(0.02, limb([0.205, 1.25, -0.008], [0.212, 1.135, -0.008], 0.038, 0.035), limb([0.212, 1.135, -0.008], [0.216, 1.06, -0.004], 0.036, 0.037), limb([0.216, 1.06, -0.004], [0.222, 0.872, -0.002], 0.037, 0.024)), cell: 0.009, slot: "skin", finish: "skin", bones: onArm, twin: true };
const tee = until(dent(grow(trunk(1.03, 1.04), 0.011), 0.014, seams(loose(0.012), hem(0.905))), [0, 0.892, 0], [0, -1, 0], 0.006);
const neckBand = (r, slot, thick = 0.0085) => ({ shape: hoop([0, 1.4685, 0.001], r, thick, [0.2, 0, 0], [1, 1]), cell: 0.0062, slot, finish: "cloth", bones: only("body") });

const button = (y, z, slot = "trim") => ({ shape: egg([0, y, z], [0.0062, 0.0062, 0.0036]), cell: 0.003, slot, bones: onBody });
/** How far in front the chest is at a height. */
const front = (shape, x, y) => { let z = 0.25; for (let i = 0; i < 40; i++) z -= Math.max(0.0008, shape.d(x, y, z) * 0.8); return z; };
/** Lies on a shape like a patch: a pocket, a strap, a lapel. */
const patch = (shape, outline, thick = 0.006) => both(0.004, grow(shape, thick), outline);
const slabAt = (x, y, w, h, r = 0.006, tilt = 0) => block([x, y, 0.12], [w, h, 0.26], r, [0, 0, tilt]);

const wardrobe = {
	/** A simple T-shirt. */
	tee: () => [
		{ shape: carve(0.008, tee, collarHole(0.066)), ...cloth("top") },
		neckBand(0.068, "trim"),
		{ ...cloth("top"), shape: sleeveOf(1.13, 1.215, seams(creases([0.2, 1.26, 0], [0.1, -1, 0], 0.05, 0.009, 3), (x, y) => Math.exp(-(((y - 1.225) / 0.006) ** 2)) * 0.003)), bones: onArm, twin: true },
		forearm,
	],
	/** What can be seen of the shirt under an open coat. */
	vest: () => [
		{ shape: both(0.004, carve(0.008, tee, collarHole(0.066)), { box: [-0.1, 0.8, 0.02, 0.1, 1.6, 0.3], d: (x, y, z) => Math.max(Math.abs(x) - 0.092, 0.03 - z) }), ...cloth("top") },
		neckBand(0.068, "trim"),
	],
	/** Long sleeves with ribbed ends. */
	jumper: () => [
		{ shape: carve(0.008, tee, collarHole(0.066)), ...cloth("top", { shade: (x, y, z) => 0.9 + noise(x * 15, y * 11, z * 15) * 0.16 - (Math.sin(y * 330) > 0.6 && y < 0.93 ? 0.1 : 0) }) },
		neckBand(0.069, "trim", 0.0105),
		{ ...cloth("top"), shape: sleeveOf(1.05, 0.91, elbowFolds), bones: onArm, twin: true },
		{ ...cloth("trim"), shape: dent(until(until(limb([0.2205, 0.95, -0.003], [0.2225, 0.86, -0.002], 0.034, 0.032), [0, 0.878, 0], [0, -1, 0]), [0, 0.918, 0], [0, 1, 0]), 0.003, (x, y, z) => Math.sin(Math.atan2(x - 0.222, z) * 16) * 0.0016), cell: 0.006, bones: onArm, twin: true },
	],
	hoodie: () => {
		const chest = until(dent(grow(trunk(1.06, 1.1), 0.018), 0.016, seams(loose(0.014, 3), hem(0.93, 0.006))), [0, 0.89, 0], [0, -1, 0], 0.008);
		return [
			{ shape: carve(0.008, chest, collarHole(0.072)), ...cloth("top", { shade: (x, y, z) => 0.92 + noise(x * 15, y * 11, z * 15) * 0.14 - (y < 0.93 && Math.sin(Math.atan2(x, z) * 90) > 0.3 ? 0.1 : 0) }) },
			// The hood lies on the shoulders, open in front.
			{ ...cloth("top"), shape: dent(carve(0.02, melt(0.05, egg([0, 1.478, -0.062], [0.128, 0.058, 0.088]), mirror(limb([0.105, 1.478, -0.03], [0.034, 1.452, 0.098], 0.036, 0.024))), egg([0, 1.53, 0.002], [0.074, 0.078, 0.086])), 0.008, (x, y, z) => (Math.sin(y * 85 + noise(x * 10, y * 10, z * 10) * 6) * 0.5 + 0.5) * 0.007), bones: only("body") },
			{ ...cloth("top"), shape: patch(chest, both(0.004, slabAt(0, 1.04, 0.2, 0.12, 0.012), join(slabAt(0, 1.0, 0.2, 0.07), slabAt(0, 1.06, 0.13, 0.1)))) },
			{ shape: mirror(strand([[0.026, 1.455, 0.118], [0.032, 1.41, 0.13], [0.03, 1.35, 0.133], [0.033, 1.3, 0.134]], [0.0034, 0.0034, 0.0034, 0.005])), cell: 0.004, slot: "trim", finish: "cloth", bones: only("body") },
			{ ...cloth("top"), shape: sleeveOf(1.16, 0.915, elbowFolds), bones: onArm, twin: true },
			{ ...cloth("top"), shape: dent(until(until(limb([0.2205, 0.95, -0.003], [0.2225, 0.86, -0.002], 0.036, 0.034), [0, 0.876, 0], [0, -1, 0]), [0, 0.922, 0], [0, 1, 0]), 0.003, (x, y, z) => Math.sin(Math.atan2(x - 0.222, z) * 16) * 0.002), cell: 0.006, bones: onArm, twin: true },
		];
	},
	/** A shirt with a collar, buttons, a pocket and rolled up sleeves. */
	shirt: () => {
		const fold = mirror(both(0.004, egg([0.045, 1.452, 0.052], [0.05, 0.03, 0.062], [0.5, 0.35, -0.55]), half([0, 1.4, 0], [-0.1, -1, 0])));
		return [
			{ shape: carve(0.008, tee, collarHole(0.066), limb([0, 1.5, 0.09], [0, 1.44, 0.125], 0.03, 0.004)), ...cloth("top") },
			{ ...cloth("top"), cell: 0.006, shape: melt(0.008, carve(0.004, hoop([0, 1.488, -0.008], 0.066, 0.015, [0.2, 0, 0]), egg([0, 1.5, 0.09], [0.022, 0.05, 0.05])), carve(0.004, fold, egg([0, 1.5, 0.01], [0.06, 0.06, 0.075]))), bones: only("body") },
			{ ...cloth("top"), shape: patch(tee, slabAt(0, 1.16, 0.026, 0.52), 0.003) },
			{ ...cloth("top"), shape: patch(tee, slabAt(0.075, 1.31, 0.066, 0.07, 0.008), 0.004) },
			...[1.38, 1.29, 1.2, 1.11, 1.02].map((y) => button(y, front(tee, 0, y) + 0.003)),
			{ ...cloth("top"), shape: melt(0.006, sleeveOf(1.08, 1.12, creases([0.2, 1.24, 0], [0.1, -1, 0], 0.09, 0.011, 5)), hoop([0.2125, 1.118, -0.008], 0.043, 0.0115, [0, 0, -0.06])), bones: onArm, twin: true },
			forearm,
		];
	},
	/** What nurses and vets wear. */
	scrubs: () => {
		const wide = until(dent(grow(trunk(1.08, 1.1), 0.014), 0.014, seams(loose(0.012, 7), hem(0.86))), [0, 0.845, 0], [0, -1, 0], 0.006);
		return [
			{ shape: carve(0.006, wide, collarHole(0.07), limb([0, 1.5, 0.1], [0, 1.395, 0.12], 0.045, 0.004)), ...cloth("top") },
			{ ...cloth("trim"), cell: 0.0062, shape: mirror(strand([[0.07, 1.478, 0.0], [0.05, 1.462, 0.072], [0.002, 1.392, front(wide, 0, 1.392) + 0.001]], 0.0078)), bones: only("body") },
			{ ...cloth("top"), shape: patch(wide, slabAt(0.078, 1.3, 0.074, 0.076, 0.008), 0.005) },
			{ ...cloth("top"), shape: mirror(patch(wide, slabAt(0.088, 0.945, 0.092, 0.09, 0.008), 0.005)) },
			{ ...cloth("top"), shape: sleeveOf(1.2, 1.2, creases([0.2, 1.26, 0], [0.1, -1, 0], 0.05, 0.01, 3)), bones: onArm, twin: true },
			forearm,
		];
	},
	/** The white coat, over whatever is under it. Open in front, with lapels and pockets. */
	coat: () => {
		const long1 = melt(0.06, grow(trunk(1.08, 1.12), 0.022), limb([0, 0.98, 0], [0, 0.6, -0.004], 0.142, 0.168));
		const shaped = { box: long1.box, d: (x, y, z) => long1.d(x, y, z * (1 + smooth(1, 0.6, y) * 0.24)) };
		const folds = dent(shaped, 0.016, seams(loose(0.008, 11), (x, y, z) => drape(0.012, 13, 2)(x, y, z) * smooth(1.0, 0.75, y), hem(0.585)));
		const coat = until(folds, [0, 0.572, 0], [0, -1, 0], 0.006);
		const gap = (y) => 0.012 + smooth(1.12, 1.46, y) * 0.05 + smooth(1.0, 0.6, y) * 0.03;
		// Open in front, down to the shirt. The rest is one solid piece, nobody can look into it.
		const open = carve(0.005, coat, { box: coat.box, d: (x, y, z) => Math.max((Math.abs(x) - gap(y)) * 0.9, -0.02 - smooth(1, 0.9, y) * 0.02 - z) });
		const onCoat = (x, y, z) => {
			if (y > 0.96) return onBody(x, y);
			const side = x < 0 ? "L" : "R";
			const follow = smooth(0.92, 0.62, y) * 0.62 * smooth(0, 0.05, Math.abs(x));
			return follow < 0.01 ? [["hips", 1]] : [["hips", 1 - follow], [`thigh${side}`, follow]];
		};
		return [
			{ ...cloth("coat", { cell: 0.0105 }), shape: carve(0.006, open, collarHole(0.074)), bones: onCoat },
			// Lapels that fold back.
			{ ...cloth("coat"), cell: 0.0068, shape: mirror(both(0.004, both(0.004, grow(coat, 0.0085), carve(0, block([0.068, 1.36, 0.1], [0.072, 0.235, 0.2], 0.01, [0, 0, 0.3]), block([0.112, 1.372, 0.1], [0.045, 0.012, 0.3], 0.002, [0, 0, 0.5]))), { box: [-1, 0, -1, 1, 2, 1], d: (x, y) => (gap(y) - 0.002 - Math.abs(x)) * 0.9 })), bones: onCoat },
			{ ...cloth("coat"), cell: 0.0075, shape: carve(0.004, hoop([0, 1.482, -0.02], 0.079, 0.0165, [0.28, 0, 0]), egg([0, 1.5, 0.09], [0.05, 0.08, 0.062])), bones: only("body") },
			{ ...cloth("coat"), shape: mirror(patch(coat, slabAt(0.11, 0.9, 0.088, 0.105, 0.01), 0.006)), bones: onCoat },
			{ ...cloth("coat"), shape: patch(coat, slabAt(0.092, 1.29, 0.064, 0.07, 0.008), 0.006), bones: onCoat },
			{ shape: join(limb([0.082, 1.292, 0.142], [0.082, 1.352, 0.14], 0.0042), limb([0.082, 1.33, 0.146], [0.082, 1.35, 0.1455], 0.0018)), cell: 0.0036, slot: "accent", finish: "plastic", bones: only("body") },
			{ shape: limb([0.097, 1.292, 0.139], [0.097, 1.347, 0.137], 0.004), cell: 0.0036, slot: "black", bones: only("body") },
			...[1.06, 0.98, 0.9].map((y) => ({ shape: egg([-gap(y) - 0.014, y, front(coat, -gap(y) - 0.014, y) + 0.002], [0.0075, 0.0075, 0.004]), cell: 0.0034, slot: "trim", bones: onCoat })),
			{ ...cloth("coat"), shape: sleeveOf(1.22, 0.892, elbowFolds), bones: onArm, twin: true },
		];
	},
	/** The gown of a graduate, with a stole. */
	gown: () => {
		const long1 = melt(0.08, grow(trunk(1.1, 1.14), 0.022), limb([0, 1.05, 0], [0, 0.26, 0], 0.15, 0.225));
		const gown = until(dent({ box: long1.box, d: (x, y, z) => long1.d(x, y, z * 1.18) }, 0.02, (x, y, z) => (Math.sin(Math.atan2(x, z) * 17 + noise(x * 5, y * 3, z * 5) * 3) * 0.5 + 0.5) ** 1.5 * 0.017 * smooth(1.38, 0.9, y)), [0, 0.225, 0], [0, -1, 0], 0.006);
		const onGown = (x, y) => (y > 0.96 ? onBody(x, y) : [["hips", 1]]);
		const stole = (side) => both(0.004, both(0.003, grow(gown, 0.012), { box: [-1, 0.88, -1, 1, 1.52, 1], d: (x, y, z) => Math.max(Math.abs(x - side * (0.062 + smooth(1.46, 1.2, y) * 0.012)) - 0.032, 0.885 + Math.abs(x - side * 0.075) * 0.5 - y, y - 1.52, z < 0 ? 0.02 : -1) }), half([0, 0, 0], [0, 0, -1]));
		return [
			{ ...cloth("coat", { cell: 0.012 }), shape: carve(0.006, gown, collarHole(0.07), limb([0, 1.52, 0.1], [0, 1.4, 0.14], 0.036, 0.004)), bones: onGown },
			{ ...cloth("top"), cell: 0.0075, shape: both(0.004, grow(trunk(), 0.014), egg([0, 1.45, 0.09], [0.06, 0.1, 0.09])), bones: only("body") },
			{ ...cloth("top"), cell: 0.006, shape: carve(0.004, hoop([0, 1.49, -0.004], 0.064, 0.0145, [0.2, 0, 0]), egg([0, 1.49, 0.09], [0.014, 0.05, 0.05])), bones: only("body") },
			{ shape: join(egg([0, 1.462, 0.077], [0.012, 0.012, 0.01]), limb([0, 1.45, 0.082], [0, 1.36, 0.116], 0.0085, 0.017)), cell: 0.0055, slot: "accent", finish: "cloth", bones: only("body") },
			...[-1, 1].map((s) => ({ ...cloth("trim"), cell: 0.0075, shape: stole(s), bones: onGown, shade: (x, y) => (Math.abs(y - 0.93) < 0.006 || Math.abs(y - 0.948) < 0.004 ? 0.62 : 1) })),
			{ ...cloth("trim"), cell: 0.0075, shape: both(0.004, hoop([0, 1.474, -0.022], 0.083, 0.021, [0.36, 0, 0]), half([0, 0, 0.034], [0, 0, 1])), bones: only("body") },
			// Sleeves like bells.
			{ ...cloth("coat"), twin: true, bones: onArm, shape: dent(until(melt(0.04, sleeveOf(1.25, 0.8, elbowFolds), limb([0.214, 1.12, -0.012], [0.222, 0.9, -0.03], 0.055, 0.088)), [0, 0.905, 0], [0.05, -1, 0], 0.006), 0.012, (x, y, z) => (Math.sin(Math.atan2(x - 0.22, z + 0.02) * 9) * 0.5 + 0.5) * 0.01 * smooth(1.1, 0.95, y)) },
		];
	},
};

const legsOf = (loose1, bottom, folds) => {
	const hip = melt(0.05, egg([0, 0.935, -0.004], [0.142, 0.098, 0.103]), mirror(limb([0.082, 0.9, -0.004], [0.097, 0.5, 0.006], 0.082 * loose1, 0.06 * loose1)));
	const shin = mirror(limb([0.097, 0.5, 0.006], [0.1, 0.1, -0.006], 0.06 * loose1, 0.05 * loose1));
	return until(until(dent(melt(0.03, hip, shin), 0.014, folds), [0, 1.012, 0], [0, 1, 0], 0.005), [0, bottom, 0], [0, -1, 0.06], 0.006);
};
const kneeFolds = (x, y, z) => creases([0.097, 0.5, 0], [0, -1, 0.05], 0.085, 0.0065, 4, 3)(Math.abs(x), y, z) * (z > 0 ? 0.7 : 1.2) + creases([0.1, 0.14, 0], [0, -1, 0], 0.075, 0.013, 5, 8)(Math.abs(x), y, z) + creases([0.03, 0.86, 0.05], [0.6, -0.8, 0], 0.05, 0.008, 3, 1)(Math.abs(x), y, z);
const trousers = () => {
	const shape = legsOf(1, 0.062, kneeFolds);
	return [
		{ shape, cell: 0.0098, slot: "legs", finish: "denim", bones: onLeg, shade: (x, y, z) => { const worn = Math.exp(-(((y - 0.62) / 0.16) ** 2)) * smooth(0.02, 0.07, z) * 0.2; const seam = Math.exp(-((z / 0.006) ** 2)) * smooth(0.08, 0.12, Math.abs(x)) * 0.25; return 0.86 + worn + noise(x * 20, y * 12, z * 20) * 0.16 - seam; } },
		{ shape: until(until(shell(egg([0, 0.99, -0.004], [0.143, 0.1, 0.1055]), 0.0058), [0, 1.008, 0], [0, 1, 0]), [0, 0.972, 0], [0, -1, 0]), cell: 0.0066, slot: "belt", finish: "leather", bones: only("hips") },
		{ shape: carve(0.001, block([0, 0.99, 0.106], [0.044, 0.034, 0.01], 0.003), block([0, 0.99, 0.106], [0.028, 0.019, 0.02], 0.002)), cell: 0.0042, slot: "metal", finish: "metal", bones: only("hips") },
	];
};
const sneakers = () => {
	const foot = melt(0.03, egg([0.106, 0.046, 0.1], [0.04, 0.032, 0.05]), egg([0.103, 0.058, 0.035], [0.037, 0.042, 0.07]), egg([0.1, 0.068, -0.028], [0.036, 0.05, 0.036]), limb([0.1, 0.09, -0.012], [0.1, 0.112, -0.012], 0.036, 0.035));
	const upper = until(carve(0.006, foot, limb([0.1, 0.13, -0.012], [0.1, 0.1, -0.01], 0.029)), [0, 0.024, 0], [0, -1, 0], 0.004);
	const sole = dent(until(until(grow(foot, 0.0065), [0, 0.034, 0], [0, 1, -0.05], 0.004), [0, 0.003, 0], [0, -1, 0], 0.004), 0.003, (x, y, z) => (y < 0.016 ? Math.sin(z * 380) * 0.0018 : Math.exp(-(((y - 0.02) / 0.0025) ** 2)) * -0.0024));
	const lace = [0.052, 0.068, 0.084].map((z, i) => strand([[0.081, 0.081 - i * 0.0065, z], [0.105, 0.097 - i * 0.0095, z + 0.005], [0.129, 0.08 - i * 0.0065, z]], 0.0034));
	const on = (x, y) => mixed("footR", "kneeR", smooth(0.088, 0.13, y));
	return [
		{ shape: upper, cell: 0.0068, slot: "shoes", finish: "leather", bones: on, twin: true, shade: (x, y, z) => (z > 0.105 ? 0.9 : 1) * (0.94 + noise(x * 40, y * 40, z * 40) * 0.1) },
		{ shape: sole, cell: 0.0062, slot: "sole", finish: "rubber", bones: on, twin: true, shade: (x, y) => 0.72 + smooth(0.004, 0.02, y) * 0.28 },
		{ shape: join(...lace), cell: 0.0042, slot: "sole", finish: "cloth", bones: on, twin: true },
		{ shape: dent(limb([0.1, 0.1, -0.01], [0.1, 0.16, -0.008], 0.03, 0.031), 0.002, (x, y, z) => Math.sin(Math.atan2(x - 0.1, z) * 14) * 0.0014), cell: 0.0075, slot: "socks", finish: "cloth", bones: on, twin: true },
	];
};
const hands = () => {
	const palm = melt(0.018, block([0.2235, 0.836, 0.002], [0.03, 0.07, 0.074], 0.0135), limb([0.222, 0.89, -0.002], [0.223, 0.855, 0], 0.0235, 0.025), egg([0.218, 0.848, 0.026], [0.0165, 0.028, 0.02]));
	const fingers = [[0.0285, 0.049, 0.0098], [0.01, 0.056, 0.0102], [-0.0085, 0.052, 0.0098], [-0.0265, 0.041, 0.0086]].map(([z, l, r], i) => {
		const spread = z * 0.16;
		return melt(0.004, limb([0.2235, 0.806, z], [0.2195, 0.806 - l * 0.55, z + spread], r, r * 0.94), limb([0.2195, 0.806 - l * 0.55, z + spread], [0.2085, 0.806 - l * 1.08, z + spread * 1.6], r * 0.94, r * 0.86), limb([0.2085, 0.806 - l * 1.08, z + spread * 1.6], [0.1945 - i * 0.001, 0.806 - l * 1.42, z + spread * 1.8], r * 0.86, r * 0.72));
	});
	const thumb = melt(0.005, limb([0.215, 0.856, 0.03], [0.206, 0.826, 0.051], 0.0135, 0.0112), limb([0.206, 0.826, 0.051], [0.1975, 0.797, 0.057], 0.0112, 0.0088));
	const hand = { shape: melt(0.0085, palm, join(...fingers), thumb), cell: 0.0044, slot: "skin", finish: "skin", bones: (x, y) => mixed("handR", "elbowR", smooth(0.87, 0.9, y)), twin: true, shade: (x, y) => { const red = smooth(0.8, 0.74, y) * 0.5; return [1, 1 - red * 0.16, 1 - red * 0.12]; } };
	return [hand];
};

/* ───────── What people carry ───────── */
const glasses = () => {
	const lens = move(hoop([0, 0, 0], 0.0365, 0.0034, [Math.PI / 2, 0, 0], [1.08, 0.95]), [0.055, 1.712, 0.1545], [0, 0.16, 0]);
	return [{ shape: join(mirror(lens), strand([[-0.018, 1.719, 0.158], [0, 1.724, 0.162], [0.018, 1.719, 0.158]], 0.003), mirror(strand([[0.093, 1.719, 0.148], [0.128, 1.72, 0.09], [0.139, 1.722, 0.0], [0.142, 1.7, -0.036]], 0.0029))), cell: 0.0036, slot: "glasses", finish: "plastic", bones: only("head") }];
};
const stethoscope = () => [
	{ shape: strand([[0.055, 1.345, 0.152], [0.078, 1.43, 0.135], [0.092, 1.488, 0.03], [0.06, 1.5, -0.075], [-0.06, 1.5, -0.075], [-0.092, 1.488, 0.03], [-0.078, 1.43, 0.135], [-0.05, 1.33, 0.156], [-0.056, 1.255, 0.157]], 0.0052, { steps: 7 }), cell: 0.0052, slot: "black", finish: "rubber", bones: only("body") },
	{ shape: join(until(until(ball([-0.056, 1.235, 0.15], 0.021), [0, 0, 0.158], [0, 0, 1]), [0, 0, 0.146], [0, 0, -1]), limb([0.055, 1.345, 0.152], [0.062, 1.31, 0.155], 0.0038)), cell: 0.0045, slot: "metal", finish: "metal", bones: only("body") },
];
const headset = () => [
	{ shape: strand([[-0.148, 1.73, -0.012], [-0.142, 1.86, -0.012], [0, 1.958, -0.012], [0.142, 1.86, -0.012], [0.148, 1.73, -0.012]], [0.008, 0.0105, 0.012, 0.0105, 0.008]), cell: 0.0062, slot: "black", finish: "plastic", bones: only("head") },
	{ shape: mirror(egg([0.153, 1.706, -0.01], [0.022, 0.046, 0.04])), cell: 0.006, slot: "accent", finish: "leather", bones: only("head") },
	{ shape: join(strand([[-0.158, 1.69, 0.01], [-0.142, 1.64, 0.085], [-0.09, 1.612, 0.142]], 0.0032), egg([-0.082, 1.611, 0.147], [0.011, 0.0075, 0.0075])), cell: 0.0042, slot: "black", finish: "plastic", bones: only("head") },
];
const card = () => [
	{ shape: strand([[0.03, 1.27, 0.145], [0.07, 1.43, 0.128], [0.078, 1.49, 0.02], [0, 1.505, -0.075], [-0.078, 1.49, 0.02], [-0.07, 1.43, 0.128], [0.02, 1.27, 0.145]], 0.0032, { steps: 6 }), cell: 0.0045, slot: "accent", finish: "cloth", bones: only("body") },
	{ shape: block([0.026, 1.225, 0.15], [0.05, 0.072, 0.005], 0.0022, [-0.08, 0, 0.03]), cell: 0.0042, slot: "white", finish: "paper", bones: only("body") },
	{ shape: block([0.026, 1.236, 0.154], [0.026, 0.026, 0.003], 0.001, [-0.08, 0, 0.03]), cell: 0.0035, slot: "accent", finish: "paper", bones: only("body") },
];
/** The cap of a graduate, with its tassel. */
const cap2 = () => [
	{ shape: until(grow(bonnet(0.008), 0.004), [0, 1.815, 0], [0, -1, -0.16], 0.004), cell: 0.008, slot: "coat", finish: "cloth", bones: only("head") },
	{ shape: block([0, 1.924, -0.02], [0.35, 0.011, 0.35], 0.004, [0.07, 0.62, 0]), cell: 0.008, slot: "coat", finish: "cloth", bones: only("head") },
	{ shape: join(egg([0, 1.946, -0.02], [0.012, 0.006, 0.012]), strand([[0, 1.947, -0.02], [0.1, 1.944, 0.05], [0.158, 1.936, 0.085], [0.166, 1.86, 0.09], [0.164, 1.8, 0.09]], 0.0033), limb([0.164, 1.795, 0.09], [0.165, 1.73, 0.092], 0.009, 0.0125)), cell: 0.005, slot: "gold", finish: "cloth", bones: only("head") },
];

/** How many triangles everything may have, on both sides together. */
export const TRIANGLES = {
	"head-man": 3300, "head-man-2": 3300, "head-woman": 3300,
	"hair-short": 3000, "hair-neat": 2000, "hair-long": 3000, "hair-bun": 2200, "hair-scarf": 2100, "hair-cap": 2000, beard: 600,
	tee: 1700, vest: 300, jumper: 1900, hoodie: 2500, shirt: 2500, scrubs: 2000, coat: 2700, gown: 2800,
	legs: 1400, shoes: 1100, hands: 1100, glasses: 420, stethoscope: 420, headset: 420, card: 240,
};

export const people = {
	"head-man": () => head(face(), { thick: 1.12, full: 0.9, smile: 1, lashes: false }),
	"head-man-2": () => head(face({ jaw: 1.12, nose: 1.14, brow: 1.2, full: 0.003 }), { thick: 1.35, full: 1.05, smile: 0.7, lashes: false }),
	"head-woman": () => head(face({ jaw: 0.88, nose: 0.86, brow: 0.7, full: 0.002 }), { thick: 0.72, arch: 0.004, full: 1.22, smile: 1.15, lashes: true }),
	"hair-short": () => [hair(curls())],
	"hair-neat": () => [hair(swept(parted(), 0.008, { front: 1.822, neck: 1.62 }))],
	"hair-long": () => [hair(long())],
	"hair-bun": () => [hair(tied())],
	"hair-scarf": () => [{ ...cloth("hair"), cell: 0.0085, shape: scarf(), bones: (x, y) => mixed("body", "head", smooth(1.46, 1.6, y)) }],
	"hair-cap": () => [hair(both(0.006, swept([], 0.007, { front: 1.808, neck: 1.62 }), half([0, 1.83, 0], [0, 1, 0.12]))), ...cap2()],
	beard: () => [hair(beard(), { cell: 0.006 })],
	...wardrobe,
	legs: trousers,
	shoes: sneakers,
	hands,
	glasses, stethoscope, headset, card,
};
