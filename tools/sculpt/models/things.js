/* Soft things that people sit on, carry and lie down on. Hard ones are put together by worlds/mold.js. */
import { ball, block, both, carve, creases, dent, egg, half, hoop, join, limb, melt, mirror, move, noise, smooth, strand, until } from "../clay.js";

const weave = (x, y, z) => 0.93 + noise(x * 12, y * 12, z * 12) * 0.14;
const soft = (slot, shape, more = {}) => ({ shape, cell: 0.017, slot, finish: "cloth", shade: weave, ...more });
/** A cushion: a box that somebody filled a little too much. */
const cushion = ([x, y, z], [w, h, d], puff = 0.04, turn = [0, 0, 0]) => {
	const flat = { box: [-w, -h, -d, w, h, d], d: (a, b, c) => {
		const [u, v, q] = [a / (w / 2), b / (h / 2), c / (d / 2)];
		const full = Math.max(0, 1 - u ** 4) * Math.max(0, 1 - q ** 4) * (h < d ? 1 : 0) + Math.max(0, 1 - u ** 4) * Math.max(0, 1 - v ** 4) * (h < d ? 0 : 1);
		return core.d(a, h < d ? b / (1 + (full * puff) / (h / 2)) : b, h < d ? c : c / (1 + (full * puff) / (d / 2))) * 0.8;
	} };
	const core = block([0, 0, 0], [w, h, d], Math.min(w, h, d) * 0.42);
	return move(dent(flat, 0.01, (a, b, c) => (noise(a * 9 + x * 5, b * 12, c * 9) - 0.5) * 0.014 + creases([w / 2, 0, 0], [-1, 0.2, 0.3], 0.08, 0.008, 3, x * 7)(a, b, c) + creases([-w / 2, 0, 0], [1, 0.1, 0.4], 0.08, 0.008, 3, x * 3)(a, b, c)), [x, y, z], turn);
};

