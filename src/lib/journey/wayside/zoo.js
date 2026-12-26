import { CatmullRomCurve3, Group, MathUtils, TubeGeometry, Vector3 } from "three";
import { herd } from "../worlds/animals.js";
import { ball, brick, cone, mold, pill, post, ring } from "../worlds/mold.js";
import { DARK, eyes, passage, QUARTER, scene, smooth, talker } from "./manners.js";

/* The animals along the road. Some of them live on the logos of the tools they stand next to.
   They look toward +x until they are turned. */

/* ───────── The cat ───────── */

/** It sits on the road until the very last moment, as cats do. The same one waits at the desk. */
export function cat(kit, group, says) {
	const one = { x: 0.05, y: 0.15, z: 0, yaw: -QUARTER, s: 2.1, sit: 1, color: "#f1e6ff" };
	const pets = herd(group, kit.shop, "cat", [one]);
	const spot = new Group();
	group.add(spot);
	const talk = talker(kit, { body: spot, height: 1.9 }, says, 13);
	const leap = scene(5.5, 2, 0.6);
	return (clock, dt, gap) => {
		const t = leap(gap, dt);
		const air = Math.sin(t * Math.PI);
		one.x = MathUtils.lerp(0.05, 2.2, smooth(t));
		one.y = 0.15 * (1 - t) + air * 1.15;
		one.sit = 1 - Math.min(1, air * 2.5);
		one.run = air * 0.7;
		// It leaves toward the side, and looks back at whoever did this.
		const wish = t === 0 ? -QUARTER : t < 1 ? -0.25 : -QUARTER - 0.55;
		one.yaw += (wish - one.yaw) * (1 - Math.exp(-dt * 12));
		one.happy = t < 1 ? 0.15 : 0.7;
		one.look = Math.sin(clock * 0.7) * 0.25;
		pets.update(clock);
		spot.position.set(one.x, one.y, one.z);
		talk(gap);
	};
}

/* ───────── Rubber ducks ───────── */

const DUCK = "#ffdf6b";
export const duck = mold(() => [
	[ball(0.32, 16, 11), DUCK, [0, 0.3, 0], [0, 0, 0], [1.22, 0.86, 0.96]],
	[cone(0.13, 0.3, 9), DUCK, [-0.4, 0.46, 0], [0, 0, 0.95]],
	...[-1, 1].map((s) => [ball(0.19, 10, 7), "#ffbe3d", [-0.05, 0.34, s * 0.27], [0, 0, 0.18], [1.2, 0.66, 0.34]]),
	[ball(0.23, 16, 11), DUCK, [0.2, 0.7, 0]],
	[ball(0.11, 10, 7), "#ff7a4a", [0.42, 0.66, 0], [0, 0, 0], [1, 0.42, 0.95]],
	...eyes(0.365, 0.78, 0.11, 0.85),
	...[-1, 1].map((s) => [ball(0.09, 8, 5), "#ff7a4a", [0.06, 0.03, s * 0.13], [0, 0, 0], [1.3, 0.35, 0.9]]),
]);
const bow = mold(() => [
	...[-1, 1].map((s) => [ball(0.09, 10, 8), "#ff4fb4", [0.1, 0.94, s * 0.09], [s * 0.4, 0, 0], [0.55, 0.75, 1.05]]),
	[ball(0.045, 8, 6), "#ff8fd0", [0.12, 0.94, 0]],
]);

