import { HALF } from "../road.js";
import { bicycle, ambulance, car } from "./city/vehicles.js";
import { bin } from "./city/street.js";
import { carton } from "./city/photographed.js";
import { farBlock } from "./city/houses.js";
import { mold } from "./mold.js";
import { trees } from "./things/trees.js";
import { analyser, casts, centrifuge, fridge, labBench, microscope, station, tubes } from "./things/clinic.js";

/* Quality control: the street of a teaching hospital on an overcast morning. */

const grown = {};
const move = (parts, dx, dy, dz) => parts.map(([shape, color, [x, y, z] = [0, 0, 0], ...rest]) => [shape, color, [x + dx, y + dy, z + dz], ...rest]);

/** The stations next to the road of the project page: what a technician walks past every morning. */
const samples = mold(() => [...labBench(2.6), ...move(analyser(), -0.7, 0.92, 0), ...move(centrifuge(), 0.25, 0.92, 0), ...tubes(0.85, 0.92, 0.1, 9, 6), ...tubes(0.85, 0.92, -0.12, 9, 9)]);
const cold = mold(() => [-0.86, 0, 0.86].flatMap((x) => move(fridge(), x, 0.04, 0)));
const heroes = [
	function counting(kit, spot) {
		kit.shop.put(spot, samples, 0, 0, 0, 0, 1.12);
		kit.shop.put(spot, casts(kit.rich).planter, 1.9, 0, 0.1);
	},
	function delivered(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.delivery, -0.5, 0, 0, 0.3, 1.1);
		kit.shop.put(spot, c.trolley, 0.95, 0, 0.35, -0.4, 1.05);
	},
	function stored(kit, spot) {
		kit.shop.put(spot, cold, 0, 0, 0, 0, 1.08);
	},
	function looking(kit, spot) {
		kit.shop.put(spot, station, 0, 0, 0, 0, 1.12);
		kit.shop.put(spot, microscope, 0.92, 1.03, 0.02, 0.9, 0.19);
	},
	function bedside(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.bed, 0, 0, 0, 0.25);
		kit.shop.put(spot, c.drip, -1.35, 0, -0.75, 0.3);
	},
	function waiting(kit, spot) {
		const c = casts(kit.rich);
		kit.shop.put(spot, c.gas, -0.5, 0, -0.3);
		kit.shop.put(spot, c.wheelchair, 1.2, 0, 0.5, -0.5);
	},
];

export const clinic = {
	heroes,

	*scatter(kit, group, { from, to, clear }) {
		const { shop, seeded, rich, phone } = kit;
		const c = casts(rich);
		const wood = (grown[rich && !phone] ??= trees(rich && !phone));
		yield;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const pathW = narrow ? 0.9 : 1.7;
		const edge = HALF + 0.42 + pathW;
		const middle = (from + to) / 2;
		const front = clear + (narrow ? 2.4 : 3.6);
		for (const side of [-1, 1]) {
			put(side < 0 ? c.pathLeft : c.pathRight, [{ x: side * (edge - pathW / 2), z: middle, along: kit.road, from, to }]);
			put(c.court, [{ x: side * (edge + 2.5), z: middle, along: kit.road, from, to }]);
		}
		/** `ahead` metres into this part of the street, `across` metres from the road. Its front looks at the road, turned by `turn`. */
		const set = (cast, side, ahead, across, { turn = 0, ...extra } = {}) => {
			const z = from - ahead;
			if (z > to + 0.3) put(cast, [{ x: side * across + mid(z), z, ry: -side * (Math.PI / 2 + turn), ...extra }]);
		};
		const along = -Math.PI / 2;

		// Two houses on every side, and the taller blocks of the quarter behind them.
		set(c.lab, -1, 5.4, front, { firm: true });
		set(c.ward, -1, 16.6, front + 0.5, { firm: true });
		set(c.ward, 1, 5.4, front, { firm: true });
		set(c.lab, 1, 16.6, front + 1.6, { firm: true });
		for (const [side, ahead, s] of [[-1, 11, 1.15], [1, 11.4, 1.3], [1, 22, 1]]) set(farBlock, side, ahead, front + 12, { s });

		// In front of the ward: where the ambulance stops.
		if (!narrow) {
			set(c.bay, 1, 11.4, edge + 1.35, { turn: along });
			set(ambulance, 1, 11.4, edge + 1.35, { turn: along, firm: true });
			set(car, -1, 12.1, edge + 1.2, { turn: along + 0.04, firm: true, color: "#8d9499" });
		}
		set(c.bollards, 1, 8, clear + 0.35);
		set(c.wheelchair, 1, 7.5, front - 0.9, { turn: 0.35 });
		set(c.gas, 1, 21, front + 0.7);
		set(c.delivery, -1, 9.1, clear + 0.9, { turn: 0.3 });
		set(c.trolley, -1, 7.9, clear + 1.3, { turn: -0.5 });
		if (rich) set(carton, -1, 9.9, clear + 1.4, { turn: 0.8 });
		set(c.bikes, -1, 14.4, clear + 0.75, { turn: along });
		set(bicycle, -1, 14.4, clear + 0.75, { firm: true });
		set(c.way, -1, 1.2, clear + 0.1, { turn: along + 0.35 });
		set(c.way, 1, 13.9, clear + 0.1, { turn: -along - 0.35 });
		set(c.seat, 1, 3.1, clear + 0.55);
		set(c.seat, -1, 17.7, clear + 0.6);
		set(bin, 1, 1.7, clear + 0.45);
		set(bin, -1, 19.3, clear + 0.5);
		set(c.planter, 1, 4.6, clear + 0.6, { s: 1.3 });
		set(c.planter, -1, 16.2, clear + 0.7, { s: 1.2 });
		for (const [side, ahead] of [[-1, 3.2], [1, 6.2], [1, 18.4], [-1, 21]]) {
			const across = clear + (narrow ? 1 : 1.75);
			set(c.hedge, side, ahead, across);
			for (const [i, step] of [-0.96, -0.32, 0.32, 0.96].entries()) set(wood.bush, side, ahead + step, across, { y: 0.4, turn: i * 1.7 + ahead, s: 1.75 + seeded(i + ahead) * 0.25 });
		}
		for (const [side, ahead] of [[-1, 0.4], [-1, 11.2], [1, 9.4], [1, 20.6]]) set(c.light, side, ahead, edge - 0.25);
		for (const [side, ahead] of [[-1, 10.7], [1, 0.3], [1, 15.7], [-1, 21.9]]) {
			const across = clear + (narrow ? 1 : 1.6);
			set(c.pit, side, ahead, across);
			set(wood.ficus, side, ahead, across, { turn: seeded(ahead * 3 + side) * 6, s: 1.3 + seeded(ahead + side) * 0.35, firm: true });
		}
		yield* shop.spread(group, still, kit.road);
		return () => {};
	},
};
export { microscope };
