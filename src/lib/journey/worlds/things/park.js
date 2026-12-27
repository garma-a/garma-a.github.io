import { Euler, Quaternion, Shape, Vector2, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, crossShape, cut, dome, lathe, mold, pill, plateShape, post, ring } from "../mold.js";

/* Park props for Pupzy. Cast once, then planted or strewn. */

export const WALL = "#e8d3b0";
export const WALL2 = "#d98f6a";
export const ROOF = "#a85a42";
export const WOOD = "#8a5f42";
export const ACCENT = "#6fe0c0";
export const BARK = "#6a4e3c";
export const LEAF = ["#2c5f42", "#3f7f4c", "#5a9a56", "#86b868"];
export const CREAM = "#f1ece2";
export const INK = "#161a24";
export const TEAL = "#1f7a6c";
export const CORAL = "#c45a42";
export const IRON = "#3a4548";
export const SAND = "#c4a882";
export const LAWN = "#3f7a52";
export const GRAVEL = "#b7a48a";

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const leafCache = new Map();
/** A pointed leaf, thin enough to catch the wind. Cheap outline so a canopy can hold many. */
export function leaf(len = 0.22, wide = 0.09) {
	const key = `${len.toFixed(3)},${wide.toFixed(3)}`;
	if (!leafCache.has(key)) {
		const s = new Shape();
		s.moveTo(0, 0);
		s.lineTo(wide, len * 0.32);
		s.lineTo(wide * 0.55, len * 0.72);
		s.lineTo(0, len);
		s.lineTo(-wide * 0.62, len * 0.7);
		s.lineTo(-wide * 0.95, len * 0.3);
		s.closePath();
		leafCache.set(key, cut(s, 0.007, 0, 1));
	}
	return leafCache.get(key);
}

const frondCache = new Map();
/** One palm frond: a midrib with leaflets cut as a single outline. */
function frondShape(len = 1.35) {
	const key = len.toFixed(3);
	if (frondCache.has(key)) return frondCache.get(key);
	const s = new Shape();
	s.moveTo(0, 0);
	const n = 13;
	for (let i = 1; i <= n; i++) {
		const t = i / n;
		const y = t * len;
		const w = 0.16 * Math.sin(t * Math.PI) * (1.12 - t * 0.45);
		s.lineTo(w, y - 0.03);
		s.lineTo(0.01, y);
	}
	s.lineTo(0, len + 0.04);
	for (let i = n; i >= 1; i--) {
		const t = i / n;
		const y = t * len;
		const w = 0.15 * Math.sin(t * Math.PI) * (1.08 - t * 0.4);
		s.lineTo(-0.01, y);
		s.lineTo(-w, y - 0.028);
	}
	s.closePath();
	const geo = cut(s, 0.01, 0, 2);
	frondCache.set(key, geo);
	return geo;
}

const up = new Vector3(0, 1, 0);
const aimQ = new Quaternion();
const aimE = new Euler();
const aimV = new Vector3();
/** Turns a Y-grown leaf so its tip follows a direction. */
function aimY(dx, dy, dz) {
	aimV.set(dx, dy, dz);
	if (aimV.lengthSq() < 1e-8) return [0, 0, 0];
	aimV.normalize();
	aimQ.setFromUnitVectors(up, aimV);
	aimE.setFromQuaternion(aimQ, "XYZ");
	return [aimE.x, aimE.y, aimE.z];
}

const tuftLeaf = () => leaf(0.32, 0.05);

/** A cloud of overlapping leaves. The core stays inside so the outline is foliage, not a ball. */
function cloud(parts, cx, cy, cz, r, seed, rich, toneShift = 0) {
	const n = rich ? 28 : 14;
	parts.push([ball(r * 0.28, 6, 5), LEAF[0], [cx, cy - r * 0.08, cz], [0, 0, 0], [1.15, 0.72, 1.05], 0, "leaf"]);
	for (let i = 0; i < n; i++) {
		const a = dice(seed + i * 1.7) * Math.PI * 2;
		const b = (dice(seed + i * 2.9) - 0.35) * 1.45;
		const d = r * (0.08 + dice(seed + i * 4.1) * 0.78);
		const x = cx + Math.cos(a) * d;
		const y = cy + Math.sin(b) * r * 0.82;
		const z = cz + Math.sin(a) * d * 0.95;
		const lit = x < cx - r * 0.05 && y > cy ? 3 : y > cy + r * 0.1 ? 2 : y < cy - r * 0.14 ? 0 : 1;
		const tone = LEAF[Math.max(0, Math.min(3, lit + toneShift))];
		const len = r * (0.38 + dice(seed + i) * 0.22);
		const ox = x - cx + (dice(seed + i * 8) - 0.5) * 0.08;
		const oy = y - cy + 0.12 + dice(seed + i * 9) * 0.2;
		const oz = z - cz + (dice(seed + i * 7) - 0.5) * 0.08;
		parts.push([leaf(len, len * 0.42), tone, [x, y, z], aimY(ox, oy, oz), 1, 0, "leaf"]);
	}
}

function ficusParts(rich) {
	const parts = [
		[post(0.12, 0.22, 1.2, 8), BARK, [0.02, 0.58, -0.01], [0.04, 0.2, 0.03], 1, 0, "bark"],
		[post(0.07, 0.11, 0.62, 7), BARK, [0.2, 1.28, 0.06], [0.2, 0.4, -0.7], 1, 0, "bark"],
		[post(0.065, 0.1, 0.68, 7), BARK, [-0.18, 1.32, -0.04], [-0.22, -0.3, 0.72], 1, 0, "bark"],
		[post(0.045, 0.07, 0.48, 6), BARK, [0.08, 1.62, -0.2], [0.62, 0.8, 0.15], 1, 0, "bark"],
		[post(0.04, 0.06, 0.4, 6), BARK, [-0.06, 1.7, 0.22], [-0.5, -0.4, -0.2], 1, 0, "bark"],
		// Roots that flatten into the lawn.
		[post(0.03, 0.055, 0.42, 6), BARK, [0.22, 0.03, 0.1], [1.35, 0.25, 0.15], [1, 1, 0.45], 0, "bark"],
		[post(0.028, 0.05, 0.36, 6), BARK, [-0.18, 0.03, 0.12], [1.38, -0.4, -0.1], [1, 1, 0.45], 0, "bark"],
		[post(0.025, 0.045, 0.3, 5), BARK, [0.05, 0.025, -0.2], [1.4, 2.3, 0.1], [1, 1, 0.4], 0, "bark"],
		[post(0.022, 0.04, 0.26, 5), BARK, [-0.1, 0.025, -0.14], [1.42, -2.1, 0.12], [1, 1, 0.4], 0, "bark"],
	];
	const clouds = rich
		? [
				[0.04, 1.72, 0.02, 0.62, 1],
				[0.55, 1.48, 0.22, 0.44, 2],
				[-0.52, 1.52, -0.16, 0.46, 3],
				[0.12, 2.2, 0.1, 0.4, 4],
				[-0.22, 2.06, 0.28, 0.36, 5],
				[0.42, 1.94, -0.32, 0.34, 6],
				[-0.36, 1.8, 0.36, 0.32, 7],
				[0.26, 1.38, -0.36, 0.3, 8],
				[-0.08, 2.4, -0.1, 0.3, 9],
				[0.6, 1.7, -0.08, 0.28, 10],
				[-0.56, 1.9, 0.14, 0.29, 11],
				[0.2, 1.6, 0.44, 0.28, 12],
			]
		: [
				[0.02, 1.76, 0.02, 0.66, 1],
				[0.5, 1.5, 0.16, 0.46, 2],
				[-0.48, 1.54, -0.1, 0.48, 3],
				[0.1, 2.2, 0.06, 0.42, 4],
				[-0.18, 2.02, 0.22, 0.34, 5],
				[0.36, 1.9, -0.28, 0.32, 6],
			];
	clouds.forEach(([x, y, z, r, s], i) => cloud(parts, x, y, z, r, s * 11, rich, i % 3 === 0 ? -1 : 0));
	return parts;
}