/** A mother and five little ones cross the road. Nobody hurries. */
export function ducks(kit, group, says) {
	const family = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 0, z: (i % 2) * 0.12, s: i ? 0.95 - i * 0.03 : 1.9, step: 0, turn: 0 }));
	const flock = kit.shop.plant(group, duck, family);
	const mother = kit.shop.put(group, bow);
	const talk = talker(kit, { body: mother, height: 2 }, says, 15);
	const crossing = scene(20, 5.5, 5);
	return (clock, dt, gap) => {
		const way = crossing(gap, dt);
		const ease = (speed) => 1 - Math.exp(-dt * speed);
		family.forEach((one, i) => {
			const late = i ? 0.12 + i * 0.07 : 0;
			const t = smooth(MathUtils.clamp((way - late) / 0.52, 0, 1));
			// On the other side they sit down in a row and watch the traffic.
			const step = (MathUtils.lerp(-4.4 - i * 0.25, i ? 2 + (i % 3) * 0.72 : 2.15, t) - one.x) * ease(9);
			one.x += step;
			one.step += Math.min(0.5, Math.abs(step) * 8);
			one.turn += ((t > 0.98 ? -QUARTER * 0.72 : 0) - one.turn) * ease(5);
			const walking = Math.min(1, (Math.abs(step) / Math.max(dt, 0.001)) * 0.8);
			const spot = {
				x: one.x,
				y: (Math.abs(one.x) < 1.35 ? 0.06 : 0) + Math.abs(Math.sin(one.step)) * 0.08 * one.s * walking,
				z: one.z + t * (i ? 0.9 + (i > 3 ? 0.75 : 0) : 0),
				rx: Math.sin(one.step) * 0.18 * walking,
				ry: one.turn + Math.sin(clock * 0.9 + i * 2) * 0.12 * t,
				s: one.s,
			};
			flock.move(i, spot);
			if (i) return;
			mother.position.set(spot.x, spot.y, spot.z);
			mother.rotation.set(spot.rx, spot.ry, 0);
			mother.scale.setScalar(spot.s);
		});
		flock.done();
		talk(gap);
	};
}

/* ───────── The whale that carries containers ───────── */

const SKIN = "#7a7dff";
const whale = mold(() => [
	[ball(1, 30, 20), SKIN, [0, 0, 0], [0, 0, 0], [1.75, 0.95, 1.05]],
	[ball(1, 26, 16), "#e9deff", [0.13, -0.24, 0], [0, 0, 0], [1.6, 0.76, 0.98]],
	[post(0.13, 0.62, 1.5, 18), SKIN, [-1.86, 0.3, 0], [0, 0, 1.2], [1, 1, 0.8]],
	...[-1, 1].flatMap((s) => [
		[ball(0.5, 16, 10), "#6a68f0", [-2.72, 0.72, s * 0.42], [0, s * 0.55, 0.32], [0.62, 0.14, 1.05]],
		[ball(0.5, 16, 10), "#6a68f0", [0.35, -0.5, s * 1.12], [s * 0.45, s * 0.35, -0.1], [0.62, 0.13, 0.95]],
		[ball(0.15, 14, 10), "#ffffff", [1.2, 0.1, s * 0.74], [0, 0, 0], [0.9, 1.1, 0.5], 1.05],
		[ball(0.09, 12, 9), DARK, [1.24, 0.1, s * 0.795], [0, 0, 0], [0.9, 1.15, 0.5]],
		[ball(0.03, 6, 5), "#ffffff", [1.27, 0.15, s * 0.84], [0, 0, 0], 1, 1.5],
		[ball(0.13, 10, 8), "#ff8fd0", [1.36, -0.14, s * 0.6], [0, s * 0.5, 0], [1, 0.62, 0.35]],
	]),
	// The cargo it is known for.
	[brick(2.25, 0.09, 1.12, 0.03), "#4a2f9c", [-0.05, 0.93, 0]],
	...[[4, 1.16], [3, 1.52], [1, 1.88]].flatMap(([count, y], row) =>
		Array.from({ length: count }, (_, i) => {
			const x = (i - (count - 1) / 2) * 0.53 - 0.05 - (row === 2 ? 0.26 : 0);
			return [
				[brick(0.49, 0.33, 0.9, 0.025), ["#ff6fb8", "#b06bff", "#f3e6ff", "#8f7dff", "#ff9ad0"][(i * 2 + row) % 5], [x, y, 0]],
				...[-0.13, 0, 0.13].map((dx) => [brick(0.035, 0.24, 0.93, 0), "#3a1f6e", [x + dx, y, 0]]),
			];
		}).flat()
	),
]);
const drop = mold(() => [[ball(0.07, 8, 6), "#d9c6ff", [0, 0, 0], [0, 0, 0], 1, 1.4]]);
const wave = mold(() => [[ring(1, 0.035, Math.PI * 2, 48, 6), "#a24bff", [0, 0, 0], [QUARTER, 0, 0], 1, 2]]);

