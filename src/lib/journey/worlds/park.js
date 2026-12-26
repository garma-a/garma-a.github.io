import { Group } from "three";
import { herd } from "./animals.js";
import { ground } from "./ground.js";
import { ball, brick, cone, crossShape, cut, dome, mold, pill, post, ring } from "./mold.js";

/* Pupzy: a park at night. Trees, doghouses, a lot of animals and one rescue van. */

const PURPLE = "#a24bff";
const PINK = "#ff3d9a";
const WINDOW = "#ffb3e0";

const tree = mold(() => [
	[post(0.1, 0.16, 1.2, 8), "#3b2359", [0, 0.6, 0]],
	[ball(0.72, 12, 9), "#7a45c4", [0, 1.75, 0], [0, 0, 0], [1, 0.92, 1]],
	[ball(0.5, 11, 8), "#9a5fe6", [0.42, 1.42, 0.2]],
	[ball(0.46, 11, 8), "#6636ab", [-0.42, 1.38, -0.12]],
	[ball(0.38, 10, 7), "#b585f5", [0.08, 2.25, 0.1]],
]);
const pine = mold(() => [
	[post(0.08, 0.12, 0.6, 7), "#3b2359", [0, 0.3, 0]],
	[cone(0.72, 1.05, 9), "#4e2a91", [0, 0.95, 0]],
	[cone(0.56, 0.95, 9), "#6237b0", [0, 1.55, 0]],
	[cone(0.38, 0.8, 9), "#7d4cd0", [0, 2.1, 0]],
]);
const bush = mold(() => [
	[ball(0.36, 10, 7), "#5a2f9c", [0, 0.2, 0], [0, 0, 0], [1.2, 0.8, 1]],
	[ball(0.26, 9, 6), "#7a45c4", [0.32, 0.16, 0.12]],
	[ball(0.05, 6, 5), PINK, [0.1, 0.45, 0.2], [0, 0, 0], 1, 1.8],
	[ball(0.05, 6, 5), PINK, [0.42, 0.34, 0.24], [0, 0, 0], 1, 1.8],
	[ball(0.05, 6, 5), PINK, [-0.24, 0.34, 0.26], [0, 0, 0], 1, 1.8],
]);
const tuft = mold(() => [-0.5, 0, 0.5].map((lean) => [cone(0.035, 0.3, 4), "#8a5ad8", [lean * 0.14, 0.14, lean * 0.04], [0, 0, -lean * 0.7]]));
const lampPost = mold(() => [
	[post(0.035, 0.06, 1.9, 8), "#33204f", [0, 0.95, 0]],
	[brick(0.3, 0.05, 0.3), "#33204f", [0, 2.18, 0]],
	[ball(0.13, 12, 9), WINDOW, [0, 2.02, 0], [0, 0, 0], 1, 1.5],
]);
const fence = mold(() => [
	...[-0.6, -0.2, 0.2, 0.6].flatMap((x) => [[brick(0.09, 0.62, 0.05, 0.02), "#cbb2f2", [x, 0.31, 0]]]),
	[brick(1.6, 0.07, 0.04, 0.01), "#a98bd8", [0, 0.2, -0.03]],
	[brick(1.6, 0.07, 0.04, 0.01), "#a98bd8", [0, 0.45, -0.03]],
]);
const pawPads = (color, glow, thick = 0.03) => [
	[post(0.17, 0.17, thick, 18), color, [0, 0, 0.03], [0, 0, 0], [1.12, 1, 0.92], glow],
	...[[-0.2, -0.12], [-0.075, -0.235], [0.075, -0.235], [0.2, -0.12]].map(([x, z]) => [post(0.066, 0.066, thick, 12), color, [x, 0, z], [0, 0, 0], [1, 1, 1.3], glow]),
];
const pawPrint = mold(() => pawPads(PURPLE, 1.1, 0.012));
const bone = mold(() => [
	[pill(0.055, 0.3), "#f4eaff", [0, 0, 0], [0, 0, Math.PI / 2]],
	...[-1, 1].flatMap((s) => [-1, 1].map((t) => [ball(0.085, 10, 8), "#f4eaff", [s * 0.2, t * 0.06, 0]])),
]);
const toyBall = mold(() => [
	[ball(0.17), "#ff5aa8", [0, 0, 0]],
	[ring(0.171, 0.014, Math.PI * 2, 22), "#ffe3f3", [0, 0, 0], [0.5, 0.4, 0], 1, 1.3],
]);

