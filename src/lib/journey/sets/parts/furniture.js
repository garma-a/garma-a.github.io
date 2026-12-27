import { cast } from "../../worlds/clay.js";
import { ball, brick, cone, crossShape, cut, lathe, mold, pill, post, ring, scanned } from "../../worlds/mold.js";

/* What stands around the people: benches, desks, machines, bags and mugs. Everything is about as
   large as next to somebody who is 1.95 high, and its front looks toward the visitor. */

/** `make(i, angle)` gives one part, or a list of parts. */
export const around = (count, make) =>
	Array.from({ length: count }, (_, i) => make(i, (i / count) * Math.PI * 2)).flatMap((made) => (made[0]?.isBufferGeometry ? [made] : made));

/** A mug somebody forgot. The coffee has left a ring inside. */
export const mug = (x, y, z, colour, turn = 0.6) => [
	[lathe([[0.001, 0], [0.036, 0], [0.041, 0.012], [0.043, 0.09], [0.0385, 0.09], [0.036, 0.018], [0.001, 0.014]], 20), colour, [x, y, z], [0, 0, 0], 1, 0, "enamel"],
	[post(0.037, 0.037, 0.004, 18), "#3b2419", [x, y + 0.07, z], [0, 0, 0], 1, 0, "water"],
	[ring(0.026, 0.0065, Math.PI, 12, 7), colour, [x + Math.cos(turn) * 0.042, y + 0.048, z - Math.sin(turn) * 0.042], [0, turn, -Math.PI / 2], 1, 0, "enamel"],
];
export const notebook = (x, y, z, colour, turn) => {
	const [c, s] = [Math.cos(turn), Math.sin(turn)];
	const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
	const [px, pz] = at(0.03, 0.02);
	return [
		[brick(0.2, 0.018, 0.27, 0.004), colour, [x, y + 0.009, z], [0, turn, 0], 1, 0, "leather"],
		[brick(0.188, 0.013, 0.262, 0.001), "#efe7d6", [at(0.007, 0)[0], y + 0.009, at(0.007, 0)[1]], [0, turn, 0], 1, 0, "paper"],
		[pill(0.0055, 0.13, 8), "#2f4f8f", [px, y + 0.024, pz], [Math.PI / 2, 0, turn + 0.5], 1, 0, "plastic"],
	];
};
const drawer = (x, y, z, w, h, colour, knob = "#aeb8c2") => [
	[brick(w, h, 0.022, 0.006), colour, [x, y, z], [0, 0, 0], 1, 0, "enamel"],
	[brick(w * 0.42, 0.012, 0.016, 0.004), knob, [x, y + h * 0.28, z + 0.028], [0, 0, 0], 1, 0, "metal"],
	...[-1, 1].map((s) => [brick(0.01, 0.012, 0.022, 0.002), knob, [x + s * w * 0.19, y + h * 0.28, z + 0.018], [0, 0, 0], 1, 0, "metal"]),
];

/** A bench from a laboratory, 1.75 wide and 0.86 high, with drawers, a door and a gas tap. */
export const bench = mold(() => {
	const [body, front] = ["#c3c8c8", "#d9dddb"];
	return [
		[brick(1.62, 0.7, 0.58, 0.012), body, [0, 0.43, -0.02], [0, 0, 0], 1, 0, "plastic"],
		[brick(1.54, 0.08, 0.5, 0.004), "#24282b", [0, 0.04, -0.04], [0, 0, 0], 1, 0, "rubber"],
		// The top has a dark core, and a lip that keeps liquids on it.
		[brick(1.76, 0.034, 0.73, 0.008), "#dfe7ea", [0, 0.843, 0], [0, 0, 0], 1, 0, "plastic"],
		[brick(1.74, 0.026, 0.71, 0.004), "#8b9396", [0, 0.813, 0], [0, 0, 0], 1, 0, "plastic"],
		...[0.66, 0.46, 0.235].flatMap((y, i) => drawer(-0.53, y, 0.277, 0.48, [0.15, 0.2, 0.2][i], front)),
		...[-0.015, 0.505].flatMap((x, i) => [
			[brick(0.5, 0.6, 0.022, 0.006), front, [x, 0.435, 0.277], [0, 0, 0], 1, 0, "plastic"],
			[brick(0.4, 0.5, 0.008, 0.003), "#d3d7d5", [x, 0.435, 0.289], [0, 0, 0], 1, 0, "plastic"],
			[brick(0.014, 0.14, 0.016, 0.004), "#aeb8c2", [x + (i ? -0.21 : 0.21), 0.5, 0.31], [0, 0, 0], 1, 0, "metal"],
		]),
		[brick(0.19, 0.075, 0.003, 0), "#eef1ee", [0.55, 0.62, 0.295], [0, 0, 0.02], 1, 0, "paper"],
		[brick(0.12, 0.007, 0.002, 0), "#c8505a", [0.545, 0.635, 0.297], [0, 0, 0.02]],
		...[0, 1].map((i) => [brick(0.13, 0.004, 0.002, 0), "#7c8b94", [0.55, 0.617 - i * 0.016, 0.297], [0, 0, 0.02]]),
	];
});

