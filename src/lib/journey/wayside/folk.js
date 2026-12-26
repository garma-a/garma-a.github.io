import { BufferGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";
import { ball, brick, cone, mold, pill, post, ring } from "../worlds/mold.js";
import { board, DARK, front, passage, QUARTER, scene, smooth, talker } from "./manners.js";
import { bug } from "./zoo.js";

/* Everybody along the road who is not an animal. They look toward +z, where the visitor comes from. */

const plate = (texture, w, h) => new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: texture }));
const smile = (r, z, y, color = DARK) => [ring(r, r * 0.17, Math.PI, 16, 6), color, [0, y, z], [0, 0, Math.PI]];

/* ───────── A data packet that wants to go to production ───────── */

export const packet = mold(() => [
	[brick(1.06, 1, 0.78, 0.1), "#d9a6ff", [0, 0.98, 0]],
	[brick(0.24, 0.02, 0.8, 0), "#ff6fc0", [0, 1.485, 0]],
	[brick(0.24, 0.26, 0.02, 0), "#ff6fc0", [0, 1.36, 0.392]],
	...front(0.39, 1.14, 0.21, 1.5),
	...[-1, 1].map((s) => [ball(0.07, 10, 7), "#ff8fd0", [s * 0.37, 1, 0.38], [0, 0, 0], [1.1, 0.7, 0.3]]),
	smile(0.09, 0.4, 1.03),
	...[-1, 1].flatMap((s) => [
		[pill(0.07, 0.32), "#8a5ad8", [s * 0.24, 0.3, 0]],
		[ball(0.13, 12, 8), "#ff5fb4", [s * 0.24, 0.07, 0.06], [0, 0, 0], [0.9, 0.55, 1.3]],
	]),
]);
const suitcase = mold(() => [
	[brick(0.72, 0.52, 0.26, 0.06), "#ff6fb8", [0, 0.3, 0]],
	...[-0.22, 0.22].map((x) => [brick(0.07, 0.54, 0.28, 0.01), "#8a2f78", [x, 0.3, 0]]),
	[ring(0.11, 0.025, Math.PI, 14, 6), "#8a2f78", [0, 0.56, 0]],
	[brick(0.2, 0.14, 0.02, 0), "#f4eaff", [0.02, 0.32, 0.135], [0, 0, 0.2]],
]);
const thumb = mold(() => [
	[pill(0.065, 0.36), "#8a5ad8", [0, 0.22, 0]],
	[ball(0.12, 12, 9), "#d9a6ff", [0, 0.5, 0]],
	[pill(0.045, 0.1, 8), "#d9a6ff", [0.09, 0.62, 0], [0, 0, -0.5]],
]);

export function hitchhiker(kit, group, says) {
	const one = kit.shop.put(group, packet, 2.25, 0, 0, -0.32, 1.15);
	kit.shop.put(group, suitcase, 3.35, 0, 0.1, -0.5, 1.15);
	const arm = kit.shop.put(one, thumb, -0.5, 0.9, 0.12);
	const paper = new Group();
	paper.position.set(0.12, 0.62, 0.52);
	one.add(paper);
	kit.shop.put(paper, mold([[brick(1.12, 0.54, 0.05, 0.02), "#c9a184", [0, 0, 0]]]));
	const face = plate(board(kit, "PROD", { ink: "#3a1068", paper: "#e3bf9f" }), 1.04, 0.47);
	face.position.z = 0.03;
	const back = plate(board(kit, "typical.", { ink: "#3a1068", paper: "#e3bf9f" }), 1.04, 0.47);
	back.position.z = -0.03;
	back.rotation.y = Math.PI;
	paper.add(face, back);
	const talk = talker(kit, { body: one, height: 1.7 }, says, 13);
	let hop = 0;
	return (clock, dt, gap) => {
		const close = passage(gap, 15, 8) * (1 - passage(gap, 2, 0));
		hop += dt * (4 + close * 7);
		one.position.y = Math.abs(Math.sin(hop)) * (0.03 + close * 0.2);
		one.rotation.z = Math.sin(hop) * 0.05 * close;
		arm.rotation.z = 0.75 + Math.sin(clock * 6) * (0.1 + close * 0.22);
		// Nobody ever stops.
		paper.rotation.y += ((gap < 1.2 ? Math.PI : 0) - paper.rotation.y) * (1 - Math.exp(-dt * 7));
		talk(gap);
	};
}

/* ───────── A server in a hospital bed ───────── */