const house = mold(() => {
	const wall = "#8c5bd6";
	const roof = "#ff5aa8";
	return [
		[brick(2, 0.14, 1.7, 0.04), "#3b2359", [0, 0.07, 0]],
		[brick(1.7, 1.25, 1.4, 0.05), wall, [0, 0.75, 0]],
		[post(0, 1.18, 0.62, 4), wall, [0, 1.62, 0], [0, Math.PI / 4, 0], [1, 1, 0.84]],
		...[-1, 1].map((s) => [brick(1.42, 0.1, 1.85, 0.04), roof, [s * 0.52, 1.78, 0], [0, 0, -s * 0.72]]),
		[post(0.4, 0.4, 0.06, 26), WINDOW, [0, 0.82, 0.69], [Math.PI / 2, 0, 0], 1, 1.35],
		[brick(0.8, 0.68, 0.06, 0), WINDOW, [0, 0.48, 0.69], [0, 0, 0], 1, 1.35],
		[brick(0.78, 0.2, 0.06, 0.02), "#f4eaff", [0, 1.48, 0.73]],
		...pawPads(PURPLE, 2.4, 0.03).map(([g, c, [x, y, z], , s, glow]) => [g, c, [x * 0.38, 1.48 - z * 0.38, 0.77 + y], [Math.PI / 2, 0, 0], (Array.isArray(s) ? s : [s, s, s]).map((k) => k * 0.38), glow]),
		[post(0.26, 0.32, 0.16, 20), PINK, [1.35, 0.08, 0.95]],
		[post(0.23, 0.23, 0.02, 20), "#5a3a2e", [1.35, 0.17, 0.95]],
	];
});

const van = mold(() => {
	const cross = cut(crossShape(0.24), 0.04, 0);
	const wheel = [[-0.85, 0.3, 0.62], [0.95, 0.3, 0.62], [-0.85, 0.3, -0.62], [0.95, 0.3, -0.62]];
	return [
		[brick(2.5, 1.35, 1.3, 0.14), "#f1e6ff", [-0.35, 1.1, 0]],
		[brick(1.1, 0.85, 1.26, 0.16), "#f1e6ff", [1.2, 0.82, 0]],
		[brick(3.3, 0.16, 1.34, 0.05), PURPLE, [0.05, 0.62, 0], [0, 0, 0], 1, 1.1],
		[brick(0.66, 0.42, 1.28, 0.08), "#2a1746", [1.18, 1.18, 0], [0, 0, -0.16]],
		[cross, PINK, [-0.45, 1.2, 0.68], [0, 0, 0], 1.35, 2],
		[ball(0.11), PINK, [-0.2, 1.88, 0.28], [0, 0, 0], [1.2, 0.8, 1], 3],
		[ball(0.11), PURPLE, [-0.2, 1.88, -0.28], [0, 0, 0], [1.2, 0.8, 1], 3],
		[ball(0.1), "#fff0fa", [1.75, 0.72, 0.42], [0, 0, 0], [0.5, 1, 1], 2.4],
		[ball(0.1), "#fff0fa", [1.75, 0.72, -0.42], [0, 0, 0], [0.5, 1, 1], 2.4],
		...wheel.flatMap((at) => [
			[post(0.3, 0.3, 0.2, 20), "#1a1026", at, [Math.PI / 2, 0, 0]],
			[post(0.13, 0.13, 0.22, 12), "#b89ade", at, [Math.PI / 2, 0, 0]],
		]),
	];
});

const tower = mold(() => [
	[brick(2.3, 0.16, 1.5, 0.06), "#6d45ab", [0, 0.08, 0]],
	[post(0.16, 0.16, 1.5, 14), "#cbb2f2", [-0.6, 0.85, 0]],
	[post(0.16, 0.16, 2.5, 14), "#cbb2f2", [0.55, 1.35, -0.1]],
	...[0.4, 0.8, 1.2].map((y) => [ring(0.165, 0.028, Math.PI * 2, 16), PURPLE, [-0.6, y, 0], [Math.PI / 2, 0, 0], 1, 1.2]),
	...[0.5, 1, 1.5, 2].map((y) => [ring(0.165, 0.028, Math.PI * 2, 16), PURPLE, [0.55, y, -0.1], [Math.PI / 2, 0, 0], 1, 1.2]),
	[post(0.55, 0.55, 0.14, 24), "#8c5bd6", [-0.6, 1.62, 0]],
	[post(0.6, 0.6, 0.14, 24), "#8c5bd6", [0.55, 2.62, -0.1]],
	[ball(0.42, 18, 12), "#4e2a91", [0.62, 0.52, 0.2]],
	[post(0.24, 0.24, 0.05, 20), WINDOW, [0.62, 0.52, 0.61], [Math.PI / 2, 0, 0], 1, 1.2],
	[post(0.008, 0.008, 0.6, 4), "#f4eaff", [1, 2.3, 0.2]],
	[ball(0.09), PINK, [1, 1.96, 0.2], [0, 0, 0], 1, 2],
]);

