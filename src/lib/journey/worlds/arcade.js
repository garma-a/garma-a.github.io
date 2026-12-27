import { HALF } from "../road.js";
import { pick } from "./city/photographed.js";
import { casts } from "./things/arcade.js";

/* Sahsah: game night on a square, with an ahwa and a stage. */

/** What a visitor of the project page passes: the corners of a small fair. */
const heroes = [
	function shooting(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.gallery, 0, 0, 0, 0, 1.05);
		kit.shop.put(spot, c.crate, 1.9, 0, 0.5, 0.5);
	},
	function tickets(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.ticket, -0.3, 0, 0, 0.1, 1.08);
		kit.shop.put(spot, c.sign, 1.25, 0, 0.5, -0.2);
	},
	function evening(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.table, 0, 0, 0, 0.4, 1.1);
		kit.shop.put(spot, c.chair, 0.8, 0, 0.35, -1.1, 1.08);
		kit.shop.put(spot, c.chair, -0.8, 0, 0.15, 1.3, 1.08);
		kit.shop.put(spot, c.lamp, 1.5, 0, -0.6);
	},
	function wheel(kit, spot) {
		kit.shop.put(spot, casts(kit.rich).wheel, 0, 0, 0, 0, 1.05);
	},
	function prizes(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.prize, 0, 0, 0, 0, 1.05);
		kit.shop.put(spot, c.crate, -1.5, 0, 0.5, -0.3);
	},
	function tea(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.tea, 0, 0, 0, 0, 1.05);
		kit.shop.put(spot, c.chair, 1.5, 0, 0.6, -0.8, 1.05);
	},
];