const bed = mold(() => [
	[brick(1.25, 0.16, 2.3, 0.05), "#8a5ad8", [0, 0.5, 0]],
	[brick(1.15, 0.24, 2.2, 0.09), "#f4eaff", [0, 0.68, 0]],
	[brick(1.22, 0.2, 1.35, 0.08), "#ff7fc4", [0, 0.8, 0.42]],
	[brick(1.24, 0.06, 0.22, 0.03), "#ffd3ee", [0, 0.9, -0.24]],
	[brick(1.3, 1.15, 0.1, 0.05), "#6d3fd0", [0, 1.05, -1.18]],
	[brick(1.02, 0.42, 0.16, 0.08), "#ffffff", [0, 1.06, -1.04], [-0.25, 0, 0]],
	[brick(1.3, 0.34, 0.08, 0.04), "#6d3fd0", [0, 0.6, 1.18]],
	...[-1, 1].flatMap((s) => [
		[brick(0.04, 0.05, 1.5, 0), "#ff5fc4", [s * 0.65, 0.98, 0.3], [0, 0, 0], 1, 1.7],
		...[-0.95, 0.95].flatMap((z) => [
			[post(0.035, 0.035, 0.34, 8), "#cdb6ff", [s * 0.55, 0.28, z]],
			[post(0.12, 0.12, 0.07, 16), DARK, [s * 0.55, 0.12, z], [0, 0, QUARTER]],
		]),
	]),
	// A drip with fresh memory.
	[post(0.022, 0.022, 1.7, 8), "#cdb6ff", [0.78, 1.3, -0.75]],
	[brick(0.3, 0.025, 0.025, 0), "#cdb6ff", [0.68, 2.14, -0.75]],
	[brick(0.24, 0.34, 0.12, 0.05), "#c06bff", [0.55, 1.93, -0.75], [0, 0, 0], 1, 1.25],
	[post(0.008, 0.008, 0.85, 5), "#d9a6ff", [0.44, 1.38, -0.7], [0, 0, 0.28]],
	// The patient.
	[brick(0.84, 0.92, 0.56, 0.1), "#a98bff", [0, 1.22, -0.62], [-0.22, 0, 0]],
	[brick(0.6, 0.05, 0.02, 0), "#ff4f9e", [0, 1.52, -0.38], [-0.22, 0, 0], 1, 1.8],
	...[-1, 1].flatMap((s) => [
		// Eyes that have seen better days.
		[pill(0.028, 0.11, 8), DARK, [s * 0.18, 1.3, -0.355], [-0.22, 0, QUARTER - s * 0.32]],
		[ball(0.055, 9, 6), "#ff7fc4", [s * 0.29, 1.16, -0.32], [0, 0, 0], [1.1, 0.7, 0.35]],
	]),
	[post(0.02, 0.02, 0.3, 8), "#ffffff", [0.15, 1.08, -0.2], [1.1, 0, -0.6]],
	[ball(0.04, 9, 7), "#ff3d7a", [0.24, 1.14, -0.07], [0, 0, 0], 1, 1.8],
	[ball(0.22, 14, 9), "#8fd8ff", [0.05, 1.76, -0.72], [0, 0, 0.1], [1.35, 0.5, 1]],
	[ball(0.07, 8, 6), "#e9f6ff", [0.05, 1.89, -0.72]],
]);
const siren = mold(() => [[ball(0.13, 14, 9), "#ff3d8a", [-0.47, 1.73, -1.18], [0, 0, 0], [1.15, 1, 1], 3]]);

/** It overtakes on the left, because this is an emergency. */
export function patient(kit, group, says) {
	const cart = new Group();
	group.add(cart);
	cart.scale.setScalar(1.2);
	// It follows every bend, so its place comes from the road and not from the turn of this group.
	const home = { x: group.position.x, z: group.position.z };
	group.rotation.y = 0;
	kit.shop.put(cart, bed);
	const lamp = kit.shop.put(cart, siren);
	const talk = talker(kit, { body: cart, height: 2.7 }, says, 8);
	const hurry = scene(15, 2.5, 2.8);
	return (clock, dt, gap) => {
		const t = hurry(gap, dt);
		const rattle = t < 1 ? 1 : 0;
		// It comes from behind the visitor and waits in front of the gate of the hospital.
		const z = MathUtils.lerp(Math.max(gap, 2.5) + 9, -4.6, smooth(t));
		const { x, turn } = kit.road(home.z + z);
		cart.position.set(x - home.x - 2.5 + Math.sin(clock * 3) * 0.03, Math.abs(Math.sin(clock * 21)) * 0.03 * rattle, z);
		cart.rotation.set(0, turn + 0.1 + Math.sin(clock * 5) * 0.03 * rattle, Math.sin(clock * 17) * 0.012 * rattle);
		cart.visible = t > 0;
		lamp.children[0].material = Math.sin(clock * 11) > 0 ? kit.shop.light : kit.dimLight;
		talk(cart.visible ? gap : 99);
	};
}

/* ───────── No phones in the quiz ───────── */

