import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three";
import { ball, mold, scanned } from "../mold.js";

/* Trees with real leaves. Every leaf is its own small folded plate, but it is lit as if it belonged
   to one soft crown, because a leaf with a light of its own makes a tree look like confetti. */

const GREENS = ["#1d4433", "#2f6a43", "#4d8c4c", "#86b058", "#b9c66a"].map((hex) => new Color(hex));
const DRY = ["#5c4630", "#8a6a42", "#a98852"].map((hex) => new Color(hex));
const BARK = "#6a4e3c";
const PALM_BARK = "#7c6149";

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};
const mixed = new Color();
/** A colour from a row of them, `t` from 0 to 1. */
const toneOf = (row, t) => {
	const at = Math.max(0, Math.min(0.9999, t)) * (row.length - 1);
	return mixed.copy(row[Math.floor(at)]).lerp(row[Math.floor(at) + 1], at % 1);
};

/** Collects corners and triangles, and hands over a geometry that brings its own colours. */
function heap() {
	const [spots, ways, tints, order] = [[], [], [], []];
	return {
		corner(p, n, c) {
			spots.push(p.x, p.y, p.z);
			ways.push(n.x, n.y, n.z);
			tints.push(c.r, c.g, c.b);
			return spots.length / 3 - 1;
		},
		/** Seen from both sides, with the same light on both. */
		sheet(a, b, c) {
			order.push(a, b, c, a, c, b);
		},
		side(a, b, c) {
			order.push(a, b, c);
		},
		pour() {
			const geometry = new BufferGeometry();
			for (const [name, list] of [["position", spots], ["normal", ways], ["color", tints]]) geometry.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
			geometry.setIndex(order);
			return geometry;
		},
	};
}

const UP = new Vector3(0, 1, 0);
const [base, left, right, tip, normal, across, face] = Array.from({ length: 7 }, () => new Vector3());

/** One leaf from `at` toward `way`. `out` is where the crown faces at this spot. `round` ones have broad shoulders. */
function leaf(pile, at, way, out, long, wide, tone, round = false) {
	across.crossVectors(way, out);
	if (across.lengthSq() < 0.001) across.set(1, 0, 0);
	across.normalize();
	face.crossVectors(across, way).normalize();
	base.copy(at);
	tip.copy(at).addScaledVector(way, long);
	// The two halves fold up along the middle.
	left.copy(at).addScaledVector(way, long * 0.42).addScaledVector(across, -wide).addScaledVector(face, wide * 0.35);
	right.copy(at).addScaledVector(way, long * 0.42).addScaledVector(across, wide).addScaledVector(face, wide * 0.35);
	normal.copy(out).multiplyScalar(0.8).addScaledVector(face, 0.3).addScaledVector(UP, 0.12).normalize();
	const c = toneOf(...tone).clone();
	const a = pile.corner(base, normal, mixed.copy(c).multiplyScalar(0.72));
	const l = pile.corner(left, normal.clone().addScaledVector(across, 0.3).normalize(), c);
	const r = pile.corner(right, normal.clone().addScaledVector(across, -0.3).normalize(), c);
	const t = pile.corner(tip, normal, mixed.copy(c).multiplyScalar(1.12));
	if (round) {
		left.addScaledVector(way, long * 0.32).addScaledVector(across, wide * 0.3);
		right.addScaledVector(way, long * 0.32).addScaledVector(across, -wide * 0.3);
		const l2 = pile.corner(left, normal, mixed.copy(c).multiplyScalar(1.08));
		const r2 = pile.corner(right, normal, mixed.copy(c).multiplyScalar(1.08));
		pile.sheet(a, r, r2);
		pile.sheet(a, r2, t);
		pile.sheet(a, t, l2);
		pile.sheet(a, l2, l);
		return;
	}
	pile.sheet(a, r, t);
	pile.sheet(a, t, l);
}

