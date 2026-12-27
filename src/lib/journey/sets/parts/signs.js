import { ball, brick, cut, lathe, mold, pill, plateShape, post, ring } from "../../worlds/mold.js";
import { around } from "./furniture.js";

/* Everything that carries a word or a picture next to the road: signs, plinths, monitors. Built the way
   a sign maker would do it, with frames, bolts, feet and cables. All of them are lists of parts for mold(). */

const flat = [0, 0, 0];
const bolt = (x, y, z, r = 0.022) => [post(r, r * 1.1, 0.02, 6), "#aab2bf", [x, y, z], [Math.PI / 2, 0, (x + y) * 5], 1, 0, "metal"];
export const bolts = (w, h, z, r) => [-1, 1].flatMap((a) => [-1, 1].map((b) => bolt((a * w) / 2, (b * h) / 2, z, r)));

/** A panel with a frame around it. Its front lies at z = 0, `w` and `h` are what can be seen of it. */
export const framed = (w, h, { frame, face, edge = 0.09, deep = 0.12, finish = "enamel" }) => [
	[brick(w + edge, h + edge, deep * 0.6, 0.02), face, [0, 0, -deep * 0.3 - 0.012], flat, 1, 0, "enamel"],
	...[-1, 1].flatMap((s) => [
		[brick(edge, h + edge * 2, deep, edge * 0.26), frame, [s * (w / 2 + edge / 2), 0, -deep / 2 + 0.035], flat, 1, 0, finish],
		[brick(w, edge, deep, edge * 0.26), frame, [0, s * (h / 2 + edge / 2), -deep / 2 + 0.035], flat, 1, 0, finish],
	]),
	...bolts(w + edge, h + edge, 0.042, edge * 0.2),
	// Ribs on the back, which nobody is supposed to see.
	...[-0.28, 0.28].map((y) => [brick(w * 0.96, 0.05, 0.05, 0.01), "#5a6172", [0, y * h, -deep * 0.6 - 0.03], flat, 1, 0, "metal"]),
];

/** A board with a name, and small lamps all around it. */
export const marquee = (w, h, y, z, { frame, face, lamp, every = 0.22 }) => {
	const [across, up] = [Math.round(w / every), Math.max(2, Math.round(h / every))];
	const dots = [
		...around(across + 1, (i) => [-1, 1].map((s) => [(i / across - 0.5) * w, (s * h) / 2])).map(([x, dy]) => [x, dy]),
		...around(up - 1, (i) => [-1, 1].map((s) => [(s * w) / 2, ((i + 1) / up - 0.5) * h])).map(([x, dy]) => [x, dy]),
	];
	return [
		...framed(w - 0.13, h - 0.13, { frame, face, edge: 0.13, deep: 0.16 }).filter((_, i) => i < 5).map(([shape, ink, [x, dy, dz], ...rest]) => [shape, ink, [x, y + dy, z + dz], ...rest]),
		...dots.map(([x, dy]) => [ball(0.026, 8, 6), lamp, [x, y + dy, z + 0.045], flat, 1, 1.7]),
	];
};

/** A lamp on a bent arm that lights a sign from above. `w` is how wide the sign is. */
export const signLamps = (w, y, count, colour) =>
	around(count, (i) => {
		const x = ((i + 0.5) / count - 0.5) * w;
		return [
			[ring(0.13, 0.013, Math.PI, 14, 7), colour, [x, y, 0.06], [0, Math.PI / 2, 0], 1, 0, "enamel"],
			[post(0.03, 0.03, 0.03, 10), colour, [x, y + 0.01, -0.06], flat, 1, 0, "enamel"],
			[lathe([[0.112, -0.075], [0.12, -0.07], [0.052, 0.03], [0.02, 0.05], [0.001, 0.052]], 20), colour, [x, y - 0.02, 0.2], [-0.5, 0, 0], 1, 0, "enamel"],
			[lathe([[0.001, -0.052], [0.05, -0.055], [0.1, -0.072]], 16), "#ffe6b8", [x, y - 0.018, 0.2], [Math.PI - 0.5, 0, 0], 1, 1.5],
		];
	});

/** Two legs of steel in feet of concrete, from the ground up to `top`. */
export const legs = (w, top, { colour, thick = 0.055, z = -0.14 }) =>
	[-1, 1].flatMap((s) => [
		[post(thick, thick * 1.12, top, 14), colour, [(s * w) / 2, top / 2, z], flat, 1, 0, "enamel"],
		[post(thick * 2.1, thick * 2.5, 0.1, 18), "#8e8a86", [(s * w) / 2, 0.05, z], flat, 1, 0, "hewn"],
		[post(thick * 1.7, thick * 1.7, 0.022, 14), colour, [(s * w) / 2, 0.11, z], flat, 1, 0, "metal"],
		...around(4, (i, a) => [post(0.012, 0.012, 0.03, 6), "#aab2bf", [(s * w) / 2 + Math.cos(a + 0.7) * thick * 1.4, 0.125, z + Math.sin(a + 0.7) * thick * 1.4], flat, 1, 0, "metal"]),
	]);