const phone = mold(() => [
	[brick(0.5, 0.92, 0.09, 0.035), "#efe2ff", [0, 0.46, 0]],
	[brick(0.43, 0.8, 0.02, 0.008), "#6a2fd8", [0, 0.46, 0.045], [0, 0, 0], 1, 1.15],
	...[-1, 1].flatMap((s) => [
		[ball(0.055, 12, 9), "#ffffff", [s * 0.095, 0.56, 0.055], [0, 0, 0], [0.9, 1.25, 0.3], 1.25],
		[ball(0.03, 9, 7), DARK, [s * 0.09, 0.59, 0.072], [0, 0, 0], [0.9, 1.2, 0.3]],
	]),
	[ring(0.055, 0.012, Math.PI, 14, 5), "#ffffff", [0, 0.34, 0.058], [0, 0, 0], 1, 1.25],
]);
const crate = mold(() => [
	...[0.14, 0.46].flatMap((y) => [
		...[-0.5, 0.5].map((z) => [brick(2.1, 0.27, 0.07, 0.02), "#a873e8", [0, y, z]]),
		...[-1.02, 1.02].map((x) => [brick(0.07, 0.27, 1, 0.02), "#8f5fd6", [x, y, 0]]),
	]),
	...[-0.98, 0.98].flatMap((x) => [-0.48, 0.48].map((z) => [brick(0.12, 0.72, 0.12, 0.02), "#6d3fd0", [x, 0.36, z]])),
	[brick(2, 0.05, 0.95, 0), "#3a1f6e", [0, 0.04, 0]],
]);
const bouncer = mold(() => [
	[brick(1.25, 1.75, 0.9, 0.2), "#6446c4", [0, 1.12, 0]],
	[cone(0.3, 0.62, 3), "#f4eaff", [0, 0.86, 0.415], [Math.PI, 0, 0], [1, 1, 0.16]],
	...[-1, 1].flatMap((s) => [
		[cone(0.13, 0.2, 10), "#ff4fb4", [s * 0.1, 1.13, 0.48], [0, 0, s * QUARTER], [1, 1, 0.6]],
		// Sunglasses. It is night.
		[brick(0.42, 0.24, 0.06, 0.05), "#0d0718", [s * 0.25, 1.55, 0.465]],
		[brick(0.3, 0.025, 0.01, 0), "#ff8fe0", [s * 0.25 - 0.03, 1.615, 0.5], [0, 0, -0.12], 1, 1.6],
		[pill(0.13, 0.5), "#7a5ae0", [s * 0.62, 0.95, 0.12], [0.35, 0, s * 0.22]],
		[pill(0.12, 0.46), "#7a5ae0", [s * 0.2, 0.7 + s * 0.05, 0.56], [0, 0, QUARTER + s * 0.16]],
		[ball(0.12, 12, 9), "#d9a6ff", [-s * 0.2, 0.71 + s * 0.09, 0.6]],
		[brick(0.42, 0.26, 0.5, 0.08), "#33206a", [s * 0.32, 0.13, 0.06]],
	]),
	[brick(0.12, 0.04, 0.05, 0), "#0d0718", [0, 1.58, 0.47]],
	// An earpiece, for very secret instructions.
	...[0, 1, 2, 3].map((i) => [ring(0.035, 0.012, Math.PI * 2, 10, 5), "#f4eaff", [0.64, 1.48 - i * 0.07, 0.2], [QUARTER, 0.3, 0]]),
	[pill(0.03, 0.12, 6), "#9a8cc8", [0, 1.33, 0.46], [0, 0, QUARTER]],
]);

export function cloakroom(kit, group, says) {
	const guard = kit.shop.put(group, bouncer, -2.45, 0, 0, 0.32, 1.12);
	const box = kit.shop.put(group, crate, 2.55, 0, 0, -0.22, 1.1);
	const label = plate(board(kit, "NO PHONES", { width: 512, height: 110, size: 80, ink: "#ffffff", paper: "#5a22b8" }), 1.5, 0.32);
	label.position.set(0, 0.32, 0.545);
	box.add(label);
	const inside = Array.from({ length: 6 }, (_, i) => ({ x: -0.76 + (i % 3) * 0.76 + (i > 2 ? 0.16 : -0.12), y: 0.12, z: i > 2 ? 0.16 : -0.24, ry: (kit.seeded(i * 3) - 0.5) * 0.5, s: 1.05 }));
	const phones = kit.shop.plant(box, phone, inside);
	const talk = talker(kit, { body: guard, height: 2.2 }, says, 13);
	return (clock, dt, gap) => {
		const close = passage(gap, 12, 5);
		inside.forEach((one, i) => {
			// One after the other rings, and wants to get out.
			const rings = Math.sin(clock * 2.1 + i * 2.6) > 0.2;
			const jump = Math.max(0, Math.sin(clock * 5 + i * 1.9)) * (0.12 + close * 0.34);
			phones.move(i, { ...one, y: one.y + jump, rz: rings ? Math.sin(clock * 46 + i) * 0.07 : 0 });
		});
		phones.done();
		// It keeps an eye on the request too.
		guard.rotation.y = 0.32 + passage(gap, 4, -1) * 0.5;
		guard.position.y = Math.sin(clock * 1.4) * 0.015;
		talk(gap);
	};
}

/* ───────── Code review ahead ───────── */

