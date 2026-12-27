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
		const steel = "#6f7376";
		// A frame of steel angles that shows how high it could get, with a scale on its front.
		kit.shop.put(body, mold([
			...plinth(wide + 0.3, 0.42, 1.04, { stone: "#8b8984", trim: "#5d6063", light: palette.line }),
			...[-1, 1].flatMap((s) => [
				...[-0.36, 0.36].flatMap((z) => [
					[brick(0.05, high + 0.1, 0.012, 0.002), steel, [s * (wide / 2 + 0.045), 0.42 + high / 2, z], [0, 0, 0], 1, 0, "metal"],
					[brick(0.012, high + 0.1, 0.05, 0.002), steel, [s * (wide / 2 + 0.066), 0.42 + high / 2, z - Math.sign(z) * 0.02], [0, 0, 0], 1, 0, "metal"],
					[brick(0.14, 0.014, 0.12, 0.003), "#54585b", [s * (wide / 2 + 0.06), 0.43, z], [0, 0, 0], 1, 0, "metal"],
					[post(0.011, 0.011, 0.03, 6), "#a9adaf", [s * (wide / 2 + 0.1), 0.44, z], [0, 0, 0], 1, 0, "metal"],
				]),
				[brick(0.012, 0.045, 0.72, 0.002), steel, [s * (wide / 2 + 0.066), 0.45 + high, 0], [0, 0, 0], 1, 0, "metal"],
				...around(11, (k) => [brick(k % 5 ? 0.035 : 0.06, 0.01, 0.008, 0), "#e9e4d6", [s * (wide / 2 + 0.045), 0.44 + (k / 10) * high, 0.37], [0, 0, 0], 1, 0, "paper"]),
			]),
			[brick(wide + 0.14, 0.045, 0.012, 0.002), steel, [0, 0.45 + high, -0.36], [0, 0, 0], 1, 0, "metal"],
		]));
		const name = kit.sign(label, wide + 0.3);
		name.position.set(0, 0.2, 0.545);
		body.add(name);
		// It fills up with boards of coloured sheet metal, one row on the other.
		const ink = i ? mix(palette.key, "#77706a", 0.3) : "#85878a";
		const rows = 12;
		const column = kit.shop.put(body, mold([
			[brick(wide - 0.05, 1, 0.6, 0), mix(ink, "#1b1c1e", 0.6), [0, 0.5, 0], [0, 0, 0], 1, 0, "metal"],
			...around(rows, (k) => [brick(wide, 0.94 / rows, 0.68, 0), mix(ink, k % 3 ? "#3a3a3a" : "#e8e4da", 0.06), [0, (k + 0.5) / rows, 0], [0, 0, 0], 1, 0, "plastic"]),
			[brick(wide + 0.02, 0.02, 0.7, 0), i ? palette.line : "#c9ccce", [0, 1, 0], [0, 0, 0], 1, i ? 1.1 : 0, "metal"],
		]), 0, 0.42, 0);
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
	]));
	// Two poles carry the sign. They stand behind the columns.
	const reach = x + wide / 2 + (phone ? 0.02 : 0.32);
	const sill = phone ? 3.72 : 3.95;
	kit.shop.put(parent, mold([
		...[-1, 1].flatMap((s) => [
			[brick(0.42, 0.14, 0.42, 0.02), "#8b8984", [s * reach, 0.07, -0.3], [0, 0, 0], 1, 0, "concrete"],
			[post(0.045, 0.05, sill + 0.3, 12), "#6f7376", [s * reach, (sill + 0.3) / 2 + 0.1, -0.3], [0, 0, 0], 1, 0, "metal"],
			[post(0.058, 0.058, 0.03, 12), "#54585b", [s * reach, sill + 0.41, -0.3], [0, 0, 0], 1, 0, "metal"],
		]),
		...[-0.13, 0.13].map((y) => [brick(reach * 2, 0.05, 0.05, 0.008), "#6f7376", [0, sill + y, -0.22], [0, 0, 0], 1, 0, "metal"]),
	]));
	what.position.set(0, sill, -0.1);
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
