import { stand } from "../logos/stand.js";


/** The tools of one group, as their logos. They sleep on both sides of the road until the request rolls in. */
export function crowd(kit, group) {
	const { skills } = kit.data;
	const people = skills.map((skill, i) => {
		const row = Math.floor(i / 2);
		const side = i % 2 ? 1 : -1;
		// On wide screens the next pair stands further out, on phones further up, and a
		// third one further down the road. So nobody hides anybody.
		const spot = kit.phone ? [{ x: 1.95, z: 0.3, tall: 0.62 }, { x: 2.05, z: -1.7, tall: 2.12 }, { x: 1.9, z: -8.5, tall: 0.62 }][row] : { x: 2.12 + row * 1.76, z: 0.3 + row * 0.15, tall: 0.62 + row * 0.3 };
		const one = stand(kit, group, skill.id, { ...spot, x: side * spot.x, size: kit.phone ? 1.26 : 1.42, turn: -side * (0.24 + (kit.phone ? 0 : row * 0.08)), label: skill.name });
		one.row = row;
		one.id = skill.id;
		for (const part of [one.mark, one.base]) part.userData.id = skill.id;
		return one;
	});
	let focused = null;
	let visit = 0;

	return {
		people,
		targets: people.flatMap((one) => [one.mark, one.base]),
		click: ({ object }) => kit.poke(object.userData.id),
		/** Whoever got poked has the stage: the others turn their light down. */
		focus(one) {
			focused = one;
		},
		update(dt, ease, clock) {
			const { z } = kit.ball;
			visit = kit.near() ? visit + dt : 0;
			for (const one of people) {
				// One row after the other hears it coming.
				const awake = one.body.position.z + group.position.z > z - 2.4 || visit > 0.3 + one.row * 0.5 || one.mood > 0;
				if (awake && !one.awake) one.hop(1.6);
				one.awake = awake;
				one.update(dt, ease, clock);
				if (focused && one !== focused) one.mark.material.lit.value *= 0.55;
			}
		},
	};
}

crowd.view = { width: 3.05, height: 1.75, middle: 1.75, dock: 3.4, power: 34, wide: { width: 6.5, height: 1.55, middle: 1.5 } };