/** It lives in the floor, jumps over the road, and dives into the floor on the other side. */
export function breach(kit, group, says) {
	const swimmer = new Group();
	group.add(swimmer);
	kit.shop.put(swimmer, whale);
	const drops = kit.shop.plant(group, drop, Array.from({ length: 28 }, () => ({ x: 0, y: -9, z: 0 })));
	const waves = [0, 1, 2, 3].map(() => kit.shop.put(group, wave));
	const talk = talker(kit, { body: swimmer, height: 2.3 }, says, 11);
	const jump = scene(17, 3.5, 3);
	const [LEFT, RIGHT] = [-5.2, 5.2];
	return (clock, dt, gap) => {
		const t = jump(gap, dt);
		swimmer.position.set(MathUtils.lerp(LEFT - 1, RIGHT + 1, t), -3.2 + Math.sin(t * Math.PI) * 7.6, 0);
		swimmer.rotation.set(Math.sin(t * Math.PI * 2) * 0.14, 0, Math.cos(t * Math.PI) * 0.95);
		swimmer.visible = t > 0.02 && t < 0.98;
		// It takes some of the sea along, on the way out and on the way back.
		drops.spots.forEach((_, i) => {
			const side = i % 2;
			const age = (t - (side ? 0.74 : 0.14) - kit.seeded(i * 3.1) * 0.08) / 0.26;
			const alive = age > 0 && age < 1;
			const angle = kit.seeded(i * 7.7) * Math.PI * 2;
			const wide = (0.6 + kit.seeded(i * 5.3) * 1.5) * (0.5 + age);
			drops.move(i, {
				x: (side ? RIGHT : LEFT) + Math.cos(angle) * wide,
				y: alive ? Math.sin(age * Math.PI) * (1 + kit.seeded(i * 1.9) * 1.8) : -9,
				z: Math.sin(angle) * wide,
				s: 0.7 + kit.seeded(i) * 1.2,
			});
		});
		drops.done();
		waves.forEach((one, i) => {
			const side = i > 1;
			const age = (t - (side ? 0.76 : 0.12) - (i % 2) * 0.05) / 0.3;
			one.visible = age > 0 && age < 1;
			one.position.set(side ? RIGHT : LEFT, 0.03, 0);
			one.scale.set(0.8 + age * 2.6, Math.max(0.01, 1 - age), 0.8 + age * 2.6);
		});
		talk(gap);
	};
}

/* ───────── The elephant next to PostgreSQL ───────── */

const HIDE = "#8d86e6";
const elephant = mold(() => [
	[ball(0.95, 26, 18), HIDE, [0, 1.42, 0], [0, 0, 0], [1.18, 0.92, 0.88]],
	...[[0.58, 0.44], [0.58, -0.44], [-0.62, 0.44], [-0.62, -0.44]].flatMap(([x, z]) => [
		[post(0.25, 0.28, 0.95, 16), HIDE, [x, 0.48, z]],
		...[-0.12, 0, 0.12].map((d) => [ball(0.075, 8, 6), "#f1e6ff", [x + 0.23, 0.07, z + d], [0, 0, 0], [0.7, 0.9, 1]]),
	]),
	[pill(0.035, 0.5, 8), HIDE, [-1.14, 1.35, 0], [0, 0, -0.35]],
	[ball(0.08, 8, 6), "#4a3a9c", [-1.23, 1.06, 0]],
	// A blanket, because it is on duty.
	[ball(0.97, 26, 18), "#ff5fb4", [-0.08, 1.46, 0], [0, 0, 0], [0.62, 0.95, 0.92]],
]);
const TRUNK = [[0.58, -0.08], [0.82, -0.34], [1.08, -0.5], [1.36, -0.48], [1.58, -0.26], [1.68, 0.06], [1.67, 0.4], [1.58, 0.72]];
const elephantHead = mold(() => [
	[ball(0.62, 24, 18), HIDE, [0.1, 0, 0], [0, 0, 0], [1, 1.05, 0.95]],
	[new TubeGeometry(new CatmullRomCurve3(TRUNK.map(([x, y]) => new Vector3(x, y, 0))), 26, 0.155, 12), HIDE],
	[ball(0.155, 12, 9), HIDE, [1.58, 0.72, 0]],
	[ring(0.12, 0.05, Math.PI * 2, 16), "#ff9ad0", [1.55, 0.8, 0], [QUARTER, 0.28, 0]],
	[ball(0.27, 14, 10), HIDE, [0.52, -0.06, 0]],
	...[-1, 1].map((s) => [pill(0.05, 0.3, 10), "#fff6fd", [0.66, -0.36, s * 0.24], [s * 0.15, 0, 0.75]]),
	...eyes(0.57, 0.2, 0.33, 1.5),
	...[-1, 1].map((s) => [ball(0.1, 10, 8), "#ff8fd0", [0.6, 0, s * 0.42], [0, s * 0.4, 0], [0.5, 0.6, 1]]),
]);
const ear = mold(() => [
	[ball(0.62, 18, 14), HIDE, [-0.1, 0, 0.42], [0, 0, 0], [0.15, 1.05, 0.95]],
	[ball(0.62, 18, 14), "#ff9ad0", [-0.045, -0.02, 0.44], [0, 0, 0], [0.12, 0.82, 0.74]],
]);
const row = mold(() => [[brick(0.2, 0.2, 0.2, 0.04), "#e0c4ff", [0, 0, 0], [0, 0, 0], 1, 1.5]]);
const drum = mold(() => [
	...[0, 1, 2].flatMap((i) => [
		[post(0.82, 0.82, 0.42, 30), "#6d3fd0", [0, 0.24 + i * 0.5, 0]],
		[post(0.84, 0.84, 0.06, 30), "#d9a8ff", [0, 0.48 + i * 0.5, 0], [0, 0, 0], 1, 1.5],
	]),
	[post(0.7, 0.7, 0.04, 26), "#2a1250", [0, 1.53, 0]],
]);

