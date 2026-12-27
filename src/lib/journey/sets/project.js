import { Group } from "three";
import { bars } from "./parts/bars.js";
import { diagram } from "./parts/diagram.js";
import { scenes } from "./parts/scenes.js";
import { screens } from "./parts/screens.js";

/**
 * A project: one part of the road for every step on its card. First people who work with it, then
 * its screens on both sides, then how the system is built, and in the end what came out of it.
 */
export function* project(kit, group) {
	const parts = [];
	for (const [i, step] of kit.data.steps.entries()) {
		const spot = new Group();
		spot.position.z = -i * kit.pace;
		group.add(spot);
		const all = [];
		const faces = [];
		// On phones the columns need all the room, and these screens stood here before.
		if (step.screens && !(step.bars && kit.phone)) {
			const wall = screens(kit, spot, step.screens, { high: Boolean(step.scene), aside: Boolean(step.bars) });
			all.push(wall.update);
			faces.push(...wall.faces);
			yield;
		}
		if (step.design) all.push(diagram(kit, spot, step.design).update);
		if (step.bars) all.push(bars(kit, spot, step.bars).update);
		if (step.scene) {
			const act = yield* scenes[step.scene](kit, spot);
			all.push((left, clock, ease, dt) => act(clock, dt));
		}
		kit.shop.settle(spot);
		parts.push({ spot, all, faces, z: spot.position.z, step: i });
		yield;
	}
	return {
		get along() {
			return Math.max(0, Math.min(-parts.at(-1).z, kit.away() - (kit.eye.z - group.position.z)));
		},
		targets: parts.flatMap(({ faces }) => faces),
		click: ({ object }) => kit.tell("screen", { url: object.userData.url }),
		update(dt, ease, clock) {
			const eye = kit.eye.z - group.position.z;
			for (const { spot, all, z } of parts) {
				const left = eye - z - kit.away();
				// What is right next to the camera would only be in the way.
				spot.visible = left < 34 && left > -7.5;
				if (!spot.visible) continue;
				for (const update of all) update(left, clock, ease, dt);
			}
		},
	};
}

project.view = { width: 2.98, height: 1.95, middle: 2.05, eye: 2.1, dock: 4.2, power: 70, lamp: [1.5, 6.5, 7], loose: 1.22, wide: { width: 6.1, height: 2.05, middle: 2.12 } };
