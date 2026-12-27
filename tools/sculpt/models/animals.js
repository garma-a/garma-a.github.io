/* Dogs, cats and bunnies. Every animal comes in pieces (body, head, tail, front leg, back leg), because the
   website moves them on joints and draws a whole herd at once. They look toward +z here. Fur is white: the
   website paints it, and the shade only makes it lighter or darker. */
import { ball, both, carve, clamp, dent, egg, grow, half, hoop, join, limb, melt, mirror, noise, smooth, strand, until } from "../clay.js";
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
			0.06,
			limb([0, 0.405, -0.19], [0, 0.42, 0.12], 0.122, 0.142),
			egg([0, 0.375, 0.17], [0.118, 0.142, 0.105]),
			mirror(egg([0.072, 0.365, -0.2], [0.07, 0.115, 0.095])),
			mirror(egg([0.08, 0.375, 0.155], [0.05, 0.11, 0.075])),
			limb([0, 0.47, 0.19], [0, 0.62, 0.285], 0.1, 0.086)
		);
		// The bib on the chest is longer than the rest.
		const bib = [[-0.05, 0.44], [0, 0.46], [0.05, 0.44], [-0.075, 0.37], [-0.028, 0.385], [0.028, 0.385], [0.075, 0.37], [-0.04, 0.32], [0.012, 0.31], [0.05, 0.315]].map(([x, y], i) => strand([[x * 0.9, y + 0.05, 0.225], [x, y - 0.005, 0.285 - Math.abs(x) * 0.4], [x * 1.1 + (i % 2 ? 0.008 : -0.006), y - 0.07, 0.262 - Math.abs(x) * 0.4]], [0.02, 0.029, 0.004], { steps: 3 }));
		return [
			fur(dent(melt(0.022, flesh, ...bib), 0.012, furry(0.006)), { shade: lightBelly }),
			{ shape: hoop([0, 0.545, 0.237], 0.1, 0.0135, [0.62, 0, 0], [1, 1.06]), cell: 0.0075, slot: "collar", finish: "leather" },
			{ shape: join(egg([0, 0.462, 0.334], [0.026, 0.028, 0.006], [0.25, 0, 0]), hoop([0, 0.495, 0.33], 0.011, 0.003, [Math.PI / 2, 0, 0])), cell: 0.005, slot: "tag", finish: "gold" },
		];
	},
	"dog-head": () => {
		const skull = melt(
			0.045,
			egg([0, 0.095, 0.02], [0.142, 0.13, 0.137]),
			mirror(egg([0.066, 0.045, 0.06], [0.07, 0.075, 0.075])),
			limb([0, 0.045, 0.12], [0, 0.036, 0.205], 0.074, 0.054),
			mirror(egg([0.03, 0.02, 0.196], [0.036, 0.033, 0.04])),
			egg([0, -0.022, 0.155], [0.04, 0.026, 0.075])
		);
		const browed = melt(0.024, skull, mirror(egg([0.05, 0.158, 0.118], [0.03, 0.017, 0.02], [0, 0, 0.3])));
		const holes = carve(0.012, browed, mirror(egg([0.066, 0.112, 0.146], [0.031, 0.031, 0.03])));
		const mouth = carve(0.008, holes, strand([[0, 0.022, 0.25], [0, -0.004, 0.236]], 0.0045), mirror(strand([[0, -0.004, 0.24], [0.03, -0.012, 0.222], [0.055, 0.002, 0.18], [0.075, 0.022, 0.135]], [0.0045, 0.006, 0.0055, 0.003])), egg([0, -0.012, 0.215], [0.026, 0.008, 0.035]));
		const crest = [-0.03, 0, 0.032].map((x, i) => strand([[x * 0.6, 0.2, 0.05], [x, 0.236, 0.075], [x * 1.4 + 0.012, 0.222 + i * 0.004, 0.115]], [0.02, 0.018, 0.003], { steps: 3 }));
		const cheeks = mirror(join(...[0, 1, 2].map((i) => strand([[0.105, 0.05 - i * 0.03, 0.045], [0.132 - i * 0.012, 0.018 - i * 0.03, 0.03], [0.137 - i * 0.022, -0.025 - i * 0.026, 0.01]], [0.024, 0.024, 0.004], { steps: 3 }))));
		return [
			fur(dent(melt(0.016, mouth, ...crest, cheeks), 0.006, (x, y, z) => furry(0.0055)(x, y + 0.38, z) * smooth(0.2, 0.08, z)), {
				cell: 0.0072, fine: 0.62,
				shade: (x, y, z) => {
					const w = clamp(smooth(0.1, 0.19, z) * smooth(0.12, 0.05, y) + smooth(0.02, 0.0, Math.abs(x) - 0.012) * smooth(0.08, 0.12, z) * 0.8 + spot(x, y, z, 0.058, 0.166, 0.128, 0.024) * 0.7);
					const t = 0.94 + noise(x * 40, y * 36, z * 20) * 0.12;
					return [t * (1 + w * 0.26), t * (1 + w * 0.4), t * (1 + w * 0.6)];
				},
			}),
			// Ears that hang, folded once.
			fur(dent(melt(0.02, limb([0.095, 0.185, 0.0], [0.142, 0.17, 0.008], 0.028, 0.03), both(0.012, limb([0.142, 0.165, 0.01], [0.168, 0.02, 0.03], 0.042, 0.052), egg([0.158, 0.085, 0.022], [0.021, 0.14, 0.09], [0, 0.15, 0.17]))), 0.005, (x, y, z) => (noise(x * 30, y * 12, z * 50) - 0.4) * 0.007), { slot: "ear", twin: true, cell: 0.0085, shade: tuft }),
			{ shape: carve(0.004, egg([0, 0.068, 0.248], [0.0285, 0.021, 0.021]), mirror(ball([0.0125, 0.063, 0.268], 0.0065)), limb([0, 0.06, 0.27], [0, 0.045, 0.265], 0.002)), cell: 0.0048, slot: "nose", finish: "leather" },
			{ shape: both(0.003, melt(0.01, egg([0, -0.012, 0.205], [0.025, 0.008, 0.045]), egg([0.004, -0.032, 0.247], [0.022, 0.03, 0.008], [0.35, 0, 0])), half([0, 0, 0.17], [0, 0, -1])), cell: 0.0055, slot: "tongue", finish: "leather", shade: (x) => 1 - Math.exp(-((x / 0.003) ** 2)) * 0.2 },
			...eyes([0.06, 0.112, 0.116], 0.0345),
		];
	},
	"dog-tail": () => [fur(dent(strand([[0, 0, 0.03], [0, 0.05, -0.05], [0, 0.14, -0.1], [0, 0.235, -0.085], [0, 0.285, -0.045]], [0.034, 0.04, 0.05, 0.042, 0.006], { steps: 5 }), 0.012, (x, y, z) => (noise(x * 34, y * 22 - z * 14, z * 30) - 0.45) * 0.03), { shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(0.12, 0.25, y) * 0.3) })],
	"dog-front": () => [fur(melt(0.014, dent(limb([0, 0.03, 0], [0, -0.235, 0.004], 0.056, 0.036), 0.006, (x, y, z) => (noise(x * 32, y * 16, z * 32) - 0.45) * 0.012 * smooth(-0.24, -0.1, y)), ...[-0.021, 0, 0.021].map((x) => egg([x, -0.277, 0.036 - Math.abs(x) * 0.5], [0.0145, 0.02, 0.031])), egg([0, -0.268, 0.004], [0.037, 0.03, 0.035])), { cell: 0.0075, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.17, -0.25, y) * 0.36) })],
	"dog-back": () => [fur(melt(0.018, dent(melt(0.02, limb([0, 0.03, 0.0], [0, -0.1, 0.012], 0.066, 0.05), limb([0, -0.1, 0.01], [0, -0.17, -0.032], 0.046, 0.034)), 0.006, (x, y, z) => (noise(x * 32, y * 16, z * 32) - 0.45) * 0.012), limb([0, -0.17, -0.032], [0, -0.262, -0.008], 0.032, 0.032), ...[-0.021, 0, 0.021].map((x) => egg([x, -0.277, 0.034 - Math.abs(x) * 0.5], [0.0145, 0.02, 0.031])), egg([0, -0.272, 0.0], [0.036, 0.027, 0.036])), { cell: 0.0075, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.17, -0.25, y) * 0.36) })],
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
			dent(melt(0.05, limb([0, 0.37, -0.16], [0, 0.385, 0.1], 0.1, 0.1), egg([0, 0.355, 0.14], [0.09, 0.115, 0.08]), mirror(egg([0.055, 0.335, -0.17], [0.057, 0.1, 0.085])), limb([0, 0.42, 0.14], [0, 0.55, 0.245], 0.078, 0.068), ...[-0.03, 0.028].map((x) => strand([[x, 0.43, 0.2], [x * 1.2, 0.37, 0.228], [x, 0.31, 0.205]], [0.02, 0.028, 0.004], { steps: 3 }))), 0.005, furry(0.0035)),
			{ shade: tabby((x, y, z) => smooth(0.35, 0.25, y) * 0.6 + spot(x, y, z, 0, 0.38, 0.22, 0.09)) }
		),
		{ shape: hoop([0, 0.487, 0.193], 0.079, 0.0095, [0.72, 0, 0]), cell: 0.0062, slot: "collar", finish: "leather" },
		{ shape: carve(0.002, ball([0, 0.426, 0.268], 0.0175), limb([-0.01, 0.416, 0.284], [0.01, 0.416, 0.284], 0.0026)), cell: 0.0046, slot: "tag", finish: "gold" },
	],
	"cat-head": () => {
		const skull = melt(0.035, egg([0, 0.055, 0.02], [0.138, 0.118, 0.12]), mirror(egg([0.074, 0.025, 0.052], [0.064, 0.058, 0.06])), mirror(egg([0.024, 0.012, 0.132], [0.031, 0.024, 0.024])), limb([0, 0.075, 0.115], [0, 0.044, 0.142], 0.024, 0.017), egg([0, -0.018, 0.112], [0.03, 0.018, 0.028]));
		const holes = carve(0.01, skull, mirror(egg([0.062, 0.07, 0.127], [0.032, 0.029, 0.026])), mirror(strand([[0, 0.016, 0.158], [0.014, 0.003, 0.153], [0.03, 0.004, 0.143], [0.046, 0.017, 0.128]], 0.003)));
		const ear = until(carve(0.006, dent(limb([0.082, 0.13, 0.01], [0.112, 0.262, 0.0], 0.062, 0.006), 0.003, (x, y, z) => (noise(x * 50, y * 20, z * 50) - 0.5) * 0.005), limb([0.082, 0.132, 0.05], [0.111, 0.24, 0.03], 0.046, 0.004)), [0, 0, 0.034], [0, 0, 1], 0.01);
		const tufts = mirror(join(...[0, 1].map((i) => strand([[0.115, 0.03 - i * 0.026, 0.03], [0.146 - i * 0.012, 0.012 - i * 0.03, 0.02], [0.158 - i * 0.02, -0.014 - i * 0.026, 0.008]], [0.02, 0.018, 0.003], { steps: 3 }))));
		return [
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
		];
	},
	"cat-tail": () => [fur(dent(strand([[0, -0.02, 0.03], [0, 0.03, -0.07], [0, 0.13, -0.13], [0, 0.26, -0.12], [0, 0.35, -0.15], [0, 0.385, -0.2]], [0.028, 0.029, 0.031, 0.031, 0.029, 0.014], { steps: 5 }), 0.004, (x, y, z) => (noise(x * 40, y * 26, z * 40) - 0.45) * 0.008), { shade: (x, y, z) => tuft(x, y, z) * (Math.sin(y * 74 - z * 20) > 0.45 ? 0.72 : 1) })],
	"cat-front": () => [fur(melt(0.012, limb([0, 0.03, 0], [0, -0.23, 0.004], 0.042, 0.029), ...[-0.017, 0, 0.017].map((x) => egg([x, -0.268, 0.026 - Math.abs(x) * 0.5], [0.0125, 0.0165, 0.025])), egg([0, -0.26, 0.0], [0.03, 0.026, 0.03])), { cell: 0.0068, shade: (x, y, z) => { const w = smooth(-0.15, -0.19, y); const t = tuft(x, y, z) * (Math.sin(y * 90) > 0.5 ? 0.8 + w * 0.2 : 1); return [t * (1 + w * 0.26), t * (1 + w * 0.42), t * (1 + w * 0.64)]; } })],
	"cat-back": () => [fur(melt(0.014, limb([0, 0.03, 0], [0, -0.09, 0.014], 0.054, 0.04), limb([0, -0.09, 0.012], [0, -0.16, -0.03], 0.036, 0.026), limb([0, -0.16, -0.03], [0, -0.25, -0.006], 0.026, 0.026), ...[-0.017, 0, 0.017].map((x) => egg([x, -0.268, 0.026 - Math.abs(x) * 0.5], [0.0125, 0.0165, 0.025])), egg([0, -0.262, 0.0], [0.03, 0.024, 0.032])), { cell: 0.0068, shade: (x, y, z) => { const w = smooth(-0.19, -0.23, y); const t = tuft(x, y, z); return [t * (1 + w * 0.26), t * (1 + w * 0.42), t * (1 + w * 0.64)]; } })],
};

