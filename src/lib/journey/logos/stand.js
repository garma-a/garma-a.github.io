import { Group, Mesh } from "three";
import { mix } from "../palettes.js";
import { plinth } from "../sets/parts/signs.js";
import { brick, melt, mold, post } from "../worlds/mold.js";
import { logo } from "./index.js";

/* A logo on a pedestal with its name on it. It sleeps in the dark with its back half turned, and
   swings round and lights up as soon as the request comes by. */

/** SQL is a standard and has no logo, so it gets what everybody draws for a database. */
let drum;
export const database = () =>
	(drum ??= {
		name: "SQL",
		wide: 0.86,
		high: 1,
		matte: melt([
			...[-0.32, 0, 0.32].map((y) => [post(0.4, 0.4, 0.27, 30), "#4a93f0", [0, y, 0], [0, 0, 0], [1, 1, 0.6]]),
			...[-0.16, 0.16].map((y) => [post(0.34, 0.34, 0.08, 26), "#dcebff", [0, y, 0], [0, 0, 0], [1, 1, 0.6]]),
			[post(0.33, 0.33, 0.02, 26), "#a9cdfb", [0, 0.46, 0], [0, 0, 0], [1, 1, 0.6]],
			...[-0.32, 0, 0.32].map((y) => [brick(0.09, 0.05, 0.03, 0), "#ffffff", [0.17, y, 0.215], [0, 0.42, 0]]),
		]),
	});

/**
 * @param {object} kit
 * @param {import("three").Group} parent
 * @param {string} name Which logo, see outlines.js.
 * @param {{ x: number, z: number, size?: number, turn?: number, tall?: number, label?: string }} spot `tall` is the height of the pedestal.
 */
export function stand(kit, parent, name, { x, z, size = 1.5, turn = 0, tall = 0.62, label }) {
	const made = name === "sql" ? database() : logo(name);
	const text = label ?? made.name;
	const body = new Group();
	body.position.set(x, 0, z);
	parent.add(body);

	const wide = size * 1.02;
	const { dark, metal } = kit.palette;
	const base = kit.shop.put(body, mold([
		...plinth(wide, tall, 0.92, { stone: mix(dark, "#8a8c98", 0.42), trim: mix(metal, "#c9a86a", 0.6) }),
		// The logo turns on a plate with a short axle.
		[post(0.2, 0.22, 0.03, 26), "#6d7278", [0, tall + 0.012, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.024, 0.024, 0.2, 10), "#a4a9ae", [0, tall + 0.1, 0], [0, 0, 0], 1, 0, "metal"],
	]));
	const sign = kit.sign(text, Math.min(1.5, wide * 0.94));
	sign.position.set(0, Math.max(0.2, tall - 0.29), 0.482);
	body.add(sign);
	const paint = kit.shop.brand(0.1);
	const mark = new Mesh(made.matte, paint);
	mark.scale.setScalar(size);
	body.add(mark);

	const seed = kit.seeded(x * 3.7 + z);
	const height = tall + size * made.high + 0.14;
	const one = {
		body, base, mark, height,
		name: text, awake: false, open: 0, lit: 0.1, up: 0, speed: 0, mood: 0, spin: 0,
		/** `clock` runs on, `ease` turns a speed into the part of the way to go in this frame. */
		update(dt, ease, clock) {
			if (one.speed || one.up) {
				one.speed -= 15 * dt;
				one.up = Math.max(0, one.up + one.speed * dt);
				if (!one.up) one.speed = 0;
			}
			one.mood = Math.max(0, one.mood - dt / 3.5);
			one.spin += (0 - one.spin) * ease(3.4);
			one.open += ((one.awake ? 1 : 0) - one.open) * ease(one.awake ? 5 : 2);
			one.lit += ((one.awake ? 0.62 + one.mood * 0.12 : 0.1) - one.lit) * ease(5);
			paint.lit.value = one.lit;
			const sway = Math.sin(clock * 1.1 + seed * 9);
			mark.rotation.set(0, turn + (1 - one.open) * (turn < 0 ? -1.15 : 1.15) + one.spin + (sway * 0.13 + kit.pointer.sx * 0.5) * one.open, 0);
			mark.position.y = tall + 0.08 + (size * made.high) / 2 + one.up + (0.05 + Math.sin(clock * 1.7 + seed * 6) * 0.035) * one.open;
		},
		hop(force = 3) {
			if (one.up === 0) one.speed = force;
			one.spin = Math.PI * 2;
		},
	};
	return one;
}
