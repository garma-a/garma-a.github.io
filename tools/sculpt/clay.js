/* Clay. Shapes are functions that say how far away their surface is, so they can melt into each
   other like wet clay: a neck grows out of a chest, and a sleeve gets folds.
   Every shape is { d(x, y, z), box: [x0, y0, z0, x1, y1, z1] }. The box may be too big, never too small. */

const { abs, cos, exp, floor, hypot, max, min, sin, sqrt } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const smooth = (a, b, v) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};
const around = (points, r) => {
	const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
	for (const p of points) for (let i = 0; i < 3; i++) {
		const reach = typeof r === "number" ? r : r[i];
		box[i] = min(box[i], p[i] - reach);
		box[i + 3] = max(box[i + 3], p[i] + reach);
	}
	return box;
};

/* ───────── Noise ───────── */
const dice = (x, y, z) => {
	const v = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
	return v - floor(v);
};
/** Soft noise from 0 to 1. */
export function noise(x, y, z) {
	const [i, j, k] = [floor(x), floor(y), floor(z)];
	let [u, v, w] = [x - i, y - j, z - k];
	u = u * u * (3 - 2 * u);
	v = v * v * (3 - 2 * v);
	w = w * w * (3 - 2 * w);
	const row = (b, c) => lerp(dice(i, j + b, k + c), dice(i + 1, j + b, k + c), u);
	return lerp(lerp(row(0, 0), row(1, 0), v), lerp(row(0, 1), row(1, 1), v), w);
}

/* ───────── Shapes ───────── */
export const ball = (at, r) => ({ box: around([at], r), d: (x, y, z) => hypot(x - at[0], y - at[1], z - at[2]) - r });

/** An egg. `turn` tilts it around x, y and z. */
export function egg(at, r, turn) {
	const back = turn && turned(turn);
	const least = min(...r);
	const d = (x, y, z) => {
		const k0 = hypot(x / r[0], y / r[1], z / r[2]);
		const k1 = hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
		return k1 < 1e-6 ? -least : (k0 * (k0 - 1)) / k1;
	};
	return {
		box: around([at], turn ? max(...r) : r),
		d: back ? (x, y, z) => d(...back(x - at[0], y - at[1], z - at[2])) : (x, y, z) => d(x - at[0], y - at[1], z - at[2]),
	};
}