/* ───────── Bunny ───────── */
const bunny = {
	"bunny-body": () => [fur(dent(melt(0.05, egg([0, 0.3, -0.05], [0.158, 0.172, 0.19]), egg([0, 0.285, 0.08], [0.115, 0.135, 0.105]), limb([0, 0.34, 0.1], [0, 0.45, 0.165], 0.09, 0.075), mirror(egg([0.1, 0.235, -0.07], [0.06, 0.105, 0.115]))), 0.006, furry(0.004)), { shade: (x, y, z) => tuft(x, y, z) * (1 + spot(x, y, z, 0, 0.27, 0.19, 0.11) * 0.3) })],
	"bunny-head": () => {
		const skull = melt(0.03, egg([0, 0.045, 0.025], [0.108, 0.106, 0.118]), mirror(egg([0.052, 0.012, 0.056], [0.052, 0.05, 0.05])), mirror(egg([0.02, 0.003, 0.125], [0.026, 0.021, 0.022])));
		const holes = carve(0.009, skull, mirror(egg([0.074, 0.062, 0.096], [0.025, 0.027, 0.027])), strand([[0, 0.004, 0.148], [0, -0.012, 0.14]], 0.0026));
		const tilt = [-0.22, 0, -0.2];
		const inner = egg([0.066, 0.245, -0.017], [0.022, 0.108, 0.011], tilt);
		const ear = melt(0.02, carve(0.006, egg([0.066, 0.24, -0.03], [0.037, 0.142, 0.024], tilt), grow(inner, 0.003)), limb([0.036, 0.11, 0.0], [0.05, 0.16, -0.012], 0.03, 0.022));
		return [
			fur(melt(0.012, holes, mirror(ear)), { cell: 0.0066, fine: 0.62, shade: (x, y, z) => (0.95 + noise(x * 40, y * 36, z * 20) * 0.1) * (1 + smooth(0.1, 0.14, z) * 0.22) }),
			{ shape: inner, cell: 0.006, slot: "pink", finish: "skin", twin: true },
			{ shape: egg([0, 0.02, 0.15], [0.011, 0.008, 0.007]), cell: 0.0038, slot: "pink", finish: "skin" },
			...eyes([0.066, 0.062, 0.076], 0.0295, { out: 1.1 }),
		];
	},
	"bunny-tail": () => [fur(dent(ball([0, 0, -0.035], 0.058), 0.012, (x, y, z) => (noise(x * 40, y * 40, z * 40) - 0.4) * 0.03), { shade: () => 1.2 })],
	"bunny-front": () => [fur(melt(0.012, limb([0, 0.03, 0], [0, -0.225, 0.006], 0.04, 0.026), egg([0, -0.255, 0.018], [0.029, 0.022, 0.042])), { cell: 0.0072, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.17, -0.24, y) * 0.22) })],
	"bunny-back": () => [fur(melt(0.016, limb([0, 0.02, -0.02], [0, -0.13, 0.02], 0.07, 0.045), limb([0, -0.24, -0.045], [0, -0.245, 0.06], 0.031, 0.029), limb([0, -0.13, 0.01], [0, -0.23, -0.035], 0.04, 0.03)), { cell: 0.0078, shade: (x, y, z) => tuft(x, y, z) * (1 + smooth(-0.19, -0.24, y) * 0.22) })],
};

export const TRIANGLES = {
	"dog-body": 1000, "dog-head": 1900, "dog-tail": 220, "dog-front": 260, "dog-back": 300,
	"cat-body": 850, "cat-head": 1900, "cat-tail": 220, "cat-front": 230, "cat-back": 260,
	"bunny-body": 600, "bunny-head": 1400, "bunny-tail": 90, "bunny-front": 140, "bunny-back": 200,
};
export const animals = { ...dog, ...cat, ...bunny };