const tube = (x, y, z, colour, full, cap, lean = 0) => [
	[post(0.0135, 0.0125, 0.16, 12), "#cfe3ea", [x, y, z], [0, 0, lean], 1, 0, "glass"],
	[post(0.0143, 0.0133, 0.16 * full, 12), colour, [x, y - 0.08 + 0.08 * full, z], [0, 0, lean], 1, 0, "enamel"],
	[post(0.0165, 0.0165, 0.034, 12), cap, [x, y + 0.092, z], [0, 0, lean], 1, 0, "plastic"],
	[brick(0.018, 0.045, 0.002, 0), "#f4f1ea", [x, y - 0.005, z + 0.0145], [0, 0, lean], 1, 0, "paper"],
];
/** A rack with samples, two of them pulled out a little. */
export const rack = mold(() => {
	const row = (z, seed) => around(6, (i) => ((i * 5 + seed) % 7 === 3 ? [] : tube(-0.14 + i * 0.056, 0.125 + ((i + seed) % 4 === 1 ? 0.028 : 0), z, ["#b8323f", "#d9a441", "#b8323f", "#8d2532"][(i + seed) % 4], [0.62, 0.5, 0.7, 0.45][(i * 3 + seed) % 4], ["#c8434f", "#7b5fb0", "#3f86c4", "#d9a441"][(i + seed * 2) % 4])));
	return [
		...[0.03, 0.115].map((y) => [brick(0.37, 0.01, 0.15, 0.003), "#d6dde0", [0, y, 0], [0, 0, 0], 1, 0, "plastic"]),
		...[-0.18, 0.18].map((x) => [brick(0.01, 0.15, 0.15, 0.003), "#b9c6cb", [x, 0.075, 0], [0, 0, 0], 1, 0, "plastic"]),
		...row(0.035, 0), ...row(-0.035, 3),
	];
});
/** Small things on the bench: petri dishes, a pipette in its stand, a bottle, and notes. */
export const samples = mold(() => [
	...[[0, 0.008, 0], [0.012, 0.027, 0.006], [0.105, 0.008, 0.03]].flatMap(([x, y, z], i) => [
		[post(0.048, 0.048, 0.014, 26), "#d5e6ea", [x, y, z], [0, 0, 0], 1, 0, "glass"],
		[post(0.042, 0.042, 0.004, 22), ["#c96a5a", "#d8b45c", "#c9777f"][i], [x, y + 0.0085, z], [0, 0, 0], 1, 0, "water"],
		...(i ? around(4, (k, a) => [post(0.005 + k * 0.0012, 0.005 + k * 0.0012, 0.003, 8), "#f0e3b8", [x + Math.cos(a * 1.3) * 0.022, y + 0.011, z + Math.sin(a) * 0.024]]) : []),
	]),
	[post(0.034, 0.036, 0.1, 18), "#8a4a22", [-0.13, 0.05, -0.02], [0, 0, 0], 1, 0, "glass"],
	[post(0.016, 0.03, 0.03, 16), "#8a4a22", [-0.13, 0.115, -0.02], [0, 0, 0], 1, 0, "glass"],
	[post(0.019, 0.019, 0.022, 14), "#e9ecec", [-0.13, 0.14, -0.02], [0, 0, 0], 1, 0, "plastic"],
	[post(0.0365, 0.0365, 0.045, 18, true), "#efe9da", [-0.13, 0.05, -0.02], [0, 0, 0], 1, 0, "paper"],
	...notebook(-0.3, 0, 0.06, "#c8505a", 0.35),
]);

