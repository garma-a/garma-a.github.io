import { Group, MathUtils, Mesh, SphereGeometry } from "three";
import { logo } from "../../logos/index.js";
import { database } from "../../logos/stand.js";
import { mix } from "../../palettes.js";
import { HALF } from "../../road.js";
import { ball, brick, cut, lathe, mold, pill, plateShape, post, ring } from "../../worlds/mold.js";
import { around } from "./furniture.js";
import { bolts } from "./signs.js";

/* How a system is built, as overhead road signs: a steel gantry over the kerbs, boards bolted
   to the beam, the logo of every part, and lights that travel the way the data does. */

const flat = [0, 0, 0];

const shapes = {
	bell: mold(() => [
		[lathe([[0.001, -0.27], [0.33, -0.3], [0.4, -0.32], [0.41, -0.29], [0.4, -0.26], [0.32, -0.17], [0.27, 0.02], [0.22, 0.25], [0.15, 0.36], [0.07, 0.41], [0.001, 0.42]], 34), "#d9a53c", [0, 0, 0], [0, 0, 0], 1, 0, "gold"],
		[ring(0.33, 0.014, Math.PI * 2, 34, 6), "#b8842a", [0, -0.2, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
		[ball(0.075, 14, 10), "#a8702a", [0, -0.35, 0], [0, 0, 0], 1, 0, "gold"],
		[ring(0.05, 0.02, Math.PI * 2, 18, 8), "#d9a53c", [0, 0.46, 0], [0, 0, 0], 1, 0, "gold"],
	]),
	gear: mold(() => [
		[ring(0.27, 0.1, Math.PI * 2, 34, 10), "#c3cad6", [0, 0, 0], [0, 0, 0], [1, 1, 0.9], 0, "enamel"],
		...Array.from({ length: 8 }, (_, i) => [brick(0.15, 0.17, 0.18, 0.02), "#c9d3e2", [Math.cos((i * Math.PI) / 4) * 0.4, Math.sin((i * Math.PI) / 4) * 0.4, 0], [0, 0, (i * Math.PI) / 4 - Math.PI / 2], 1, 0, "enamel"]),
	]),
	code: mold(() => [
		...[-1, 1].flatMap((s) => [-1, 1].map((t) => [brick(0.36, 0.09, 0.12, 0.03), "#ffffff", [s * 0.36, t * 0.11, 0], [0, 0, s * t * -0.75]])),
		[brick(0.09, 0.62, 0.12, 0.03), "#ff8a6a", [0, 0, 0], [0, 0, -0.25]],
	]),
};

/** A painted aluminium board with a rounded white line, bolts, and a back rib. Front at z = 0. */
const board = (w, h, face) => [
	[cut(plateShape(w + 0.1, h + 0.1, 0.11), 0.07, 0.012, 8), "#d8d4cc", [0, 0, -0.04], flat, 1, 0, "enamel"],
	[cut(plateShape(w + 0.02, h + 0.02, 0.09), 0.018, 0.004, 8), "#f3f1ea", [0, 0, 0.012], flat, 1, 0, "enamel"],
	[cut(plateShape(w - 0.08, h - 0.08, 0.07), 0.02, 0.004, 8), face, [0, 0, 0.028], flat, 1, 0, "enamel"],
	...bolts(w - 0.04, h - 0.04, 0.046, 0.016),
	[brick(w * 0.72, 0.04, 0.04, 0.008), "#6a6e72", [0, h * 0.28, -0.08], flat, 1, 0, "metal"],
	[brick(w * 0.72, 0.04, 0.04, 0.008), "#6a6e72", [0, -h * 0.28, -0.08], flat, 1, 0, "metal"],
];

/** Two posts at the kerbs, a beam at 5.2 m, lamps above the boards. */
const gantry = (phone, lamp) => {
	const kerb = HALF + (phone ? 0.18 : 0.28);
	const beam = 5.2;
	const steel = "#6a7076";
	const dark = "#3a3f44";
	const bags = phone ? 2 : 3;
	return mold([
		...[-1, 1].flatMap((s) => [
			[brick(0.58, 0.12, 0.58, 0.016), "#8d8982", [s * kerb, 0.06, 0], flat, 1, 0, "concrete"],
			[brick(0.38, 0.032, 0.38, 0.006), steel, [s * kerb, 0.136, 0], flat, 1, 0, "metal"],
			...[-1, 1].flatMap((a) => [-1, 1].map((b) => [post(0.018, 0.018, 0.05, 6), "#c8ccd0", [s * kerb + a * 0.13, 0.16, b * 0.13], flat, 1, 0, "metal"])),
			[post(0.085, 0.095, beam - 0.14, 16), steel, [s * kerb, (beam - 0.14) / 2 + 0.14, 0], flat, 1, 0, "metal"],
			[brick(0.24, 0.12, 0.24, 0.016), dark, [s * kerb, beam, 0], flat, 1, 0, "metal"],
			...around(bags, (i) => [brick(0.4, 0.16, 0.24, 0.04), i % 2 ? "#c4bfb4" : "#aea89c", [s * (kerb + 0.06), 0.14 + i * 0.145, 0.4], [0.05 * (i - 1), s * 0.18, 0.08 * (i % 2)], 1, 0, "cloth"]),
			...around(bags, (i) => [brick(0.36, 0.15, 0.22, 0.038), i % 2 ? "#b7b1a6" : "#c8c2b6", [s * (kerb - 0.08), 0.13 + i * 0.14, 0.42], [-0.04 * i, s * -0.14, 0.05], 1, 0, "cloth"]),
		]),
		[brick(kerb * 2 + 0.2, 0.1, 0.1, 0.014), steel, [0, beam + 0.08, 0.06], flat, 1, 0, "metal"],
		[brick(kerb * 2 + 0.2, 0.1, 0.1, 0.014), steel, [0, beam - 0.08, 0.06], flat, 1, 0, "metal"],
		[brick(kerb * 2 + 0.2, 0.1, 0.1, 0.014), steel, [0, beam + 0.08, -0.06], flat, 1, 0, "metal"],
		[brick(kerb * 2 + 0.2, 0.1, 0.1, 0.014), steel, [0, beam - 0.08, -0.06], flat, 1, 0, "metal"],
		...around(phone ? 8 : 14, (i, _, n = phone ? 8 : 14) => {
			const x = ((i + 0.5) / n - 0.5) * kerb * 1.92;
			const lean = i % 2 ? 0.72 : -0.72;
			return [
				[post(0.022, 0.022, 0.24, 6), dark, [x, beam, 0.06], [0, 0, lean], 1, 0, "metal"],
				[post(0.022, 0.022, 0.24, 6), dark, [x, beam, -0.06], [0, 0, lean], 1, 0, "metal"],
			];
		}),
		...around(phone ? 5 : 9, (i, _, n = phone ? 5 : 9) => {
			const x = ((i + 0.5) / n - 0.5) * kerb * 1.7;
			return [post(0.012, 0.012, 0.04, 6), "#c5c8cc", [x, beam - 0.08, 0.12], [Math.PI / 2, 0, 0], 1, 0, "metal"];
		}),
		...around(phone ? 4 : 7, (i, _, n = phone ? 4 : 7) => {
			const x = ((i + 0.5) / n - 0.5) * kerb * 1.55;
			return [
				[brick(0.05, 0.05, 0.22, 0.01), dark, [x, beam - 0.16, 0.14], flat, 1, 0, "metal"],
				[post(0.018, 0.018, 0.18, 8), dark, [x, beam - 0.28, 0.24], [0.7, 0, 0], 1, 0, "metal"],
				[lathe([[0.14, -0.06], [0.15, -0.04], [0.055, 0.05], [0.001, 0.058]], 16), dark, [x, beam - 0.36, 0.32], [-0.95, 0, 0], 1, 0, "enamel"],
				[lathe([[0.001, -0.048], [0.055, -0.05], [0.11, -0.068]], 14), lamp, [x, beam - 0.36, 0.32], [Math.PI - 0.95, 0, 0], 1, 1.8],
			];
		}),
		[pill(0.016, beam - 0.5, 6), "#1a1c20", [kerb + 0.06, (beam - 0.5) / 2 + 0.22, 0.12], flat, 1, 0, "rubber"],
		[brick(0.1, 0.12, 0.07, 0.012), "#4a4e52", [kerb + 0.06, 1.15, 0.12], flat, 1, 0, "plastic"],
	]);
};

export function diagram(kit, parent, { base, nodes, links }) {
	const { phone } = kit;
	const [far, up] = phone ? [2.02, 0.84] : [4.1, 0.98];
	const top = phone ? 2.98 : 3.2;
	const spots = { left: [-far, top], right: [far, top], middle: [0, top - up], "low left": [-far, top - up * 2], "low right": [far, top - up * 2] };
	const [w, h] = phone ? [1.62, 1.42] : [2.05, 1.66];
	const { line } = kit.palette;
	const face = "#3d4642";
	// Behind the boards, so that no post stands in front of a word.
	kit.shop.put(parent, gantry(phone, mix(line, "#fff2dc", 0.55)), 0, 0, -0.21);
	const all = Object.fromEntries(
		Object.entries(nodes).map(([id, [name, label, where]]) => {
			const [x, y] = spots[where];
			const body = new Group();
			body.position.set(x, y, 0);
			parent.add(body);
			const hang = Math.max(0.18, 5.2 - (y + h / 2) - 0.08);
			kit.shop.put(body, mold([
				...board(w, h, face),
				[brick(w - 0.28, 0.014, 0.014, 0), mix(line, "#ffffff", 0.35), [0, -h * 0.17, 0.05], [0, 0, 0], 1, 1.1],
				[brick(w * 0.72, 0.045, 0.045, 0.008), "#6a7076", [0, h / 2 + 0.07, -0.05], flat, 1, 0, "metal"],
				...(hang > 1.1 ? [[brick(w * 0.68, 0.035, 0.035, 0.006), "#5a6066", [0, h / 2 + hang * 0.48, -0.05], flat, 1, 0, "metal"]] : []),
				...[-1, 1].flatMap((s) => [
					[post(0.034, 0.034, hang, 10), "#6a7076", [s * w * 0.32, h / 2 + hang / 2, -0.05], flat, 1, 0, "metal"],
					[brick(0.14, 0.055, 0.1, 0.01), "#8a8e92", [s * w * 0.32, h / 2 + 0.04, -0.03], flat, 1, 0, "metal"],
					[brick(0.16, 0.06, 0.12, 0.012), "#5a6066", [s * w * 0.32, 5.2 - y, -0.03], flat, 1, 0, "metal"],
					[post(0.016, 0.016, 0.05, 6), "#c5c8cc", [s * w * 0.32, 5.2 - y, 0.05], [Math.PI / 2, 0, 0], 1, 0, "metal"],
					[post(0.014, 0.014, 0.04, 6), "#c5c8cc", [s * w * 0.32, h / 2 + 0.04, 0.04], [Math.PI / 2, 0, 0], 1, 0, "metal"],
				]),
			]));
			const size = h * 0.55;
			const at = h * 0.14;
			let mark;
			if (shapes[name]) mark = kit.shop.put(body, shapes[name], 0, at, 0.26, 0, size);
			else {
				const paint = kit.shop.brand(0.62);
				mark = new Mesh((name === "sql" ? database() : logo(name)).matte, paint);
				mark.position.set(0, at, 0.26);
				mark.scale.setScalar(size);
				body.add(mark);
			}
			const text = kit.sign(label, w * 0.96);
			text.position.set(0, -h * 0.34, 0.125);
			body.add(text);
			return [id, { body, mark, x, y, pop: 0 }];
		})
	);
	const ways = links.map(([a, b], i) => {
		const [from, to] = [all[a], all[b]];
		const [dx, dy] = [to.x - from.x, to.y - from.y];
		const wire = kit.box(parent, kit.metal, Math.hypot(dx, dy), 0.06, 0.05, (from.x + to.x) / 2, (from.y + to.y) / 2, -0.12);
		wire.rotation.z = Math.atan2(dy, dx);
		const dots = [0, 1].map(() => {
			const dot = new Mesh(new SphereGeometry(phone ? 0.075 : 0.085, 12, 8), kit.glow);
			parent.add(dot);
			return dot;
		});
		return { from, to, wire, dots, i };
	});
	if (base && !phone) {
		const middle = Object.values(all).reduce((best, one) => (Math.abs(one.x) < Math.abs(best.x) ? one : best));
		const [wide, down] = [2.9, -h / 2 - 0.36];
		kit.shop.put(middle.body, mold([
			...board(wide, 0.34, face).map(([shape, ink, [px, py, pz], ...rest]) => [shape, ink, [px, py + down, pz], ...rest]),
			...[-1, 1].flatMap((s) => [
				[post(0.022, 0.022, 0.28, 8), "#6a7076", [s * wide * 0.32, -h / 2 - 0.08, -0.04], flat, 1, 0, "metal"],
				[brick(0.1, 0.04, 0.08, 0.008), "#8a8e92", [s * wide * 0.32, -h / 2 + 0.02, -0.03], flat, 1, 0, "metal"],
			]),
		]));
		const text = kit.sign(base, wide * 0.94);
		text.position.set(0, down - 0.02, 0.085);
		middle.body.add(text);
	}
	return {
		update(left, clock, ease) {
			const here = left < 7 && left > -7;
			Object.values(all).forEach((one, i) => {
				one.pop += ((here ? 1 : 0) - one.pop) * ease(here ? 5 - i * 0.6 : 5);
				const side = Math.sign(one.x);
				const go = MathUtils.smoothstep(-left, 0.8, 5);
				one.body.position.set(one.x + side * go * 2.2, one.y + (1 - one.pop) * 0.5 + (side ? 0 : go * 3.4), 0);
				one.body.scale.setScalar(0.75 + one.pop * 0.25);
				one.mark.rotation.y = Math.sin(clock * 0.9 + i) * 0.08 + kit.pointer.sx * 0.4;
			});
			const gone = 1 - MathUtils.smoothstep(-left, 0.4, 2);
			for (const { from, to, wire, dots, i } of ways) {
				wire.visible = gone > 0;
				wire.scale.y = 0.06 * gone;
				dots.forEach((dot, k) => {
					const t = (clock * 0.42 + k / 2 + i * 0.23) % 1;
					dot.position.set(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, -0.06);
					dot.visible = left > -1 && left < 14;
				});
			}
		},
	};
}