/** Two balls and the skin around both: a limb that gets thinner. */
export function limb(a, b, ra, rb = ra) {
	const [bx, by, bz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
	const l2 = bx * bx + by * by + bz * bz || 1e-9;
	const rr = ra - rb;
	const a2 = l2 - rr * rr;
	const il2 = 1 / l2;
	return {
		box: around([a, b], max(ra, rb)),
		d(x, y, z) {
			const [px, py, pz] = [x - a[0], y - a[1], z - a[2]];
			const yy = px * bx + py * by + pz * bz;
			const zz = yy - l2;
			const [qx, qy, qz] = [px * l2 - bx * yy, py * l2 - by * yy, pz * l2 - bz * yy];
			const x2 = qx * qx + qy * qy + qz * qz;
			const y2 = yy * yy * l2;
			const z2 = zz * zz * l2;
			const k = Math.sign(rr) * rr * rr * x2;
			if (Math.sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - rb;
			if (Math.sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - ra;
			return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
		},
	};
}

/** A box with round edges, turned around its middle. */
export function block(at, size, r = 0.01, turn) {
	const back = turn && turned(turn);
	const h = size.map((s) => s / 2 - r);
	const d = (x, y, z) => {
		const [qx, qy, qz] = [abs(x) - h[0], abs(y) - h[1], abs(z) - h[2]];
		return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
	};
	return {
		box: around([at], turn ? hypot(...size) / 2 : size.map((s) => s / 2)),
		d: back ? (x, y, z) => d(...back(x - at[0], y - at[1], z - at[2])) : (x, y, z) => d(x - at[0], y - at[1], z - at[2]),
	};
}

/** A ring, flat on the ground until it is turned. */
export function hoop(at, r, thick, turn = [0, 0, 0], squash = [1, 1]) {
	const back = turned(turn);
	return {
		box: around([at], r * max(...squash) + thick),
		d(x, y, z) {
			const [px, py, pz] = back(x - at[0], y - at[1], z - at[2]);
			return hypot((hypot(px / squash[0], pz / squash[1]) - r) * min(...squash), py) - thick;
		},
	};
}

/** A soft line through many points that changes its thickness: a lock of hair, a cable, a handle. */
export function strand(points, thick, { steps = 6, k = 0.004 } = {}) {
	const path = curve(points, points.length > 2 ? steps * (points.length - 1) : 1);
	const at = (i) => {
		if (typeof thick === "number") return thick;
		const t = (i / (path.length - 1)) * (thick.length - 1);
		const j = min(thick.length - 2, floor(t));
		return lerp(thick[j], thick[j + 1], t - j);
	};
	return melt(k, ...path.slice(1).map((p, i) => limb(path[i], p, at(i), at(i + 1))));
}
/** Points on a soft line through `points`. */
export function curve(points, count) {
	const last = points.length - 1;
	return Array.from({ length: count + 1 }, (_, n) => {
		const t = (n / count) * last;
		const i = min(last - 1, floor(t));
		const f = t - i;
		const [a, b, c, e] = [points[max(0, i - 1)], points[i], points[i + 1], points[min(last, i + 2)]];
		return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * f * f * f));
	});
}

/* ───────── Putting them together ───────── */
const joined = (list) => [0, 1, 2, 3, 4, 5].map((i) => (i < 3 ? min : max)(...list.map(({ box }) => box[i])));
const outside = ([x0, y0, z0, x1, y1, z1], x, y, z) => hypot(max(x0 - x, 0, x - x1), max(y0 - y, 0, y - y1), max(z0 - z, 0, z - z1));

/** Melts shapes into one. The larger `k`, the softer the seam. */
export function melt(k, ...shapes) {
	const list = shapes.flat().filter(Boolean);
	return {
		box: joined(list).map((v, i) => v + (i < 3 ? -k * 0.3 : k * 0.3)),
		d(x, y, z) {
			let best = 1e9;
			for (const { box, d } of list) {
				if (outside(box, x, y, z) > best + k) continue;
				const other = d(x, y, z);
				const h = max(k - abs(best - other), 0) / (k || 1);
				best = min(best, other) - h * h * k * 0.25;
			}
			return best;
		},
	};
}
export const join = (...shapes) => melt(0, ...shapes);
/** Takes shapes away from the first one. */
export const carve = (k, from, ...tools) => ({
	box: from.box,
	d(x, y, z) {
		let best = from.d(x, y, z);
		for (const { d } of tools.flat()) {
			const other = -d(x, y, z);
			const h = max(k - abs(best - other), 0) / (k || 1);
			best = max(best, other) + h * h * k * 0.25;
		}
		return best;
	},
});
/** Keeps only what is inside of both. */
export const both = (k, a, b) => ({
	box: a.box.map((v, i) => (i < 3 ? max(v, b.box[i]) : min(v, b.box[i]))),
	d(x, y, z) {
		const [p, q] = [a.d(x, y, z), b.d(x, y, z)];
		const h = max(k - abs(p - q), 0) / (k || 1);
		return max(p, q) + h * h * k * 0.25;
	},
});
/** Everything on one side: `side` points to what goes away. */
export const half = (at, side) => {
	const long = hypot(...side);
	const n = side.map((v) => v / long);
	return { box: [-9, -9, -9, 9, 9, 9], d: (x, y, z) => (x - at[0]) * n[0] + (y - at[1]) * n[1] + (z - at[2]) * n[2] };
};
/** Cuts something off. */
export const until = (shape, at, side, k = 0.004) => both(k, shape, half(at, side));
/** Bigger by `by` on every side. */
export const grow = (shape, by) => ({ box: shape.box.map((v, i) => v + (i < 3 ? -by : by)), d: (x, y, z) => shape.d(x, y, z) - by });
/** Only a skin of it, `thick` strong. */
export const shell = (shape, thick) => ({ box: shape.box.map((v, i) => v + (i < 3 ? -thick : thick)), d: (x, y, z) => abs(shape.d(x, y, z)) - thick });
/** Pushes the surface in and out: folds, ribs, wrinkles. `most` is how far it may go. */
export const dent = (shape, most, how) => ({
	box: shape.box.map((v, i) => v + (i < 3 ? -most : most)),
	d(x, y, z) {
		const d = shape.d(x, y, z);
		return d > most * 4 ? d - most : d - how(x, y, z);
	},
});
/** The same once more on the other side. */
export const mirror = (shape) => {
	const [x0, y0, z0, x1, y1, z1] = shape.box;
	const far = max(abs(x0), abs(x1));
	return { box: [-far, y0, z0, far, y1, z1], d: (x, y, z) => min(shape.d(x, y, z), shape.d(-x, y, z)) };
};
export function turned([a, b, c]) {
	const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)];
	const m = [cb * cc, -cb * sc, sb, ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb, sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb];
	return (x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
}
/** Moves and turns a finished shape. */
export function move(shape, at = [0, 0, 0], turn = [0, 0, 0], size = 1) {
	const back = turned(turn);
	const [x0, y0, z0, x1, y1, z1] = shape.box;
	const far = hypot(max(abs(x0), abs(x1)), max(abs(y0), abs(y1)), max(abs(z0), abs(z1))) * size;
	const still = !turn.some(Boolean);
	return {
		box: still ? shape.box.map((v, i) => v * size + at[i % 3]) : around([at], far),
		d(x, y, z) {
			const p = back((x - at[0]) / size, (y - at[1]) / size, (z - at[2]) / size);
			return shape.d(p[0], p[1], p[2]) * size;
		},
	};
}

/* ───────── Folds of cloth ───────── */
/** Wrinkles that run across a limb where it bends. `at` is the joint, `way` the direction of the limb. */
export const creases = (at, way, reach, deep, count = 5, seed = 0) => (x, y, z) => {
	const [px, py, pz] = [x - at[0], y - at[1], z - at[2]];
	const along = px * way[0] + py * way[1] + pz * way[2];
	const near = exp(-((along / reach) ** 2));
	if (near < 0.02) return 0;
	const bent = along + noise(x * 9 + seed, y * 9, z * 9) * reach * 0.9 + px * 0.35;
	return (0.5 + 0.5 * sin((bent / reach) * count * 1.7 + seed)) ** 2 * deep * near * (0.4 + noise(x * 14, y * 14 + seed, z * 14));
};
/** Long soft folds that hang down. */
export const drape = (deep, wide = 11, seed = 0) => (x, y, z) => (noise(Math.atan2(x, z) * wide * 0.32 + seed, y * 1.6, seed) - 0.5) * deep * 2;
