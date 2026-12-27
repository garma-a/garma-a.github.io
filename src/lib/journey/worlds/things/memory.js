import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, lathe, mold, post, ring } from "../mold.js";

/* A real data centre: rows of black cabinets on a raised floor, cable trays above them, a white wall of
   sheet metal behind, and what the technicians left next to the machines. */

const BLACK = "#1d1f21";
const COAT = "#2a2d30";
const GREY = "#6f7478";
const STEEL = "#9a9fa3";
const LIGHT_GREY = "#c4c7c9";
const WHITE = "#d9dad6";
const INK = "#121315";
const YELLOW = "#c9a02e";
const ORANGE = "#c8622a";
const GREEN = "#59d98a";
const AMBER = "#ffb347";
const CABLE = ["#c9b23a", "#3f6f9a", "#8a8f94", "#b85a34", "#2f3236"];
const flat = [0, 0, 0];

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const tube = (points, r, color, steps = 10) => [new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), steps, r, 5), color, [0, 0, 0], [0, 0, 0], 1, 0, "rubber"];

/** Width of one cabinet, and how high it is. */
const WIDE = 0.78;
const HIGH = 2.24;
const UNIT = 0.0445 * 2;

/** What sits in a cabinet, from the bottom to the top: servers, disks, switches and empty places. */
const units = (seed, x, rich) => {
	const parts = [];
	const rows = rich ? 22 : 9;
	const step = (HIGH - 0.22) / rows;
	const free = 3 + Math.floor(dice(seed * 3.1) * (rich ? 15 : 6));
	for (let i = 0; i < rows; i++) {
		const y = 0.15 + (i + 0.5) * step;
		const luck = dice(seed * 7.3 + i * 3.7);
		if (i === free || luck < 0.05) continue;
		const kind = i > rows - 4 ? "switch" : luck > 0.62 ? "disks" : "server";
		const tone = kind === "switch" ? "#23282c" : mix("#3a3e42", "#5d6266", dice(i + seed) * 0.7);
		parts.push([brick(WIDE - 0.13, step * 0.9, 0.03, 0), tone, [x, y, 0.47], flat, 1, 0, "metal"]);
		if (rich && kind === "disks") for (let k = 0; k < 6; k++) parts.push([brick(0.088, step * 0.68, 0.014, 0), k % 5 === 2 ? "#4a4f54" : "#2b2e31", [x - 0.25 + k * 0.1, y, 0.49], flat, 1, 0, "metal"]);
		if (rich && kind === "server") {
			parts.push([brick(0.4, step * 0.42, 0.01, 0), INK, [x - 0.04, y, 0.487], flat, 1, 0, "plastic"]);
			for (const s of [-1, 1]) parts.push([brick(0.022, step * 0.74, 0.03, 0), STEEL, [x + s * 0.3, y, 0.496], flat, 1, 0, "metal"]);
		}
		if (rich && kind === "switch") for (let k = 0; k < 9; k++) parts.push([brick(0.04, step * 0.4, 0.02, 0), dice(k + i * 9 + seed) > 0.5 ? CABLE[(i + k) % 4] : INK, [x - 0.24 + k * 0.053, y - 0.008, 0.488], flat, 1, 0, "plastic"]);
		// Nearly all of them are green. One lamp in a while asks for somebody.
		const lamps = rich ? 2 : 1;
		for (let k = 0; k < lamps; k++) {
			const glow = dice(i * 5.1 + k * 3 + seed);
			if (glow > 0.3) parts.push([brick(0.013, 0.013, 0.008, 0), glow > 0.93 ? AMBER : GREEN, [x + 0.262 - k * 0.03, y + step * 0.2, 0.492], flat, 1, glow > 0.93 ? 1.6 : 1.1]);
		}
	}
	return parts;
};