export const worker = mold(() => [
	[brick(1.02, 1.05, 0.76, 0.16), "#b98bff", [0, 1.02, 0]],
	[brick(1.06, 0.56, 0.8, 0.12), "#ff5fa8", [0, 0.8, 0]],
	...[0.68, 0.92].map((y) => [brick(1.075, 0.07, 0.815, 0), "#ffe9b0", [0, y, 0], [0, 0, 0], 1, 1.15]),
	...front(0.38, 1.24, 0.2, 1.35),
	// A moustache with a lot of experience.
	...[-1, 1].map((s) => [pill(0.06, 0.16, 10), "#4a2a86", [s * 0.12, 1.07, 0.41], [0, 0, QUARTER + s * 0.42]]),
	[ball(0.055, 10, 8), "#d8a8ff", [0, 1.14, 0.42]],
	// The hard hat.
	[ball(0.5, 22, 14), "#ffd257", [0, 1.5, 0], [0, 0, 0], [1.02, 0.66, 0.88]],
	[post(0.62, 0.62, 0.06, 26), "#ffd257", [0, 1.5, 0.08], [0.08, 0, 0], [1, 1, 0.92]],
	[brick(0.16, 0.1, 0.8, 0.04), "#f3b93a", [0, 1.82, 0], [0, 0, 0]],
	...[-1, 1].flatMap((s) => [
		[pill(0.09, 0.26), "#5a3aa8", [s * 0.24, 0.28, 0]],
		[brick(0.28, 0.16, 0.42, 0.06), "#2a1746", [s * 0.24, 0.08, 0.06]],
	]),
	[pill(0.075, 0.34), "#b98bff", [0.6, 0.9, 0.1], [0.5, 0, 0.35]],
	[ball(0.1, 10, 8), "#e6cbff", [0.68, 0.7, 0.26]],
]);
const paddle = mold(() => [
	[post(0.035, 0.035, 1.5, 8), "#e6cbff", [0, 0, 0]],
	[post(0.52, 0.52, 0.06, 8), "#f4eaff", [0, 1.12, 0], [QUARTER, Math.PI / 8, 0]],
]);
const traffic = mold(() => [
	[brick(0.5, 0.05, 0.5, 0.02), "#3a1f6e", [0, 0.025, 0]],
	[cone(0.18, 0.62, 18), "#ff5fa8", [0, 0.34, 0]],
	[post(0.085, 0.125, 0.13, 18), "#fff0fa", [0, 0.36, 0], [0, 0, 0], 1, 1.15],
]);
const barrier = mold(() => [
	...[-0.85, 0.85].flatMap((x) => [
		...[-1, 1].map((s) => [brick(0.07, 1.05, 0.07, 0.01), "#cdb6ff", [x, 0.5, s * 0.17], [s * -0.32, 0, 0]]),
	]),
	...[0.5, 0.9].flatMap((y) => Array.from({ length: 7 }, (_, i) => [brick(0.32, 0.26, 0.07, 0), i % 2 ? "#fff0fa" : "#ff4f9e", [(i - 3) * 0.32, y, 0]])),
]);
const lampOn = mold(() => [[ball(0.1, 12, 9), "#ffb84d", [0, 1.14, 0], [0, 0, 0], [1, 1.1, 1], 2.6]]);

export function review(kit, group, says) {
	const one = kit.shop.put(group, worker, 2.3, 0, 0, -0.3, 1.12);
	const hold = new Group();
	hold.position.set(-0.62, 1, 0.34);
	one.add(hold);
	const sign = kit.shop.put(hold, paddle, 0, 0.2, 0);
	[["STOP", "#e0246e", 0.036], ["LGTM", "#7a2ff0", -0.036]].forEach(([text, paper, z]) => {
		const face = plate(board(kit, text, { ink: "#ffffff", paper, width: 256, height: 128, size: 92 }), 0.82, 0.41);
		face.position.set(0, 1.12, z);
		if (z < 0) face.rotation.y = Math.PI;
		sign.add(face);
	});
	kit.shop.put(group, barrier, -2.75, 0, -0.3, 0.2, 1.1);
	const lamps = [-0.7, 0.7].map((x) => kit.shop.put(group, lampOn, -2.75 + x * 1.08, 0.06, -0.3 - x * 0.22, 0.2, 1.1));
	kit.shop.plant(group, traffic, [6, 4, 2, 0, -2].flatMap((z, i) => [-1, 1].map((s) => ({ x: s * (1.72 + (i % 2) * 0.06), z: z + s * 0.4, ry: i + s }))).filter(({ x, z }) => x < 0 || Math.abs(z) > 1));
	const talk = talker(kit, { body: one, height: 2.2 }, says, 13);
	const approve = scene(8, 5.5, 0.6);
	return (clock, dt, gap) => {
		const t = smooth(approve(gap, dt));
		sign.rotation.y = t * Math.PI;
		sign.position.y = 0.2 + Math.sin(t * Math.PI) * 0.25;
		hold.rotation.z = 0.16 + Math.sin(clock * 2.2) * 0.05;
		one.position.y = Math.sin(t * Math.PI) * 0.12;
		one.rotation.y = -0.3 - passage(gap, 5, 0) * 0.4;
		lamps.forEach((lamp, i) => (lamp.children[0].material = Math.sin(clock * 6 + i * Math.PI) > 0 ? kit.shop.light : kit.dimLight));
		talk(gap);
	};
}