/** What a logo stands on: a plinth of stone with a step, a cap, and a plate for the name in front. */
export const plinth = (w, h, d, { stone, trim, light }) => [
	[brick(w + 0.14, 0.09, d + 0.14, 0.018), stone, [0, 0.045, 0], flat, 1, 0, "hewn"],
	[brick(w + 0.05, 0.07, d + 0.05, 0.018), stone, [0, 0.12, 0], flat, 1, 0, "hewn"],
	[brick(w - 0.04, h - 0.16, d - 0.04, 0.02), stone, [0, h / 2 + 0.02, 0], flat, 1, 0, "hewn"],
	[brick(w + 0.06, 0.06, d + 0.06, 0.018), stone, [0, h - 0.03, 0], flat, 1, 0, "hewn"],
	[brick(w - 0.1, 0.018, 0.018, 0), light, [0, h - 0.078, d / 2 - 0.004], flat, 1, 1.5],
	// The plate, held by four small bolts.
	[brick(w * 0.94, Math.min(0.36, h * 0.62), 0.02, 0.008), trim, [0, Math.max(0.2, h - 0.29), d / 2 - 0.006], flat, 1, 0, "metal"],
	[brick(w * 0.94 - 0.03, Math.min(0.36, h * 0.62) - 0.03, 0.02, 0.006), "#141a2e", [0, Math.max(0.2, h - 0.29), d / 2 - 0.002], flat, 1, 0, "enamel"],
];

/** A monitor. The picture lies at z = 0.012. */
export const monitor = (w, h, line) => [
	[brick(w + 0.07, h + 0.07, 0.045, 0.014), "#171a22", [0, 0, -0.018], flat, 1, 0, "plastic"],
	[brick(w + 0.02, h * 0.86, 0.075, 0.03), "#262b37", [0, 0, -0.065], flat, 1, 0, "plastic"],
	[brick(w * 0.56, h * 0.5, 0.05, 0.02), "#1d212b", [0, -h * 0.06, -0.115], flat, 1, 0, "plastic"],
	// The chin with a small lamp, and a bar of light that glows on what stands below.
	[brick(w + 0.07, 0.045, 0.05, 0.012), "#2c3240", [0, -h / 2 - 0.045, -0.018], flat, 1, 0, "metal"],
	[brick(w * 0.9, 0.014, 0.02, 0), line, [0, -h / 2 - 0.072, -0.02], flat, 1, 1.3],
	[brick(0.022, 0.007, 0.004, 0), "#8fe3b4", [w / 2 - 0.08, -h / 2 - 0.044, 0.009], flat, 1, 1.4],
	...around(9, (i) => [brick(w * 0.3, 0.008, 0.01, 0), "#0e1016", [0, h * 0.34 - i * 0.022, -0.1035], flat, 1, 0, "plastic"]),
];
/** The stand below a monitor that hangs `y` above the ground. */
export const monitorStand = (h, y) => [
	[post(0.045, 0.055, y, 16), "#8d95a5", [0, -y / 2 - 0.04, -0.17], flat, 1, 0, "metal"],
	[post(0.075, 0.075, 0.07, 16), "#3a4152", [0, -h * 0.36, -0.17], flat, 1, 0, "plastic"],
	[lathe([[0.001, 0], [0.36, 0], [0.37, 0.018], [0.33, 0.036], [0.09, 0.06], [0.062, 0.14], [0.001, 0.14]], 30), "#4b5264", [0, -y, -0.17], [0, 0, 0], [1, 1, 0.8], 0, "metal"],
	// Two cables that come down behind it.
	...[-1, 1].map((s) => [pill(0.011, y * 0.7, 6), "#14161d", [s * 0.065, -y * 0.55, -0.24], [0.02, 0, s * 0.02], 1, 0, "rubber"]),
];
/** Holds two monitors above each other, `gap` between their middles. */
export const rack = (w, gap, y) => [
	...[-1, 1].flatMap((s) => [
		[brick(0.06, gap + y + 0.5, 0.06, 0.01), "#59616f", [s * w * 0.3, (gap - y) / 2 + 0.2, -0.42], flat, 1, 0, "metal"],
		[brick(0.12, 0.05, 0.62, 0.012), "#3a4152", [s * w * 0.3, -y + 0.03, -0.42], flat, 1, 0, "metal"],
	]),
	...[0.15, gap / 2, gap].map((up) => [brick(w * 0.6, 0.045, 0.04, 0.008), "#59616f", [0, up, -0.42], flat, 1, 0, "metal"]),
	[brick(w * 0.62, 0.02, 0.02, 0.004), "#59616f", [0, -y / 2, -0.42], [0, 0, 0.42], 1, 0, "metal"],
];
/** A phone, large enough for the whole street. The picture lies at z = 0.012. */
export const handset = (w, h, line) => {
	const round = 0.17;
	return [
		[cut(plateShape(w + 0.13, h + 0.13, round), 0.07, 0.018, 7), "#8f96a3", [0, 0, -0.07], flat, 1, 0, "metal"],
		[cut(plateShape(w + 0.115, h + 0.115, round), 0.012, 0.004, 7), "#0b0d13", [0, 0, -0.012], flat, 1, 0, "glass"],
		...[[0.5, 0.26], [0.27, 0.16]].map(([up, long]) => [brick(0.02, long, 0.045, 0.008), "#a5acb8", [w / 2 + 0.092, h * (up - 0.18), -0.07], flat, 1, 0, "metal"]),
		[brick(0.02, 0.1, 0.045, 0.008), "#e0873f", [-w / 2 - 0.092, h * 0.34, -0.07], flat, 1, 0, "metal"],
		// The camera on the back, and a thin line of light around the feet.
		[brick(w * 0.42, w * 0.42, 0.05, 0.06), "#7c838f", [w * 0.2, h / 2 - w * 0.3, -0.13], flat, 1, 0, "metal"],
		...[[0.1, 0.22], [0.3, 0.38], [0.1, 0.38]].map(([x, y]) => [post(0.07, 0.07, 0.04, 18), "#11141b", [w * x, h / 2 - w * y, -0.16], [Math.PI / 2, 0, 0], 1, 0, "glass"]),
		[brick(w * 0.7, 0.016, 0.03, 0), line, [0, -h / 2 - 0.095, -0.05], flat, 1, 1.2],
	];
};
/** Two arms that hold a phone from below and behind. */
export const handsetStand = (w, h, y) => (y - h / 2 < 0.25 ? [] : [
	[brick(w * 0.6, 0.05, 0.16, 0.014), "#59616f", [0, -h / 2 - 0.13, -0.07], flat, 1, 0, "metal"],
	[post(0.05, 0.06, y - h / 2, 14), "#7d8595", [0, -h / 2 - 0.1 - (y - h / 2) / 2, -0.1], flat, 1, 0, "metal"],
	[lathe([[0.001, 0], [0.38, 0], [0.38, 0.03], [0.1, 0.07], [0.001, 0.07]], 28), "#4b5264", [0, -y, -0.1], flat, 1, 0, "metal"],
]);