/** One cabinet: posts, sides, a door of fine mesh. `door` is how far it stands open. */
const cabinet = (seed, x, rich, door = 0) => {
	const w = WIDE - 0.02;
	const parts = [
		[brick(w, 0.1, 1.06, 0), INK, [x, 0.05, 0], flat, 1, 0, "metal"],
		[brick(w, 0.05, 1.08, 0.008), COAT, [x, HIGH + 0.01, 0], flat, 1, 0, "enamel"],
		[brick(w - 0.02, HIGH - 0.1, 0.9, 0), INK, [x, HIGH / 2 + 0.04, -0.06], flat, 1, 0, "plastic"],
		...[-1, 1].map((s) => [brick(0.035, HIGH, 1.08, 0.006), COAT, [x + s * (w / 2 - 0.017), HIGH / 2, 0], flat, 1, 0, "enamel"]),
		...units(seed, x, rich),
	];
	if (rich) {
		// A bundle of cables runs down at the side, and every patch cable ends in it.
		parts.push(tube([[x - 0.31, HIGH - 0.1, 0.5], [x - 0.33, 1.5, 0.53], [x - 0.31, 0.7, 0.52], [x - 0.32, 0.16, 0.5]], 0.018, CABLE[Math.floor(dice(seed) * 3)], 8));
		for (let k = 0; k < 3; k++) {
			const y = HIGH - 0.24 - k * 0.12;
			parts.push(tube([[x - 0.12 + k * 0.14, y, 0.5], [x - 0.16 + k * 0.05, y - 0.13 - k * 0.04, 0.565], [x - 0.31, y - 0.2 - k * 0.1, 0.525]], 0.007, CABLE[(k + Math.floor(seed)) % 4], 6));
		}
		parts.push([brick(0.16, 0.04, 0.006, 0), WHITE, [x, HIGH - 0.06, 0.545], flat, 1, 0, "paper"]);
	}
	if (door) {
		const [cos, sin] = [Math.cos(door), Math.sin(door)];
		const on = (dx, y, dz = 0) => [x + w / 2 - dx * cos - dz * sin, y, 0.55 + dx * sin - dz * cos];
		parts.push(
			...[0.02, w - 0.02].map((dx) => [brick(0.05, HIGH - 0.12, 0.025, 0.004), COAT, on(dx, HIGH / 2 + 0.04), [0, door, 0], 1, 0, "enamel"]),
			...[0.12, HIGH - 0.02].map((y) => [brick(w - 0.04, 0.05, 0.025, 0.004), COAT, on(w / 2, y), [0, door, 0], 1, 0, "enamel"]),
			[brick(w - 0.08, HIGH - 0.18, 0.008, 0), "#2f3235", on(w / 2, HIGH / 2 + 0.04), [0, door, 0], 1, 0, "metal"],
			[brick(0.03, 0.2, 0.04, 0.006), STEEL, on(w - 0.05, 1.12, -0.03), [0, door, 0], 1, 0, "metal"]
		);
	}
	return parts;
};

/** Three cabinets next to each other, on a plinth. */
const bay = (seed, rich, open = 0) => [
	...[-1, 0, 1].flatMap((k) => cabinet(seed + k * 1.7, k * WIDE, rich, open && k === 0 ? open : 0)),
	[brick(WIDE * 3, 0.012, 0.07, 0), YELLOW, [0, 0.012, 0.78], flat, 1, 0, "enamel"],
];

/** Cabinets of the row behind. Only their fronts and lamps can be seen. */
const back = (seed) => [
	[brick(WIDE * 3, HIGH, 1.06, 0.01), BLACK, [0, HIGH / 2, 0], flat, 1, 0, "enamel"],
	...[-1, 0, 1].flatMap((k) => [
		[brick(WIDE - 0.1, HIGH - 0.2, 0.012, 0), "#303438", [k * WIDE, HIGH / 2, 0.535], flat, 1, 0, "metal"],
		[brick(0.02, 0.18, 0.03, 0), STEEL, [k * WIDE + 0.29, 1.12, 0.55], flat, 1, 0, "metal"],
		...Array.from({ length: 5 }, (_, i) => [brick(0.016, 0.016, 0.006, 0), dice(seed + i * 3 + k) > 0.9 ? AMBER : GREEN, [k * WIDE + 0.2 - dice(i + k * 3 + seed) * 0.4, 0.3 + i * 0.4, 0.545], flat, 1, 1.1]),
	]),
];