/* ───────── The bugs protest ───────── */

const pole = mold(() => [[post(0.025, 0.025, 1.3, 6), "#e6cbff", [0, 0.65, 0]], [brick(1.36, 0.7, 0.05, 0.02), "#f4eaff", [0, 1.3, -0.01]]]);

export function protest(kit, group, says) {
	const crowd = Array.from({ length: 13 }, (_, i) => {
		const line = Math.floor(i / 4);
		const x = i === 12 ? 0 : -1.65 + (i % 4) * 1.1 + (line % 2 ? 0.25 : -0.12);
		return { home: x, x, z: i === 12 ? 1.4 : -line * 1.35, s: i === 12 ? 1.75 : 1.25 + (i % 3) * 0.12, side: x + (i % 2 ? 0.01 : -0.01) < 0 ? -1 : 1, turn: -QUARTER, line };
	});
	const marchers = kit.shop.plant(group, bug, crowd);
	const signs = [["WE ARE\nFEATURES", 12], ["WORKS ON\nMY MACHINE", 5], ["NO MORE\nTESTS", 6], ["undefined\nIS OK", 8]].map(([text, who]) => {
		const sign = kit.shop.put(group, pole);
		const face = plate(board(kit, text, { width: 384, height: 190, size: 84 }), 1.28, 0.63);
		face.position.set(0, 1.3, 0.02);
		sign.add(face);
		return { sign, who };
	});
	const mouth = signs[0].sign;
	const talk = talker(kit, { body: mouth, height: 1.8 }, says, 14);
	const scatter = scene(8.5, 2.5, 1.2);
	return (clock, dt, gap) => {
		const t = scatter(gap, dt);
		const ease = 1 - Math.exp(-dt * 7);
		crowd.forEach((one, i) => {
			// The ones in front make way first.
			const run = smooth(MathUtils.clamp(t * 1.5 - one.line * 0.16, 0, 1));
			const goal = MathUtils.lerp(one.home, one.side * (2.2 + (i % 3) * 0.62), run);
			const step = goal - one.x;
			one.x = goal;
			const wish = run > 0.02 && run < 0.98 ? (one.side > 0 ? 0 : -Math.PI) : -QUARTER - one.side * run * 0.55;
			one.turn += (wish - one.turn) * ease;
			const pace = 1 + Math.min(1.6, Math.abs(step) * 20);
			one.hop = Math.abs(Math.sin(clock * 6 * pace + i * 1.1));
			marchers.move(i, { x: one.x, y: (Math.abs(one.x) < 1.35 ? 0.06 : 0) + one.hop * 0.13, z: one.z, ry: one.turn, rx: Math.sin(clock * 6 * pace + i) * 0.09, s: one.s });
		});
		marchers.done();
		signs.forEach(({ sign, who }) => {
			const { x, z, s, hop } = crowd[who];
			sign.position.set(x + 0.28 * s, 0.3 + hop * 0.2, z + 0.12);
			sign.rotation.z = Math.sin(clock * 5 + who) * 0.09;
		});
		talk(gap);
	};
}

/* ───────── Somebody took the stairs ───────── */

