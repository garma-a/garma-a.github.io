import { Color, Group, InstancedMesh, MeshBasicMaterial, Shape } from "three";
import { mix } from "./palettes.js";
import { HALF as ROAD, RISE, WALK } from "./road.js";
import { around } from "./sets/parts/furniture.js";
import { framed, marquee, truss } from "./sets/parts/signs.js";
import { ball, brick, crossShape, cut, lathe, mold, pill, plateShape, post, ring } from "./worlds/mold.js";

/* Gates over the road. Every stop has an entrance of its own, built the way somebody would really
   build it, and behind it strings of lamps and paper flags lead to the stop, like in the streets of
   Cairo before a feast. Everything keeps a hole of 3.8 x 3.4 free for whoever rides through. */

const flat = [0, 0, 0];
const lay = [Math.PI / 2, 0, 0];

/* ───────── Lamps and flags on a string ───────── */

/** Poles stand on the pavement, just outside the kerb. */
const span = () => ROAD + 0.55;
const HIGH = 3.95;
const LAMPS = 9;
/** How high the string hangs, from -1 to 1 across the road. */
const hang = (t) => HIGH - 0.08 - (1 - t * t) * 0.42;

const string = ({ metal, card }, phone) => {
	const pole = mix(metal, "#1c1f2e", 0.35);
	// Paper that hung in the sun for a summer.
	const flags = ["#9c4d3f", "#d8ceb5", "#54707e", "#b38f4c", "#d8ceb5"].map((ink) => mix(ink, card, 0.08));
	const wires = phone ? 8 : 16;
	return mold([
		...[-1, 1].flatMap((s) => [
			[lathe([[0.001, 0], [0.13, 0], [0.13, 0.05], [0.085, 0.1], [0.07, 0.3], [0.042, 0.36], [0.036, HIGH], [0.001, HIGH]], phone ? 10 : 16), pole, [s * span(), 0, 0], flat, 1, 0, "enamel"],
			[ball(0.06, 12, 9), "#c9a45c", [s * span(), HIGH + 0.05, 0], flat, 1, 0, "gold"],
			[post(0.052, 0.052, 0.05, 12), "#c9a45c", [s * span(), 1.25, 0], flat, 1, 0, "gold"],
			// A curl of iron that holds the string.
			[ring(0.12, 0.011, Math.PI * 1.3, 14, 6), pole, [s * (span() - 0.13), HIGH - 0.17, 0], [0, 0, s > 0 ? 0 : Math.PI * 0.7], 1, 0, "enamel"],
		]),
		...around(wires, (i) => {
			const [a, b] = [(i / wires) * 2 - 1, ((i + 1) / wires) * 2 - 1];
			const [ax, ay, bx, by] = [a * span(), hang(a), b * span(), hang(b)];
			return [post(0.008, 0.008, Math.hypot(bx - ax, by - ay) + 0.01, 5), "#15161f", [(ax + bx) / 2, (ay + by) / 2, 0], [0, 0, Math.atan2(by - ay, bx - ax) - Math.PI / 2], 1, 0, "rubber"];
		}),
		...around(LAMPS, (i) => {
			const t = ((i + 0.5) / LAMPS) * 2 - 1;
			return [post(0.02, 0.026, 0.05, 8), "#1b1c26", [t * span(), hang(t) - 0.03, 0], flat, 1, 0, "plastic"];
		}),
		// Two paper flags between two lamps, every one cut like a tongue.
		...around((LAMPS - 1) * 2, (i) => {
			const t = ((Math.floor(i / 2) + (i % 2 ? 1.18 : 0.82)) / LAMPS) * 2 - 1;
			return [cut(new Shape().moveTo(-0.07, 0).lineTo(0.07, 0).lineTo(0.07, -0.13).lineTo(0, -0.2).lineTo(-0.07, -0.13).closePath(), 0.004, 0), flags[i % flags.length], [t * span(), hang(t) - 0.005, 0], [0.06 * ((i % 3) - 1), 0.12 * ((i % 5) - 2), 0], 1, 0, "flag"];
		}),
	]);
};

/* ───────── The entrances ───────── */