const floorStrip = (wide, rich) => {
	const parts = [[brick(wide, 0.05, 22.4, 0.008), "#74777a", [0, 0.025, 0], [0, 0, 0], 1, 0, "concrete"]];
	const cell = rich ? 0.6 : 0.9;
	const cols = Math.floor((wide - 0.1) / cell);
	const rows = Math.round(22 / cell);
	const deep = 22 / rows;
	const x0 = -((cols - 1) * cell) / 2;
	const z0 = -((rows - 1) * deep) / 2;
	for (let i = 0; i < cols; i++) {
		for (let k = 0; k < rows; k++) {
			const x = x0 + i * cell;
			const z = z0 + k * deep;
			parts.push([brick(cell - 0.04, 0.016, deep - 0.04, 0.004), mix("#a3a6a7", "#8b8e90", dice(i * 5 + k) * 0.2), [x, 0.055, z], [0, 0, 0], 1, 0, "concrete"]);
			if (rich && (i + k) % 3 === 0) {
				parts.push([brick(0.08, 0.008, 0.08, 0), INK, [x - 0.12, 0.066, z], [0, 0, 0], 1, 0, "plastic"]);
				parts.push([brick(0.08, 0.008, 0.08, 0), INK, [x + 0.12, 0.066, z + 0.1], [0, 0, 0], 1, 0, "plastic"]);
			}
		}
	}
	parts.push([brick(0.08, 0.012, 22.2, 0), YELLOW, [wide / 2 - 0.12, 0.068, 0], [0, 0, 0], 1, 0, "enamel"]);
	parts.push([brick(0.08, 0.012, 22.2, 0), YELLOW, [-wide / 2 + 0.12, 0.068, 0], [0, 0, 0], 1, 0, "enamel"]);
	return parts;
};