const STEPS = 7;
const stairs = mold(() => [
	...Array.from({ length: STEPS }, (_, i) => {
		// One of them is gone, and nobody remembers why it was there.
		const broken = i === 4;
		return broken
			? [[brick(0.6, 0.12, 0.44, 0.03), "#8a63dd", [-0.62, 0.3 * i + 0.06, -i * 0.46], [0.25, 0, -0.5]]]
			: [
					[brick(1.7, 0.14, 0.5, 0.04), "#b48cff", [0, 0.3 * i + 0.23, -i * 0.46]],
					[brick(1.55, 0.3 * (i + 1) - 0.1, 0.42, 0.02), "#5a34a8", [0, (0.3 * (i + 1) - 0.1) / 2, -i * 0.46 - 0.02]],
					[brick(1.6, 0.025, 0.025, 0), "#ff5fc4", [0, 0.3 * i + 0.3, 0.235 - i * 0.46], [0, 0, 0], 1, 1.3],
				];
	}).flat(),
	...[-1, 1].flatMap((s) => [
		...[0, 3, 6].map((i) => [post(0.035, 0.035, 0.9, 8), "#cdb6ff", [s * 0.82, 0.3 * i + 0.7, -i * 0.46]]),
		[brick(0.07, 0.07, 1.75, 0.02), "#e0c8ff", [s * 0.82, 1.62, -0.68], [0.58, 0, 0]],
	]),
]);
const old = mold(() => [
	[brick(1.02, 0.86, 0.66, 0.1), "#e2cfff", [0, 0.86, 0]],
	[brick(0.72, 0.6, 0.42, 0.1), "#c9b0f0", [0, 0.88, -0.42]],
	[brick(0.78, 0.6, 0.03, 0.01), "#1b0d33", [0, 0.9, 0.33]],
	...[-1, 1].flatMap((s) => [
		[brick(0.15, 0.055, 0.01, 0), "#ffb0f0", [s * 0.18, 0.98, 0.352], [0, 0, 0], 1, 1.7],
		[ring(0.135, 0.018, Math.PI * 2, 22, 6), "#ffe3a8", [s * 0.18, 0.96, 0.39]],
		[pill(0.075, 0.2), "#7a55c8", [s * 0.26, 0.3, 0.2], [1.2, 0, 0]],
		[ball(0.12, 11, 8), "#4a2a86", [s * 0.26, 0.16, 0.42], [0, 0, 0], [0.9, 0.6, 1.25]],
		[pill(0.05, 0.13, 8), "#fff6fd", [s * 0.1, 0.78, 0.37], [0, 0, QUARTER + s * 0.35]],
	]),
	[brick(0.09, 0.018, 0.02, 0), "#ffe3a8", [0, 0.97, 0.4]],
	// Decades of cables.
	...[-0.2, -0.1, 0, 0.1, 0.2].map((x, i) => [pill(0.055, [0.14, 0.26, 0.34, 0.24, 0.15][i], 8), "#fff6fd", [x, 0.6 - [0, 0.05, 0.08, 0.05, 0][i], 0.35]]),
	[brick(0.4, 0.045, 0.02, 0), "#2a1746", [0.2, 0.5, 0.33]],
	[brick(1.1, 0.12, 0.74, 0.04), "#c9b0f0", [0, 0.42, 0]],
	[post(0.028, 0.028, 1, 8), "#8a4a9c", [0.72, 0.42, 0.34], [0.12, 0, -0.1]],
	[ring(0.09, 0.028, Math.PI, 14, 7), "#8a4a9c", [0.68, 0.92, 0.4], [0, 0.4, 0]],
	[ball(0.1, 10, 8), "#e2cfff", [0.68, 0.86, 0.38]],
]);
const tape = mold(() => Array.from({ length: 12 }, (_, i) => [brick(0.2, 0.13, 0.015, 0), i % 2 ? "#fff0fa" : "#ff4f9e", [(i - 5.5) * 0.2, Math.sin((i / 11) * Math.PI) * -0.12, 0], [0, 0, Math.cos((i / 11) * Math.PI) * -0.1]]));

export function legacy(kit, group, says) {
	const flight = kit.shop.put(group, stairs, -3.55, 0, -0.9, 0.62, 1.25);
	kit.shop.put(flight, tape, 0, 0.72, 0.34);
	const note = plate(board(kit, "LEGACY\nmind the gap", { width: 384, height: 190, size: 78 }), 1.02, 0.5);
	note.position.set(-0.2, 0.36, 0.4);
	flight.add(note);
	const one = kit.shop.put(group, old, -2.25, 0, 1.8, 0.18, 1.25);
	const talk = talker(kit, { body: one, height: 1.8 }, says, 12);
	return (clock, dt, gap) => {
		// It nods off now and then, and wakes up when somebody passes.
		const awake = passage(gap, 14, 9);
		one.rotation.x = (1 - awake) * (0.16 + Math.sin(clock * 0.9) * 0.06) + Math.sin(clock * 2.4) * 0.03 * awake;
		one.rotation.y = 0.18 + passage(gap, 6, 0) * 0.45;
		talk(gap);
	};
}

/* ───────── Customs, 12 units above the ground ───────── */

const RIBS = 12;
const balloon = mold(() => [
	...Array.from({ length: RIBS }, (_, i) => [new SphereGeometry(1.5, 3, 18, (i / RIBS) * Math.PI * 2, (Math.PI * 2) / RIBS, 0, Math.PI * 0.82), i % 2 ? "#ff6fc0" : "#8b4dff", [0, 4.1, 0], [0, 0, 0], [1, 1.12, 1], i % 2 ? 0.95 : 0.9]),
	[post(0.83, 0.5, 0.62, 24, true), "#6a2fd8", [0, 2.42, 0]],
	[ring(0.5, 0.04, Math.PI * 2, 24, 6), "#ffd0f2", [0, 2.11, 0], [QUARTER, 0, 0], 1, 1.4],
	...[-1, 1].flatMap((x) => [-1, 1].map((z) => [post(0.014, 0.014, 1.32, 5), "#e6cbff", [x * 0.42, 1.5, z * 0.42], [z * 0.045, 0, -x * 0.045]])),
	// The basket.
	[brick(1.02, 0.66, 1.02, 0.1), "#a5613f", [0, 0.5, 0]],
	...[0.28, 0.46, 0.64].map((y) => [brick(1.06, 0.05, 1.06, 0.02), "#c98a5e", [0, y, 0]]),
	[brick(1.12, 0.1, 1.12, 0.04), "#ffd0f2", [0, 0.84, 0]],
	...[-1, 1].map((s) => [ball(0.13, 10, 8), "#e6b58f", [s * 0.56, 0.42, 0.56], [0, 0, 0], [1, 1.3, 1]]),
]);
const flame = mold(() => [[cone(0.13, 0.5, 12), "#ffb04d", [0, 0.25, 0], [0, 0, 0], 1, 2.6], [cone(0.07, 0.3, 10), "#fff0c8", [0, 0.17, 0], [0, 0, 0], 1, 2.2]]);
export const officer = mold(() => [
	[brick(0.7, 0.72, 0.52, 0.12), "#8fa0ff", [0, 0.36, 0]],
	...front(0.265, 0.46, 0.14, 1.05),
	smile(0.06, 0.27, 0.36),
	[brick(0.74, 0.12, 0.56, 0.05), "#2c1a66", [0, 0.72, 0]],
	[post(0.44, 0.38, 0.16, 22), "#3b2490", [0, 0.86, 0], [0.06, 0, 0], [1, 1, 0.85]],
	[brick(0.6, 0.04, 0.24, 0.02), "#1a1026", [0, 0.72, 0.33], [0.25, 0, 0]],
	[ball(0.07, 10, 8), "#ffd257", [0, 0.86, 0.35], [0, 0, 0], [1, 1, 0.4], 1.3],
]);
const greeting = mold(() => [[pill(0.055, 0.3), "#8fa0ff", [0, 0.2, 0]], [ball(0.09, 10, 8), "#dfe4ff", [0, 0.44, 0]]]);

