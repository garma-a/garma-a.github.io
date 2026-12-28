/* Dogs and cats. Every animal comes in pieces (body, head, tail, front leg, back leg), because the
   website moves them on joints and draws a whole herd at once. They look toward +z here. Fur is white: the
   website paints it, and the shade only makes it lighter or darker. */
import { ball, both, carve, clamp, dent, egg, half, hoop, join, limb, melt, mirror, noise, smooth, strand, until } from "../clay.js";
import { cap } from "../mesh.js";

const spot = (x, y, z, px, py, pz, r) => Math.exp(-(((Math.abs(x) - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2) / (r * r)));
/** Tufts that run along the body, `deep` units deep. */
const furry = (deep, wild = 1) => (x, y, z) => {
	const a = Math.atan2(y - 0.38, x) * 7;
	const run = noise(a * 1.6 + 7, z * 17 - noise(a, z * 5, 2) * 3, 4) * noise(x * 30, y * 26, z * 13);
	return (run - 0.22) * deep * 2.6 * wild;
};
const tuft = (x, y, z) => 0.9 + noise(x * 34, y * 30, z * 15) * 0.2;

/** Two eyes that shine. `at` is the one on the side of +x. */
const eyes = (at, r, { out = 0.5, up = 0.04, slit = false } = {}) => [-1, 1].flatMap((s) => {
	const spot1 = [s * at[0], at[1], at[2]];
	const look = [s * out, up, 1];
	return [
		{ mesh: cap(spot1, r, look, 1.5, 3, 14), slot: "rim" },
		{ mesh: cap(spot1, r * 1.02, look, slit ? 1.02 : 0.98, 3, 16), slot: "iris", shade: (x, y) => 0.75 + smooth(at[1] + r * 0.5, at[1] - r * 0.7, y) * 0.75 },
		{ mesh: cap(spot1, r * 1.04, look, slit ? 0.56 : 0.66, 2, 14), slot: "black" },
		{ mesh: cap(spot1, r * 1.055, [look[0] + 0.32, look[1] + 0.42, 1], 0.24, 1, 8), slot: "glint", glow: 1.2 },
		{ mesh: cap(spot1, r * 1.05, [look[0] - 0.4, look[1] - 0.42, 1], 0.12, 1, 6), slot: "glint", glow: 0.7 },
	];
});
const fur = (shape, more = {}) => ({ shape, cell: 0.0095, slot: "fur", finish: "fur", ...more });

/** The same thing, `k` times as large. */
const small = (k, parts) =>
	parts.map(({ shape, mesh, cell, shade, ...rest }) => ({
		...rest,
		...(shape && { shape: { box: shape.box.map((v) => v * k), d: (x, y, z) => shape.d(x / k, y / k, z / k) * k }, cell: cell * k }),
		...(mesh && { mesh: { ...mesh, positions: mesh.positions.map((v) => v * k) } }),
		...(shade && { shade: (x, y, z) => shade(x / k, y / k, z / k) }),
	}));

/* ───────── Dog ───────── */
const lightBelly = (x, y, z) => {
	const under = smooth(0.4, 0.27, y) * 0.5 + spot(x, y, z, 0, 0.42, 0.27, 0.11) * 0.55;
	const back = smooth(0.46, 0.55, y) * smooth(0.12, -0.05, z) * 0.16;
	const [t, w] = [tuft(x, y, z), clamp(under)];
	return [t * (1 + w * 0.28 - back), t * (1 + w * 0.42 - back), t * (1 + w * 0.62 - back)];
};
const dog = {
	"dog-body": () => {
		const flesh = melt(
			0.05,
			egg([0, 0.43, 0.12], [0.086, 0.122, 0.16]),
			limb([0, 0.46, -0.02], [0, 0.468, -0.2], 0.08, 0.074),
			mirror(egg([0.044, 0.425, -0.215], [0.046, 0.1, 0.088])),
			mirror(egg([0.055, 0.43, 0.175], [0.038, 0.1, 0.062])),
			egg([0, 0.385, 0.215], [0.05, 0.062, 0.062]),
			limb([0, 0.5, 0.19], [0, 0.625, 0.3], 0.07, 0.053)
		);
		// The fur on the chest is longer than the rest.
		const bib = [[-0.028, 0.44], [0.026, 0.45], [0, 0.4], [-0.04, 0.375], [0.036, 0.38]].map(([x, y], i) => strand([[x * 0.9, y + 0.05, 0.222], [x, y, 0.262 - Math.abs(x) * 0.5], [x * 1.1 + (i % 2 ? 0.006 : -0.005), y - 0.055, 0.25 - Math.abs(x) * 0.5]], [0.014, 0.02, 0.003], { steps: 3 }));
		return [
			fur(dent(melt(0.02, flesh, ...bib), 0.01, furry(0.0045)), { cell: 0.0085, shade: lightBelly }),
			{ shape: hoop([0, 0.562, 0.247], 0.0655, 0.0085, [0.72, 0, 0], [1, 1.06]), cell: 0.0058, slot: "collar", finish: "leather" },
			{ shape: egg([0, 0.505, 0.31], [0.014, 0.016, 0.0035], [0.2, 0, 0]), cell: 0.0036, slot: "tag", finish: "gold" },
		];
	},
	"dog-head": () => {
		const skull = melt(
			0.026,
			egg([0, 0.056, 0.0], [0.063, 0.06, 0.078]),
			mirror(egg([0.034, 0.03, 0.018], [0.034, 0.04, 0.046])),
			limb([0, 0.031, 0.066], [0, 0.021, 0.156], 0.042, 0.029),
			mirror(egg([0.013, 0.012, 0.15], [0.016, 0.018, 0.027])),
			egg([0, -0.008, 0.1], [0.022, 0.015, 0.06]),
			limb([0, 0.02, -0.03], [0, -0.03, -0.045], 0.055, 0.056)
		);
		const browed = melt(0.012, skull, mirror(egg([0.026, 0.083, 0.056], [0.016, 0.009, 0.013], [0, 0, 0.3])));
		const holes = carve(0.007, browed, mirror(egg([0.0385, 0.0625, 0.067], [0.0135, 0.0115, 0.013])));
		const mouth = carve(0.004, holes, strand([[0, 0.016, 0.184], [0, 0.002, 0.176]], 0.0022), mirror(strand([[0, 0.002, 0.178], [0.016, -0.004, 0.166], [0.03, 0.001, 0.13], [0.04, 0.01, 0.09]], [0.0024, 0.003, 0.0028, 0.0015])));
		return [
			fur(dent(mouth, 0.003, (x, y, z) => furry(0.0028)(x, y + 0.38, z) * smooth(0.08, 0.0, z)), {
				cell: 0.0046, fine: 0.62,
				shade: (x, y, z) => {
					const dark = smooth(0.1, 0.17, z) * 0.34;
					const w = clamp(smooth(0.012, -0.012, y) * 0.5 + spot(x, y, z, 0.026, 0.09, 0.06, 0.012) * 0.45);
					const t = (0.93 + noise(x * 60, y * 50, z * 30) * 0.14) * (1 - dark);
					return [t * (1 + w * 0.26), t * (1 + w * 0.4), t * (1 + w * 0.6)];
				},
			}),
			// Ears that stand up a little at the root and then fall over.
			fur(dent(melt(0.012, limb([0.046, 0.098, -0.014], [0.066, 0.118, -0.008], 0.018, 0.017), egg([0.086, 0.082, 0.006], [0.009, 0.05, 0.031], [-0.18, 0.25, 0.42])), 0.002, (x, y, z) => (noise(x * 60, y * 24, z * 80) - 0.4) * 0.003), { slot: "ear", twin: true, cell: 0.005, shade: tuft }),
			{ shape: carve(0.002, egg([0, 0.0345, 0.182], [0.0165, 0.0125, 0.0125]), mirror(ball([0.0075, 0.031, 0.194], 0.0038))), cell: 0.0032, slot: "nose", finish: "leather" },
			...eyes([0.0355, 0.0625, 0.0585], 0.0142, { out: 0.75, up: 0.12 }),
		];
	},
	"dog-tail": () => [fur(dent(strand([[0, 0.01, 0.03], [0, 0.0, -0.06], [0, 0.045, -0.145], [0, 0.135, -0.18], [0, 0.2, -0.15]], [0.026, 0.028, 0.03, 0.025, 0.004], { steps: 5 }), 0.008, (x, y, z) => (noise(x * 34, y * 22 - z * 14, z * 30) - 0.45) * 0.018), { shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(0.1, 0.2, y) * 0.25) })],
	"dog-front": () => [fur(melt(0.01, limb([0, 0.05, -0.004], [0, -0.14, -0.008], 0.043, 0.0245), limb([0, -0.14, -0.008], [0, -0.315, 0.0], 0.0235, 0.0195), ...[-0.0135, 0, 0.0135].map((x) => egg([x, -0.346, 0.028 - Math.abs(x) * 0.5], [0.0095, 0.0135, 0.021])), egg([0, -0.34, 0.004], [0.024, 0.02, 0.026])), { cell: 0.006, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.2, -0.3, y) * 0.3) })],
	"dog-back": () => [fur(melt(0.014, limb([0, 0.05, -0.005], [0, -0.1, 0.03], 0.06, 0.038), limb([0, -0.1, 0.03], [0, -0.215, -0.045], 0.033, 0.0205), limb([0, -0.215, -0.045], [0, -0.325, -0.022], 0.0205, 0.0185), ...[-0.0135, 0, 0.0135].map((x) => egg([x, -0.346, 0.008 - Math.abs(x) * 0.5], [0.0095, 0.0135, 0.021])), egg([0, -0.342, -0.014], [0.0235, 0.018, 0.027])), { cell: 0.006, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.2, -0.3, y) * 0.3) })],
};