export const casts = (rich) => ({
	floorDesk: mold(() => floorStrip(1.7, rich)),
	floorPhone: mold(() => floorStrip(0.9, false)),
	bayA: mold(() => bay(1, rich)),
	bayB: mold(() => bay(4, rich)),
	bayOpen: mold(() => bay(8, rich, 1.9)),
	back: mold(() => back(3)),
	/** The end of a cold aisle: a frame of aluminium with two sliding doors of glass. */
	aisle: mold(() => [
		...[-0.86, 0.86].map((x) => [brick(0.08, 2.3, 0.1, 0.008), LIGHT_GREY, [x, 1.15, 0], flat, 1, 0, "metal"]),
		[brick(1.8, 0.16, 0.12, 0.01), LIGHT_GREY, [0, 2.3, 0], flat, 1, 0, "metal"],
		[brick(1.64, 0.04, 0.1, 0), GREY, [0, 0.02, 0], flat, 1, 0, "metal"],
		...[-0.41, 0.41].flatMap((x) => [
			[brick(0.76, 2.12, 0.02, 0), "#3e5a66", [x, 1.12, 0], flat, 1, 0, "glass"],
			[brick(0.04, 2.14, 0.045, 0), STEEL, [x + Math.sign(x) * 0.38, 1.12, 0], flat, 1, 0, "metal"],
			[brick(0.04, 2.14, 0.045, 0), STEEL, [x - Math.sign(x) * 0.38, 1.12, 0], flat, 1, 0, "metal"],
			[brick(0.02, 0.4, 0.05, 0.004), INK, [x - Math.sign(x) * 0.31, 1.1, 0.03], flat, 1, 0, "metal"],
		]),
		[brick(0.3, 0.09, 0.01, 0), WHITE, [0, 2.3, 0.065], flat, 1, 0, "paper"],
		[brick(1.1, 0.03, 0.03, 0), "#e9f4ff", [0, 2.18, 0.06], flat, 1, 1.3],
	]),
	/** A cooling unit as high as the cabinets, with a grille and a small display. */
	cooler: mold(() => [
		[brick(1.25, 2.1, 0.86, 0.02), "#c9cbc9", [0, 1.07, 0], flat, 1, 0, "enamel"],
		[brick(1.27, 0.08, 0.88, 0.01), GREY, [0, 0.04, 0], flat, 1, 0, "metal"],
		[brick(0.008, 1.94, 0.01, 0), INK, [0, 1.08, 0.432], flat, 1, 0, "plastic"],
		...Array.from({ length: rich ? 15 : 8 }, (_, i) => [brick(1.08, 0.022, 0.03, 0), "#8f9395", [0, 1.35 + (i / (rich ? 15 : 8)) * 0.62, 0.436], [0.5, 0, 0], 1, 0, "metal"]),
		[brick(0.24, 0.16, 0.012, 0), INK, [0.36, 1.12, 0.434], flat, 1, 0, "glass"],
		[brick(0.12, 0.05, 0.004, 0), GREEN, [0.36, 1.14, 0.442], flat, 1, 0.9],
		[brick(0.03, 0.26, 0.04, 0.006), STEEL, [-0.06, 0.98, 0.45], flat, 1, 0, "metal"],
		[brick(0.03, 0.26, 0.04, 0.006), STEEL, [0.06, 0.98, 0.45], flat, 1, 0, "metal"],
		...[-0.3, -0.14].map((x) => [post(0.05, 0.05, 1.1, 10), STEEL, [x, 2.65, -0.2], flat, 1, 0, "metal"]),
	]),
	/** Cable trays above a row, 11 m long, hung from the ceiling. */
	tray: mold(() => [
		...[-0.2, 0.2].map((x) => [brick(0.025, 0.09, 11, 0), LIGHT_GREY, [x, 2.86, 0], flat, 1, 0, "metal"]),
		...Array.from({ length: rich ? 22 : 10 }, (_, i, n = rich ? 22 : 10) => [brick(0.4, 0.018, 0.03, 0), LIGHT_GREY, [0, 2.82, ((i + 0.5) / n - 0.5) * 11], flat, 1, 0, "metal"]),
		...[-4.4, -1.5, 1.5, 4.4].flatMap((z) => [-0.2, 0.2].map((x) => [post(0.009, 0.009, 3.6, 5), STEEL, [x, 4.66, z], flat, 1, 0, "metal"])),
		...CABLE.slice(0, rich ? 5 : 2).map((ink, i) => tube(Array.from({ length: 7 }, (_, k) => [-0.13 + i * 0.065 + Math.sin(k * 2.1 + i * 1.7) * 0.02, 2.86 + (i % 2) * 0.025, (k / 6 - 0.5) * 11]), 0.024, ink, 18)),
	]),
	/** A frame of the hall: two columns and the girder over the road, with long lamps below it. */
	frame: (half) => mold([
		...[-1, 1].flatMap((s) => [
			[brick(0.26, 6.2, 0.03, 0), GREY, [s * half, 3.1, 0.12], flat, 1, 0, "enamel"],
			[brick(0.26, 6.2, 0.03, 0), GREY, [s * half, 3.1, -0.12], flat, 1, 0, "enamel"],
			[brick(0.03, 6.2, 0.22, 0), "#5f6468", [s * half, 3.1, 0], flat, 1, 0, "enamel"],
			[brick(0.5, 0.03, 0.46, 0), STEEL, [s * half, 0.015, 0], flat, 1, 0, "metal"],
			[brick(0.02, 1.1, 0.27, 0), YELLOW, [s * (half - 0.14), 0.62, 0], flat, 1, 0, "enamel"],
		]),
		...[5.95, 6.45].map((y) => [brick(half * 2, 0.07, 0.16, 0), GREY, [0, y, 0], flat, 1, 0, "enamel"]),
		...Array.from({ length: 14 }, (_, i) => [brick(0.05, 0.62, 0.05, 0), "#5f6468", [((i + 0.5) / 14 - 0.5) * half * 2, 6.2, 0], [0, 0, i % 2 ? 0.75 : -0.75], 1, 0, "enamel"]),
	]),
	/** A lamp as long as three people, on two wires. */
	light: mold(() => [
		[brick(0.2, 0.07, 3.4, 0), LIGHT_GREY, [0, 5.35, 0], flat, 1, 0, "enamel"],
		[brick(0.15, 0.02, 3.3, 0), "#f1f7ff", [0, 5.31, 0], flat, 1, 2.1],
		...[-1.3, 1.3].map((z) => [post(0.006, 0.006, 0.8, 4), STEEL, [0, 5.78, z], flat, 1, 0, "metal"]),
	]),
	/** 11 m of wall: sheet metal with ribs, a skirting, and pipes that run along it. */
	wall: mold(() => [
		[brick(0.12, 6.3, 11, 0), "#b9bcba", [0, 3.15, 0], flat, 1, 0, "plaster"],
		...Array.from({ length: rich ? 18 : 8 }, (_, i, n = rich ? 18 : 8) => [brick(0.05, 6.3, 0.09, 0), "#a6aaa9", [-0.08, 3.15, ((i + 0.5) / n - 0.5) * 11], flat, 1, 0, "enamel"]),
		[brick(0.08, 0.36, 11, 0), "#54585b", [-0.1, 0.18, 0], flat, 1, 0, "concrete"],
		[post(0.11, 0.11, 11, 10), "#3f6f9a", [-0.3, 4.5, 0], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
		[post(0.11, 0.11, 11, 10), "#a4482e", [-0.3, 4.82, 0], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
		...[-3.6, 0, 3.6].map((z) => [brick(0.34, 0.7, 0.05, 0), STEEL, [-0.2, 4.66, z], flat, 1, 0, "metal"]),
	]),
	openTile: mold(() => [
		[brick(0.6, 0.012, 0.6, 0), INK, [0, 0.076, 0], flat, 1, 0, "plastic"],
		[brick(0.58, 0.035, 0.58, 0.004), LIGHT_GREY, [0.72, 0.25, 0.1], [0, 0.2, 1.05], 1, 0, "metal"],
		tube([[-0.2, 0.08, -0.28], [-0.05, 0.12, 0], [0.12, 0.08, 0.28]], 0.022, CABLE[0]),
		tube([[0.2, 0.08, -0.28], [0.05, 0.13, 0.05], [-0.1, 0.08, 0.28]], 0.02, CABLE[1]),
		// The handle with two suction cups that lifts a tile.
		...[-0.1, 0.1].map((x) => [post(0.06, 0.07, 0.03, 14), INK, [-0.55 + x, 0.09, 0.3], flat, 1, 0, "rubber"]),
		[brick(0.24, 0.03, 0.03, 0.006), ORANGE, [-0.55, 0.16, 0.3], flat, 1, 0, "enamel"],
	]),
	/** A trolley with a screen and a keyboard, for the machine that does not answer any more. */
	cart: mold(() => [
		...[0.2, 0.92].map((y) => [brick(0.62, 0.03, 0.5, 0.006), LIGHT_GREY, [0, y, 0], flat, 1, 0, "metal"]),
		...[-0.29, 0.29].flatMap((x) => [-0.23, 0.23].flatMap((z) => [
			[post(0.014, 0.014, 0.86, 8), STEEL, [x, 0.5, z], flat, 1, 0, "metal"],
			[post(0.045, 0.045, 0.03, 12), INK, [x, 0.045, z], [0, 0, Math.PI / 2], 1, 0, "rubber"],
		])),
		[brick(0.4, 0.02, 0.15, 0.004), INK, [0, 0.95, 0.13], flat, 1, 0, "plastic"],
		[post(0.02, 0.02, 0.24, 8), INK, [0, 1.05, -0.12], flat, 1, 0, "metal"],
		[brick(0.5, 0.31, 0.03, 0.006), INK, [0, 1.28, -0.1], [-0.08, 0, 0], 1, 0, "plastic"],
		[brick(0.46, 0.27, 0.004, 0), "#10312a", [0, 1.281, -0.083], [-0.08, 0, 0], 1, 0.9],
		...Array.from({ length: 6 }, (_, i) => [brick(0.12 + dice(i) * 0.2, 0.012, 0.002, 0), GREEN, [-0.13 + dice(i) * 0.05, 1.37 - i * 0.034, -0.079 - i * 0.0026], [-0.08, 0, 0], 1, 1]),
		[brick(0.3, 0.16, 0.34, 0.01), "#8a6a48", [-0.08, 0.3, 0], [0, 0.1, 0], 1, 0, "paper"],
		tube([[0.3, 0.9, -0.1], [0.42, 0.5, 0.05], [0.36, 0.05, 0.3], [0.7, 0.02, 0.5]], 0.009, INK),
	]),
	/** A ladder with a platform. */
	ladder: mold(() => [
		...[-0.24, 0.24].flatMap((x) => [
			[brick(0.03, 1.75, 0.07, 0), LIGHT_GREY, [x, 0.84, 0.22], [-0.27, 0, 0], 1, 0, "metal"],
			[brick(0.03, 1.72, 0.04, 0), STEEL, [x, 0.83, -0.28], [0.17, 0, 0], 1, 0, "metal"],
			[brick(0.05, 0.05, 0.1, 0.008), INK, [x, 0.025, 0.46], flat, 1, 0, "rubber"],
			[brick(0.05, 0.05, 0.08, 0.008), INK, [x, 0.025, -0.43], flat, 1, 0, "rubber"],
			[brick(0.025, 0.5, 0.025, 0), LIGHT_GREY, [x, 1.92, -0.14], flat, 1, 0, "metal"],
		]),
		...[0.3, 0.58, 0.86, 1.14, 1.42].map((y) => [brick(0.46, 0.022, 0.09, 0), STEEL, [0, y, 0.38 - y * 0.27], flat, 1, 0, "metal"]),
		[brick(0.5, 0.03, 0.26, 0), STEEL, [0, 1.68, -0.06], flat, 1, 0, "metal"],
		[brick(0.5, 0.025, 0.025, 0), LIGHT_GREY, [0, 2.17, -0.14], flat, 1, 0, "metal"],
	]),
	/** New machines in their boxes on a pallet, and one that is unpacked already. */
	boxes: mold(() => [
		...[-0.38, 0, 0.38].map((z) => [brick(1.1, 0.09, 0.1, 0), "#9a7850", [0, 0.045, z], flat, 1, 0, "wood"]),
		...[-0.42, -0.14, 0.14, 0.42].map((x) => [brick(0.2, 0.02, 0.86, 0), "#a98459", [x, 0.1, 0], flat, 1, 0, "wood"]),
		...[[0, 0.24, 0, 0.02], [0.02, 0.5, 0.01, -0.03], [-0.04, 0.76, 0, 0.06]].flatMap(([x, y, z, turn]) => [
			[brick(0.92, 0.25, 0.7, 0.008), "#a5814f", [x, y, z], [0, turn, 0], 1, 0, "paper"],
			[brick(0.06, 0.254, 0.704, 0), "#c2a477", [x, y, z], [0, turn, 0], 1, 0, "paper"],
			[brick(0.2, 0.1, 0.004, 0), WHITE, [x - 0.26, y, z + 0.352], [0, turn, 0], 1, 0, "paper"],
		]),
		[brick(0.66, 0.09, 0.5, 0.004), "#3a3e42", [0.05, 0.94, 0.02], [0, 0.22, 0], 1, 0, "metal"],
		[brick(0.4, 0.04, 0.01, 0), INK, [0.11, 0.94, 0.272], [0, 0.22, 0], 1, 0, "plastic"],
	]),
	extinguisher: mold(() => [
		[lathe([[0.001, 0], [0.085, 0], [0.09, 0.03], [0.09, 0.42], [0.07, 0.5], [0.03, 0.53], [0.028, 0.57], [0.001, 0.57]], 18), "#a8281e", [0, 0.03, 0], flat, 1, 0, "enamel"],
		[brick(0.05, 0.05, 0.05, 0.006), STEEL, [0, 0.62, 0], flat, 1, 0, "metal"],
		[brick(0.03, 0.02, 0.16, 0.004), INK, [0, 0.67, 0.04], [-0.25, 0, 0], 1, 0, "metal"],
		tube([[0, 0.62, 0.02], [0.1, 0.6, 0.05], [0.12, 0.4, 0.06], [0.11, 0.2, 0.05]], 0.011, INK),
		[brick(0.11, 0.16, 0.004, 0), WHITE, [0, 0.3, 0.089], flat, 1, 0, "paper"],
	]),
	stand: mold(() => [
		[post(0.2, 0.22, 0.03, 20), GREY, [0, 0.015, 0], flat, 1, 0, "metal"],
		[post(0.018, 0.018, 1.2, 8), STEEL, [0, 0.62, 0], flat, 1, 0, "metal"],
		[brick(0.34, 0.24, 0.012, 0), YELLOW, [0, 1.3, 0.01], flat, 1, 0, "enamel"],
		[brick(0.05, 0.1, 0.006, 0), INK, [0, 1.32, 0.018], flat, 1, 0, "enamel"],
		[brick(0.05, 0.025, 0.006, 0), INK, [0, 1.245, 0.018], flat, 1, 0, "enamel"],
	]),
});

/** One bay with an open door, for the people who work on it, see scenes.js. 2.34 wide, 2.27 high. */
export const server = mold(() => bay(8, true, 1.9));

/** A workbench of steel with a blue mat, tools in a box, and a lamp on an arm. The top is 0.96 high. */
export const table = mold(() => [
	[brick(1.9, 0.045, 0.78, 0.008), "#b08c62", [0, 0.935, 0], flat, 1, 0, "wood"],
	[brick(1.2, 0.006, 0.6, 0), "#35607a", [0, 0.961, 0.03], flat, 1, 0, "rubber"],
	...[-0.88, 0.88].flatMap((x) => [
		...[-0.32, 0.32].map((z) => [brick(0.05, 0.92, 0.05, 0.004), GREY, [x, 0.46, z], flat, 1, 0, "enamel"]),
		[brick(0.04, 0.04, 0.6, 0), GREY, [x, 0.2, 0], flat, 1, 0, "enamel"],
	]),
	[brick(1.72, 0.03, 0.6, 0.004), STEEL, [0, 0.24, 0], flat, 1, 0, "metal"],
	[brick(0.5, 0.3, 0.42, 0.01), "#8a6a48", [-0.5, 0.41, 0], [0, 0.1, 0], 1, 0, "paper"],
	[brick(0.4, 0.09, 0.45, 0.004), "#4a4e52", [0.35, 0.3, 0], flat, 1, 0, "metal"],
	[brick(0.4, 0.09, 0.45, 0.004), "#5a5e62", [0.37, 0.395, 0.01], [0, 0.04, 0], 1, 0, "metal"],
	// Drawers for screws, with a small label on each.
	[brick(0.4, 0.34, 0.18, 0.006), "#3a4a56", [0.72, 1.13, -0.27], flat, 1, 0, "plastic"],
	...Array.from({ length: 12 }, (_, i) => [brick(0.11, 0.07, 0.02, 0.003), i % 5 ? "#9fb4bd" : ORANGE, [0.6 + (i % 3) * 0.12, 1.01 + Math.floor(i / 3) * 0.08, -0.175], flat, 1, 0, "plastic"]),
	// Two screwdrivers and a roll of tape.
	...[0, 1].flatMap((i) => [
		[post(0.014, 0.012, 0.1, 8), i ? YELLOW : "#a4342a", [0.72, 0.978, 0.1 + i * 0.07], [0, 0.3 + i * 0.2, Math.PI / 2], 1, 0, "plastic"],
		[post(0.004, 0.004, 0.14, 6), STEEL, [0.84, 0.975, 0.066 + i * 0.05], [0, 0.3 + i * 0.2, Math.PI / 2], 1, 0, "metal"],
	]),
	[ring(0.045, 0.016, Math.PI * 2, 18, 6), INK, [0.55, 0.972, 0.27], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
	[post(0.05, 0.06, 0.03, 16), INK, [-0.82, 0.972, -0.28], flat, 1, 0, "metal"],
	[post(0.01, 0.01, 0.5, 8), STEEL, [-0.78, 1.22, -0.27], [0, 0, -0.17], 1, 0, "metal"],
	[post(0.01, 0.01, 0.5, 8), STEEL, [-0.53, 1.53, -0.2], [0.25, 0, -1.15], 1, 0, "metal"],
	[lathe([[0.02, 0.09], [0.035, 0.07], [0.09, 0], [0.082, 0]], 18), COAT, [-0.3, 1.57, -0.14], [0.2, 0, 0], 1, 0, "enamel"],
	[ball(0.04, 10, 6), "#fff1d8", [-0.3, 1.585, -0.14], flat, 1, 1.6],
]);

/** An open server: fans, two heat sinks, and the memory, twelve sticks of it. 0.9 wide, stands on y = 0. */
export const board = mold(() => [
	[brick(0.92, 0.012, 0.62, 0), "#8d9296", [0, 0.012, 0], flat, 1, 0, "metal"],
	...[-0.455, 0.455].map((x) => [brick(0.012, 0.1, 0.62, 0), "#a2a7ab", [x, 0.06, 0], flat, 1, 0, "metal"]),
	[brick(0.92, 0.1, 0.012, 0), "#a2a7ab", [0, 0.06, -0.305], flat, 1, 0, "metal"],
	[brick(0.92, 0.1, 0.03, 0.004), "#33373a", [0, 0.06, 0.305], flat, 1, 0, "metal"],
	...Array.from({ length: 6 }, (_, i) => [brick(0.12, 0.07, 0.01, 0), i === 4 ? "#6a6f73" : "#232628", [-0.35 + i * 0.13, 0.06, 0.323], flat, 1, 0, "metal"]),
	[brick(0.86, 0.006, 0.44, 0), "#2c5a44", [0, 0.022, -0.06], flat, 1, 0, "plastic"],
	...Array.from({ length: 5 }, (_, i) => [
		[brick(0.15, 0.09, 0.05, 0.004), INK, [-0.34 + i * 0.17, 0.065, 0.21], flat, 1, 0, "plastic"],
		[ring(0.036, 0.004, Math.PI * 2, 16, 5), STEEL, [-0.34 + i * 0.17, 0.065, 0.237], flat, 1, 0, "metal"],
	]).flat(),
	...[-0.2, 0.2].flatMap((x) => [
		[brick(0.13, 0.02, 0.15, 0), "#b5763e", [x, 0.035, -0.04], flat, 1, 0, "metal"],
		...Array.from({ length: 11 }, (_, i) => [brick(0.004, 0.055, 0.15, 0), "#c3c8cc", [x - 0.06 + i * 0.012, 0.07, -0.04], flat, 1, 0, "metal"]),
	]),
	...Array.from({ length: 12 }, (_, i) => {
		const x = -0.4 + (i % 6) * 0.018 + (i > 5 ? 0.36 : 0);
		// One of them is half out. That is why the machine is open.
		const up = i === 8 ? 0.05 : 0;
		return [
			[brick(0.005, 0.05, 0.27, 0), "#2f6b4a", [x, 0.055 + up, -0.04], flat, 1, 0, "plastic"],
			[brick(0.007, 0.024, 0.24, 0), "#1c2022", [x, 0.06 + up, -0.04], flat, 1, 0, "plastic"],
			[brick(0.006, 0.006, 0.26, 0), "#d2a24a", [x, 0.031 + up, -0.04], flat, 1, 0, "gold"],
		];
	}).flat(),
	...[[0.36, -0.2, 0.12, 0.05, 0.14], [0.05, -0.24, 0.2, 0.03, 0.06], [-0.32, -0.25, 0.1, 0.04, 0.05]].map(([x, z, w, h, d]) => [brick(w, h, d, 0.003), "#4a4f53", [x, 0.025 + h / 2, z], flat, 1, 0, "metal"]),
	tube([[0.38, 0.05, 0.12], [0.33, 0.12, 0.02], [0.34, 0.08, -0.12]], 0.008, "#c9b23a"),
	tube([[0.42, 0.05, 0.12], [0.38, 0.13, 0.03], [0.39, 0.08, -0.12]], 0.008, "#a4342a"),
]);

/** A trolley with four machines that wait for their place in a cabinet. */
export const stack = mold(() => [
	[brick(1.02, 0.04, 0.72, 0.008), GREY, [0, 0.16, 0], flat, 1, 0, "metal"],
	...[-0.42, 0.42].flatMap((x) => [-0.27, 0.27].map((z) => [post(0.06, 0.06, 0.035, 14), INK, [x, 0.07, z], [0, 0, Math.PI / 2], 1, 0, "rubber"])),
	...[-0.42, 0.42].map((x) => [post(0.016, 0.016, 0.9, 8), YELLOW, [x, 0.6, -0.38], [0.08, 0, 0], 1, 0, "enamel"]),
	[post(0.016, 0.016, 0.86, 8), YELLOW, [0, 1.05, -0.415], [0, 0, Math.PI / 2], 1, 0, "enamel"],
	...[0, 1, 2, 3].flatMap((i) => {
		const [x, y, turn] = [(i % 2 ? 0.02 : -0.015), 0.25 + i * 0.125, (dice(i + 2) - 0.5) * 0.09];
		return [
			[brick(0.88, 0.115, 0.6, 0.004), mix("#4a4e52", "#6d7276", dice(i * 3)), [x, y, 0], [0, turn, 0], 1, 0, "metal"],
			...Array.from({ length: 6 }, (_, k) => [brick(0.115, 0.08, 0.02, 0.002), "#23272a", [x - 0.33 + k * 0.13, y, 0.305 - turn * (-0.33 + k * 0.13)], [0, turn, 0], 1, 0, "metal"]),
			...[-1, 1].map((s) => [brick(0.02, 0.09, 0.035, 0.003), STEEL, [x + s * 0.425, y, 0.31 - turn * s * 0.42], [0, turn, 0], 1, 0, "metal"]),
		];
	}),
	[brick(0.24, 0.015, 0.3, 0.003), "#e6e1d2", [0.1, 0.695, 0.05], [0, 0.3, 0], 1, 0, "paper"],
]);
