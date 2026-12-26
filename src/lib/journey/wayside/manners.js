import { MathUtils } from "three";
import { ball } from "../worlds/mold.js";

/* What everybody along the road has in common. `gap` is how far away the request still is. It is
   negative once the request has passed. */

export const QUARTER = Math.PI / 2;
export const DARK = "#1a1026";

export const smooth = (t) => t * t * (3 - 2 * t);
/** 0 while the request is `from` away, 1 as soon as it is `to` away. */
export const passage = (gap, from, to) => MathUtils.clamp((from - gap) / (from - to), 0, 1);

/**
 * Something that happens while the request comes by. It runs from 0 to 1 together with the scroll.
 * If the visitor stops to look, it goes on by itself, and takes `seconds` for the whole way.
 */
export function scene(from, to, seconds) {
	let t = 0;
	return (gap, dt) => {
		if (gap > from + 2) t = Math.max(0, t - (dt * 1.6) / seconds);
		else if (gap < from) t = Math.min(1, t + Math.max(dt / seconds, (passage(gap, from, to) - t) * (1 - Math.exp(-dt * 8))));
		return t;
	};
}

/** Says something once per visit, as soon as the request is `from` away. */
export function talker(kit, who, text, from) {
	let said = false;
	return (gap) => {
		if (gap > 30) said = false;
		if (said || gap > from || gap < -1 || kit.ball.speed > 0.9) return;
		said = true;
		kit.say(text, who, 3.4);
	};
}

/** Two dark eyes with a light in them, as parts of a mold that looks toward +x. */
export const eyes = (x, y, z, size = 1) =>
	[-1, 1].flatMap((s) => [
		[ball(0.05, 12, 9), DARK, [x, y, s * z], [0, 0, 0], [0.7 * size, 1.25 * size, size]],
		[ball(0.018, 6, 5), "#ffffff", [x + 0.034 * size, y + 0.028 * size, s * z + 0.012 * size], [0, 0, 0], size, 1.6],
	]);
/** The same for whoever looks toward +z. */
export const front = (z, y, x, size = 1) =>
	[-1, 1].flatMap((s) => [
		[ball(0.05, 12, 9), DARK, [s * x, y, z], [0, 0, 0], [size, 1.3 * size, 0.7 * size]],
		[ball(0.018, 6, 5), "#ffffff", [s * x + 0.014 * size, y + 0.03 * size, z + 0.034 * size], [0, 0, 0], size, 1.6],
	]);

/** A board with something written on it. */
export function board(kit, text, { ink = "#2a1052", paper = "#f4eaff", width = 320, height = 160, size = 96 } = {}) {
	return kit.sheet(width, height, (pen, done) => {
		pen.fillStyle = paper;
		pen.fillRect(0, 0, width, height);
		pen.fillStyle = ink;
		pen.textAlign = "center";
		pen.textBaseline = "middle";
		const lines = text.split("\n");
		let px = size;
		do pen.font = `700 ${(px -= 2)}px "Space Grotesk", system-ui, sans-serif`;
		while (lines.some((line) => pen.measureText(line).width > width * 0.88));
		lines.forEach((line, i) => pen.fillText(line, width / 2, height / 2 + (i - (lines.length - 1) / 2) * px * 1.05 + px * 0.05));
		done();
	});
}
