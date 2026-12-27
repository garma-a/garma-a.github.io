import { Mesh, MeshBasicMaterial } from "three";
import { person } from "./people.js";

/**
 * Somebody with feelings, for the places where a visitor plays: `joy`, `mood` (angry) and `fear` are
 * seconds that are left of a feeling, and `waits` lets them look around impatiently.
 */
export function actor(kit, parent, looks) {
	const one = person(kit, parent, looks);
	const { y: ground } = one.root.position;
	const { x: home } = one.root.position;
	// Easier to hit than fingers and ears.
	const reach = new Mesh(kit.cube, new MeshBasicMaterial({ visible: false }));
	reach.scale.set(0.8, 2, 0.6);
	reach.position.y = 1;
	one.root.add(reach);
	const now = { joy: 0, mood: 0, fear: 0, wait: 0 };
	let up = 0;
	let speed = 0;
	const feels = {
		person: one, reach, joy: 0, mood: 0, fear: 0, waits: false,
		/** For the speech bubble. */
		body: one.head, height: 0.5,
		hop(force) {
			if (up === 0) speed = force;
		},
		update(dt, ease, clock) {
			if (speed || up) {
				speed -= 15 * dt;
				up = Math.max(0, up + speed * dt);
				if (up === 0) speed = 0;
			}
			if (feels.joy > 0) feels.hop(2.9);
			for (const name of ["joy", "mood", "fear"]) {
				feels[name] = Math.max(0, feels[name] - dt);
				now[name] += ((feels[name] > 0 ? 1 : 0) - now[name]) * ease(8);
			}
			now.wait += ((feels.waits ? 1 : 0) - now.wait) * ease(5);
			const { joy, mood, fear, wait } = now;
			one.root.position.set(home + Math.sin(clock * 55) * 0.012 * fear, ground + up, one.root.position.z);
			const swing = Math.sin(clock * 9) * 0.18 * joy;
			// Up in the air, on the hips, or at the head: one after the other, they never mix for long.
			one.arm(one.left, 0.05 + joy * 2.75 + fear * 1.5 + mood * -0.2, 0.22 + joy * 0.35 + fear * 2 + mood * 1.35 + wait * 1.1, 0.08 + joy * 0.35 + fear * 0.5 + mood * 0.72 + swing);
			one.arm(one.right, 0.07 + joy * 2.75 + fear * 1.5 + mood * -0.2 + wait * 0.15, 0.3 + joy * 0.35 + fear * 2 + mood * 1.35 + wait * 1.5, 0.07 + joy * 0.35 + fear * 0.5 + mood * 0.72 - swing);
			one.head.rotation.x = joy * -0.16 + mood * 0.06 + fear * 0.05;
			one.head.rotation.y = Math.sin(clock * (0.6 + wait * 1.4)) * (0.1 + wait * 0.24) + (mood > 0.3 ? Math.sin(clock * 7) * 0.12 * mood : 0) + (looks.look ?? 0);
			one.cross += ((feels.mood > 0 ? 1 : 0) - one.cross) * ease(8);
			one.breathe(clock);
		},
	};
	return feels;
}