/** A dark ball inside a clump, so that nobody looks through the crown. */
function core(pile, [cx, cy, cz, r], flat) {
	const [around, rows] = [9, 6];
	const dark = GREENS[0].clone().multiplyScalar(0.8);
	const ids = [];
	const n = new Vector3();
	for (let j = 0; j <= rows; j++) {
		for (let i = 0; i < around; i++) {
			const [a, b] = [(i / around) * Math.PI * 2, (j / rows) * Math.PI];
			n.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
			const long = r * (0.86 + dice(i * 3 + j * 7 + cx * 9) * 0.16);
			ids.push(pile.corner(new Vector3(cx + n.x * long, cy + n.y * long * flat, cz + n.z * long), n, dark));
		}
	}
	for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) {
		const [a, b, c, d] = [j * around + i, j * around + ((i + 1) % around), (j + 1) * around + i, (j + 1) * around + ((i + 1) % around)].map((k) => ids[k]);
		pile.side(a, b, c);
		pile.side(b, d, c);
	}
}

/**
 * A crown made of clumps `[x, y, z, radius]`, with leaves all over their outside.
 * @param {{ leaves: number, long: number, wide: number, flat?: number, seed?: number, rise?: number }} how
 */
function crown(clumps, { leaves, long, wide, flat = 0.82, seed = 1, rise = 0.25, round = false }) {
	const pile = heap();
	const skin = clumps.reduce((sum, [, , , r]) => sum + r * r, 0);
	const [low, high] = [Math.min(...clumps.map(([, y, , r]) => y - r * flat)), Math.max(...clumps.map(([, y, , r]) => y + r * flat))];
	const [out, at, way] = [new Vector3(), new Vector3(), new Vector3()];
	clumps.forEach((clump, k) => {
		const [cx, cy, cz, r] = clump;
		core(pile, [cx, cy, cz, r * 0.8], flat);
		const count = Math.round((leaves * r * r) / skin);
		const buried = (reach) => clumps.some(([x, y, z, rr], other) => other !== k && Math.hypot(at.x - x, (at.y - y) / flat, at.z - z) < rr * reach);
		// Dark leaves lie on the core like shingles, so there is depth between the bright ones.
		for (let i = 0; i < count * 0.8; i++) {
			const y = 1 - ((i + 0.5) / (count * 0.8)) * 1.96;
			const a = i * 2.39996 + k * 2;
			const flatR = Math.sqrt(Math.max(0, 1 - y * y));
			out.set(Math.cos(a) * flatR, y, Math.sin(a) * flatR);
			at.set(cx + out.x * r * 0.8, cy + out.y * r * 0.8 * flat, cz + out.z * r * 0.8);
			if (buried(0.78)) continue;
			const luck = dice(i * 2.9 + k * 5 + seed);
			way.set((luck - 0.5) * 1.6, -1, (dice(i * 1.1 + k) - 0.5) * 1.6).addScaledVector(out, -way.dot(out) + 0.22).normalize();
			leaf(pile, at, way, out, long * (1.15 + luck * 0.4), wide * 1.35, [GREENS, 0.1 + ((at.y - low) / (high - low)) * 0.22 + luck * 0.14]);
		}
		for (let i = 0; i < count; i++) {
			// Evenly over the ball, then shaken a little.
			const y = 1 - ((i + 0.5) / count) * 1.86;
			const a = i * 2.39996 + k + dice(i + seed) * 0.5;
			const flatR = Math.sqrt(Math.max(0, 1 - y * y));
			out.set(Math.cos(a) * flatR, y, Math.sin(a) * flatR);
			const luck = dice(i * 1.7 + k * 13 + seed);
			const reach = r * (0.8 + luck * 0.26);
			at.set(cx + out.x * reach, cy + out.y * reach * flat, cz + out.z * reach);
			// What lies inside another clump is never seen.
			if (buried(0.8)) continue;
			const spin = dice(i * 3.3 + k) * Math.PI * 2;
			way.set(Math.cos(spin), Math.sin(spin * 1.7) * 0.5 + rise, Math.sin(spin)).addScaledVector(out, 0.75).normalize();
			const light = 0.16 + ((at.y - low) / (high - low)) * 0.36 + (out.y * 0.5 + 0.5) * 0.18 + (luck - 0.5) * 0.26;
			leaf(pile, at, way, out, long * (0.75 + dice(i * 5.1) * 0.5), wide * (0.8 + luck * 0.4), [GREENS, light], round);
		}
	});
	return pile.pour();
}

