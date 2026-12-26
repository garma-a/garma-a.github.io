import { Group } from "three";
import { brick, mold, post } from "../worlds/mold.js";
import { screens } from "./parts/screens.js";

/** The projects begin here: a gate over the whole road that says so, and all four of them on screens behind it. */
export function chapter(kit, group) {
	const { phone, palette } = kit;
	const [half, top] = phone ? [2.75, 3.95] : [5.4, 4.15];
	kit.shop.put(
		group,
		mold([
			...[-1, 1].flatMap((s) => [
				[brick(0.3, top + 0.4, 0.3, 0.07), palette.frame, [s * half, top / 2, 0.4]],
				[brick(0.06, top - 0.3, 0.04, 0), s < 0 ? palette.line : palette.second, [s * half, top / 2 - 0.2, 0.57], [0, 0, 0], 1, 1.8],
				[post(0.4, 0.46, 0.16, 24), palette.metal, [s * half, 0.08, 0.4]],
			]),
			[brick(half * 2 + 0.7, phone ? 0.98 : 1.18, 0.34, 0.1), palette.frame, [0, top, 0.4]],
			[brick(half * 2 + 0.3, 0.05, 0.04, 0), palette.line, [0, top - (phone ? 0.42 : 0.52), 0.58], [0, 0, 0], 1, 1.6],
		])
	);
	const name = kit.sign("Projects", phone ? 3.7 : 4.6);
	name.position.set(0, top + 0.03, 0.6);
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
