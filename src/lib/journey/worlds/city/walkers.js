import { person } from "../../sets/parts/people.js";
import { footprints } from "../paint.js";

/* People who are on their way somewhere. They follow a closed line over the street for as long as
   somebody looks, and where they are comes from the clock alone. */

const PACE = 1.15;

/** `line` is a list of [x, z], `ahead` is how far along it somebody is when the clock starts. */
export function walker(kit, group, { who, line, ahead = 0, size = 0.92, y = 0 }) {
	const legs = line.map((from, i) => {
		const to = line[(i + 1) % line.length];
		return { from, to, long: Math.hypot(to[0] - from[0], to[1] - from[1]) };
	});
	const whole = legs.reduce((sum, { long }) => sum + long, 0);
	const spot = (far) => {
		let left = ((far % whole) + whole) % whole;
		for (const { from, to, long } of legs) {
			if (left <= long) return [from[0] + ((to[0] - from[0]) * left) / long, from[1] + ((to[1] - from[1]) * left) / long];
			left -= long;
		}
		return line[0];
	};
	// Nobody turns on the spot: the way between two points half a metre apart cuts every corner.
	const smooth = (far) => {
		const [a, b] = [spot(far - 0.45), spot(far + 0.45)];
		return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1])];
	};
	const one = person(kit, group, { who, size, y });
	// The shade under the feet has to come along.
	one.root.add(footprints(one.root));
	const move = (clock) => {
		const far = ahead + clock * PACE;
		const [x, z, turn] = smooth(far);
		one.root.position.set(x, y, z);
		one.root.rotation.y = turn;
		one.breathe(clock, ahead);
		one.walk(far);
	};
	move(0);
	return move;
}
