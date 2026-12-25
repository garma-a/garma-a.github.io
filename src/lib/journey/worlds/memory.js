import { Group, Path, Shape } from "three";
import { ground } from "./ground.js";
import { ball, brick, cut, dome, lathe, mold, plateShape, post, ring } from "./mold.js";

/* RedisGo: inside the memory. Racks of keys, a queue on a belt, a lock, and time running out. */

const PURPLE = "#a24bff";
const PINK = "#ff3d9a";
const BLUE = "#8f7dff";
const WHITE = "#eee6ff";
const STEEL = "#a08cd0";
const DARK = "#1d1440";

const slots = (n, h, start) => Array.from({ length: n }, (_, i) => start + i * h);
const server = mold([
	[brick(1.5, 3.4, 1.1, 0.06), "#3c2273", [0, 1.7, 0]],
	...slots(8, 0.39, 0.34).flatMap((y, i) => [
		[brick(1.32, 0.31, 0.05, 0.02), "#5a35a6", [0, y, 0.55]],
		[brick(0.62, 0.035, 0.03, 0), [PURPLE, BLUE, PINK][i % 3], [-0.24, y, 0.59], [0, 0, 0], 1, 2],
		[ball(0.035, 8, 6), i % 3 ? "#b9a6ff" : PINK, [0.42, y, 0.59], [0, 0, 0], 1, 2.6],
		[ball(0.035, 8, 6), "#b9a6ff", [0.54, y, 0.59], [0, 0, 0], 1, 2.6],
	]),
]);
const stick = mold([
	[brick(2.4, 0.62, 0.07, 0.02), "#6d33bb", [0, 0.4, 0]],
	...slots(6, 0.38, -0.95).map((x) => [brick(0.29, 0.36, 0.05, 0.01), DARK, [x, 0.46, 0.06]]),
	...slots(14, 0.16, -1.04).map((x) => [brick(0.09, 0.14, 0.09, 0), "#ffd9a8", [x, 0.1, 0], [0, 0, 0], 1, 0.9]),
]);
const packet = mold([
	[brick(0.42, 0.42, 0.42, 0.06), "#ffffff"],
	[brick(0.24, 0.24, 0.44, 0), PURPLE, [0, 0, 0], [0, 0, 0], 1, 1.8],
	[brick(0.44, 0.24, 0.24, 0), PURPLE, [0, 0, 0], [0, 0, 0], 1, 1.8],
]);
const chip = mold([
	[brick(2.5, 0.28, 2.5, 0.05), "#3c2273"],
	[brick(1.6, 0.12, 1.6, 0.04), "#5a35a6", [0, 0.18, 0]],
	[brick(1.1, 0.05, 1.1, 0.02), PURPLE, [0, 0.27, 0], [0, 0, 0], 1, 1.6],
	...slots(8, 0.28, -0.98).flatMap((t) => [1.36, -1.36].flatMap((s) => [
		[brick(0.24, 0.06, 0.1, 0), "#ffd9f0", [s, -0.04, t]],
		[brick(0.1, 0.06, 0.24, 0), "#ffd9f0", [t, -0.04, s]],
	])),
]);
const disc = mold([
	[post(1.15, 1.15, 0.62, 40), "#6f3fcf"],
	[ring(1.155, 0.035, Math.PI * 2, 44), PURPLE, [0, 0.31, 0], [Math.PI / 2, 0, 0], 1, 2],
	[post(1.02, 1.02, 0.02, 40), "#a878ff", [0, 0.32, 0]],
	...[-0.25, 0, 0.25].map((a) => [ball(0.05, 8, 6), PINK, [Math.sin(a) * 1.15, -0.05, Math.cos(a) * 1.15], [0, 0, 0], 1, 2.6]),
]);
const frame = mold([
	[post(1.05, 1.05, 0.16, 30), "#a878ff", [0, 1.62, 0]],
	[post(1.05, 1.05, 0.16, 30), "#a878ff", [0, -1.62, 0]],
	...[0, 1, 2].map((i) => [post(0.06, 0.06, 3.2, 10), WHITE, [Math.cos(i * 2.094) * 0.92, 0, Math.sin(i * 2.094) * 0.92]]),
]);
const bulbs = mold([[lathe([[0.02, -1.52], [0.74, -1.5], [0.78, -0.95], [0.42, -0.32], [0.09, 0], [0.42, 0.32], [0.78, 0.95], [0.74, 1.5], [0.02, 1.52]], 28), "#ffffff"]]);
const sand = mold([[post(0.68, 0.05, 1, 24), PINK, [0, 0.5, 0], [0, 0, 0], 1, 1.4]]);
const heap = mold([[dome(0.7), PINK, [0, 0, 0], [0, 0, 0], [1, 0.9, 1], 1.4]]);
const grain = mold([[ball(0.035, 6, 5), "#ff9ccb", [0, 0, 0], [0, 0, 0], 1, 2]]);
const belt = mold([
	[brick(5, 0.18, 0.95, 0.06), "#5a35a6", [0, 0.72, 0]],
	...[-0.5, 0.5].map((z) => [brick(5, 0.05, 0.05, 0), PURPLE, [0, 0.84, z * 0.92], [0, 0, 0], 1, 2]),
	...[-2, 0, 2].map((x) => [brick(0.16, 0.66, 0.7, 0.03), "#3c2273", [x, 0.33, 0]]),
	...slots(9, 0.55, -2.2).map((x) => [post(0.08, 0.08, 1, 12), STEEL, [x, 0.66, 0], [Math.PI / 2, 0, 0]]),
]);
const lockBody = (() => {
	const hole = new Shape();
	hole.absarc(0, 0.12, 0.2, 0, Math.PI * 2);
	return mold([
		[brick(1.9, 1.6, 0.7, 0.16), "#7b42e4", [0, 0, 0]],
		[brick(1.6, 1.3, 0.72, 0.1), "#a878ff", [0, 0, 0]],
		[post(0.2, 0.2, 0.04, 22), PINK, [0, 0.12, 0.37], [Math.PI / 2, 0, 0], 1, 2],
		[brick(0.15, 0.46, 0.04, 0), PINK, [0, -0.16, 0.37], [0, 0, 0], 1, 2],
	]);
})();
const shackle = mold([
	[ring(0.6, 0.13, Math.PI, 26), WHITE, [0, 0.62, 0]],
	[post(0.13, 0.13, 0.66, 14), WHITE, [-0.6, 0.3, 0]],
	[post(0.13, 0.13, 0.66, 14), WHITE, [0.6, 0.3, 0]],
]);
const link = (() => {
	const s = new Shape();
	s.absarc(-0.32, 0, 0.42, Math.PI / 2, Math.PI * 1.5);
	s.absarc(0.32, 0, 0.42, -Math.PI / 2, Math.PI / 2);
	const inside = new Path();
	inside.absarc(-0.32, 0, 0.24, Math.PI / 2, Math.PI * 1.5);
	inside.absarc(0.32, 0, 0.24, -Math.PI / 2, Math.PI / 2);
	s.holes.push(inside);
	return mold([[cut(s, 0.12, 0.04, 10), "#ffffff"]]);
})();