export const things = {
	/** For two, 1.95 wide. The seat is 0.42 high. */
	sofa: () => {
		const arm = mirror(melt(0.03, limb([0.955, 0.6, -0.4], [0.955, 0.6, 0.37], 0.112), block([0.95, 0.36, -0.01], [0.17, 0.42, 0.78], 0.04)));
		return [
			soft("dark", join(block([0, 0.2, -0.02], [1.84, 0.2, 0.78], 0.035), dent(arm, 0.01, (x, y, z) => (Math.sin(z * 26 + y * 9) * 0.5 + 0.5) ** 3 * 0.007 * smooth(0.4, 0.55, y)), melt(0.03, block([0, 0.5, -0.42], [1.8, 0.62, 0.16], 0.05), limb([-0.84, 0.82, -0.425], [0.84, 0.82, -0.425], 0.085)))),
			soft("fabric", join(cushion([-0.425, 0.355, 0.045], [0.84, 0.15, 0.76], 0.028), cushion([0.425, 0.355, 0.045], [0.84, 0.15, 0.76], 0.028))),
			soft("fabric", join(cushion([-0.42, 0.655, -0.255], [0.82, 0.46, 0.17], 0.045, [-0.17, 0, 0.012]), cushion([0.425, 0.65, -0.255], [0.82, 0.46, 0.17], 0.045, [-0.17, 0, -0.016]))),
			// The roll of the arms ends in a round front with a seam.
			{ shape: mirror(move(hoop([0, 0, 0], 0.088, 0.0065, [Math.PI / 2, 0, 0]), [0.955, 0.6, 0.468])), cell: 0.0095, slot: "seam", finish: "cloth" },
			soft("pillow", cushion([-0.7, 0.58, -0.05], [0.4, 0.36, 0.1], 0.05, [-0.35, 0.45, 0.2]), { cell: 0.013, shade: (x, y, z) => weave(x, y, z) * (Math.sin((x * 0.94 + y * 0.3) * 70) > 0.35 ? 0.72 : 1) }),
			soft("throw", dent(both(0.01, { box: [0.62, 0.05, -0.55, 1.14, 0.8, 0.6], d: (x, y, z) => Math.max(Math.abs(arm.d(x, y, z) - 0.014) - 0.007, 0.2 + Math.sin(z * 40) * 0.006 - y) * 0.9 }, block([0.95, 0.5, 0.12], [0.44, 0.8, 0.34], 0.01, [0, 0.12, 0])), 0.01, (x, y, z) => (Math.sin(z * 52 + x * 6 + noise(x * 8, y * 8, z * 8) * 3) * 0.5 + 0.5) * 0.009), { cell: 0.011, shade: (x, y, z) => weave(x, y, z) * (Math.sin(z * 90) > 0.6 ? 0.8 : 1) }),
			{ shape: mirror(join(limb([0.82, 0.12, 0.3], [0.85, 0.01, 0.34], 0.03, 0.017), limb([0.82, 0.12, -0.34], [0.85, 0.01, -0.38], 0.03, 0.017))), cell: 0.012, slot: "leg", finish: "wood" },
		];
	},
	/** The bag of the vet, half open, with what is needed right now next to it. */
	medkit: () => {
		const bag = dent(melt(0.03, block([0, 0.15, 0], [0.46, 0.27, 0.25], 0.07), egg([0, 0.26, 0], [0.2, 0.06, 0.09])), 0.01, (x, y, z) => (noise(x * 13, y * 13, z * 13) - 0.4) * 0.014 + creases([0.2, 0.05, 0.1], [-0.5, 1, 0], 0.07, 0.008, 3)(Math.abs(x), y, z));
		const zip = both(0.002, { box: bag.box, d: (x, y, z) => Math.abs(bag.d(x, y, z)) - 0.005 }, { box: [-1, -1, -1, 1, 1, 1], d: (x, y, z) => Math.abs(z - 0.045) - 0.009 + (y < 0.18 ? 1 : 0) });
		return [
			soft("fabric", bag, { cell: 0.012 }),
			soft("fabric", dent(block([0, 0.105, 0.135], [0.3, 0.15, 0.06], 0.025), 0.006, (x, y, z) => (noise(x * 18, y * 18, z * 18) - 0.4) * 0.01), { cell: 0.0095 }),
			{ shape: zip, cell: 0.0085, slot: "metal", finish: "metal" },
			{ shape: join(mirror(strand([[0.13, 0.06, 0.13], [0.128, 0.26, 0.105], [0.1, 0.36, 0.045], [0.0, 0.395, 0.03]], 0.011)), limb([-0.06, 0.396, 0.03], [0.06, 0.396, 0.03], 0.017)), cell: 0.0085, slot: "dark", finish: "leather" },
			{ shape: join(block([0, 0.112, 0.168], [0.085, 0.027, 0.012], 0.003), block([0, 0.112, 0.168], [0.027, 0.085, 0.012], 0.003)), cell: 0.0065, slot: "accent", finish: "cloth" },
			// A roll of bandage with a loose end, a small bottle, and scissors on a cloth.
			{ shape: carve(0.003, join(limb([-0.36, 0.05, 0.19], [-0.36, 0.05, 0.25], 0.05), { box: [-0.36, 0, 0.18, -0.12, 0.03, 0.27], d: (x, y, z) => Math.max(Math.abs(y - 0.008 - Math.sin(x * 40) * 0.003) - 0.0035, Math.abs(z - 0.22) - 0.032, Math.abs(x + 0.26) - 0.1) }), limb([-0.36, 0.05, 0.1], [-0.36, 0.05, 0.34], 0.015)), cell: 0.0075, slot: "white", finish: "cloth", shade: (x, y, z) => 0.92 + Math.sin(Math.hypot(x + 0.36, y - 0.05) * 700) * 0.05 },
			{ shape: join(limb([0.32, 0.03, 0.2], [0.32, 0.1, 0.2], 0.031), limb([0.32, 0.1, 0.2], [0.32, 0.15, 0.2], 0.014)), cell: 0.0075, slot: "glass", finish: "glass" },
			{ shape: limb([0.32, 0.15, 0.2], [0.32, 0.17, 0.2], 0.018), cell: 0.0065, slot: "white" },
		];
	},
	/** A blanket on the grass, with two corners that nobody put straight. */
	blanket: () => {
		const lift = (x, z) => 0.022 + smooth(0.52, 0.64, x) * smooth(0.2, 0.46, z) * 0.055 + (Math.sin(x * 9 + z * 5) * 0.5 + 0.5) ** 2 * 0.012 + (noise(x * 5, 3, z * 5) - 0.4) * 0.02 + Math.exp(-(((x * 0.7 + z - 0.22) / 0.025) ** 2)) * 0.016 + Math.exp(-(((x * 0.4 - z - 0.31) / 0.03) ** 2)) * 0.018;
		const edge = (x, z) => Math.max(Math.abs(x + Math.sin(z * 7) * 0.012) - 0.64, Math.abs(z + Math.sin(x * 6) * 0.014) - 0.49);
		return [
			soft("fabric", { box: [-0.68, -0.01, -0.53, 0.68, 0.14, 0.53], d: (x, y, z) => Math.max(Math.abs(y - lift(x, z)) - 0.009, edge(x, z)) * 0.75 }, {
				cell: 0.012,
			}),
		];
	},
	/** An office chair. The seat is 0.45 high, and the front looks toward +z. */
	chair: () => {
		const bend = (x, y) => -0.235 - smooth(0.62, 1.12, y) * 0.07 + x * x * 0.55 - Math.exp(-(((y - 0.7) / 0.14) ** 2)) * -0.022;
		const back = { box: [-0.27, 0.5, -0.36, 0.27, 1.2, -0.1], d: (x, y, z) => Math.max(Math.abs(z - bend(x, y)) - 0.02, Math.hypot(Math.max(0, Math.abs(x) - 0.14 + smooth(1.12, 0.6, y) * 0.02), Math.max(0, Math.abs(y - 0.85) - 0.21)) - 0.09) * 0.8 };
		const rim = { box: back.box, d: (x, y, z) => Math.hypot(Math.hypot(Math.max(0, Math.abs(x) - 0.14 + smooth(1.12, 0.6, y) * 0.02), Math.max(0, Math.abs(y - 0.85) - 0.21)) - 0.092, z - bend(x, y)) - 0.0165 };
		const spokes = Array.from({ length: 5 }, (_, i) => [Math.sin(i * 1.2566 + 0.3), Math.cos(i * 1.2566 + 0.3)]);
		return [
			soft("fabric", cushion([0, 0.415, 0.0], [0.52, 0.085, 0.5], 0.022), { cell: 0.013 }),
			soft("fabric", back, { cell: 0.0105, shade: (x, y, z) => weave(x, y, z) * (Math.sin(y * 260) > 0 ? 1 : 0.86) }),
			{ shape: join(rim, melt(0.02, strand([[0, 0.36, -0.1], [0, 0.4, -0.25], [0, 0.56, -0.275], [0, 0.78, -0.275]], [0.03, 0.028, 0.026, 0.02]), block([0, 0.355, 0], [0.24, 0.035, 0.24], 0.012))), cell: 0.0095, slot: "dark" },
			{ shape: mirror(melt(0.012, limb([0.2, 0.36, -0.02], [0.315, 0.37, -0.02], 0.016), limb([0.315, 0.37, -0.02], [0.32, 0.62, -0.02], 0.017), block([0.32, 0.64, 0.02], [0.075, 0.03, 0.27], 0.014))), cell: 0.0095, slot: "dark" },
			{ shape: join(limb([0, 0.1, 0], [0, 0.34, 0], 0.022), limb([0, 0.09, 0], [0, 0.2, 0], 0.034), ...spokes.map(([a, b]) => limb([a * 0.03, 0.105, b * 0.03], [a * 0.29, 0.065, b * 0.29], 0.027, 0.017))), cell: 0.0095, slot: "metal", finish: "metal" },
			{ shape: join(...spokes.flatMap(([a, b]) => [-0.017, 0.017].map((s) => egg([a * 0.295 + b * s, 0.029, b * 0.295 - a * s], [0.012 + Math.abs(a) * 0.017, 0.029, 0.012 + Math.abs(b) * 0.017])))), cell: 0.0085, slot: "wheel", finish: "rubber" },
		];
	},
	/** The yellow one that listens to every bug. */
	duck: () => [
		{ shape: melt(0.03, egg([0, 0.075, -0.01], [0.085, 0.07, 0.105]), egg([0, 0.175, 0.045], [0.058, 0.056, 0.058]), limb([0, 0.1, -0.09], [0, 0.145, -0.135], 0.035, 0.01), mirror(egg([0.075, 0.09, -0.015], [0.02, 0.036, 0.062], [0.2, 0, 0.15]))), cell: 0.0075, slot: "fabric", shade: () => 1 },
		{ shape: carve(0.002, melt(0.008, egg([0, 0.166, 0.105], [0.03, 0.0085, 0.03]), egg([0, 0.157, 0.1], [0.022, 0.006, 0.022])), limb([-0.03, 0.161, 0.13], [0.03, 0.161, 0.13], 0.0018)), cell: 0.0042, slot: "accent" },
		{ shape: mirror(ball([0.026, 0.192, 0.091], 0.0095)), cell: 0.0042, slot: "dark" },
	],
	/** A bowl with water, for the patient. */
	bowl: () => [
		{ shape: carve(0.006, until(limb([0, 0.0, 0], [0, 0.07, 0], 0.13, 0.105), [0, 0, 0], [0, -1, 0]), limb([0, 0.075, 0], [0, 0.2, 0], 0.088, 0.1), half([0, 0.092, 0], [0, -1, 0])), cell: 0.0095, slot: "fabric", finish: "enamel" },
		{ shape: egg([0, 0.066, 0], [0.093, 0.008, 0.093]), cell: 0.008, slot: "water", finish: "water" },
	],
	/** A backpack that leans on something. */
	backpack: () => {
		const bag = dent(melt(0.04, block([0, 0.24, 0], [0.34, 0.44, 0.17], 0.08), egg([0, 0.42, 0], [0.15, 0.08, 0.08])), 0.01, (x, y, z) => (noise(x * 12, y * 12, z * 12) - 0.4) * 0.016);
		return [
			soft("fabric", bag, { cell: 0.013 }),
			soft("dark", dent(block([0, 0.16, 0.1], [0.25, 0.2, 0.08], 0.035), 0.006, (x, y, z) => (noise(x * 16, y * 16, z * 16) - 0.4) * 0.012), { cell: 0.0105 }),
			{ shape: join(strand([[-0.05, 0.47, -0.02], [-0.03, 0.53, -0.02], [0.03, 0.53, -0.02], [0.05, 0.47, -0.02]], 0.01), mirror(strand([[0.1, 0.45, -0.08], [0.13, 0.36, -0.13], [0.13, 0.18, -0.12], [0.12, 0.05, -0.07]], 0.018))), cell: 0.01, slot: "dark", finish: "cloth" },
			{ shape: strand([[-0.115, 0.215, 0.143], [0, 0.222, 0.147], [0.115, 0.215, 0.143]], 0.0045), cell: 0.006, slot: "metal", finish: "metal" },
		];
	},
	/** Big leaves in a pot. */
	monstera: () => {
		const leaf = ([bx, by, bz], [tx, ty, tz], size, turn) => {
			const plate = { box: [-size, -0.05, -size, size, 0.06, size], d: (x, y, z) => {
				const [u, v] = [x / size, z / size];
				const wide = 0.62 * Math.sqrt(Math.max(0, 1 - ((v - 0.08) / 0.92) ** 2)) * (v < 0 ? 1.05 : 1 - v * 0.42);
				const slit = Math.abs(((Math.abs(v * 5.2 - Math.abs(u) * 1.4) % 1) + 1) % 1 - 0.5) < 0.1 && Math.abs(u) > 0.27 ? 0.06 : -1;
				const heart = Math.hypot(u, (v + 1.02) * 0.8) - 0.2;
				return Math.max(Math.abs(y + (u * u * 0.32 + v * v * 0.16) * size - Math.abs(u) * 0.03) - 0.005, (Math.abs(u) - wide) * size, slit * size, -heart * size) * 0.62;
			} };
			return [move(plate, [tx, ty, tz], turn), strand([[bx, by, bz], [(bx + tx) / 2, (by + ty) / 2 + 0.07, (bz + tz) / 2], [tx, ty, tz]], [0.0085, 0.0065, 0.005])];
		};
		const all = [
			leaf([0.01, 0.3, 0], [0.19, 0.62, 0.11], 0.17, [0.5, 1.0, -0.35]), leaf([-0.01, 0.3, 0.01], [-0.2, 0.68, 0.08], 0.18, [0.55, -0.9, 0.3]), leaf([0, 0.3, 0.01], [0.03, 0.8, 0.12], 0.19, [0.85, 0.15, 0]),
			leaf([0, 0.3, -0.01], [0.15, 0.84, -0.11], 0.17, [-0.3, 2.2, -0.35]), leaf([0, 0.3, -0.01], [-0.16, 0.86, -0.1], 0.16, [-0.35, -2.3, 0.3]), leaf([0.01, 0.3, 0.01], [-0.06, 0.5, 0.2], 0.13, [0.7, -0.25, 0.1]), leaf([0, 0.3, 0], [0.24, 0.42, -0.02], 0.12, [0.1, 1.6, -0.5]),
		];
		return [
			{ shape: join(...all.map(([one]) => one)), cell: 0.0075, fine: 0.6, slot: "leaf", finish: "leaf", shade: (x, y, z) => 0.72 + smooth(0.4, 0.85, y) * 0.35 + noise(x * 14, y * 14, z * 14) * 0.2 },
			{ shape: join(...all.map(([, stem]) => stem)), cell: 0.0062, slot: "stem", finish: "plastic" },
			{ shape: carve(0.006, until(until(limb([0, 0.02, 0], [0, 0.26, 0], 0.115, 0.158), [0, 0.0, 0], [0, -1, 0]), [0, 0.3, 0], [0, 1, 0]), limb([0, 0.29, 0], [0, 0.4, 0], 0.137, 0.15)), cell: 0.012, slot: "pot", finish: "stone", shade: (x, y, z) => (Math.sin(y * 105) > 0.55 ? 0.88 : 1) * weave(x, y, z) },
			{ shape: dent(egg([0, 0.255, 0], [0.139, 0.016, 0.139]), 0.008, (x, y, z) => (noise(x * 60, y * 60, z * 60) - 0.4) * 0.012), cell: 0.0095, slot: "soil", finish: "stone" },
		];
	},
};

export const TRIANGLES = { sofa: 3600, medkit: 1700, blanket: 700, bowl: 260, backpack: 1000, monstera: 2000, chair: 2600, duck: 420 };
