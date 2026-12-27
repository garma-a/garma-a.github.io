import { Group, MathUtils, Mesh, SphereGeometry } from "three";
import { logo } from "../../logos/index.js";
import { database } from "../../logos/stand.js";
import { mix } from "../../palettes.js";
import { ball, brick, lathe, mold, post, ring } from "../../worlds/mold.js";
import { framed } from "./signs.js";

/* How a system is built, as blocks over the road: the logo of every part, what it does there, and
   lights that travel the way the data does. */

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

export function diagram(kit, parent, { base, nodes, links }) {
	const { phone } = kit;
	const [far, up] = phone ? [2.02, 0.84] : [4.1, 0.98];
	const top = phone ? 2.98 : 3.2;
	const spots = { left: [-far, top], right: [far, top], middle: [0, top - up], "low left": [-far, top - up * 2], "low right": [far, top - up * 2] };
	const [w, h] = phone ? [1.62, 1.42] : [2.05, 1.66];
	const all = Object.fromEntries(
		Object.entries(nodes).map(([id, [name, label, where]]) => {
			const [x, y] = spots[where];
			const body = new Group();
			body.position.set(x, y, 0);
			parent.add(body);
			// A lit panel in a steel frame. It hangs from two cables that go up into the dark.
			const { card, metal, line } = kit.palette;
			const panel = framed(w - 0.14, h - 0.14, { frame: mix(metal, "#8a8fa0", 0.25), face: mix(card, metal, 0.12), edge: 0.07, deep: 0.16 }).map(([shape, ink, [px, py, pz], ...rest]) => [shape, ink, [px, py, pz + 0.1], ...rest]);
			kit.shop.put(body, mold([
				...panel,
				[brick(w - 0.24, 0.016, 0.016, 0), line, [0, -h * 0.17, 0.102], [0, 0, 0], 1, 1.1],
				...[-1, 1].flatMap((s) => [
					[post(0.0085, 0.0085, 6, 6), "#5a6172", [s * w * 0.36, h / 2 + 3, 0], [0, 0, 0], 1, 0, "metal"],
					[ring(0.035, 0.01, Math.PI * 2, 12, 6), "#aab2bf", [s * w * 0.36, h / 2 + 0.03, 0], [0, 0, 0], 1, 0, "metal"],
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
	// Where all of it runs: a plate that hangs from the panel in the middle. On phones the card says it.
	if (base && !phone) {
		const middle = Object.values(all).reduce((best, one) => (Math.abs(one.x) < Math.abs(best.x) ? one : best));
		const { card, metal } = kit.palette;
		const [wide, down] = [2.9, -h / 2 - 0.36];
		kit.shop.put(middle.body, mold([
			...framed(wide, 0.34, { frame: mix(metal, "#8a8fa0", 0.25), face: mix(card, metal, 0.12), edge: 0.05, deep: 0.1 }).map(([shape, ink, [px, py, pz], ...rest]) => [shape, ink, [px, py + down, pz + 0.06], ...rest]),
			...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => [ring(0.028, 0.008, Math.PI * 2, 12, 6), "#aab2bf", [s * w * 0.36, -h / 2 - 0.03 - k * 0.045, 0.02], [0, (k * Math.PI) / 2, 0], 1, 0, "metal"])),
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
				// The one in the middle makes room for the visitor by going up.
				const go = MathUtils.smoothstep(-left, 0.8, 5);
				one.body.position.set(one.x + side * go * 2.2, one.y + (1 - one.pop) * 0.5 + (side ? 0 : go * 3.4) + Math.sin(clock * 1.1 + i * 1.9) * 0.03, 0);
				one.body.scale.setScalar(0.75 + one.pop * 0.25);
				one.mark.rotation.y = Math.sin(clock * 0.9 + i) * 0.25 + kit.pointer.sx * 0.5;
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
