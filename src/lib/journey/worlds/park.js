import { Group } from "three";
import { HALF } from "../road.js";
import { herd } from "./animals.js";
import { ball, brick, mold, post } from "./mold.js";
import { bone, casts, house, lampPost, pin, toyBall, van } from "./things/park.js";

/* Pupzy: a city park in the late afternoon. */

const richCasts = casts(true);
const tree = richCasts.ficus;
const pine = richCasts.cypress;
const bush = richCasts.bush;

const tower = mold(() => [
	[brick(2.3, 0.16, 1.5, 0.06), "#7a5a42", [0, 0.08, 0], [0, 0, 0], 1, 0, "wood"],
	[post(0.16, 0.16, 1.5, 12), "#e8d3b0", [-0.6, 0.85, 0], [0, 0, 0], 1, 0, "wood"],
	[post(0.16, 0.16, 2.5, 12), "#e8d3b0", [0.55, 1.35, -0.1], [0, 0, 0], 1, 0, "wood"],
	...[0.4, 0.8, 1.2].map((y) => [brick(0.08, 0.04, 0.08, 0.01), "#1f7a6c", [-0.6, y, 0.16], [0, 0, 0], 1, 0, "enamel"]),
	...[0.5, 1, 1.5, 2].map((y) => [brick(0.08, 0.04, 0.08, 0.01), "#1f7a6c", [0.55, y, 0.06], [0, 0, 0], 1, 0, "enamel"]),
	[post(0.55, 0.55, 0.12, 16), "#e8d3b0", [-0.6, 1.62, 0], [0, 0, 0], 1, 0, "wood"],
	[post(0.6, 0.6, 0.12, 16), "#e8d3b0", [0.55, 2.62, -0.1], [0, 0, 0], 1, 0, "wood"],
	[ball(0.38, 12, 9), "#2c5f42", [0.62, 0.48, 0.2], [0, 0, 0], [1.1, 0.7, 1], 0, "leaf"],
	[post(0.22, 0.22, 0.04, 14), "#ffe2b0", [0.62, 0.52, 0.55], [Math.PI / 2, 0, 0], 1, 1.1, "glass"],
	[post(0.012, 0.012, 0.55, 5), "#f1ece2", [1, 2.28, 0.2], [0, 0, 0], 1, 0, "cloth"],
	[ball(0.08, 8, 6), "#c45a42", [1, 1.96, 0.2], [0, 0, 0], 1, 1.6, "cloth"],
]);

const mound = mold(() => [
	[ball(1.7, 14, 8), "#3f7a52", [0, -0.15, 0], [0, 0, 0], [1.05, 0.32, 1], 0, "grass"],
	...Array.from({ length: 12 }, (_, i) => {
		const [a, r] = [i * 2.4, 0.5 + (i % 5) * 0.22];
		const y = 0.28 * Math.sqrt(Math.max(0, 1 - (r / 1.7) ** 2));
		return i % 3 ? [ball(0.045, 7, 5), i % 2 ? "#c45a42" : "#d4b04a", [Math.cos(a) * r, y + 0.04, Math.sin(a) * r], [0, 0, 0], [1, 0.7, 1], 0, "leaf"] : [post(0.02, 0.025, 0.28, 5), "#5a9a56", [Math.cos(a) * r, y + 0.12, Math.sin(a) * r], [0.1, 0, 0.12], 1, 0, "grass"];
	}),
]);

const statue = mold(() => [
	[brick(1.5, 0.28, 0.8, 0.06), "#6a4e3c", [0, 0.14, 0], [0, 0, 0], 1, 0, "stone"],
	[ball(0.55, 14, 10), "#c48a62", [0, 1.55, 0], [0, 0, 0], [1.05, 0.85, 0.4], 0, "stone"],
	...[[-0.55, 0.22], [-0.2, 0.55], [0.2, 0.55], [0.55, 0.22]].map(([x, y]) => [ball(0.2, 10, 8), "#c48a62", [x, 1.7 + y, 0], [0, 0, -x * 0.3], [0.9, 1.2, 0.7], 0, "stone"]),
]);

