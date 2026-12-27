import { Group, Path, Shape } from "three";
import { HALF } from "../road.js";
import { mix } from "../palettes.js";
import { ball, brick, cut, dome, lathe, mold, plateShape, post, ring } from "./mold.js";
import { casts, server } from "./things/memory.js";

/* RedisGo: inside the memory. Racks of keys, a queue on a belt, a lock, and time running out. */

const MAIN = "#ff4e3d";
const PINK = "#ffb066";
const BLUE = "#ff8a70";
const WHITE = "#fff1ea";
const STEEL = "#c79a90";
const DARK = "#2a1013";

const slots = (n, h, start) => Array.from({ length: n }, (_, i) => start + i * h);
const stick = mold(() => [
	[brick(2.4, 0.62, 0.07, 0.02), "#2f6b4a", [0, 0.4, 0]],
	...slots(6, 0.38, -0.95).map((x) => [brick(0.29, 0.36, 0.05, 0.01), DARK, [x, 0.46, 0.06]]),
	...slots(14, 0.16, -1.04).map((x) => [brick(0.09, 0.14, 0.09, 0), "#ffcf7a", [x, 0.1, 0], [0, 0, 0], 1, 0.9]),
]);
const packet = mold(() => [
	[brick(0.42, 0.42, 0.42, 0.06), "#ffffff"],
	[brick(0.24, 0.24, 0.44, 0), MAIN, [0, 0, 0], [0, 0, 0], 1, 1.8],
	[brick(0.44, 0.24, 0.24, 0), MAIN, [0, 0, 0], [0, 0, 0], 1, 1.8],
]);
const chip = mold(() => [
	[brick(2.5, 0.28, 2.5, 0.05), "#4a1d20"],
	[brick(1.6, 0.12, 1.6, 0.04), "#74302f", [0, 0.18, 0]],
	[brick(1.1, 0.05, 1.1, 0.02), MAIN, [0, 0.27, 0], [0, 0, 0], 1, 1.6],
	...slots(8, 0.28, -0.98).flatMap((t) => [1.36, -1.36].flatMap((s) => [
		[brick(0.24, 0.06, 0.1, 0), "#ffd9a0", [s, -0.04, t]],
		[brick(0.1, 0.06, 0.24, 0), "#ffd9a0", [t, -0.04, s]],
	])),
]);
const disc = mold(() => [
	[post(1.15, 1.15, 0.62, 40), "#c8392e"],
	[ring(1.155, 0.035, Math.PI * 2, 44), MAIN, [0, 0.31, 0], [Math.PI / 2, 0, 0], 1, 2],
	[post(1.02, 1.02, 0.02, 40), "#f0604c", [0, 0.32, 0]],
	...[-0.25, 0, 0.25].map((a) => [ball(0.05, 8, 6), PINK, [Math.sin(a) * 1.15, -0.05, Math.cos(a) * 1.15], [0, 0, 0], 1, 2.6]),
]);
const frame = mold(() => [
	[post(1.05, 1.05, 0.16, 30), "#f0604c", [0, 1.62, 0]],
	[post(1.05, 1.05, 0.16, 30), "#f0604c", [0, -1.62, 0]],
	...[0, 1, 2].map((i) => [post(0.06, 0.06, 3.2, 10), WHITE, [Math.cos(i * 2.094) * 0.92, 0, Math.sin(i * 2.094) * 0.92]]),
]);
const bulbs = mold(() => [[lathe([[0.02, -1.52], [0.74, -1.5], [0.78, -0.95], [0.42, -0.32], [0.09, 0], [0.42, 0.32], [0.78, 0.95], [0.74, 1.5], [0.02, 1.52]], 28), "#ffffff"]]);
const sand = mold(() => [[post(0.68, 0.05, 1, 24), PINK, [0, 0.5, 0], [0, 0, 0], 1, 1.4]]);
const heap = mold(() => [[dome(0.7), PINK, [0, 0, 0], [0, 0, 0], [1, 0.9, 1], 1.4]]);
const grain = mold(() => [[ball(0.035, 6, 5), "#ffc890", [0, 0, 0], [0, 0, 0], 1, 2]]);
const belt = mold(() => [
	[brick(5, 0.18, 0.95, 0.06), "#74302f", [0, 0.72, 0]],
	...[-0.5, 0.5].map((z) => [brick(5, 0.05, 0.05, 0), MAIN, [0, 0.84, z * 0.92], [0, 0, 0], 1, 2]),
	...[-2, 0, 2].map((x) => [brick(0.16, 0.66, 0.7, 0.03), "#4a1d20", [x, 0.33, 0]]),
	...slots(9, 0.55, -2.2).map((x) => [post(0.08, 0.08, 1, 12), STEEL, [x, 0.66, 0], [Math.PI / 2, 0, 0]]),
]);
const lockBody = mold(() => [
	[brick(1.9, 1.6, 0.7, 0.16), "#b8332a", [0, 0, 0]],
	[brick(1.6, 1.3, 0.72, 0.1), "#f0604c", [0, 0, 0]],
	[post(0.2, 0.2, 0.04, 22), PINK, [0, 0.12, 0.37], [Math.PI / 2, 0, 0], 1, 2],
	[brick(0.15, 0.46, 0.04, 0), PINK, [0, -0.16, 0.37], [0, 0, 0], 1, 2],
]);
const shackle = mold(() => [
	[ring(0.6, 0.13, Math.PI, 26), WHITE, [0, 0.62, 0]],
	[post(0.13, 0.13, 0.66, 14), WHITE, [-0.6, 0.3, 0]],
	[post(0.13, 0.13, 0.66, 14), WHITE, [0.6, 0.3, 0]],
]);
const link = mold(() => {
	const s = new Shape();
	s.absarc(-0.32, 0, 0.42, Math.PI / 2, Math.PI * 1.5);
	s.absarc(0.32, 0, 0.42, -Math.PI / 2, Math.PI / 2);
	const inside = new Path();
	inside.absarc(-0.32, 0, 0.24, Math.PI / 2, Math.PI * 1.5);
	inside.absarc(0.32, 0, 0.24, -Math.PI / 2, Math.PI / 2);
	s.holes.push(inside);
	return [[cut(s, 0.12, 0.04, 10), "#ffffff"]];
});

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
		const colors = ["#ff6a55", "#ffb066", "#ffd9a0", "#fff1ea", "#d8301f"];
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
	heroes,

	*scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded, rich, phone } = kit;
		const c = casts(rich);
		yield;
		const span = from - to;
		const zMid = (from + to) / 2;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const path = narrow ? c.floorPhone : c.floorDesk;
		const pathW = narrow ? 0.9 : 1.7;
		const pathX = HALF + 0.42 + pathW / 2;
		for (const side of [-1, 1]) {
			put(path, [{ x: side * pathX, z: zMid, along: kit.road, from, to }]);
		}

		const racks = [];
		const opens = [];
		const coolers = [];
		const pipes = [];
		const trays = [];
		const beams = [];
		const tiles = [];
		const carts = [];
		const ladders = [];
		const trolleys = [];
		const bottles = [];
		const marks = [];
		const lamps = [];

		for (let z = from - 0.7, n = 0; z > to + 0.4; z -= 1.85 + seeded(z * 1.5) * 0.55, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.7 + side * 8);
				if (chance < 0.1) continue;
				const x = side * (clear + 1.55 + (chance > 0.7 ? 0.35 : 0));
				const spot = { x: x + mid(z), z: z + (chance - 0.5) * 0.35, ry: -side * (Math.PI / 2 - 0.08), s: 0.96 + chance * 0.06 };
				if (chance > 0.72) opens.push(spot);
				else racks.push(spot);
				lamps.push({ x: spot.x - side * 0.62, y: 2.95, z: spot.z + side * 0.08, ry: spot.ry, s: 1, phase: n * 1.7 + side });
				if (n % 3 === (side > 0 ? 1 : 0)) beams.push({ x: side * (clear + 2.4) + mid(z), z: z - 0.4, ry: side * Math.PI / 2 });
				if (rich && chance > 0.55) marks.push({ x: side * (clear + 0.7) + mid(z), z: z - 0.8, ry: side * 0.1 });
			}
		}

		const once = (list, z, side, extra = {}) => {
			if (z > to && z < from) list.push({ x: side * (clear + (extra.dx ?? 1.4)) + mid(z), z, ry: extra.ry ?? -side * 0.2, s: extra.s ?? 1, y: extra.y });
		};
		once(coolers, from - 2.8, -1, { dx: 0.85, ry: Math.PI / 2 });
		once(coolers, from - 12.8, 1, { dx: 3.4, ry: -Math.PI / 2, s: 0.95 });
		once(pipes, from - 5.8, 1, { dx: 3.6, ry: 0 });
		once(pipes, from - 14.6, -1, { dx: 3.8, ry: 0.05 });
		once(trays, from - 2.6, -1, { dx: 2.15, ry: 0 });
		once(trays, from - 8.4, 1, { dx: 2.2, ry: 0.04 });
		once(tiles, from - 6.6, -1, { dx: 0.9, ry: 0.2 });
		once(carts, from - 4.2, 1, { dx: 0.75, ry: -0.55 });
		once(ladders, from - 9.6, -1, { dx: 2.5, ry: 0.35 });
		once(trolleys, from - 7.4, 1, { dx: 0.8, ry: -0.35 });
		once(bottles, from - 2.2, -1, { dx: 0.7, ry: 0.2 });
		once(bottles, from - 10.4, 1, { dx: 0.75, ry: -0.3 });
		if (dense) {
			once(coolers, from - 8.8, 1, { dx: 4.2, ry: -Math.PI / 2 });
			once(ladders, from - 6.8, 1, { dx: 2.8, ry: -0.4 });
			once(carts, from - 14.8, -1, { dx: 1.4, ry: 0.3 });
		}

		put(c.rack, racks);
		put(c.rackOpen, opens);
		put(c.cooler, coolers);
		put(c.pipe, pipes);
		put(c.tray, trays);
		put(c.beam, beams);
		put(c.openTile, tiles);
		put(c.cart, carts);
		put(c.ladder, ladders);
		put(c.trolley, trolleys);
		put(c.extinguisher, bottles);
		put(c.mark, marks);
		yield* shop.spread(group, still, kit.road);
		yield;

		const blink = lamps.length ? shop.plant(group, c.lamp, lamps) : null;
		const pulse = (clock) => {
			if (!blink) return;
			blink.spots.forEach((s, i) => {
				const on = 0.55 + 0.45 * Math.max(0, Math.sin(clock * 1.4 + s.phase));
				blink.move(i, { ...s, s: on });
			});
			blink.done();
		};
		if (plain || phone) return pulse;

		const loose = [];
		for (let i = 0; i < (dense ? 8 : 5); i++) {
			const side = i % 2 ? 1 : -1;
			loose.push({ x: side * (clear + 0.55) + mid(from - 2 - i * 2.4), y: 1.5 + (i % 3) * 0.4, z: from - 2 - i * 2.6, s: 0.55, speed: 0.3 + i * 0.05 });
		}
		const cubes = shop.plant(group, packet, loose);
		return (clock) => {
			pulse(clock);
			cubes.spots.forEach((s, i) => cubes.move(i, { ...s, y: s.y + Math.sin(clock * s.speed + i) * 0.12, ry: clock * s.speed }));
			cubes.done();
		};
	},

	/** A packet on its way, wrapped as a present. It looks back while somebody reads. */
	guide(kit, group) {
		const spot = kit.shop.put(group, mold([
			[brick(0.42, 0.38, 0.32, 0.06), "#fff1ea", [0, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.44, 0.08, 0.34, 0.02), PINK, [0, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.08, 0.4, 0.34, 0.02), PINK, [0, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.36, 0.28, 0.28, 0.05), STEEL, [0, 0.92, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.28, 0.18, 0.04, 0.012), DARK, [0.17, 0.94, 0], [0, Math.PI / 2, 0], 1, 0, "glass"],
			[brick(0.18, 0.08, 0.02, 0.006), "#ffd2a4", [0.195, 0.95, 0], [0, Math.PI / 2, 0], 1, 1.15, "glass"],
			...[-1, 1].map((s) => [ball(0.026, 8, 6), WHITE, [0.2, 0.96, s * 0.05], [0, 0, 0], [0.7, 1.15, 1], 1.25]),
			[brick(0.18, 0.22, 0.14, 0.03), mix(PINK, DARK, 0.15), [-0.2, 0.9, 0], [0, 0, 0], 1, 0, "plastic"],
			[post(0.025, 0.025, 0.12, 6), STEEL, [0.02, 1.12, 0], [0, 0, 0], 1, 0, "metal"],
			[ball(0.03, 6, 5), MAIN, [0.02, 1.2, 0], [0, 0, 0], 1, 1.3, "glass"],
			...[-1, 1].flatMap((s) => [
				[post(0.03, 0.035, 0.16, 8), STEEL, [0, 0.7, s * 0.22], [0.3, 0, s * 0.4], 1, 0, "metal"],
				[ball(0.04, 8, 6), PINK, [0.02, 0.58, s * 0.28], [0, 0, 0], 1, 0, "enamel"],
				[post(0.035, 0.04, 0.16, 8), STEEL, [0.02, 0.28, s * 0.1], [0, 0, 0], 1, 0, "metal"],
				[brick(0.12, 0.05, 0.08, 0.012), DARK, [0.04, 0.04, s * 0.1], [0, 0, 0], 1, 0, "rubber"],
				[ball(0.028, 6, 5), STEEL, [0, 0.7, s * 0.18], [0, 0, 0], 1, 0, "metal"],
			]),
		]), 0, 0, 0, 0, 1.05);
		return {
			spot,
			update(clock, speed) {
				const hop = Math.abs(Math.sin(clock * 7)) * Math.min(1, speed * 1.6);
				spot.position.y = hop * 0.22;
				spot.rotation.z = -speed * 0.22;
			},
		};
	},
};
export { packet, server };
