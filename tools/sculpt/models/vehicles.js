/* What drives and parks in the streets of Cairo. The front looks toward +z, the wheels stand on y = 0. */
import { block, both, carve, clamp, egg, grow, half, hoop, join, limb, melt, mirror, move, noise, smooth, strand } from "../clay.js";

const { abs, hypot, max, min, sqrt } = Math;
const SIDE = [0, 0, Math.PI / 2];

/** The shape of a side view, `points` are [z, y], pulled out to both sides. `wide` says how far, and may change along the way. */
function side(points, wide, { round = 0.04, soft = 0.05 } = {}) {
	const reach = typeof wide === "number" ? () => wide : wide;
	const flat = (u, v) => {
		let d = Infinity;
		let sign = 1;
		for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
			const [a, b] = [points[i], points[j]];
			const [ex, ey, wx, wy] = [b[0] - a[0], b[1] - a[1], u - a[0], v - a[1]];
			const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
			d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
			const [p, q, r] = [v >= a[1], v < b[1], ex * wy > ey * wx];
			if ((p && q && r) || (!p && !q && !r)) sign = -sign;
		}
		return sign * sqrt(d);
	};
	const [zs, ys] = [points.map(([z]) => z), points.map(([, y]) => y)];
	const most = max(...zs.flatMap((z) => ys.map((y) => reach(z, y)))) + 0.02;
	return {
		box: [-most, min(...ys) - round, min(...zs) - round, most, max(...ys) + round, max(...zs) + round],
		d(x, y, z) {
			const [p, q] = [flat(z, y) - round, abs(x) - reach(z, y)];
			const h = max(soft - abs(p - q), 0) / soft;
			return (max(p, q) + h * h * soft * 0.25) * 0.92;
		},
	};
}
/** A hole in the side view, all the way through. */
const through = (points, round = 0.03) => side(points, 3, { round, soft: 0.001 });
const within = (x0, y0, z0, x1, y1, z1, r = 0.03) => block([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], r);
/** A thin line drawn on a surface: the gap of a door, a rubber seal, a stripe. */
const drawn = (shape, where, thick = 0.0075) => both(0.001, { box: shape.box, d: (x, y, z) => abs(shape.d(x, y, z)) - thick }, where);
/** Follows the outline of a hole. */
const seal = (hole, thick = 0.014) => ({ box: grow(hole, thick).box, d: (x, y, z) => abs(hole.d(x, y, z)) - thick });
const dust = (top = 0.5) => (x, y, z) => 0.8 + 0.2 * smooth(0.12, top, y) + (noise(x * 3, y * 5, z * 3) - 0.5) * 0.07;

function wheels(spots, r, wide = 0.085, caps = 5) {
	const tyre = ([x, z]) => {
		const core = hoop([x, r, z], r - wide * 0.62, wide * 0.62, SIDE);
		const flat = both(0.02, core, { box: core.box, d: (a) => abs(a - x) - wide * 0.55 });
		return flat;
	};
	const out = ([x]) => (x < 0 ? -1 : 1);
	const rim = (at) => {
		const s = out(at);
		const [x, z] = at;
		const plate = limb([x - 0.01, r, z], [x + 0.01, r, z], 0.02);
		const dish = { box: [x - wide, r * 0.2, z - r, x + wide, r * 1.8, z + r], d: (a, b, c) => {
			const far = hypot(b - r, c - z);
			const bowl = s * wide * (0.16 + 0.26 * smooth(0.25, 0.62, far / r) - 0.2 * smooth(0.1, 0.24, far / r) + 0.1);
			const turn = Math.atan2(b - r, c - z);
			const hole = caps ? hypot((((turn / (Math.PI * 2)) * caps + 9.5) % 1 - 0.5) * far * ((Math.PI * 2) / caps), far - r * 0.44) - r * 0.075 : 1;
			return max(abs(a - x - bowl) - 0.012, far - r * 0.68, -hole) * 0.85;
		} };
		return join(plate, dish, hoop([x + s * wide * 0.36, r, z], r * 0.66, 0.012, SIDE), egg([x + s * wide * 0.2, r, z], [0.026, r * 0.2, r * 0.2]));
	};
	return [
		{ shape: join(...spots.map(tyre)), cell: 0.016, fine: 1.9, slot: "tyre", finish: "rubber" },
		{ shape: join(...spots.map(rim)), cell: 0.013, fine: 1.3, slot: "rim", finish: "metal" },
	];
}
const arches = (body, spots, r, x0 = 0.42) => carve(0.012, body, ...spots.map((z) => ({ d: (x, y, w) => max(hypot(y - r * 0.8, w - z) - r * 1.27, x0 - abs(x)) })));
/** The bent metal around a wheel. */
const lips = (x, spots, r) => mirror(join(...spots.map((z) => both(0.004, hoop([x, r * 0.8, z], r * 1.29, 0.017, SIDE), half([0, 0.345, 0], [0, -1, 0])))));