const pin = mold(() => [
	[ball(0.62, 24, 18), PINK, [0, 2.3, 0], [0, 0, 0], 1, 0.8],
	[cone(0.52, 1.45, 24), PINK, [0, 1.32, 0], [Math.PI, 0, 0], 1, 0.8],
	...pawPads("#fff4fb", 0.95, 0.06).map(([g, c, [x, y, z], , s, glow]) => [g, c, [x * 1.3, 2.32 - z * 1.3, 0.58 + y], [Math.PI / 2, 0, 0], (Array.isArray(s) ? s : [s, s, s]).map((k) => k * 1.3), glow]),
]);
const mound = mold(() => [
	[dome(1.9), "#6b3cc0", [0, -0.05, 0], [0, 0, 0], [1, 0.34, 1]],
	// Flowers, and grass between them.
	...Array.from({ length: 16 }, (_, i) => {
		const [a, r] = [i * 2.4, 0.55 + (i % 5) * 0.26];
		const y = 0.34 * Math.sqrt(1.9 ** 2 - r ** 2) - 0.05;
		return i % 3 ? [ball(0.055, 8, 6), i % 2 ? "#ff8fd0" : "#d9a6ff", [Math.cos(a) * r, y + 0.03, Math.sin(a) * r], [0, 0, 0], [1, 0.7, 1], 1] : [cone(0.05, 0.34, 4), "#9a6be0", [Math.cos(a) * r, y + 0.12, Math.sin(a) * r], [0.1, 0, 0.12]];
	}),
]);

const statue = mold(() => [
	[ring(1.42, 0.07, Math.PI * 2, 48), PURPLE, [0, 1.9, 0], [0, 0, 0], 1, 2.1],
	...[[0, -0.28, 0.62, 0.5]].map(([x, y, w, h]) => [ball(1), "#ff8fc9", [x, 1.9 + y, 0], [0, 0, 0], [w, h, 0.22], 0.9]),
	...[[-0.72, 0.18], [-0.27, 0.62], [0.27, 0.62], [0.72, 0.18]].map(([x, y]) => [ball(1), "#ff8fc9", [x, 1.95 + y, 0], [0, 0, -x * 0.35], [0.22, 0.32, 0.18], 0.9]),
	[brick(1.5, 0.3, 0.8, 0.08), "#6d45ab", [0, 0.15, 0]],
]);