const heroes = [
	function core(kit, spot) {
		const cpu = kit.shop.put(spot, chip, 0, 1.7, 0, 0, 1.1);
		cpu.rotation.set(0.75, 0.5, 0);
		const bits = kit.shop.plant(spot, packet, Array.from({ length: 8 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			cpu.rotation.set(0.72 + Math.sin(clock * 0.7) * 0.08, 0.4 + Math.sin(clock * 0.4) * 0.4, 0);
			cpu.position.y = 1.85 + Math.sin(clock) * 0.1;
			bits.spots.forEach((_, i) => {
				const a = clock * 0.55 + (i / 8) * Math.PI * 2;
				bits.move(i, { x: Math.cos(a) * 2.1, y: 1.9 + Math.sin(a + i) * 0.8, z: Math.sin(a) * 1.4, rx: a, ry: a * 1.3, s: 0.62 });
			});
			bits.done();
		};
	},
	function store(kit, spot) {
		const discs = [0, 1, 2].map((i) => kit.shop.put(spot, disc, 0, 0.5 + i * 0.86, 0));
		const keys = kit.shop.plant(spot, packet, Array.from({ length: 5 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			discs.forEach((d, i) => {
				d.rotation.y = clock * (0.3 + i * 0.12) * (i % 2 ? -1 : 1);
				d.position.y = 0.5 + i * 0.92 + Math.sin(clock * 1.1 + i * 0.8) * 0.07;
			});
			keys.spots.forEach((_, i) => {
				const t = (clock * 0.22 + i / 5) % 1;
				keys.move(i, { x: Math.sin(i * 2.4) * 0.5, y: 3 + (1 - t) * 1.6, z: Math.cos(i * 2.4) * 0.4, ry: clock + i, s: 0.6 * Math.min(1, t * 5) * Math.min(1, (1 - t) * 5) });
			});
			keys.done();
		};
	},
	function queue(kit, spot) {
		kit.shop.put(spot, belt, 0, 0, 0, -0.18, 0.82);
		const jobs = kit.shop.plant(spot, packet, Array.from({ length: 6 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		kit.shop.put(spot, mold([[ring(0.85, 0.08, Math.PI * 2, 34), PINK, [0, 0, 0], [0, 0, 0], 1, 2]]), 1.75, 1.25, 0.32, Math.PI / 2 - 0.18);
		return (clock) => {
			jobs.spots.forEach((_, i) => {
				const t = (clock * 0.12 + i / 6) % 1;
				const x = -2 + t * 4;
				jobs.move(i, { x: x * 0.98, y: 0.98 + (t > 0.9 ? (t - 0.9) * 9 : 0), z: x * 0.18, ry: -0.18, s: Math.min(1, t * 9) * Math.min(1, (1 - t) * 10) * 1.15 });
			});
			jobs.done();
		};
	},
	function expiry(kit, spot) {
		const glass = new Group();
		glass.position.y = 1.9;
		spot.add(glass);
		kit.shop.put(glass, frame);
		glass.add(...kit.pane(bulbs, [{ x: 0, z: 0 }]));
		const top = kit.shop.put(glass, sand);
		const low = kit.shop.put(glass, heap, 0, -1.5, 0);
		const fall = kit.shop.plant(glass, grain, Array.from({ length: 10 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			const t = (clock * 0.12) % 1;
			const run = Math.min(1, t / 0.86);
			top.scale.set(1.02 - run * 0.9, 1.05 * (1 - run) + 0.02, 1.02 - run * 0.9);
			top.position.y = 0.1;
			low.scale.set(0.35 + run * 0.62, 0.12 + run * 1.2, 0.35 + run * 0.62);
			glass.rotation.z = t > 0.88 ? ((t - 0.88) / 0.12) ** 2 * (3 - 2 * ((t - 0.88) / 0.12)) * Math.PI : 0;
			glass.rotation.y = Math.sin(clock * 0.4) * 0.3;
			fall.spots.forEach((_, i) => fall.move(i, { x: Math.sin(i * 9) * 0.02, y: 0.05 - ((clock * 1.2 + i / 10) % 1) * 1.3, z: 0, s: run < 1 ? 1 : 0.001 }));
			fall.done();
		};
	},
	function mutex(kit, spot) {
		const lock = new Group();
		lock.position.y = 1.55;
		spot.add(lock);
		kit.shop.put(lock, lockBody);
		const bow = kit.shop.put(lock, shackle, 0, 0.72, 0);
		const sticks = kit.shop.plant(spot, stick, [{ x: -1.2, z: 1.2, ry: 0.5, s: 0.7 }, { x: 1.3, z: 1, ry: -0.6, s: 0.7 }]);
		return (clock) => {
			const open = Math.max(0, Math.sin(clock * 1.1)) ** 0.4;
			bow.position.y = 0.72 + open * 0.34;
			bow.rotation.y = open * 0.5;
			lock.rotation.y = Math.sin(clock * 0.5) * 0.4;
			lock.position.y = 1.65 + Math.sin(clock * 0.9) * 0.08;
			return sticks;
		};
	},
	function list(kit, spot) {
		const colors = ["#c78bff", "#ff8fd0", "#8f9bff", "#e0c8ff", "#a86bff"];
		const chain = kit.shop.plant(spot, link, colors.map((color, i) => ({ x: 0, y: 0, z: 0, i, color })));
		const values = kit.shop.plant(spot, packet, [{ x: -1.9, y: 0.6, z: 0.9 }, { x: 0, y: 0.3, z: 1.3 }, { x: 1.9, y: 0.6, z: 0.8 }]);
		return (clock) => {
			chain.spots.forEach((_, i) => chain.move(i, { x: (i - 2) * 0.98, y: 2 + Math.sin(clock * 1.2 + i * 0.7) * 0.22, z: 0, rx: i % 2 ? Math.PI / 2 + Math.sin(clock + i) * 0.2 : Math.sin(clock + i) * 0.2, rz: Math.cos(clock * 1.2 + i * 0.7) * 0.12, s: 1.05 }));
			values.spots.forEach((s, i) => values.move(i, { ...s, y: s.y + Math.sin(clock * 1.4 + i) * 0.1, ry: clock * 0.6 + i, s: 1.1 }));
			chain.done();
			values.done();
		};
	},
];

export const memory = {
	theme: "memory",
	horizon: "#38196f",
	sky: "#0c0520",
	floor: "#160a2e",
	key: "#e6d0ff",
	heroes,

	scatter(kit, group, { from, to, clear, dense }) {
		const { shop, seeded } = kit;
		const racks = [];
		const sticks = [];
		const loose = [];
		const gap = dense ? 2.5 : 3;
		for (let z = from; z > to; z -= gap) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.3 + side * 9);
				racks.push({ x: side * (clear + 2.5 + (chance > 0.6 ? 0.8 : 0)), z, ry: -side * (Math.PI / 2 - 0.35), s: 0.95 + chance * 0.45 });
				if (dense) racks.push({ x: side * (clear + 6), z: z - 1.2, ry: -side * 1.2, s: 1.3 + chance * 0.6 });
				if (chance > 0.55) sticks.push({ x: side * (clear + 0.5), z: z - 0.9, ry: side * (0.7 + chance), s: 0.8 });
				loose.push({ x: side * (clear + 0.2 + chance * 2.2), y: 1.6 + chance * 3, z: z - chance * 2, s: 0.6 + chance * 0.7, speed: 0.3 + chance });
			}
		}
		shop.plant(group, server, racks);
		shop.plant(group, stick, sticks);
		const cubes = shop.plant(group, packet, loose);
		const lines = ground(group, "traces", kit.color.set("#9450ff").clone(), { width: 44, length: from - to + 20, z: (from + to) / 2 });
		return (clock) => {
			lines(clock);
			cubes.spots.forEach((s, i) => cubes.move(i, { ...s, y: s.y + Math.sin(clock * s.speed + i) * 0.3, rx: clock * s.speed * 0.6, ry: clock * s.speed }));
			cubes.done();
		};
	},

	/** A packet on its way, wrapped as a present. It looks back while somebody reads. */
	guide(kit, group) {
		const spot = kit.shop.put(group, mold([
			[brick(0.5, 0.46, 0.5, 0.09), "#e9deff", [0, 0.3, 0]],
			[brick(0.515, 0.475, 0.1, 0), PINK, [0, 0.3, 0]],
			[brick(0.1, 0.475, 0.515, 0), PINK, [0, 0.3, 0]],
			...[-1, 1].map((s) => [ball(0.1, 12, 8), PINK, [0, 0.59, s * 0.1], [s * 0.35, 0, 0], [0.55, 0.6, 1.1]]),
			[brick(0.05, 0.25, 0.42, 0.02), DARK, [0.245, 0.34, 0]],
			...[-1, 1].map((s) => [cut(plateShape(0.075, 0.13, 0.034), 0.02, 0, 4), "#ffffff", [0.275, 0.345, s * 0.095], [0, Math.PI / 2, 0], 1, 1.25]),
		]), 0, 0, 0, 0, 1.15);
		return {
			spot,
			update(clock, speed) {
				const hop = Math.abs(Math.sin(clock * 7)) * Math.min(1, speed * 1.6);
				for (const part of spot.children) {
					part.position.y = hop * 0.4 + Math.sin(clock * 2) * 0.012 + 0.012;
					part.rotation.z = -speed * 0.25;
				}
			},
		};
	},
};
export { packet, server };