const foot = (x, w, colour) => [
	[brick(w, 0.22, w, 0.03), "#8b8784", [x, 0.11, 0], flat, 1, 0, "hewn"],
	[brick(w * 0.8, 0.03, w * 0.8, 0.006), colour, [x, 0.235, 0], flat, 1, 0, "metal"],
	...[-1, 1].flatMap((a) => [-1, 1].map((b) => [post(0.018, 0.018, 0.05, 6), "#aab2bf", [x + a * w * 0.32, 0.26, b * w * 0.32], flat, 1, 0, "metal"])),
];
const turned = (list, make) => list.map(([shape, ink, at, turn, ...rest]) => [shape, ink, make(at), turn, ...rest]);

const entrances = {
	/** A bridge of steel over the road, like the ones that carry the signs of a highway. */
	gantry({ frame, metal, line, second, card }) {
		const steel = mix(frame, metal, 0.4);
		const [x, y] = [2.42, 4.42];
		return {
			name: { y, z: 0.3 },
			parts: [
				...[-1, 1].flatMap((s) => [
					...truss("y", y - 0.05, 0.32, 9, steel, [s * x, 0.24, 0]),
					...foot(s * x, 0.62, steel),
					// Stripes for whoever drives too close.
					...around(4, (i) => [brick(0.36, 0.09, 0.36, 0.008), i % 2 ? "#efe6d2" : mix(line, card, 0.15), [s * x, 0.36 + i * 0.09, 0], flat, 1, 0, "enamel"]),
					[brick(0.44, 0.05, 0.44, 0.01), steel, [s * x, y + 0.24, 0], flat, 1, 0, "enamel"],
				]),
				...truss("x", x * 2 - 0.3, 0.36, 12, steel, [-x + 0.15, y + 0.02, 0]),
				...marquee(3.5, 0.78, y, 0.26, { frame: mix(metal, "#e8e2d6", 0.2), face: card, lamp: mix(line, "#fff2dc", 0.6) }),
				// The box with the switches, and its cable.
				[brick(0.26, 0.4, 0.16, 0.02), "#c9ccd2", [x, 1.35, 0.24], flat, 1, 0, "enamel"],
				[brick(0.012, 0.06, 0.02, 0.003), "#2a2d38", [x + 0.08, 1.35, 0.33], flat, 1, 0, "plastic"],
				[cut(new Shape().moveTo(0, 0.06).lineTo(0.015, 0).lineTo(0.045, 0.005).lineTo(-0.005, -0.07).lineTo(0, -0.012).lineTo(-0.035, -0.012).closePath(), 0.003, 0), "#e8b13a", [x - 0.03, 1.42, 0.322], flat],
				[pill(0.014, 2.2, 6), "#15161f", [x + 0.05, 2.66, 0.2], flat, 1, 0, "rubber"],
				...[-1, 1].flatMap((s) => [
					[post(0.013, 0.013, 0.44, 8), "#20232e", [s * 1.98, y - 0.4, 0.2], [-0.35, 0, 0], 1, 0, "metal"],
					[brick(0.12, 0.09, 0.14, 0.015), "#20232e", [s * 1.98, y - 0.62, 0.3], [0.5, -s * 0.3, 0], 1, 0, "plastic"],
					[post(0.045, 0.045, 0.012, 14), mix(s < 0 ? line : second, "#ffffff", 0.5), [s * 1.97, y - 0.65, 0.37], [Math.PI / 2 + 0.5, 0, 0], 1, 2],
				]),
			],
		};
	},
	/** A crane of the harbour, on wheels, that lifts containers over the road. */
	crane({ metal, line, second, card }, phone) {
		const [paint, dark, steel] = ["#b58a2c", "#3a3d40", mix(metal, "#9aa0a2", 0.5)];
		const y = 4.5;
		// Every leg is a box of steel that leans inwards a little.
		const leg = (s, z) => {
			const [from, to] = [[s * 2.62, 0.62, z * 1.05], [s * 2.36, 4.25, z * 0.42]];
			const [dx, dy, dz] = to.map((v, i) => v - from[i]);
			return [brick(0.24, Math.hypot(dx, dy, dz), 0.2, 0.01), paint, from.map((v, i) => (v + to[i]) / 2), [Math.atan2(dz, dy), 0, -Math.atan2(dx, dy)], 1, 0, "enamel"];
		};
		return {
			name: { y, z: 0.5 },
			parts: [
				...[-1, 1].flatMap((s) => [
					leg(s, -1),
					leg(s, 1),
					[brick(0.34, 0.34, 2.7, 0.015), paint, [s * 2.62, 0.62, 0], flat, 1, 0, "enamel"],
					[brick(0.14, 0.14, 1.25, 0.008), paint, [s * 2.48, 2.5, 0], flat, 1, 0, "enamel"],
					...[-1, 1].flatMap((z) => [
						[post(0.31, 0.31, 0.24, 22), "#1d1e20", [s * 2.62, 0.31, z * 1.02], [0, 0, Math.PI / 2], 1, 0, "rubber"],
						[post(0.16, 0.16, 0.26, 14), steel, [s * 2.62, 0.31, z * 1.02], [0, 0, Math.PI / 2], 1, 0, "metal"],
						[brick(0.38, 0.5, 0.7, 0.02), dark, [s * 2.62, 0.6, z * 1.02], flat, [1, 0.55, 1], 0, "metal"],
						// Black and yellow, for whoever does not look where they drive.
						...around(3, (i) => [brick(0.345, 0.1, 0.02, 0), i % 2 ? "#d8b23c" : "#1d1e20", [s * 2.62, 0.5 + i * 0.1, z * 1.355], [0, 0, 0.0], 1, 0, "enamel"]),
					]),
					// A ladder on the outside, and a lamp that looks down.
					...(phone ? [] : around(11, (i) => [brick(0.02, 0.02, 0.36, 0), steel, [s * (2.77 - i * 0.024), 1 + i * 0.3, 0.78 - i * 0.03], flat, 1, 0, "metal"])),
					[brick(0.24, 0.1, 0.2, 0.01), dark, [s * 1.7, y - 0.52, 0.42], [0.5, 0, 0], 1, 0, "metal"],
					[brick(0.18, 0.02, 0.14, 0), mix(s < 0 ? line : second, "#fff2dc", 0.75), [s * 1.7, y - 0.57, 0.44], [0.5, 0, 0], 1, 1.8],
				]),
				// Two girders with a walkway between them, and the winch that runs on top.
				...[-0.36, 0.3].map((z) => [brick(5.5, 0.5, 0.16, 0.01), paint, [0, y + 0.1, z], flat, 1, 0, "enamel"]),
				...[-0.36, 0.3].flatMap((z) => [-0.14, 0.34].map((dy) => [brick(5.52, 0.04, 0.24, 0), mix(paint, "#4a3a18", 0.25), [0, y + dy, z], flat, 1, 0, "enamel"])),
				[brick(5.3, 0.03, 0.46, 0), steel, [0, y + 0.3, -0.03], flat, 1, 0, "metal"],
				...[0.62, 0.92].map((dy) => [post(0.015, 0.015, 5.3, 6), steel, [0, y + dy, 0.34], [0, 0, Math.PI / 2], 1, 0, "metal"]),
				...around(phone ? 6 : 11, (i, a, n = phone ? 6 : 11) => [post(0.014, 0.014, 0.6, 6), steel, [(i / (n - 1) - 0.5) * 5.3, y + 0.62, 0.34], flat, 1, 0, "metal"]),
				[brick(0.9, 0.42, 0.62, 0.02), dark, [-1.35, y + 0.6, -0.05], flat, 1, 0, "metal"],
				[post(0.17, 0.17, 0.66, 18), steel, [-0.72, y + 0.55, -0.05], [Math.PI / 2, 0, 0], 1, 0, "metal"],
				...marquee(3.4, 0.7, y + 0.1, 0.42, { frame: dark, face: card, lamp: mix(line, "#fff2dc", 0.6), every: 0.22 }),
			],
		};
	},
	/** A gate of the old town: courses of light and dark stone, a pointed arch, and lanterns. */
	arch({ metal, line, dark, card }, phone) {
		const stone = mix("#dccaa6", metal, 0.16);
		const deep = mix("#a0634a", metal, 0.24);
		const [inner, spring] = [1.92, 1.75];
		// Two circles whose middles lie apart, so they meet in a point.
		const bent = (t, grow = 0) => {
			const [off, radius] = [0.55, inner + 0.55 + grow];
			const a = t * Math.acos(off / radius);
			return [Math.cos(a) * radius - off, spring + Math.sin(a) * radius, a];
		};
		const wall = new Shape().moveTo(inner, 0).lineTo(2.72, 0).lineTo(2.72, 4.95).lineTo(-2.72, 4.95).lineTo(-2.72, 0).lineTo(-inner, 0);
		const steps = 14;
		for (let i = 0; i <= steps; i++) wall.lineTo(-bent(i / steps)[0], bent(i / steps)[1]);
		for (let i = steps - 1; i >= 0; i--) wall.lineTo(...bent(i / steps).slice(0, 2));
		wall.closePath();
		const stones = 9;
		return {
			name: { y: 4.66, z: 0.46 },
			parts: [
				[cut(wall, 0.6, 0.02, 1), stone, [0, 0, -0.3], flat, 1, 0, "hewn"],
				// Every second course is dark, and every stone sits a little different.
				...[-1, 1].flatMap((s) => around(3, (i) => [brick(0.8, 0.3, 0.7, 0.018), deep, [s * 2.32, 0.42 + i * 0.6, 0], flat, 1, 0, "hewn"])),
				...[-1, 1].flatMap((s) => around(stones, (i) => {
					const [x, y, a] = bent((i + 0.5) / stones, 0.2);
					return [brick(0.46, 0.335, 0.72, 0.012), i % 2 ? deep : mix(stone, "#ffffff", 0.18), [s * x, y, 0], [0, 0, s * a], 1, 0, "hewn"];
				})),
				[cut(new Shape().moveTo(-0.13, -0.24).lineTo(0.13, -0.24).lineTo(0.2, 0.2).lineTo(-0.2, 0.2).closePath(), 0.78, 0.015, 1), mix(stone, "#ffffff", 0.18), [0, 4.12, -0.39], flat, 1, 0, "hewn"],
				// The ledge, and the crown on the wall.
				...[[5.66, 0.09, 0.82, 4.32], [5.76, 0.11, 0.9, 4.98]].map(([w, h, d, y]) => [brick(w, h, d, 0.02), mix(stone, "#ffffff", 0.1), [0, y, 0], flat, 1, 0, "hewn"]),
				...around(9, (i) => [
					[brick(0.38, 0.2, 0.3, 0.02), stone, [(i - 4) * 0.62, 5.12, 0.1], flat, 1, 0, "hewn"],
					[cut(new Shape().moveTo(-0.19, 0).lineTo(0.19, 0).lineTo(0.1, 0.12).lineTo(0.1, 0.18).lineTo(0, 0.32).lineTo(-0.1, 0.18).lineTo(-0.1, 0.12).closePath(), 0.26, 0.012, 1), stone, [(i - 4) * 0.62, 5.2, -0.03], flat, 1, 0, "hewn"],
				]),
				...framed(3.3, 0.5, { frame: "#b98f4a", face: mix(card, dark, 0.3), edge: 0.05, deep: 0.1, finish: "gold" }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + 4.66, z + 0.4], ...rest]),
				...[-1, 1].flatMap((s) => lantern(s * 2.32, 3.55, 0.62, mix(line, "#ffd9a0", 0.65), phone)),
				...[-1, 1].map((s) => [brick(0.98, 0.16, 0.86, 0.02), mix(stone, "#4a4650", 0.3), [s * 2.32, 0.08, 0], flat, 1, 0, "hewn"]),
			],
		};
	},
	/** The way into a hospital, under a wide roof with a cross on it. */
	plus({ metal, line, second, card }) {
		const white = mix("#eef3f4", metal, 0.12);
		const y = 4.02;
		return {
			name: { y, z: 0.83 },
			parts: [
				...[-1, 1].flatMap((s) => [
					...[-0.5, 0.42].map((z) => [post(0.1, 0.1, y - 0.2, 20), white, [s * 2.38, y / 2, z], flat, 1, 0, "enamel"]),
					...[-0.5, 0.42].map((z) => [post(0.14, 0.15, 0.12, 20), "#9aa5ab", [s * 2.38, 0.06, z], flat, 1, 0, "metal"]),
					// Walls of glass with a frosted line, and a rail to hold on to.
					[brick(0.03, 2.3, 0.8, 0.004), mix("#cfe8ee", metal, 0.25), [s * 2.38, 1.45, -0.04], flat, 1, 0, "glass"],
					...[0.32, 2.58].map((h) => [brick(0.06, 0.05, 0.82, 0.008), "#9aa5ab", [s * 2.38, h, -0.04], flat, 1, 0, "metal"]),
					[brick(0.034, 0.12, 0.8, 0.002), white, [s * 2.38, 1.6, -0.04], flat, 1, 0, "enamel"],
					[pill(0.022, 0.78, 8), "#c7ced2", [s * 2.27, 0.95, -0.04], lay, 1, 0, "metal"],
				]),
				[brick(5.5, 0.62, 1.55, 0.14), white, [0, y, 0], flat, 1, 0, "enamel"],
				[brick(5.3, 0.05, 1.4, 0.01), mix(metal, "#ffffff", 0.3), [0, y - 0.32, 0], flat, 1, 0, "plastic"],
				[brick(5.52, 0.06, 1.57, 0.02), second, [0, y - 0.24, 0], flat, 1, 0, "enamel"],
				...around(4, (i) => [brick(0.5, 0.012, 0.16, 0), "#f4fbff", [(i - 1.5) * 1.15, y - 0.348, 0.1], flat, 1, 1.5]),
				[cut(plateShape(3.4, 0.46, 0.08), 0.03, 0.006, 3), card, [0, y + 0.02, 0.765], flat, 1, 0, "enamel"],
				// The cross: a box of light on two short legs.
				[cut(plateShape(0.98, 0.98, 0.2), 0.2, 0.02, 5), white, [0, y + 0.94, 0.2], flat, 1, 0, "enamel"],
				[cut(crossShape(0.33), 0.03, 0.01, 2), "#e8465a", [0, y + 0.94, 0.42], flat, 1, 1.5],
				...[-1, 1].map((s) => [post(0.03, 0.03, 0.24, 10), "#9aa5ab", [s * 0.26, y + 0.38, 0.3], flat, 1, 0, "metal"]),
				...[-1, 1].flatMap((s) => [[brick(0.34, 0.2, 0.5, 0.03), "#b4bdc1", [s * 1.9, y + 0.41, -0.2], flat, 1, 0, "metal"], ...around(5, (i) => [brick(0.28, 0.012, 0.01, 0), "#5f6b71", [s * 1.9, y + 0.35 + i * 0.03, 0.055], flat, 1, 0, "metal"])]),
				[brick(0.012, 0.012, 0.012, 0), line, [0, y, 0], flat, 1, 1],
			],
		};
	},
	/** The entrance of an old park: two pillars of brick, an arch of iron, and gates that stand open. */
	park({ line, card }, phone) {
		const [brickwork, stone, iron] = ["#a08a70", "#b9ae9b", "#2d3532"];
		const x = 2.42;
		const bars = phone ? 6 : 10;
		// The arch rises from pillar to pillar.
		const bow = (t, grow = 0) => [Math.cos(t * Math.PI) * -(2.1 + grow * 0.3), 3.35 + Math.sin(t * Math.PI) * (1.25 + grow)];
		const steps = phone ? 12 : 20;
		return {
			name: { y: 4.0, z: 0.16 },
			parts: [
				...[-1, 1].flatMap((s) => [
					[brick(0.72, 3.5, 0.72, 0.01), brickwork, [s * x, 1.75, 0], flat, 1, 0, "bricks"],
					[brick(0.88, 0.42, 0.88, 0.02), stone, [s * x, 0.21, 0], flat, 1, 0, "hewn"],
					[brick(0.94, 0.12, 0.94, 0.02), stone, [s * x, 3.52, 0], flat, 1, 0, "hewn"],
					[brick(0.8, 0.1, 0.8, 0.02), stone, [s * x, 3.62, 0], flat, 1, 0, "hewn"],
					[ball(0.24, 20, 14), stone, [s * x, 3.88, 0], flat, 1, 0, "stone"],
					[post(0.1, 0.17, 0.1, 16), stone, [s * x, 3.69, 0], flat, 1, 0, "stone"],
					[brick(0.34, 0.24, 0.02, 0.004), "#8c8a80", [s * x, 1.55, 0.37], flat, 1, 0, "metal"],
					// A wing of the gate, pushed back against the kerb.
					...around(bars, (i) => {
						const t = (i + 0.5) / bars;
						const high = 1.9 + Math.sin(t * Math.PI * 0.5) * 0.45;
						return [
							[brick(0.024, high, 0.024, 0), iron, [s * (x - 0.42), 0.16 + high / 2, -0.3 - t * 1.75], flat, 1, 0, "enamel"],
							[post(0.001, 0.026, 0.12, 4), iron, [s * (x - 0.42), 0.22 + high, -0.3 - t * 1.75], flat, 1, 0, "enamel"],
						];
					}),
					...[0.32, 1.15, 1.9].map((y) => [brick(0.034, 0.055, 1.8, 0), iron, [s * (x - 0.42), y, -1.18], flat, 1, 0, "enamel"]),
					...lantern(s * x, 2.75, 0.62, mix(line, "#ffd9a0", 0.75), phone),
				]),
				...[0, 0.42].flatMap((grow) => around(steps, (i) => {
					const [[ax, ay], [bx, by]] = [bow(i / steps, grow), bow((i + 1) / steps, grow)];
					return [brick(Math.hypot(bx - ax, by - ay) + 0.02, 0.05, 0.06, 0), iron, [(ax + bx) / 2, (ay + by) / 2, 0], [0, 0, Math.atan2(by - ay, bx - ax)], 1, 0, "enamel"];
				})),
				...around(phone ? 9 : 17, (i, a, n = phone ? 9 : 17) => {
					const t = (i + 1) / (n + 1);
					const [[ax, ay], [bx, by]] = [bow(t), bow(t, 0.42)];
					return [
						[brick(0.02, Math.hypot(bx - ax, by - ay), 0.02, 0), iron, [(ax + bx) / 2, (ay + by) / 2, 0], [0, 0, -Math.atan2(bx - ax, by - ay)], 1, 0, "enamel"],
						...(i % 2 ? [[ring(0.085, 0.01, Math.PI * 2, 16, 5), iron, [(ax + bx) / 2, (ay + by) / 2, 0.02], flat, 1, 0, "enamel"]] : []),
					];
				}),
				...framed(2.95, 0.52, { frame: iron, face: card, edge: 0.05, deep: 0.08, finish: "enamel" }).map(([shape, ink, [px, y, z], ...rest]) => [shape, ink, [px, y + 4.0, z + 0.1], ...rest]),
				...[-1.2, 1.2].map((px) => [brick(0.03, 0.4, 0.03, 0), iron, [px, 4.38, 0.04], flat, 1, 0, "enamel"]),
			],
		};
	},
	/** The entrance of a fair: painted beams, a board with bulbs, and canvas in stripes. */
	fair({ card }, phone) {
		const [wood, red, cream, blue] = ["#8b6747", "#9d3f33", "#ddd2b8", "#3f6278"];
		const x = 2.4;
		const stripes = phone ? 9 : 13;
		return {
			name: { y: 4.4, z: 0.4 },
			parts: [
				...[-1, 1].flatMap((s) => [
					...[-0.3, 0.3].map((z) => [brick(0.18, 4.9, 0.18, 0.01), wood, [s * x, 2.45, z], flat, 1, 0, "wood"]),
					[brick(0.62, 0.3, 1, 0.02), "#8b8784", [s * x, 0.15, 0], flat, 1, 0, "concrete"],
					// Boards between the posts, painted red and cream a long time ago.
					...around(9, (i) => [brick(0.05, 0.27, 0.5, 0.004), i % 2 ? red : cream, [s * (x + 0.02), 0.5 + i * 0.285, 0], flat, 1, 0, "wood"]),
					...around(9, (i) => [brick(0.2, 0.27, 0.04, 0.004), i % 2 ? red : cream, [s * x, 0.5 + i * 0.285, 0.41], flat, 1, 0, "wood"]),
					[brick(0.1, 1.3, 0.1, 0), wood, [s * 1.98, 3.3, 0.1], [0, 0, s * -0.7], 1, 0, "wood"],
					[post(0.02, 0.02, 0.9, 8), "#b8b3a6", [s * x, 5.3, 0], flat, 1, 0, "metal"],
					[cut(new Shape().moveTo(0, 0).lineTo(s * 0.5, 0.12).lineTo(0, 0.26).closePath(), 0.006, 0, 1), s < 0 ? red : blue, [s * x, 5.42, 0], [0, 0.2, 0], 1, 0, "flag"],
				]),
				[brick(5.2, 0.2, 0.2, 0.01), wood, [0, 3.85, 0.3], flat, 1, 0, "wood"],
				[brick(5.2, 0.2, 0.2, 0.01), wood, [0, 4.94, 0.3], flat, 1, 0, "wood"],
				// Canvas over the way in. It ends in tongues.
				...around(stripes, (i) => {
					const [w, at] = [5 / stripes, ((i + 0.5) / stripes - 0.5) * 5];
					return [
						[brick(w, 0.02, 1.25, 0), i % 2 ? red : cream, [at, 5.02, -0.3], [-0.18, 0, 0], 1, 0, "cloth"],
						[cut(new Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, -0.2).quadraticCurveTo(0, -0.42, -w / 2, -0.2).closePath(), 0.012, 0, 5), i % 2 ? red : cream, [at, 3.78, 0.42], flat, 1, 0, "cloth"],
					];
				}),
				...marquee(3.6, 0.78, 4.4, 0.34, { frame: red, face: card, lamp: "#ffdf9e", every: 0.2 }),
				// The cable of the lamps runs down to a box.
				[pill(0.013, 3.3, 6), "#15161f", [x + 0.12, 2.6, 0.42], flat, 1, 0, "rubber"],
				[brick(0.26, 0.36, 0.14, 0.012), "#8f9490", [x + 0.02, 1.2, 0.5], flat, 1, 0, "metal"],
			],
		};
	},
	/** The front of a university: columns, a beam, and a roof of stone. */
	temple({ metal, line, card }, phone) {
		const stone = mix("#e6dac4", metal, 0.2);
		const pale = mix(stone, "#ffffff", 0.25);
		const flutes = phone ? 0 : 14;
		return {
			name: { y: 4.16, z: 0.52 },
			parts: [
				...[-1, 1].flatMap((s) => [
					[brick(0.86, 0.13, 0.86, 0.015), stone, [s * 2.32, 0.065, 0], flat, 1, 0, "hewn"],
					[lathe([[0.001, 0], [0.36, 0], [0.38, 0.05], [0.36, 0.1], [0.3, 0.13], [0.33, 0.18], [0.3, 0.22], [0.27, 0.24], [0.262, 1.3], [0.225, 3.25], [0.26, 3.29], [0.225, 3.33], [0.3, 3.45], [0.34, 3.5], [0.001, 3.5]], 28), pale, [s * 2.32, 0.13, 0], flat, 1, 0, "hewn"],
					...around(flutes, (i, a) => [pill(0.016, 2.85, 6), mix(stone, "#6a5f58", 0.35), [s * 2.32 + Math.cos(a) * 0.243, 1.83, Math.sin(a) * 0.243], [Math.sin(a) * -0.012, 0, Math.cos(a) * 0.012], 1, 0, "hewn"]),
					[brick(0.74, 0.12, 0.74, 0.012), stone, [s * 2.32, 3.69, 0], flat, 1, 0, "hewn"],
					...[-1, 1].map((c) => [ring(0.07, 0.032, Math.PI * 1.7, 18, 8), pale, [s * 2.32 + c * 0.27, 3.57, 0.33], [0, 0, c > 0 ? -1 : 2.4], 1, 0, "hewn"]),
				]),
				[brick(5.5, 0.16, 0.8, 0.012), pale, [0, 3.83, 0], flat, 1, 0, "hewn"],
				[brick(5.4, 0.5, 0.72, 0.012), stone, [0, 4.16, 0], flat, 1, 0, "hewn"],
				[brick(5.72, 0.1, 0.96, 0.012), pale, [0, 4.46, 0], flat, 1, 0, "hewn"],
				...around(phone ? 15 : 27, (i, a, n = phone ? 15 : 27) => [brick(0.09, 0.07, 0.07, 0.008), pale, [((i + 0.5) / n - 0.5) * 5.4, 4.385, 0.4], flat, 1, 0, "hewn"]),
				[cut(new Shape().moveTo(-2.75, 0).lineTo(2.75, 0).lineTo(0, 0.98).closePath(), 0.62, 0.01, 1), stone, [0, 4.5, -0.31], flat, 1, 0, "hewn"],
				...[-1, 1].map((s) => [brick(2.98, 0.12, 0.92, 0.014), pale, [s * 1.4, 5.06, 0], [0, 0, -s * 0.343], 1, 0, "hewn"]),
				// An open book in the middle of it.
				...[-1, 1].map((s) => [brick(0.3, 0.36, 0.05, 0.012), "#c9a45c", [s * 0.145, 4.82, 0.35], [0, s * 0.35, s * 0.05], 1, 0, "enamel"]),
				[cut(plateShape(3.4, 0.4, 0.03), 0.03, 0.006, 2), mix(card, metal, 0.1), [0, 4.16, 0.355], flat, 1, 0, "hewn"],
				[brick(3.2, 0.014, 0.014, 0), line, [0, 3.95, 0.4], flat, 1, 1],
			],
		};
	},
};

