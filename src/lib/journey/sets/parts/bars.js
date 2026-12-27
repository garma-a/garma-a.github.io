import { Group } from "three";
import { brick, mold } from "../../worlds/mold.js";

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
		kit.box(body, kit.darkMetal, wide + 0.36, 0.42, 1.1, 0, 0.21, 0);
		const name = kit.sign(label, wide + 0.3);
		name.position.set(0, 0.22, 0.57);
		body.add(name);
		const column = kit.shop.put(body, mold([[brick(wide, 1, 0.7, 0.04), i ? palette.key : palette.metal, [0, 0.5, 0]], [brick(wide + 0.02, 0.03, 0.72, 0), i ? palette.line : palette.second, [0, 1, 0], [0, 0, 0], 1, 1.4]]), 0, 0.42, 0);
		const number = new Group();
		const digits = kit.sign(read(value), i ? 1.6 : 1.4);
		digits.position.z = 0.08;
		number.add(digits);
		kit.box(number, kit.darkMetal, wide, 0.46, 0.1, 0, 0, 0);
		body.add(number);
		return { column, number, tall: Math.max(0.12, (value / most) * high), grown: 0 };
	});
	const what = new Group();
	const words = kit.sign(unit, phone ? 2.9 : 3.3);
	words.position.z = 0.08;
	what.add(words);
	kit.box(what, kit.darkMetal, phone ? 3.2 : 3.7, 0.5, 0.1, 0, 0, 0);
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
