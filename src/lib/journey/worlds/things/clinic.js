import { mix } from "../../palettes.js";
import { ball, brick, crossShape, cut, lathe, mold, pill, post, ring, scanned } from "../mold.js";

/* The street of a hospital: a ward with panels and dark glass, a laboratory that everybody can look into,
   a forecourt with trees, and what is delivered, parked and forgotten in front of it. */

const WALL = "#dfe0dc";
const PANEL = "#e6e6e1";
const SHADE = "#a9aeae";
const PLINTH = "#6b6f70";
const FRAME = "#3d4347";
const ALU = "#b7bcbe";
const STEEL = "#9aa1a4";
const GLASS = "#2c3a42";
const INK = "#17191d";
const CREAM = "#ece8de";
const WOOD = "#9d774f";
const BLUE = "#2f5f93";
const TEAL = "#3f7a80";
const RED = "#b5453f";
const WALL2 = "#9fb6bd";
const ACCENT = RED;
const CAPS = ["#b5453f", "#7d5a94", "#4f86b5", "#c9a13c", "#dfe0dc"];
const flat = [0, 0, 0];

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};
const cross = (size) => cut(crossShape(size), 0.03, 0, 2);
const wheel = (x, y, z) => [
	[post(0.045, 0.045, 0.03, 10), INK, [x, y, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
	[post(0.018, 0.018, 0.034, 8), STEEL, [x, y, z], [Math.PI / 2, 0, 0], 1, 0, "metal"],
];
/** Moves a finished piece to another place. */
const at = (parts, dx, dy, dz) => parts.map(([shape, color, [x, y, z] = flat, ...rest]) => [shape, color, [x + dx, y + dy, z + dz], ...rest]);

/** A window of aluminium with its sill, `high` metres from its lower edge at y. The front of the wall is at z = 0. */
const pane = (x, y, wide, high, seed, rich) => {
	const parts = [
		[brick(wide, high, 0.03, 0), mix(GLASS, "#4d626c", dice(seed) * 0.5), [x, y + high / 2, -0.13], flat, 1, 0, "window"],
		...[0.02, high - 0.02].map((dy) => [brick(wide, 0.05, 0.09, 0), FRAME, [x, y + dy, -0.09], flat, 1, 0, "enamel"]),
		...[-1, 0, 1].map((k) => [brick(0.05, high, 0.09, 0), FRAME, [x + k * (wide / 2 - 0.025), y + high / 2, -0.09], flat, 1, 0, "enamel"]),
		[brick(wide + 0.08, 0.035, 0.24, 0), ALU, [x, y - 0.02, -0.02], flat, 1, 0, "metal"],
	];
	if (!rich) return parts;
	parts.push([brick(wide, 0.035, 0.06, 0), FRAME, [x, y + high * 0.7, -0.1], flat, 1, 0, "enamel"]);
	for (const k of [-1, 1]) {
		// Blinds that nobody ever leaves at the same height.
		const down = dice(seed * 3.3 + k);
		if (down > 0.42) parts.push([brick(wide / 2 - 0.06, high * (down - 0.3), 0.012, 0), "#c9c5b9", [x + k * wide * 0.25, y + high - (high * (down - 0.3)) / 2 - 0.03, -0.11], flat, 1, dice(seed + k) > 0.7 ? 0.18 : 0, "cloth"]);
	}
	return parts;
};

/** Boxes with a fan on a flat roof, and the pipes that feed them. */
const roof = (x, y, z, seed) => [
	[brick(1.5, 0.12, 1, 0), PLINTH, [x, y + 0.06, z], flat, 1, 0, "concrete"],
	[brick(1.35, 0.95, 0.85, 0.02), "#c3c6c4", [x, y + 0.6, z], flat, 1, 0, "enamel"],
	[post(0.36, 0.36, 0.03, 18), INK, [x, y + 0.62, z + 0.43], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	...[0, 1, 2].map((i) => [ring(0.12 + i * 0.1, 0.008, Math.PI * 2, 16, 4), STEEL, [x, y + 0.62, z + 0.455], flat, 1, 0, "metal"]),
	[post(0.05, 0.05, 1.6 + seed, 7), STEEL, [x + 1.4, y + 0.24, z], [0, 0, Math.PI / 2], 1, 0, "metal"],
];

const FLOOR = 3.3;

/** The ward: 10 m wide, three floors, its entrance in the middle below a canopy. */
const ward = (rich) => {
	const [w, floors] = [10, 3];
	const high = 0.45 + floors * FLOOR + 0.75;
	const parts = [
		[brick(w - 0.1, high - 0.1, 7.6, 0), SHADE, [0, high / 2, -3.99], flat, 1, 0, "concrete"],
		[brick(w, 0.45, 0.12, 0), PLINTH, [0, 0.225, -0.03], flat, 1, 0, "stone"],
		[brick(w + 0.14, 0.09, 7.9, 0), ALU, [0, high + 0.02, -3.92], flat, 1, 0, "metal"],
		...[-1, 1].map((s) => [post(0.05, 0.05, high - 0.3, 8), ALU, [s * (w / 2 - 0.16), high / 2, 0.08], flat, 1, 0, "metal"]),
	];
	const [span, pier] = [2.55, 0.62];
	for (let f = 0; f < floors; f++) {
		const y = 0.45 + f * FLOOR;
		// Under and over the windows run panels with a joint every 1.6 m.
		for (const [low, tall] of [[0, 0.85], [2.4, FLOOR - 2.4 + (f === floors - 1 ? 0.75 : 0)]]) {
			const n = rich ? 6 : 3;
			for (let i = 0; i < n; i++) {
				const x = ((i + 0.5) / n - 0.5) * w;
				if (!f && Math.abs(x) < 1.9) continue;
				parts.push([brick(w / n - 0.018, tall - 0.018, 0.09, 0), mix(PANEL, WALL, dice(i * 3 + f * 7 + low)), [x, y + low + tall / 2, -0.045], flat, 1, 0, "enamel"]);
			}
		}
		for (let i = -1; i <= 1; i++) {
			if (f || i) parts.push(...pane(i * (span + pier), y + 0.86, span, 1.53, f * 3 + i + 5, rich));
		}
		for (const x of [-2, -1, 1, 2]) {
			const wide = Math.abs(x) === 2 ? (w - 3 * span - 2 * pier) / 2 : pier;
			const place = Math.abs(x) === 2 ? Math.sign(x) * (w / 2 - wide / 2) : x * (span / 2 + pier / 2);
			parts.push([brick(wide - 0.018, 1.53, 0.09, 0), mix(BLUE, "#5d7f92", 0.55), [place, y + 1.625, -0.045], flat, 1, 0, "enamel"]);
		}
	}
	// The entrance: two sliding doors, light behind them, and a canopy on two columns of steel.
	parts.push(
		[brick(3.3, 2.9, 0.04, 0), "#d9cfb6", [0, 1.75, -0.16], flat, 1, 0.42, "plastic"],
		...[-1.62, 1.62].map((x) => [brick(0.1, 3.3, 0.16, 0), FRAME, [x, 1.65, -0.04], flat, 1, 0, "enamel"]),
		[brick(3.3, 0.1, 0.16, 0), FRAME, [0, 2.45, -0.04], flat, 1, 0, "enamel"],
		[brick(3.3, 0.72, 0.03, 0), GLASS, [0, 2.86, -0.08], flat, 1, 0, "window"],
		...[-1.2, 1.2].map((x) => [brick(0.76, 2.36, 0.03, 0), GLASS, [x, 1.24, -0.06], flat, 1, 0, "window"]),
		...[-0.4, 0.4].flatMap((x) => [
			[brick(0.05, 2.36, 0.07, 0), FRAME, [x * 2, 1.24, -0.04], flat, 1, 0, "enamel"],
			[brick(0.05, 2.36, 0.07, 0), FRAME, [x * 0.09, 1.24, -0.03], flat, 1, 0, "enamel"],
			[brick(0.74, 0.12, 0.05, 0), FRAME, [x, 0.12, -0.03], flat, 1, 0, "enamel"],
			[brick(0.74, 0.07, 0.012, 0), "#d8d8d2", [x, 1.35, -0.03], flat, 1, 0, "paper"],
		]),
		[brick(2.4, 0.02, 1.1, 0), "#33363a", [0, 0.06, 0.75], flat, 1, 0, "cloth"],
		[brick(4.8, 0.26, 2.7, 0.01), PANEL, [0, 3.36, 1.34], flat, 1, 0, "enamel"],
		[brick(4.82, 0.07, 2.72, 0), FRAME, [0, 3.2, 1.34], flat, 1, 0, "enamel"],
		...[-1.4, 0, 1.4].map((x) => [post(0.1, 0.1, 0.02, 14), "#fff3dc", [x, 3.16, 1.4], flat, 1, 1.5]),
		...[-2.1, 2.1].flatMap((x) => [
			[post(0.07, 0.07, 3.2, 12), STEEL, [x, 1.62, 2.45], flat, 1, 0, "metal"],
			[brick(0.34, 0.14, 0.34, 0.01), PLINTH, [x, 0.07, 2.45], flat, 1, 0, "concrete"],
		]),
		// The board every hospital has.
		[brick(1.05, 1.05, 0.07, 0.01), BLUE, [3.55, high - 0.75, 0.06], flat, 1, 0, "enamel"],
		...[-0.22, 0.22].map((x) => [brick(0.13, 0.68, 0.03, 0), "#f2f2ee", [3.55 + x, high - 0.75, 0.1], flat, 1, 0.25, "enamel"]),
		[brick(0.36, 0.12, 0.03, 0), "#f2f2ee", [3.55, high - 0.75, 0.1], flat, 1, 0.25, "enamel"]
	);
	if (rich) {
		parts.push(...roof(-2.6, high + 0.05, -1.6, 0.4), ...roof(1.9, high + 0.05, -2.2, 0));
		parts.push([post(0.02, 0.03, 2.6, 6), STEEL, [4.4, high + 1.3, -1.2], flat, 1, 0, "metal"]);
		for (const y of [high + 0.55, high + 1]) parts.push([post(0.018, 0.018, w - 0.3, 6), STEEL, [0, y, -0.4], [0, 0, Math.PI / 2], 1, 0, "metal"]);
		for (let i = 0; i < 6; i++) parts.push([post(0.018, 0.018, 1, 6), STEEL, [(i / 5 - 0.5) * (w - 0.3), high + 0.5, -0.4], flat, 1, 0, "metal"]);
	}
	return parts;
};

/** A row of tubes with coloured caps in a rack of steel. */
export const tubes = (x, y, z, n = 8, seed = 1) => [
	[brick(n * 0.036 + 0.03, 0.012, 0.09, 0), ALU, [x, y + 0.01, z], flat, 1, 0, "metal"],
	[brick(n * 0.036 + 0.03, 0.012, 0.09, 0), ALU, [x, y + 0.07, z], flat, 1, 0, "metal"],
	...[-1, 1].map((s) => [brick(0.008, 0.08, 0.09, 0), ALU, [x + s * (n * 0.018 + 0.012), y + 0.04, z], flat, 1, 0, "metal"]),
	...Array.from({ length: n * 2 }, (_, i) => {
		const [px, pz] = [x + ((i % n) - (n - 1) / 2) * 0.036, z + (i < n ? -0.022 : 0.022)];
		if (dice(i + seed) < 0.12) return null;
		return [
			[post(0.0085, 0.0085, 0.1, 6), dice(i * 3 + seed) > 0.4 ? "#7a2b28" : "#d8c9a4", [px, y + 0.06, pz], flat, 1, 0, "glass"],
			[post(0.0105, 0.0105, 0.026, 6), CAPS[Math.floor(dice(seed + (i >> 2)) * 5)], [px, y + 0.122, pz], flat, 1, 0, "plastic"],
		];
	}).filter(Boolean).flat(),
];

/** A laboratory bench, 0.9 high: white top with a steel edge, drawers with handles, feet that can be turned. */
export const labBench = (wide, rich = true, deep = 0.7) => {
	const n = Math.max(2, Math.round(wide / 0.62));
	return [
		[brick(wide, 0.035, deep, 0.006), "#ebebe7", [0, 0.9, 0], flat, 1, 0, "plastic"],
		[brick(wide + 0.004, 0.02, deep + 0.006, 0), STEEL, [0, 0.876, 0], flat, 1, 0, "metal"],
		[brick(wide - 0.06, 0.74, deep - 0.1, 0), "#c6cac9", [0, 0.495, -0.02], flat, 1, 0, "enamel"],
		[brick(wide - 0.12, 0.1, deep - 0.2, 0), INK, [0, 0.07, -0.04], flat, 1, 0, "plastic"],
		...Array.from({ length: n }, (_, i) => {
			const x = ((i + 0.5) / n - 0.5) * (wide - 0.06);
			const rows = i % 2 ? [[0.5, 0.7]] : [[0.75, 0.2], [0.52, 0.22], [0.27, 0.24]];
			return rows.flatMap(([y, h]) => [
				[brick((wide - 0.06) / n - 0.014, h - 0.014, 0.02, 0.003), "#dcdedb", [x, y, deep / 2 - 0.06], flat, 1, 0, "enamel"],
				...(rich ? [[brick(0.16, 0.014, 0.025, 0), STEEL, [x, y + h / 2 - 0.055, deep / 2 - 0.038], flat, 1, 0, "metal"]] : []),
			]);
		}).flat(),
	];
};

/** The machine that all of this is about: it counts what is in the blood, 200 tubes an hour. Stands on y = 0. */
export const analyser = (rich = true) => [
	[brick(0.92, 0.3, 0.6, 0.03), "#dfe1df", [0, 0.17, 0], flat, 1, 0, "plastic"],
	[brick(0.92, 0.3, 0.42, 0.04), "#eef0ee", [0, 0.46, -0.09], flat, 1, 0, "plastic"],
	[brick(0.93, 0.012, 0.61, 0), "#6d7578", [0, 0.318, 0], flat, 1, 0, "plastic"],
	[brick(0.5, 0.16, 0.02, 0), INK, [-0.17, 0.17, 0.296], flat, 1, 0, "glass"],
	[brick(0.36, 0.22, 0.02, 0.006), INK, [0.2, 0.48, 0.13], [-0.2, 0, 0], 1, 0, "glass"],
	[brick(0.32, 0.18, 0.004, 0), "#1d4b5a", [0.2, 0.482, 0.143], [-0.2, 0, 0], 1, 0.75],
	...[0, 1, 2, 3].map((i) => [brick(0.05 + dice(i) * 0.12, 0.012, 0.003, 0), i === 2 ? "#ffb14d" : "#a8efdc", [0.13 + dice(i) * 0.03, 0.54 - i * 0.036, 0.158 - i * 0.0073], [-0.2, 0, 0], 1, 1]),
	[brick(0.02, 0.02, 0.006, 0), "#59d98a", [0.4, 0.24, 0.302], flat, 1, 1.2],
	[brick(0.92, 0.03, 0.006, 0), TEAL, [0, 0.055, 0.302], flat, 1, 0, "plastic"],
	...(rich ? tubes(-0.17, 0.1, 0.33, 11, 4) : []),
];

export const centrifuge = () => [
	[brick(0.44, 0.26, 0.5, 0.04), "#d5d8d6", [0, 0.15, 0], flat, 1, 0, "plastic"],
	[post(0.19, 0.2, 0.05, 22), "#8d9598", [0, 0.3, -0.03], flat, 1, 0, "plastic"],
	[post(0.09, 0.09, 0.012, 18), GLASS, [0, 0.327, -0.03], flat, 1, 0, "glass"],
	[brick(0.3, 0.07, 0.01, 0), INK, [0, 0.11, 0.252], [-0.1, 0, 0], 1, 0, "glass"],
	[brick(0.09, 0.035, 0.004, 0), "#7ee0c0", [-0.07, 0.112, 0.258], [-0.1, 0, 0], 1, 0.9],
	[post(0.02, 0.02, 0.02, 10), STEEL, [0.1, 0.11, 0.262], [Math.PI / 2, 0, 0], 1, 0, "metal"],
];

/** A fridge for samples with a door of glass, 1.95 high. */
export const fridge = (rich = true) => [
	[brick(0.78, 1.95, 0.66, 0.015), "#d9dbd8", [0, 0.99, 0], flat, 1, 0, "enamel"],
	[brick(0.62, 1.42, 0.02, 0), "#4a6470", [0, 0.98, 0.332], flat, 1, 0.12, "glass"],
	...[-0.33, 0.33].map((x) => [brick(0.045, 1.5, 0.05, 0), "#eceeec", [x, 0.98, 0.345], flat, 1, 0, "enamel"]),
	...[0.25, 1.71].map((y) => [brick(0.7, 0.045, 0.05, 0), "#eceeec", [0, y, 0.345], flat, 1, 0, "enamel"]),
	[brick(0.03, 0.4, 0.045, 0.006), STEEL, [0.27, 1, 0.385], flat, 1, 0, "metal"],
	[brick(0.16, 0.06, 0.006, 0), INK, [0, 1.83, 0.334], flat, 1, 0, "glass"],
	[brick(0.08, 0.03, 0.004, 0), "#6fd6ff", [0, 1.83, 0.338], flat, 1, 1.1],
	...(rich ? [0.42, 0.72, 1.02, 1.32].flatMap((y, k) => [
		[brick(0.6, 0.012, 0.01, 0), ALU, [0, y - 0.06, 0.346], flat, 1, 0, "metal"],
		...Array.from({ length: 6 }, (_, i) => [brick(0.07, 0.07 + dice(i + k * 5) * 0.08, 0.008, 0), [CREAM, "#c9a13c", "#7a2b28", WALL2][Math.floor(dice(i * 2 + k) * 4)], [-0.24 + i * 0.095, y, 0.346], flat, 1, 0.1, "plastic"]),
	]) : []),
];

const stool = (x, z) => [
	[post(0.17, 0.17, 0.06, 18), "#2b3338", [x, 0.62, z], flat, 1, 0, "leather"],
	[post(0.025, 0.025, 0.5, 8), STEEL, [x, 0.34, z], flat, 1, 0, "metal"],
	...[0, 1, 2, 3, 4].map((i) => [brick(0.24, 0.025, 0.04, 0), INK, [x + Math.cos(i * 1.257) * 0.12, 0.07, z + Math.sin(i * 1.257) * 0.12], [0, -i * 1.257, 0], 1, 0, "plastic"]),
];

/** The laboratory: 10 m wide. The ground floor is all glass, so the whole room behind it can be seen. */
const lab = (rich) => {
	const w = 10;
	const [low, high] = [3.45, 7.7];
	const parts = [
		[brick(w, 0.14, 0.3, 0), PLINTH, [0, 0.07, -0.08], flat, 1, 0, "stone"],
		// The room: floor, back wall, ceiling with lamps, side walls.
		[brick(w - 0.2, 0.06, 3, 0), "#a5aaab", [0, 0.1, -1.6], flat, 1, 0, "plastic"],
		[brick(w, low, 0.1, 0), "#e3e5e2", [0, low / 2, -3], flat, 1, 0.1, "plastic"],
		...[-1, 1].map((s) => [brick(0.2, high, 7.4, 0), WALL, [s * (w / 2 - 0.1), high / 2, -3.7], flat, 1, 0, "concrete"]),
		[brick(w, high - low, 7.3, 0), SHADE, [0, low + (high - low) / 2, -3.78], flat, 1, 0, "concrete"],
		...[-3.3, -1.1, 1.1, 3.3].map((x) => [brick(1.2, 0.03, 0.3, 0), "#f6fbff", [x, low - 0.03, -1.5], flat, 1, 1.7]),
		// The glass front is only its frame.
		...Array.from({ length: 7 }, (_, i) => [brick(0.06, low - 0.1, 0.12, 0), FRAME, [(i / 6 - 0.5) * (w - 0.4), low / 2 + 0.08, 0], flat, 1, 0, "enamel"]),
		...[0.17, 2.62].map((y) => [brick(w - 0.4, 0.06, 0.1, 0), FRAME, [0, y, 0], flat, 1, 0, "enamel"]),
		[brick(w + 0.06, 0.34, 0.26, 0), PANEL, [0, low + 0.08, -0.02], flat, 1, 0, "enamel"],
		// Above: one long window behind fins of wood.
		[brick(w - 0.4, 1.9, 0.04, 0), GLASS, [0, 5.4, -0.1], flat, 1, 0, "window"],
		[brick(w, 0.95, 0.1, 0), PANEL, [0, 3.95, -0.06], flat, 1, 0, "enamel"],
		[brick(w, 1.35, 0.1, 0), PANEL, [0, 7.03, -0.06], flat, 1, 0, "enamel"],
		...Array.from({ length: rich ? 24 : 12 }, (_, i, n = rich ? 24 : 12) => [brick(0.05, 2.35, 0.2, 0), mix(WOOD, "#6f5136", dice(i) * 0.5), [((i + 0.5) / n - 0.5) * (w - 0.3), 5.4, 0.1], flat, 1, 0, "wood"]),
		...[4.26, 6.54].map((y) => [brick(w - 0.1, 0.05, 0.24, 0), FRAME, [0, y, 0.1], flat, 1, 0, "metal"]),
		[brick(w + 0.14, 0.09, 7.6, 0), ALU, [0, high + 0.03, -3.75], flat, 1, 0, "metal"],
	];
	// What stands in the room.
	const benches = rich ? [-2.9, 0.2] : [-1.4];
	benches.forEach((x, i) => parts.push(...at(labBench(2.7, rich), x, 0.12, -1.5), ...at(analyser(rich), x - 0.7, 1.04, -1.52), ...at(centrifuge(), x + 0.35, 1.04, -1.5), ...(rich ? at(tubes(0, 0, 0, 9, i + 2), x + 0.95, 1.04, -1.35) : [])));
	for (const x of rich ? [2.5, 3.32, 4.14] : [3.2]) parts.push(...at(fridge(rich), x, 0.12, -2.55));
	if (rich) {
		parts.push(...stool(-2.4, -0.75), ...stool(0.9, -0.8));
		// Shelves on the back wall with bottles and boxes.
		for (const y of [1.75, 2.2]) {
			parts.push([brick(5.6, 0.03, 0.3, 0), "#d2d4d1", [-1.6, y, -2.78], flat, 1, 0, "plastic"]);
			for (let i = 0; i < 17; i++) {
				const luck = dice(i * 1.7 + y);
				if (luck < 0.2) continue;
				const x = -4.2 + i * 0.32;
				if (luck > 0.6) parts.push([brick(0.22, 0.12 + luck * 0.12, 0.22, 0), luck > 0.8 ? "#b98f5d" : CREAM, [x, y + 0.08 + luck * 0.06, -2.78], flat, 1, 0, "paper"]);
				else parts.push([post(0.05, 0.055, 0.2, 9), ["#7a4f24", "#dfe5e6", "#4f86b5"][i % 3], [x, y + 0.115, -2.78], flat, 1, 0, "glass"], [post(0.025, 0.025, 0.05, 8), INK, [x, y + 0.24, -2.78], flat, 1, 0, "plastic"]);
			}
		}
		parts.push(...roof(-2.4, high + 0.06, -2, 0), ...roof(2.6, high + 0.06, -1.7, 0.6));
	}
	return parts;
};

/** The pavement: 22.4 m of slabs, a gutter at the wall side, and drains. */
const slabs = (wide, side) => [
	[brick(wide, 0.05, 22.4, 0), "#a9aba6", [0, 0.025, 0], flat, 1, 0, "paving"],
	[brick(0.16, 0.012, 22.4, 0), "#7c7f7d", [side * (wide / 2 - 0.1), 0.053, 0], flat, 1, 0, "concrete"],
	...[-7.4, 0, 7.4].flatMap((z) => [
		[brick(0.2, 0.012, 0.6, 0), "#4a4d4f", [side * (wide / 2 - 0.1), 0.057, z], flat, 1, 0, "metal"],
		...[-0.2, -0.1, 0, 0.1, 0.2].map((d) => [brick(0.14, 0.006, 0.03, 0), INK, [side * (wide / 2 - 0.1), 0.063, z + d], flat, 1, 0, "metal"]),
	]),
];

const build = (rich) => ({
	pathLeft: mold(() => slabs(rich ? 1.7 : 0.9, -1)),
	pathRight: mold(() => slabs(rich ? 1.7 : 0.9, 1)),
	/** Everything between the pavement and the houses. */
	court: mold(() => [[brick(5, 0.044, 22.4, 0), "#8f918c", [0, 0.022, 0], flat, 1, 0, "concrete"]]),
	ward: mold(() => ward(rich)),
	lab: mold(() => lab(rich)),
	/** A square of soil with an edge of steel, for a tree. */
	pit: mold(() => [
		[brick(1.3, 0.03, 1.3, 0), "#5b4a39", [0, 0.05, 0], flat, 1, 0, "soil"],
		...[-1, 1].flatMap((s) => [[brick(1.4, 0.09, 0.05, 0), STEEL, [0, 0.05, s * 0.68], flat, 1, 0, "metal"], [brick(0.05, 0.09, 1.4, 0), STEEL, [s * 0.68, 0.05, 0], flat, 1, 0, "metal"]]),
	]),
	/** A long tub of concrete for a hedge. */
	hedge: mold(() => [
		[brick(2.6, 0.42, 0.62, 0.012), "#9d9f9a", [0, 0.21, 0], flat, 1, 0, "concrete"],
		[brick(2.46, 0.04, 0.48, 0), "#4c3d30", [0, 0.42, 0], flat, 1, 0, "soil"],
	]),
	/** A bench without a back: slats on two feet of concrete. */
	seat: mold(() => [
		...[-0.7, 0.7].map((x) => [brick(0.14, 0.4, 0.42, 0.008), "#9d9f9a", [x, 0.24, 0], flat, 1, 0, "concrete"]),
		...[-0.18, -0.06, 0.06, 0.18].map((z, i) => [brick(1.9, 0.045, 0.1, 0.006), mix(WOOD, "#6f5136", dice(i) * 0.5), [0, 0.465, z], flat, 1, 0, "wood"]),
	]),
	light: mold(() => [
		[brick(0.36, 0.03, 0.36, 0), STEEL, [0, 0.055, 0], flat, 1, 0, "metal"],
		[post(0.05, 0.075, 5.2, 10), "#5d6367", [0, 2.65, 0], flat, 1, 0, "enamel"],
		[brick(0.06, 0.05, 1.5, 0), "#5d6367", [0, 5.2, 0.65], [-0.06, 0, 0], 1, 0, "enamel"],
		[brick(0.26, 0.06, 0.62, 0.01), "#4c5256", [0, 5.25, 1.4], [-0.06, 0, 0], 1, 0, "enamel"],
		[brick(0.2, 0.012, 0.5, 0), "#e9eef0", [0, 5.21, 1.4], [-0.06, 0, 0], 1, 0.2, "plastic"],
		[brick(0.02, 0.34, 0.1, 0), INK, [0, 0.8, 0.066], flat, 1, 0, "metal"],
	]),
	/** Which way to go: three arms on one post. */
	way: mold(() => [
		[post(0.04, 0.04, 2.5, 10), STEEL, [0, 1.28, 0], flat, 1, 0, "metal"],
		[post(0.14, 0.16, 0.05, 16), PLINTH, [0, 0.07, 0], flat, 1, 0, "metal"],
		...[[2.3, BLUE], [2.02, BLUE], [1.74, RED]].flatMap(([y, color], i) => [
			[brick(1.05, 0.24, 0.035, 0.004), color, [0.1, y, 0.05], flat, 1, 0, "enamel"],
			[brick(0.44 - i * 0.07, 0.035, 0.004, 0), "#eeeeea", [0.16, y + 0.03, 0.07], flat, 1, 0, "enamel"],
			[brick(0.28 + i * 0.05, 0.025, 0.004, 0), "#eeeeea", [0.08 + i * 0.025, y - 0.045, 0.07], flat, 1, 0, "enamel"],
			...[-1, 1].map((s) => [brick(0.12, 0.024, 0.004, 0), "#eeeeea", [-0.29, y + s * 0.032, 0.07], [0, 0, s * 0.75], 1, 0, "enamel"]),
		]),
	]),
	bay: mold(() => [
		...[-1, 1].map((s) => [brick(2.5, 0.006, 0.12, 0), "#d8d3c2", [0, 0.054, s * 2.6], flat, 1, 0, "asphalt"]),
		...[-1, 1].map((s) => [brick(0.12, 0.006, 5.3, 0), "#d8d3c2", [s * 1.22, 0.054, 0], flat, 1, 0, "asphalt"]),
		...Array.from({ length: 5 }, (_, i) => [brick(0.12, 0.005, 1.5, 0), "#d8b23c", [0, 0.053, -1.8 + i * 0.9], [0, 0.9, 0], 1, 0, "asphalt"]),
	]),
	bollards: mold(() => [-1.5, 0, 1.5].flatMap((x) => [
		[post(0.06, 0.06, 0.95, 12), STEEL, [x, 0.52, 0], flat, 1, 0, "metal"],
		[post(0.062, 0.062, 0.12, 12), "#c9a02e", [x, 0.8, 0], flat, 1, 0, "enamel"],
		[lathe([[0.001, 0.03], [0.04, 0.022], [0.06, 0]], 12), STEEL, [x, 0.995, 0], flat, 1, 0, "metal"],
	])),
	/** Oxygen in a cage of wire, chained to the back. */
	gas: mold(() => [
		[brick(1.9, 0.08, 0.8, 0), PLINTH, [0, 0.08, 0], flat, 1, 0, "concrete"],
		...[-0.92, 0.92].flatMap((x) => [-0.37, 0.37].map((z) => [brick(0.05, 2, 0.05, 0), FRAME, [x, 1.1, z], flat, 1, 0, "enamel"])),
		[brick(2, 0.05, 0.92, 0), SHADE, [0, 2.12, 0], [0.05, 0, 0], 1, 0, "metal"],
		...[0.2, 1.1, 2].map((y) => [brick(1.84, 0.03, 0.03, 0), FRAME, [0, y, 0.37], flat, 1, 0, "enamel"]),
		...Array.from({ length: rich ? 21 : 8 }, (_, i, n = rich ? 21 : 8) => [brick(0.008, 1.84, 0.008, 0), STEEL, [(i / (n - 1) - 0.5) * 1.8, 1.1, 0.37], flat, 1, 0, "metal"]),
		...[-0.66, -0.36, -0.06, 0.28, 0.6].flatMap((x, i) => [
			[pill(0.115, 1.1, 14), i === 3 ? "#8d9396" : "#e2e3df", [x, 0.8, -0.05 + (i % 2) * 0.12], flat, 1, 0, "enamel"],
			[post(0.045, 0.06, 0.14, 10), "#2f5f93", [x, 1.51, -0.05 + (i % 2) * 0.12], flat, 1, 0, "enamel"],
		]),
		[brick(0.34, 0.24, 0.01, 0), "#c9a02e", [-0.4, 1.55, 0.39], flat, 1, 0, "enamel"],
		[brick(0.34, 0.24, 0.01, 0), "#e9e9e4", [0.05, 1.55, 0.39], flat, 1, 0, "enamel"],
		[cross(0.07), "#3b8a58", [0.05, 1.55, 0.395], flat, 1, 0, "enamel"],
	]),
	bikes: mold(() => [
		...[-0.7, 0, 0.7].flatMap((x) => [
			...[-0.32, 0.32].map((z) => [post(0.022, 0.022, 0.78, 8), STEEL, [x, 0.44, z], flat, 1, 0, "metal"]),
			[post(0.022, 0.022, 0.64, 8), STEEL, [x, 0.83, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		]),
	]),
	/** Cool boxes with samples on a pallet, the lid of one of them stands open. */
	delivery: mold(() => [
		...[-0.36, 0, 0.36].map((z) => [brick(1.1, 0.09, 0.09, 0), WOOD, [0, 0.09, z], flat, 1, 0, "wood"]),
		...[-0.44, -0.22, 0, 0.22, 0.44].map((x) => [brick(0.15, 0.02, 0.84, 0), "#a98459", [x, 0.145, 0], flat, 1, 0, "wood"]),
		...[[-0.26, 0.33, 0.02, 0.05, "#d9dcda"], [0.29, 0.33, -0.03, -0.04, "#d9dcda"], [-0.24, 0.68, 0, 0.1, "#3d6a92"]].flatMap(([x, y, z, turn, color]) => [
			[brick(0.48, 0.28, 0.6, 0.02), color, [x, y, z], [0, turn, 0], 1, 0, "plastic"],
			[brick(0.5, 0.06, 0.62, 0.012), "#eceeec", [x, y + 0.16, z], [0, turn, 0], 1, 0, "plastic"],
			[brick(0.2, 0.12, 0.006, 0), CREAM, [x, y, z + 0.304], [0, turn, 0], 1, 0, "paper"],
			[cross(0.03), RED, [x, y, z + 0.31], [0, turn, 0], 1, 0, "enamel"],
		]),
	]),
	/** A trolley of steel with two trays. */
	trolley: mold(() => [
		...[0.32, 0.84].flatMap((y) => [
			[brick(0.78, 0.02, 0.48, 0), ALU, [0, y, 0], flat, 1, 0, "metal"],
			...[-1, 1].map((s) => [brick(0.78, 0.05, 0.012, 0), ALU, [0, y + 0.02, s * 0.24], flat, 1, 0, "metal"]),
		]),
		...[-0.37, 0.37].flatMap((x) => [-0.21, 0.21].flatMap((z) => [[post(0.012, 0.012, 0.86, 8), STEEL, [x, 0.52, z], flat, 1, 0, "metal"], ...wheel(x, 0.09, z)])),
		[brick(0.3, 0.16, 0.24, 0.006), CREAM, [-0.18, 0.43, 0], [0, 0.1, 0], 1, 0, "paper"],
		...tubes(0.14, 0.855, 0.04, 8, 5),
		[brick(0.22, 0.06, 0.16, 0.01), BLUE, [-0.2, 0.89, 0.02], [0, -0.2, 0], 1, 0, "plastic"],
	]),
	drip: mold(() => [
		[post(0.012, 0.012, 1.9, 8), STEEL, [0, 1.05, 0], flat, 1, 0, "metal"],
		[brick(0.36, 0.014, 0.014, 0), STEEL, [0, 2, 0], flat, 1, 0, "metal"],
		...[0, 1, 2, 3, 4].flatMap((i) => {
			const a = (i / 5) * Math.PI * 2;
			return [[brick(0.26, 0.02, 0.03, 0), STEEL, [Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13], [0, -a, 0], 1, 0, "metal"], ...wheel(Math.cos(a) * 0.26, 0.045, Math.sin(a) * 0.26)];
		}),
		[pill(0.055, 0.13, 10), "#cdd9dc", [0.15, 1.85, 0], flat, [1, 1, 0.45], 0, "plastic"],
		[brick(0.06, 0.09, 0.006, 0), CREAM, [0.15, 1.85, 0.026], flat, 1, 0, "paper"],
		[post(0.004, 0.004, 0.8, 5), "#dfe5e6", [0.15, 1.35, 0], flat, 1, 0, "plastic"],
		[brick(0.12, 0.2, 0.1, 0.01), "#d5d8d6", [0.05, 1.3, 0.03], flat, 1, 0, "plastic"],
		[brick(0.08, 0.05, 0.004, 0), "#7ee0c0", [0.05, 1.35, 0.083], flat, 1, 0.8],
	]),
	planter: scanned("pot", mold(() => [
		[brick(0.62, 0.42, 0.62, 0.04), "#a65f42", [0, 0.21, 0], flat, 1, 0, "stone"],
		...[[0, 0.72, 0, 0.36], [0.2, 0.6, 0.12, 0.24], [-0.18, 0.62, -0.12, 0.26]].map(([x, y, z, r], i) => [ball(r, 9, 7), "#4c6a3a", [x, y, z], [0, i, 0], 1, 0, "leaf"]),
	]), 0.8),
	wheelchair: mold(() => [
		[brick(0.44, 0.05, 0.4, 0.02), "#2c3c4c", [0, 0.5, 0.02], [0, 0, 0], 1, 0, "cloth"],
		[brick(0.44, 0.46, 0.05, 0.02), "#2c3c4c", [0, 0.74, -0.18], [0.12, 0, 0], 1, 0, "cloth"],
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
});

const built = {};
export const casts = (rich) => (built[rich] ??= build(rich));

/** One bench with an analyser, for the people who work with it. */
export const station = mold(() => [...labBench(1.9), ...at(analyser(), -0.35, 0.92, -0.02), ...tubes(0.5, 0.92, 0.05, 9, 3)]);

/** Kept close to the old size: scenes.js puts it on a table at scale 0.3, y = 0.86. */
export const microscope = mold(() => [
	[brick(1.48, 0.14, 1.08, 0.05), CREAM, [0, 0.09, 0], [0, 0, 0], 1, 0, "enamel"],
	[brick(1.28, 0.035, 0.88, 0.015), mix(STEEL, INK, 0.2), [0, 0.18, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.22, 1.15, 0.28, 0.05), CREAM, [0.52, 0.82, 0], [0, 0, 0.18], 1, 0, "enamel"],
	[brick(0.18, 0.85, 0.22, 0.04), CREAM, [0.38, 1.72, 0], [0, 0, -0.35], 1, 0, "enamel"],
	[brick(0.92, 0.06, 0.78, 0.02), TEAL, [-0.14, 0.86, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.38, 0.015, 0.26, 0), "#8fa3ab", [-0.22, 0.9, 0], [0, 0, 0], 1, 0, "glass"],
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