/** The machine that measures the samples. Its screen (0.5 x 0.32) belongs at [0.02, 0.4, 0.172] and leans back by 0.12. */
export const analyzer = mold(() => {
	const [shell, dark] = ["#e4e9ea", "#2b4a57"];
	return [
		[brick(0.86, 0.3, 0.5, 0.045), shell, [0, 0.165, -0.02], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.66, 0.42, 0.32, 0.05), shell, [0.02, 0.38, -0.06], [-0.12, 0, 0], 1, 0, "enamel"],
		[brick(0.57, 0.385, 0.03, 0.014), "#16232b", [0.02, 0.4, 0.152], [-0.12, 0, 0], 1, 0, "plastic"],
		[brick(0.88, 0.028, 0.51, 0.01), dark, [0, 0.018, -0.02], [0, 0, 0], 1, 0, "rubber"],
		[brick(0.862, 0.016, 0.502, 0.004), "#c8505a", [0, 0.076, -0.02], [0, 0, 0], 1, 0, "plastic"],
		// The mouth where samples go in, with a tray that is open.
		[brick(0.3, 0.075, 0.03, 0.008), "#122027", [-0.21, 0.145, 0.222], [0, 0, 0], 1, 0, "plastic"],
		[brick(0.26, 0.016, 0.18, 0.005), "#aab7bd", [-0.21, 0.118, 0.29], [0, 0, 0], 1, 0, "metal"],
		...around(3, (i) => tube(-0.285 + i * 0.075, 0.18, 0.3, ["#b8323f", "#d9a441", "#8d2532"][i], 0.6, ["#c8434f", "#7b5fb0", "#3f86c4"][i]).map(([shape, ink, [x, y, z], turn, scale, glow, finish]) => [shape, ink, [x, y - 0.0, z], turn, scale, glow, finish])),
		// Keys, a knob and three small lamps.
		...around(8, (i) => [brick(0.026, 0.02, 0.012, 0.004), i === 7 ? "#3f9c6d" : "#c9d2d5", [0.16 + (i % 4) * 0.036, 0.165 - Math.floor(i / 4) * 0.031, 0.235], [0, 0, 0], 1, 0, "rubber"]),
		[post(0.026, 0.029, 0.026, 20), dark, [0.36, 0.15, 0.238], [Math.PI / 2, 0, 0], 1, 0, "plastic"],
		[brick(0.004, 0.02, 0.003, 0), "#f0f4f4", [0.36, 0.16, 0.253]],
		...["#69e08c", "#ffc46b", "#ff6b6b"].map((ink, i) => [ball(0.0065, 8, 6), ink, [0.165 + i * 0.03, 0.205, 0.23], [0, 0, 0], 1, i ? 0.8 : 1.6]),
		// Air for the inside, and a strip of paper with results.
		...around(7, (i) => [brick(0.012, 0.13, 0.01, 0.002), "#9fb0b7", [0.436, 0.17, -0.17 + i * 0.03], [0, Math.PI / 2, 0], 1, 0, "plastic"]),
		[brick(0.1, 0.05, 0.02, 0.004), "#122027", [0.3, 0.262, 0.2], [0, 0, 0], 1, 0, "plastic"],
		[brick(0.075, 0.1, 0.002, 0), "#f5f1e6", [0.3, 0.222, 0.216], [0.18, 0, 0.03], 1, 0, "paper"],
		...around(4, (i) => [brick(0.05 - (i % 2) * 0.016, 0.004, 0.002, 0), "#7c8b94", [0.298 - (i % 2) * 0.008, 0.25 - i * 0.015, 0.2175 + i * 0.001], [0.18, 0, 0.03]]),
	];
});

