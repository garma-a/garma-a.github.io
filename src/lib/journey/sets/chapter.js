import { Group } from "three";
import { mix } from "../palettes.js";
import { brick, lathe, mold, post } from "../worlds/mold.js";
import { screens } from "./parts/screens.js";
import { marquee, truss } from "./parts/signs.js";

/** The projects begin here: a stage over the whole road that says so, and all four of them on screens behind it. */
export function chapter(kit, group) {
	const { phone, palette } = kit;
	const [half, top] = phone ? [2.75, 3.95] : [5.4, 4.15];
	const steel = mix(palette.frame, palette.metal, 0.4);
	const [w, h] = [phone ? 4.3 : 6, phone ? 0.86 : 1];
	kit.shop.put(
		group,
		mold([
			// A stage like at a fair: two towers of steel rods, a beam between them, and lamps that look down.
			...[-1, 1].flatMap((s) => [
				...truss("y", top + 0.3, 0.34, 10, steel, [s * half, 0.12, 0.3]),
				[brick(0.8, 0.14, 0.8, 0.02), "#8b8784", [s * half, 0.07, 0.3], [0, 0, 0], 1, 0, "hewn"],
				[brick(0.46, 0.05, 0.46, 0.01), steel, [s * half, top + 0.44, 0.3], [0, 0, 0], 1, 0, "enamel"],
				[brick(0.03, top - 1.1, 0.03, 0), s < 0 ? palette.line : palette.second, [s * half, top / 2 - 0.1, 0.52], [0, 0, 0], 1, 1.5],
			]),
			...truss("x", half * 2 - 0.3, 0.4, phone ? 14 : 24, steel, [-half + 0.15, top, 0.3]),
			...marquee(w, h, top, 0.58, { frame: mix(palette.metal, "#e8e2d6", 0.24), face: palette.card, lamp: mix(palette.line, "#fff2dc", 0.6) }),
			...(phone ? [] : [-1, 1].flatMap((s) => [0, 1].flatMap((i) => {
				const x = s * (3.55 + i * 0.75);
				return [
					[post(0.018, 0.018, 0.2, 8), "#20232e", [x, top - 0.28, 0.4], [0, 0, 0], 1, 0, "metal"],
					[lathe([[0.001, 0.11], [0.05, 0.1], [0.075, 0.05], [0.1, -0.1], [0.092, -0.1], [0.001, -0.06]], 18), "#20232e", [x, top - 0.45, 0.4], [-0.45, 0, 0], 1, 0, "plastic"],
					[post(0.08, 0.08, 0.01, 18), mix(i ? palette.line : palette.second, "#ffffff", 0.55), [x, top - 0.525, 0.436], [-0.45, 0, 0], 1, 1.7],
				];
			}))),
		])
	);
	const name = kit.sign("Projects", phone ? 3.7 : 4.6);
	name.position.set(0, top - 0.02, 0.62);
	group.add(name);

	const wall = new Group();
	wall.position.y = phone ? -0.35 : -0.42;
	group.add(wall);
	const rows = screens(kit, wall, kit.data.screens, { room: true });
	return {
		targets: rows.faces,
		click: ({ object }) => kit.tell("go", { index: kit.data.screens.indexOf(object.userData.url) }),
		update(dt, ease, clock) {
			rows.update(kit.eye.z - group.position.z - kit.away(), clock);
		},
	};
}

chapter.view = { width: 3.05, height: 2.15, middle: 2.3, eye: 2.2, dock: 4, power: 60, lamp: [1.5, 6.5, 7], loose: 1.3, wide: { width: 6, height: 2.4, middle: 2.4 } };
