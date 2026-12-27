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

/** The girders of the hall, one kind for every width of the road. */
const frames = {};

export const memory = {
	heroes,

	*scatter(kit, group, { from, to, clear }) {
		const { shop, seeded, rich } = kit;
		const c = casts(rich);
		yield;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const pathW = narrow ? 0.9 : 1.7;
		const middle = (from + to) / 2;
		for (const side of [-1, 1]) put(narrow ? c.floorPhone : c.floorDesk, [{ x: side * (HALF + 0.42 + pathW / 2), z: middle, along: kit.road, from, to }]);

		// Two rows on every side. Real rows have no gaps, only an aisle after every nine cabinets.
		const [bays, others, open, behind, doors] = [[], [], [], [], []];
		const BAY = 2.36;
		const row = clear + 0.72;
		for (const side of [-1, 1]) {
			let n = 0;
			for (let z = from - BAY / 2; z > to + BAY / 2 - 0.2; z -= BAY, n++) {
				const turn = -side * (Math.PI / 2);
				if (n % 4 === (side > 0 ? 3 : 1)) {
					doors.push({ x: side * row + mid(z), z, ry: turn });
					z += 0.45;
					continue;
				}
				const luck = seeded(z * 1.7 + side * 8);
				(luck > 0.8 ? open : luck > 0.4 ? bays : others).push({ x: side * row + mid(z), z, ry: turn });
				if (!narrow || luck > 0.4) behind.push({ x: side * (row + 3.1) + mid(z), z: z - 0.6, ry: turn });
			}
		}
		put(c.bayA, bays);
		put(c.bayB, others);
		put(c.bayOpen, open);
		put(c.aisle, doors);
		put(c.back, behind);

		const once = (cast, z, side, dx, ry, extra) => {
			if (z > to && z < from) put(cast, [{ x: side * (clear + dx) + mid(z), z, ry, ...extra }]);
		};
		once(c.cart, from - 4.6, 1, -0.75, -0.9);
		once(c.boxes, from - 8.2, -1, -0.8, 0.4);
		once(c.ladder, from - 13.4, 1, -0.7, -1.2);
		once(c.openTile, from - 15.8, -1, -0.95, 0.2);
		once(c.stand, from - 14.7, -1, -0.8, 0.5);
		once(c.extinguisher, from - 2.2, -1, -0.12, Math.PI / 2);
		once(c.extinguisher, from - 11.4, 1, -0.12, -Math.PI / 2);
		once(c.cooler, from - 18.6, 1, -0.45, -Math.PI / 2);
		yield* shop.spread(group, still, kit.road);
		yield;

		// The hall itself. It hangs above everything else or stands behind it.
		const far = row + 5;
		const [walls, trays, lights, girders] = [[], [], [], []];
		for (let z = from - 5.5; z > to; z -= 11) {
			for (const side of [-1, 1]) {
				walls.push({ x: side * far, z, ry: side > 0 ? 0 : Math.PI });
				trays.push({ x: side * (row - 0.1), z });
			}
		}
		for (let z = from - 2.75; z > to; z -= 5.5) {
			girders.push({ x: 0, z: z + 1.4 });
			for (const x of narrow ? [-1.9, 1.9] : [-row + 1.5, 0, row - 1.5]) lights.push({ x, z: z - 1.35 });
		}
		shop.plant(group, c.wall, walls);
		yield;
		// The sun of this hall is its lamps, so nothing up there may throw a shadow on the floor.
		const above = new Group();
		group.add(above);
		shop.plant(above, c.tray, trays);
		shop.plant(above, (frames[far] ??= c.frame(far)), girders);
		shop.plant(above, c.light, lights);
		shop.put(above, mold([[brick(far * 2 + 2, 0.06, from - to + 0.3, 0), "#7d8183", [0, 6.6, 0], [0, 0, 0], 1, 0, "metal"]]), mid(middle), 0, middle);
		above.traverse((mesh) => (mesh.castShadow = false));
		return () => {};
	},
};
export { packet, server };
