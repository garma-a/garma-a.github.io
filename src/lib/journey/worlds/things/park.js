import { CatmullRomCurve3, Euler, Quaternion, TubeGeometry, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, crossShape, cut, lathe, mold, post, ring } from "../mold.js";
import { driven } from "../city/vehicles.js";
import { trees } from "./trees.js";

/* A park between houses, like the old ones of Cairo: iron railings on a low wall, worn grass, benches with
   many coats of paint, and a corner where people look after the dogs and cats of the street. */

const WOOD = "#7d5c40";
const PALE = "#a98a66";
const IRON = "#2f3a36";
const RUST = "#7b4a32";
const STONE = "#a79c89";
const CREAM = "#e6dfcf";
const INK = "#1b1c1f";
const GREEN = "#3d5b4a";
const TIN = "#9ba0a0";
const CLAY = "#a35a3c";
const BLADES = ["#5a6a34", "#6f7a3e", "#4a5c30", "#8a8748"];
const flat = [0, 0, 0];

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};
const tube = (points, r, color, finish = "rubber", steps = 14) => [new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), steps, r, 6), color, flat, flat, 1, 0, finish];

const up = new Vector3(0, 1, 0);
/** Turns something that grew upwards so that it leans that way. */
const lean = (x, z) => {
	const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(up, new Vector3(x, 1, z).normalize()));
	return [turn.x, turn.y, turn.z];
};
const blade = (long, wide) => post(0.0008, wide, long, 3, true);
/** Grass that nobody cut for some time. */
const tuft = (count, high, seed) =>
	Array.from({ length: count }, (_, i) => {
		const [a, r] = [i * 2.4, 0.02 + dice(i + seed) * 0.11];
		const long = high * (0.55 + dice(i * 3 + seed) * 0.6);
		const [dx, dz] = [Math.cos(a) * (0.2 + dice(i * 5) * 0.5), Math.sin(a) * (0.2 + dice(i * 7) * 0.5)];
		const tall = long / 2 / Math.hypot(dx, 1, dz);
		return [blade(long, 0.011), BLADES[Math.floor(dice(i * 11 + seed) * 4)], [Math.cos(a) * r + dx * tall, tall, Math.sin(a) * r + dz * tall], lean(dx, dz), 1, 0, "grass"];
	});

/** One plank after the other, each with its own colour. `lie` puts them on top of each other. */
const planks = (n, long, wide, thick, [x, y, z], color, seed, lie = false) =>
	Array.from({ length: n }, (_, i) => {
		const step = (i - (n - 1) / 2) * (wide + 0.008);
		return [lie ? brick(long, wide, thick, 0.004) : brick(wide, long, thick, 0.004), mix(color, dice(i + seed) > 0.5 ? "#4a3626" : "#b59a78", dice(i * 3 + seed) * 0.3), lie ? [x, y + step, z] : [x + step, y, z], [0, 0, (dice(i * 7 + seed) - 0.5) * 0.012], 1, 0, "wood"];
	});

/** A kennel from planks with a roof of corrugated sheet, 1.05 wide, 0.95 high. The opening looks to +z. */
export const kennel = mold(() => [
	...[-0.42, 0.42].map((x) => [brick(0.08, 0.1, 0.95, 0), "#4d3a2a", [x, 0.05, 0], flat, 1, 0, "wood"]),
	[brick(1, 0.03, 1, 0), WOOD, [0, 0.115, 0], flat, 1, 0, "wood"],
	...planks(6, 0.96, 0.105, 0.022, [0, 0.45, -0.47], WOOD, 1, true),
	...[-1, 1].flatMap((s) => planks(6, 0.94, 0.105, 0.022, [0, 0.45, 0], WOOD, 3 + s, true).map(([shape, color, [, y]]) => [shape, color, [s * 0.485, y, 0], [0, Math.PI / 2, 0], 1, 0, "wood"])),
	...[-0.38, 0.38].flatMap((x, i) => planks(2, 0.68, 0.1, 0.022, [x, 0.45, 0.47], WOOD, 6 + i)),
	...planks(1, 0.96, 0.14, 0.022, [0, 0.74, 0.475], WOOD, 9, true),
	[brick(0.54, 0.56, 0.02, 0), "#1c1613", [0, 0.41, 0.4], flat, 1, 0, "wood"],
	[brick(0.7, 0.05, 0.6, 0.02), "#7c6a58", [0, 0.15, 0.1], [0, 0.05, 0], 1, 0, "cloth"],
	[brick(1.2, 0.012, 1.24, 0), TIN, [0, 0.9, 0.02], [0.13, 0, 0], 1, 0, "metal"],
	...Array.from({ length: 13 }, (_, i) => [post(0.028, 0.028, 1.24, 6), mix(TIN, RUST, dice(i * 5) * 0.6), [-0.57 + i * 0.095, 0.905, 0.02], [Math.PI / 2 + 0.13, 0, 0], 1, 0, "metal"]),
	[brick(0.24, 0.1, 0.012, 0), CREAM, [0, 0.75, 0.49], [0, 0, 0.03], 1, 0, "enamel"],
	...[-0.05, 0, 0.05].map((x) => [brick(0.03, 0.045, 0.004, 0), INK, [x, 0.75, 0.498], [0, 0, 0.03], 1, 0, "paper"]),
]);

