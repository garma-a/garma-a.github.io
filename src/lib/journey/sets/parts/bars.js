import { Group } from "three";
import { mix } from "../../palettes.js";
import { brick, mold, post } from "../../worlds/mold.js";
import { around } from "./furniture.js";
import { framed, plinth } from "./signs.js";

const read = (n) => (n >= 1000 ? n.toLocaleString("en-US") : String(n));

/** Two columns next to the road: what it was, and what it is now. */
export function bars(kit, parent, { from, to, unit }) {
	const { phone, palette } = kit;
	const most = Math.max(from[1], to[1]);
	const [wide, high, x] = phone ? [1.15, 1.75, 1.5] : [1.25, 2.7, 1.95];
	const all = [from, to].map(([label, value], i) => {
		const side = i ? 1 : -1;
		const body = new Group();
		body.position.set(side * x, phone ? 0.62 : 0, 0.4);
		parent.add(body);
		kit.shop.put(body, mold([
			...plinth(wide + 0.3, 0.42, 1.04, { stone: mix(palette.dark, "#8a8c98", 0.42), trim: mix(palette.metal, "#c9a86a", 0.6), light: palette.line }),
			// Two rails with marks, so the height can be read.
			...[-1, 1].flatMap((s) => [
				[post(0.02, 0.02, high + 0.12, 10), "#aab2bf", [s * (wide / 2 + 0.07), 0.42 + high / 2, 0.24], [0, 0, 0], 1, 0, "metal"],
				...around(11, (k) => [brick(k % 5 ? 0.05 : 0.1, 0.012, 0.012, 0), k % 5 ? "#aab2bf" : "#f2ead8", [s * (wide / 2 + 0.07), 0.44 + (k / 10) * high, 0.262], [0, 0, 0], 1, 0, "metal"]),
			]),
		]));
		const name = kit.sign(label, wide + 0.3);
		name.position.set(0, 0.2, 0.545);
		body.add(name);
		const column = kit.shop.put(body, mold([[brick(wide, 1, 0.7, 0.02), i ? palette.key : palette.metal, [0, 0.5, 0], [0, 0, 0], 1, 0, "enamel"], [brick(wide + 0.02, 0.03, 0.72, 0), i ? palette.line : palette.second, [0, 1, 0], [0, 0, 0], 1, 1.4]]), 0, 0.42, 0);
		const number = new Group();
		const digits = kit.sign(read(value), i ? 1.6 : 1.4);
		digits.position.z = 0.08;
		number.add(digits);
		kit.shop.put(number, mold(framed(wide - 0.08, 0.38, { frame: palette.metal, face: palette.card, edge: 0.045, deep: 0.07 })));
		body.add(number);
		return { column, number, tall: Math.max(0.12, (value / most) * high), grown: 0 };
	});
	const what = new Group();
	const words = kit.sign(unit, phone ? 2.9 : 3.3);
	words.position.z = 0.08;
	what.add(words);
	kit.shop.put(what, mold([
		...framed(phone ? 3.1 : 3.6, 0.42, { frame: palette.metal, face: palette.card, edge: 0.05, deep: 0.08 }),
		...[-1, 1].map((s) => [post(0.009, 0.009, 5, 6), "#5a6172", [s * 1.2, 2.7, -0.03], [0, 0, 0], 1, 0, "metal"]),
	]));
	what.position.set(0, phone ? 3.72 : 3.95, -0.1);
	what.visible = false;
	parent.add(what);
	return {
		update(left, clock, ease) {
			// From far away it would float in front of what comes before it.
			what.visible = left < 5;
			all.forEach((one, i) => {
				one.grown += ((left < 3.5 ? 1 : 0) - one.grown) * ease(2.6 - i * 0.7);
				const h = Math.max(0.02, one.tall * one.grown);
				one.column.scale.y = h;
				one.number.position.set(0, 0.42 + h + 0.27, 0.3);
			});
		},
	};
}
