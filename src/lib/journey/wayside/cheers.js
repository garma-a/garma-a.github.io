import { brick, mold, post } from "../worlds/mold.js";
import { passage, talker } from "./manners.js";
import { officer, packet, worker } from "./folk.js";
import { bug, duck, penguin } from "./zoo.js";

/* Everybody the request met on the way has taken a shortcut, and waits at the finish line. */

const LONG = 9;
const stand = mold(() =>
	[-1, 1].flatMap((s) => [
		[brick(1.1, 0.3, LONG, 0.06), "#6d3fd0", [s * 2.25, -0.1, 0]],
		[brick(1.1, 0.95, LONG, 0.06), "#5a2fb0", [s * 3.35, 0.22, 0]],
		[brick(0.04, 0.04, LONG - 0.2, 0), "#ff5fc4", [s * 1.69, 0.03, 0], [0, 0, 0], 1, 2],
		[brick(0.04, 0.04, LONG - 0.2, 0), "#c06bff", [s * 2.79, 0.66, 0], [0, 0, 0], 1, 2],
	])
);
const flag = mold(() => [
	[post(0.018, 0.018, 0.8, 6), "#e6cbff", [0, 0.4, 0]],
	[brick(0.42, 0.26, 0.02, 0), "#ffffff", [0.22, 0.66, 0]],
]);
const scrap = mold(() => [[brick(0.09, 0.09, 0.012, 0), "#ffffff", [0, 0, 0]]]);
const COLOURS = ["#ff5fb4", "#a865ff", "#ffd257", "#f4eaff", "#8fa0ff"];

export function cheers(kit, group, says) {
	const { shop, seeded } = kit;
	shop.put(group, stand);
	// Who stands where: the short ones in front, the tall ones on the step behind them.
	const rows = [
		{ x: 2.2, y: 0.05, casts: [duck, bug, penguin], sizes: [1.35, 1.2, 1.15] },
		{ x: 3.3, y: 0.7, casts: [packet, worker, officer], sizes: [0.8, 0.8, 1.25], still: true },
	];
	const crowds = new Map();
	for (const side of [-1, 1]) {
		rows.forEach(({ x, y, casts, sizes, still }, row) => {
			for (let i = 0; i < 6; i++) {
				const k = (i + (side > 0 ? 1 : 0) + row) % 3;
				const cast = casts[k];
				if (!crowds.has(cast)) crowds.set(cast, []);
				// The animals look toward +x and the others toward +z. All of them look at the road, and a little back.
				const turn = side * (still ? -0.75 : 0) + (still ? 0 : side > 0 ? Math.PI + 0.75 : -0.75);
				crowds.get(cast).push({ x: side * (x + (seeded(i * 3 + side) - 0.5) * 0.2), y, z: LONG / 2 - 0.8 - i * 1.48, ry: turn, s: sizes[k], beat: seeded(i * 5 + side + row) * 6 });
			}
		});
	}
	const fans = [...crowds].map(([cast, spots]) => shop.plant(group, cast, spots));
	const flags = shop.plant(group, flag, Array.from({ length: 10 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 2.75, y: 0.7, z: LONG / 2 - 0.6 - Math.floor(i / 2) * 1.8, color: COLOURS[i % 5] })));
	const confetti = shop.plant(group, scrap, Array.from({ length: 90 }, (_, i) => ({ x: (seeded(i * 3.1) - 0.5) * 6.4, y: -9, z: (seeded(i * 5.7) - 0.5) * LONG, color: COLOURS[i % 5] })));
	const talk = talker(kit, { body: group, height: 2.6 }, says, 13);
	return (clock, dt, gap) => {
		const wild = 0.35 + passage(gap, 17, 8) * 0.65;
		fans.forEach((fan) => {
			fan.spots.forEach((one, i) => {
				const beat = Math.sin(clock * (5 + (i % 3)) + one.beat);
				fan.move(i, { ...one, y: one.y + Math.max(0, beat) * 0.34 * wild, rz: beat * 0.06 * wild });
			});
			fan.done();
		});
		flags.spots.forEach((one, i) => flags.move(i, { ...one, rz: Math.sin(clock * 6 + i * 1.7) * 0.4 * wild }));
		flags.done();
		const fall = passage(gap, 12, 7);
		confetti.spots.forEach((one, i) => {
			const t = (clock * (0.16 + seeded(i) * 0.1) + seeded(i * 2.3)) % 1;
			confetti.move(i, { x: one.x + Math.sin(clock * 1.7 + i) * 0.3, y: 5.4 * (1 - t), z: one.z, rx: clock * 3 + i, ry: clock * 2.2 + i, rz: i, s: fall * Math.min(1, t * 8, (1 - t) * 8) + 0.001 });
		});
		confetti.done();
		talk(gap);
	};
}