/* ───────── Cat ───────── */
/** Stripes of a tabby, and white paws, chest and muzzle. */
const tabby = (white) => (x, y, z) => {
	const wave = Math.sin(z * 62 + noise(x * 9, y * 9, z * 7) * 5 + Math.abs(x) * 12) * 0.5 + 0.5;
	const dark = smooth(0.62, 0.8, wave) * smooth(0.28, 0.42, y) * 0.32;
	const w = clamp(white(x, y, z));
	const t = 0.93 + noise(x * 40, y * 36, z * 18) * 0.14;
	return [t * (1 - dark * (1 - w) + w * 0.24), t * (1 - dark * (1 - w) + w * 0.4), t * (1 - dark * (1 - w) + w * 0.62)];
};
const cat = {
	"cat-body": () => [
		fur(
			dent(melt(0.04, limb([0, 0.3, -0.17], [0, 0.306, 0.09], 0.068, 0.066), egg([0, 0.285, 0.13], [0.056, 0.078, 0.066]), mirror(egg([0.036, 0.275, -0.175], [0.038, 0.078, 0.074])), limb([0, 0.33, 0.13], [0, 0.405, 0.205], 0.057, 0.049)), 0.004, furry(0.0028)),
			{ cell: 0.0075, shade: tabby((x, y, z) => smooth(0.26, 0.2, y) * 0.6 + spot(x, y, z, 0, 0.3, 0.18, 0.07)) }
		),
		{ shape: hoop([0, 0.37, 0.17], 0.057, 0.0055, [0.75, 0, 0]), cell: 0.0045, slot: "collar", finish: "leather" },
	],
	"cat-head": () => {
		const skull = melt(0.035, egg([0, 0.055, 0.02], [0.138, 0.118, 0.12]), mirror(egg([0.074, 0.025, 0.052], [0.064, 0.058, 0.06])), mirror(egg([0.024, 0.012, 0.132], [0.031, 0.024, 0.024])), limb([0, 0.075, 0.115], [0, 0.044, 0.142], 0.024, 0.017), egg([0, -0.018, 0.112], [0.03, 0.018, 0.028]));
		const holes = carve(0.01, skull, mirror(egg([0.062, 0.07, 0.127], [0.032, 0.029, 0.026])), mirror(strand([[0, 0.016, 0.158], [0.014, 0.003, 0.153], [0.03, 0.004, 0.143], [0.046, 0.017, 0.128]], 0.003)));
		const ear = until(carve(0.006, dent(limb([0.082, 0.13, 0.01], [0.112, 0.262, 0.0], 0.062, 0.006), 0.003, (x, y, z) => (noise(x * 50, y * 20, z * 50) - 0.5) * 0.005), limb([0.082, 0.132, 0.05], [0.111, 0.24, 0.03], 0.046, 0.004)), [0, 0, 0.034], [0, 0, 1], 0.01);
		const tufts = mirror(join(...[0, 1].map((i) => strand([[0.115, 0.03 - i * 0.026, 0.03], [0.146 - i * 0.012, 0.012 - i * 0.03, 0.02], [0.158 - i * 0.02, -0.014 - i * 0.026, 0.008]], [0.02, 0.018, 0.003], { steps: 3 }))));
		return small(0.47, [
			fur(melt(0.012, holes, mirror(ear), tufts), {
				cell: 0.0066, fine: 0.62,
				shade: (x, y, z) => {
					const w = smooth(0.1, 0.14, z) * smooth(0.055, 0.02, y);
					const mark = (Math.exp(-(((Math.abs(x) - 0.024) / 0.0075) ** 2)) + Math.exp(-((x / 0.0065) ** 2))) * smooth(0.105, 0.13, y) * smooth(0.02, 0.07, z) * 0.36 + Math.exp(-(((y - 0.045 + Math.abs(x) * 0.12) / 0.0085) ** 2)) * smooth(0.095, 0.12, Math.abs(x)) * 0.32;
					const t = (0.95 + noise(x * 40, y * 36, z * 20) * 0.1) * (1 - mark);
					return [t * (1 + w * 0.26), t * (1 + w * 0.42), t * (1 + w * 0.64)];
				},
			}),
			{ shape: both(0.003, limb([0.083, 0.135, 0.026], [0.108, 0.226, 0.016], 0.037, 0.004), half([0, 0, 0.026], [0, 0, 1])), cell: 0.0062, slot: "pink", finish: "skin", twin: true },
			{ shape: egg([0, 0.034, 0.16], [0.0125, 0.009, 0.0085]), cell: 0.004, slot: "pink", finish: "skin" },
			{ shape: mirror(join(...[-1, 0, 1].map((i) => strand([[0.036, 0.013 + i * 0.006, 0.148], [0.11, 0.02 + i * 0.017, 0.15], [0.175, 0.006 + i * 0.03, 0.128]], [0.0016, 0.0014, 0.0008], { steps: 2 })))), cell: 0.0028, fine: 2.2, slot: "whisker" },
			...eyes([0.056, 0.07, 0.1], 0.0345, { slit: true, up: 0.02 }),
		]);
	},
	"cat-tail": () => [fur(dent(strand([[0, -0.01, 0.03], [0, 0.01, -0.06], [0, 0.07, -0.13], [0, 0.18, -0.14], [0, 0.26, -0.16], [0, 0.295, -0.2]], [0.02, 0.0205, 0.021, 0.02, 0.018, 0.008], { steps: 5 }), 0.003, (x, y, z) => (noise(x * 40, y * 26, z * 40) - 0.45) * 0.006), { cell: 0.0065, shade: (x, y, z) => tuft(x, y, z) * (Math.sin(y * 90 - z * 24) > 0.45 ? 0.72 : 1) })],
	"cat-front": () => [fur(melt(0.008, limb([0, 0.03, 0], [0, -0.1, -0.004], 0.03, 0.0185), limb([0, -0.1, -0.004], [0, -0.2, 0], 0.018, 0.0145), ...[-0.009, 0, 0.009].map((x) => egg([x, -0.226, 0.016 - Math.abs(x) * 0.5], [0.0068, 0.0105, 0.0145])), egg([0, -0.222, 0.002], [0.0165, 0.0155, 0.018])), { cell: 0.0048, shade: (x, y, z) => { const w = smooth(-0.13, -0.17, y); const t = tuft(x, y, z) * (Math.sin(y * 110) > 0.5 ? 0.8 + w * 0.2 : 1); return [t * (1 + w * 0.26), t * (1 + w * 0.42), t * (1 + w * 0.64)]; } })],
	"cat-back": () => [fur(melt(0.01, limb([0, 0.03, 0], [0, -0.07, 0.022], 0.043, 0.028), limb([0, -0.07, 0.022], [0, -0.14, -0.03], 0.024, 0.0155), limb([0, -0.14, -0.03], [0, -0.21, -0.012], 0.015, 0.014), ...[-0.009, 0, 0.009].map((x) => egg([x, -0.226, 0.008 - Math.abs(x) * 0.5], [0.0068, 0.0105, 0.0145])), egg([0, -0.224, -0.006], [0.0165, 0.014, 0.019])), { cell: 0.0048, shade: (x, y, z) => { const w = smooth(-0.17, -0.2, y); const t = tuft(x, y, z); return [t * (1 + w * 0.26), t * (1 + w * 0.42), t * (1 + w * 0.64)]; } })],
};

export const TRIANGLES = {
	"dog-body": 1000, "dog-head": 1900, "dog-tail": 220, "dog-front": 260, "dog-back": 300,
	"cat-body": 850, "cat-head": 1900, "cat-tail": 220, "cat-front": 230, "cat-back": 260,
};
export const animals = { ...dog, ...cat };