const dish = (x, z, color, inside, finish) => [
	[lathe([[0.001, 0], [0.12, 0], [0.135, 0.02], [0.115, 0.075], [0.1, 0.075], [0.085, 0.02], [0.001, 0.015]], 18), color, [x, 0.01, z], flat, 1, 0, "enamel"],
	[post(0.094, 0.09, 0.012, 16), inside, [x, 0.058, z], flat, 1, 0, finish],
];

/** The bench of every old park and street: cast iron, green slats, and a newspaper. */
export const bench = mold(() => [
	...[-0.68, 0.68].flatMap((x) => [
		tube([[x, 0.02, 0.24], [x, 0.24, 0.2], [x, 0.4, 0.22], [x, 0.42, 0.02], [x, 0.4, -0.18], [x, 0.62, -0.26], [x, 0.88, -0.33]], 0.022, IRON, "enamel", 18),
		tube([[x, 0.02, -0.3], [x, 0.2, -0.22], [x, 0.4, -0.17]], 0.022, IRON, "enamel", 8),
		tube([[x, 0.42, 0.21], [x, 0.6, 0.22], [x, 0.65, 0.06], [x, 0.64, -0.26]], 0.018, IRON, "enamel", 12),
	]),
	...[0.2, 0.1, 0, -0.1].map((z, i) => [brick(1.56, 0.032, 0.085, 0.006), mix(GREEN, "#6f7f6a", dice(i) * 0.5), [0, 0.445, z], flat, 1, 0, "wood"]),
	...[0.56, 0.68, 0.8].map((y, i) => [brick(1.56, 0.085, 0.03, 0.006), mix(GREEN, "#6f7f6a", dice(i + 5) * 0.5), [0, y, -0.225 - i * 0.035], [-0.28, 0, 0], 1, 0, "wood"]),
	[brick(0.3, 0.014, 0.21, 0), "#d3cdbd", [0.36, 0.47, 0.08], [0, 0.35, 0], 1, 0, "paper"],
	...[0, 1, 2, 3].map((i) => [brick(0.24 - (i % 2) * 0.05, 0.002, 0.012, 0), "#77736a", [0.36, 0.4785, 0.02 + i * 0.035], [0, 0.35, 0], 1, 0, "paper"]),
]);

const railing = (rich) => {
	const n = rich ? 132 : 56;
	return [
		[brick(0.3, 0.42, 22.4, 0), STONE, [0, 0.21, 0], flat, 1, 0, "bricks"],
		[brick(0.36, 0.07, 22.4, 0), "#b8ae9c", [0, 0.45, 0], flat, 1, 0, "stone"],
		...[0.62, 1.42].map((y) => [brick(0.035, 0.05, 22.4, 0), IRON, [0, y, 0], flat, 1, 0, "enamel"]),
		...Array.from({ length: n }, (_, i) => [brick(0.02, 1.12, 0.02, 0), IRON, [0, 1.03, ((i + 0.5) / n - 0.5) * 22.2], flat, 1, 0, "enamel"]),
		...(rich ? Array.from({ length: n }, (_, i) => [post(0.001, 0.024, 0.09, 4), IRON, [0, 1.63, ((i + 0.5) / n - 0.5) * 22.2], flat, 1, 0, "enamel"]) : []),
		...Array.from({ length: 6 }, (_, i) => [brick(0.42, 1.75, 0.42, 0), STONE, [0, 0.875, (i / 6 - 0.5) * 22.4 + 1.8], flat, 1, 0, "bricks"]),
		...Array.from({ length: 6 }, (_, i) => [brick(0.52, 0.1, 0.52, 0), "#b8ae9c", [0, 1.79, (i / 6 - 0.5) * 22.4 + 1.8], flat, 1, 0, "stone"]),
	];
};

