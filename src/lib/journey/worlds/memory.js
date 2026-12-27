import { Group } from "three";
import { HALF } from "../road.js";
import { brick, mold } from "./mold.js";
import { board, casts, server, stack, table } from "./things/memory.js";

/* RedisGo: a data centre, because that is where memory lives. */

/** What a visitor of the project page passes: the work of a night shift. */
const heroes = [
	function repair(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, table, 0, 0, 0, 0, 1.12);
		kit.shop.put(spot, board, 0, 0.98, 0.02, -0.12, 1.12);
		kit.shop.put(spot, c.boxes, 1.75, 0, 0.1, -0.3);
	},
	function delivery(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.boxes, -0.9, 0, 0, 0.3, 1.15);
		kit.shop.put(spot, stack, 0.65, 0, 0.2, -0.25, 1.1);
	},
	function cables(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.cart, -0.35, 0, 0.1, 0.35, 1.15);
		kit.shop.put(spot, c.ladder, 1.25, 0, -0.2, -0.5);
	},
	function floor(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.openTile, 0, 0, 0.3, 0.1, 1.15);
		kit.shop.put(spot, c.stand, -1.25, 0, 0.35, 0.4);
	},
	function cold(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.cooler, 0, 0, -0.2, 0, 1.08);
		kit.shop.put(spot, c.extinguisher, 1.05, 0, -0.1);
	},
	function spares(kit, spot) {
		kit.shop.put(spot, table, 0, 0, 0, 0, 1.12);
		kit.shop.put(spot, stack, 1.7, 0, 0, 0.2);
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
		shop.put(above, mold([[brick(far * 2 + 2, 0.06, from - to + 0.3, 0), "#74787a", [0, 6.6, 0], [0, 0, 0], 1, 0, "plaster"]]), mid(middle), 0, middle);
		above.traverse((mesh) => (mesh.castShadow = false));
		return () => {};
	},
};
export { server };
