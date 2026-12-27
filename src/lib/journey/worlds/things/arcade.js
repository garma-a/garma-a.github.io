import { Shape } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, cut, lathe, mold, pill, post, ring, scanned } from "../mold.js";

/* A small Egyptian fairground in the blue hour: sand, wooden booths, canvas, and steel. */

export const WOOD = "#8a6244";
export const WOOD2 = "#6e4c32";
export const CREAM = "#e6d6b8";
export const RED = "#9a4036";
export const STEEL = "#6a6e72";
export const IRON = "#2e3236";
export const SAND = "#a88858";
export const INK = "#1c1e22";
export const LAMP = "#ffe2b4";
export const PLASTIC = "#d8d4cc";

const teaGlass = (x, y, z, turn = 0) => [
	[lathe([[0, 0], [0.026, 0], [0.03, 0.012], [0.024, 0.052], [0.028, 0.068], [0.02, 0.07]], 10), "#d8c8a8", [x, y, z], [0, turn, 0], 1, 0, "glass"],
	[lathe([[0, 0.012], [0.02, 0.014], [0.018, 0.036]], 8), "#8a4a28", [x, y, z], [0, turn, 0], 1, 0, "glass"],
];

const sandOf = (wide) => {
	const parts = [
		[brick(wide, 0.06, 22.4, 0.004), mix(SAND, "#7a6244", 0.12), [0, 0.02, 0], [0, 0, 0], 1, 0, "soil"],
		[brick(wide - 0.25, 0.014, 22.2, 0), mix(SAND, CREAM, 0.1), [0, 0.05, 0], [0, 0, 0], 1, 0, "soil"],
	];
	for (let i = 0; i < 14; i++) {
		const x = ((i * 1.35) % (wide - 1.1)) - (wide - 1.1) / 2;
		const z = -10 + i * 1.45;
		parts.push([brick(0.55 + (i % 4) * 0.22, 0.01, 0.38 + (i % 3) * 0.12, 0), mix(SAND, i % 2 ? "#6e5a40" : "#c4a878", 0.22), [x, 0.056, z], [0, i * 0.37, 0], 1, 0, "soil"]);
	}
	return parts;
};

const plankCrate = (w, h, d, y, tone) => {
	const parts = [];
	const t = 0.028;
	parts.push([brick(w, t, d, 0.004), mix(tone, INK, 0.08), [0, y + t / 2, 0], [0, 0, 0], 1, 0, "wood"]);
	parts.push([brick(w, t, d, 0.004), mix(tone, CREAM, 0.06), [0, y + h - t / 2, 0], [0, 0, 0], 1, 0, "wood"]);
	const rows = Math.max(3, Math.round(h / 0.12));
		for (let i = 0; i < rows; i++) {
		const yy = y + 0.06 + i * ((h - 0.12) / Math.max(1, rows - 1));
		parts.push([brick(w - 0.02, 0.09, t, 0.003), i % 2 ? mix(tone, CREAM, 0.12) : mix(tone, WOOD2, 0.28), [0, yy, d / 2 - t / 2], [0, 0, 0], 1, 0, "wood"]);
		parts.push([brick(w - 0.02, 0.09, t, 0.003), i % 2 ? mix(tone, WOOD2, 0.22) : mix(tone, CREAM, 0.08), [0, yy, -d / 2 + t / 2], [0, 0, 0], 1, 0, "wood"]);
		parts.push([brick(t, 0.09, d - 0.04, 0.003), mix(tone, INK, 0.06), [w / 2 - t / 2, yy, 0], [0, 0, 0], 1, 0, "wood"]);
		parts.push([brick(t, 0.09, d - 0.04, 0.003), mix(tone, INK, 0.1), [-w / 2 + t / 2, yy, 0], [0, 0, 0], 1, 0, "wood"]);
	}
	for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) {
		for (const z of [-d / 2 + 0.04, d / 2 - 0.04]) {
			parts.push([brick(0.05, h, 0.05, 0.006), WOOD2, [x, y + h / 2, z], [0, 0, 0], 1, 0, "wood"]);
		}
	}
	for (const x of [-w * 0.32, 0, w * 0.32]) {
		parts.push([ball(0.01, 6, 4), "#8a8680", [x, y + h * 0.55, d / 2 + 0.004], [0, 0, 0], 1, 0, "metal"]);
		parts.push([ball(0.01, 6, 4), "#8a8680", [x, y + h * 0.22, d / 2 + 0.004], [0, 0, 0], 1, 0, "metal"]);
	}
	return parts;
};