const build = (rich) => ({
	...trees(rich),
	/** Sand and gravel that many feet made hard, between two rows of kerb stones. */
	pathWide: mold(() => path(1.7, rich)),
	pathSlim: mold(() => path(0.9, rich)),
	lawn: mold(() => [[brick(13, 0.05, 22.4, 0), "#6c7142", [0, 0.025, 0], flat, 1, 0, "grass"]]),
	bare: mold(() => [[post(1, 1, 0.012, 14), "#8a7355", [0, 0.052, 0], flat, [1.25, 1, 0.9], 0, "soil"]]),
	railing: mold(() => railing(rich)),
	tuft: mold(() => tuft(rich ? 26 : 9, 0.26, 1)),
	tall: mold(() => tuft(rich ? 34 : 12, 0.52, 5)),
	fallen: mold(() => Array.from({ length: rich ? 14 : 6 }, (_, i) => [brick(0.05 + dice(i) * 0.03, 0.003, 0.028, 0), ["#8a6a34", "#6b4a2a", "#a3843f"][i % 3], [(dice(i * 3) - 0.5) * 0.9, 0.062, (dice(i * 7) - 0.5) * 0.9], [dice(i) * 0.3, i * 2.2, 0.15], 1, 0, "leaf"])),
	bench,
	/** A board with a roof, full of paper: who is missing, who was found. */
	board: mold(() => [
		...[-0.72, 0.72].map((x) => [brick(0.09, 2.05, 0.09, 0), WOOD, [x, 1.02, 0], flat, 1, 0, "wood"]),
		...planks(8, 1.36, 0.115, 0.024, [0, 1.3, 0], PALE, 4, true),
		...[-1, 1].map((s) => [brick(1.8, 0.03, 0.34, 0), CLAY, [0, 2.1, s * 0.14], [s * 0.5, 0, 0], 1, 0, "wood"]),
		...Array.from({ length: rich ? 11 : 6 }, (_, i) => {
			const [x, y, turn] = [-0.52 + (i % 4) * 0.34 + dice(i) * 0.05, 1.6 - Math.floor(i / 4) * 0.3 - dice(i * 3) * 0.05, (dice(i * 5) - 0.5) * 0.16];
			return [
				[brick(0.21, 0.27, 0.004, 0), i % 3 === 1 ? "#d9c98a" : "#e9e4d6", [x, y, 0.018 + i * 0.0004], [0, 0, turn], 1, 0, "paper"],
				[brick(0.15, 0.12, 0.003, 0), ["#7a5a3c", "#4a4a4c", "#a5835c", "#c9bba4"][i % 4], [x, y + 0.04, 0.022], [0, 0, turn], 1, 0, "paper"],
				[brick(0.14, 0.016, 0.003, 0), "#8f3b32", [x, y - 0.05, 0.022], [0, 0, turn], 1, 0, "paper"],
				[brick(0.12, 0.008, 0.003, 0), "#55534e", [x, y - 0.085, 0.022], [0, 0, turn], 1, 0, "paper"],
			];
		}).flat(),
	]),
	/** A tap over a basin of stone, with a dish of water next to it. */
	tap: mold(() => [
		[brick(0.62, 0.34, 0.5, 0.02), STONE, [0, 0.17, 0], flat, 1, 0, "stone"],
		[brick(0.46, 0.03, 0.34, 0), "#6f8a8c", [0, 0.332, 0.02], flat, 1, 0, "water"],
		[brick(0.34, 1.02, 0.16, 0.012), STONE, [0, 0.51, -0.27], flat, 1, 0, "stone"],
		[post(0.018, 0.018, 0.2, 8), "#b08a4a", [0, 0.8, -0.12], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		[post(0.016, 0.014, 0.08, 8), "#b08a4a", [0, 0.765, -0.03], flat, 1, 0, "metal"],
		[brick(0.1, 0.012, 0.02, 0), "#b08a4a", [0, 0.845, -0.1], flat, 1, 0, "metal"],
		...dish(0.52, 0.22, TIN, "#6f8a8c", "water"),
	]),
	/** What the feeders leave: a sack, dishes and a broom. */
	feed: mold(() => [
		[brick(0.42, 0.56, 0.24, 0.07), "#c9b592", [0, 0.28, 0], [0.08, 0.2, 0], 1, 0, "cloth"],
		[brick(0.26, 0.2, 0.006, 0), "#8f3b32", [0.02, 0.3, 0.13], [0.08, 0.2, 0], 1, 0, "paper"],
		[brick(0.36, 0.09, 0.08, 0.03), "#b8a482", [-0.02, 0.59, 0], [0, 0.2, 0.1], 1, 0, "cloth"],
		...dish(0.46, 0.26, CLAY, "#6b4a2e", "soil"),
		...dish(0.82, 0.12, TIN, "#6f8a8c", "water"),
		...dish(0.62, 0.62, "#5f7f86", "#6b4a2e", "soil"),
	]),
});

function path(wide, rich) {
	return [
		[brick(wide, 0.05, 22.4, 0), "#a8916f", [0, 0.025, 0], flat, 1, 0, "soil"],
		...[-1, 1].flatMap((s) => Array.from({ length: rich ? 36 : 14 }, (_, i, n = rich ? 36 : 14) => [brick(0.12, 0.1 + dice(i + s) * 0.02, 22.3 / n - 0.02, 0.01), mix(STONE, "#8b8272", dice(i * 3 + s)), [s * (wide / 2 - 0.05), 0.045, ((i + 0.5) / n - 0.5) * 22.4], [0, 0, (dice(i * 5 + s) - 0.5) * 0.05], 1, 0, "stone"])),
		...(rich ? Array.from({ length: 40 }, (_, i) => [ball(0.018 + dice(i) * 0.016, 5, 4), mix("#c2b196", "#7d6f5a", dice(i * 3)), [(dice(i * 7) - 0.5) * (wide - 0.3), 0.054, (dice(i * 13) - 0.5) * 22], flat, [1.2, 0.6, 1], 0, "stone"]) : []),
	];
}

const built = {};
export const casts = (rich) => (built[rich] ??= build(rich));

const cross = cut(crossShape(0.17), 0.012, 0, 2);
/** The van of the shelter: an old bus with a new coat, a green line and one lamp on the roof. Its front looks to +z. */
export const van = driven("microbus", { paint: "#ded8c8", gap: "#6d6a62", stripe: "#3f7a62", rack: null, bag: null, sack: null }, [
	...[-0.61, 0.61].map((x) => [post(0.088, 0.088, 0.03, 18), "#fff0cf", [x, 0.68, 2.165], [Math.PI / 2, 0, 0], 1, 1.1, "glass"]),
	[brick(0.3, 0.05, 0.2, 0.02), "#30343e", [0, 1.955, 1.05], flat, 1, 0.35, "plastic"],
	[post(0.07, 0.08, 0.12, 14), "#ffb04a", [0, 2.03, 1.05], flat, 1, 1.6, "glass"],
	...[-1, 1].map((s) => [cross, "#3f7a62", [s * 0.853, 1.0, -1.2], [0, (s * Math.PI) / 2, 0], 1, 0.6, "enamel"]),
]);

/** The sign that says that animals live here: a paw on a round plate, 2.1 m high. */
export const sign = mold(() => [
	[post(0.03, 0.03, 2, 10), TIN, [0, 1, 0], flat, 1, 0, "metal"],
	[post(0.12, 0.14, 0.04, 14), "#8d8982", [0, 0.02, 0], flat, 1, 0, "concrete"],
	[post(0.3, 0.3, 0.02, 30), "#b4552f", [0, 1.82, 0.045], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
	[ring(0.285, 0.014, Math.PI * 2, 30, 6), CREAM, [0, 1.82, 0.056], flat, [1, 1, 0.4], 0, "enamel"],
	[post(0.095, 0.095, 0.01, 18), CREAM, [0, 1.76, 0.058], [Math.PI / 2, 0, 0], [1.15, 1, 0.9], 0, "enamel"],
	...[[-0.115, 0.075], [-0.042, 0.13], [0.042, 0.13], [0.115, 0.075]].map(([x, y]) => [post(0.036, 0.036, 0.01, 12), CREAM, [x, 1.79 + y, 0.058], [Math.PI / 2, 0, 0], [1, 1, 1.35], 0, "enamel"]),
]);

/** An old ball that lost its shine. */
export const toyBall = mold(() => [[ball(0.1, 14, 10), "#8f4a34", flat, flat, 1, 0, "leather"], [ring(0.101, 0.004, Math.PI * 2, 20, 5), "#5a2f22", flat, [0.5, 0.4, 0], 1, 0, "leather"]]);