function palmParts(rich) {
	const parts = [];
	const rings = rich ? 14 : 9;
	for (let i = 0; i < rings; i++) {
		const y = 0.12 + i * (rich ? 0.16 : 0.24);
		const r = 0.135 - i * 0.0032;
		const lean = 0.018 * Math.sin(i * 0.45);
		parts.push([post(r, r + 0.014, rich ? 0.15 : 0.22, 8), mix(BARK, "#8a6a4a", i / rings), [lean, y, 0.012 * Math.cos(i * 0.5)], [0.04, i * 0.18, 0.02], 1, 0, "bark"]);
		if (rich) {
			parts.push([ring(r + 0.012, 0.016, Math.PI * 2, 10, 5), mix(BARK, INK, 0.28), [lean, y + 0.055, 0], [Math.PI / 2, 0, 0], 1, 0, "bark"]);
			if (i > 2) parts.push([cone(0.028, 0.07, 5), mix(BARK, INK, 0.15), [lean + Math.cos(i * 1.7) * (r + 0.02), y, Math.sin(i * 1.7) * (r + 0.02)], [1.2, i * 1.7, 0], 1, 0, "bark"]);
		}
	}
	const top = rich ? 2.32 : 2.22;
	parts.push([ball(0.12, 8, 6), BARK, [0.01, top, 0], [0, 0, 0], [1.2, 0.62, 1.15], 0, "bark"]);
	const fronds = rich ? 9 : 6;
	for (let i = 0; i < fronds; i++) {
		const a = (i / fronds) * Math.PI * 2 + dice(i * 1.3) * 0.22;
		const droop = 0.55 + dice(i * 3.1) * 0.5;
		const len = 1.28 + dice(i * 5.7) * 0.28;
		const rise = 0.28 + dice(i * 2.2) * 0.12;
		// Three joined bends: up from the crown, out, then hanging.
		const pts = [0, 1, 2, 3].map((s) => {
			const t = s / 3;
			const rad = t * len * 0.92;
			const y = top + 0.04 + Math.sin(t * Math.PI * 0.62) * rise - droop * t * t * 0.95;
			return [Math.cos(a) * rad, y, Math.sin(a) * rad];
		});
		for (let s = 0; s < 3; s++) {
			const [x0, y0, z0] = pts[s];
			const [x1, y1, z1] = pts[s + 1];
			const dx = x1 - x0;
			const dy = y1 - y0;
			const dz = z1 - z0;
			const slen = Math.hypot(dx, dy, dz);
			parts.push([frondShape(slen * 1.08), LEAF[s === 0 ? 2 : s === 1 ? 1 : 0], [x0, y0, z0], aimY(dx, dy, dz), 1, 0, "leaf"]);
		}
	}
	if (rich) {
		for (const [dx, dz] of [[0.09, 0.05], [-0.08, 0.06]]) {
			for (let k = 0; k < 8; k++) {
				parts.push([ball(0.032, 6, 5), mix("#c4a05a", "#8a5a32", dice(k + dx * 10)), [dx + (dice(k * 2) - 0.5) * 0.09, top - 0.16 - k * 0.042, dz + (dice(k * 3) - 0.5) * 0.09], [0, 0, 0], [1, 1.25, 1], 0, "leaf"]);
			}
		}
	}
	return parts;
}

function cypressParts(rich) {
	const parts = [
		[post(0.07, 0.13, 0.5, 7), BARK, [0, 0.24, 0], [0, 0, 0], 1, 0, "bark"],
		[post(0.028, 0.05, 0.28, 5), BARK, [0.12, 0.03, 0.04], [1.35, 0.3, 0], [1, 1, 0.4], 0, "bark"],
		[post(0.024, 0.045, 0.24, 5), BARK, [-0.1, 0.028, -0.06], [1.38, -0.8, 0], [1, 1, 0.4], 0, "bark"],
	];
	const rings = rich ? 14 : 9;
	for (let i = 0; i < rings; i++) {
		const t = i / (rings - 1);
		const y = 0.42 + t * 2.12;
		const r = 0.34 * (1 - t * 0.78) + 0.05;
		const tone = LEAF[t > 0.72 ? 2 : t > 0.38 ? 1 : 0];
		parts.push([ball(r * 0.92, 7, 5), tone, [(dice(i) - 0.5) * 0.025, y, (dice(i + 3) - 0.5) * 0.025], [0, i * 0.4, 0], [1.08, 0.62, 1.05], 0, "leaf"]);
		const needles = rich ? 16 : 9;
		for (let k = 0; k < needles; k++) {
			const a = (k / needles) * Math.PI * 2 + i * 0.41;
			const len = 0.09 + (1 - t) * 0.06;
			const reach = r * (0.55 + (k % 3) * 0.12);
			parts.push([leaf(len, 0.022), k % 2 ? tone : LEAF[Math.min(3, 1 + (k % 2))], [Math.cos(a) * reach, y + 0.01, Math.sin(a) * reach], aimY(Math.cos(a), 0.55 + t * 0.15, Math.sin(a)), 1, 0, "leaf"]);
		}
	}
	parts.push([ball(0.06, 6, 5), LEAF[3], [0, 2.64, 0], [0, 0, 0], [0.65, 1.35, 0.65], 0, "leaf"]);
	return parts;
}

function bushParts(rich) {
	const parts = [[ball(0.14, 7, 5), LEAF[0], [0.02, 0.12, -0.01], [0, 0, 0], [1.2, 0.62, 1.1], 0, "leaf"]];
	const n = rich ? 42 : 22;
	for (let i = 0; i < n; i++) {
		const a = dice(i * 2.2) * Math.PI * 2;
		const r = 0.02 + dice(i * 3.3) * 0.3;
		const y = 0.03 + dice(i * 4.4) * 0.38;
		const x = Math.cos(a) * r;
		const z = Math.sin(a) * r * 0.92;
		parts.push([leaf(0.12 + dice(i) * 0.08, 0.055), LEAF[y > 0.26 ? 2 : y > 0.14 ? 1 : 0], [x, y, z], aimY(x * 1.2, 0.45 + y, z * 1.2), 1, 0, "leaf"]);
	}
	return parts;
}

const pawPrint = (x, z, ry) => {
	const c = Math.cos(ry);
	const s = Math.sin(ry);
	const at = (dx, dz) => [x + dx * c - dz * s, z + dx * s + dz * c];
	const tone = mix(SAND, BARK, 0.42);
	const [px, pz] = at(0, 0);
	const parts = [[post(0.055, 0.06, 0.01, 8), tone, [px, 0.046, pz], [0, ry, 0], [1.15, 1, 0.9], 0, "stone"]];
	for (const [dx, dz] of [[-0.045, 0.05], [-0.016, 0.068], [0.016, 0.068], [0.045, 0.05]]) {
		const [tx, tz] = at(dx, dz);
		parts.push([post(0.018, 0.02, 0.01, 6), tone, [tx, 0.046, tz], [0, ry, 0], 1, 0, "stone"]);
	}
	return parts;
};

