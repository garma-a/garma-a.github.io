import { stand } from "../logos/stand.js";

/** The tech stack: the logos of one group after the other, on both sides of the road. They wake up when the request comes by. */
export function* tools(kit, group) {
	const { phone } = kit;
	const all = [];
	for (const [step, { tools }] of kit.data.steps.entries()) {
		for (const [i, [id, name]] of tools.entries()) {
			const side = i % 2 ? 1 : -1;
			const outer = i > 1;
			const spot = phone ? (outer ? { x: 2.28, z: 0.5, tall: 0.42 } : { x: 1.12, z: -1.7, tall: 0.95 }) : { x: outer ? 4.15 : 1.98, z: outer ? 0.1 : 0.3, tall: outer ? 0.95 : 0.62 };
			const one = stand(kit, group, id, { ...spot, x: side * spot.x, z: spot.z - step * kit.pace, size: phone ? 1.12 : 1.7, turn: -side * 0.24, label: name });
			one.at = spot.z - step * kit.pace;
			for (const part of [one.mark, one.base]) part.userData.one = one;
			all.push(one);
			yield;
		}
	}
	return {
		get along() {
			return Math.max(0, Math.min((kit.data.steps.length - 1) * kit.pace, kit.away() - (kit.eye.z - group.position.z)));
		},
		targets: all.flatMap((one) => [one.mark, one.base]),
		click: ({ object }) => object.userData.one.hop(3.4),
		update(dt, ease, clock) {
			const ball = kit.ball.z - group.position.z;
			const eye = kit.eye.z - group.position.z;
			for (const one of all) {
				if (one.at > eye || one.at < eye - 40) continue;
				const awake = one.at > ball - 5.5;
				if (awake && !one.awake) one.hop(1.8);
				one.awake = awake;
				one.update(dt, ease, clock);
			}
		},
	};
}

tools.view = { width: 2.95, height: 1.35, middle: 1.3, eye: 2, dock: 3.6, power: 50, lamp: [1.5, 6, 6], wide: { width: 5.7, height: 1.6, middle: 1.62 } };
