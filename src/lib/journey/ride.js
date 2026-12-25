import { MathUtils } from "three";

/**
 * A curve through keys `[time, value]` whose values only ever go one way. It has no corners, stays
 * between its keys and never turns back, so a ride along it feels like one movement.
 */
export function timeline(keys) {
	const steps = keys.slice(1).map(([t, v], i) => ({ long: Math.max(1e-6, t - keys[i][0]), rise: (v - keys[i][1]) / Math.max(1e-6, t - keys[i][0]) }));
	const speeds = keys.map((_, i) => {
		if (i === 0 || i === keys.length - 1) return 0;
		const [a, b] = [steps[i - 1], steps[i]];
		if (a.rise * b.rise <= 0) return 0;
		const [wa, wb] = [2 * b.long + a.long, b.long + 2 * a.long];
		return (wa + wb) / (wa / a.rise + wb / b.rise);
	});
	let i = 0;
	return function at(time) {
		while (i > 0 && time < keys[i][0]) i--;
		while (i < keys.length - 2 && time > keys[i + 1][0]) i++;
		const { long } = steps[i];
		const s = MathUtils.clamp((time - keys[i][0]) / long, 0, 1);
		const [s2, s3] = [s * s, s * s * s];
		return (
			(2 * s3 - 3 * s2 + 1) * keys[i][1] +
			(s3 - 2 * s2 + s) * long * speeds[i] +
			(3 * s2 - 2 * s3) * keys[i + 1][1] +
			(s3 - s2) * long * speeds[i + 1]
		);
	};
}

/**
 * How far away the camera has to stand to show something in the part of the screen without a card,
 * and how to move the picture there. Moving the picture instead of turning the camera keeps every
 * wall upright and the road in the middle of what can be seen.
 *
 * @param {{ width: number, height: number, middle: number, eye?: number, least?: number, loose?: number }} thing Half its width, half its height, and where its middle is above the road. On wide screens nobody comes closer than `least`, and on phones nobody has to stand more than `loose` times further away than its width asks for.
 * @param {{ left: number, right: number, top: number, bottom: number }} free In parts of the screen, from 0 to 1.
 * @param {{ fov: number, aspect: number, tall: boolean }} lens
 */
export function framing({ width, height, middle, eye = 2, least = 9.5, loose = 1.18 }, { left, right, top, bottom }, { fov, aspect, tall }) {
	const half = Math.tan(MathUtils.degToRad(fov / 2));
	const across = width / ((right - left) * 0.95 * half * aspect);
	const up = height / ((bottom - top) * 0.94 * half);
	// On phones a tall card leaves little room. There the width decides, and the edges may touch the card.
	const away = tall ? Math.max(across, Math.min(across * loose, up)) : Math.max(across, up, least);
	return { away, eye, x: left + right - 1, y: 1 - top - bottom - (middle - eye) / (away * half) };
}