/* What can stand next to a card. Each hero gets a group whose origin is on the floor. */
const heroes = [
	function doghouse(kit, spot) {
		kit.shop.put(spot, house, 0, 0, -0.3);
		const pack = herd(spot, kit.shop, "dog", [{ x: 0.1, z: 1.15, yaw: -Math.PI / 2 + 0.25, s: 1.7, sit: 1, happy: 1, color: "#f4ecff" }]);
		const snack = kit.shop.put(spot, bone, -0.95, 0.12, 1.25, 0.5, 1.2);
		return (clock) => {
			pack.members[0].tilt = Math.sin(clock * 0.8) > 0.4 ? 0.32 : 0;
			pack.update(clock);
			snack.position.y = 0.16 + Math.abs(Math.sin(clock * 1.6)) * 0.1;
		};
	},
	function rescue(kit, spot) {
		const car = kit.shop.put(spot, van, 0, 0, 0, -0.35);
		const pack = herd(spot, kit.shop, "dog", [
			{ x: -1.5, z: 1.5, yaw: -0.9, s: 1.25, sit: 1, happy: 0.6, color: "#c79bff" },
			{ x: 1.7, z: 1.5, yaw: -2.2, s: 1.05, sit: 1, happy: 1, color: "#ffc4e4" },
		]);
		return (clock) => {
			car.position.y = Math.abs(Math.sin(clock * 9)) * 0.018;
			const siren = Math.sin(clock * 7) > 0;
			car.children[1].material = siren ? kit.shop.light : kit.dimLight;
			pack.update(clock);
		};
	},
	function cats(kit, spot) {
		kit.shop.put(spot, tower, 0, 0, 0, -0.2);
		const clowder = herd(spot, kit.shop, "cat", [
			{ x: -0.62, y: 1.68, z: 0.12, yaw: -1.3, s: 1.25, sit: 1, color: "#4a2f7a" },
			{ x: 0.5, y: 2.68, z: 0.02, yaw: -1.8, s: 1.25, sit: 1, color: "#f1e6ff" },
			{ x: -0.9, y: 0.16, z: 1.1, yaw: -0.4, s: 1.25, color: "#ffb3da" },
		]);
		return (clock) => {
			clowder.members[2].x = -0.6 + Math.sin(clock * 0.5) * 0.9;
			clowder.members[2].yaw = Math.cos(clock * 0.5) > 0 ? -0.1 : Math.PI + 0.1;
			clowder.members[2].run = 0.25;
			clowder.members[2].z = 1.35;
			clowder.members[2].y = 0;
			clowder.update(clock);
		};
	},
	function nearest(kit, spot) {
		kit.shop.put(spot, mound, 0, 0, 0);
		const marker = kit.shop.put(spot, pin, 0, 0.6, 0);
		const chase = herd(spot, kit.shop, "dog", [0, 1, 2].map((i) => ({ x: 0, z: 0, s: 1.05, run: 1, happy: 1, seed: i })));
		return (clock) => {
			marker.position.y = 0.72 + Math.abs(Math.sin(clock * 2.2)) * 0.22;
			marker.rotation.y = Math.sin(clock * 0.7) * 0.4;
			chase.members.forEach((m, i) => {
				const a = -clock * 1.1 + i * 0.75;
				m.x = Math.cos(a) * 2.15;
				m.z = Math.sin(a) * 1.8;
				m.yaw = -a + Math.PI / 2 + Math.PI;
				m.yaw = Math.atan2(Math.cos(a) * 1.8, Math.sin(a) * 2.15);
			});
			chase.update(clock);
		};
	},
	function pawStatue(kit, spot) {
		const paw = kit.shop.put(spot, statue, 0, 0, 0);
		const bunnies = herd(spot, kit.shop, "bunny", [
			{ x: -1.2, z: 1.1, yaw: -1, s: 1.35, seed: 1 },
			{ x: 1.25, z: 1.3, yaw: -2.3, s: 1.15, seed: 2 },
			{ x: 0.2, z: 1.6, yaw: -1.6, s: 1.25, seed: 5 },
		]);
		return (clock) => {
			paw.rotation.y = Math.sin(clock * 0.5) * 0.35;
			bunnies.members.forEach((m, i) => (m.y = Math.max(0, Math.sin(clock * 3 + i * 2.1)) ** 3 * 0.35));
			bunnies.update(clock);
		};
	},
	function fetch(kit, spot) {
		const pack = herd(spot, kit.shop, "dog", [0, 1, 2, 3].map((i) => ({ x: 0, z: 0, s: 1.2, seed: i, happy: 1 })));
		const toy = kit.shop.put(spot, toyBall, 0, 0.3, 0, 0, 1.3);
		kit.shop.plant(spot, tree, [{ x: -1.9, z: -1.6, s: 1.25 }, { x: 1.9, z: -1.9, s: 1.05, ry: 2 }]);
		kit.shop.plant(spot, fence, [-1.7, 0, 1.7].map((x) => ({ x, z: -1.1 })));
		return (clock) => {
			const t = (clock * 0.32) % 1;
			const side = Math.floor(clock * 0.32) % 2 ? -1 : 1;
			toy.position.set(side * (t * 3.4 - 1.7), 0.25 + Math.abs(Math.sin(t * Math.PI * 2)) * 1.3 * (1 - t * 0.5), 0.6);
			toy.rotation.z = -clock * 5 * side;
			pack.members.forEach((m, i) => {
				const late = Math.max(0, t - 0.07 - i * 0.05);
				m.x = side * (late * 3.4 - 1.9 + i * 0.1);
				m.z = 0.1 + i * 0.45;
				m.run = late > 0.01 ? 1 : 0.1;
				m.yaw = side > 0 ? 0 : Math.PI;
			});
			pack.update(clock);
		};
	},
];