/**
 * A trunk or a branch along a bent line. `radius(t, angle)` may give it roots, ribs or rings.
 * @param {number[][]} points
 * @param {number | number[]} cuts How many times it is divided, or exactly where.
 * @param {(t: number) => number} [light] How bright the bark is there.
 */
function bough(points, radius, sides, cuts, light) {
	const at = Array.isArray(cuts) ? cuts : Array.from({ length: cuts + 1 }, (_, j) => j / cuts);
	const rows = at.length - 1;
	const line = points.map((p) => new Vector3(...p));
	const pointAt = (t) => {
		const x = Math.max(0, Math.min(1, t)) * (line.length - 1);
		const i = Math.min(line.length - 2, Math.floor(x));
		const f = x - i;
		const [p0, p1, p2, p3] = [line[Math.max(0, i - 1)], line[i], line[i + 1], line[Math.min(line.length - 1, i + 2)]];
		const of = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * f * f * f);
		return new Vector3(of("x"), of("y"), of("z"));
	};
	const spots = [];
	const tints = [];
	const order = [];
	for (let j = 0; j <= rows; j++) {
		const t = at[j];
		const middle = pointAt(t);
		const along = pointAt(t + 0.02).sub(pointAt(t - 0.02)).normalize();
		const u = new Vector3(0, 0, 1).cross(along).normalize();
		const v = new Vector3().crossVectors(along, u);
		for (let i = 0; i < sides; i++) {
			const a = (i / sides) * Math.PI * 2;
			const r = radius(t, a);
			const p = middle.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r);
			spots.push(p.x, p.y, p.z);
			if (light) tints.push(light(t), light(t), light(t));
			if (j < rows) {
				const [b, c, d] = [j * sides + ((i + 1) % sides), (j + 1) * sides + i, (j + 1) * sides + ((i + 1) % sides)];
				order.push(j * sides + i, b, c, b, d, c);
			}
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3));
	if (light) geometry.setAttribute("color", new BufferAttribute(new Float32Array(tints), 3));
	geometry.setIndex(order);
	geometry.computeVertexNormals();
	return geometry;
}

const flat = [0, 0, 0];
const branch = (points, from, to, sides = 6, rows = 5) => [bough(points, (t) => from + (to - from) * t, sides, rows), BARK, flat, flat, 1, 0, "bark"];
/** A trunk whose foot spreads into roots. */
const rooted = (points, foot, top, rich) => [
	bough(points, (t, a) => {
		const root = Math.max(0, 1 - t * 4.5) ** 2;
		return foot + (top - foot) * Math.sqrt(t) + foot * root * (0.35 + 0.55 * Math.max(0, Math.sin(a * 5 + 0.6))) + Math.sin(a * 3 + t * 5) * foot * 0.05;
	}, rich ? 15 : 10, rich ? 12 : 7),
	BARK, flat, flat, 1, 0, "bark",
];