export const arcade = {
	heroes,

	*scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded, rich } = kit;
		const c = casts(rich);
		yield;
		const span = from - to;
		const zMid = (from + to) / 2;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const path = narrow ? c.tilesPhone : c.tilesDesk;
		const pathW = narrow ? 6.2 : 9.0;
		const pathX = HALF + 0.42 + pathW / 2;
		for (const side of [-1, 1]) {
			put(path, [{ x: side * pathX, z: zMid, along: kit.road, from, to }]);
		}

		const tables = [];
		const chairs = [];
		const crates = [];
		const lamps = [];
		const once = (list, z, side, extra = {}) => {
			if (z > to && z < from) list.push({ x: side * (clear + (extra.dx ?? 1.3)) + mid(z), z, ry: extra.ry ?? -side * 0.3, s: extra.s ?? 1, y: extra.y, color: extra.color, firm: extra.firm ?? true });
		};

		for (let z = from - 1.4, n = 0; z > to + 0.6; z -= 3.4 + seeded(z * 1.6) * 1.2, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 2.2 + side * 5);
				if (chance < 0.22) continue;
				const x = side * (clear + 2.15 + chance * (dense ? 1.6 : 1.05));
				if (side < 0 && chance > 0.5) {
					tables.push({ x: x + mid(z), z, ry: chance * 2.4, s: 0.96 + chance * 0.06 });
					chairs.push({ x: x + 0.58 + mid(z), z: z + 0.36, ry: 0.5 + chance, s: 1 });
					if (chance > 0.68) chairs.push({ x: x - 0.55 + mid(z), z: z - 0.4, ry: -0.9 + chance * 0.4, s: 0.97 });
				} else if (chance > 0.34) {
					crates.push({ x: x + mid(z), z: z - 0.15, ry: chance * 2.2, s: 0.92 + chance * 0.1 });
					if (chance > 0.64) crates.push({ x: x + mid(z) + 0.08, z: z - 0.1, y: 0.52, ry: chance * 2.2 + 0.3, s: 0.86 });
				}
				if (n % 2 === (side > 0 ? 0 : 1)) lamps.push({ x: side * (clear + 0.28) + mid(z), z: z - 0.45 });
			}
		}

		const stages = [];
		const wheels = [];
		const prizes = [];
		const galleries = [];
		const teas = [];
		const strings = [];
		const booths = [];
		const tickets = [];
		const generators = [];
		const ferris = [];
		const signs = [];
		const walls = [];
		const houses = [];
		// The first stretch beside the road is what the visitor sees, so the fair stands there.
		once(tickets, from - 2.8, 1, { dx: 1.05, ry: -0.16, s: 1.05 });
		once(booths, from - 3.4, -1, { dx: 1.08, ry: 0.16, s: 1.05 });
		once(wheels, from - 5.8, -1, { dx: 1.18, ry: 0.18 });
		once(galleries, from - 5.2, 1, { dx: 2.15, ry: -0.1, s: 1.04 });
		once(prizes, from - 5.4, -1, { dx: 2.35, ry: 0.08 });
		once(teas, from - 6.2, -1, { dx: 2.25, ry: 0.16 });
		once(generators, from - 2.4, -1, { dx: 2.45, ry: 0.22 });
		once(signs, from - 2.1, 1, { dx: 0.58, ry: -0.1 });
		once(stages, from - 10.6, 1, { dx: 2.55, ry: 0.18, s: 0.92 });
		once(strings, from - 3.8, -1, { dx: 1.85, ry: 0.04 });
		once(strings, from - 8.2, 1, { dx: 1.9, ry: -0.05 });
		once(strings, from - 12.2, -1, { dx: 1.85, ry: 0.03 });
		once(ferris, from - 13.4, -1, { dx: 4.9, ry: 0.06, s: 1 });
		once(booths, from - 12.4, -1, { dx: 1.18, ry: 0.12, s: 0.96 });
		once(galleries, from - 14.6, 1, { dx: 1.22, ry: -0.1, s: 0.94 });
		chairs.push({ x: -1 * (clear + 1.85) + mid(from - 6.0), z: from - 5.85, ry: 0.55, s: 1, firm: true });
		chairs.push({ x: -1 * (clear + 1.55) + mid(from - 6.7), z: from - 6.75, ry: -0.7, s: 0.97, firm: true });
		crates.push({ x: 1 * (clear + 2.15) + mid(from - 3.4), z: from - 3.55, ry: 0.4, s: 0.95, firm: true });
		crates.push({ x: -1 * (clear + 2.2) + mid(from - 4.1), z: from - 4.2, ry: -0.3, s: 0.92, firm: true });
		if (dense) {
			once(teas, from - span * 0.55, -1, { dx: 1.3, ry: 0.2 });
			once(booths, from - span * 0.7, 1, { dx: 1.15, ry: -0.16, s: 0.94 });
		}

		let nHouse = 0;
		for (const side of [-1, 1]) {
			let z = from - 0.4;
			while (z > to + 3) {
				const luck = seeded(z * 2.1 + side * 11);
				const { cast, wide, size, color } = pick(nHouse + (side > 0 ? 1 : 0), luck);
				const midZ = z - wide / 2;
				if (midZ < from && midZ > to) {
					houses.push({ cast, spot: { x: side * (clear + 8.4) + mid(midZ), z: midZ, ry: side > 0 ? -Math.PI / 2 : Math.PI / 2, s: size, color } });
				}
				z -= wide + (luck > 0.72 ? 0.8 : 0.08);
				if (++nHouse > 8) break;
			}
		}
		const byCast = new Map();
		for (const { cast, spot } of houses) {
			if (!byCast.has(cast)) byCast.set(cast, []);
			byCast.get(cast).push(spot);
		}
		for (const [cast, spots] of byCast) put(cast, spots);

		put(c.stage, stages);
		put(c.wheel, wheels);
		put(c.prize, prizes);
		put(c.gallery, galleries);
		put(c.tea, teas);
		put(c.string, strings);
		put(c.booth, booths);
		put(c.ticket, tickets);
		put(c.generator, generators);
		put(c.ferris, ferris);
		put(c.sign, signs);
		put(c.wall, walls);
		put(c.table, tables);
		put(rich ? c.scannedChair : c.chair, chairs);
		put(rich ? c.scannedCrate : c.crate, crates);
		put(c.lamp, lamps);
		if (rich) put(c.scannedTea, teas.map((s) => ({ ...s, x: s.x + (s.x > 0 ? 1.15 : -1.15), ry: (s.ry ?? 0) + 0.35 })));
		yield* shop.spread(group, still, kit.road);
		yield;
		return () => {};
	},
};