const laptop = (x, y, z, turn = 0) => {
	const [c, s] = [Math.cos(turn), Math.sin(turn)];
	const at = (dx, dy, dz) => [x + dx * c + dz * s, y + dy, z - dx * s + dz * c];
	return [
		[brick(0.42, 0.016, 0.29, 0.006), "#9ba1ab", at(0, 0.009, 0), [0, turn, 0], 1, 0, "enamel"],
		[brick(0.36, 0.003, 0.13, 0), "#22252c", at(0, 0.018, 0.02), [0, turn, 0], 1, 0, "plastic"],
		...around(4, (i) => [brick(0.335, 0.004, 0.02, 0), "#343842", at(0, 0.0195, -0.024 + i * 0.029), [0, turn, 0], 1, 0, "plastic"]),
		[brick(0.12, 0.002, 0.075, 0), "#7f858f", at(0, 0.0175, -0.092), [0, turn, 0], 1, 0, "metal"],
		// The lid leans away from whoever works on it. We see its back, with stickers.
		[brick(0.42, 0.285, 0.011, 0.005), "#a7adb7", at(0, 0.148, 0.178), [0.27, turn, 0], 1, 0, "enamel"],
		[brick(0.395, 0.25, 0.002, 0), "#6f86d8", at(0, 0.15, 0.1705), [0.27, turn, 0], 1, 0.9],
		[cut(crossShape(0.014, 0.0045), 0.002, 0, 2), "#ff3d86", at(-0.13, 0.098, 0.1715), [0.27, turn, 0.3], 1, 0.5],
		[post(0.023, 0.023, 0.002, 18), "#e9b949", at(0.12, 0.225, 0.2055), [0.27 + Math.PI / 2, 0, 0], 1, 0, "paper"],
		[brick(0.062, 0.03, 0.002, 0), "#e8604c", at(0.085, 0.09, 0.1685), [0.27, turn, -0.12], 1, 0, "paper"],
		[post(0.019, 0.019, 0.003, 6), "#eef2ff", at(0, 0.16, 0.1885), [0.27 + Math.PI / 2, 0, 0], 1, 0.9],
	];
};

