import { HALF } from "../road.js";
import { herd } from "./animals.js";
import { farBlock } from "./city/houses.js";
import { pick } from "./city/photographed.js";
import { bin, lamp, newsstand } from "./city/street.js";
import { casts, kennel, sign, toyBall, van } from "./things/park.js";

/* Pupzy: a park between old houses, late in the afternoon. */

/** What a visitor of the project page passes: small scenes from the day of a shelter. */
const heroes = [
	function atHome(kit, spot) {
		kit.shop.put(spot, kennel, -0.3, 0, -0.3, 0.12, 1.2);
		kit.shop.put(spot, casts(kit.rich).feed, 0.75, 0, 0.2);
		const pack = herd(spot, kit.shop, "dog", [{ x: 0.1, z: 1.1, yaw: -1.15, s: 1.2, sit: 1, happy: 0.7, color: "#c99a62" }]);
		return (clock) => pack.update(clock);
	},
	function pickedUp(kit, spot) {
		const car = kit.shop.put(spot, van, 0, 0, -0.4, Math.PI / 2 - 0.35, 0.85);
		const pack = herd(spot, kit.shop, "dog", [
			{ x: -1.3, z: 1.4, yaw: -0.9, s: 1.15, sit: 1, happy: 0.4, color: "#8a5633" },
			{ x: 1.5, z: 1.4, yaw: -2.2, s: 1.05, happy: 0.8, color: "#ddcdb2" },
		]);
		return (clock) => {
			car.children[1].material = Math.sin(clock * 5) > 0 ? kit.shop.light : kit.dimLight;
			pack.update(clock);
		};
	},
	function cats(kit, spot) {
		kit.shop.put(spot, casts(kit.rich).bench, 0, 0, 0, 0, 1.15);
		const clowder = herd(spot, kit.shop, "cat", [
			{ x: -0.45, y: 0.53, z: 0.05, yaw: -1.3, s: 1.05, sit: 1, color: "#6d6a70" },
			{ x: 0.15, y: 0.53, z: 0.06, yaw: -1.8, s: 1, sit: 1, color: "#d9cfc0" },
			{ x: 0.9, z: 0.8, yaw: -2.6, s: 1.05, color: "#b87a45" },
		]);
		return (clock) => clowder.update(clock);
	},
	function missing(kit, spot) {
		kit.shop.put(spot, casts(kit.rich).board, 0, 0, 0, 0, 1.15);
		const pack = herd(spot, kit.shop, "dog", [{ x: 1.35, z: 0.6, yaw: -1.9, s: 1.1, sit: 1, color: "#5c4030" }]);
		return (clock) => pack.update(clock);
	},
	function thirsty(kit, spot) {
		kit.shop.put(spot, casts(kit.rich).tap, 0, 0, 0, 0, 1.25);
		const pack = herd(spot, kit.shop, "cat", [{ x: 1.05, z: 0.55, yaw: Math.PI, s: 1.05, nod: -0.5, color: "#cf8f52" }, { x: -1.1, z: 0.7, yaw: -0.8, s: 1, sit: 1, color: "#6d6a70" }]);
		return (clock) => pack.update(clock);
	},
	function fetch(kit, spot) {
		const pack = herd(spot, kit.shop, "dog", [0, 1].map((i) => ({ x: 0, z: 0, s: 1.15, seed: i, happy: 0.6, color: ["#d8bd92", "#8a5633"][i] })));
		const toy = kit.shop.put(spot, toyBall, 0, 0.1, 0);
		const c = casts(kit.rich);
		kit.shop.scatter(spot, c.ficus, [{ x: -1.7, z: -1.4, s: 1.4 }]);
		return (clock) => {
			const t = (clock * 0.32) % 1;
			const side = Math.floor(clock * 0.32) % 2 ? -1 : 1;
			toy.position.set(side * (t * 3.4 - 1.7), 0.1 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.8 * (1 - t * 0.5), 0.6);
			toy.rotation.z = -clock * 5 * side;
			pack.members.forEach((m, i) => {
				const late = Math.max(0, t - 0.07 - i * 0.05);
				m.x = side * (late * 3.4 - 1.9 + i * 0.1);
				m.z = 0.1 + i * 0.5;
				m.run = late > 0.01 ? 0.8 : 0.1;
				m.yaw = side > 0 ? 0 : Math.PI;
			});
			pack.update(clock);
		};
	},
];