/** It never forgets a row. It throws them over the road, and the request rolls through below. */
export function keeper(kit, group, says) {
	const beast = kit.shop.put(group, elephant, 3.35, 0, 0, Math.PI + 0.45, 0.95);
	const head = kit.shop.put(beast, elephantHead, 1, 1.86, 0);
	const ears = [-1, 1].map((s) => {
		const flap = kit.shop.put(head, ear, 0.02, 0.08, s * 0.44);
		flap.scale.z = s;
		return flap;
	});
	const DRUM = -2.75;
	const store = kit.shop.put(group, drum, DRUM);
	const rows = kit.shop.plant(group, row, Array.from({ length: 18 }, () => ({ x: 0, y: -9, z: 0 })));
	const talk = talker(kit, { body: head, height: 1.1 }, says, 7.8);
	const tip = new Vector3();
	return (clock, dt, gap) => {
		const close = passage(gap, 16, 6);
		head.rotation.z = Math.sin(clock * 1.3) * 0.05 + close * 0.08;
		ears.forEach((flap, i) => (flap.rotation.y = (i ? 1 : -1) * (0.5 + Math.sin(clock * (2 + close * 4)) * 0.18)));
		beast.position.y = Math.abs(Math.sin(clock * 1.3)) * 0.02;
		group.updateMatrixWorld();
		group.worldToLocal(head.localToWorld(tip.set(1.55, 0.95, 0)));
		rows.spots.forEach((_, i) => {
			const t = (clock * 0.34 + i / rows.spots.length) % 1;
			rows.move(i, {
				x: MathUtils.lerp(tip.x, DRUM, t),
				y: MathUtils.lerp(tip.y, 1.5, t) + Math.sin(t * Math.PI) * 1.7,
				z: MathUtils.lerp(tip.z, 0, t) + Math.sin(i * 2.4) * 0.1 * t,
				rx: clock * 2 + i,
				ry: clock * 1.4 + i * 2,
				s: Math.min(1, t * 8, (1 - t) * 8) * 1.1 + 0.001,
			});
		});
		rows.done();
		store.scale.y = 1 + Math.max(0, Math.sin(clock * 0.34 * rows.spots.length * Math.PI * 2)) * 0.02;
		talk(gap);
	};
}

/* ───────── Penguins ───────── */

const COAT = "#5a49c9";
export const penguin = mold(() => [
	[ball(0.3, 20, 14), COAT, [0, 0.42, 0], [0, 0, 0], [0.94, 1.26, 1]],
	[ball(0.27, 20, 14), "#fbf5ff", [0.09, 0.38, 0], [0, 0, 0], [0.86, 1.18, 0.88]],
	[ball(0.21, 16, 11), COAT, [0.02, 0.86, 0]],
	...[-1, 1].flatMap((s) => [
		[ball(0.1, 10, 7), "#fbf5ff", [0.13, 0.88, s * 0.075], [0, 0, 0], [0.8, 1.05, 0.85]],
		[ball(0.2, 10, 7), "#7361e0", [-0.02, 0.45, s * 0.29], [s * 0.3, 0, 0], [0.4, 1.15, 0.24]],
		[ball(0.1, 8, 6), "#ff9a4d", [0.1, 0.04, s * 0.13], [0, 0, 0], [1.4, 0.4, 0.95]],
	]),
	[cone(0.065, 0.18, 8), "#ff9a4d", [0.27, 0.82, 0], [0, 0, -QUARTER]],
	// It is cold in a terminal.
	[ring(0.17, 0.05, Math.PI * 2, 18, 6), "#ff4fb4", [0.02, 0.7, 0], [QUARTER, 0, 0], 1, 1.35],
	[brick(0.05, 0.24, 0.1, 0.02), "#ff4fb4", [0.2, 0.58, 0.12], [0, 0, 0.12], 1, 1.35],
	...eyes(0.19, 0.9, 0.08, 0.8),
]);