/** A sheet of paper, folded the way everybody learns at school. It flies toward -z. */
function dart() {
	const [nose, left, right, fold, keel] = [[0, 0, -0.46], [-0.3, 0.06, 0.3], [0.3, 0.06, 0.3], [0, 0, 0.3], [0, -0.17, 0.26]];
	const sides = [[nose, left, fold], [nose, fold, right], [nose, fold, keel]];
	const corners = sides.flatMap(([a, b, c]) => [a, b, c, a, c, b]).flat();
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(corners, 3));
	geometry.computeVertexNormals();
	return geometry;
}
const plane = mold(() => [[dart(), "#f0e6ff", [0, 0, 0], [0, 0, 0], 1, 0.92]]);

export function customs(kit, group, says) {
	const craft = kit.shop.put(group, balloon, 3.05, 0, -0.4, 0.2, 1.05);
	const fire = kit.shop.put(craft, flame, 0, 1.95, 0);
	const one = kit.shop.put(craft, officer, 0, 0.72, 0.1, -0.35, 1.08);
	const arm = kit.shop.put(one, greeting, -0.36, 0.3, 0.05);
	const flock = Array.from({ length: 9 }, (_, i) => ({ side: i % 2 ? 1 : -1, x: 1.7 + kit.seeded(i * 3.3) * 2.1, y: 0.9 + kit.seeded(i * 7.1) * 2.6, s: 0.95 + kit.seeded(i * 1.7) * 0.5 }));
	const papers = kit.shop.plant(group, plane, flock.map(({ x, y, s }) => ({ x, y, z: 0, s })));
	const talk = talker(kit, { body: one, height: 1.35 }, says, 13);
	return (clock, dt, gap) => {
		const lift = Math.sin(clock * 0.8) * 0.12;
		craft.position.y = 0.15 + lift;
		craft.rotation.z = Math.sin(clock * 0.6) * 0.03;
		fire.scale.set(1, 0.7 + Math.sin(clock * 23) * 0.15 + Math.max(0, Math.sin(clock * 0.8 + 1)) * 0.7, 1);
		arm.rotation.z = 0.9 + Math.sin(clock * 7) * 0.35 * passage(gap, 16, 11);
		// Everybody brings papers. They come from behind and are faster than the request.
		flock.forEach((f, i) => {
			const t = (clock * 0.13 + i / flock.length) % 1;
			const sway = Math.sin(clock * 1.3 + i * 2);
			papers.move(i, {
				x: f.side * f.x + sway * 0.35,
				y: f.y + Math.sin(t * Math.PI * 3 + i) * 0.45,
				z: MathUtils.lerp(16, -12, t),
				rx: -Math.cos(t * Math.PI * 3 + i) * 0.16,
				rz: Math.cos(clock * 1.3 + i * 2) * 0.35,
				s: f.s * Math.min(1, t * 9, (1 - t) * 9) + 0.001,
			});
		});
		papers.done();
		talk(gap);
	};
}

/* ───────── The garbage collector ───────── */

