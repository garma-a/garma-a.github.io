import { Shape } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, cut, lathe, mold, pill, plateShape, post, ring } from "../mold.js";

/* Game-night square: patterned tiles, an ahwa, a stage, and the houses around them. */

export const WALL = "#5470c4";
export const WALL2 = "#3a4f9e";
export const ROOF = "#1f2c6e";
export const WOOD = "#b0713e";
export const ACCENT = "#ffd23c";
export const CREAM = "#f1ece2";
export const INK = "#161a24";
export const TILE = ["#c4b08a", "#9a4e42", "#2f6e74"];
export const GROUT = "#5a4638";
export const BRASS = "#c4a05a";
export const RED = "#b85a4a";
export const TEAL = "#3a9aa0";
export const RATTAN = "#c4a06a";

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const teaGlass = (x, y, z, turn = 0) => [
	[lathe([[0, 0], [0.028, 0], [0.032, 0.012], [0.026, 0.055], [0.03, 0.07], [0.022, 0.072]], 10), mix(CREAM, TEAL, 0.18), [x, y, z], [0, turn, 0], 1, 0, "glass"],
	[lathe([[0, 0.012], [0.022, 0.014], [0.02, 0.038]], 8), mix(WOOD, RED, 0.35), [x, y, z], [0, turn, 0], 1, 0, "glass"],
	[ring(0.018, 0.004, Math.PI * 1.2, 8, 4), BRASS, [x + 0.03, y + 0.04, z], [0, turn, 0.2], 1, 0, "gold"],
];

const tilesOf = (wide, rich) => {
	// Night light lifts the floor, so the cement sits darker than the people and screens.
	const cream = mix("#8a8178", INK, 0.12);
	const brickRed = mix("#6e675f", INK, 0.08);
	const petrol = mix("#7a736a", INK, 0.1);
	const paint = [cream, petrol, brickRed];
	// One 4 by 4 motif: cream field, petrol corners, brick centres. Whole tiles, joints aligned.
	const motif = [
		[1, 0, 0, 1],
		[0, 2, 0, 0],
		[0, 0, 2, 0],
		[1, 0, 0, 1],
	];
	const parts = [[brick(wide, 0.04, 22.4, 0.006), mix(GROUT, INK, 0.18), [0, 0.02, 0], [0, 0, 0], 1, 0, "hewn"]];
	const cols = rich ? 8 : 4;
	const cell = (wide - 0.2) / cols;
	const rows = Math.round(22 / cell / 4) * 4;
	const deep = 22 / rows;
	const x0 = -((cols - 1) * cell) / 2;
	const z0 = -((rows - 1) * deep) / 2;
	for (let i = 0; i < cols; i++) {
		for (let k = 0; k < rows; k++) {
			const worn = dice(i * 17 + k * 9 + wide) > 0.94;
			const tone = paint[motif[k % 4][i % 4]];
			parts.push([brick(cell - 0.05, 0.014, deep - 0.05, 0.004), worn ? mix(tone, INK, 0.08) : tone, [x0 + i * cell, 0.044, z0 + k * deep], [0, (dice(i * 3 + k) - 0.5) * 0.2, 0], 1, 0, "cobble"]);
		}
	}
	parts.push([brick(0.12, 0.05, 22.2, 0.008), mix(GROUT, INK, 0.22), [-wide / 2 + 0.06, 0.03, 0], [0, 0, 0], 1, 0, "stone"]);
	parts.push([brick(0.1, 0.018, 22.2, 0.004), mix(petrol, cream, 0.18), [wide / 2 - 0.08, 0.05, 0], [0, 0, 0], 1, 0, "hewn"]);
	return parts;
};