const plasticChair = () => [
	[brick(0.42, 0.04, 0.4, 0.012), PLASTIC, [0, 0.44, 0], [0, 0, 0], 1, 0, "plastic"],
	[brick(0.42, 0.38, 0.04, 0.012), mix(PLASTIC, "#c8c2b6", 0.2), [0, 0.64, -0.18], [0.12, 0, 0], 1, 0, "plastic"],
	...[-0.16, 0.16].flatMap((x) => [-0.15, 0.15].map((z) => [post(0.016, 0.02, 0.42, 6), mix(PLASTIC, INK, 0.08), [x, 0.21, z], [0.04 * Math.sign(x), 0, -0.04 * Math.sign(z)], 1, 0, "plastic"])),
	[brick(0.36, 0.02, 0.02, 0.004), mix(PLASTIC, INK, 0.1), [0, 0.18, 0.14], [0, 0, 0], 1, 0, "plastic"],
];

const stripeRoof = (wide, deep, y, z, red = RED) => {
	const parts = [];
	const n = Math.max(6, Math.round(wide / 0.28));
	const w = wide / n;
		for (let i = 0; i < n; i++) {
			const x = -wide / 2 + w / 2 + i * w;
			parts.push([brick(w - 0.01, 0.05, deep, 0.008), i % 2 ? red : CREAM, [x, y, z], [0.14, 0, 0], 1, 0, "cloth"]);
			parts.push([brick(w - 0.01, 0.28, 0.035, 0.006), i % 2 ? red : CREAM, [x, y - 0.18, z + deep / 2 - 0.02], [0.04, 0, 0], 1, 0, "cloth"]);
		}
	return parts;
};

