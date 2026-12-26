import { Group, MathUtils, Mesh, SphereGeometry } from "three";
import { logo } from "../../logos/index.js";
import { database } from "../../logos/stand.js";
import { ball, brick, lathe, mold, post, ring } from "../../worlds/mold.js";

/* How a system is built, as blocks over the road: the logo of every part, what it does there, and
   lights that travel the way the data does. */

const shapes = {
	bell: mold(() => [
		[lathe([[0, 0.42], [0.1, 0.41], [0.2, 0.3], [0.25, 0.05], [0.3, -0.16], [0.4, -0.27], [0.4, -0.32], [0, -0.32]]), "#ffc93c"],
		[ball(0.09, 12, 8), "#ff9a3c", [0, -0.38, 0]],
		[ball(0.06, 10, 8), "#ffc93c", [0, 0.46, 0]],
	]),
	gear: mold(() => [
		[ring(0.27, 0.1, Math.PI * 2, 26), "#c9d3e2"],
		...Array.from({ length: 8 }, (_, i) => [brick(0.15, 0.17, 0.18, 0.02), "#c9d3e2", [Math.cos((i * Math.PI) / 4) * 0.4, Math.sin((i * Math.PI) / 4) * 0.4, 0], [0, 0, (i * Math.PI) / 4 - Math.PI / 2]]),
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
			kit.box(body, kit.darkMetal, w, h, 0.22, 0, 0, 0);
			for (const side of [-1, 1]) kit.box(body, kit.glow, w * 0.9, 0.03, 0.03, 0, (side * h) / 2, 0.11);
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
			text.position.set(0, -h * 0.35, 0.14);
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
	const mat = new Group();
	// On phones the card stands where this would lie.
	if (base && !phone) {
		mat.position.set(0, 0.24, 0.5);
		parent.add(mat);
		// It lies on the road like a doormat, so nothing has to go around it.
		const text = kit.sign(base, 3.6);
		text.position.y = 0.06;
		mat.add(text);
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
			mat.visible = gone > 0;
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
