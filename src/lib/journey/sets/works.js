import { screens } from "./parts/screens.js";

/** Open source and smaller works: what others say about them, on four screens. */
export function works(kit, group) {
	const wall = screens(kit, group, kit.data.screens);
	return {
		targets: wall.faces,
		click: ({ object }) => kit.tell("screen", { url: object.userData.url }),
		update(dt, ease, clock) {
			wall.update(kit.eye.z - group.position.z - kit.away(), clock);
		},
	};
}

works.view = { width: 2.98, height: 1.95, middle: 2.1, eye: 2.1, dock: 4, power: 50, lamp: [1.5, 6.5, 7], loose: 1.22, wide: { width: 5.6, height: 2.05, middle: 2.12 } };