const boothFrame = (wide, deep) => [
	[brick(wide, 0.1, deep, 0.012), WOOD2, [0, 0.05, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(wide - 0.16, 0.92, 0.08, 0.01), WOOD, [0, 0.56, deep / 2 - 0.08], [0, 0, 0], 1, 0, "wood"],
	[brick(wide - 0.08, 0.06, 0.38, 0.01), mix(WOOD, CREAM, 0.1), [0, 1.04, deep / 2 - 0.02], [0, 0, 0], 1, 0, "wood"],
	[brick(wide - 0.1, 1.7, 0.06, 0.01), mix(WOOD, CREAM, 0.22), [0, 1.15, -deep / 2 + 0.06], [0, 0, 0], 1, 0, "wood"],
	[brick(0.06, 1.7, deep - 0.1, 0.01), WOOD2, [-wide / 2 + 0.05, 1.15, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(0.06, 1.7, deep - 0.1, 0.01), WOOD2, [wide / 2 - 0.05, 1.15, 0], [0, 0, 0], 1, 0, "wood"],
	[post(0.04, 0.05, 2.15, 6), WOOD, [-wide / 2 + 0.08, 1.12, deep / 2 - 0.08], [0, 0, 0], 1, 0, "wood"],
	[post(0.04, 0.05, 2.15, 6), WOOD, [wide / 2 - 0.08, 1.12, deep / 2 - 0.08], [0, 0, 0], 1, 0, "wood"],
	[brick(wide + 0.08, 0.06, 0.08, 0.01), WOOD2, [0, 2.18, deep / 2 - 0.06], [0, 0, 0], 1, 0, "wood"],
	[brick(wide + 0.12, 0.05, deep + 0.1, 0.01), WOOD2, [0, 2.28, 0], [0.1, 0, 0], 1, 0, "wood"],
];

const bulb = (x, y, z) => [
	[post(0.006, 0.006, 0.08, 4), IRON, [x, y + 0.06, z], [0, 0, 0], 1, 0, "rubber"],
	[ball(0.038, 6, 5), LAMP, [x, y, z], [0, 0, 0], 1, 1.55, "glass"],
];

export const casts = (rich) => ({
	tilesDesk: mold(() => sandOf(9.0)),
	tilesPhone: mold(() => sandOf(6.2)),
	table: mold(() => [
		[lathe([[0, 0], [0.42, 0], [0.44, 0.02], [0.4, 0.035], [0, 0.035]], 16), "#c4b49a", [0, 0.74, 0], [0, 0, 0], 1, 0, "enamel"],
		[lathe([[0.04, 0], [0.055, 0.04], [0.038, 0.12], [0.034, 0.52], [0.07, 0.6], [0.04, 0.68]], 10), STEEL, [0, 0.06, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.18, 0.22, 0.03, 10), IRON, [0, 0.03, 0], [0, 0, 0], 1, 0, "metal"],
		...teaGlass(0.12, 0.78, 0.06, 0.3),
		...teaGlass(-0.1, 0.78, -0.05, -0.4),
		[lathe([[0, 0], [0.05, 0], [0.055, 0.016], [0.03, 0.028]], 8), "#c8c0b0", [0.02, 0.78, -0.14], [0, 0, 0], 1, 0, "enamel"],
	]),
	chair: mold(() => plasticChair()),
	stage: mold(() => {
		const parts = [
			[brick(5.4, 0.42, 2.8, 0.02), WOOD2, [0, 0.21, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(5.55, 0.06, 2.95, 0.01), WOOD, [0, 0.45, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(1.2, 0.14, 0.42, 0.012), WOOD, [0, 0.08, 1.62], [0, 0, 0], 1, 0, "wood"],
			[brick(0.95, 0.14, 0.38, 0.012), WOOD, [0, 0.24, 1.42], [0, 0, 0], 1, 0, "wood"],
			[brick(5.1, 0.1, 0.12, 0.012), WOOD2, [0, 2.72, -1.22], [0, 0, 0], 1, 0, "wood"],
			[post(0.07, 0.08, 2.25, 6), WOOD, [-2.5, 1.58, -1.22], [0, 0, 0], 1, 0, "wood"],
			[post(0.07, 0.08, 2.25, 6), WOOD, [2.5, 1.58, -1.22], [0, 0, 0], 1, 0, "wood"],
			[brick(0.18, 1.9, 0.08, 0.01), WOOD, [-2.35, 1.5, -1.18], [0, 0, 0], 1, 0, "wood"],
			[brick(0.18, 1.9, 0.08, 0.01), WOOD, [2.35, 1.5, -1.18], [0, 0, 0], 1, 0, "wood"],
			[brick(1.35, 0.08, 0.72, 0.012), WOOD, [0, 0.96, 0.55], [0, 0, 0], 1, 0, "wood"],
			[brick(0.08, 0.92, 0.08, 0.01), WOOD2, [-0.55, 0.5, 0.28], [0, 0, 0], 1, 0, "wood"],
			[brick(0.08, 0.92, 0.08, 0.01), WOOD2, [0.55, 0.5, 0.28], [0, 0, 0], 1, 0, "wood"],
			[brick(0.08, 0.92, 0.08, 0.01), WOOD2, [-0.55, 0.5, 0.82], [0, 0, 0], 1, 0, "wood"],
			[brick(0.08, 0.92, 0.08, 0.01), WOOD2, [0.55, 0.5, 0.82], [0, 0, 0], 1, 0, "wood"],
			[post(0.09, 0.09, 0.06, 10), RED, [-0.28, 1.03, 0.55], [0, 0, 0], 1, 0, "plastic"],
			[post(0.09, 0.09, 0.06, 10), "#c4a05a", [0.28, 1.03, 0.55], [0, 0, 0], 1, 0, "plastic"],
			[brick(5.2, 0.06, 0.06, 0.01), IRON, [0, 3.05, 0.85], [0, 0, 0], 1, 0, "metal"],
			[post(0.035, 0.04, 2.55, 6), IRON, [-2.45, 1.72, 0.85], [0, 0, 0], 1, 0, "metal"],
			[post(0.035, 0.04, 2.55, 6), IRON, [2.45, 1.72, 0.85], [0, 0, 0], 1, 0, "metal"],
		];
		for (let i = 0; i < 10; i++) {
			const x = -2.15 + i * 0.48;
			const fold = (i % 2 ? 0.1 : -0.08);
			parts.push([brick(0.5, 1.85, 0.05, 0.012), i % 2 ? mix(RED, WOOD2, 0.28) : mix(RED, CREAM, 0.16), [x, 1.72, -1.12 + fold], [0, 0, 0], 1, 0, "cloth"]);
		}
		for (const x of [-1.7, 1.7]) {
			parts.push([post(0.035, 0.04, 0.55, 6), IRON, [x, 2.78, 0.85], [0, 0, 0], 1, 0, "metal"]);
			parts.push([cone(0.2, 0.28, 8), STEEL, [x, 2.48, 1.02], [0.7, 0, 0], 1, 0, "metal"]);
			parts.push([ball(0.09, 8, 6), LAMP, [x, 2.34, 1.14], [0, 0, 0], 1, 2.1, "glass"]);
			parts.push([brick(0.22, 0.05, 0.22, 0.006), IRON, [x, 0.48, 0.85], [0, 0, 0], 1, 0, "metal"]);
		}
		if (rich) {
			parts.push([post(0.01, 0.01, 0.55, 4), IRON, [0.08, 1.55, 0.55], [0.15, 0, 0], 1, 0, "metal"]);
			parts.push([ball(0.03, 6, 5), IRON, [0.08, 1.84, 0.6], [0, 0, 0], 1, 0, "metal"]);
		}
		return parts;
	}),
	wheel: mold(() => {
		const parts = [
			[post(0.05, 0.07, 1.45, 8), WOOD, [0, 0.74, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(0.62, 0.06, 0.4, 0.012), WOOD2, [0, 0.04, 0], [0, 0, 0], 1, 0, "wood"],
			[post(0.78, 0.78, 0.04, 18), WOOD, [0, 1.68, -0.02], [Math.PI / 2, 0, 0], 1, 0, "wood"],
			[ring(0.82, 0.03, Math.PI * 2, 22, 6), WOOD2, [0, 1.68, 0.03], [0, 0, 0], 1, 0, "wood"],
			[post(0.08, 0.08, 0.05, 10), STEEL, [0, 1.68, 0.12], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			[cone(0.05, 0.14, 3), IRON, [0, 2.58, 0.1], [0, 0, 0], 1, 0, "metal"],
		];
		const fields = [CREAM, RED, mix(CREAM, WOOD, 0.2), mix(RED, WOOD, 0.15), CREAM, RED, mix(CREAM, WOOD, 0.12), mix(RED, INK, 0.1)];
		const pie = (r, a0, a1) => {
			const s = new Shape();
			s.moveTo(0, 0);
			for (let i = 0; i <= 6; i++) {
				const a = a0 + ((a1 - a0) * i) / 6;
				s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
			}
			s.lineTo(0, 0);
			return s;
		};
		for (let i = 0; i < 8; i++) {
			const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
			parts.push([cut(pie(0.74, a0 + 0.03, a0 + Math.PI / 4 - 0.03), 0.02, 0, 3), fields[i], [0, 1.68, 0.03], [0, 0, 0], 1, 0, "enamel"]);
		}
		return parts;
	}),
	prize: mold(() => {
		const parts = [
			[brick(2.05, 1.85, 0.08, 0.012), mix(WOOD, CREAM, 0.08), [0, 1.5, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(2.18, 0.08, 0.14, 0.01), WOOD2, [0, 2.46, 0.02], [0, 0, 0], 1, 0, "wood"],
			[post(0.045, 0.055, 1.45, 6), WOOD2, [-0.94, 0.72, 0], [0, 0, 0], 1, 0, "wood"],
			[post(0.045, 0.055, 1.45, 6), WOOD2, [0.94, 0.72, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(1.95, 0.05, 0.12, 0.008), WOOD2, [0, 0.08, 0], [0, 0, 0], 1, 0, "wood"],
			...bulb(-0.7, 2.28, 0.12),
			...bulb(0.7, 2.28, 0.12),
		];
		const toys = [
			[-0.62, 2.02, "#c4a882"],
			[0.02, 2.06, "#d8c8a0"],
			[0.64, 2.0, "#b89070"],
			[-0.6, 1.38, "#c8b090"],
			[0.04, 1.4, "#a87858"],
			[0.66, 1.36, "#d0c0a0"],
			[-0.52, 0.82, "#b89870"],
			[0.22, 0.84, "#c4a888"],
		];
		for (const [x, y, c] of toys) {
			parts.push([ball(0.13, 8, 6), c, [x, y, 0.14], [0, 0, 0], [1.15, 1.35, 0.72], 0, "cloth"]);
			parts.push([ball(0.085, 7, 5), mix(c, CREAM, 0.18), [x, y + 0.19, 0.14], [0, 0, 0], 1, 0, "cloth"]);
			parts.push([ball(0.04, 6, 4), mix(c, WOOD, 0.15), [x - 0.07, y + 0.27, 0.12], [0, 0, 0], 1, 0, "cloth"]);
			parts.push([ball(0.04, 6, 4), mix(c, WOOD, 0.15), [x + 0.07, y + 0.27, 0.12], [0, 0, 0], 1, 0, "cloth"]);
			parts.push([post(0.006, 0.006, 0.12, 4), IRON, [x, y + 0.34, 0.08], [0, 0, 0], 1, 0, "metal"]);
		}
		return parts;
	}),
	gallery: mold(() => {
		const parts = [
			...boothFrame(2.5, 1.55),
			...stripeRoof(2.62, 1.7, 2.32, 0.02),
			[brick(2.2, 0.05, 0.28, 0.008), WOOD, [0, 1.42, -0.22], [0, 0, 0], 1, 0, "wood"],
			[brick(2.2, 0.05, 0.28, 0.008), WOOD, [0, 1.74, -0.28], [0, 0, 0], 1, 0, "wood"],
			...bulb(0, 2.05, 0.2),
			...bulb(-0.7, 2.08, 0.35),
			...bulb(0.7, 2.08, 0.35),
		];
		for (let i = 0; i < 6; i++) {
			const x = -0.85 + i * 0.34;
			parts.push([lathe([[0, 0], [0.062, 0], [0.066, 0.02], [0.058, 0.16], [0.06, 0.18], [0, 0.18]], 10), i % 2 ? "#c4c0b8" : "#d0ccc4", [x, 1.45, -0.18], [0, 0, 0], 1, 0, "metal"]);
			parts.push([lathe([[0, 0], [0.056, 0], [0.06, 0.02], [0.052, 0.15], [0.054, 0.17], [0, 0.17]], 10), i % 2 ? "#d0ccc4" : "#b8b4ac", [x + 0.08, 1.77, -0.24], [0, 0, 0], 1, 0, "metal"]);
		}
		for (const [x, z, c] of [[-0.32, 0.46, CREAM], [0.02, 0.52, mix(CREAM, RED, 0.12)], [0.3, 0.44, CREAM], [0.12, 0.38, mix(CREAM, WOOD, 0.1)]]) {
			parts.push([ball(0.05, 8, 6), c, [x, 1.1, z], [0, 0, 0], 1, 0, "cloth"]);
		}
		return parts;
	}),
	tea: mold(() => {
		const parts = [
			[brick(1.35, 0.08, 0.78, 0.012), WOOD2, [0, 0.86, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(1.28, 0.78, 0.7, 0.012), WOOD, [0, 0.45, 0], [0, 0, 0], 1, 0, "wood"],
			[brick(1.42, 0.05, 0.86, 0.01), mix(WOOD, CREAM, 0.08), [0, 0.92, 0], [0, 0, 0], 1, 0, "wood"],
			[lathe([[0, 0], [0.2, 0], [0.22, 0.05], [0.17, 0.1], [0.18, 0.36], [0.14, 0.44], [0.06, 0.5], [0.045, 0.6], [0, 0.62]], 14), "#c4a46a", [0, 0.94, 0], [0, 0, 0], 1, 0, "gold"],
			[lathe([[0.045, 0], [0.055, 0.02], [0.032, 0.1]], 8), STEEL, [0, 1.54, 0], [0, 0, 0], 1, 0, "metal"],
			[post(0.014, 0.014, 0.2, 6), STEEL, [0.2, 1.22, 0], [0, 0, 1.1], 1, 0, "metal"],
			[lathe([[0, 0], [0.04, 0], [0.045, 0.08], [0.03, 0.1]], 8), "#c8c0b0", [0.28, 0.94, 0.12], [0, 0, 0], 1, 0, "enamel"],
			...teaGlass(-0.28, 0.94, 0.16, 0.2),
			...teaGlass(-0.12, 0.94, 0.22, -0.3),
			[post(0.03, 0.035, 0.7, 6), IRON, [0.55, 1.28, -0.2], [0, 0, 0], 1, 0, "metal"],
			...bulb(0.55, 1.62, -0.2),
		];
		return parts;
	}),
	generator: mold(() => [
		[brick(0.95, 0.62, 0.58, 0.02), "#4a4e46", [0, 0.38, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.98, 0.06, 0.62, 0.01), IRON, [0, 0.72, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.22, 0.18, 0.04, 0.006), STEEL, [-0.22, 0.42, 0.3], [0, 0, 0], 1, 0, "metal"],
		[brick(0.28, 0.08, 0.04, 0.006), "#c4a05a", [0.22, 0.5, 0.3], [0, 0, 0], 1, 0, "enamel"],
		...[-0.28, -0.14, 0, 0.14, 0.28].map((x) => [brick(0.04, 0.22, 0.02, 0), IRON, [x, 0.38, 0.3], [0, 0, 0], 1, 0, "metal"]),
		[post(0.04, 0.04, 0.12, 8), IRON, [0.38, 0.78, -0.1], [0, 0, 0], 1, 0, "metal"],
		[brick(0.7, 0.04, 0.04, 0.006), IRON, [0.55, 0.08, 0.42], [0, 0.4, 0], 1, 0, "rubber"],
		[brick(0.04, 0.04, 0.85, 0.006), IRON, [0.82, 0.06, 0.78], [0, 0.15, 0], 1, 0, "rubber"],
		[brick(1.05, 0.08, 0.68, 0.01), "#5a564e", [0, 0.04, 0], [0, 0, 0], 1, 0, "concrete"],
		[post(0.03, 0.03, 0.18, 6), STEEL, [-0.38, 0.12, 0.22], [0, 0, 0], 1, 0, "metal"],
		[post(0.03, 0.03, 0.18, 6), STEEL, [0.38, 0.12, 0.22], [0, 0, 0], 1, 0, "metal"],
	]),
	crate: mold(() => plankCrate(0.72, 0.52, 0.52, 0, WOOD)),
	crateSmall: mold(() => plankCrate(0.52, 0.38, 0.4, 0, mix(WOOD, CREAM, 0.08))),
	sign: mold(() => [
		[brick(0.72, 0.72, 0.06, 0.012), WOOD, [0, 1.15, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.78, 0.78, 0.03, 0.008), WOOD2, [0, 1.15, -0.02], [0, 0, 0], 1, 0, "wood"],
		[post(0.035, 0.045, 1.15, 6), WOOD2, [0, 0.58, 0], [0, 0, 0], 1, 0, "wood"],
		[brick(0.28, 0.04, 0.16, 0.008), WOOD2, [0, 0.03, 0], [0, 0, 0], 1, 0, "wood"],
		[ring(0.16, 0.035, Math.PI * 1.35, 14, 6), CREAM, [0.01, 1.28, 0.04], [0, 0, -0.45], 1, 0, "enamel"],
		[pill(0.035, 0.08), CREAM, [0.02, 1.08, 0.04], [0, 0, 0], 1, 0, "enamel"],
		[ball(0.04, 8, 6), CREAM, [0.01, 0.94, 0.04], [0, 0, 0], 1, 0, "enamel"],
	]),
	lamp: mold(() => [
		[post(0.04, 0.06, 3.4, 8), IRON, [0, 1.7, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.12, 0.16, 0.08, 8), IRON, [0, 0.04, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.22, 0.05, 0.22, 0.008), STEEL, [0, 0.02, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.05, 0.28, 0.008), IRON, [0, 3.38, 0.1], [0, 0, 0], 1, 0, "metal"],
		[lathe([[0.03, 0], [0.12, 0.02], [0.14, 0.08], [0.09, 0.14], [0.03, 0.16]], 10), STEEL, [0, 3.38, 0.2], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		[ball(0.07, 8, 6), LAMP, [0, 3.38, 0.3], [0, 0, 0], 1, 1.7, "glass"],
	]),
	string: mold(() => {
		const parts = [[brick(6.4, 0.014, 0.014, 0), IRON, [0, 3.55, 0], [0, 0, 0.04], 1, 0, "rubber"]];
		for (const [s, tall] of [[-1, 3.42], [1, 3.72]]) {
			parts.push([post(0.035, 0.045, tall, 8), IRON, [s * 3.15, tall / 2, 0], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.24, 0.06, 0.24, 0.008), STEEL, [s * 3.15, 0.03, 0], [0, 0, 0], 1, 0, "metal"]);
			parts.push([post(0.012, 0.012, 0.08, 5), STEEL, [s * 3.15, 0.09, 0.08], [0, 0, 0], 1, 0, "metal"]);
		}
		const n = rich ? 13 : 8;
		for (let i = 0; i < n; i++) {
			const t = i / (n - 1);
			const x = -2.9 + t * 5.8;
			const y = 3.42 - Math.sin(t * Math.PI) * 0.38;
			parts.push(...bulb(x, y, 0));
		}
		return parts;
	}),
	booth: mold(() => {
		const parts = [
			...boothFrame(2.35, 1.55),
			...stripeRoof(2.55, 1.75, 2.34, 0.04),
			[brick(1.55, 0.05, 0.28, 0.008), WOOD, [0, 1.52, -0.18], [0, 0, 0], 1, 0, "wood"],
			[brick(1.55, 0.05, 0.28, 0.008), WOOD, [0, 1.88, -0.22], [0, 0, 0], 1, 0, "wood"],
			[ball(0.12, 8, 6), mix(CREAM, WOOD, 0.12), [-0.48, 1.66, -0.16], [0, 0, 0], [1.1, 1.25, 0.7], 0, "cloth"],
			[ball(0.11, 8, 6), mix(RED, CREAM, 0.25), [0.02, 1.64, -0.14], [0, 0, 0], [1.05, 1.2, 0.7], 0, "cloth"],
			[ball(0.11, 8, 6), mix(WOOD, CREAM, 0.2), [0.5, 1.65, -0.15], [0, 0, 0], [1.1, 1.15, 0.7], 0, "cloth"],
			[ball(0.1, 7, 5), mix(CREAM, RED, 0.15), [-0.22, 2.02, -0.18], [0, 0, 0], [1.1, 1.2, 0.7], 0, "cloth"],
			[ball(0.1, 7, 5), mix(WOOD, CREAM, 0.1), [0.28, 2.02, -0.18], [0, 0, 0], [1.05, 1.15, 0.7], 0, "cloth"],
			[lathe([[0, 0], [0.05, 0], [0.055, 0.1], [0.03, 0.12]], 8), "#c8c0b0", [0.7, 1.08, 0.62], [0, 0, 0], 1, 0, "enamel"],
			...bulb(0.1, 1.98, 0.2),
			...bulb(-0.7, 2.08, 0.55),
			...bulb(0.7, 2.08, 0.55),
		];
		return parts;
	}),
	ticket: mold(() => [
		...boothFrame(1.85, 1.45),
		...stripeRoof(2.0, 1.6, 2.32, 0.02, mix(RED, WOOD, 0.1)),
		[brick(0.82, 0.62, 0.04, 0.008), WOOD2, [-0.18, 1.4, 0.7], [0, 0, 0], 1, 0, "wood"],
		[brick(0.64, 0.46, 0.02, 0.006), "#2a241c", [-0.18, 1.42, 0.73], [0, 0, 0], 1, 0.45, "glass"],
		[brick(0.7, 0.04, 0.18, 0.006), WOOD, [-0.18, 1.08, 0.8], [0, 0, 0], 1, 0, "wood"],
		...bulb(-0.55, 2.05, 0.45),
	]),
	ferris: mold(() => {
		const parts = [
			[brick(2.4, 0.12, 1.7, 0.016), "#8a8478", [0, 0.06, 0], [0, 0, 0], 1, 0, "concrete"],
			[post(0.07, 0.09, 4.6, 8), STEEL, [-0.85, 2.25, 0.32], [0.1, 0, 0.26], 1, 0, "metal"],
			[post(0.07, 0.09, 4.6, 8), STEEL, [0.85, 2.25, 0.32], [0.1, 0, -0.26], 1, 0, "metal"],
			[post(0.06, 0.08, 4.5, 8), STEEL, [-0.85, 2.2, -0.48], [-0.14, 0, 0.26], 1, 0, "metal"],
			[post(0.06, 0.08, 4.5, 8), STEEL, [0.85, 2.2, -0.48], [-0.14, 0, -0.26], 1, 0, "metal"],
			[brick(1.9, 0.07, 0.07, 0.01), STEEL, [0, 2.2, -0.06], [0, 0, 0], 1, 0, "metal"],
			[brick(0.28, 0.08, 0.28, 0.01), IRON, [-0.85, 0.1, 0.55], [0, 0, 0], 1, 0, "metal"],
			[brick(0.28, 0.08, 0.28, 0.01), IRON, [0.85, 0.1, 0.55], [0, 0, 0], 1, 0, "metal"],
			[post(0.09, 0.09, 0.7, 8), STEEL, [0, 4.45, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			[ring(3.35, 0.055, Math.PI * 2, 28, 6), STEEL, [0, 4.45, 0], [0, 0, 0], 1, 0, "metal"],
			[ring(3.35, 0.055, Math.PI * 2, 28, 6), STEEL, [0, 4.45, -0.22], [0, 0, 0], 1, 0, "metal"],
			[ring(2.55, 0.03, Math.PI * 2, 22, 5), mix(STEEL, IRON, 0.2), [0, 4.45, -0.1], [0, 0, 0], 1, 0, "metal"],
		];
		const cabins = rich ? 10 : 8;
		for (let i = 0; i < cabins; i++) {
			const a = (i / cabins) * Math.PI * 2 + 0.18;
			const x = Math.cos(a) * 3.35;
			const y = 4.45 + Math.sin(a) * 3.35;
			parts.push([post(0.022, 0.022, 3.2, 5), STEEL, [Math.cos(a) * 1.62, 4.45 + Math.sin(a) * 1.62, -0.1], [0, 0, a - Math.PI / 2], 1, 0, "metal"]);
			parts.push([post(0.012, 0.012, 0.38, 4), IRON, [x - 0.14, y - 0.2, 0.02], [0, 0, 0.12], 1, 0, "metal"]);
			parts.push([post(0.012, 0.012, 0.38, 4), IRON, [x + 0.14, y - 0.2, 0.02], [0, 0, -0.12], 1, 0, "metal"]);
			parts.push([brick(0.62, 0.08, 0.42, 0.01), WOOD, [x, y - 0.7, 0.04], [0, 0, 0], 1, 0, "wood"]);
			parts.push([brick(0.62, 0.38, 0.05, 0.01), i % 2 ? RED : CREAM, [x, y - 0.5, 0.24], [0, 0, 0], 1, 0, "enamel"]);
			parts.push([brick(0.05, 0.38, 0.38, 0.008), STEEL, [x - 0.28, y - 0.5, 0.04], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.05, 0.38, 0.38, 0.008), STEEL, [x + 0.28, y - 0.5, 0.04], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.58, 0.04, 0.36, 0.008), mix(CREAM, WOOD, 0.1), [x, y - 0.3, 0.04], [0, 0, 0], 1, 0, "cloth"]);
			parts.push([ball(0.055, 6, 5), LAMP, [x, y + 0.04, 0.04], [0, 0, 0], 1, 1.45, "glass"]);
		}
		return parts;
	}),
	wall: mold(() => [
		[brick(4.2, 3.4, 0.22, 0.02), "#cfc0a4", [0, 1.7, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(4.3, 0.12, 0.28, 0.012), "#b8a888", [0, 3.42, 0], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.7, 0.95, 0.02, 0.004), mix(RED, CREAM, 0.25), [-1.2, 1.7, 0.12], [0, 0, 0.04], 1, 0, "paper"],
		[brick(0.55, 0.75, 0.02, 0.004), mix(CREAM, WOOD, 0.2), [-0.35, 1.55, 0.12], [0, 0, -0.06], 1, 0, "paper"],
		[brick(0.62, 0.82, 0.02, 0.004), mix(WOOD, CREAM, 0.15), [0.55, 1.75, 0.12], [0, 0, 0.03], 1, 0, "paper"],
		[brick(0.48, 0.64, 0.02, 0.004), mix(RED, WOOD, 0.2), [1.35, 1.5, 0.12], [0, 0, -0.05], 1, 0, "paper"],
	]),
	scannedCrate: scanned("crate", mold(() => plankCrate(0.52, 0.45, 1.1, 0, WOOD)), 0.85),
	scannedChair: scanned("chair", mold(() => plasticChair()), 0.95),
	scannedTea: scanned("cafe", mold(() => [
		[lathe([[0.26, 0], [0.3, 0.025], [0.28, 0.05], [0.055, 0.07], [0.048, 0.7], [0.2, 0.72], [0.23, 0.76]], 12), "#c8a060", [0, 0, 0], [0, 0, 0], 1, 0, "gold"],
	]), 1.05),
});