/** Where Garma works: an oak board on two legs that can go up and down, 1.55 wide, 0.97 high. */
export const desk = mold(() => [
	[brick(1.56, 0.042, 0.74, 0.014), "#b07c4c", [0, 0.95, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(1.42, 0.05, 0.05, 0.008), "#2c3040", [0, 0.905, 0.16], [0, 0, 0], 1, 0, "metal"],
	[brick(1.42, 0.05, 0.05, 0.008), "#2c3040", [0, 0.905, -0.16], [0, 0, 0], 1, 0, "metal"],
	...[-0.62, 0.62].flatMap((x) => [
		[brick(0.075, 0.5, 0.11, 0.012), "#2c3040", [x, 0.32, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.058, 0.5, 0.088, 0.01), "#454b60", [x, 0.66, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.085, 0.038, 0.66, 0.012), "#2c3040", [x, 0.03, 0], [0, 0, 0], 1, 0, "metal"],
		...[-0.28, 0.28].map((z) => [post(0.022, 0.026, 0.014, 12), "#15171f", [x, 0.007, z], [0, 0, 0], 1, 0, "rubber"]),
	]),
	// The switch for the height, and cables that somebody tied together.
	[brick(0.13, 0.03, 0.03, 0.006), "#15171f", [0.5, 0.918, 0.35], [0, 0, 0], 1, 0, "plastic"],
	...[0, 1].map((i) => [post(0.007, 0.007, 0.004, 10), i ? "#c9d2d5" : "#69e08c", [0.475 + i * 0.03, 0.92, 0.366], [Math.PI / 2, 0, 0], 1, i ? 0 : 0.8]),
	[brick(0.9, 0.05, 0.12, 0.012), "#232632", [0, 0.86, 0], [0, 0, 0], 1, 0, "metal"],
	[pill(0.009, 0.62, 8), "#15171f", [-0.4, 0.52, 0.02], [0.03, 0, 0.09], 1, 0, "rubber"],
	...laptop(0, 0.971, -0.1),
	...mug(0.5, 0.971, 0.02, "#d8dcea", 0.5),
	...notebook(-0.52, 0.971, -0.05, "#8f3f6e", -0.25),
	// A lamp with two joints.
	[post(0.075, 0.08, 0.02, 24), "#e4e0d6", [0.64, 0.981, 0.2], [0, 0, 0], 1, 0, "enamel"],
	[pill(0.0085, 0.27, 8), "#e4e0d6", [0.615, 1.12, 0.2], [0, 0, 0.18], 1, 0, "enamel"],
	[ball(0.017, 10, 8), "#b8893c", [0.59, 1.262, 0.2], [0, 0, 0], 1, 0, "gold"],
	[pill(0.0085, 0.22, 8), "#e4e0d6", [0.495, 1.325, 0.18], [0.1, 0.1, 1.0], 1, 0, "enamel"],
	[lathe([[0.001, 0.036], [0.026, 0.032], [0.062, -0.03], [0.068, -0.03], [0.03, 0.04], [0.014, 0.05]], 20), "#e4e0d6", [0.385, 1.365, 0.16], [0.15, 0, -0.35], 1, 0, "enamel"],
	[ball(0.026, 10, 8), "#ffe2b0", [0.378, 1.345, 0.162], [0, 0, 0], 1, 1.5],
]);

/** The place of somebody who looks after servers: a cart on wheels, 0.95 high. */
export const cart = mold(() => [
	[brick(0.96, 0.035, 0.56, 0.012), "#4a4152", [0, 0.955, 0], [0, 0, 0], 1, 0, "wood"],
	[ring(0.012, 0.004, Math.PI * 2, 6, 5), "#b9a8b4", [0.44, 0.955, 0.285], [0, 0, 0], 1, 0, "metal"],
	...[-0.42, 0.42].flatMap((x) => [
		...[-0.22, 0.22].flatMap((z) => [
			[brick(0.032, 0.87, 0.032, 0.006), "#8d8694", [x, 0.51, z], [0, 0, 0], 1, 0, "metal"],
			[post(0.036, 0.036, 0.024, 18), "#1d1a22", [x + 0.012, 0.037, z], [Math.PI / 2, 0, 0.0], 1, 0, "rubber"],
			[brick(0.026, 0.05, 0.03, 0.004), "#5d5766", [x, 0.075, z], [0, 0, 0], 1, 0, "metal"],
		]),
	]),
	[brick(0.88, 0.022, 0.48, 0.006), "#6b6473", [0, 0.3, 0], [0, 0, 0], 1, 0, "metal"],
	// Below: a box with cables and one spare machine.
	[brick(0.3, 0.17, 0.34, 0.012), "#a8713f", [-0.24, 0.4, 0], [0, 0.08, 0], 1, 0, "paper"],
	[ring(0.07, 0.012, Math.PI * 2, 20, 7), "#c8402f", [-0.24, 0.493, 0.03], [Math.PI / 2, 0.2, 0], 1, 0, "rubber"],
	[ring(0.058, 0.012, Math.PI * 2, 20, 7), "#2f3b57", [-0.21, 0.505, -0.02], [Math.PI / 2 - 0.15, 0, 0], 1, 0, "rubber"],
	[brick(0.36, 0.085, 0.4, 0.008), "#2a2531", [0.2, 0.355, 0], [0, -0.05, 0], 1, 0, "metal"],
	...around(4, (i) => [brick(0.07, 0.05, 0.006, 0.002), "#50495a", [0.065 + i * 0.082, 0.355, 0.203 + (i - 1.5) * 0.004], [0, -0.05, 0], 1, 0, "metal"]),
	...laptop(0, 0.973, -0.06),
	...mug(-0.36, 0.973, 0.1, "#e8604c", 2.6),
]);

/** One stick of memory, 0.4 long. */
export const memory = mold(() => [
	[brick(0.4, 0.13, 0.012, 0.002), "#1f6b4a", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	...around(8, (i) => [brick(0.036, 0.062, 0.01, 0.002), "#1a1a20", [-0.165 + i * 0.047, 0.012, 0.009], [0, 0, 0], 1, 0, "plastic"]),
	...around(20, (i) => [brick(0.012, 0.022, 0.0135, 0), "#d8a94e", [-0.186 + i * 0.0196 + (i > 11 ? 0.006 : 0), -0.054, 0], [0, 0, 0], 1, 0, "gold"]),
	[brick(0.1, 0.03, 0.002, 0), "#efe7d6", [0.1, 0.045, 0.0155], [0, 0, 0], 1, 0, "paper"],
]);

/** A phone in a case, lit from the front. */
export const handy = (glow) => mold([
	[brick(0.108, 0.222, 0.015, 0.007), "#22252f", [0, 0.045, 0.012], [0, 0, 0], 1, 0, "rubber"],
	[brick(0.094, 0.2, 0.003, 0), glow, [0, 0.045, 0.004], [0, 0, 0], 1, 1.15],
	[brick(0.03, 0.03, 0.006, 0.002), "#0d0f15", [0.026, 0.125, 0.021], [0, 0, 0], 1, 0, "glass"],
	...[0, 1].map((i) => [post(0.0055, 0.0055, 0.003, 8), "#4d5a74", [0.02 + i * 0.013, 0.125, 0.0245], [Math.PI / 2, 0, 0], 1, 0, "glass"]),
]);
export const vial = mold([...tube(0, 0, 0, "#b8323f", 0.6, "#c8434f").map(([shape, ink, at, turn, , glow, finish]) => [shape, ink, at.map((v) => v * 1.25), turn, 1.25, glow, finish])]);

/** The buzzer between two teams, on a little table. */
export const buzzer = {
	table: mold(() => [
		[lathe([[0.001, 0], [0.25, 0], [0.24, 0.022], [0.06, 0.05], [0.036, 0.1], [0.036, 0.3], [0.05, 0.345], [0.355, 0.35], [0.375, 0.365], [0.375, 0.39], [0.36, 0.4], [0.001, 0.4]], 36), "#6a4a35", [0, 0, 0], [0, 0, 0], 1, 0, "wood"],
		[post(0.215, 0.235, 0.075, 34), "#24304f", [0, 0.435, 0], [0, 0, 0], 1, 0, "plastic"],
		[ring(0.212, 0.011, Math.PI * 2, 34, 8), "#d8a94e", [0, 0.472, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
		...around(10, (i, a) => [ball(0.0105, 8, 6), "#ffdf9a", [Math.cos(a) * 0.229, 0.44, Math.sin(a) * 0.229], [0, 0, 0], 1, 1.3]),
	]),
	button: mold(() => [
		[lathe([[0.001, 0], [0.17, 0], [0.163, 0.04], [0.13, 0.082], [0.07, 0.108], [0.001, 0.115]], 34), "#d23a2c", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	]),
};

export const sofa = (fabric, dark, pillow, throwOver) => cast("sofa", { fabric, dark, seam: fabric, pillow, throw: throwOver, leg: "#7a5236" });
export const medkit = () => cast("medkit", { fabric: "#c4473f", metal: "#c9ced4", dark: "#4a2624", accent: "#f4efe6", white: "#f1ede2", glass: "#a8683a" });
export const blanket = () => cast("blanket", { fabric: "#a4604c" });
export const bowl = () => cast("bowl", { fabric: "#e2ddd0", water: "#5f8fa8" });
export const backpack = () => cast("backpack", { fabric: "#4f5f3c", dark: "#6b4a2e", metal: "#c9b27c" });
export const monstera = (kind = "pot") => scanned(kind, cast("monstera", { leaf: "#4f8a4a", stem: "#5f8d48", pot: "#c9bda8", soil: "#4a3428" }), 0.95);

export const chair = () => cast("chair", { fabric: "#b8475a", dark: "#262a3c", metal: "#aab0bf", wheel: "#15171f" });
export const duck = () => cast("duck", { fabric: "#e9b93c", accent: "#d9702f", dark: "#1a1a22" });

/** A cone that says that somebody is at work here. */
export const cone1 = mold(() => [
	[brick(0.34, 0.03, 0.34, 0.01), "#2b2b31", [0, 0.015, 0], [0, 0, 0], 1, 0, "rubber"],
	[cone(0.125, 0.5, 24), "#d9582c", [0, 0.27, 0], [0, 0, 0], 1, 0, "plastic"],
	...[[0.2, 0.09], [0.33, 0.057]].map(([y, r]) => [post(r - 0.012, r + 0.006, 0.07, 24, true), "#f2eee4", [0, y, 0], [0, 0, 0], 1, 0, "paper"]),
]);