const heroes = [
	function doghouse(kit, spot) {
		kit.shop.put(spot, house, 0, 0, -0.3);
		const pack = herd(spot, kit.shop, "dog", [{ x: 0.1, z: 1.15, yaw: -Math.PI / 2 + 0.25, s: 1.7, sit: 1, happy: 1, color: "#fff3df" }]);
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
			{ x: -1.5, z: 1.5, yaw: -0.9, s: 1.25, sit: 1, happy: 0.6, color: "#b9794a" },
			{ x: 1.7, z: 1.5, yaw: -2.2, s: 1.05, sit: 1, happy: 1, color: "#e8c49a" },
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
			{ x: -0.62, y: 1.68, z: 0.12, yaw: -1.3, s: 1.25, sit: 1, color: "#4b4a50" },
			{ x: 0.5, y: 2.68, z: 0.02, yaw: -1.8, s: 1.25, sit: 1, color: "#fbf7ee" },
			{ x: -0.9, y: 0.16, z: 1.1, yaw: -0.4, s: 1.25, color: "#e6a05a" },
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
		kit.shop.plant(spot, richCasts.fence, [-1.7, 0, 1.7].map((x) => ({ x, z: -1.1 })));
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

const mid = (kit, z) => kit.middle?.(z) ?? 0;

export const park = {
	heroes,

	*scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded, rich, phone } = kit;
		const c = casts(rich);
		yield;
		const span = from - to;
		const zMid = (from + to) / 2;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const path = narrow ? c.gravelPhone : c.gravelDesk;
		const pathW = narrow ? 0.9 : 1.7;
		const pathX = HALF + 0.42 + pathW / 2;
		for (const side of [-1, 1]) {
			put(path, [{ x: side * pathX, z: zMid, along: kit.road, from, to }]);
			put(c.lawn, [{ x: side * (clear + 5.15), z: zMid, along: kit.road, from, to }]);
			put(c.border, [{ x: side * (pathX + pathW / 2 + 0.08), z: zMid, along: kit.road, from, to }]);
			put(c.mow, [{ x: side * (clear + 1.8), z: zMid, along: kit.road, from, to }]);
			put(c.mow, [{ x: side * (clear + 3.7), z: zMid, along: kit.road, from, to }]);
			if (dense) put(c.mow, [{ x: side * (clear + 5.9), z: zMid, along: kit.road, from, to }]);
		}

		const ficus = [];
		const palms = [];
		const cypress = [];
		const bushes = [];
		const grass = [];
		const flowers = [];
		const leaves = [];
		const lamps = [];
		const stones = [];
		const benches = [];
		const extras = { fountain: [], bags: [], sign: [], fence: [], gate: [], picnic: [], pond: [], hoop: [], tunnel: [], seesaw: [], slalom: [], kiosk: [], bed: [], sand: [], house: [], kite: [], bird: [], swing: [], tower: [], far: [], van: [] };
		const clover = [];
		const birds = [];

		for (let z = from - 0.6, n = 0; z > to + 0.5; z -= 2.05 + seeded(z * 1.7) * 1.35, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.9 + side * 7);
				if (chance < 0.08) continue;
				const x = side * (clear + 1.2 + chance * (dense ? 6.2 : 4.4));
				const kind = seeded(z * 3.1 + side * 2);
				const spot = { x: x + mid(kit, z), z: z + (chance - 0.5) * 1.1, ry: chance * 9, s: 0.9 + chance * 0.28 };
				if (kind > 0.58) ficus.push(spot);
				else if (kind > 0.3) palms.push({ ...spot, s: 0.92 + chance * 0.2 });
				else cypress.push(spot);
				if (chance > 0.34) bushes.push({ x: side * (clear + 0.45 + chance * 1.6) + mid(kit, z), z: z - 0.85, ry: chance * 7, s: 0.82 + chance * 0.32 });
				if (rich) {
					const tufts = dense ? 3 : 2;
					for (let k = 0; k < tufts; k++) {
						const gx = clear + 0.35 + seeded(z + k * 3.1 + side) * (dense ? 7.5 : 5.4);
						grass.push({ x: side * gx + mid(kit, z), z: z + seeded(z * 3 + k) * 1.8 - 0.6, ry: k * 2.1, s: 0.7 + seeded(k + z) * 0.7 });
					}
					if (chance > 0.22) {
						const gx = side * (clear + 0.7 + chance * 2.2) + mid(kit, z);
						const many = 6 + Math.floor(chance * 4);
						for (let k = 0; k < many; k++) flowers.push({ x: gx + (seeded(z + k) - 0.5) * 1.45, z: z - 0.7 + seeded(z * 2 + k) * 1.35, s: 0.9 + seeded(k) * 0.45 });
						for (let k = 0; k < 6; k++) clover.push({ x: gx + (seeded(z * 4 + k) - 0.5) * 1.15, z: z + seeded(k * 3 + z) * 1.0, s: 0.95 + seeded(k) * 0.35 });
					}
					if (chance > 0.36) leaves.push({ x: x + mid(kit, z + 0.4), z: z + 0.35, ry: chance * 5, s: 0.85 + chance * 0.2 });
				}
				if (n % 3 === (side > 0 ? 1 : 0) && chance > 0.25) lamps.push({ x: side * (clear + 0.22) + mid(kit, z), z: z - 0.5, ry: 0 });
				if (chance > 0.72) stones.push({ x: side * (clear + 0.55 + chance * 0.4) + mid(kit, z), z: z - 0.4, ry: chance * 4, s: 0.85 + chance * 0.25 });
			}
		}

		const once = (list, z, side, extra = {}) => {
			if (z > to && z < from) list.push({ x: side * (clear + 1.05 + (extra.dx ?? 0)) + mid(kit, z), z, ry: extra.ry ?? -side * 0.4, s: extra.s ?? 1, y: extra.y });
		};
		once(benches, from - 3.4, -1, { ry: 0.18 });
		once(benches, from - 8.6, 1, { ry: Math.PI - 0.12, dx: 0.35 });
		once(extras.fountain, from - 5.2, 1, { ry: -0.7 });
		once(extras.bags, from - 4.6, -1, { dx: -0.25 });
		once(extras.sign, from - 7.4, 1, { ry: -0.45 });
		once(extras.fence, from - 2.4, -1, { ry: 0.04, dx: 2.5 });
		once(extras.fence, from - 4.2, -1, { ry: -0.05, dx: 2.55 });
		once(extras.gate, from - 5.8, -1, { ry: 0.08, dx: 2.35 });
		once(extras.picnic, from - 3.6, 1, { ry: -0.55, dx: 0.85, s: 1.15 });
		once(benches, from - 2.2, 1, { ry: Math.PI - 0.2, dx: 0.7 });
		once(extras.pond, from - 14.6, 1, { dx: 2.4, s: 0.95 });
		once(extras.hoop, from - 7.6, -1, { dx: 3.3, ry: 0.25 });
		once(extras.tunnel, from - 8.9, -1, { dx: 3.5, ry: 1.15 });
		once(extras.seesaw, from - 10.4, -1, { dx: 3.2, ry: 0.18 });
		once(extras.slalom, from - 11.8, -1, { dx: 3.4, ry: 0.12 });
		once(extras.kiosk, from - 16.8, -1, { dx: 2.5, ry: 0.5 });
		once(extras.bed, from - 5.2, 1, { dx: 1.55, ry: -0.18 });
		once(extras.sand, from - 13.1, 1, { dx: 2.1, ry: 0.22 });
		once(extras.house, from - 9.6, 1, { dx: 2.3, ry: -0.65 });
		once(extras.van, from - 8.4, -1, { dx: 2.7, ry: Math.PI / 2 + 0.1 });
		if (ficus[0]) extras.bird.push({ ...ficus[0], y: 1.62, x: ficus[0].x + 0.12 });
		if (ficus[1]) extras.swing.push({ ...ficus[1], y: 1.55, z: ficus[1].z + 0.15 });
		if (palms[0]) extras.kite.push({ x: palms[0].x + 0.25, y: 2.55, z: palms[0].z, ry: 0.35 });
		extras.kite.push({ x: (clear + 3.2) + mid(kit, from - 4.2), y: 3.1, z: from - 4.2, ry: -0.4 });
		birds.push({ x: -(clear + 2.4) + mid(kit, from - 3.1), y: 3.4, z: from - 3.1, ry: 0.6, s: 1.1 });
		birds.push({ x: clear + 3.6 + mid(kit, from - 6.5), y: 3.8, z: from - 6.5, ry: -0.8, s: 0.95 });
		birds.push({ x: -(clear + 4.1) + mid(kit, from - 9.2), y: 4.2, z: from - 9.2, ry: 1.1, s: 1.05 });
		once(extras.tower, from - span * 0.68, 1, { dx: 9.2, s: 0.88 });
		once(extras.far, from - span * 0.42, -1, { dx: 10.2, s: 1.15, ry: 0.28 });
		once(extras.far, from - span * 0.78, 1, { dx: 11.1, s: 0.98, ry: -0.35 });
		if (dense) {
			once(extras.far, from - span * 0.22, 1, { dx: 12, s: 1.05, ry: 0.5 });
			once(benches, from - 7.2, 1, { ry: -0.3, dx: 0.8 });
		}

		put(c.ficus, ficus);
		put(c.palm, palms);
		put(c.cypress, cypress);
		put(c.bush, bushes);
		put(c.tuft, grass);
		put(c.daisy, flowers.filter((_, i) => i % 2 === 0));
		put(c.dandelion, flowers.filter((_, i) => i % 2 === 1));
		put(c.clover, clover);
		put(c.bird, birds);
		put(c.fallen, leaves);
		put(lampPost, lamps);
		put(c.stone, stones);
		put(c.bench, benches);
		for (const [name, spots] of Object.entries(extras)) {
			const cast = { fountain: c.fountain, bags: c.bags, sign: c.pawSign, fence: c.fence, gate: c.gate, picnic: c.picnic, pond: c.pond, hoop: c.hoop, tunnel: c.tunnel, seesaw: c.seesaw, slalom: c.slalom, kiosk: c.kiosk, bed: c.bed, sand: c.sandpit, house, kite: c.kite, bird: c.birdhouse, swing: c.swing, tower: c.waterTower, far: c.farHouse, van }[name];
			put(cast, spots);
		}
		yield* shop.spread(group, still, kit.road);
		yield;

		const ducks = [];
		if (!phone && extras.pond[0]) {
			const p = extras.pond[0];
			for (let i = 0; i < 3; i++) ducks.push({ x: p.x + (i - 1) * 0.38, y: 0.09, z: p.z + (i % 2) * 0.22 - 0.08, ry: i * 1.3, s: 0.88 + i * 0.06, home: p });
		}
		const flock = ducks.length ? shop.plant(group, c.duck, ducks) : null;

		const walkers = [];
		const count = phone ? 2 : dense ? 4 : 3;
		for (let i = 0; i < count; i++) {
			const side = i % 2 ? 1 : -1;
			const z = from + ((to - from) * (i + 0.55)) / count;
			walkers.push({ x: side * (clear + 0.55), z, home: side * (clear + 1.15), s: 1.02, run: 0.22, seed: i * 3 });
		}
		const strays = herd(group, shop, "dog", walkers);
		return (clock) => {
			if (flock) {
				flock.spots.forEach((p, i) => flock.move(i, { ...p, x: p.home.x + Math.sin(clock * 0.4 + i) * 0.32, z: p.home.z + Math.cos(clock * 0.35 + i * 1.4) * 0.26, ry: clock * 0.3 + i, y: 0.09 + Math.sin(clock * 1.4 + i) * 0.012 }));
				flock.done();
			}
			for (const m of walkers) {
				m.x = m.home + Math.sin(clock * 0.35 + m.seed) * 0.7 + mid(kit, m.z);
				m.yaw = Math.cos(clock * 0.35 + m.seed) > 0 ? 0 : Math.PI;
			}
			strays.update(clock);
		};
	},

	guide(kit, group) {
		const spot = new Group();
		group.add(spot);
		const dog = herd(spot, kit.shop, "dog", [{ x: 0, z: 0, yaw: 0, s: 1.15, happy: 1, color: "#fff3df" }]);
		return {
			spot,
			update(clock, speed) {
				Object.assign(dog.members[0], { run: Math.min(1, speed * 1.4), sit: speed < 0.04 ? 1 : 0 });
				dog.update(clock);
			},
		};
	},
};
export { bone, bush, lampPost, pin, pine, toyBall, tree, van };