const earth = (wide, rich) => {
	const soil = mix(SAND, BARK, 0.22);
	const soil2 = mix(SAND, WALL, 0.18);
	const parts = [[brick(wide, 0.034, 22.4, 0.006), soil, [0, 0.017, 0], [0, 0, 0], 1, 0, "stone"]];
	const cell = rich ? 0.72 : 1.05;
	const cols = Math.max(2, Math.floor((wide - 0.16) / cell));
	const rows = Math.round(22 / cell);
	const deep = 22 / rows;
	const x0 = -((cols - 1) * cell) / 2;
	const z0 = -((rows - 1) * deep) / 2;
	for (let i = 0; i < cols; i++) {
		for (let k = 0; k < rows; k++) {
			const n = dice(i * 11.3 + k * 5.9 + wide);
			const tone = n > 0.5 ? mix(soil, soil2, 0.35 + n * 0.25) : mix(soil, BARK, 0.08 + n * 0.1);
			parts.push([brick(cell - 0.06, 0.01, deep - 0.08, 0.004), tone, [x0 + i * cell, 0.038, z0 + k * deep], [0, (n - 0.5) * 0.2, 0], 1, 0, "stone"]);
			if (rich && n > 0.78) parts.push([ball(0.035 + n * 0.02, 6, 4), mix(GRAVEL, WALL, 0.2), [x0 + i * cell + 0.12, 0.046, z0 + k * cell - 0.1], [0, n, 0], [1.2, 0.45, 1], 0, "stone"]);
		}
	}
	const edge = wide / 2 - 0.12;
	const gravelN = rich ? 36 : 16;
	for (let i = 0; i < gravelN; i++) {
		const z = -10.6 + i * (21.2 / (gravelN - 1));
		const side = i % 2 ? 1 : -1;
		parts.push([ball(0.04 + dice(i) * 0.025, 5, 4), mix(GRAVEL, BARK, dice(i * 2) * 0.3), [side * edge, 0.044, z + dice(i * 3) * 0.2], [0, i, 0], [1.3, 0.4, 1], 0, "stone"]);
	}
	if (rich) {
		for (const [x, z, ry] of [[-0.6, -6.2, 0.3], [-0.35, -5.7, 0.45], [0.4, 1.4, -0.2], [0.62, 1.9, -0.05], [-0.2, 6.8, 0.8]]) {
			parts.push(...pawPrint(x, z, ry));
		}
		parts.push([brick(0.08, 0.006, 1.6, 0), mix(soil, BARK, 0.28), [0.9, 0.044, -2.2], [0, 0.15, 0], 1, 0, "stone"]);
		parts.push([brick(0.08, 0.006, 1.6, 0), mix(soil, BARK, 0.28), [1.15, 0.044, -2.15], [0, 0.15, 0], 1, 0, "stone"]);
		for (const [x, z, ry] of [[-1.1, 3.2, 0.4], [1.3, -4.4, 1.1], [0.2, 8.1, 2.2], [-0.8, -8.4, 0.7]]) {
			parts.push([leaf(0.14, 0.06), mix(LEAF[1], ROOF, 0.4), [x, 0.046, z], [Math.PI / 2, ry, 0.1], 1, 0, "leaf"]);
		}
		for (const [x, z] of [[-edge + 0.08, -3.4], [edge - 0.1, 2.6], [-edge + 0.05, 7.2]]) {
			parts.push([post(0.012, 0.016, 0.16, 4), LEAF[1], [x, 0.1, z], [0.15, 0.4, 0.1], 1, 0, "grass"]);
			parts.push([post(0.01, 0.014, 0.12, 4), LEAF[2], [x + 0.05, 0.08, z + 0.04], [-0.1, 1.1, 0.08], 1, 0, "grass"]);
		}
	}
	parts.push([brick(0.1, 0.04, 22.2, 0.006), mix(soil, BARK, 0.2), [-wide / 2 + 0.05, 0.024, 0], [0, 0, 0], 1, 0, "stone"]);
	return parts;
};

const lawnOf = (rich) => {
	const parts = [[brick(10.2, 0.028, 22.4, 0.008), LAWN, [0, 0.014, 0], [0, 0, 0], 1, 0, "grass"]];
	if (!rich) return parts;
	for (let i = 0; i < 12; i++) {
		const x = -4.1 + (i % 4) * 2.3 + dice(i) * 0.5;
		const z = -9 + Math.floor(i / 4) * 6.2 + dice(i * 2) * 1.1;
		const h = 0.22 + dice(i * 3) * 0.2;
		parts.push([ball(1.2 + dice(i) * 0.5, 8, 5), mix(LAWN, i % 2 ? LEAF[3] : LEAF[2], 0.28), [x, 0.02, z], [0, i, 0], [1.3, h, 1.1], 0, "grass"]);
	}
	for (let i = 0; i < 11; i++) {
		const z = -9.2 + i * 1.85;
		parts.push([brick(0.48, 0.035, 0.36, 0.02), mix(SAND, WALL, 0.18 + dice(i) * 0.1), [-2.4 + (i % 2) * 0.22, 0.032, z], [0, 0.25 * (i % 3) - 0.2, 0], 1, 0, "stone"]);
	}
	return parts;
};

const fieldStones = (rich) => {
	const parts = [];
	const n = rich ? 28 : 14;
	for (let i = 0; i < n; i++) {
		const z = -10.6 + i * (21.2 / (n - 1));
		const nse = dice(i * 4.2);
		parts.push([ball(0.09 + nse * 0.04, 6, 4), mix(SAND, BARK, 0.15 + nse * 0.2), [0, 0.05, z], [0, nse * 3, 0], [1.3, 0.55, 1], 0, "stone"]);
	}
	return parts;
};