/** A lantern of brass and glass that hangs from a hook. `y` is its middle. */
function lantern(x, y, z, light, phone) {
	const sides = 6;
	return turned(
		[
			[post(0.075, 0.095, 0.24, sides), light, [0, 0, 0], flat, 1, 1.35],
			...(phone ? [] : around(sides, (i, a) => [brick(0.014, 0.26, 0.014, 0), "#a9823f", [Math.sin(a) * 0.09, 0, Math.cos(a) * 0.09], [0, a, 0], 1, 0, "gold"])),
			[lathe([[0.001, 0.12], [0.115, 0.12], [0.11, 0.145], [0.05, 0.22], [0.02, 0.27], [0.028, 0.3], [0.001, 0.32]], sides), "#b98f4a", [0, 0, 0], flat, 1, 0, "gold"],
			[lathe([[0.001, -0.22], [0.02, -0.2], [0.05, -0.15], [0.115, -0.135], [0.115, -0.12], [0.001, -0.12]], sides), "#b98f4a", [0, 0, 0], flat, 1, 0, "gold"],
			[ring(0.03, 0.007, Math.PI * 2, 12, 5), "#b98f4a", [0, 0.345, 0], flat, 1, 0, "gold"],
			[brick(0.02, 0.02, 0.34, 0.004), "#3a3230", [0, 0.375, -0.14], flat, 1, 0, "metal"],
		],
		([dx, dy, dz]) => [x + dx, y + dy, z + dz]
	);
}

