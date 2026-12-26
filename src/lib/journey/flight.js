import { MathUtils } from "three";
import { framing } from "./ride.js";

/** How far apart the things next to the cards of a project page stand, and how far from the middle. */
export const ZONE = 14;
export const ASIDE = 3.5;

/**
 * A curve through camera positions, so the camera never stops dead at one of them.
 * A shot is `[time, values, rest]`. At a `rest` the camera comes to a halt.
 */
export function flightPath(shots) {
	const [, first] = shots[0];
	const now = new Array(first.length);
	return function at(t) {
		let i = 0;
		while (i < shots.length - 2 && t > shots[i + 1][0]) i++;
		const [t0, p0] = shots[i];
		const [t1, p1] = shots[i + 1];
		const before = shots[Math.max(0, i - 1)];
		const after = shots[Math.min(shots.length - 1, i + 2)];
		const span = t1 - t0;
		const s = MathUtils.clamp((t - t0) / span, 0, 1);
		const s2 = s * s;
		const s3 = s2 * s;
		for (let k = 0; k < now.length; k++) {
			const m0 = shots[i][2] ? 0 : ((p1[k] - before[1][k]) / (t1 - before[0])) * span;
			const m1 = shots[i + 1][2] ? 0 : ((after[1][k] - p0[k]) / (after[0] - t0)) * span;
			now[k] = (2 * s3 - 3 * s2 + 1) * p0[k] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * p1[k] + (s3 - s2) * m1;
		}
		return now;
	};
}

/**
 * The way through a project page: first the project's own toy, right on the road, and then
 * something new to look at next to every card.
 */
export function projectFlight({ stop, zones, end, lens, free, height, width, top, total, floor }) {
	const { from, to } = stop;
	const { tall, aspect, fov } = lens;
	const half = Math.tan(MathUtils.degToRad(fov / 2));
	const start = framing(stop.view, free, lens);
	const onRoad = (away) => [0.3, floor + start.eye, stop.z + away, 0.3, floor + start.eye, stop.z + away - 20, start.x, start.y];
	const shots = [
		[from, onRoad(start.away), true],
		[MathUtils.lerp(from, to, 0.5), onRoad(start.away), true],
	];
	const depths = [[from, stop.z + stop.view.dock], [to, stop.z + stop.view.dock - 1.6]];
	const rests = [[from, to]];

	const boxes = zones.map(({ element }) => element.getBoundingClientRect());
	const at = (pixels) => MathUtils.clamp((pixels - top) / total, 0, 1);
	zones.forEach((zone, i) => {
		const x = zone.side * ASIDE;
		const box = boxes[i];
		const above = i ? boxes[i - 1].bottom : box.top - height * 0.5;
		if (!tall) {
			const room = Math.max(0, 1 - box.width / width);
			const d = 9.8;
			// The thing stands in the middle of whatever the card leaves free. Wide cards cover it, so there the camera stays on the road.
			const shift = zone.element.dataset.zone === "wide" ? ASIDE - 0.4 : (1 - room * 0.9) * d * half * aspect;
			const look = x - zone.side * Math.min(ASIDE + 1.6, shift);
			const pose = (near, sway) => [look + zone.side * sway, 2.5, zone.z + near, look, 1.35, zone.z, 0, 0];
			const first = at(box.top - height * 0.42);
			const last = Math.max(first + 0.0004, at(box.bottom - height * 0.7));
			shots.push([first, pose(d + 0.6, 0.6)], [last, pose(d - 1, -0.5)]);
			depths.push([first, zone.z + 4], [last, zone.z + 1.5]);
			rests.push([first, last]);
		} else {
			const d = Math.max(7.6, 1.75 / (half * aspect));
			const middle = at((above + box.top) / 2 - height * 0.52);
			const last = Math.max(middle + 0.0004, at(box.bottom - height * 0.9));
			shots.push(
				[middle, [x * 0.55, 2.7, zone.z + d, x, 1.5, zone.z, 0, 0], true],
				[last, [x * 0.1, 3, zone.z + d - 2.6, x * 0.35, 1, zone.z - 3, 0, 0]]
			);
			depths.push([middle, zone.z + 2.6], [last, zone.z + 0.5]);
			rests.push([middle, last]);
		}
	});
	if (zones.length) {
		// Straight through the toy, like on the main road.
		const away = shots.find(([t]) => t > to)?.[0] ?? 1;
		const t = MathUtils.lerp(to, away, 0.5);
		shots.push([t, [0.3, floor + 1.75, stop.z + 1, 0.2, floor + 1.5, stop.z - 14, 0, 0]]);
		depths.push([t, stop.z - 5]);
	}
	shots.push([1.0001, [0, 3.4, end + 5, 0, 1.6, end - 10, 0, 0]]);
	depths.push([1.0001, end]);
	for (const list of [shots, depths, rests]) list.sort((a, b) => a[0] - b[0]);
	// Short sections can end up on the same spot of the page. The road needs them one after the other.
	for (const list of [shots, depths]) list.forEach((entry, i) => i && (entry[0] = Math.max(entry[0], list[i - 1][0] + 1e-5)));
	return { shots, depths, rests };
}
