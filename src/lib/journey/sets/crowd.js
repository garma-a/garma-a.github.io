const ROW = 2.1;
const STEP = 1.2;

/** The services of one group. They sleep on both sides of the road until the request rolls by. */
export function crowd(kit, group) {
	const { skills } = kit.data;
	const rows = Math.ceil(skills.length / 2);
	const people = skills.map((skill, i) => {
		const row = Math.floor(i / 2);
		const side = i % 2 ? 1 : -1;
		const z = ((rows - 1) / 2 - row) * ROW;
		const height = 1.4 + kit.seeded(group.position.z + row * 3 + side) * 0.5;
		// The second row stands on a step, so every face can be seen from the road.
		const one = kit.creature(group, skill.name, side * (2.02 + row * 0.36), z, height, 0, row * STEP);
		one.look = -side;
		one.id = one.shell.userData.id = skill.id;
		return one;
	});
	let focused = null;

	return {
		people,
		targets: people.map((c) => c.shell),
		click: ({ object }) => kit.poke(object.userData.id),
		/** Whoever got poked has the stage: the one in front ducks out of the way. */
		focus(one) {
			focused = one;
		},
		update(dt, ease, clock) {
			const { x, z } = kit.ball;
			for (const c of people) {
				const [ownX, ownZ] = [c.body.position.x + group.position.x, c.body.position.z + group.position.z];
				const awake = ownZ > z - 2.4 || c.mood > 0;
				if (awake && !c.awake) kit.hop(c, 2.4 + c.seed);
				c.awake = awake;
				c.hiding = focused !== null && c !== focused && c.body.position.z > focused.body.position.z && Math.abs(c.body.position.x - focused.body.position.x) < 1.2;
				const warm = Math.max(0, 1 - Math.hypot(ownX - x, ownZ - z) / 5);
				c.lit += ((awake ? Math.max(warm, 0.2) : warm) - c.lit) * ease(7);
				c.bar.material.color.copy(kit.asleep).lerp(kit.hot, Math.min(1, c.lit * 1.4));
				kit.move(c, dt, ease, clock);
			}
		},
	};
}

crowd.view = { width: 3.05, height: 1.75, middle: 1.55, dock: 3.4 };
