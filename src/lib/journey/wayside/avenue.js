import { stand } from "../logos/stand.js";
import { talker } from "./manners.js";

const ROW = 4.6;

/** Logos on both sides of the road, in rows of two. */
export function avenue(kit, group, says, { logos, size = 1.7 }) {
	const rows = Math.ceil(logos.length / 2);
	const all = logos.map((name, i) => {
		const side = i % 2 ? 1 : -1;
		const row = Math.floor(i / 2);
		return stand(kit, group, name, { x: side * (2.1 + size * 0.42), z: ((rows - 1) / 2 - row) * ROW, size, turn: -side * 0.3, tall: 0.6 });
	});
	const talk = says && talker(kit, { body: all[0].body, height: all[0].height }, says, 9);
	return (clock, dt, gap) => {
		const ease = (speed) => 1 - Math.exp(-dt * speed);
		for (const one of all) {
			// `gap` counts from the middle of the group.
			const awake = gap + one.body.position.z * -1 < 11;
			if (awake && !one.awake) one.hop(2);
			one.awake = awake;
			one.update(dt, ease, clock);
		}
		talk?.(gap);
	};
}
