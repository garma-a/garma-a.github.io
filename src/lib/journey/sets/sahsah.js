import { Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry } from "three";
import { coin, die, mark, pad } from "../worlds/arcade.js";
import { ball, brick, cone, lathe, mold, pill, post, ring } from "../worlds/mold.js";
import { actor } from "./parts/actor.js";
import { around } from "./parts/furniture.js";
import { framed, truss } from "./parts/signs.js";

const partyHat = (color, dots) =>
	mold(() => [
		[cone(0.105, 0.27, 24), color, [0, 0.135, 0], [0, 0, 0], 1, 0, "paper"],
		...around(9, (i) => {
			const [y, a] = [0.03 + i * 0.022, i * 2.4];
			const r = 0.105 * (1 - y / 0.27) + 0.002;
			return [ball(0.0125, 8, 6), dots, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [1, 1, 0.4], 0, "paper"];
		}),
		...around(9, (i, a) => [ball(0.017, 7, 5), "#fff6e0", [Math.sin(a) * 0.018, 0.275 + Math.cos(a * 2) * 0.012, Math.cos(a) * 0.018], [0, 0, 0], 1, 0, "cloth"]),
		[ring(0.105, 0.006, Math.PI * 2, 24, 5), dots, [0, 0.004, 0], [Math.PI / 2, 0, 0], 1, 0, "cloth"],
	]);

/** A desk for a contestant. Three lamps for the points sit in its front. */
const lectern = (ink) => mold(() => [
	[brick(1.18, 0.1, 0.72, 0.02), "#1a2560", [0, 0.05, 0], [0, 0, 0], 1, 0, "plastic"],
	[brick(1.02, 0.86, 0.5, 0.05), ink, [0, 0.53, 0], [0, 0, 0], 1, 0, "enamel"],
	[brick(0.9, 0.3, 0.02, 0.008), "#101a4d", [0, 0.73, 0.252], [0, 0, 0], 1, 0, "enamel"],
	[brick(0.9, 0.24, 0.02, 0.008), "#101a4d", [0, 0.36, 0.252], [0, 0, 0], 1, 0, "enamel"],
	[brick(1.22, 0.06, 0.64, 0.02), "#e9dcc0", [0, 0.99, 0.02], [0.06, 0, 0], 1, 0, "wood"],
	...[-1, 1].map((s) => [brick(0.03, 0.8, 0.03, 0.006), "#e0b04a", [s * 0.52, 0.53, 0.24], [0, 0, 0], 1, 0, "gold"]),
	...[-0.38, 0, 0.38].map((x) => [ring(0.095, 0.014, Math.PI * 2, 24, 7), "#e0b04a", [x * 0.76, 0.36, 0.266], [0, 0, 0], 1, 0, "gold"]),
	// Cards with notes, a microphone, and a button of its own.
	[brick(0.17, 0.012, 0.11, 0), "#f5efe0", [-0.3, 1.03, 0.08], [0.06, 0.3, 0], 1, 0, "paper"],
	[brick(0.17, 0.012, 0.11, 0), "#e8e0cc", [-0.27, 1.024, 0.1], [0.06, 0.05, 0], 1, 0, "paper"],
	[pill(0.007, 0.22, 6), "#20242f", [0.34, 1.12, 0.05], [-0.4, 0, 0.12], 1, 0, "metal"],
	[pill(0.024, 0.045, 10), "#2a2f3c", [0.325, 1.235, 0.0], [-0.4, 0, 0.12], 1, 0, "rubber"],
	[post(0.075, 0.085, 0.03, 20), "#20242f", [0.02, 1.03, 0.1], [0.06, 0, 0], 1, 0, "plastic"],
	[ball(0.06, 16, 10), "#e8423a", [0.02, 1.045, 0.1], [0, 0, 0], [1, 0.6, 1], 0, "plastic"],
]);