function ficus(rich) {
	const clumps = [
		[0.02, 1.98, 0, 0.62], [0.56, 1.72, 0.16, 0.46], [-0.54, 1.76, -0.1, 0.48], [0.1, 1.72, 0.52, 0.42], [-0.06, 1.74, -0.52, 0.42],
		...(rich ? [[0.3, 2.3, 0.12, 0.38], [-0.32, 2.26, 0.18, 0.36], [0.44, 2.0, -0.38, 0.34], [-0.48, 1.62, 0.36, 0.32], [0.82, 1.56, -0.12, 0.26], [-0.84, 1.62, 0.12, 0.26]] : []),
	];
	return [
		rooted([[0.02, -0.03, 0], [-0.02, 0.4, 0.02], [0.03, 0.85, 0], [0, 1.3, 0]], 0.15, 0.115, rich),
		branch([[0, 1.02, 0], [0.2, 1.36, 0.06], [0.5, 1.62, 0.14]], 0.085, 0.04),
		branch([[0.01, 0.96, 0], [-0.22, 1.32, -0.04], [-0.5, 1.62, -0.08]], 0.085, 0.04),
		branch([[0, 1.1, 0.02], [0.05, 1.4, 0.24], [0.08, 1.66, 0.46]], 0.07, 0.035),
		branch([[0, 1.08, 0], [-0.03, 1.4, -0.22], [-0.05, 1.68, -0.46]], 0.07, 0.035),
		[crown(clumps, rich ? { leaves: 900, long: 0.19, wide: 0.056, seed: 3, round: true } : { leaves: 420, long: 0.29, wide: 0.09, seed: 3 }), "#ffffff", flat, flat, 1, 0, "foliage"],
	];
}

/** One frond: a rib that rises, bends and hangs, with narrow leaflets down both sides. */
function frond(pile, { from, angle, rise, long, droop, pairs, wide, row, light }) {
	const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
	const pointAt = (t) => new Vector3(from.x + cos * long * t * (1 - t * 0.16 * droop), from.y + long * (rise * t - droop * t * t * (1.12 - t * 0.38)), from.z + sin * long * t * (1 - t * 0.16 * droop));
	const side = new Vector3(-sin, 0, cos);
	const [rib, along, over, out, way] = Array.from({ length: 5 }, () => new Vector3());
	const wood = toneOf(row, light - 0.05).clone();
	let last = null;
	for (let i = 0; i <= pairs; i++) {
		const t = i / pairs;
		rib.copy(pointAt(t));
		along.copy(pointAt(t + 0.02)).sub(pointAt(t - 0.02)).normalize();
		over.crossVectors(side, along).normalize();
		if (over.y < 0) over.negate();
		if (i % 3 === 0 || i === pairs) {
			const r = 0.016 * (1 - t * 0.8);
			const now = [side, over, side.clone().negate()].map((n) => pile.corner(rib.clone().addScaledVector(n, r), n, wood));
			if (last) for (const [a, b] of [[0, 1], [1, 2]]) {
				pile.sheet(last[a], now[a], now[b]);
				pile.sheet(last[a], now[b], last[b]);
			}
			last = now;
		}
		if (t < 0.1) continue;
		const size = long * 0.34 * Math.sin(Math.min(1, t * 0.98 + 0.1) * Math.PI) ** 0.6 + 0.05;
		for (const s of [-1, 1]) {
			const luck = dice(i * 2.3 + s + angle * 7);
			// Out and forward, a little up from the rib, and the tip gives in to its weight.
			way.copy(side).multiplyScalar(s * (0.95 - t * 0.35)).addScaledVector(along, 0.5 + t * 0.7).addScaledVector(over, 0.32 - droop * 0.2).normalize();
			out.copy(over).addScaledVector(side, s * 0.35).normalize();
			const c = toneOf(row, light + (luck - 0.5) * 0.22 + t * 0.12).clone();
			const w = wide * (0.8 + luck * 0.4);
			const long1 = size * (0.88 + luck * 0.2);
			const mid = rib.clone().addScaledVector(way, long1 * 0.45).addScaledVector(along, w);
			const mid2 = rib.clone().addScaledVector(way, long1 * 0.45).addScaledVector(along, -w);
			const end = rib.clone().addScaledVector(way, long1);
			end.y -= long1 * (0.16 + luck * 0.14);
			const a = pile.corner(rib, out, mixed.copy(c).multiplyScalar(0.7));
			const b = pile.corner(mid, out, c);
			const d = pile.corner(mid2, out, c);
			const e = pile.corner(end, out, mixed.copy(c).multiplyScalar(1.15));
			pile.sheet(a, b, d);
			pile.sheet(b, e, d);
		}
	}
}