/** They wait at the kerb, let themselves fall, and slide over the road on their bellies. */
export function slide(kit, group, says) {
	const COUNT = 5;
	const queue = Array.from({ length: COUNT }, (_, i) => ({ x: 2.15 + i * 0.82, z: (i % 2) * 0.6 - 0.2, s: 1.95 - (i % 3) * 0.2 }));
	const birds = kit.shop.plant(group, penguin, queue);
	const spot = new Group();
	spot.position.set(2.3, 0, 0);
	group.add(spot);
	const talk = talker(kit, { body: spot, height: 2.2 }, says, 8.4);
	const crossing = scene(8.8, 1.5, 3.4);
	return (clock, dt, gap) => {
		const way = crossing(gap, dt);
		queue.forEach((one, i) => {
			const t = MathUtils.clamp((way - i * 0.12) / 0.5, 0, 1);
			const down = Math.min(passage(-t, 0, -0.14), passage(t, 1, 0.84));
			const x = MathUtils.lerp(one.x, -2.15 - i * 0.82, smooth(MathUtils.clamp((t - 0.06) / 0.88, 0, 1)));
			const hop = t > 0 && t < 0.2 ? Math.sin((t / 0.2) * Math.PI) * 0.45 : 0;
			const waddle = (1 - down) * Math.sin(clock * 7 + i * 1.3);
			birds.move(i, {
				x,
				y: hop + down * (0.24 * one.s + (Math.abs(x) < 1.4 ? 0.1 : 0)) + Math.abs(waddle) * 0.02,
				z: one.z,
				rx: waddle * 0.07,
				ry: Math.PI + (t === 1 ? 0.9 : t === 0 ? 0.7 : 0),
				rz: -QUARTER * down,
				s: one.s,
			});
		});
		birds.done();
		talk(gap);
	};
}

/* ───────── Bugs ───────── */

export const bug = mold(() => [
	[ball(0.3, 16, 11), "#ff4fa4", [0, 0.27, 0], [0, 0, 0], [1.2, 0.8, 1.02]],
	[ball(0.3, 14, 8), "#4a1748", [0, 0.2, 0], [0, 0, 0], [1.14, 0.62, 0.97]],
	[ring(0.302, 0.012, Math.PI, 14, 4), "#4a1748", [0, 0.27, 0], [0, 0, 0], [1.2, 0.8, 1]],
	...[[-0.17, 0.42, 0.15], [0.12, 0.44, 0.16], [-0.02, 0.36, 0.26], [-0.26, 0.31, 0.15]].flatMap(([x, y, z]) => [-1, 1].map((s) => [ball(0.055, 7, 5), "#4a1748", [x, y, s * z], [0, 0, 0], [1, 0.7, 1]])),
	[ball(0.18, 12, 9), "#4a1748", [0.4, 0.26, 0]],
	...[-1, 1].flatMap((s) => [
		[ball(0.066, 10, 7), "#ffffff", [0.52, 0.32, s * 0.085], [0, 0, 0], [0.7, 1.15, 1], 1.1],
		[ball(0.032, 7, 5), DARK, [0.562, 0.32, s * 0.08], [0, 0, 0], [0.7, 1.2, 1]],
		[post(0.012, 0.012, 0.22, 4, true), "#4a1748", [0.5, 0.5, s * 0.1], [s * 0.35, 0, -0.5]],
		[ball(0.035, 6, 5), "#ff8fe0", [0.56, 0.6, s * 0.14], [0, 0, 0], 1, 2],
		...[-1, 0, 1].map((k) => [post(0.024, 0.02, 0.24, 5), "#4a1748", [k * 0.2 + 0.03, 0.1, s * 0.33], [s * 0.85, 0, 0]]),
	]),
]);