export const casts = (rich) => ({
	ficus: mold(() => ficusParts(rich)),
	palm: mold(() => palmParts(rich)),
	cypress: mold(() => cypressParts(rich)),
	bush: mold(() => bushParts(rich)),
	tuft: mold(() =>
		[-0.7, -0.28, 0.08, 0.42, 0.78].map((lean, i) => [tuftLeaf(), LEAF[i % 2 ? 2 : 1], [lean * 0.1, 0.01, lean * 0.04], aimY(lean * 0.35, 1, lean * 0.12), 0.85 + (i % 3) * 0.12, 0, "grass"])
	),
	daisy: mold(() => [
		[post(0.008, 0.01, 0.16, 5), LEAF[1], [0, 0.08, 0], [0, 0, 0], 1, 0, "grass"],
		...[0, 1, 2, 3, 4].map((i) => [leaf(0.07, 0.028), CREAM, [Math.cos(i * 1.256) * 0.03, 0.16, Math.sin(i * 1.256) * 0.03], [1.2, i * 1.256, 0], 1, 0, "leaf"]),
		[ball(0.018, 6, 5), "#d4b04a", [0, 0.165, 0], [0, 0, 0], 1, 0, "leaf"],
	]),
	bench: mold(() => [
		...[-0.62, 0.62].flatMap((x) => [
			[brick(0.08, 0.42, 0.48, 0.02), IRON, [x, 0.22, 0], [0, 0, 0], 1, 0, "metal"],
			[brick(0.06, 0.08, 0.5, 0.02), IRON, [x, 0.46, 0.02], [0, 0, 0], 1, 0, "metal"],
		]),
		...[0.18, 0.28, 0.38].map((y, i) => [brick(1.35, 0.05, 0.1, 0.015), mix(WOOD, i === 1 ? WALL2 : INK, 0.08), [0, y, 0.12 - i * 0.02], [0.08, 0, 0], 1, 0, "wood"]),
		...[0.52, 0.64, 0.76].map((y) => [brick(1.35, 0.05, 0.08, 0.015), WOOD, [0, y, -0.18], [-0.18, 0, 0], 1, 0, "wood"]),
		[brick(0.42, 0.08, 0.28, 0.03), mix(CORAL, WALL2, 0.3), [0.28, 0.46, 0.08], [0.1, 0.3, 0.05], 1, 0, "cloth"],
		[brick(0.18, 0.22, 0.06, 0.02), mix(CORAL, WALL2, 0.3), [0.42, 0.34, 0.18], [0.4, 0.2, 0.1], 1, 0, "cloth"],
	]),
	fountain: mold(() => [
		[post(0.22, 0.28, 0.12, 12), mix(WALL, IRON, 0.2), [0, 0.06, 0], [0, 0, 0], 1, 0, "stone"],
		[post(0.08, 0.1, 0.85, 10), mix(IRON, CREAM, 0.15), [0, 0.52, 0], [0, 0, 0], 1, 0, "metal"],
		[lathe([[0.02, 0], [0.16, 0.02], [0.18, 0.08], [0.12, 0.12], [0.04, 0.1]], 12), mix(IRON, CREAM, 0.2), [0, 0.95, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.03, 0.03, 0.08, 8), "#8eb8c4", [0.1, 0.92, 0], [0.4, 0, 0], 1, 0, "metal"],
		[lathe([[0, 0], [0.16, 0], [0.18, 0.04], [0.15, 0.08], [0.1, 0.07], [0, 0.02]], 12), TEAL, [0.38, 0.01, 0.12], [0, 0, 0], 1, 0, "enamel"],
		[post(0.1, 0.1, 0.012, 12), "#6aa8b0", [0.38, 0.07, 0.12], [0, 0, 0], 1, 0, "water"],
	]),
	bags: mold(() => [
		[post(0.04, 0.05, 1.05, 8), IRON, [0, 0.52, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.22, 0.28, 0.16, 0.03), TEAL, [0, 1.05, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.16, 0.04, 0.02, 0), CREAM, [0, 1.05, 0.09], [0, 0, 0], 1, 0, "paper"],
		[brick(0.12, 0.16, 0.08, 0.02), mix(TEAL, INK, 0.2), [0.02, 0.82, 0.04], [0.2, 0.3, 0], 1, 0, "cloth"],
	]),
	pawSign: mold(() => [
		[post(0.035, 0.045, 1.35, 7), WOOD, [0, 0.67, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.42, 0.42, 0.04, 0.02), CREAM, [0, 1.28, 0.02], [0, 0, 0], 1, 0, "wood"],
		[post(0.08, 0.08, 0.02, 10), TEAL, [0, 1.26, 0.05], [Math.PI / 2, 0, 0], [1.15, 1, 0.9], 0, "enamel"],
		...[[-0.09, -0.06], [-0.03, -0.11], [0.03, -0.11], [0.09, -0.06]].map(([x, y]) => [post(0.03, 0.03, 0.02, 8), TEAL, [x, 1.26 - y, 0.05], [Math.PI / 2, 0, 0], 1, 0, "enamel"]),
	]),
	fence: mold(() => [
		...[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => [brick(0.07, 0.72 + (i % 2) * 0.04, 0.05, 0.015), mix(WOOD, WALL, 0.15), [x, 0.38, 0], [0, 0, (i - 2) * 0.02], 1, 0, "wood"]),
		[brick(1.55, 0.05, 0.04, 0.01), mix(WOOD, INK, 0.1), [0, 0.28, -0.02], [0, 0, 0], 1, 0, "wood"],
		[brick(1.55, 0.05, 0.04, 0.01), mix(WOOD, INK, 0.1), [0, 0.55, -0.02], [0, 0, 0], 1, 0, "wood"],
	]),
	gate: mold(() => [
		[brick(0.08, 0.95, 0.08, 0.02), WOOD, [-0.55, 0.48, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.08, 0.95, 0.08, 0.02), WOOD, [0.55, 0.48, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.95, 0.7, 0.05, 0.02), mix(WOOD, WALL, 0.1), [0.08, 0.42, 0.04], [0, 0.35, 0], 1, 0, "wood"],
		[brick(0.08, 0.04, 0.04, 0), IRON, [0.42, 0.48, 0.12], [0, 0.35, 0], 1, 0, "metal"],
	]),
	picnic: mold(() => [
		[brick(1.7, 0.07, 0.85, 0.02), WOOD, [0, 0.74, 0], [0, 0, 0], 1, 0, "wood"],
		...[-0.5, 0.5].map((x) => [brick(0.08, 0.7, 0.08, 0.02), mix(WOOD, INK, 0.15), [x, 0.35, 0], [0, 0, 0], 1, 0, "wood"]),
		[brick(1.4, 0.05, 0.28, 0.015), mix(WOOD, WALL, 0.1), [0, 0.42, 0.55], [0, 0, 0], 1, 0, "wood"],
		[brick(1.4, 0.05, 0.28, 0.015), mix(WOOD, WALL, 0.1), [0, 0.42, -0.55], [0, 0, 0], 1, 0, "wood"],
		[brick(0.38, 0.22, 0.26, 0.04), mix(WOOD, WALL2, 0.2), [0.32, 0.86, 0.05], [0, 0.3, 0], 1, 0, "wood"],
		[brick(0.4, 0.04, 0.28, 0.02), mix(WOOD, INK, 0.1), [0.32, 0.98, 0.05], [0.15, 0.3, 0], 1, 0, "wood"],
		[brick(0.7, 0.02, 0.45, 0.01), mix(CORAL, CREAM, 0.4), [-0.2, 0.76, -0.05], [0, 0.2, 0], 1, 0, "cloth"],
	]),
	pond: mold(() => [
		[post(1.35, 1.45, 0.08, 16), mix(SAND, BARK, 0.2), [0, 0.03, 0], [0, 0, 0], [1.15, 1, 0.9], 0, "stone"],
		[post(1.15, 1.15, 0.04, 16), "#4a8a92", [0.02, 0.06, -0.02], [0, 0, 0], [1.1, 1, 0.88], 0, "water"],
		...[0.4, 1.2, 2.1, 3.4, 4.5].map((a, i) => [post(0.015, 0.02, 0.45 + (i % 3) * 0.12, 5), LEAF[1], [Math.cos(a) * 1.15, 0.28, Math.sin(a) * 0.95], [0.15, a, 0.1], 1, 0, "grass"]),
		[post(0.16, 0.16, 0.02, 10), LEAF[2], [0.35, 0.08, 0.2], [0, 0.4, 0], [1.2, 1, 0.9], 0, "leaf"],
		[post(0.12, 0.12, 0.02, 10), LEAF[1], [-0.4, 0.08, -0.15], [0, 1.1, 0], 1, 0, "leaf"],
		[ball(0.04, 6, 5), CREAM, [0.35, 0.1, 0.2], [0, 0, 0], 1, 0, "leaf"],
	]),
	duck: mold(() => [
		[ball(0.12, 10, 8), mix(WALL, WOOD, 0.3), [0, 0.1, 0], [0, 0, 0], [1.3, 0.85, 0.9], 0, "fur"],
		[ball(0.07, 8, 6), mix(WALL, WOOD, 0.2), [0.12, 0.18, 0], [0, 0, 0], 1, 0, "fur"],
		[cone(0.025, 0.07, 6), CORAL, [0.19, 0.17, 0], [0, 0, -Math.PI / 2], 1, 0, "plastic"],
		[ball(0.012, 6, 5), INK, [0.15, 0.2, 0.04], [0, 0, 0], 1, 0, "plastic"],
	]),
	hoop: mold(() => [
		[post(0.03, 0.04, 0.7, 7), TEAL, [-0.28, 0.35, 0], [0, 0, 0], 1, 0, "enamel"],
		[post(0.03, 0.04, 0.7, 7), TEAL, [0.28, 0.35, 0], [0, 0, 0], 1, 0, "enamel"],
		[ring(0.32, 0.025, Math.PI * 2, 16, 6), CORAL, [0, 0.72, 0], [0, 0, 0], 1, 0, "enamel"],
	]),
	tunnel: mold(() => [
		[ring(0.38, 0.04, Math.PI, 14, 6), TEAL, [0, 0.38, 0.35], [Math.PI / 2, 0, 0], 1, 0, "cloth"],
		[ring(0.38, 0.04, Math.PI, 14, 6), TEAL, [0, 0.38, -0.35], [Math.PI / 2, 0, 0], 1, 0, "cloth"],
		[post(0.38, 0.38, 0.7, 12, true), mix(TEAL, CREAM, 0.15), [0, 0.38, 0], [Math.PI / 2, 0, 0], 1, 0, "cloth"],
	]),
	seesaw: mold(() => [
		[brick(0.18, 0.28, 0.18, 0.03), WOOD, [0, 0.14, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(1.6, 0.06, 0.28, 0.02), mix(WOOD, WALL2, 0.15), [0, 0.32, 0], [0, 0, 0.12], 1, 0, "wood"],
		[brick(0.22, 0.04, 0.22, 0.015), CORAL, [0.7, 0.38, 0.08], [0, 0, 0.12], 1, 0, "enamel"],
		[brick(0.22, 0.04, 0.22, 0.015), TEAL, [-0.7, 0.26, -0.08], [0, 0, 0.12], 1, 0, "enamel"],
	]),
	slalom: mold(() =>
		[0, 1, 2, 3, 4].map((i) => [post(0.025, 0.03, 0.7, 7), i % 2 ? CORAL : TEAL, [(i - 2) * 0.38, 0.35, (i % 2) * 0.08 - 0.04], [0, 0, (i - 2) * 0.03], 1, 0, "enamel"])
	),
	kiosk: mold(() => [
		[brick(2.25, 0.1, 1.65, 0.03), mix(WOOD, INK, 0.2), [0, 0.05, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(2.1, 1.72, 0.1, 0.03), WALL, [0, 0.96, -0.72], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.1, 1.72, 1.5, 0.03), WALL, [-1.0, 0.96, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.1, 1.72, 1.5, 0.03), WALL, [1.0, 0.96, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(2.1, 0.55, 0.1, 0.03), WALL, [0, 0.38, 0.72], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.42, 1.15, 0.1, 0.03), WALL, [-0.84, 1.22, 0.72], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.42, 1.15, 0.1, 0.03), WALL, [0.84, 1.22, 0.72], [0, 0, 0], 1, 0, "plaster"],
		[brick(1.28, 0.12, 0.1, 0.02), WALL, [0, 1.72, 0.72], [0, 0, 0], 1, 0, "plaster"],
		[brick(2.28, 0.08, 1.72, 0.025), ROOF, [0, 1.88, 0.06], [0.1, 0, 0], 1, 0, "wood"],
		[brick(1.35, 0.06, 0.42, 0.02), mix(ROOF, WALL2, 0.25), [0, 1.62, 0.92], [0.35, 0, 0], 1, 0, "wood"],
		[brick(1.2, 0.07, 0.32, 0.02), WOOD, [0, 0.78, 0.86], [0, 0, 0], 1, 0, "wood"],
		[brick(1.05, 0.7, 0.04, 0.015), mix(WOOD, INK, 0.15), [0.02, 1.22, 0.7], [0, 0, 0], 1, 0, "wood"],
		[brick(0.48, 0.62, 0.03, 0.012), "#7eafbc", [-0.22, 1.24, 0.74], [0, 0.08, 0], 1, 0, "glass"],
		[brick(0.7, 0.08, 0.22, 0.02), mix(IRON, CREAM, 0.2), [-0.42, 0.92, 0.15], [0, 0, 0], 1, 0, "metal"],
		[post(0.12, 0.12, 0.035, 12), CREAM, [-0.42, 0.98, 0.15], [0, 0, 0], 1, 0, "enamel"],
		[post(0.02, 0.02, 0.18, 6), IRON, [-0.42, 1.08, 0.15], [0, 0, 0], 1, 0, "metal"],
		[brick(0.55, 0.85, 0.16, 0.02), mix(WALL, WOOD, 0.2), [-0.62, 1.15, -0.42], [0, 0, 0], 1, 0, "wood"],
		...[0.92, 1.14, 1.36].map((y) => [brick(0.48, 0.035, 0.14, 0.01), WOOD, [-0.62, y, -0.4], [0, 0, 0], 1, 0, "wood"]),
		...[-0.76, -0.6, -0.44].map((x, i) => [post(0.038, 0.038, 0.13, 8), [TEAL, CORAL, CREAM][i], [x, 1.22, -0.4], [0, 0, 0], 1, 0, "glass"]),
		[cut(crossShape(0.15), 0.03, 0, 2), TEAL, [0.72, 1.52, 0.78], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.55, 0.08, 0.22, 0.02), WOOD, [0.35, 0.86, 0.55], [0, 0.2, 0], 1, 0, "wood"],
		[brick(0.18, 0.12, 0.14, 0.02), CREAM, [0.42, 0.96, 0.52], [0, 0.2, 0], 1, 0, "paper"],
	]),
	bed: mold(() => [
		[brick(1.6, 0.12, 0.7, 0.03), mix(SAND, WALL, 0.3), [0, 0.06, 0], [0, 0, 0], 1, 0, "stone"],
		[brick(1.45, 0.08, 0.55, 0.02), mix(BARK, INK, 0.2), [0, 0.12, 0], [0, 0, 0], 1, 0, "bark"],
		...[-0.5, -0.25, 0, 0.22, 0.48].flatMap((x, i) => [
			[post(0.012, 0.015, 0.22, 5), LEAF[1], [x, 0.24, (i % 2) * 0.12 - 0.06], [0.1, i, 0], 1, 0, "grass"],
			[ball(0.04, 6, 5), i % 2 ? CORAL : "#c45a8a", [x, 0.36, (i % 2) * 0.12 - 0.06], [0, 0, 0], 1, 0, "leaf"],
		]),
		...[-0.4, -0.1, 0.15, 0.4].map((x, i) => [post(0.01, 0.012, 0.28, 5), LEAF[2], [x, 0.26, 0.16], [0.05, i, 0], 1, 0, "grass"]),
		...[-0.4, -0.1, 0.15, 0.4].map((x) => [ball(0.05, 6, 5), mix("#8a6aaa", LEAF[2], 0.3), [x, 0.42, 0.16], [0, 0, 0], [0.7, 1.3, 0.7], 0, "leaf"]),
	]),
	stone: mold(() => [[brick(0.46, 0.045, 0.34, 0.03), mix(SAND, WALL, 0.25), [0, 0.022, 0], [0, 0.2, 0], 1, 0, "stone"]]),
	sandpit: mold(() => [
		[brick(1.8, 0.1, 1.4, 0.03), WOOD, [0, 0.05, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(1.55, 0.06, 1.15, 0.02), SAND, [0, 0.08, 0], [0, 0, 0], 1, 0, "stone"],
		[ball(0.08, 8, 6), CORAL, [0.3, 0.12, 0.15], [0.2, 0.4, 0], 1, 0, "rubber"],
		[brick(0.12, 0.04, 0.18, 0.01), TEAL, [-0.25, 0.12, -0.1], [0, 0.5, 0], 1, 0, "plastic"],
	]),
	/** A diamond of two colours with a tail, on its way out of the hands of somebody. */
	kite: mold(() => {
		const kite = new Shape([[0, 0.42], [0.27, 0.08], [0, -0.42], [-0.27, 0.08]].map(([x, y]) => new Vector2(x, y)));
		const half = new Shape([[0, 0.42], [0.27, 0.08], [0, -0.42]].map(([x, y]) => new Vector2(x, y)));
		const tail = Array.from({ length: 6 }, (_, i) => [Math.sin(i * 1.1) * 0.09, -0.5 - i * 0.14]);
		return [
			[cut(kite, 0.008, 0, 1), CORAL, [0, 0, 0], [0.25, 0, 0], 1, 0, "flag"],
			[cut(half, 0.01, 0, 1), "#f3d9a0", [0, 0, 0.004], [0.25, 0, 0], 1, 0, "flag"],
			[brick(0.016, 0.84, 0.014, 0), WOOD, [0, 0, 0.018], [0.25, 0, 0], 1, 0, "wood"],
			[brick(0.54, 0.014, 0.014, 0), WOOD, [0, 0.08, 0.036], [0.25, 0, 0], 1, 0, "wood"],
			...tail.flatMap(([x, y], i) => [-1, 1].map((s) => [cone(0.032, 0.085, 4), i % 2 ? TEAL : CORAL, [x + s * 0.035, y, -0.1], [0, 0, s * 1.57], 1, 0, "flag"])),
			...tail.slice(1).map(([x, y], i) => [post(0.004, 0.004, 0.17, 4), WOOD, [(x + tail[i][0]) / 2, y + 0.07, -0.1], [0, 0, (tail[i][0] - x) * -5], 1, 0, "cloth"]),
		];
	}),
	birdhouse: mold(() => [
		[brick(0.22, 0.28, 0.2, 0.02), WOOD, [0, 0.14, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.28, 0.04, 0.26, 0.015), ROOF, [0, 0.3, 0], [0.15, 0, 0], 1, 0, "wood"],
		[post(0.04, 0.04, 0.03, 8), INK, [0, 0.16, 0.11], [Math.PI / 2, 0, 0], 1, 0, "wood"],
		[brick(0.08, 0.02, 0.06, 0), WOOD, [0, 0.08, 0.12], [0, 0, 0], 1, 0, "wood"],
	]),
	swing: mold(() => [
		[post(0.02, 0.02, 0.7, 6), mix(WOOD, CREAM, 0.3), [-0.12, 0.9, 0], [0.1, 0, 0.08], 1, 0, "cloth"],
		[post(0.02, 0.02, 0.7, 6), mix(WOOD, CREAM, 0.3), [0.12, 0.9, 0], [0.1, 0, -0.08], 1, 0, "cloth"],
		[brick(0.32, 0.04, 0.12, 0.015), WOOD, [0, 0.54, 0.04], [0.1, 0, 0], 1, 0, "wood"],
	]),
	waterTower: mold(() => [
		...[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([x, z]) => [post(0.06, 0.08, 3.2, 7), mix(IRON, WOOD, 0.2), [x, 1.6, z], [0, 0, 0], 1, 0, "metal"]),
		[post(0.85, 0.95, 1.1, 12), mix(WALL, IRON, 0.15), [0, 3.7, 0], [0, 0, 0], 1, 0, "enamel"],
		[cone(0.95, 0.4, 12), ROOF, [0, 4.4, 0], [0, 0, 0], 1, 0, "enamel"],
		[ring(0.9, 0.04, Math.PI * 2, 14, 6), IRON, [0, 3.2, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	]),
	farHouse: mold(() => [
		[brick(1.6, 1.3, 1.2, 0.04), WALL, [0, 0.65, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(1.75, 0.12, 1.35, 0.03), ROOF, [0, 1.38, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.28, 0.4, 0.04, 0.015), mix(WOOD, INK, 0.2), [0, 0.28, 0.62], [0, 0, 0], 1, 0, "wood"],
		[brick(0.32, 0.32, 0.03, 0.01), "#8eb8c4", [0.45, 0.85, 0.62], [0, 0, 0], 1, 0, "window"],
		[brick(0.32, 0.32, 0.03, 0.01), "#8eb8c4", [-0.45, 0.85, 0.62], [0, 0, 0], 1, 0.9, "window"],
	]),
	gravelDesk: mold(() => earth(5.08, true)),
	gravelPhone: mold(() => earth(2.68, false)),
	lawn: mold(() => lawnOf(rich)),
	border: mold(() => fieldStones(rich)),
	clover: mold(() => [
		...[0, 1, 2, 3, 4].map((i) => [leaf(0.07, 0.04), LEAF[i % 2 ? 2 : 1], [Math.cos(i * 1.3) * 0.04, 0.02, Math.sin(i * 1.3) * 0.04], [1.15, i * 1.3, 0], 1, 0, "leaf"]),
		[ball(0.018, 6, 5), mix(LEAF[3], CREAM, 0.2), [0.01, 0.04, 0], [0, 0, 0], 1, 0, "leaf"],
	]),
	bird: mold(() => [
		[ball(0.05, 8, 6), mix(INK, BARK, 0.3), [0, 0, 0], [0, 0, 0], [1.3, 0.7, 0.8], 0, "fur"],
		[ball(0.028, 6, 5), mix(INK, BARK, 0.2), [0.05, 0.02, 0], [0, 0, 0], 1, 0, "fur"],
		[brick(0.12, 0.012, 0.04, 0), mix(INK, WALL, 0.15), [-0.02, 0.01, 0.06], [0.2, 0.4, 0.3], 1, 0, "cloth"],
		[brick(0.12, 0.012, 0.04, 0), mix(INK, WALL, 0.15), [-0.02, 0.01, -0.06], [0.2, -0.4, -0.3], 1, 0, "cloth"],
	]),
	mow: mold(() => [[brick(1.15, 0.02, 22.4, 0.004), mix(LAWN, LEAF[3], 0.22), [0, 0.02, 0], [0, 0, 0], 1, 0, "grass"]]),
	dandelion: mold(() => [
		[post(0.007, 0.009, 0.14, 5), LEAF[1], [0, 0.07, 0], [0.1, 0, 0], 1, 0, "grass"],
		[ball(0.035, 7, 5), "#e0c04a", [0.01, 0.15, 0], [0, 0, 0], 1, 0, "leaf"],
	]),
	fallen: mold(() => [
		[leaf(0.14, 0.06), mix(LEAF[1], ROOF, 0.45), [0, 0.012, 0], [Math.PI / 2, 0.4, 0.1], 1, 0, "leaf"],
		[leaf(0.11, 0.05), mix(LEAF[0], WOOD, 0.4), [0.08, 0.01, 0.05], [Math.PI / 2, 1.2, -0.2], 1, 0, "leaf"],
		[leaf(0.12, 0.055), mix(LEAF[2], "#c4a05a", 0.35), [-0.06, 0.011, 0.04], [Math.PI / 2, 2.1, 0.15], 1, 0, "leaf"],
	]),
});

/** Animal ambulance. 3.3 long, 1.9 high, front toward +x. Glow parts are the lights. */
export const van = mold(() => {
	const cream = "#e6dfd2";
	const rubber = "#2a2c30";
	const glass = "#7eafbc";
	const dark = "#2c3336";
	const wheel = (x, z) => {
		const out = Math.sign(z);
		const parts = [
			[post(0.3, 0.3, 0.18, 16), rubber, [x, 0.3, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
			[post(0.31, 0.31, 0.04, 16), "#3a3c40", [x, 0.3, z + out * 0.08], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
			[post(0.14, 0.14, 0.2, 12), "#c5c8cc", [x, 0.3, z], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			[post(0.05, 0.05, 0.21, 8), dark, [x, 0.3, z], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			[ring(0.34, 0.04, Math.PI, 12, 6), mix(cream, IRON, 0.08), [x, 0.32, z + out * 0.02], [0, out > 0 ? 0 : Math.PI, 0], 1, 0, "enamel"],
			[brick(0.42, 0.06, 0.03, 0.012), mix(SAND, BARK, 0.5), [x, 0.5, z + out * 0.08], [0, 0, 0], 1, 0, "stone"],
		];
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			parts.push([brick(0.03, 0.012, 0.16, 0.003), "#3a3c40", [x + Math.cos(a) * 0.295, 0.3 + Math.sin(a) * 0.295, z], [0, 0, a], 1, 0, "rubber"]);
		}
		return parts;
	};
	const cross = cut(crossShape(0.18), 0.025, 0, 2);
	const paw = (x, y, z, ry) => [
		[post(0.07, 0.07, 0.02, 10), TEAL, [x, y, z], [Math.PI / 2, ry, 0], [1.15, 1, 0.95], 0, "enamel"],
		...[[-0.075, -0.05], [-0.028, -0.095], [0.028, -0.095], [0.075, -0.05]].map(([dx, dy]) => [
			post(0.028, 0.028, 0.02, 8),
			TEAL,
			[x + dx * Math.cos(ry), y - dy, z + dx * Math.sin(ry)],
			[Math.PI / 2, ry, 0],
			1,
			0,
			"enamel",
		]),
	];
	return [
		[brick(3.05, 0.14, 1.18, 0.03), dark, [0.0, 0.26, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(2.95, 0.08, 1.28, 0.02), mix(dark, IRON, 0.3), [0.02, 0.4, 0], [0, 0, 0], 1, 0, "metal"],
		// Hollow box: walls, floor and roof, so the open door shows the cabin.
		[brick(1.95, 0.06, 1.22, 0.02), mix(cream, IRON, 0.12), [-0.58, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.95, 1.12, 0.07, 0.025), cream, [-0.58, 1.08, -0.62], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.07, 1.12, 1.22, 0.025), cream, [-1.52, 1.08, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.07, 1.12, 1.22, 0.025), cream, [0.48, 1.08, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.55, 1.12, 0.07, 0.025), cream, [-1.22, 1.08, 0.62], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.42, 1.12, 0.07, 0.025), cream, [0.18, 1.08, 0.62], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.78, 0.18, 0.07, 0.02), cream, [-0.42, 1.55, 0.62], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.92, 0.07, 1.26, 0.03), mix(cream, IRON, 0.1), [-0.58, 1.68, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.04, 0.98, 0.72, 0.015), cream, [0.22, 1.02, 0.98], [0, 1.12, 0], 1, 0, "enamel"],
		[brick(0.03, 0.28, 0.28, 0.01), glass, [0.26, 1.3, 1.04], [0, 1.12, 0], 1, 0, "glass"],
		[brick(0.07, 0.025, 0.025, 0), IRON, [0.32, 0.96, 1.22], [0, 1.12, 0], 1, 0, "metal"],
		// Inside: stretcher and a carrying crate.
		[brick(1.05, 0.05, 0.42, 0.015), "#c8c2b6", [-0.42, 0.78, 0.18], [0, 0, 0], 1, 0, "metal"],
		[brick(0.98, 0.07, 0.38, 0.02), CREAM, [-0.42, 0.85, 0.18], [0, 0, 0], 1, 0, "cloth"],
		[brick(0.22, 0.1, 0.36, 0.03), mix(CREAM, TEAL, 0.15), [-0.82, 0.92, 0.18], [0, 0, 0], 1, 0, "cloth"],
		[post(0.02, 0.02, 0.22, 6), "#a8b0b4", [-0.88, 0.64, -0.02], [0, 0, 0], 1, 0, "metal"],
		[post(0.02, 0.02, 0.22, 6), "#a8b0b4", [0.02, 0.64, -0.02], [0, 0, 0], 1, 0, "metal"],
		[brick(0.34, 0.28, 0.3, 0.03), WALL2, [-1.05, 0.72, -0.28], [0, 0.15, 0], 1, 0, "plastic"],
		[brick(0.36, 0.03, 0.32, 0.015), WOOD, [-1.05, 0.88, -0.28], [0, 0.15, 0], 1, 0, "wood"],
		[brick(0.18, 0.12, 0.16, 0.02), TEAL, [-0.7, 0.64, -0.32], [0, 0.3, 0], 1, 0, "plastic"],
		// Cab and hood, stepped so the outline reads as a van.
		[brick(0.95, 0.88, 1.26, 0.07), cream, [0.92, 0.92, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.48, 0.38, 1.2, 0.06), cream, [1.42, 0.68, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 0.46, 1.16, 0.02), glass, [1.28, 1.18, 0], [0, 0, -0.42], 1, 0, "glass"],
		[brick(0.1, 0.04, 1.18, 0.015), cream, [1.22, 1.4, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.42, 0.03, 0.03, 0), IRON, [1.3, 1.08, 0.28], [0.15, 0, -0.5], 1, 0, "rubber"],
		[brick(0.4, 0.03, 0.03, 0), IRON, [1.3, 1.08, -0.26], [0.12, 0, -0.45], 1, 0, "rubber"],
		[brick(0.38, 0.3, 0.03, 0.015), glass, [0.88, 1.16, 0.64], [0, 0, 0], 1, 0, "glass"],
		[brick(0.38, 0.3, 0.03, 0.015), glass, [0.88, 1.16, -0.64], [0, 0, 0], 1, 0, "glass"],
		[brick(0.02, 0.72, 0.02, 0), mix(cream, dark, 0.4), [0.52, 0.95, 0.64], [0, 0, 0], 1, 0, "metal"],
		[brick(0.02, 0.72, 0.02, 0), mix(cream, dark, 0.4), [1.22, 0.95, 0.64], [0, 0, 0], 1, 0, "metal"],
		[brick(0.09, 0.025, 0.025, 0), IRON, [1.02, 0.9, 0.66], [0, 0, 0], 1, 0, "metal"],
		[brick(0.09, 0.025, 0.025, 0), IRON, [1.02, 0.9, -0.66], [0, 0, 0], 1, 0, "metal"],
		[brick(0.06, 0.1, 0.16, 0.02), cream, [1.18, 1.16, 0.72], [0, 0.15, 0], 1, 0, "enamel"],
		[brick(0.06, 0.1, 0.16, 0.02), cream, [1.18, 1.16, -0.72], [0, -0.15, 0], 1, 0, "enamel"],
		[brick(0.015, 0.08, 0.12, 0), glass, [1.22, 1.16, 0.78], [0, 0, 0], 1, 0, "glass"],
		[brick(0.015, 0.08, 0.12, 0), glass, [1.22, 1.16, -0.78], [0, 0, 0], 1, 0, "glass"],
		// Roof box and belt line. The roof slab itself is part of the hollow body.
		[brick(0.62, 0.2, 0.58, 0.04), mix(cream, WALL2, 0.12), [-0.95, 1.82, -0.06], [0, 0.06, 0], 1, 0, "enamel"],
		[brick(0.58, 0.03, 0.54, 0.015), IRON, [-0.95, 1.93, -0.06], [0, 0.06, 0], 1, 0, "metal"],
		[brick(3.05, 0.045, 1.32, 0.015), TEAL, [0.02, 0.58, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.96, 0.04, 1.32, 0.015), TEAL, [-0.58, 1.58, 0], [0, 0, 0], 1, 0, "enamel"],
		// Rear doors.
		[brick(0.04, 1.02, 0.58, 0.015), mix(cream, IRON, 0.06), [-1.57, 1.06, 0.3], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.04, 1.02, 0.58, 0.015), mix(cream, IRON, 0.06), [-1.57, 1.06, -0.3], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.03, 0.28, 0.32, 0.01), glass, [-1.59, 1.32, 0.28], [0, 0, 0], 1, 0, "glass"],
		[brick(0.03, 0.28, 0.32, 0.01), glass, [-1.59, 1.32, -0.28], [0, 0, 0], 1, 0, "glass"],
		[brick(0.025, 0.08, 0.06, 0), IRON, [-1.6, 1.02, 0.08], [0, 0, 0], 1, 0, "metal"],
		[brick(0.025, 0.08, 0.06, 0), IRON, [-1.6, 1.02, -0.08], [0, 0, 0], 1, 0, "metal"],
		[cross, CORAL, [-1.6, 1.08, 0], [0, Math.PI / 2, 0], 0.85, 0, "enamel"],
		// Front: bumper, grille, plate.
		[brick(0.1, 0.14, 1.26, 0.03), dark, [1.66, 0.4, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.2, 0.52, 0.015), "#3e4548", [1.64, 0.62, 0], [0, 0, 0], 1, 0, "metal"],
		...[-0.15, -0.075, 0, 0.075, 0.15].map((z) => [brick(0.03, 0.16, 0.02, 0), "#9aa0a4", [1.67, 0.62, z], [0, 0, 0], 1, 0, "metal"]),
		[brick(0.025, 0.1, 0.3, 0.008), CREAM, [1.68, 0.38, 0], [0, 0, 0], 1, 0, "paper"],
		[brick(0.012, 0.05, 0.18, 0), dark, [1.695, 0.38, 0], [0, 0, 0], 1, 0, "paper"],
		// Side marks.
		[cross, CORAL, [-0.85, 1.16, 0.66], [0, 0, 0], 1.05, 0, "enamel"],
		[cross, CORAL, [-0.85, 1.16, -0.66], [0, Math.PI, 0], 1.05, 0, "enamel"],
		...paw(-0.42, 1.14, 0.665, 0),
		...[-0.95, 0.98].flatMap((x) => [-0.62, 0.62].flatMap((z) => wheel(x, z))),
		// Lights stay in the glow mesh so the rescue scene can blink them.
		[brick(0.62, 0.06, 0.2, 0.02), dark, [0.22, 1.76, 0], [0, 0, 0], 1, 0, "metal"],
		[pill(0.055, 0.16), CORAL, [0.08, 1.84, 0.04], [0, 0, Math.PI / 2], 1, 2.3, "glass"],
		[pill(0.055, 0.16), TEAL, [0.36, 1.84, -0.04], [0, 0, Math.PI / 2], 1, 2.3, "glass"],
		[brick(0.06, 0.1, 0.16, 0.02), "#fff4dc", [1.64, 0.7, 0.42], [0, 0, 0], 1, 2.1, "glass"],
		[brick(0.06, 0.1, 0.16, 0.02), "#fff4dc", [1.64, 0.7, -0.42], [0, 0, 0], 1, 2.1, "glass"],
		[brick(0.03, 0.1, 0.14, 0.015), CORAL, [-1.6, 0.82, 0.48], [0, 0, 0], 1, 1.3, "glass"],
		[brick(0.03, 0.1, 0.14, 0.015), CORAL, [-1.6, 0.82, -0.48], [0, 0, 0], 1, 1.3, "glass"],
	];
});

export const house = mold(() => {
	const parts = [[brick(1.9, 0.08, 1.58, 0.025), mix(WOOD, INK, 0.25), [0, 0.04, 0], [0, 0, 0], 1, 0, "wood"]];
	// Vertical planks, each a little different.
	for (let i = 0; i < 9; i++) {
		const x = -0.72 + i * 0.18;
		const tone = mix(WALL, WOOD, 0.12 + dice(i) * 0.18);
		parts.push([brick(0.16, 1.08, 1.28, 0.015), tone, [x, 0.62, 0], [0, 0, 0], 1, 0, "wood"]);
	}
	parts.push([brick(1.66, 1.08, 0.06, 0.02), mix(WALL, WOOD, 0.2), [0, 0.62, -0.64], [0, 0, 0], 1, 0, "wood"]);
	// Door with a frame, left a finger open.
	parts.push([brick(0.5, 0.68, 0.06, 0.02), mix(WOOD, INK, 0.15), [0.02, 0.42, 0.66], [0, 0, 0], 1, 0, "wood"]);
	parts.push([brick(0.4, 0.58, 0.04, 0.015), mix(WOOD, INK, 0.35), [0.04, 0.38, 0.7], [0, 0.12, 0], 1, 0, "wood"]);
	parts.push([ball(0.02, 6, 5), IRON, [0.18, 0.4, 0.73], [0, 0, 0], 1, 0, "metal"]);
	// The roof closes the gable. A small vent sits under the ridge.
	parts.push([brick(0.16, 0.1, 0.03, 0.01), mix(WOOD, INK, 0.2), [0, 1.2, 0.64], [0, 0, 0], 1, 0, "wood"]);
	for (const s of [-1, 1]) {
		parts.push([brick(1.08, 0.05, 1.62, 0.015), mix(ROOF, INK, 0.08), [s * 0.42, 1.38, 0], [0, 0, -s * 0.55], 1, 0, "wood"]);
		for (let r = 0; r < 6; r++) {
			for (let k = 0; k < 5; k++) {
				const z = -0.6 + k * 0.3 + (r % 2) * 0.07;
				parts.push([brick(0.22, 0.02, 0.26, 0.006), mix(ROOF, r % 2 ? WALL2 : INK, 0.12 + dice(r * 5 + k) * 0.1), [s * (0.14 + r * 0.13), 1.56 - r * 0.072, z], [0, 0, -s * 0.55], 1, 0, "wood"]);
			}
		}
	}
	parts.push([brick(0.1, 0.08, 1.64, 0.02), mix(ROOF, INK, 0.22), [0, 1.68, 0], [0, 0, 0], 1, 0, "wood"]);
	// Name plate with a paw, bowl with water, chewed ball.
	parts.push([brick(0.38, 0.16, 0.025, 0.012), CREAM, [0.5, 0.98, 0.67], [0, 0, 0], 1, 0, "wood"]);
	parts.push([post(0.04, 0.04, 0.012, 10), TEAL, [0.5, 0.96, 0.69], [Math.PI / 2, 0, 0], [1.15, 1, 0.9], 0, "enamel"]);
	for (const [dx, dy] of [[-0.045, -0.03], [-0.016, -0.055], [0.016, -0.055], [0.045, -0.03]]) parts.push([post(0.016, 0.016, 0.012, 7), TEAL, [0.5 + dx, 0.96 - dy, 0.69], [Math.PI / 2, 0, 0], 1, 0, "enamel"]);
	parts.push([lathe([[0, 0], [0.14, 0], [0.16, 0.03], [0.145, 0.08], [0.1, 0.09], [0.09, 0.03], [0, 0.02]], 14), mix(TEAL, CREAM, 0.15), [1.12, 0.02, 0.7], [0, 0, 0], 1, 0, "enamel"]);
	parts.push([post(0.095, 0.095, 0.012, 12), "#6aa8b0", [1.12, 0.085, 0.7], [0, 0, 0], 1, 0, "water"]);
	parts.push([ball(0.085, 10, 8), CORAL, [0.82, 0.085, 0.95], [0.4, 0.5, 0.15], [1.15, 0.82, 1], 0, "rubber"]);
	parts.push([ball(0.025, 6, 5), mix(CORAL, INK, 0.3), [0.88, 0.09, 1.0], [0, 0, 0], 1, 0, "rubber"]);
	return parts;
});

export const pin = mold(() => {
	const paw = (color, glow, thick) => [
		[post(0.17, 0.17, thick, 16), color, [0, 0, 0.03], [0, 0, 0], [1.12, 1, 0.92], glow, "enamel"],
		...[[-0.2, -0.12], [-0.075, -0.235], [0.075, -0.235], [0.2, -0.12]].map(([x, z]) => [post(0.066, 0.066, thick, 10), color, [x, 0, z], [0, 0, 0], [1, 1, 1.3], glow, "enamel"]),
	];
	return [
		[ball(0.62, 20, 14), CORAL, [0, 2.3, 0], [0, 0, 0], 1, 0.8, "enamel"],
		[cone(0.52, 1.45, 20), CORAL, [0, 1.32, 0], [Math.PI, 0, 0], 1, 0.8, "enamel"],
		[ring(0.58, 0.03, Math.PI * 2, 20, 6), mix(CORAL, INK, 0.2), [0, 2.3, 0], [0, 0, 0], 1, 0, "enamel"],
		...paw(CREAM, 0.95, 0.06).map(([g, c, [x, y, z], t, s, glow, f]) => [g, c, [x * 1.3, 2.32 - z * 1.3, 0.58 + y], [Math.PI / 2, 0, 0], (Array.isArray(s) ? s : [s, s, s]).map((k) => k * 1.3), glow, f]),
	];
});

export const lampPost = mold(() => [
	[post(0.07, 0.1, 0.12, 8), IRON, [0, 0.06, 0], [0, 0, 0], 1, 0, "metal"],
	[post(0.032, 0.048, 2.05, 8), IRON, [0, 1.1, 0], [0, 0, 0], 1, 0, "metal"],
	[ring(0.05, 0.012, Math.PI * 2, 10, 5), mix(IRON, CREAM, 0.2), [0, 0.55, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[brick(0.08, 0.04, 0.28, 0.015), IRON, [0, 2.16, 0.1], [0.2, 0, 0], 1, 0, "metal"],
	[lathe([[0.02, 0], [0.12, 0.02], [0.14, 0.07], [0.09, 0.12], [0.03, 0.14]], 12), mix(IRON, CREAM, 0.15), [0, 2.14, 0.2], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[ball(0.085, 10, 8), "#ffe2b0", [0, 2.14, 0.3], [0, 0, 0], 1, 1.7, "glass"],
]);

export const bone = mold(() => [
	[pill(0.05, 0.28), CREAM, [0, 0, 0], [0, 0, Math.PI / 2], 1, 0, "plastic"],
	...[-1, 1].flatMap((s) => [-1, 1].map((t) => [ball(0.08, 8, 6), CREAM, [s * 0.19, t * 0.055, 0], [0, 0, 0], 1, 0, "plastic"])),
]);

export const toyBall = mold(() => [
	[ball(0.16, 12, 9), CORAL, [0, 0, 0], [0, 0, 0], 1, 0, "rubber"],
	[ring(0.162, 0.012, Math.PI * 2, 18, 6), CREAM, [0, 0, 0], [0.5, 0.4, 0], 1, 0, "rubber"],
	[ball(0.04, 6, 5), mix(CORAL, INK, 0.25), [0.12, 0.06, 0.04], [0, 0, 0], 1, 0, "rubber"],
]);