function palm(rich) {
	const top = 2.36;
	const rings = rich ? 24 : 13;
	const stem = [[0, -0.03, 0], [0.05, 0.7, 0.01], [0.05, 1.5, -0.01], [0, top, 0]];
	const cuts = Array.from({ length: rings }, (_, i) => [(i + 0.02) / rings, (i + 0.8) / rings]).flat();
	const stepOf = (t) => Math.min(1, ((t * rings) % 1) / 0.8);
	const leaves = heap();
	const from = new Vector3(0, top - 0.02, 0);
	const [fronds, pairs] = rich ? [17, 26] : [11, 15];
	const wide = rich ? 0.018 : 0.03;
	for (let i = 0; i < fronds; i++) {
		const t = i / (fronds - 1);
		// The young ones stand up in the middle, the old ones hang around the outside.
		frond(leaves, { from, angle: i * 2.39996, rise: 1.02 - t * 0.72, droop: 0.72 + t * 0.32, long: 1.12 + dice(i * 3.7) * 0.22 + t * 0.12, pairs, wide, row: GREENS, light: 0.72 - t * 0.34 });
	}
	for (let i = 0; i < (rich ? 7 : 4); i++) {
		frond(leaves, { from: new Vector3(0, top - 0.1, 0), angle: i * 0.9 + 0.3, rise: -0.35, droop: 0.95, long: 0.5 + dice(i) * 0.1, pairs: rich ? 10 : 6, wide, row: DRY, light: 0.3 + dice(i * 2) * 0.4 });
	}
	const parts = [
		// Every ring is what an old frond has left behind: narrow below, wide above.
		[bough(stem, (t, a) => {
			const step = stepOf(t);
			return 0.112 - t * 0.026 + Math.max(0, 1 - t * 9) ** 2 * 0.075 + step * 0.024 + Math.max(0, t - 0.9) * 0.4 + Math.sin(a * 6 + Math.floor(t * rings) * 2.1) * 0.005;
		}, rich ? 14 : 9, cuts, (t) => 0.5 + stepOf(t) * 0.7), PALM_BARK, flat, flat, 1, 0, "bark"],
		[leaves.pour(), "#ffffff", flat, flat, 1, 0, "foliage"],
	];
	if (rich) {
		// All dates are one piece, so that the shade under them is worked out only once.
		const dates = heap();
		const [seed, spot, way] = [ball(0.021, 6, 5), new Vector3(), new Vector3()];
		const inks = ["#c9772c", "#a8521f", "#a8521f"].map((hex) => new Color(hex));
		for (const [x, z] of [[0.2, 0.1], [-0.17, 0.14], [0.02, -0.21]]) {
			parts.push([bough([[x * 0.3, top - 0.05, z * 0.3], [x, top - 0.08, z], [x * 1.12, top - 0.26, z * 1.12]], () => 0.008, 4, 4), "#c98a3a", flat, flat, 1, 0, "plastic"]);
			for (let k = 0; k < 11; k++) {
				const a = k * 2.4;
				const wideAt = 0.05 * Math.sin(((k + 1) / 12) * Math.PI);
				const ids = Array.from({ length: seed.attributes.position.count }, (_, i) => {
					spot.fromBufferAttribute(seed.attributes.position, i);
					spot.set(spot.x + x * 1.12 + Math.cos(a) * wideAt, spot.y * 1.3 + top - 0.23 - k * 0.018, spot.z + z * 1.12 + Math.sin(a) * wideAt);
					return dates.corner(spot, way.fromBufferAttribute(seed.attributes.normal, i), inks[k % 3]);
				});
				for (let i = 0; i < seed.index.count; i += 3) dates.side(...[0, 1, 2].map((n) => ids[seed.index.getX(i + n)]));
			}
		}
		parts.push([dates.pour(), "#ffffff", flat, flat, 1, 0, "plastic"]);
	}
	return parts;
}