/** The housing of the big buzzer. The dome in its middle moves on its own. */
const housing = mold(() => [
	[lathe([[0.001, 0], [1.52, 0], [1.56, 0.05], [1.52, 0.12], [1.42, 0.16], [1.36, 0.4], [1.3, 0.5], [1.12, 0.56], [1.08, 0.62], [0.92, 0.62], [0.92, 0.7], [0.001, 0.7]], 56), "#22307c", [0, 0.02, 0], [0, 0, 0], 1, 0, "enamel"],
	[ring(1.0, 0.045, Math.PI * 2, 60, 9), "#e0b04a", [0, 0.655, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
	[ring(1.5, 0.025, Math.PI * 2, 60, 6), "#e0b04a", [0, 0.15, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
	...around(16, (i, a) => [post(0.022, 0.022, 0.02, 6), "#c9ced8", [Math.sin(a) * 1.46, 0.165, Math.cos(a) * 1.46], [0, 0, 0], 1, 0, "metal"]),
	// Stripes around its side.
	...around(24, (i, a) => [brick(0.17, 0.2, 0.02, 0.004), i % 2 ? "#ffd23c" : "#19245f", [Math.sin(a) * 1.395, 0.3, Math.cos(a) * 1.395], [-0.25, a, 0], 1, 0, "enamel"]),
]);

const LIGHTS = 20;
const PAPER = 70;
const COINS = 8;
// Where the buzzer is, in the middle of the road.
const BUZZER = 1.15;

/** Sahsah: a quiz show on both sides of the road, and a buzzer that blocks it until it is time to go. */
export function sahsah(kit, group) {
	const { palette } = kit;
	const buzzer = new Group();
	buzzer.position.z = BUZZER;
	buzzer.scale.setScalar(0.76);
	group.add(buzzer);
	kit.shop.put(buzzer, housing);
	const dome = new Mesh(new SphereGeometry(0.82, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new MeshStandardMaterial({ color: "#e8302a", roughness: 0.22, emissive: "#ff2a1c", emissiveIntensity: 0.25 }));
	dome.scale.y = 0.62;
	dome.position.y = 0.78;
	buzzer.add(dome);

	const lights = new InstancedMesh(new SphereGeometry(0.5, 10, 8), new MeshBasicMaterial(), LIGHTS);
	for (let i = 0; i < LIGHTS; i++) {
		const angle = (i / LIGHTS) * Math.PI * 2 - Math.PI / 2;
		kit.place(lights, i, Math.cos(angle) * 1.21, 0.575, Math.sin(angle) * 1.21, 0.1, 0.08, 0.1);
		lights.setColorAt(i, kit.color.copy(kit.asleep));
	}
	buzzer.add(lights);

	const sides = [
		{ name: "You", x: -2.3, ink: "#c93f36", hat: ["#f2452f", "#ffe9a8"], looks: { hair: "long", tint: "#3a2418", wear: "hoodie", top: "#f0b13c", trim: "#fff3d8", legs: "#2c3a66", skin: 1 } },
		{ name: "Rivals", x: 2.3, ink: "#1f8f98", hat: ["#35cfd8", "#fff6e0"], looks: { hair: "neat", tint: "#1e1512", wear: "jumper", top: "#3f9c8f", trim: "#2a6f66", legs: "#3b2f4f", skin: 2, beard: true, glasses: "#2b2b33" } },
	].map(({ name, x, ink, hat, looks }) => {
		const spot = new Group();
		spot.position.set(x, 0, 0.55);
		spot.rotation.y = x < 0 ? 0.28 : -0.28;
		group.add(spot);
		kit.shop.put(spot, lectern(ink));
		const text = kit.sign(name, 0.92);
		text.position.set(0, 0.72, 0.27);
		spot.add(text);
		const who = actor(kit, spot, { z: -0.5, ...looks });
		const cap = kit.shop.put(who.person.head, partyHat(...hat), x < 0 ? 0.03 : -0.03, 0.37, -0.01);
		cap.rotation.z = x < 0 ? -0.12 : 0.12;
		const points = [-1, 0, 1].map((i) => {
			const lamp = new Mesh(new SphereGeometry(0.075, 18, 12), new MeshBasicMaterial({ color: "#1c2a66" }));
			lamp.scale.z = 0.4;
			lamp.position.set(i * 0.29, 0.36, 0.262);
			spot.add(lamp);
			return lamp;
		});
		return { who, points };
	});
	const [you, rival] = sides.map(({ who }) => who);
	const points = sides.map((side) => side.points);
	const dice = [kit.shop.put(group, die, -3.05, 0.32, 1.9, 0.5, 0.64), kit.shop.put(group, die, -2.25, 0.26, 2.35, 1.1, 0.52)];
	const controls = kit.shop.put(group, pad, 2.35, 0.55, 2.1, -0.35, 0.5);
	controls.rotation.x = -0.9;
	const signs = [-1, 1].map((side) => kit.shop.put(group, mark, side * 2.75, 3.05, -1.1, 0, 0.85));

	// The big screen hangs from a beam over the road.
	const screen = kit.picture(group, kit.data.image, 3.1, 1.72, 0, 3.55, -1.1, { whole: true });
	kit.shop.put(
		group,
		mold([
			...[-1, 1].flatMap((s) => [
				...truss("y", 4.75, 0.26, 10, "#2f5fd0", [s * 2.15, 0.1, -1.3]),
				[brick(0.6, 0.12, 0.6, 0.02), "#8b8a90", [s * 2.15, 0.06, -1.3], [0, 0, 0], 1, 0, "hewn"],
				[brick(0.04, 0.2, 0.04, 0), "#aab2bf", [s * 1.2, 4.55, -1.24], [0, 0, 0], 1, 0, "metal"],
			]),
			...truss("x", 4.1, 0.28, 11, "#2f5fd0", [-2.05, 4.78, -1.3]),
			...framed(3.1, 1.72, { frame: "#e0453c", face: palette.card, edge: 0.13, deep: 0.16 }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + 3.55, z - 1.11], ...rest]),
			// Lamps all around it, like at a fair.
			...around(40, (i) => {
				const [w, h] = [3.23, 1.85];
				let far = ((i + 0.5) / 40) * (w + h) * 2;
				const spots = [[w, () => [far - w / 2, h / 2]], [h, () => [w / 2, h / 2 - far]], [w, () => [w / 2 - far, -h / 2]], [h, () => [-w / 2, far - h / 2]]];
				for (const [long, at] of spots) {
					if (far <= long) return [ball(0.028, 9, 7), "#ffe9a8", [at()[0], 3.55 + at()[1], -1.06], [0, 0, 0], 1, 1.8];
					far -= long;
				}
			}),
		])
	);
	screen.position.z = -1.105;

	// Coins on the road. The request picks them up on its way out.
	const money = kit.shop.plant(group, coin, Array.from({ length: COINS }, (_, i) => ({ x: 0, y: 0.62, z: -1.9 - i * 1.25, s: 0.86 })));

	// Confetti
	const paper = new InstancedMesh(kit.flat, new MeshBasicMaterial({ side: 2 }), PAPER);
	paper.frustumCulled = false;
	const bits = Array.from({ length: PAPER }, (_, i) => {
		paper.setColorAt(i, kit.color.set(["#ffd23c", "#3fdce0", "#f2452f"][i % 3]));
		return { x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, spin: kit.seeded(i) * 9 };
	});
	paper.visible = false;
	group.add(paper);

	let left = 1;
	let press = 0;
	let party = 0;
	let sunk = 0;

	return {
		targets: [dome, you.reach, rival.reach],
		click: () => kit.tell("buzz"),
		act(action, { value, score }) {
			if (action === "clock") return void (left = value);
			if (action === "ask") {
				press = 1;
				left = 1;
				rival.waits = you.waits = true;
				return;
			}
			if (score) score.forEach((n, side) => points[side].forEach((lamp, i) => lamp.material.color.copy(i < n ? kit.hot : kit.asleep)));
			if (action === "reset") return;
			const winner = action === "right" ? you : rival;
			const loser = winner === you ? rival : you;
			you.waits = rival.waits = false;
			winner.hop(4);
			winner.joy = 2.4;
			loser.mood = 2;
			if (action === "right") {
				party = 3.2;
				bits.forEach((b, i) => {
					const angle = kit.seeded(i * 3) * Math.PI * 2;
					const push = 0.6 + kit.seeded(i * 7) * 1.7;
					Object.assign(b, { x: 0, y: 1, z: BUZZER, vx: Math.cos(angle) * push, vz: Math.sin(angle) * push * 0.6, vy: 3.6 + kit.seeded(i * 5) * 2.4 });
				});
			}
			kit.say(action === "right" ? "They cheated! ...Did they cheat?" : "One point for the rivals. Thank you!", rival);
		},
		update(dt, ease, clock) {
			press *= Math.exp(-dt * 7);
			dome.scale.y = 0.62 * (1 - press * 0.55);
			dome.material.emissiveIntensity = 0.3 + press * 1.6 + Math.sin(clock * 3) * 0.1;
			const lit = Math.ceil(left * LIGHTS);
			for (let i = 0; i < LIGHTS; i++) lights.setColorAt(i, kit.color.copy(i < lit ? (left < 0.34 ? kit.hot : kit.ice) : kit.asleep));
			lights.instanceColor.needsUpdate = true;
			signs.forEach((s, i) => s.rotation.set(0, Math.sin(clock * 0.9 + i * 2) * 0.7, 0));
			// Whoever goes on gets a free road.
			const rolling = kit.ball.z - group.position.z;
			sunk += ((rolling < 3.4 ? 1 : 0) - sunk) * ease(9);
			buzzer.position.y = -sunk * 1.15;
			buzzer.visible = sunk < 0.98;
			money.spots.forEach((s, i) => {
				const taken = MathUtils.clamp((s.z - rolling + 0.25) / 1.3, 0, 1);
				money.move(i, { ...s, y: s.y + Math.sin(clock * 2 + i) * 0.05 + taken * 1.5, ry: clock * 2 + i * 0.5 + taken * 9, s: s.s * (1 - taken * taken) + 0.001 });
			});
			money.done();
			dice.forEach((d, i) => (d.position.y = 0.32 - i * 0.06 + Math.abs(Math.sin(clock * 3)) * press * 0.4));
			for (const c of [you, rival]) c.update(dt, ease, clock);
			party = Math.max(0, party - dt);
			paper.visible = party > 0;
			if (paper.visible) {
				bits.forEach((b, i) => {
					b.vy -= 6.5 * dt;
					b.vy = Math.max(b.vy, -1.5);
					b.x += b.vx * dt;
					b.y = Math.max(0.03, b.y + b.vy * dt);
					b.z += b.vz * dt;
					kit.spin(paper, i, b.x, b.y, b.z, clock * b.spin, clock * b.spin * 0.7, 0.13, 0.08);
				});
				paper.instanceMatrix.needsUpdate = true;
			}
		},
	};
}

sahsah.view = { width: 3.15, height: 1.85, middle: 2.15, eye: 2.2, dock: 3.9, power: 24 };