export const vehicles = {
	/** The square family car that every second Cairo taxi once was. 3.9 long. */
	car: () => {
		const wide = (z, y) => 0.775 - 0.085 * smooth(1.05, 1.95, abs(z)) - 0.05 * smooth(0.6, 0.86, y) + 0.012 * smooth(0.05, 0, abs(y - 0.6)) - 0.03 * smooth(0.42, 0.26, y);
		const low = side([[-1.86, 0.36], [-1.84, 0.78], [-1.2, 0.82], [0.76, 0.81], [1.82, 0.72], [1.87, 0.6], [1.84, 0.34]], wide, { round: 0.05, soft: 0.07 });
		const top = side([[-1.3, 0.82], [-0.92, 1.33], [0.2, 1.34], [0.72, 0.82]], (z, y) => 0.725 - 0.17 * smooth(0.8, 1.42, y), { round: 0.045, soft: 0.07 });
		const holes = [
			through([[0.36, 0.93], [0.08, 1.27], [-0.24, 1.27], [-0.24, 0.93]]),
			through([[-0.36, 0.93], [-0.36, 1.27], [-0.8, 1.27], [-0.98, 0.93]]),
			{ ...within(-0.56, 0.92, 0.28, 0.56, 1.285, 1.2), d: (x, y, z) => max(abs(x) - 0.6 + (y - 0.92) * 0.24, 0.925 - y, y - 1.285, 0.24 - z) },
			{ ...within(-0.56, 0.92, -1.6, 0.56, 1.27, -0.9), d: (x, y, z) => max(abs(x) - 0.58 + (y - 0.92) * 0.24, 0.93 - y, y - 1.27, z + 0.92) },
		];
		const body = arches(melt(0.035, low, carve(0.006, top, ...holes)), [1.2, -1.2], 0.29);
		const door = (z, y0, y1) => within(-1, y0, z - 0.0075, 1, y1, z + 0.0075, 0.002);
		const spots = [[0.68, 1.2], [0.68, -1.2], [-0.68, 1.2], [-0.68, -1.2]];
		return [
			{ shape: join(body, lips(0.752, [1.2, -1.2], 0.29)), cell: 0.017, fine: 0.4, slot: "paint", finish: "enamel", shade: dust() },
			{ shape: grow(top, -0.017), cell: 0.026, slot: "glass", finish: "glass", bright: 1 },
			{ shape: join(...[0.62, -0.3, -0.98].map((z) => drawn(low, door(z, 0.38, 0.86))), drawn(low, within(-1, 0.373, -0.98, 1, 0.388, 0.62, 0.002)), drawn(low, both(0.001, within(-0.64, 0.6, 1.0, 0.64, 1, 1.9, 0.01), { d: (x, y, z) => min(abs(abs(x) - 0.6), abs(z - 0.98), abs(z - 1.79)) - 0.0075, box: [-1, 0, 0, 1, 1, 2] }))), cell: 0.0082, fine: 0.4, slot: "gap", finish: "rubber" },
			{ shape: join(block([0, 0.3, 0], [1.2, 0.14, 3.3], 0.03), block([0, 0.585, 1.9], [0.86, 0.135, 0.055], 0.012), mirror(strand([[0.42, 0.835, 0.86], [0.24, 0.9, 0.7], [0.1, 0.99, 0.63]], 0.008))), cell: 0.018, slot: "dark", finish: "rubber" },
			{ shape: join(
				...[1, -1].map((s) => melt(0.02, strand([[-0.77, 0.42, s * 1.6], [-0.75, 0.42, s * 1.9], [-0.45, 0.42, s * 1.985], [0.45, 0.42, s * 1.985], [0.75, 0.42, s * 1.9], [0.77, 0.42, s * 1.6]], 0.04), strand([[-0.75, 0.39, s * 1.88], [-0.45, 0.385, s * 1.965], [0.45, 0.385, s * 1.965], [0.75, 0.39, s * 1.88]], 0.036))),
				...[0.535, 0.57, 0.605, 0.64].map((y) => limb([-0.41, y, 1.93], [0.41, y, 1.93], 0.0065)),
				mirror(join(hoop([0.55, 0.59, 1.905], 0.098, 0.014, [Math.PI / 2, 0, 0]), ...[0.53, -0.4].map((z) => block([0.775, 0.72, z - 0.12], [0.03, 0.022, 0.13], 0.01)))),
			), cell: 0.0125, slot: "chrome", finish: "metal" },
			{ shape: mirror(join(limb([0.7, 0.88, 0.42], [0.82, 0.93, 0.46], 0.012), egg([0.84, 0.95, 0.46], [0.075, 0.052, 0.03]))), cell: 0.013, slot: "paint", finish: "enamel" },
			{ shape: join(block([0, 0.43, 2.035], [0.4, 0.1, 0.012], 0.004), block([0, 0.62, -1.9], [0.4, 0.1, 0.02], 0.004)), cell: 0.011, slot: "white", finish: "enamel" },
			...wheels(spots, 0.29),
		];
	},
	/** The white bus with blue stripes. Somebody always hangs out of the door and calls where it goes. */
	microbus: () => {
		const wide = (z, y) => 0.85 - 0.1 * smooth(0.95, 1.95, y) - 0.06 * smooth(1.7, 2.2, z) - 0.03 * smooth(1.9, 2.2, -z) - 0.035 * smooth(0.45, 0.28, y);
		const all = side([[-2.1, 0.38], [-2.1, 1.1], [-2.0, 1.83], [-1.6, 1.87], [1.3, 1.86], [1.52, 1.78], [2.02, 1.02], [2.1, 0.86], [2.08, 0.36]], wide, { round: 0.07, soft: 0.11 });
		const panes = [
			through([[1.64, 1.1], [1.4, 1.62], [0.98, 1.62], [0.98, 1.1]]),
			through([[0.84, 1.1], [0.84, 1.62], [-0.36, 1.62], [-0.36, 1.1]]),
			through([[-0.5, 1.1], [-0.5, 1.62], [-1.8, 1.62], [-1.8, 1.1]]),
			{ d: (x, y, z) => max(abs(x) - 0.7 + (y - 1.1) * 0.1, 1.1 - y, y - 1.7, 1.45 - z) },
			{ d: (x, y, z) => max(abs(x) - 0.62, 1.16 - y, y - 1.64, z + 1.85) },
		];
		const body = arches(carve(0.008, all, ...panes), [1.36, -1.3], 0.3);
		const line = (z, y0, y1) => within(-1, y0, z - 0.0085, 1, y1, z + 0.0085, 0.002);
		const spots = [[0.73, 1.36], [0.73, -1.3], [-0.73, 1.36], [-0.73, -1.3]];
		return [
			{ shape: join(body, lips(0.808, [1.36, -1.3], 0.3)), cell: 0.021, fine: 0.33, slot: "paint", finish: "enamel", shade: dust(0.7) },
			{ shape: grow(all, -0.028), cell: 0.034, slot: "glass", finish: "glass", bright: 1 },
			{ shape: join(drawn(all, within(-1, 0.86, -2.1, 1, 0.965, 1.9, 0.003), 0.008), drawn(all, within(-1, 0.8, -2.1, 1, 0.826, 1.9, 0.003), 0.008)), cell: 0.0105, fine: 0.6, slot: "stripe", finish: "enamel" },
			{ shape: join(...[0.91, -0.43].map((z) => drawn(all, line(z, 0.42, 1.7))), drawn(all, within(-1, 1.03, -1.95, 1, 1.047, -0.43, 0.002), 0.009)), cell: 0.0105, fine: 0.4, slot: "gap", finish: "rubber" },
			{ shape: join(block([0, 0.32, 0], [1.3, 0.16, 3.7], 0.03), block([0, 0.68, 2.165], [0.92, 0.13, 0.03], 0.01), strand([[-0.05, 1.08, 2.03], [0.3, 1.2, 1.99], [0.42, 1.44, 1.84]], 0.008), strand([[-0.62, 1.08, 2.0], [-0.3, 1.2, 1.99], [-0.18, 1.44, 1.84]], 0.008)), cell: 0.0105, slot: "dark", finish: "rubber" },
			{ shape: join(
				...[1, -1].map((s) => melt(0.02, strand([[-0.85, 0.42, s * 1.85], [-0.8, 0.42, s * 2.13], [-0.4, 0.42, s * 2.2], [0.4, 0.42, s * 2.2], [0.8, 0.42, s * 2.13], [0.85, 0.42, s * 1.85]], 0.05))),
				...[0.645, 0.685, 0.72].map((y) => limb([-0.43, y, 2.185], [0.43, y, 2.185], 0.007)),
				mirror(join(hoop([0.61, 0.68, 2.155], 0.1, 0.014, [Math.PI / 2, 0, 0]), block([0.862, 0.93, 0.8], [0.03, 0.024, 0.14], 0.01), strand([[0.8, 1.2, 1.66], [0.93, 1.24, 1.74], [0.95, 1.36, 1.74]], 0.01))),
			), cell: 0.0135, slot: "chrome", finish: "metal" },
			// The rack on the roof, where bags, chickens and one bed frame travel.
			{ shape: join(
				mirror(strand([[0.6, 1.94, 1.0], [0.62, 2.03, 0.95], [0.62, 2.03, -1.7], [0.6, 1.94, -1.75]], 0.013)),
				...[0.9, 0.25, -0.4, -1.05, -1.68].map((z) => limb([-0.62, 2.03, z], [0.62, 2.03, z], 0.011)),
			), cell: 0.0135, slot: "rack", finish: "metal" },
			{ shape: mirror(egg([0.95, 1.3, 1.745], [0.055, 0.095, 0.028])), cell: 0.013, slot: "dark", finish: "plastic" },
			{ shape: join(block([-0.24, 2.17, -0.85], [0.6, 0.25, 0.82], 0.06, [0, 0.06, 0]), block([0.34, 2.13, -1.1], [0.42, 0.17, 0.6], 0.05, [0, -0.08, 0])), cell: 0.022, slot: "bag", finish: "leather" },
			{ shape: join(melt(0.06, egg([0.32, 2.18, -0.35], [0.24, 0.17, 0.27]), limb([0.3, 2.3, -0.3], [0.26, 2.38, -0.24], 0.05, 0.03)), ...[-1.05, -0.65].map((z) => strand([[-0.56, 2.05, z], [-0.55, 2.29, z + 0.02], [-0.24, 2.315, z], [0.08, 2.29, z], [0.09, 2.05, z]], 0.01))), cell: 0.0175, slot: "sack", finish: "cloth" },
			{ shape: join(block([0, 0.52, 2.2], [0.42, 0.11, 0.02], 0.004), block([0, 0.7, -2.175], [0.42, 0.11, 0.02], 0.004)), cell: 0.011, slot: "white", finish: "enamel" },
			...wheels(spots, 0.3, 0.09, 6),
		];
	},
	/** Three wheels, one bench, and a driver who knows every street. */
	tuktuk: () => {
		const tub = side([[-1.08, 0.4], [-1.1, 0.8], [-0.62, 0.84], [-0.3, 0.72], [-0.24, 0.37], [0.36, 0.33], [0.36, 0.3], [-0.3, 0.3]], (z, y) => 0.6 - 0.05 * smooth(0.85, 1.12, -z) - 0.03 * smooth(0.45, 0.3, y) - 0.05 * smooth(0, 0.36, z), { round: 0.04, soft: 0.06 });
		const nose = side([[0.3, 0.34], [0.46, 0.95], [0.6, 0.98], [0.86, 0.82], [0.98, 0.56], [0.8, 0.42]], (z, y) => 0.545 - 0.36 * smooth(0.5, 1.05, z) ** 1.2 + 0.02 * smooth(0.5, 0.9, y), { round: 0.05, soft: 0.1 });
		const fender = both(0.01, { box: [-0.13, 0.2, 0.5, 0.13, 0.6, 1.24], d: (x, y, z) => max(abs(hypot(y - 0.21, (z - 0.88) * 0.96) - 0.285) - 0.02, abs(x) - 0.115) }, half([0, 0.24, 0], [0, -1, 0.1]));
		const spots = [[0, 0.88], [0.5, -0.66], [-0.5, -0.66]];
		const roof = side([[0.62, 1.5], [-0.1, 1.57], [-0.86, 1.52], [-1.06, 1.36], [-1.1, 0.84], [-0.96, 0.86], [-0.94, 1.3], [-0.8, 1.44], [-0.1, 1.51], [0.6, 1.46]], (z, y) => 0.61 - 0.05 * smooth(1.35, 1.6, y), { round: 0.018, soft: 0.04 });
		const cheek = mirror(side([[-1.05, 0.86], [-1.04, 1.36], [-0.82, 1.5], [-0.66, 1.5], [-0.78, 0.86]], 0.6, { round: 0.015, soft: 0.02 }));
		return [
			{ shape: join(carve(0.012, tub, { d: (x, y, z) => max(hypot(y - 0.2, z + 0.66) - 0.31, 0.4 - abs(x)) }), nose, fender), cell: 0.02, fine: 0.6, slot: "paint", finish: "enamel", shade: dust(0.6) },
			{ shape: join(roof, both(0.004, cheek, { box: cheek.box, d: (x) => 0.565 - abs(x) })), cell: 0.0185, slot: "cloth", finish: "cloth", shade: (x, y, z) => 0.92 + noise(x * 5, y * 5, z * 5) * 0.14 },
			{ shape: join(block([0, 0.58, -0.5], [0.98, 0.1, 0.42], 0.045), block([0, 0.86, -0.86], [0.98, 0.44, 0.1], 0.045, [-0.14, 0, 0]), block([0, 0.6, 0.02], [0.46, 0.09, 0.28], 0.04), limb([0, 0.36, 0.02], [0, 0.56, 0.02], 0.05)), cell: 0.018, slot: "seat", finish: "leather" },
			{ shape: { box: [-0.52, 0.98, 0.5, 0.52, 1.48, 0.72], d: (x, y, z) => max(abs(z - 0.665 + (y - 0.98) * 0.1) - 0.008, abs(x) - 0.5 + (y - 0.98) * 0.05, 0.99 - y, y - 1.47) }, cell: 0.016, slot: "glass", finish: "glass", bright: 1 },
			{ shape: join(
				mirror(join(strand([[0.52, 0.94, 0.66], [0.51, 1.2, 0.645], [0.49, 1.48, 0.6]], 0.02), limb([0.57, 0.84, -0.62], [0.565, 1.5, -0.6], 0.017), strand([[0.54, 0.98, 0.6], [0.68, 1.04, 0.64], [0.69, 1.14, 0.64]], 0.009), egg([0.69, 1.18, 0.64], [0.055, 0.065, 0.022]))),
				limb([-0.5, 0.985, 0.665], [0.5, 0.985, 0.665], 0.016), limb([-0.48, 1.475, 0.615], [0.48, 1.475, 0.615], 0.016),
				strand([[-0.26, 0.97, 0.36], [-0.12, 1.02, 0.42], [0.12, 1.02, 0.42], [0.26, 0.97, 0.36]], 0.015), limb([0, 0.6, 0.52], [0, 1.02, 0.42], 0.024),
				strand([[0.02, 1.02, 0.67], [0.14, 1.14, 0.665], [0.2, 1.34, 0.645]], 0.007), mirror(limb([0.24, 0.965, 0.37], [0.31, 0.945, 0.32], 0.021)),
				block([0, 0.3, -0.35], [0.8, 0.07, 1.2], 0.02), block([0, 0.33, -1.13], [0.9, 0.09, 0.05], 0.02),
			), cell: 0.0125, slot: "dark", finish: "rubber" },
			{ shape: join(hoop([0, 0.7, 1.0], 0.088, 0.014, [Math.PI / 2 - 0.3, 0, 0]), strand([[-0.24, 0.3, 1.03], [-0.13, 0.42, 1.18], [0.13, 0.42, 1.18], [0.24, 0.3, 1.03]], 0.014), limb([0.06, 0.21, 0.88], [0.06, 0.62, 0.8], 0.02), mirror(block([0.31, 0.62, 0.94], [0.07, 0.035, 0.03], 0.01, [0, 0.75, 0]))), cell: 0.0115, slot: "chrome", finish: "metal" },
			{ shape: block([0, 0.52, -1.155], [0.34, 0.12, 0.016], 0.004), cell: 0.01, slot: "white", finish: "enamel" },
			...wheels(spots, 0.21, 0.075, 0),
		];
	},
	/** The scooter in front of the office. */
	scooter: () => {
		const cowl = mirror(melt(0.04, egg([0.13, 0.46, -0.5], [0.125, 0.19, 0.33], [0.1, 0, 0]), egg([0.12, 0.49, -0.7], [0.1, 0.14, 0.2])));
		const tail = side([[-0.8, 0.4], [-0.76, 0.6], [-0.5, 0.7], [-0.16, 0.69], [-0.1, 0.36], [-0.22, 0.3]], (z) => 0.13 + 0.03 * smooth(-0.2, -0.5, z) - 0.05 * smooth(-0.6, -0.86, z), { round: 0.05, soft: 0.08 });
		const floor = block([0, 0.265, 0.12], [0.36, 0.055, 0.56], 0.026);
		// The shield bends around the knees: wide in the middle, pulled back at both sides.
		const shield = { box: [-0.28, 0.24, 0.26, 0.28, 0.92, 0.62], d: (x, y, z) => {
			const half = 0.25 - 0.09 * smooth(0.72, 0.92, y) - 0.05 * smooth(0.42, 0.26, y);
			const bend = 0.505 - (y - 0.28) * 0.24 - x * x * 1.5;
			return max(abs(z - bend) - 0.016, abs(x) - half, 0.27 - y, y - 0.9) * 0.8;
		} };
		const front = both(0.008, melt(0.03, egg([0, 0.3, 0.63], [0.095, 0.2, 0.27], [0.12, 0, 0]), limb([0, 0.42, 0.56], [0, 0.88, 0.42], 0.062, 0.05)), half([0, 0.25, 0.6], [0, -1, 0.18]));
		const head = melt(0.03, egg([0, 0.97, 0.4], [0.085, 0.07, 0.11]), strand([[-0.24, 0.985, 0.33], [0, 0.985, 0.37], [0.24, 0.985, 0.33]], [0.02, 0.034, 0.02]));
		const horn = both(0.006, melt(0.02, egg([0, 0.7, 0.475], [0.05, 0.16, 0.04], [-0.24, 0, 0])), half([0, 0, 0.3], [0, 0, -1]));
		return [
			{ shape: join(melt(0.04, tail, cowl, floor), melt(0.02, carve(0.01, front, { d: (x, y, z) => max(hypot(y - 0.2, z - 0.62) - 0.215, abs(x) - 0.075) }), shield), head, horn), cell: 0.0135, fine: 0.6, slot: "paint", finish: "enamel", shade: dust(0.45) },
			{ shape: join(melt(0.03, block([0, 0.765, -0.3], [0.25, 0.08, 0.36], 0.04), block([0, 0.785, -0.62], [0.23, 0.08, 0.3], 0.04)), limb([-0.12, 0.7, -0.45], [0.12, 0.7, -0.45], 0.02)), cell: 0.0125, slot: "seat", finish: "leather" },
			{ shape: join(mirror(limb([0.23, 0.984, 0.332], [0.345, 0.978, 0.3], 0.021)), ...[-0.1, -0.05, 0, 0.05, 0.1].map((x) => limb([x, 0.293, -0.08], [x, 0.293, 0.34], 0.006)), block([0, 0.24, -0.25], [0.18, 0.1, 0.5], 0.03), strand([[0.12, 0.2, 0.0], [0.17, 0.03, -0.06]], 0.011)), cell: 0.0095, slot: "dark", finish: "rubber" },
			{ shape: join(
				hoop([0, 0.965, 0.505], 0.06, 0.009, [Math.PI / 2 - 0.05, 0, 0]),
				mirror(join(strand([[0.19, 0.99, 0.34], [0.23, 1.1, 0.34], [0.27, 1.17, 0.33]], 0.0065), move(egg([0, 0, 0], [0.055, 0.04, 0.012]), [0.29, 1.19, 0.325], [0, 0, 0.2]), strand([[0.255, 0.3, 0.47], [0.255, 0.55, 0.36], [0.25, 0.7, 0.32], [0.17, 0.88, 0.345]], 0.007))),
				strand([[-0.16, 0.63, -0.78], [-0.17, 0.79, -0.96], [0, 0.8, -0.98], [0.17, 0.79, -0.96], [0.16, 0.63, -0.78]], 0.0085), limb([-0.17, 0.79, -0.84], [0.17, 0.79, -0.84], 0.007),
				limb([0.2, 0.17, -0.34], [0.21, 0.2, -0.86], 0.032, 0.042), strand([[-0.1, 0.36, 0.86], [0, 0.4, 0.88], [0.1, 0.36, 0.86]], 0.009),
			), cell: 0.0085, slot: "chrome", finish: "metal" },
			{ shape: block([0, 0.44, -0.86], [0.18, 0.13, 0.01], 0.004, [0.2, 0, 0]), cell: 0.0085, slot: "white", finish: "enamel" },
			...wheels([[0, 0.62], [0, -0.55]], 0.2, 0.065, 0),
		];
	},
};

export const TRIANGLES = { car: 5200, microbus: 6200, tuktuk: 4600, scooter: 3800 };
