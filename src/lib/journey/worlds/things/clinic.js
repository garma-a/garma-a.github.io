import { mix } from "../../palettes.js";
import { ball, brick, cone, crossShape, cut, dome, lathe, mold, pill, post, ring } from "../mold.js";

/* Teaching-hospital props. Glass is not see-through, so the lab wing is open toward the road. */

export const WALL = "#dfe6e6";
export const WALL2 = "#8fb9c6";
export const ROOF = "#3c7488";
export const WOOD = "#b08a62";
export const ACCENT = "#ff7d8e";
export const CREAM = "#f1ece2";
export const INK = "#161a24";
export const STEEL = "#8aa0a8";
export const GLASS = "#c5dde4";
export const STONE = "#8fa9b0";
export const BRASS = "#b08a62";
export const TEAL = "#3c7488";
export const LEAF = ["#2c5f42", "#3f7f4c", "#5a9a56", "#86b868"];

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const cross = (size) => cut(crossShape(size), 0.03, 0, 2);

const wheel = (x, y, z) => [
	[post(0.045, 0.045, 0.03, 10), INK, [x, y, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
	[post(0.018, 0.018, 0.034, 8), STEEL, [x, y, z], [Math.PI / 2, 0, 0], 1, 0, "metal"],
];

const slabs = (wide, rich, side) => {
	// Daylight lifts the slabs, so the paint sits darker than the tone the road should show.
	const joint = mix(STONE, INK, 0.52);
	const base = mix(STONE, TEAL, 0.32);
	const second = mix(TEAL, INK, 0.3);
	const stripe = mix("#2aa7c9", INK, 0.28);
	const grass = mix(LEAF[1], INK, 0.1);
	const parts = [[brick(wide, 0.034, 22.4, 0.006), joint, [0, 0.017, 0], [0, 0, 0], 1, 0, "hewn"]];
	const cols = rich ? 6 : 3;
	const sx = (wide - 0.1) / cols;
	const sz = 22 / (rich ? 36 : 25);
	const rows = Math.round(22 / sz);
	const x0 = -((cols - 1) * sx) / 2;
	const z0 = -((rows - 1) * sz) / 2;
	// One continuous hospital-colour line on the walking surface, turning toward the entrance.
	// The bay and the van sit on that line, so the turn covers several rows and reaches the outer edge.
	const stripeCol = side > 0 ? 1 : cols - 2;
	const turnAt = (localZ) => Math.max(0, Math.min(rows - 1, Math.round((localZ - z0) / sz)));
	const midTurn = turnAt(side > 0 ? 4.8 : -7.04);
	const turn0 = Math.max(0, midTurn - (rich ? 3 : 2));
	const turn1 = Math.min(rows - 1, midTurn + (rich ? 3 : 2));
	for (let i = 0; i < cols; i++) {
		for (let k = 0; k < rows; k++) {
			const onTurn = k >= turn0 && k <= turn1 && (side > 0 ? i >= stripeCol : i <= stripeCol);
			const onStripe = i === stripeCol || onTurn;
			const secondTone = !onStripe && k % 4 === 1;
			const tone = onStripe ? stripe : secondTone ? second : base;
			parts.push([brick(sx - 0.04, 0.016, sz - 0.04, 0.004), tone, [x0 + i * sx, 0.042, z0 + k * sz], [0, 0, 0], 1, 0, "hewn"]);
		}
	}
	// A few joints grow grass. The strip sits in the gap, a little above the slab tops, aligned with the slabs.
	const grassRows = rich ? [4, 11, 19, 28] : [3, 9, 16];
	for (const k of grassRows) {
		if (k >= rows) continue;
		const z = z0 + (k - 0.5) * sz;
		parts.push([brick(wide - 0.22, 0.012, 0.038, 0), grass, [0, 0.052, z], [0, 0, 0], 1, 0, "grass"]);
	}
	parts.push([brick(0.14, 0.05, 22.2, 0.008), mix(STONE, INK, 0.28), [-wide / 2 + 0.07, 0.03, 0], [0, 0, 0], 1, 0, "stone"]);
	return parts;
};

const studs = (rich) => {
	const n = rich ? 36 : 18;
	return Array.from({ length: n }, (_, i) => [post(0.045, 0.055, 0.012, 10), mix(BRASS, CREAM, 0.45), [0, 0.054, -10.6 + i * (21.2 / (n - 1))], [0, 0, 0], 1, 0, "enamel"]);
};

export const casts = (rich) => ({
	slabDeskL: mold(() => slabs(5.08, true, -1)),
	slabDeskR: mold(() => slabs(5.08, true, 1)),
	slabPhoneL: mold(() => slabs(2.68, false, -1)),
	slabPhoneR: mold(() => slabs(2.68, false, 1)),
	guide: mold(() => studs(true)),
	bay: mold(() => [
		[brick(3.15, 0.012, 0.1, 0), mix(TEAL, INK, 0.12), [0, 0.058, 2.15], [0, 0, 0], 1, 0, "enamel"],
		[brick(3.15, 0.012, 0.1, 0), mix(TEAL, INK, 0.12), [0, 0.058, -2.15], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.1, 0.012, 4.2, 0), mix(TEAL, INK, 0.08), [-1.48, 0.058, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.1, 0.012, 4.2, 0), mix(TEAL, INK, 0.08), [1.48, 0.058, 0], [0, 0, 0], 1, 0, "enamel"],
	]),
	hospital: mold(() => {
		const parts = [
			[brick(12.4, 0.28, 5.6, 0.04), mix(STONE, TEAL, 0.15), [0, 0.14, 0], [0, 0, 0], 1, 0, "stone"],
			[brick(12.2, 7.4, 5.2, 0.06), WALL, [0, 3.9, 0], [0, 0, 0], 1, 0, "plaster"],
			[brick(12.5, 0.22, 5.5, 0.04), ROOF, [0, 7.7, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(3.4, 0.16, 1.8, 0.03), mix(ROOF, INK, 0.1), [0, 2.55, 2.9], [0.08, 0, 0], 1, 0, "enamel"],
			[brick(2.2, 2.3, 0.12, 0.03), mix(WALL2, TEAL, 0.2), [0, 1.25, 2.62], [0, 0, 0], 1, 0, "glass"],
			[brick(0.08, 2.2, 0.08, 0.015), STEEL, [-1.05, 1.15, 2.72], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 2.2, 0.08, 0.015), STEEL, [1.05, 1.15, 2.72], [0, 0, 0], 1, 0, "metal"],
			[brick(0.82, 2.05, 0.05, 0.012), "#ffe6c4", [-0.38, 1.12, 2.74], [0, 0, 0], 1, 0.85, "glass"],
			[brick(0.82, 2.05, 0.05, 0.012), "#ffe6c4", [0.52, 1.12, 2.74], [0, 0, 0], 1, 0.85, "glass"],
			[brick(0.04, 0.28, 0.04, 0.008), STEEL, [-0.08, 1.15, 2.78], [0, 0, 0], 1, 0, "metal"],
			[brick(0.04, 0.28, 0.04, 0.008), STEEL, [0.22, 1.15, 2.78], [0, 0, 0], 1, 0, "metal"],
			[cross(0.42), ACCENT, [0, 6.55, 2.64], [0, 0, 0], 1, 0, "enamel"],
		];
		for (const x of [-4.6, -2.3, 2.3, 4.6]) {
			parts.push([post(0.18, 0.22, 2.5, 10), WALL2, [x, 1.35, 2.55], [0, 0, 0], 1, 0, "plaster"]);
		}
		for (const x of [-3.75, -2.25, 2.25, 3.75]) {
			parts.push([brick(1.35, 0.08, 0.62, 0.02), WALL2, [x, 3.22, 2.88], [0, 0, 0], 1, 0, "stone"]);
			parts.push([brick(1.35, 0.05, 0.05, 0.012), STEEL, [x, 3.68, 3.14], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.04, 0.42, 0.04, 0.01), STEEL, [x - 0.62, 3.46, 3.14], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.04, 0.42, 0.04, 0.01), STEEL, [x + 0.62, 3.46, 3.14], [0, 0, 0], 1, 0, "metal"]);
		}
		const floors = rich ? [1.45, 3.85, 6.05] : [1.55, 4.5];
		for (const y of floors) {
			for (let i = 0; i < (rich ? 8 : 5); i++) {
				const x = -5.25 + i * (rich ? 1.5 : 2.4);
				if (Math.abs(x) < 1.35 && y < 3) continue;
				const lit = dice(x * 3 + y) > 0.58;
				parts.push([brick(0.78, 1.15, 0.08, 0.015), mix(WALL2, INK, 0.15), [x, y, 2.6], [0, 0, 0], 1, 0, "enamel"]);
				parts.push([brick(0.64, 0.98, 0.05, 0.012), lit ? "#ffe2b0" : mix(GLASS, INK, 0.35), [x, y, 2.66], [0, 0, 0], 1, lit ? 1.05 : 0, "glass"]);
				if (lit) parts.push([brick(0.28, 0.42, 0.02, 0.006), mix(WALL, WOOD, 0.2), [x - 0.12, y - 0.12, 2.69], [0, 0, 0], 1, 0.15, "enamel"]);
				parts.push([brick(0.86, 0.07, 0.12, 0.015), WALL2, [x, y - 0.64, 2.68], [0, 0, 0], 1, 0, "stone"]);
			}
		}
		parts.push([brick(12.3, 0.12, 0.18, 0.02), WALL2, [0, 2.85, 2.62], [0, 0, 0], 1, 0, "stone"]);
		parts.push([brick(12.3, 0.12, 0.18, 0.02), WALL2, [0, 5.15, 2.62], [0, 0, 0], 1, 0, "stone"]);
		if (rich) {
			parts.push([brick(1.4, 0.7, 1.1, 0.04), mix(WALL, STEEL, 0.2), [-3.8, 8.15, -0.6], [0, 0, 0], 1, 0, "enamel"]);
			parts.push([post(0.08, 0.08, 0.9, 8), STEEL, [4.2, 8.2, 0.4], [0, 0, 0], 1, 0, "metal"]);
			parts.push([ball(0.22, 8, 6), WALL2, [4.2, 8.7, 0.4], [0.4, 0.6, 0], [1, 0.35, 1], 0, "metal"]);
		}
		parts.push([post(0.04, 0.05, 1.5, 6), STEEL, [-2.3, 0.75, 3.35], [0, 0, 0], 1, 0, "metal"]);
		parts.push([brick(0.7, 0.42, 0.04, 0.012), mix(WALL, CREAM, 0.1), [-2.3, 1.45, 3.38], [0, 0, 0], 1, 0, "enamel"]);
		parts.push([cross(0.12), ACCENT, [-2.3, 1.45, 3.41], [0, 0, 0], 1, 0, "enamel"]);
		return parts;
	}),
	bikeStand: mold(() => [
		[brick(1.5, 0.05, 0.08, 0.012), STEEL, [0, 0.04, 0], [0, 0, 0], 1, 0, "metal"],
		...[-0.55, -0.18, 0.18, 0.55].flatMap((x) => [
			[post(0.018, 0.018, 0.55, 6), STEEL, [x, 0.3, -0.16], [0.15, 0, 0], 1, 0, "metal"],
			[post(0.018, 0.018, 0.55, 6), STEEL, [x, 0.3, 0.16], [-0.15, 0, 0], 1, 0, "metal"],
			[brick(0.03, 0.03, 0.36, 0.006), STEEL, [x, 0.56, 0], [0, 0, 0], 1, 0, "metal"],
		]),
		[ring(0.28, 0.025, Math.PI, 10, 5), mix(INK, TEAL, 0.2), [-0.18, 0.3, 0.02], [0, 0.2, 0], 1, 0, "rubber"],
		[post(0.02, 0.02, 0.5, 5), mix(WALL2, INK, 0.1), [-0.18, 0.55, 0.02], [0.2, 0.2, 0], 1, 0, "metal"],
	]),
	labWing: mold(() => {
		const parts = [
			[brick(7.6, 0.16, 3.4, 0.03), mix(STONE, TEAL, 0.1), [0, 0.08, 0], [0, 0, 0], 1, 0, "stone"],
			[brick(7.5, 3.05, 0.12, 0.03), WALL, [0, 1.62, -1.6], [0, 0, 0], 1, 0, "plaster"],
			[brick(0.12, 3.05, 3.3, 0.03), WALL, [-3.7, 1.62, 0], [0, 0, 0], 1, 0, "plaster"],
			[brick(0.12, 3.05, 3.3, 0.03), WALL, [3.7, 1.62, 0], [0, 0, 0], 1, 0, "plaster"],
			[brick(7.7, 0.14, 3.5, 0.03), ROOF, [0, 3.22, 0.05], [0.04, 0, 0], 1, 0, "enamel"],
			[brick(0.08, 2.15, 0.7, 0.02), mix(WOOD, INK, 0.1), [-3.62, 1.15, 1.15], [0, 0.4, 0], 1, 0, "wood"],
			[brick(0.08, 2.15, 0.7, 0.02), mix(WOOD, INK, 0.1), [3.62, 1.15, 1.15], [0, -0.4, 0], 1, 0, "wood"],
			[brick(2.2, 0.08, 0.72, 0.02), WOOD, [-1.7, 0.92, 0.15], [0, 0, 0], 1, 0, "wood"],
			[brick(2.2, 0.08, 0.72, 0.02), WOOD, [1.65, 0.92, 0.1], [0, 0, 0], 1, 0, "wood"],
			[brick(0.08, 0.84, 0.08, 0.015), STEEL, [-2.6, 0.46, 0.4], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.84, 0.08, 0.015), STEEL, [-0.8, 0.46, 0.4], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.84, 0.08, 0.015), STEEL, [0.75, 0.46, 0.35], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.84, 0.08, 0.015), STEEL, [2.5, 0.46, 0.35], [0, 0, 0], 1, 0, "metal"],
			[brick(1.55, 1.35, 0.72, 0.03), mix(WALL, STEEL, 0.12), [0.05, 1.55, -1.15], [0, 0, 0], 1, 0, "enamel"],
			[brick(1.35, 0.85, 0.05, 0.012), mix(GLASS, TEAL, 0.2), [0.05, 1.72, -0.76], [0, 0, 0], 1, 0, "glass"],
			[brick(1.4, 0.06, 0.5, 0.015), STEEL, [0.05, 1.22, -0.7], [0, 0, 0], 1, 0, "metal"],
			[brick(0.85, 0.7, 0.55, 0.03), mix(WALL2, CREAM, 0.15), [2.15, 1.32, -0.85], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.55, 0.32, 0.04, 0.01), INK, [2.15, 1.4, -0.55], [0, 0, 0], 1, 1.15, "glass"],
			[brick(0.7, 1.15, 0.48, 0.03), TEAL, [-2.35, 1.5, -1.15], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.5, 0.7, 0.04, 0.01), GLASS, [-2.35, 1.55, -0.89], [0, 0, 0], 1, 0, "glass"],
			[post(0.07, 0.07, 0.2, 8), ACCENT, [-1.55, 1.08, 0.2], [0, 0, 0], 1, 0, "glass"],
			[post(0.07, 0.07, 0.16, 8), WALL2, [-1.35, 1.06, 0.2], [0, 0, 0], 1, 0, "glass"],
			[post(0.06, 0.06, 0.18, 8), CREAM, [1.35, 1.07, 0.15], [0, 0, 0], 1, 0, "glass"],
			[post(0.18, 0.18, 0.04, 14), CREAM, [2.9, 2.35, -1.5], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
		];
		if (rich) {
			parts.push([brick(0.9, 0.05, 0.32, 0.015), STEEL, [-0.2, 0.98, 0.2], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.35, 0.22, 0.22, 0.02), mix(WOOD, WALL, 0.2), [1.9, 1.08, 0.15], [0, 0.2, 0], 1, 0, "paper"]);
			parts.push([brick(0.12, 0.18, 0.06, 0.015), WALL, [-2.9, 1.35, -1.5], [0, 0, 0], 1, 0, "plastic"]);
		}
		return parts;
	}),
	walkway: mold(() => [
		[brick(2.2, 0.1, 4.4, 0.025), mix(WALL, STEEL, 0.1), [0, 2.55, 0], [0, 0, 0], 1, 0, "enamel"],
		...[-0.9, 0.9].flatMap((x) => [-1.8, 1.8].map((z) => [post(0.07, 0.09, 2.5, 8), WALL2, [x, 1.25, z], [0, 0, 0], 1, 0, "metal"])),
		[brick(2.3, 0.06, 4.5, 0.02), ROOF, [0, 2.68, 0], [0, 0, 0], 1, 0, "enamel"],
	]),
	planter: mold(() => [
		[brick(0.85, 0.42, 0.85, 0.04), mix(STONE, TEAL, 0.12), [0, 0.21, 0], [0, 0, 0], 1, 0, "stone"],
		[brick(0.7, 0.08, 0.7, 0.02), mix(WOOD, INK, 0.25), [0, 0.42, 0], [0, 0, 0], 1, 0, "bark"],
		[post(0.07, 0.11, 1.35, 8), "#6a4e3c", [0.02, 1.05, 0], [0.04, 0.2, 0], 1, 0, "bark"],
		...[0, 1, 2, 3, 4, 5, 6].map((i) => {
			const a = i * 0.9;
			return [brick(0.08, 0.02, 0.85, 0.006), LEAF[i % 2 ? 2 : 1], [Math.cos(a) * 0.28, 1.72, Math.sin(a) * 0.28], [0.55, a, 0.1], 1, 0, "leaf"];
		}),
	]),
	heli: mold(() => [
		[post(0.04, 0.05, 2.4, 8), STEEL, [0, 1.2, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.7, 0.7, 0.05, 0.03), CREAM, [0, 2.15, 0.04], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.42, 0.08, 0.04, 0.01), TEAL, [0, 2.15, 0.08], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 0.42, 0.04, 0.01), TEAL, [0, 2.15, 0.08], [0, 0, 0], 1, 0, "enamel"],
	]),
	bench: mold(() => [
		[brick(1.45, 0.06, 0.42, 0.02), WOOD, [0, 0.42, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(1.45, 0.42, 0.06, 0.02), WOOD, [0, 0.66, -0.18], [0.12, 0, 0], 1, 0, "wood"],
		...[-0.58, 0.58].map((x) => [brick(0.06, 0.4, 0.38, 0.015), STEEL, [x, 0.2, 0], [0, 0, 0], 1, 0, "metal"]),
	]),
	way: mold(() => [
		[post(0.035, 0.045, 1.7, 8), STEEL, [0, 0.85, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.55, 0.38, 0.04, 0.02), CREAM, [0, 1.55, 0.03], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.22, 0.06, 0.03, 0.008), TEAL, [0.08, 1.55, 0.06], [0, 0, 0], 1, 0, "enamel"],
		[cone(0.07, 0.12, 3), TEAL, [0.22, 1.55, 0.06], [0, 0, -Math.PI / 2], 1, 0, "enamel"],
		[cross(0.08), ACCENT, [-0.16, 1.55, 0.06], [0, 0, 0], 1, 0, "enamel"],
	]),
	cabinet: mold(() => [
		[brick(1.28, 0.1, 0.58, 0.025), mix(WALL2, TEAL, 0.2), [0, 0.08, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.28, 2.05, 0.08, 0.02), mix(WALL2, TEAL, 0.2), [0, 1.12, -0.25], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 2.05, 0.58, 0.02), mix(WALL2, TEAL, 0.2), [-0.6, 1.12, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 2.05, 0.58, 0.02), mix(WALL2, TEAL, 0.2), [0.6, 1.12, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.28, 0.08, 0.58, 0.02), mix(WALL2, TEAL, 0.15), [0, 2.16, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.08, 1.85, 0.04, 0.01), mix(TEAL, INK, 0.4), [0, 1.15, -0.18], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.05, 1.7, 0.04, 0.01), STEEL, [-0.52, 1.2, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 1.7, 0.04, 0.01), STEEL, [0.52, 1.2, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(1.08, 0.04, 0.04, 0.01), STEEL, [0, 2.04, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(1.08, 0.04, 0.04, 0.01), STEEL, [0, 0.36, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(0.04, 1.62, 0.42, 0.01), mix(GLASS, STEEL, 0.2), [-0.5, 1.2, 0.48], [0, 1.15, 0], 1, 0, "glass"],
		[brick(0.03, 1.55, 0.03, 0.008), STEEL, [-0.68, 1.2, 0.62], [0, 1.15, 0], 1, 0, "metal"],
		[brick(0.035, 0.16, 0.03, 0.008), BRASS, [-0.62, 1.18, 0.7], [0, 1.15, 0], 1, 0, "metal"],
		[brick(0.035, 0.16, 0.03, 0.008), BRASS, [0.46, 1.18, 0.3], [0, 0, 0], 1, 0, "metal"],
		[post(0.026, 0.026, 0.035, 8), BRASS, [0.38, 0.28, 0.28], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		...[0.55, 0.95, 1.35, 1.75].map((y) => [brick(1.05, 0.025, 0.4, 0.006), mix(STEEL, WALL, 0.2), [0, y, 0.02], [0, 0, 0], 1, 0, "metal"]),
		...[-0.36, -0.12, 0.12, 0.36].flatMap((x, i) => [
			[post(0.048, 0.048, 0.16, 8), [CREAM, ACCENT, WALL2, TEAL][i], [x, 0.66, 0.08], [0, 0, 0], 1, 0, "glass"],
			[brick(0.065, 0.05, 0.01, 0), CREAM, [x, 0.66, 0.13], [0, 0, 0], 1, 0, "paper"],
			[post(0.042, 0.042, 0.14, 8), [TEAL, CREAM, ACCENT, WALL2][i], [x, 1.06, 0.08], [0, 0, 0], 1, 0, "glass"],
			[brick(0.2, 0.13, 0.14, 0.015), mix(CREAM, WOOD, 0.2), [x, 1.46, 0.06], [0, 0.1 * i, 0], 1, 0, "paper"],
			[post(0.038, 0.038, 0.12, 8), [ACCENT, TEAL, CREAM, WALL2][i], [x, 1.86, 0.06], [0, 0, 0], 1, 0, "plastic"],
		]),
		[cross(0.1), ACCENT, [0, 0.22, 0.3], [0, 0, 0], 1, 0, "enamel"],
	]),
	drip: mold(() => [
		[post(0.02, 0.02, 2.15, 8), STEEL, [0, 1.15, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.62, 0.028, 0.028, 0), STEEL, [0, 2.22, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.03, 0.03, 0.08, 8), STEEL, [0, 0.08, 0], [0, 0, 0], 1, 0, "metal"],
		...[0, 1, 2, 3, 4].flatMap((i) => {
			const a = (i / 5) * Math.PI * 2 + 0.2;
			const x = Math.cos(a) * 0.24;
			const z = Math.sin(a) * 0.24;
			return [
				[brick(0.22, 0.02, 0.03, 0.006), STEEL, [x * 0.5, 0.07, z * 0.5], [0, -a, 0], 1, 0, "metal"],
				[post(0.038, 0.038, 0.028, 8), INK, [x, 0.04, z], [Math.PI / 2, a, 0], 1, 0, "rubber"],
			];
		}),
		[ring(0.03, 0.007, Math.PI, 10, 5), STEEL, [0.28, 2.16, 0], [0, 0, Math.PI], 1, 0, "metal"],
		[pill(0.095, 0.24), mix(ACCENT, CREAM, 0.4), [0.28, 1.9, 0], [0, 0, 0], [1, 1, 0.48], 0, "plastic"],
		[brick(0.048, 0.16, 0.01, 0), CREAM, [0.28, 1.9, 0.05], [0, 0, 0], 1, 0, "paper"],
		...[0, 1, 2, 3].map((i) => [brick(0.032, 0.007, 0.008, 0), TEAL, [0.28, 1.8 + i * 0.045, 0.048], [0, 0, 0], 1, 0, "enamel"]),
		[post(0.026, 0.03, 0.13, 8), mix(GLASS, CREAM, 0.15), [0.28, 1.66, 0], [0, 0, 0], 1, 0, "glass"],
		[ball(0.016, 6, 5), ACCENT, [0.28, 1.64, 0], [0, 0, 0], 1, 0, "plastic"],
		[post(0.009, 0.009, 1.15, 6), mix(ACCENT, CREAM, 0.35), [0.28, 1.02, 0], [0, 0, 0], 1, 0, "plastic"],
		[brick(0.04, 0.055, 0.028, 0.006), STEEL, [0.28, 1.28, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.045, 0.035, 0.03, 0.006), STEEL, [0.04, 1.52, 0], [0, 0, 0], 1, 0, "metal"],
	]),
	bed: mold(() => [
		[brick(2.35, 0.08, 0.95, 0.025), STEEL, [0, 0.52, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(2.2, 0.14, 0.86, 0.04), CREAM, [0, 0.64, 0], [0, 0, 0], 1, 0, "cloth"],
		[brick(2.15, 0.02, 0.04, 0.006), mix(CREAM, STEEL, 0.2), [0, 0.72, 0.28], [0, 0, 0], 1, 0, "cloth"],
		[brick(0.48, 0.12, 0.7, 0.04), WALL, [-0.82, 0.76, 0], [0, 0, 0], 1, 0, "cloth"],
		[brick(1.15, 0.06, 0.88, 0.025), WALL2, [0.42, 0.74, 0], [0, 0, 0], 1, 0, "cloth"],
		[brick(0.08, 0.72, 0.95, 0.02), STEEL, [-1.18, 0.78, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.06, 0.42, 0.95, 0.02), STEEL, [1.18, 0.68, 0], [0, 0, 0], 1, 0, "metal"],
		...[-1, 1].flatMap((s) => [
			[brick(1.7, 0.04, 0.04, 0.01), STEEL, [0.05, 0.92, s * 0.48], [0, 0, 0], 1, 0, "metal"],
			[brick(0.04, 0.28, 0.04, 0.01), STEEL, [-0.6, 0.78, s * 0.48], [0, 0, 0], 1, 0, "metal"],
			[brick(0.04, 0.28, 0.04, 0.01), STEEL, [0.55, 0.78, s * 0.48], [0, 0, 0], 1, 0, "metal"],
		]),
		...[[-0.95, -0.38], [-0.95, 0.38], [0.95, -0.38], [0.95, 0.38]].flatMap(([x, z]) => [
			[post(0.025, 0.025, 0.42, 8), STEEL, [x, 0.28, z], [0, 0, 0], 1, 0, "metal"],
			...wheel(x, 0.06, z),
			[brick(0.05, 0.03, 0.04, 0.008), ACCENT, [x, 0.1, z], [0, 0, 0], 1, 0, "plastic"],
		]),
		[brick(0.22, 0.28, 0.02, 0.008), CREAM, [1.05, 0.95, 0.42], [0.1, 0.2, 0], 1, 0, "paper"],
	]),
	wheelchair: mold(() => [
		[brick(0.44, 0.05, 0.4, 0.02), WALL2, [0, 0.5, 0.02], [0, 0, 0], 1, 0, "cloth"],
		[brick(0.44, 0.46, 0.05, 0.02), mix(WALL2, TEAL, 0.15), [0, 0.74, -0.18], [0.12, 0, 0], 1, 0, "cloth"],
		[brick(0.04, 0.5, 0.04, 0.01), STEEL, [-0.22, 0.55, -0.16], [0.12, 0, 0], 1, 0, "metal"],
		[brick(0.04, 0.5, 0.04, 0.01), STEEL, [0.22, 0.55, -0.16], [0.12, 0, 0], 1, 0, "metal"],
		[brick(0.48, 0.04, 0.04, 0.01), STEEL, [0, 0.98, -0.22], [0, 0, 0], 1, 0, "metal"],
		...[-1, 1].flatMap((s) => [
			[ring(0.3, 0.028, Math.PI * 2, 16, 6), INK, [s * 0.26, 0.3, 0.08], [0, Math.PI / 2, 0], 1, 0, "rubber"],
			[ring(0.22, 0.012, Math.PI * 2, 14, 5), STEEL, [s * 0.26, 0.3, 0.08], [0, Math.PI / 2, 0], 1, 0, "metal"],
			[post(0.03, 0.03, 0.04, 8), STEEL, [s * 0.26, 0.3, 0.08], [0, 0, Math.PI / 2], 1, 0, "metal"],
			[post(0.055, 0.055, 0.035, 8), INK, [s * 0.16, 0.055, 0.28], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
			[brick(0.035, 0.03, 0.32, 0.01), STEEL, [s * 0.2, 0.18, 0.22], [0.4, 0, 0], 1, 0, "metal"],
			[brick(0.12, 0.025, 0.18, 0.01), STEEL, [s * 0.16, 0.16, 0.38], [0, 0, 0], 1, 0, "metal"],
			[brick(0.04, 0.035, 0.3, 0.01), STEEL, [s * 0.24, 0.64, 0.02], [0, 0, 0], 1, 0, "metal"],
		]),
	]),
	trolley: mold(() => [
		[brick(0.7, 0.85, 0.48, 0.03), mix(WALL, STEEL, 0.15), [0, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
		...[0.28, 0.5, 0.72].map((y) => [brick(0.62, 0.04, 0.04, 0.01), STEEL, [0, y, 0.25], [0, 0, 0], 1, 0, "metal"]),
		[brick(0.72, 0.04, 0.5, 0.015), STEEL, [0, 0.96, 0], [0, 0, 0], 1, 0, "metal"],
		...[[-0.26, -0.16], [0.26, -0.16], [-0.26, 0.16], [0.26, 0.16]].flatMap(([x, z]) => wheel(x, 0.05, z)),
		[post(0.04, 0.04, 0.12, 8), ACCENT, [0.15, 1.04, 0.05], [0, 0, 0], 1, 0, "glass"],
	]),
	centrifuge: mold(() => [
		[post(0.28, 0.32, 0.28, 14), mix(WALL, STEEL, 0.1), [0, 0.16, 0], [0, 0, 0], 1, 0, "enamel"],
		[dome(0.26), GLASS, [0.02, 0.3, 0.04], [-0.7, 0.2, 0], 1, 0, "glass"],
		[post(0.16, 0.16, 0.04, 12), STEEL, [0, 0.3, 0], [0, 0, 0], 1, 0, "metal"],
		...[0, 1, 2, 3].map((i) => [post(0.025, 0.025, 0.1, 6), [ACCENT, WALL2, CREAM, TEAL][i], [Math.cos(i * 1.57) * 0.1, 0.34, Math.sin(i * 1.57) * 0.1], [0, 0, 0], 1, 0, "glass"]),
	]),
	tubeRack: mold(() => [
		[brick(1.15, 0.08, 0.42, 0.02), STEEL, [0, 0.08, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(1.15, 0.08, 0.42, 0.02), STEEL, [0, 0.42, 0], [0, 0, 0], 1, 0, "metal"],
		...Array.from({ length: rich ? 24 : 12 }, (_, i) => {
			const x = -0.48 + (i % 6) * 0.19;
			const z = i < 6 || i >= 12 ? -0.1 : 0.1;
			const y = i < 12 ? 0.22 : 0.56;
			const cap = [ACCENT, WALL2, CREAM, TEAL][i % 4];
			return [post(0.028, 0.028, 0.22, 7), mix(GLASS, cap, 0.25), [x, y, z], [0, 0, 0], 1, 0, "glass"];
		}),
		...Array.from({ length: rich ? 24 : 12 }, (_, i) => {
			const x = -0.48 + (i % 6) * 0.19;
			const z = i < 6 || i >= 12 ? -0.1 : 0.1;
			const y = (i < 12 ? 0.22 : 0.56) + 0.12;
			return [post(0.03, 0.03, 0.04, 7), [ACCENT, WALL2, CREAM, TEAL][i % 4], [x, y, z], [0, 0, 0], 1, 0, "plastic"];
		}),
	]),
	incubator: mold(() => [
		[brick(0.85, 1.15, 0.7, 0.04), mix(WALL, STEEL, 0.12), [0, 0.62, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.62, 0.7, 0.04, 0.012), GLASS, [0, 0.7, 0.36], [0, 0, 0], 1, 0, "glass"],
		[brick(0.18, 0.08, 0.04, 0.01), INK, [0.22, 1.05, 0.36], [0, 0, 0], 1, 1.05, "glass"],
		[brick(0.7, 0.06, 0.55, 0.015), STEEL, [0, 1.22, 0], [0, 0, 0], 1, 0, "metal"],
	]),
	fridge: mold(() => [
		[brick(0.72, 1.7, 0.62, 0.04), WALL, [0, 0.85, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.04, 0.28, 0.04, 0.01), STEEL, [0.28, 1.15, 0.32], [0, 0, 0], 1, 0, "metal"],
		[brick(0.04, 0.22, 0.04, 0.01), STEEL, [0.28, 0.55, 0.32], [0, 0, 0], 1, 0, "metal"],
		[post(0.06, 0.06, 0.03, 10), CREAM, [-0.18, 1.45, 0.32], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
		[brick(0.02, 0.08, 0.01, 0), ACCENT, [-0.18, 1.45, 0.34], [0, 0, 0], 1, 0, "enamel"],
	]),
	cooler: mold(() => [
		[brick(0.38, 1.15, 0.38, 0.03), WALL2, [0, 0.58, 0], [0, 0, 0], 1, 0, "enamel"],
		[post(0.14, 0.16, 0.42, 12), GLASS, [0, 1.32, 0], [0, 0, 0], 1, 0, "glass"],
		[post(0.12, 0.12, 0.28, 12), mix(WALL2, CREAM, 0.3), [0, 1.28, 0], [0, 0, 0], 1, 0, "water"],
		[brick(0.08, 0.04, 0.06, 0.01), STEEL, [0.12, 0.85, 0.18], [0, 0, 0], 1, 0, "metal"],
	]),
	sanitiser: mold(() => [
		[brick(0.12, 0.22, 0.08, 0.02), WALL, [0, 1.15, 0], [0, 0, 0], 1, 0, "plastic"],
		[post(0.025, 0.03, 0.08, 8), GLASS, [0, 1.02, 0.02], [0, 0, 0], 1, 0, "glass"],
		[brick(0.04, 0.03, 0.06, 0.008), STEEL, [0, 1.22, 0.05], [0, 0, 0], 1, 0, "metal"],
	]),
	clock: mold(() => [
		[post(0.22, 0.22, 0.05, 16), CREAM, [0, 0, 0], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
		[ring(0.22, 0.018, Math.PI * 2, 16, 6), TEAL, [0, 0, 0.02], [0, 0, 0], 1, 0, "metal"],
		[brick(0.015, 0.12, 0.015, 0), INK, [0, 0.04, 0.03], [0, 0, 0.4], 1, 0, "metal"],
		[brick(0.015, 0.09, 0.015, 0), ACCENT, [0.03, 0, 0.03], [0, 0, -1.1], 1, 0, "metal"],
	]),
	plant: mold(() => [
		[lathe([[0, 0], [0.16, 0], [0.18, 0.04], [0.15, 0.22], [0.12, 0.24], [0, 0.22]], 12), mix(WOOD, WALL, 0.15), [0, 0, 0], [0, 0, 0], 1, 0, "stone"],
		[ball(0.16, 8, 6), LEAF[1], [0.02, 0.38, 0], [0, 0, 0], [1.1, 0.8, 1], 0, "leaf"],
		[ball(0.12, 7, 5), LEAF[2], [-0.08, 0.48, 0.04], [0, 0, 0], 1, 0, "leaf"],
		[ball(0.1, 7, 5), LEAF[0], [0.1, 0.46, -0.05], [0, 0, 0], 1, 0, "leaf"],
	]),
	ambulance: mold(() => [
		[brick(2.6, 0.12, 1.15, 0.03), INK, [0, 0.28, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(1.7, 1.05, 1.2, 0.05), CREAM, [-0.35, 0.9, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.85, 0.85, 1.18, 0.05), CREAM, [0.85, 0.8, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 0.4, 1.05, 0.02), GLASS, [1.22, 1.05, 0], [0, 0, -0.35], 1, 0, "glass"],
		[brick(2.55, 0.08, 1.22, 0.02), ACCENT, [0, 0.62, 0], [0, 0, 0], 1, 0, "enamel"],
		[cross(0.16), ACCENT, [-0.3, 1.05, 0.62], [0, 0, 0], 1, 0, "enamel"],
		[pill(0.05, 0.18), ACCENT, [0.1, 1.48, 0], [0, 0, Math.PI / 2], 1, 2.1, "glass"],
		...[-0.85, 0.9].flatMap((x) => [-0.58, 0.58].map((z) => [post(0.26, 0.26, 0.16, 12), INK, [x, 0.26, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"])),
	]),
});

/** Kept close to the old size: scenes.js puts it on a table at scale 0.3, y = 0.86. */
export const microscope = mold(() => [
	[brick(1.48, 0.14, 1.08, 0.05), CREAM, [0, 0.09, 0], [0, 0, 0], 1, 0, "enamel"],
	[brick(1.28, 0.035, 0.88, 0.015), mix(STEEL, INK, 0.2), [0, 0.18, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.22, 1.15, 0.28, 0.05), CREAM, [0.52, 0.82, 0], [0, 0, 0.18], 1, 0, "enamel"],
	[brick(0.18, 0.85, 0.22, 0.04), mix(CREAM, WALL2, 0.12), [0.38, 1.72, 0], [0, 0, -0.35], 1, 0, "enamel"],
	[brick(0.92, 0.06, 0.78, 0.02), TEAL, [-0.14, 0.86, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.38, 0.015, 0.26, 0), mix(GLASS, CREAM, 0.3), [-0.22, 0.9, 0], [0, 0, 0], 1, 0, "glass"],
	[brick(0.1, 0.025, 0.035, 0.006), STEEL, [-0.4, 0.92, 0.1], [0, 0.2, 0], 1, 0, "metal"],
	[brick(0.1, 0.025, 0.035, 0.006), STEEL, [-0.05, 0.92, -0.1], [0, -0.15, 0], 1, 0, "metal"],
	[post(0.14, 0.15, 0.1, 14), STEEL, [-0.22, 1.05, 0], [0, 0, 0], 1, 0, "metal"],
	...[0, 1, 2].map((i) => [post(0.032, 0.042, 0.18, 8), i === 1 ? TEAL : mix(STEEL, CREAM, 0.2), [-0.22 + Math.cos(i * 2.09) * 0.11, 1.18, Math.sin(i * 2.09) * 0.11], [0.55, i * 2.09, 0], 1, 0, "metal"]),
	[post(0.13, 0.15, 0.72, 16), WALL2, [-0.24, 1.62, 0], [0, 0, 0.28], 1, 0, "enamel"],
	[post(0.1, 0.14, 0.16, 12), TEAL, [-0.4, 2.08, 0], [0, 0, 0.28], 1, 0, "enamel"],
	[brick(0.08, 0.08, 0.22, 0.02), TEAL, [-0.48, 2.22, 0], [0.15, 0, 0.2], 1, 0, "enamel"],
	[post(0.055, 0.07, 0.2, 10), INK, [-0.58, 2.32, 0.09], [0.55, 0, 0.15], 1, 0, "rubber"],
	[post(0.055, 0.07, 0.2, 10), INK, [-0.58, 2.32, -0.09], [0.55, 0, 0.15], 1, 0, "rubber"],
	[post(0.035, 0.035, 0.04, 8), GLASS, [-0.66, 2.4, 0.09], [0.55, 0, 0.15], 1, 0, "glass"],
	[post(0.035, 0.035, 0.04, 8), GLASS, [-0.66, 2.4, -0.09], [0.55, 0, 0.15], 1, 0, "glass"],
	[post(0.12, 0.12, 0.07, 12), STEEL, [0.5, 1.12, 0.26], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[post(0.12, 0.12, 0.07, 12), STEEL, [0.5, 1.12, -0.26], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[ring(0.12, 0.012, Math.PI * 2, 12, 5), mix(STEEL, INK, 0.2), [0.5, 1.12, 0.3], [0, 0, 0], 1, 0, "metal"],
	[ring(0.12, 0.012, Math.PI * 2, 12, 5), mix(STEEL, INK, 0.2), [0.5, 1.12, -0.3], [0, 0, 0], 1, 0, "metal"],
	[post(0.035, 0.035, 0.16, 8), STEEL, [-0.08, 1.0, 0], [0, 0, 0.1], 1, 0, "metal"],
	[post(0.15, 0.15, 0.06, 12), "#ffe2b0", [-0.22, 0.24, 0], [0, 0, 0], 1, 1.15, "glass"],
	[brick(0.16, 0.05, 0.1, 0.012), INK, [0.55, 0.26, 0.34], [0, 0, 0], 1, 0, "plastic"],
	[brick(0.04, 0.03, 0.04, 0.008), ACCENT, [0.62, 0.28, 0.34], [0, 0, 0], 1, 0, "plastic"],
]);