const pie = (r, a0, a1) => {
	const s = new Shape();
	s.moveTo(0, 0);
	for (let i = 0; i <= 7; i++) {
		const a = a0 + ((a1 - a0) * i) / 7;
		s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	s.lineTo(0, 0);
	return s;
};

const rattanChair = (rich) => {
	const parts = [
		[post(0.2, 0.22, 0.035, 12), RATTAN, [0, 0.45, 0], [0, 0, 0], 1, 0, "wood"],
		[ring(0.2, 0.016, Math.PI * 2, 14, 6), mix(RATTAN, WOOD, 0.2), [0, 0.45, 0], [Math.PI / 2, 0, 0], 1, 0, "wood"],
		[post(0.016, 0.018, 0.38, 6), mix(WOOD, RATTAN, 0.25), [-0.16, 0.64, -0.16], [0.12, 0, 0.08], 1, 0, "wood"],
		[post(0.016, 0.018, 0.38, 6), mix(WOOD, RATTAN, 0.25), [0.16, 0.64, -0.16], [0.12, 0, -0.08], 1, 0, "wood"],
		[ring(0.19, 0.016, Math.PI, 12, 5), mix(RATTAN, CREAM, 0.12), [0, 0.82, -0.18], [0.18, 0, 0], 1, 0, "wood"],
		[ring(0.13, 0.012, Math.PI, 10, 5), RATTAN, [0, 0.66, -0.17], [0.14, 0, 0], 1, 0, "wood"],
		[brick(0.34, 0.03, 0.03, 0.008), RATTAN, [0, 0.7, -0.17], [0.12, 0, 0], 1, 0, "wood"],
		...[-0.15, 0.15].flatMap((x) => [-0.14, 0.14].map((z) => [post(0.016, 0.02, 0.44, 6), mix(WOOD, RATTAN, 0.3), [x, 0.22, z], [0.04 * Math.sign(x), 0, -0.05 * Math.sign(z)], 1, 0, "wood"])),
		[brick(0.34, 0.03, 0.03, 0.008), WOOD, [0, 0.18, 0.14], [0, 0, 0], 1, 0, "wood"],
		[brick(0.34, 0.03, 0.03, 0.008), WOOD, [0, 0.18, -0.14], [0, 0, 0], 1, 0, "wood"],
	];
	if (rich) {
		for (let i = 0; i < 5; i++) parts.push([brick(0.34, 0.008, 0.012, 0), mix(RATTAN, WOOD, i % 2 ? 0.2 : 0), [0, 0.468, -0.14 + i * 0.07], [0, 0, 0], 1, 0, "wood"]);
		for (let i = 0; i < 4; i++) parts.push([brick(0.012, 0.008, 0.32, 0), mix(RATTAN, CREAM, 0.1), [-0.12 + i * 0.08, 0.47, 0], [0, 0, 0], 1, 0, "wood"]);
	}
	return parts;
};

const houseOf = (rich, mural) => {
	const parts = [
		[brick(3.1, 0.16, 2.4, 0.03), mix(WALL2, INK, 0.12), [0, 0.08, 0], [0, 0, 0], 1, 0, "stone"],
		[brick(2.95, 5.5, 2.25, 0.05), WALL, [0, 2.85, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(3.15, 0.14, 2.45, 0.03), ROOF, [0, 5.66, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.55, 0.7, 0.55, 0.03), mix(WALL2, CREAM, 0.1), [0.85, 6.05, -0.35], [0, 0, 0], 1, 0, "enamel"],
		[post(0.05, 0.05, 0.7, 6), mix(WALL2, INK, 0.2), [-0.9, 6.05, 0.2], [0, 0, 0], 1, 0, "metal"],
		[ball(0.22, 8, 6), mix(WALL2, CREAM, 0.15), [-0.9, 6.42, 0.2], [0.5, 0.4, 0], [1, 0.28, 1], 0, "metal"],
		[brick(0.62, 1.85, 0.08, 0.02), mix(WOOD, INK, 0.12), [0.15, 1.05, 1.14], [0, 0, 0], 1, 0, "wood"],
		[brick(0.08, 0.08, 0.04, 0.01), BRASS, [0.38, 1.05, 1.2], [0, 0, 0], 1, 0, "gold"],
		[brick(1.55, 0.08, 0.55, 0.02), mix(WALL2, ROOF, 0.2), [0.1, 2.15, 1.28], [0.12, 0, 0], 1, 0, "enamel"],
	];
	const windows = rich ? [[-0.85, 1.7], [0.9, 1.7], [-0.85, 3.55], [0.15, 3.55], [0.9, 3.55], [-0.7, 4.85], [0.55, 4.85]] : [[-0.8, 1.75], [0.85, 1.75], [-0.7, 3.7], [0.7, 3.7]];
	for (const [x, y] of windows) {
		parts.push([brick(0.62, 0.82, 0.06, 0.015), mix(WALL2, INK, 0.08), [x, y, 1.14], [0, 0, 0], 1, 0, "enamel"]);
		parts.push([brick(0.5, 0.68, 0.04, 0.01), mix(WALL2, CREAM, 0.08), [x, y, 1.18], [0, 0, 0], 1, dice(x * 5 + y) > 0.4 ? 0.95 : 0, "window"]);
		parts.push([brick(0.7, 0.05, 0.1, 0.012), mix(WALL2, CREAM, 0.2), [x, y - 0.46, 1.18], [0, 0, 0], 1, 0, "stone"]);
		if (rich) {
			parts.push([brick(0.08, 0.7, 0.04, 0.01), mix(WOOD, WALL, 0.15), [x - 0.32, y, 1.2], [0, 0.15, 0], 1, 0, "wood"]);
			parts.push([brick(0.08, 0.7, 0.04, 0.01), mix(WOOD, WALL, 0.15), [x + 0.32, y, 1.2], [0, -0.12, 0], 1, 0, "wood"]);
		}
	}
	parts.push([brick(1.35, 0.06, 0.55, 0.015), mix(WALL2, CREAM, 0.1), [-0.35, 2.55, 1.38], [0, 0, 0], 1, 0, "stone"]);
	parts.push([brick(1.35, 0.42, 0.04, 0.01), mix(WALL2, INK, 0.1), [-0.35, 2.78, 1.62], [0, 0, 0], 1, 0, "metal"]);
	if (mural) {
		parts.push([brick(0.06, 2.3, 1.7, 0.02), mix(WALL, CREAM, 0.08), [1.5, 1.45, 0.05], [0, 0, 0], 1, 0, "plaster"]);
		parts.push([brick(0.04, 1.15, 0.7, 0.015), mix(RED, WALL, 0.25), [1.54, 1.55, -0.25], [0, 0, 0], 1, 0, "enamel"]);
		parts.push([brick(0.04, 0.55, 0.9, 0.015), mix(TEAL, WALL, 0.2), [1.54, 1.15, 0.35], [0, 0, 0], 1, 0, "enamel"]);
		parts.push([post(0.22, 0.22, 0.04, 12), mix(ACCENT, WOOD, 0.2), [1.55, 1.85, 0.15], [0, 0, Math.PI / 2], 1, 0, "enamel"]);
		parts.push([brick(0.04, 0.35, 0.28, 0.01), mix(WOOD, CREAM, 0.15), [1.55, 0.85, -0.45], [0, 0, 0.2], 1, 0, "wood"]);
	}
	return parts;
};

const digit = (n, x, y, z) => {
	const on = {
		0: [1, 1, 1, 0, 1, 1, 1],
		1: [0, 0, 1, 0, 0, 1, 0],
		2: [1, 0, 1, 1, 1, 0, 1],
		3: [1, 0, 1, 1, 0, 1, 1],
		4: [0, 1, 1, 1, 0, 1, 0],
		5: [1, 1, 0, 1, 0, 1, 1],
		6: [1, 1, 0, 1, 1, 1, 1],
		7: [1, 0, 1, 0, 0, 1, 0],
		8: [1, 1, 1, 1, 1, 1, 1],
		9: [1, 1, 1, 1, 0, 1, 1],
	}[n];
	const segs = [
		[0.16, 0.028, 0, 0.2],
		[0.028, 0.14, -0.08, 0.1],
		[0.028, 0.14, 0.08, 0.1],
		[0.16, 0.028, 0, 0],
		[0.028, 0.14, -0.08, -0.1],
		[0.028, 0.14, 0.08, -0.1],
		[0.16, 0.028, 0, -0.2],
	];
	return segs.flatMap(([w, h, dx, dy], i) => (on[i] ? [[brick(w, h, 0.02, 0.004), ACCENT, [x + dx, y + dy, z], [0, 0, 0], 1, 1.25, "enamel"]] : []));
};

export const casts = (rich) => ({
	tilesDesk: mold(() => tilesOf(1.7, rich)),
	tilesPhone: mold(() => tilesOf(0.9, false)),
	table: mold(() => [
		[lathe([[0, 0], [0.46, 0], [0.48, 0.025], [0.44, 0.04], [0, 0.04]], 18), BRASS, [0, 0.76, 0], [0, 0, 0], 1, 0, "gold"],
		[ring(0.46, 0.018, Math.PI * 2, 18, 6), mix(BRASS, CREAM, 0.15), [0, 0.78, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
		[lathe([[0.05, 0], [0.07, 0.04], [0.045, 0.12], [0.04, 0.55], [0.08, 0.62], [0.05, 0.7]], 12), mix(BRASS, WOOD, 0.15), [0, 0.06, 0], [0, 0, 0], 1, 0, "gold"],
		[post(0.2, 0.24, 0.04, 12), mix(BRASS, INK, 0.15), [0, 0.04, 0], [0, 0, 0], 1, 0, "gold"],
		...teaGlass(0.14, 0.8, 0.08, 0.3),
		...teaGlass(-0.12, 0.8, -0.06, -0.4),
		[lathe([[0, 0], [0.07, 0], [0.075, 0.02], [0.05, 0.035], [0, 0.03]], 10), mix(BRASS, CREAM, 0.2), [0.02, 0.8, -0.16], [0, 0, 0], 1, 0, "gold"],
		[brick(0.18, 0.012, 0.09, 0.004), CREAM, [-0.16, 0.81, 0.14], [0, 0.4, 0], 1, 0, "paper"],
		[brick(0.18, 0.012, 0.09, 0.004), mix(CREAM, INK, 0.12), [-0.02, 0.81, 0.18], [0, -0.25, 0], 1, 0, "paper"],
		...[-0.04, 0.02, 0.08].map((x, i) => [ball(0.008, 6, 4), INK, [-0.16 + x, 0.82, 0.14], [0, 0, 0], 1, 0, "enamel"]),
		[brick(0.16, 0.01, 0.08, 0.003), mix(CREAM, WOOD, 0.08), [0.18, 0.81, -0.12], [0, 0.7, 0.05], 1, 0, "paper"],
	]),
	chair: mold(() => rattanChair(rich)),
	stage: mold(() => {
		const parts = [
			[brick(6.6, 0.5, 3.4, 0.04), mix(WOOD, INK, 0.18), [0, 0.25, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(6.8, 0.08, 3.55, 0.02), mix(WOOD, CREAM, 0.08), [0, 0.54, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(1.5, 0.16, 0.55, 0.02), WOOD, [0.1, 0.1, 1.95], [0, 0, 0], 1, 0, "wood"],
			[brick(1.2, 0.16, 0.5, 0.02), WOOD, [0.05, 0.28, 1.7], [0, 0, 0], 1, 0, "wood"],
			[brick(0.95, 0.16, 0.45, 0.02), WOOD, [0, 0.44, 1.48], [0, 0, 0], 1, 0, "wood"],
			[brick(6.2, 0.1, 0.12, 0.02), mix(WOOD, INK, 0.2), [0, 3.15, -1.45], [0, 0, 0], 1, 0, "wood"],
			[brick(0.1, 2.6, 0.1, 0.02), WOOD, [-3.05, 1.85, -1.45], [0, 0, 0], 1, 0, "wood"],
			[brick(0.1, 2.6, 0.1, 0.02), WOOD, [3.05, 1.85, -1.45], [0, 0, 0], 1, 0, "wood"],
			[brick(0.95, 1.2, 0.7, 0.04), mix(WALL2, ROOF, 0.15), [-1.55, 1.18, 0.35], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.95, 1.2, 0.7, 0.04), mix(WALL2, ROOF, 0.15), [1.55, 1.18, 0.35], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.78, 0.7, 0.04, 0.012), mix(WALL, CREAM, 0.08), [-1.55, 1.15, 0.72], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.78, 0.7, 0.04, 0.012), mix(WALL, CREAM, 0.08), [1.55, 1.15, 0.72], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.78, 0.07, 0.55, 0.015), mix(WOOD, CREAM, 0.1), [-1.55, 1.82, 0.35], [0, 0, 0], 1, 0, "wood"],
			[brick(0.78, 0.07, 0.55, 0.015), mix(WOOD, CREAM, 0.1), [1.55, 1.82, 0.35], [0, 0, 0], 1, 0, "wood"],
			[post(0.12, 0.13, 0.06, 12), RED, [-1.55, 1.9, 0.35], [0, 0, 0], 1, 1.45, "enamel"],
			[post(0.12, 0.13, 0.06, 12), TEAL, [1.55, 1.9, 0.35], [0, 0, 0], 1, 1.45, "enamel"],
			[brick(6.5, 0.42, 0.06, 0.015), mix(RED, ROOF, 0.2), [0, 0.28, 1.72], [0, 0, 0], 1, 0, "cloth"],
			[brick(6.4, 0.08, 0.08, 0.015), INK, [0, 3.42, 0.55], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.08, 2.1, 0.015), INK, [-3.1, 3.42, -0.4], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.08, 2.1, 0.015), INK, [3.1, 3.42, -0.4], [0, 0, 0], 1, 0, "metal"],
			[post(0.05, 0.05, 2.85, 8), INK, [-3.1, 1.95, 0.55], [0, 0, 0], 1, 0, "metal"],
			[post(0.05, 0.05, 2.85, 8), INK, [3.1, 1.95, 0.55], [0, 0, 0], 1, 0, "metal"],
		];
		for (let i = 0; i < 9; i++) {
			const x = -2.7 + i * 0.68;
			const fold = (i % 2 ? 0.06 : -0.04) + (i === 4 ? 0.08 : 0);
			parts.push([brick(0.7, 2.45, 0.06, 0.02), mix(RED, i % 2 ? ROOF : WOOD, 0.12), [x, 1.85, -1.38 + fold], [0, 0, 0], 1, 0, "cloth"]);
		}
		for (const x of [-2.2, -0.7, 0.8, 2.3]) {
			parts.push([post(0.04, 0.04, 0.55, 6), INK, [x, 3.12, 0.55], [0, 0, 0], 1, 0, "metal"]);
			parts.push([cone(0.14, 0.2, 8), mix(INK, CREAM, 0.15), [x, 2.82, 0.68], [0.55, 0, 0], 1, 0, "metal"]);
			parts.push([ball(0.06, 8, 6), "#ffe2b0", [x, 2.7, 0.76], [0, 0, 0], 1, 1.85, "glass"]);
		}
		if (rich) {
			parts.push([post(0.012, 0.012, 0.7, 5), INK, [0.05, 2.05, 0.55], [0.2, 0, 0], 1, 0, "metal"]);
			parts.push([ball(0.035, 6, 5), INK, [0.05, 2.4, 0.62], [0, 0, 0], 1, 0, "metal"]);
		}
		return parts;
	}),
	wheel: mold(() => {
		const parts = [
			[post(0.07, 0.09, 1.55, 8), WOOD, [0, 0.78, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(0.7, 0.08, 0.45, 0.02), mix(WOOD, INK, 0.1), [0, 0.06, 0], [0, 0, 0], 1, 0, "wood"],
			[post(0.88, 0.88, 0.05, 20), mix(WOOD, INK, 0.08), [0, 1.78, -0.02], [Math.PI / 2, 0, 0], 1, 0, "wood"],
			[ring(0.92, 0.035, Math.PI * 2, 24, 6), mix(WOOD, INK, 0.15), [0, 1.78, 0.04], [0, 0, 0], 1, 0, "wood"],
			[post(0.11, 0.11, 0.06, 10), BRASS, [0, 1.78, 0.16], [Math.PI / 2, 0, 0], 1, 0, "gold"],
			[cone(0.07, 0.18, 3), INK, [0, 2.78, 0.14], [0, 0, 0], 1, 0, "metal"],
			[brick(0.08, 0.22, 0.04, 0.01), INK, [0, 2.62, 0.12], [0, 0, 0], 1, 0, "metal"],
		];
		const fields = [RED, ACCENT, TEAL, WALL, mix(CREAM, WOOD, 0.15), RED, ACCENT, TEAL];
		for (let i = 0; i < 8; i++) {
			const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
			parts.push([cut(pie(0.84, a0 + 0.03, a0 + Math.PI / 4 - 0.03), 0.025, 0, 4), fields[i], [0, 1.78, 0.04], [0, 0, 0], 1, 0, "enamel"]);
		}
		return parts;
	}),
	giantPawn: mold(() => [
		[lathe([[0, 0], [0.62, 0], [0.66, 0.08], [0.58, 0.16], [0.38, 0.28], [0.28, 0.55], [0.34, 0.78], [0.42, 0.88], [0.28, 0.98], [0.18, 1.08], [0.16, 1.14]], 16), mix(WOOD, CREAM, 0.06), [0, 0, 0], [0, 0, 0], 1, 0, "wood"],
		[ball(0.34, 14, 10), mix(WOOD, CREAM, 0.1), [0, 1.38, 0], [0, 0, 0], 1, 0, "wood"],
		[ring(0.2, 0.02, Math.PI * 2, 12, 5), mix(WOOD, INK, 0.15), [0, 1.12, 0], [Math.PI / 2, 0, 0], 1, 0, "wood"],
		[post(0.64, 0.66, 0.04, 16), mix(WOOD, INK, 0.12), [0, 0.03, 0], [0, 0, 0], 1, 0, "wood"],
	]),
	giantDie: mold(() => {
		const parts = [[brick(1.2, 1.2, 1.2, 0.14), mix(WOOD, CREAM, 0.12), [0, 0.62, 0], [0.08, 0.35, 0.04], 1, 0, "wood"]];
		const face = [
			[0.22, 0.84, 0.58],
			[-0.22, 0.4, 0.58],
			[0, 0.62, 0.58],
			[0.58, 0.84, 0.2],
			[0.58, 0.4, -0.2],
			[-0.22, 1.18, 0.18],
			[0.18, 1.18, -0.16],
		];
		for (const [x, y, z] of face) parts.push([post(0.07, 0.07, 0.05, 8), mix(INK, WOOD, 0.2), [x, y, z], z > 0.4 ? [Math.PI / 2, 0, 0] : x > 0.4 ? [0, 0, Math.PI / 2] : [0, 0, 0], 1, 0, "wood"]);
		return parts;
	}),
	score: mold(() => [
		[brick(2.55, 1.45, 0.18, 0.03), mix(INK, WALL2, 0.2), [0, 1.85, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(2.35, 1.2, 0.04, 0.015), mix(INK, ROOF, 0.25), [0, 1.85, 0.1], [0, 0, 0], 1, 0, "enamel"],
		[post(0.06, 0.08, 1.2, 8), WOOD, [-0.95, 0.6, 0], [0, 0, 0], 1, 0, "wood"],
		[post(0.06, 0.08, 1.2, 8), WOOD, [0.95, 0.6, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(2.2, 0.08, 0.22, 0.015), mix(WOOD, INK, 0.1), [0, 0.08, 0], [0, 0, 0], 1, 0, "wood"],
		...[-0.72, -0.24, 0.24, 0.72].map((x) => [brick(0.4, 0.78, 0.03, 0.01), mix(INK, CREAM, 0.08), [x, 1.85, 0.13], [0, 0, 0], 1, 0, "enamel"]),
		...[-0.72, -0.24, 0.24, 0.72].map((x) => [brick(0.4, 0.02, 0.035, 0), mix(INK, CREAM, 0.2), [x, 1.85, 0.15], [0, 0, 0], 1, 0, "metal"]),
		...digit(1, -0.72, 1.85, 0.16),
		...digit(2, -0.24, 1.85, 0.16),
		...digit(0, 0.24, 1.85, 0.16),
		...digit(8, 0.72, 1.85, 0.16),
	]),
	popcorn: mold(() => [
		[brick(1.25, 0.85, 0.78, 0.04), RED, [0, 0.72, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.35, 0.08, 0.88, 0.02), mix(ACCENT, CREAM, 0.15), [0, 1.18, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.85, 0.5, 0.05, 0.015), mix(CREAM, TEAL, 0.12), [0, 0.88, 0.4], [0, 0, 0], 1, 0, "glass"],
		[brick(0.9, 0.04, 0.55, 0.01), mix(WOOD, CREAM, 0.1), [0, 1.24, 0.05], [0, 0, 0], 1, 0, "wood"],
		...[-0.42, 0.42].flatMap((x) => [0.32, -0.28].flatMap((z) => [
			[post(0.18, 0.18, 0.08, 12), INK, [x, 0.18, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
			[post(0.07, 0.07, 0.09, 8), mix(CREAM, INK, 0.35), [x, 0.18, z], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		])),
		[brick(0.06, 0.55, 0.06, 0.015), WOOD, [0.62, 0.95, -0.1], [0, 0, 0.4], 1, 0, "wood"],
		[brick(1.4, 0.04, 0.7, 0.01), mix(RED, ACCENT, 0.25), [0, 1.55, 0.05], [0.08, 0, 0], 1, 0, "cloth"],
		...[-0.45, -0.15, 0.15, 0.45].map((x) => [brick(0.16, 0.18, 0.02, 0.004), x < 0 ? CREAM : ACCENT, [x, 1.42, 0.38], [0.1, 0, 0], 1, 0, "cloth"]),
		...[-0.22, -0.05, 0.12, 0.26, 0.02].map((x, i) => [ball(0.055, 6, 5), mix(CREAM, ACCENT, i % 2 ? 0.25 : 0.05), [x, 1.32, 0.04 * (i % 3)], [0, 0, 0], [1.1, 0.8, 1], 0, "cloth"]),
	]),
	bunting: mold(() => [
		[post(0.035, 0.04, 2.5, 6), WOOD, [-1.7, 1.25, 0], [0, 0, 0], 1, 0, "wood"],
		[post(0.035, 0.04, 2.5, 6), WOOD, [1.7, 1.25, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(3.4, 0.018, 0.018, 0), mix(CREAM, WOOD, 0.2), [0, 2.42, 0], [0, 0, 0.06], 1, 0, "cloth"],
		...[-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].map((x, i) => [cut(plateShape(0.2, 0.28, 0.02), 0.02, 0, 2), [RED, ACCENT, TEAL, WALL, CREAM, RED, TEAL][i], [x, 2.22, 0.02], [0, 0, Math.PI], 1, 0, "cloth"]),
	]),
	house: mold(() => houseOf(rich, true)),
	housePlain: mold(() => houseOf(rich, false)),
	crate: mold(() => [
		[brick(0.95, 0.95, 0.95, 0.05), mix(WOOD, CREAM, 0.06), [0, 0.48, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.98, 0.05, 0.98, 0.012), mix(WOOD, INK, 0.12), [0, 0.08, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.98, 0.05, 0.98, 0.012), mix(WOOD, INK, 0.12), [0, 0.9, 0], [0, 0, 0], 1, 0, "wood"],
		...[-0.32, 0, 0.32].map((x) => [brick(0.04, 0.82, 0.02, 0.006), mix(WOOD, INK, 0.18), [x, 0.48, 0.48], [0, 0, 0], 1, 0, "wood"]),
		[ring(0.16, 0.032, Math.PI * 1.35, 12, 6), CREAM, [0.02, 0.58, 0.5], [0, 0, -0.45], 1, 0, "enamel"],
		[pill(0.04, 0.08), CREAM, [0.04, 0.38, 0.5], [0, 0, 0], 1, 0, "enamel"],
		[ball(0.048, 8, 6), CREAM, [0.02, 0.22, 0.5], [0, 0, 0], 1, 0, "enamel"],
	]),
	lamp: mold(() => [
		[post(0.045, 0.07, 2.35, 8), mix(INK, WALL2, 0.15), [0, 1.18, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.12, 0.14, 0.06, 8), mix(INK, WALL2, 0.1), [0, 0.04, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.06, 0.06, 0.22, 0.012), mix(INK, WALL2, 0.1), [0, 2.4, 0.08], [0, 0, 0], 1, 0, "metal"],
		[lathe([[0.03, 0], [0.13, 0.02], [0.15, 0.07], [0.1, 0.12], [0.04, 0.14]], 10), mix(INK, CREAM, 0.12), [0, 2.4, 0.16], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		[ball(0.075, 8, 6), "#ffe2b0", [0, 2.4, 0.26], [0, 0, 0], 1, 1.75, "glass"],
	]),
	string: mold(() => {
		const parts = [[brick(4.4, 0.014, 0.014, 0), mix(INK, CREAM, 0.15), [0, 3.2, 0], [0, 0, 0.08], 1, 0, "cloth"]];
		for (const [s, tall] of [[-1, 3.08], [1, 3.42]]) {
			parts.push([post(0.028, 0.036, tall, 8), mix(INK, WALL2, 0.12), [s * 2.2, tall / 2, 0], [0, 0, 0], 1, 0, "metal"]);
			parts.push([post(0.13, 0.16, 0.07, 12), mix(INK, WALL2, 0.2), [s * 2.2, 0.035, 0], [0, 0, 0], 1, 0, "metal"]);
		}
		const n = rich ? 10 : 6;
		for (let i = 0; i < n; i++) {
			const t = i / (n - 1);
			const x = -2 + t * 4;
			const y = 3.08 - Math.sin(t * Math.PI) * 0.22;
			parts.push([post(0.008, 0.008, 0.08, 4), mix(INK, CREAM, 0.2), [x, y + 0.06, 0], [0, 0, 0], 1, 0, "cloth"]);
			parts.push([ball(0.045, 6, 5), i % 2 ? ACCENT : "#ffe2b0", [x, y, 0], [0, 0, 0], 1, 1.55, "glass"]);
		}
		return parts;
	}),
	booth: mold(() => {
		const parts = [
			[brick(2.4, 0.14, 1.7, 0.03), mix(WOOD, INK, 0.12), [0, 0.07, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(2.2, 1.15, 0.85, 0.03), mix(WALL, WOOD, 0.12), [0, 0.7, 0.05], [0, 0, 0], 1, 0, "wood"],
			[brick(2.28, 0.1, 0.42, 0.02), mix(WOOD, CREAM, 0.1), [0, 1.28, 0.52], [0, 0, 0], 1, 0, "wood"],
			[brick(2.2, 1.85, 0.1, 0.02), mix(WALL2, INK, 0.1), [0, 1.55, -0.72], [0, 0, 0], 1, 0, "plaster"],
			[brick(0.08, 1.7, 1.35, 0.02), mix(WALL2, INK, 0.08), [-1.12, 1.5, -0.05], [0, 0, 0], 1, 0, "plaster"],
			[brick(0.08, 1.7, 1.35, 0.02), mix(WALL2, INK, 0.08), [1.12, 1.5, -0.05], [0, 0, 0], 1, 0, "plaster"],
			[post(0.045, 0.055, 2.2, 6), WOOD, [-1.05, 1.18, 0.68], [0, 0, 0], 1, 0, "wood"],
			[post(0.045, 0.055, 2.2, 6), WOOD, [1.05, 1.18, 0.68], [0, 0, 0], 1, 0, "wood"],
			[brick(1.7, 0.06, 0.28, 0.012), mix(WOOD, INK, 0.1), [0, 1.72, -0.48], [0, 0, 0], 1, 0, "wood"],
			[brick(0.38, 0.32, 0.24, 0.02), mix(TEAL, WALL, 0.15), [-0.55, 1.52, -0.42], [0, 0.15, 0], 1, 0, "enamel"],
			[brick(0.32, 0.26, 0.22, 0.02), mix(ACCENT, WOOD, 0.2), [-0.08, 1.5, -0.4], [0, -0.2, 0], 1, 0, "enamel"],
			[brick(0.28, 0.22, 0.2, 0.02), mix(RED, CREAM, 0.12), [0.38, 1.48, -0.38], [0, 0.25, 0], 1, 0, "enamel"],
			[lathe([[0, 0], [0.08, 0], [0.07, 0.12], [0.04, 0.14]], 8), CREAM, [0.72, 1.34, 0.42], [0, 0, 0], 1, 0, "paper"],
			[post(0.012, 0.012, 0.28, 4), mix(INK, CREAM, 0.2), [0.15, 2.05, 0.15], [0, 0, 0], 1, 0, "cloth"],
			[ball(0.06, 6, 5), "#ffe2b0", [0.15, 1.88, 0.15], [0, 0, 0], 1, 1.55, "glass"],
		];
		for (let i = 0; i < 8; i++) {
			const x = -1.12 + i * 0.32;
			parts.push([brick(0.31, 0.06, 1.35, 0.012), i % 2 ? RED : CREAM, [x, 2.32, 0.02], [0.16, 0, 0], 1, 0, "cloth"]);
			parts.push([brick(0.31, 0.16, 0.03, 0.006), i % 2 ? RED : CREAM, [x, 2.18, 0.68], [0.05, 0, 0], 1, 0, "cloth"]);
		}
		parts.push([brick(2.5, 0.07, 0.1, 0.015), mix(WOOD, INK, 0.1), [0, 2.2, 0.7], [0, 0, 0], 1, 0, "wood"]);
		return parts;
	}),
	ticket: mold(() => [
		[brick(1.85, 0.16, 1.6, 0.03), mix(WALL2, INK, 0.12), [0, 0.08, 0], [0, 0, 0], 1, 0, "stone"],
		[brick(1.7, 2.25, 1.42, 0.04), mix(WALL, CREAM, 0.06), [0, 1.26, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.92, 0.78, 0.08, 0.015), mix(WALL2, INK, 0.1), [-0.28, 1.32, 0.7], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.7, 0.52, 0.04, 0.01), "#ffe2b0", [-0.28, 1.34, 0.74], [0, 0, 0], 1, 1.1, "glass"],
		[brick(0.04, 0.52, 0.03, 0.006), mix(WOOD, INK, 0.1), [-0.28, 1.34, 0.76], [0, 0, 0], 1, 0, "wood"],
		[brick(0.7, 0.04, 0.03, 0.006), mix(WOOD, INK, 0.1), [-0.28, 1.34, 0.76], [0, 0, 0], 1, 0, "wood"],
		[brick(0.78, 0.05, 0.22, 0.01), WOOD, [-0.28, 1.02, 0.8], [0, 0, 0], 1, 0, "wood"],
		[brick(0.22, 0.08, 0.04, 0.008), INK, [-0.28, 1.08, 0.82], [0, 0, 0], 1, 0, "metal"],
		[brick(0.58, 1.78, 0.05, 0.012), mix(WOOD, INK, 0.1), [0.42, 0.98, 0.7], [0, 0, 0], 1, 0, "wood"],
		[brick(0.66, 1.88, 0.04, 0.01), mix(WALL2, INK, 0.15), [0.42, 1.02, 0.68], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.06, 0.06, 0.04, 0.01), BRASS, [0.22, 0.98, 0.74], [0, 0, 0], 1, 0, "gold"],
		[brick(0.7, 0.1, 0.32, 0.015), mix(WALL2, INK, 0.1), [0.42, 0.12, 0.86], [0, 0, 0], 1, 0, "stone"],
		[brick(2.05, 0.1, 1.78, 0.02), ROOF, [0, 2.46, 0.04], [0.04, 0, 0], 1, 0, "enamel"],
		[brick(2.1, 0.06, 0.18, 0.012), mix(ROOF, INK, 0.1), [0, 2.38, 0.88], [0, 0, 0], 1, 0, "enamel"],
		...[-0.66, -0.22, 0.22, 0.66].map((x, i) => [brick(0.4, 0.05, 1.85, 0.01), i % 2 ? ACCENT : WALL2, [x, 2.58, 0.02], [0.1, 0, 0], 1, 0, "cloth"]),
		[brick(1.05, 0.28, 0.05, 0.012), mix(ACCENT, CREAM, 0.1), [-0.08, 1.98, 0.74], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.7, 0.06, 0.02, 0), mix(INK, WALL2, 0.2), [-0.08, 1.98, 0.77], [0, 0, 0], 1, 0, "enamel"],
		[ball(0.05, 6, 5), "#ffe2b0", [-0.62, 2.12, 0.62], [0, 0, 0], 1, 1.5, "glass"],
	]),
	cabinets: mold(() => {
		const parts = [
			[brick(4.6, 0.1, 1.7, 0.02), mix(WALL2, INK, 0.15), [0, 0.05, 0], [0, 0, 0], 1, 0, "stone"],
			[brick(4.8, 0.1, 1.9, 0.02), mix(ROOF, WALL2, 0.15), [0, 2.55, -0.05], [0, 0, 0], 1, 0, "enamel"],
			[post(0.05, 0.06, 2.45, 6), mix(INK, WALL2, 0.2), [-2.2, 1.25, 0.75], [0, 0, 0], 1, 0, "metal"],
			[post(0.05, 0.06, 2.45, 6), mix(INK, WALL2, 0.2), [2.2, 1.25, 0.75], [0, 0, 0], 1, 0, "metal"],
			[brick(4.7, 0.06, 0.08, 0.012), mix(ACCENT, WOOD, 0.25), [0, 2.42, 0.82], [0, 0, 0], 1, 0, "enamel"],
		];
		for (let i = 0; i < 4; i++) {
			const x = -1.65 + i * 1.1;
			const lean = (i - 1.5) * 0.03;
			parts.push([brick(0.92, 1.85, 0.72, 0.03), mix(i % 2 ? WALL2 : ROOF, INK, 0.08), [x, 1.02, -0.05], [0, lean, 0], 1, 0, "enamel"]);
			parts.push([brick(0.7, 0.52, 0.04, 0.01), mix(INK, TEAL, 0.15), [x, 1.45, 0.33], [0, lean, 0], 1, 0.85, "glass"]);
			parts.push([brick(0.62, 0.16, 0.22, 0.015), mix(WOOD, INK, 0.1), [x, 1.02, 0.38], [0.2, lean, 0], 1, 0, "wood"]);
			parts.push([post(0.025, 0.025, 0.12, 6), CREAM, [x - 0.12, 1.12, 0.46], [0.2, 0, 0], 1, 0, "plastic"]);
			parts.push([ball(0.035, 6, 5), i % 2 ? RED : ACCENT, [x - 0.12, 1.2, 0.48], [0, 0, 0], 1, 0, "enamel"]);
			parts.push([brick(0.18, 0.08, 0.03, 0.006), mix(CREAM, WALL, 0.1), [x + 0.16, 1.08, 0.48], [0, 0, 0], 1, 0, "paper"]);
		}
		return parts;
	}),
	ferris: mold(() => {
		const parts = [
			[brick(2.1, 0.18, 1.5, 0.03), mix(WALL2, INK, 0.12), [0, 0.09, 0], [0, 0, 0], 1, 0, "stone"],
			[post(0.08, 0.1, 4.2, 7), mix(WALL2, CREAM, 0.08), [-0.72, 2.05, 0.28], [0.12, 0, 0.28], 1, 0, "metal"],
			[post(0.08, 0.1, 4.2, 7), mix(WALL2, CREAM, 0.08), [0.72, 2.05, 0.28], [0.12, 0, -0.28], 1, 0, "metal"],
			[post(0.07, 0.09, 4.15, 7), mix(WALL2, INK, 0.1), [-0.72, 2.02, -0.42], [-0.16, 0, 0.28], 1, 0, "metal"],
			[post(0.07, 0.09, 4.15, 7), mix(WALL2, INK, 0.1), [0.72, 2.02, -0.42], [-0.16, 0, -0.28], 1, 0, "metal"],
			[brick(1.7, 0.08, 0.08, 0.015), mix(WALL2, CREAM, 0.1), [0, 2.15, -0.05], [0, 0, 0], 1, 0, "metal"],
			[post(0.1, 0.1, 0.85, 8), BRASS, [0, 4.15, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
			[ring(3.15, 0.07, Math.PI * 2, 28, 6), mix(WALL, CREAM, 0.1), [0, 4.15, 0], [0, 0, 0], 1, 0, "enamel"],
			[ring(2.55, 0.04, Math.PI * 2, 22, 5), mix(WALL2, CREAM, 0.1), [0, 4.15, 0], [0, 0, 0], 1, 0, "metal"],
		];
		for (let i = 0; i < 10; i++) {
			const a = (i / 10) * Math.PI * 2 + 0.2;
			const x = Math.cos(a) * 3.15;
			const y = 4.15 + Math.sin(a) * 3.15;
			parts.push([post(0.028, 0.028, 3.05, 5), mix(WALL2, CREAM, 0.12), [Math.cos(a) * 1.55, 4.15 + Math.sin(a) * 1.55, 0], [0, 0, a - Math.PI / 2], 1, 0, "metal"]);
			parts.push([post(0.014, 0.014, 0.42, 4), mix(INK, CREAM, 0.2), [x - 0.12, y - 0.22, 0.06], [0, 0, 0.15], 1, 0, "metal"]);
			parts.push([post(0.014, 0.014, 0.42, 4), mix(INK, CREAM, 0.2), [x + 0.12, y - 0.22, 0.06], [0, 0, -0.15], 1, 0, "metal"]);
			parts.push([brick(0.46, 0.34, 0.32, 0.03), i % 2 ? RED : TEAL, [x, y - 0.58, 0.08], [0, 0, 0], 1, 0, "enamel"]);
			parts.push([brick(0.4, 0.04, 0.28, 0.01), mix(CREAM, WOOD, 0.15), [x, y - 0.4, 0.08], [0, 0, 0], 1, 0, "wood"]);
			parts.push([ball(0.06, 6, 5), "#ffe2b0", [x, y, 0.08], [0, 0, 0], 1, 1.45, "glass"]);
		}
		return parts;
	}),
});
