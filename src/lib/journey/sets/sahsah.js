import { CylinderGeometry, Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import { coin, die, mark, pad } from "../worlds/arcade.js";
import { ball, brick, cone, mold, post } from "../worlds/mold.js";

const partyHat = (color) =>
	mold(() => [
		[cone(0.34, 0.72, 20), color, [0, 0.36, 0]],
		[ball(0.09, 10, 8), "#fff6e0", [0, 0.74, 0], [0, 0, 0], 1, 1.6],
	]);

const LIGHTS = 20;
const PAPER = 70;
const COINS = 8;
// Where the buzzer is, in the middle of the road.
const BUZZER = 1.15;

/** Sahsah: a quiz show on both sides of the road, and a buzzer that blocks it until it is time to go. */
export function sahsah(kit, group) {
	const { box, metal, darkMetal, glass } = kit;
	const buzzer = new Group();
	buzzer.position.z = BUZZER;
	buzzer.scale.setScalar(0.76);
	group.add(buzzer);
	const cylinder = (material, top, bottom, height, y) => {
		const mesh = new Mesh(new CylinderGeometry(top, bottom, height, 40), material);
		mesh.position.y = y;
		buzzer.add(mesh);
	};
	cylinder(darkMetal, 1.35, 1.5, 0.5, 0.35);
	cylinder(glass, 1.5, 1.65, 0.62, 0.35);
	cylinder(metal, 0.98, 1.05, 0.2, 0.7);
	const dome = new Mesh(new SphereGeometry(0.82, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new MeshBasicMaterial({ color: kit.accent }));
	dome.scale.y = 0.62;
	dome.position.y = 0.78;
	buzzer.add(dome);

	const lights = new InstancedMesh(kit.cube, new MeshBasicMaterial(), LIGHTS);
	for (let i = 0; i < LIGHTS; i++) {
		const angle = (i / LIGHTS) * Math.PI * 2 - Math.PI / 2;
		kit.place(lights, i, Math.cos(angle) * 1.24, 0.66, Math.sin(angle) * 1.24, 0.13, 0.08, 0.13);
		lights.setColorAt(i, kit.color.copy(kit.asleep));
	}
	buzzer.add(lights);

	const you = kit.creature(group, "You", -2.25, 0.2, 1.6, 0, 0.5);
	const rival = kit.creature(group, "Rivals", 2.25, 0.2, 1.6, 0, 0.5);
	you.look = 0.7;
	rival.look = -0.7;
	const points = [you, rival].map((c) =>
		[0, 1, 2].map((i) => box(group, new MeshBasicMaterial({ color: "#1c2a66" }), 0.26, 0.12, 0.05, c.x + (i - 1) * 0.38, 0.27, 0.95))
	);
	kit.shop.put(you.body, partyHat("#f2452f"), 0.12, 1.58, 0).rotation.z = -0.16;
	kit.shop.put(rival.body, partyHat("#35cfd8"), -0.12, 1.58, 0).rotation.z = 0.16;
	const dice = [kit.shop.put(group, die, -2.75, 0.32, 1.9, 0.5, 0.64), kit.shop.put(group, die, -1.95, 0.26, 2.35, 1.1, 0.52)];
	const controls = kit.shop.put(group, pad, 2.35, 0.55, 2.1, -0.35, 0.5);
	controls.rotation.x = -0.9;
	const signs = [-1, 1].map((side) => kit.shop.put(group, mark, side * 2.75, 3.05, -1.1, 0, 0.85));

	// The big screen hangs over the road.
	kit.picture(group, kit.data.image, 3.1, 1.72, 0, 3.62, -1.1);
	kit.shop.put(
		group,
		mold([
			...[-1.85, 1.85].flatMap((x) => [
				[post(0.07, 0.09, 4.9, 10), "#2563d8", [x, 2.45, -1.3]],
				[brick(0.4, 0.16, 0.4, 0.05), "#14245f", [x, 0.08, -1.3]],
			]),
			[brick(3.9, 0.12, 0.12, 0.03), "#2563d8", [0, 4.8, -1.3]],
			// Lamps along the top, like at a fair.
			...Array.from({ length: 11 }, (_, i) => [ball(0.075, 10, 8), i % 2 ? "#ffd23c" : "#f2452f", [(i - 5) * 0.34, 4.93, -1.24], [0, 0, 0], 1, 1.7]),
		])
	);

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
		targets: [dome, you.shell, rival.shell],
		click: () => kit.tell("buzz"),
		act(action, { value, score }) {
			if (action === "clock") return void (left = value);
			if (action === "ask") {
				press = 1;
				left = 1;
				rival.awake = you.awake = true;
				return;
			}
			if (score) score.forEach((n, side) => points[side].forEach((lamp, i) => lamp.material.color.copy(i < n ? kit.hot : kit.asleep)));
			if (action === "reset") return;
			const winner = action === "right" ? you : rival;
			const loser = winner === you ? rival : you;
			kit.hop(winner, 5);
			winner.joy = 2.4;
			loser.fear = 0;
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
			dome.material.color.copy(kit.accent).multiplyScalar(0.85 + press * 2 + Math.sin(clock * 3) * 0.12);
			const lit = Math.ceil(left * LIGHTS);
			for (let i = 0; i < LIGHTS; i++) lights.setColorAt(i, kit.color.copy(i < lit ? (left < 0.34 ? kit.hot : kit.ice) : kit.asleep));
			lights.instanceColor.needsUpdate = true;
			you.awake = rival.awake = kit.near();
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
			for (const c of [you, rival]) {
				if (c.joy > 0 && c.up === 0) kit.hop(c, 3.6);
				c.bar.material.color.copy(kit.asleep).lerp(kit.hot, c.joy > 0 ? 1 : 0.15);
				kit.move(c, dt, ease);
			}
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