/** Above the road nothing can stand, so there a phone hangs from the sky like the panels of a system design. */
export const handsetWires = (w, h) => [-1, 1].flatMap((s) => [
	[post(0.008, 0.008, 7, 5), "#59616f", [s * w * 0.3, h / 2 + 3.56, -0.07], flat, 1, 0, "metal"],
	[post(0.03, 0.03, 0.05, 10), "#7d8595", [s * w * 0.3, h / 2 + 0.085, -0.07], flat, 1, 0, "metal"],
]);

/** A beam of thin steel rods, `long` from `at` along `axis`, with `bays` crossed fields. */
export function truss(axis, long, size, bays, colour, [x, y, z]) {
	const upright = axis === "y";
	const half = size / 2;
	const step = long / bays;
	const lean = Math.atan2(size, step);
	const slant = Math.hypot(size, step);
	/** From along the beam, up and to the front, to where it is in the scene. */
	const spot = (along, a, b) => (upright ? [x + a, y + along, z + b] : [x + along, y + a, z + b]);
	const rod = (r, l, at, turn, ink = colour) => [post(r, r, l, 7), ink, at, turn, 1, 0, "metal"];
	const main = upright ? [0, 0, 0] : [0, 0, Math.PI / 2];
	return [
		...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(size * 0.075, long, spot(long / 2, a * half, b * half), main))),
		...around(bays, (i) => {
			const middle = (i + 0.5) * step;
			const way = i % 2 ? 1 : -1;
			return [
				// Front and back, then the two other sides.
				...[-1, 1].map((b) => rod(size * 0.04, slant, spot(middle, 0, b * half), upright ? [0, 0, way * lean] : [0, 0, Math.PI / 2 + way * lean])),
				...[-1, 1].map((a) => rod(size * 0.04, slant, spot(middle, a * half, 0), upright ? [way * lean, 0, 0] : [0, way * lean, Math.PI / 2])),
				...[-1, 1].map((b) => rod(size * 0.045, size, spot(i * step, 0, b * half), upright ? [0, 0, Math.PI / 2] : [0, 0, 0])),
			];
		}),
	];
}