/**
 * @param {object} kit Materials and tools of the scene.
 * @param {import("three").Group} group
 * @param {(z: number) => { x: number, y: number, turn: number }} at Where the road runs.
 * @param {object} options
 * @param {keyof entrances | "street"} options.kind What the entrance looks like. A `street` has only lamps and flags.
 * @param {number} options.from Where the entrance stands. The strings with lamps follow, `gap` apart.
 * @param {string} [options.name] Written over the entrance.
 */
export function* gate(kit, group, at, { kind, from, gap = 1.9, count = 4, name }) {
	const spots = Array.from({ length: count }, (_, i) => {
		const z = from - i * gap;
		const { x, y, turn } = at(z);
		return { x, y: y + RISE + WALK, z, ry: turn, lit: 0 };
	});
	const entrance = entrances[kind]?.(kit.palette, kit.phone);
	const strings = entrance ? spots.slice(1) : spots;
	if (entrance) {
		const front = new Group();
		const [{ x, y, z, ry }] = spots;
		front.position.set(x, y, z);
		front.rotation.y = ry;
		group.add(front);
		kit.shop.put(front, mold(entrance.parts));
		yield;
		if (name) {
			const text = kit.sign(name, 2.75);
			text.position.set(0, entrance.name.y - 0.02, entrance.name.z + 0.03);
			front.add(text);
		}
	}
	if (!strings.length) return;
	kit.shop.plant(group, string(kit.palette, kit.phone), strings);
	yield;

	const lamps = new InstancedMesh(lathe([[0.001, -0.062], [0.026, -0.055], [0.042, -0.032], [0.044, -0.012], [0.03, 0.018], [0.018, 0.034]], 10), new MeshBasicMaterial(), strings.length * LAMPS);
	strings.forEach(({ x, y, z, ry }, i) => {
		for (let k = 0; k < LAMPS; k++) {
			const t = ((k + 0.5) / LAMPS) * 2 - 1;
			lamps.setMatrixAt(i * LAMPS + k, kit.stand(x + Math.cos(ry) * t * span(), y + hang(t) - 0.08, z - Math.sin(ry) * t * span(), ry));
		}
	});
	lamps.computeBoundingSphere();
	group.add(lamps);

	const color = new Color();
	const { line, second } = kit.palette;
	const inks = [mix("#ffd9a0", line, 0.25), "#ffe2b4", mix("#ffd9a0", second, 0.35)].map((ink) => new Color(ink));
	return (clock, dt) => {
		const depth = kit.ball.z;
		strings.forEach((s, i) => {
			const near = Math.exp(-(((s.z - depth) / 3.4) ** 2));
			s.lit += (near - s.lit) * (1 - Math.exp(-dt * 7));
			for (let k = 0; k < LAMPS; k++) {
				// Old lamps: every one a little different, and one that never sits right.
				const mood = (i * 5 + k) % 17 === 4 && Math.sin(clock * 23) + Math.sin(clock * 7.3) > 1.2 ? 0.35 : 1;
				lamps.setColorAt(i * LAMPS + k, color.copy(inks[(i + k) % 3]).multiplyScalar((1.05 + s.lit * 1.1 + kit.seeded(i * 3.7 + k) * 0.2) * mood));
			}
		});
		lamps.instanceColor.needsUpdate = true;
	};
}