function cypress(rich) {
	const pile = heap();
	const [low, high] = [0.34, 2.62];
	const wideAt = (t) => 0.37 * Math.sin(Math.min(1, t * 2.6 + 0.22) * Math.PI * 0.5) * (1 - t) ** 0.62 + 0.012;
	const lean = (t) => Math.sin(t * 5) * 0.018;
	const [around, rows] = [9, 9];
	const ids = [];
	const n = new Vector3();
	for (let j = 0; j <= rows; j++) for (let i = 0; i < around; i++) {
		const [t, a] = [j / rows, (i / around) * Math.PI * 2];
		n.set(Math.cos(a), 0.2, Math.sin(a)).normalize();
		const r = j === 0 ? 0.02 : wideAt(t) * 0.86;
		ids.push(pile.corner(new Vector3(lean(t) + n.x * r, low + (high - low) * t, n.z * r), n, GREENS[0]));
	}
	for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) {
		const [a, b, c, d] = [j * around + i, j * around + ((i + 1) % around), (j + 1) * around + i, (j + 1) * around + ((i + 1) % around)].map((k) => ids[k]);
		pile.side(a, c, b);
		pile.side(b, c, d);
	}
	const count = rich ? 900 : 380;
	const [out, at, way] = [new Vector3(), new Vector3(), new Vector3()];
	for (let i = 0; i < count; i++) {
		const t = 1 - Math.sqrt(1 - ((i + 0.5) / count) * 0.985);
		const a = i * 2.39996;
		const luck = dice(i * 1.9);
		// Tufts, not a smooth cone.
		const tuft = 0.9 + 0.16 * Math.sin(a * 4 + t * 26) + luck * 0.08;
		out.set(Math.cos(a), 0.22, Math.sin(a)).normalize();
		at.set(lean(t) + Math.cos(a) * wideAt(t) * tuft, low + (high - low) * t - 0.05, Math.sin(a) * wideAt(t) * tuft);
		way.set(out.x * 0.42 + (luck - 0.5) * 0.4, 1, out.z * 0.42 + (dice(i * 4.3) - 0.5) * 0.4).normalize();
		leaf(pile, at, way, out, (rich ? 0.17 : 0.25) * (0.8 + luck * 0.4), rich ? 0.026 : 0.046, [GREENS, 0.12 + t * 0.32 + (tuft - 0.9) * 1.3 + (luck - 0.5) * 0.16]);
	}
	return [rooted([[0, -0.03, 0], [0, 0.25, 0], [0, 0.5, 0]], 0.075, 0.06, rich), [pile.pour(), "#ffffff", flat, flat, 1, 0, "foliage"]];
}

/** A handful of leaves for a flower pot. */
export const sprig = (r, seed) => crown([[0, 0, 0, r]], { leaves: 26, long: r * 0.8, wide: r * 0.26, seed, rise: 0.5 });

function bush(rich) {
	const clumps = [[0, 0.2, 0, 0.24], [0.2, 0.16, 0.08, 0.19], [-0.19, 0.17, -0.05, 0.2], [0.03, 0.15, 0.17, 0.17], [-0.05, 0.14, -0.18, 0.16]];
	return [[crown(clumps, rich ? { leaves: 380, long: 0.1, wide: 0.03, seed: 8 } : { leaves: 170, long: 0.14, wide: 0.044, seed: 8 }), "#ffffff", flat, flat, 1, 0, "foliage"]];
}

/** @param {boolean} rich More and smaller leaves. */
export const trees = (rich) => ({
	ficus: scanned("tree", mold(() => ficus(rich)), 0.52),
	palm: mold(() => palm(rich)),
	cypress: mold(() => cypress(rich)),
	bush: mold(() => bush(rich)),
});