const truck = mold(() => [
	// A cloud makes a good bed.
	...[[-1.1, 0.1, 0.6, 0.7], [1.1, 0.08, 0.5, 0.75], [0, 0, 1.1, 0.8], [-0.9, 0.05, -1.2, 0.85], [0.95, 0.02, -1.3, 0.8], [0, 0.05, -0.4, 1.05]].map(([x, y, z, r]) => [ball(1, 18, 12), "#cdb2ff", [x, y, z], [0, 0, 0], [r * 1.15, r * 0.55, r]]),
	[brick(1.7, 1.3, 1.05, 0.2), "#a565ff", [0, 1.35, 0.95]],
	[brick(1.42, 0.6, 0.06, 0.12), "#2a1450", [0, 1.55, 1.47]],
	[brick(1.76, 0.24, 0.3, 0.08), "#5a2fb0", [0, 0.72, 1.42]],
	...[-1, 1].flatMap((s) => [
		[ball(0.14, 12, 9), "#ffe0f4", [s * 0.62, 0.98, 1.47], [0, 0, 0], [1, 1, 0.5], 0.9],
		[ball(0.1, 10, 8), "#ff8fd0", [s * 0.58, 1.3, 1.5], [0, 0, 0], [1.1, 0.6, 0.35]],
		[brick(0.1, 0.4, 0.22, 0.04), "#5a2fb0", [s * 0.95, 1.6, 1.25]],
		...[0.95, -1.1].map((z) => [post(0.4, 0.4, 0.26, 22), DARK, [s * 0.82, 0.5, z], [0, 0, QUARTER]]),
	]),
	// Whatever nobody needs any more goes in here.
	[brick(1.85, 1.75, 2.1, 0.22), "#ff6fb8", [0, 1.62, -0.8]],
	...[-0.6, 0, 0.6].map((z) => [brick(1.92, 1.5, 0.12, 0.05), "#e0559c", [0, 1.62, z - 0.8]]),
	...[[0.62, 2.6, -0.4, 0.3], [-0.5, 2.62, -0.7, 0.34], [0.1, 2.72, -1.1, 0.36], [0.55, 2.55, -1.4, 0.26]].map(([x, y, z, r]) => [ball(r, 7, 5), "#8f6fd8", [x, y, z], [x * 3, y, z]]),
	// A nightcap, of course.
	[ring(0.5, 0.09, Math.PI * 2, 24, 8), "#5f6dff", [0.12, 2.02, 0.95], [QUARTER, -0.12, 0], [1, 1, 0.9]],
	[post(0.36, 0.5, 0.34, 20), "#9fa8ff", [0.16, 2.2, 0.95], [0, 0, -0.2]],
	[post(0.2, 0.36, 0.3, 18), "#5f6dff", [0.27, 2.49, 0.95], [0, 0, -0.42]],
	[cone(0.2, 0.62, 14), "#9fa8ff", [0.58, 2.7, 0.95], [0, 0, -1.25]],
	[ball(0.13, 12, 9), "#ffe08a", [0.92, 2.76, 0.95]],
]);
const lids = mold(() => [[ring(0.15, 0.03, Math.PI, 18, 6), "#ffb0f0", [-0.33, 1.6, 1.51], [0, 0, Math.PI], [1, 0.75, 1], 1.5]]);
const lid = mold(() => [[ring(0.15, 0.03, Math.PI, 18, 6), "#ffb0f0", [0.33, 1.6, 1.51], [0, 0, Math.PI], [1, 0.75, 1], 1.5]]);
const peek = mold(() => [
	[ball(0.18, 16, 11), "#fff6fd", [0.33, 1.56, 1.49], [0, 0, 0], [1, 1, 0.3], 1.1],
	[ball(0.08, 12, 9), DARK, [0.3, 1.53, 1.545], [0, 0, 0], [1, 1, 0.3]],
	[brick(0.42, 0.16, 0.06, 0.03), "#2a1450", [0.33, 1.7, 1.54], [0, 0, 0.12]],
]);
const snore = mold(() => [
	[brick(0.34, 0.07, 0.07, 0.02), "#f0c8ff", [0, 0.17, 0], [0, 0, 0], 1, 1.5],
	[brick(0.4, 0.07, 0.07, 0.02), "#f0c8ff", [0, 0, 0], [0, 0, 0.78], 1, 1.5],
	[brick(0.34, 0.07, 0.07, 0.02), "#f0c8ff", [0, -0.17, 0], [0, 0, 0], 1, 1.5],
]);

/** It frees memory, but only when it feels like it. */
export function sleeper(kit, group, says) {
	const one = kit.shop.put(group, truck, -3, 0, -0.4, 0.42, 0.95);
	kit.shop.put(one, lids);
	const [shut, open] = [kit.shop.put(one, lid), kit.shop.put(one, peek)];
	const dream = [0, 1, 2].map(() => kit.shop.put(one, snore));
	const talk = talker(kit, { body: one, height: 3.1 }, says, 9.5);
	return (clock, dt, gap) => {
		const stirred = gap < 9.5 && gap > -2;
		shut.visible = !stirred;
		open.visible = stirred;
		const breath = Math.sin(clock * 1.5);
		one.scale.set(0.95 * (1 + breath * 0.012), 0.95 * (1 + breath * 0.022), 0.95);
		one.position.y = Math.sin(clock * 0.7) * 0.06;
		dream.forEach((letter, i) => {
			const t = (clock * 0.24 + i / 3) % 1;
			letter.position.set(0.75 + t * 0.9 + Math.sin(t * 7 + i) * 0.12, 2.7 + t * 1.8, 1.1);
			letter.rotation.z = Math.sin(t * 5 + i) * 0.25;
			letter.scale.setScalar(stirred ? 0.001 : Math.sin(t * Math.PI) * (0.7 + t * 0.9) + 0.001);
		});
		talk(gap);
	};
}