export const park = {
	theme: "park",
	horizon: "#33185f",
	sky: "#0c0620",
	floor: "#1c1036",
	key: "#e3c8ff",
	heroes,

	/** Fills both sides of a road from `from` back to `to`. `clear` is how far from the middle nothing may stand. */
	scatter(kit, group, { from, to, clear, dense }) {
		const { shop, seeded } = kit;
		const trees = [];
		const pines = [];
		const low = [];
		const grass = [];
		const lamps = [];
		const prints = [];
		const gap = dense ? 2 : 2.7;
		for (let z = from, n = 0; z > to; z -= gap, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.9 + side * 7);
				const x = side * (clear + 1.6 + chance * 6);
				(chance > 0.55 ? trees : pines).push({ x, z: z + chance, ry: chance * 9, s: 1 + chance * 0.9 });
				if (dense) pines.push({ x: side * (clear + 8 + chance * 6), z: z - chance, s: 1.5 + chance });
				if (chance > 0.3) low.push({ x: side * (clear + 0.5 + chance * 2), z: z - 0.8, ry: chance * 7, s: 0.8 + chance * 0.6 });
				for (let k = 0; k < (dense ? 4 : 2); k++) grass.push({ x: side * (clear * 0.6 + seeded(z + k * 3.1 + side) * 5), z: z + seeded(z * 3 + k) * gap, ry: k * 2, s: 0.8 + seeded(k + z) * 0.8 });
				if (n % 3 === 0) lamps.push({ x: side * (clear + 0.2), z: z - 1.2 });
			}
			prints.push({ x: 0.75 + 0.2, z, ry: 0.15 }, { x: 0.75 - 0.2, z: z - gap / 2, ry: -0.15 });
		}
		shop.plant(group, tree, trees);
		shop.plant(group, pine, pines);
		shop.plant(group, bush, low);
		shop.plant(group, tuft, grass);
		shop.plant(group, lampPost, lamps);
		shop.plant(group, pawPrint, prints.map((p) => ({ ...p, y: 0.075, s: 0.8 })));

		// Fireflies.
		const lights = shop.plant(group, mold([[ball(0.035, 6, 5), "#ffc4f0", [0, 0, 0], [0, 0, 0], 1, 3]]), Array.from({ length: dense ? 60 : 24 }, (_, i) => ({
			x: (seeded(i * 3.3) - 0.5) * (clear * 2 + 8),
			y: 0.5 + seeded(i * 7.1) * 2.6,
			z: from + (to - from) * seeded(i * 1.3),
		})));
		// A few animals that mind their own business.
		const walkers = [];
		for (let i = 0; i < (dense ? 7 : 3); i++) {
			const side = i % 2 ? 1 : -1;
			walkers.push({ x: side * (clear + 0.4), z: from + ((to - from) * (i + 0.6)) / (dense ? 7 : 3), home: side * (clear + 1), s: 1.05, run: 0.3, seed: i * 3 });
		}
		const strays = herd(group, shop, "dog", walkers.filter((_, i) => i % 3 !== 2));
		const strayCats = herd(group, shop, "cat", walkers.filter((_, i) => i % 3 === 2));
		const lines = ground(group, "meadow", kit.color.set("#7d3cff").clone(), { width: 50, length: from - to + 20, z: (from + to) / 2 });
		return (clock) => {
			lines(clock);
			lights.spots.forEach((p, i) => lights.move(i, { ...p, x: p.x + Math.sin(clock * 0.5 + i) * 0.7, y: p.y + Math.sin(clock * 0.9 + i * 2) * 0.4, s: 0.6 + Math.max(0, Math.sin(clock * 2 + i * 1.7)) }));
			lights.done();
			for (const m of walkers) {
				m.x = m.home + Math.sin(clock * 0.35 + m.seed) * 0.9;
				m.yaw = Math.cos(clock * 0.35 + m.seed) > 0 ? 0 : Math.PI;
			}
			strays.update(clock);
			strayCats.update(clock);
		};
	},

	/** Runs next to the visitor. */
	guide(kit, group) {
		const spot = new Group();
		group.add(spot);
		const dog = herd(spot, kit.shop, "dog", [{ x: 0, z: 0, yaw: 0, s: 1.15, happy: 1, color: "#f4ecff" }]);
		return {
			spot,
			update(clock, speed) {
				Object.assign(dog.members[0], { run: Math.min(1, speed * 1.4), sit: speed < 0.04 ? 1 : 0 });
				dog.update(clock);
			},
		};
	},
};
export { bone, bush, lampPost, pine, toyBall, tree };