export const park = {
	heroes,

	*scatter(kit, group, { from, to, clear }) {
		const { shop, seeded, rich, phone } = kit;
		const c = casts(rich);
		yield;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const pathW = narrow ? 0.9 : 1.7;
		const edge = HALF + 0.42 + pathW;
		const middle = (from + to) / 2;
		const fence = clear + (narrow ? 4.6 : 6.4);
		for (const side of [-1, 1]) {
			put(narrow ? c.pathSlim : c.pathWide, [{ x: side * (edge - pathW / 2), z: middle, along: kit.road, from, to }]);
			put(c.lawn, [{ x: side * (edge + 6.5), z: middle, along: kit.road, from, to }]);
			put(c.railing, [{ x: side * fence, z: middle, along: kit.road, from, to }]);
		}
		/** `ahead` metres into this part of the park, `across` metres from the road. Its front looks at the road, turned by `turn`. */
		const set = (cast, side, ahead, across, { turn = 0, ...extra } = {}) => {
			const z = from - ahead;
			if (z > to + 0.2) put(cast, [{ x: side * across + mid(z), z, ry: -side * (Math.PI / 2 + turn), ...extra }]);
		};

		// The houses on the other side of the railings.
		for (const side of [-1, 1]) {
			let z = from - 1;
			for (let n = 0; z > to && n < (rich && !phone ? 4 : 2); n++) {
				const luck = seeded(z * 1.3 + side * 5);
				if (luck < 0.28 && n) z -= 3.5;
				const one = pick(n + (side > 0 ? 2 : 0), luck);
				put(one.cast, [{ x: side * (fence + 2.4) + mid(z - one.wide / 2), z: z - one.wide / 2, ry: -side * (Math.PI / 2), s: one.size, color: one.color }]);
				z -= one.wide + 0.1;
			}
		}
		set(farBlock, -1, 8, fence + 16, { s: 1.2 });
		set(farBlock, 1, 17, fence + 15, { s: 1.3 });

		// Trees stand where the wind and a gardener put them, not in a row.
		const wood = [[-1, 1.6, 2.4, 1.75], [-1, 7.4, 4.3, 1.5], [-1, 13.4, 1.7, 1.55], [-1, 19.4, 3.9, 1.8], [1, 3.9, 4.4, 1.7], [1, 9.6, 1.9, 1.6], [1, 14.8, 4.6, 1.45], [1, 20.4, 2.2, 1.7]];
		for (const [side, ahead, across, s] of wood) {
			const far = clear + across * (narrow ? 0.6 : 0.8);
			set(c.bare, side, ahead, far, { turn: ahead });
			set(c.ficus, side, ahead, far, { turn: ahead * 2.1, s, firm: true });
		}
		for (const [side, ahead, across, s] of [[-1, 10.6, 5.2, 1.5], [1, 6.6, 5.2, 1.6], [1, 17.8, 5, 1.4], [-1, 16.6, 5.1, 1.35]]) if (!narrow || across < 5.15) set(c.palm, side, ahead, clear + across * (narrow ? 0.72 : 1), { turn: ahead, s });
		for (let i = 0; i < (rich ? 26 : 8); i++) set(c.bush, i % 2 ? 1 : -1, (i + seeded(i) * 0.8) * (22 / (rich ? 26 : 8)), fence - 0.55 - seeded(i * 3) * 0.3, { turn: i, s: 2 + seeded(i * 7) * 1.1 });

		// Grass gets long where no mower comes: at the edges, around trees and benches.
		const [short, tall, leaves] = [[], [], []];
		const many = rich ? (phone ? 90 : 230) : 34;
		for (let i = 0; i < many; i++) {
			const side = i % 2 ? 1 : -1;
			const z = from - seeded(i * 3.7 + from) * (from - to);
			const luck = seeded(i * 9.1 + from);
			const across = i % 5 < 2 ? edge + 0.1 + luck * 0.35 : edge + 0.3 + luck * luck * (fence - edge - 0.8);
			(seeded(i * 5.3) > 0.8 ? tall : short).push({ x: side * across + mid(z), y: 0.05, z, ry: i * 1.9, s: 0.75 + seeded(i * 2.3) * 0.8 });
		}
		for (const [side, ahead, across] of wood) leaves.push({ x: side * (clear + across * (narrow ? 0.6 : 0.8) - 0.7) + mid(from - ahead), z: from - ahead, ry: ahead }, { x: side * (edge - 0.4) + mid(from - ahead), z: from - ahead - 0.8, ry: ahead * 2 });
		put(c.fallen, leaves.filter(({ z }) => z > to));

		set(c.bench, -1, 4.2, clear + 0.45);
		set(c.bench, 1, 12, clear + 0.5);
		set(c.bench, -1, 17.2, clear + 0.4, { turn: 0.06 });
		set(lamp, 1, 1.4, clear + 0.1);
		set(lamp, -1, 9.2, clear + 0.1);
		set(lamp, 1, 16.6, clear + 0.1);
		set(bin, -1, 5.6, clear + 0.4);
		set(bin, 1, 13.4, clear + 0.45);
		set(c.board, 1, 5.6, clear + 0.9, { turn: 0.25 });
		set(sign, -1, 0.4, clear + 0.15, { turn: -1.2 });
		set(sign, 1, 19, clear + 0.2, { turn: 1.2 });
		set(c.tap, 1, 7.6, clear + 0.6);
		if (!narrow) {
			set(kennel, -1, 10.9, clear + 2.1, { firm: true });
			set(kennel, -1, 12.3, clear + 2.2, { turn: 0.1 });
			set(c.feed, -1, 11.4, clear + 0.9);
			set(newsstand, 1, 18, clear + 1.5, { turn: 0.05 });
		}
		yield* shop.spread(group, still, kit.road);
		yield;
		// Grass may grow through everything, so nothing has to make room for it.
		shop.strew(group, [[c.tuft, short], [c.tall, tall]]);
		yield;

		const walkers = [
			{ side: -1, ahead: 8, across: clear + 0.9, run: 0.18, color: "#c99a62" },
			{ side: 1, ahead: 10.6, across: clear + 0.9, sit: 1, yaw: Math.PI, color: "#5c4030" },
			...(phone ? [] : [{ side: 1, ahead: 21, across: clear + 1.2, run: 0.18, color: "#ddcdb2" }]),
		].filter(({ ahead }) => from - ahead > to).map((one, i) => ({ ...one, z: from - one.ahead, home: one.side * one.across + mid(from - one.ahead), x: one.side * one.across + mid(from - one.ahead), y: 0.05, s: 1.05, seed: i * 3 }));
		if (!walkers.length) return () => {};
		const strays = herd(group, shop, "dog", walkers);
		return (clock) => {
			for (const m of walkers) {
				if (m.sit) continue;
				m.x = m.home + Math.sin(clock * 0.35 + m.seed) * 0.6;
				m.yaw = Math.cos(clock * 0.35 + m.seed) > 0 ? 0 : Math.PI;
			}
			strays.update(clock);
		};
	},
};
export { sign, van };
