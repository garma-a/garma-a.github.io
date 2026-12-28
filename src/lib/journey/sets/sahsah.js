import { Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry } from "three";
import { ball, brick, lathe, mold, pill, post, ring } from "../worlds/mold.js";
import { actor } from "./parts/actor.js";
import { around } from "./parts/furniture.js";
import { framed, truss } from "./parts/signs.js";

/** A desk for a contestant. Three lamps for the points sit in its front. */
const lectern = (ink) => mold(() => [
	[brick(1.18, 0.1, 0.72, 0.02), "#22252e", [0, 0.05, 0], [0, 0, 0], 1, 0, "plastic"],
	[brick(1.02, 0.86, 0.5, 0.05), ink, [0, 0.53, 0], [0, 0, 0], 1, 0, "enamel"],
	[brick(0.9, 0.3, 0.02, 0.008), "#101a4d", [0, 0.73, 0.252], [0, 0, 0], 1, 0, "enamel"],
	[brick(0.9, 0.24, 0.02, 0.008), "#101a4d", [0, 0.36, 0.252], [0, 0, 0], 1, 0, "enamel"],
	[brick(1.22, 0.06, 0.64, 0.02), "#e9dcc0", [0, 0.99, 0.02], [0.06, 0, 0], 1, 0, "wood"],
	...[-1, 1].map((s) => [brick(0.03, 0.8, 0.03, 0.006), "#a9adb3", [s * 0.52, 0.53, 0.24], [0, 0, 0], 1, 0, "metal"]),
	...[-0.38, 0, 0.38].map((x) => [ring(0.095, 0.014, Math.PI * 2, 24, 7), "#a9adb3", [x * 0.76, 0.36, 0.266], [0, 0, 0], 1, 0, "metal"]),
	// Cards with notes, a microphone, and a button of its own.
	[brick(0.17, 0.012, 0.11, 0), "#f5efe0", [-0.3, 1.03, 0.08], [0.06, 0.3, 0], 1, 0, "paper"],
	[brick(0.17, 0.012, 0.11, 0), "#e8e0cc", [-0.27, 1.024, 0.1], [0.06, 0.05, 0], 1, 0, "paper"],
	[pill(0.007, 0.22, 6), "#20242f", [0.34, 1.12, 0.05], [-0.4, 0, 0.12], 1, 0, "metal"],
	[pill(0.024, 0.045, 10), "#2a2f3c", [0.325, 1.235, 0.0], [-0.4, 0, 0.12], 1, 0, "rubber"],
	[post(0.075, 0.085, 0.03, 20), "#20242f", [0.02, 1.03, 0.1], [0.06, 0, 0], 1, 0, "plastic"],
	[ball(0.06, 16, 10), "#e8423a", [0.02, 1.045, 0.1], [0, 0, 0], [1, 0.6, 1], 0, "plastic"],
]);

/** The housing of the big buzzer: a drum of painted steel on a plate, with screws, a hatch, and a cable. The dome moves on its own. */
const housing = mold(() => [
	[post(1.5, 1.52, 0.05, 48), "#4b4f55", [0, 0.045, 0], [0, 0, 0], 1, 0, "metal"],
	...around(12, (i, a) => [post(0.035, 0.035, 0.03, 6), "#b3b8be", [Math.sin(a) * 1.42, 0.08, Math.cos(a) * 1.42], [0, a, 0], 1, 0, "metal"]),
	[lathe([[0.001, 0], [1.28, 0], [1.3, 0.03], [1.24, 0.07], [1.22, 0.42], [1.16, 0.5], [1.02, 0.56], [0.98, 0.62], [0.9, 0.62], [0.9, 0.7], [0.001, 0.7]], 56), "#8f3a30", [0, 0.06, 0], [0, 0, 0], 1, 0, "enamel"],
	// The band that says: careful.
	...around(32, (i, a) => [brick(0.125, 0.17, 0.012, 0.002), i % 2 ? "#d9a52c" : "#25262a", [Math.sin(a) * 1.232, 0.25, Math.cos(a) * 1.232], [-0.05, a, 0], 1, 0, "enamel"]),
	[ring(0.96, 0.05, Math.PI * 2, 56, 9), "#7d8289", [0, 0.7, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[ring(1.18, 0.02, Math.PI * 2, 56, 6), "#7d8289", [0, 0.545, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[brick(0.36, 0.13, 0.012, 0.004), "#c9ccd0", [0, 0.44, 1.235], [-0.12, 0, 0], 1, 0, "metal"],
	[pill(0.045, 1.5, 9), "#1d1f24", [-1.75, 0.05, -0.95], [0, 0.55, Math.PI / 2], 1, 0, "rubber"],
	[brick(0.16, 0.14, 0.2, 0.02), "#2a2d33", [-1.16, 0.17, -0.62], [0, 0.55, 0], 1, 0, "plastic"],
]);

/** A curtain of heavy cloth on a rail, 1.9 wide. Every fold falls a little differently. */
const curtain = mold(() => [
	...around(19, (i) => [post(0.062, 0.075, 3.3, 10), ["#6e2528", "#7c2c2c", "#612024"][(i * 5) % 3], [(i - 9) * 0.1, 1.78, ((i * 7) % 3) * 0.035 - 0.03], [0, 0, (((i * 11) % 5) - 2) * 0.004], [1, 1, 0.8], 0, "cloth"]),
	[post(0.03, 0.03, 2.05, 8), "#2a2d33", [0, 3.46, 0], [0, 0, Math.PI / 2], 1, 0, "metal"],
	...[-0.98, 0.98].flatMap((x) => [
		[post(0.035, 0.035, 3.5, 10), "#2a2d33", [x, 1.75, -0.12], [0, 0, 0], 1, 0, "metal"],
		[brick(0.5, 0.04, 0.5, 0.01), "#2a2d33", [x, 0.02, -0.12], [0, 0, 0], 1, 0, "metal"],
		[brick(0.24, 0.13, 0.3, 0.05), "#4a4038", [x, 0.1, -0.02], [0, 0.3, 0], 1, 0, "cloth"],
	]),
]);

/** A lamp of a theatre with four flaps. It hangs on a truss and looks down to the front. */
const spotlight = [
	[ring(0.13, 0.012, Math.PI, 12, 6), "#25272c", [0, -0.12, 0], [0, 0, 0], 1, 0, "metal"],
	[post(0.105, 0.125, 0.3, 18), "#25272c", [0, -0.16, 0.04], [1.05, 0, 0], 1, 0, "enamel"],
	[post(0.112, 0.112, 0.012, 18), "#ffe9c4", [0, -0.238, 0.176], [1.05, 0, 0], 1, 2.1],
	[brick(0.24, 0.012, 0.15, 0), "#1c1e22", [0, -0.125, 0.29], [0.1, 0, 0], 1, 0, "metal"],
	[brick(0.24, 0.012, 0.15, 0), "#1c1e22", [0, -0.37, 0.2], [0.95, 0, 0], 1, 0, "metal"],
];

/** A camera on a tripod. The red lamp says that it is on. */
const camera = mold(() => [
	...around(3, (i, a) => [post(0.022, 0.016, 1.35, 8), "#2b2e33", [Math.sin(a + 0.5) * 0.26, 0.64, Math.cos(a + 0.5) * 0.26], [-Math.cos(a + 0.5) * 0.38, 0, Math.sin(a + 0.5) * 0.38], 1, 0, "metal"]),
	[post(0.05, 0.06, 0.12, 14), "#1c1e22", [0, 1.31, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.2, 0.26, 0.5, 0.02), "#33363c", [0, 1.52, 0.04], [0, 0, 0], 1, 0, "plastic"],
	[post(0.085, 0.1, 0.26, 18), "#1c1e22", [0, 1.53, -0.33], [Math.PI / 2, 0, 0], 1, 0, "rubber"],
	[post(0.075, 0.075, 0.01, 18), "#1b2a44", [0, 1.53, -0.462], [Math.PI / 2, 0, 0], 1, 0, "glass"],
	[brick(0.06, 0.05, 0.3, 0.012), "#1c1e22", [0, 1.7, 0.02], [0, 0, 0], 1, 0, "plastic"],
	[brick(0.2, 0.13, 0.03, 0.006), "#22252a", [-0.15, 1.66, 0.2], [0.1, 0.5, 0], 1, 0, "plastic"],
	[ball(0.013, 8, 6), "#ff3b30", [0.07, 1.67, -0.2], [0, 0, 0], 1, 2],
	[pill(0.012, 0.42, 8), "#1c1e22", [0.12, 1.36, 0.36], [1.25, 0, 0.1], 1, 0, "rubber"],
]);

/** A loudspeaker on a stand. */
const speaker = mold(() => [
	...around(3, (i, a) => [post(0.016, 0.016, 0.7, 7), "#25272c", [Math.sin(a) * 0.2, 0.28, Math.cos(a) * 0.2], [-Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], 1, 0, "metal"]),
	[post(0.026, 0.026, 1.4, 10), "#25272c", [0, 0.95, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.46, 0.78, 0.4, 0.03), "#26282d", [0, 2, 0], [0.06, 0, 0], 1, 0, "leather"],
	[brick(0.41, 0.72, 0.02, 0.004), "#3a3d43", [0, 1.99, 0.205], [0.06, 0, 0], 1, 0, "metal"],
	[ring(0.15, 0.012, Math.PI * 2, 28, 6), "#17181b", [0, 1.86, 0.222], [0.06, 0, 0], 1, 0, "rubber"],
	[ring(0.07, 0.01, Math.PI * 2, 22, 6), "#17181b", [0, 2.19, 0.205], [0.06, 0, 0], 1, 0, "rubber"],
]);

const LIGHTS = 20;
const PAPER = 70;
// Where the buzzer is, in the middle of the road.
const BUZZER = 1.15;

/** Sahsah: the recording of a quiz show on both sides of the road, and a buzzer that blocks it until it is time to go. */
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
		{ name: "You", x: -2.3, ink: "#c93f36", who: "player2" },
		{ name: "Rivals", x: 2.3, ink: "#1f8f98", who: "player1" },
	].map(({ name, x, ink, who: face }) => {
		const spot = new Group();
		spot.position.set(x, 0, 0.55);
		spot.rotation.y = x < 0 ? 0.28 : -0.28;
		group.add(spot);
		kit.shop.put(spot, lectern(ink));
		const text = kit.sign(name, 0.92);
		text.position.set(0, 0.72, 0.27);
		spot.add(text);
		const who = actor(kit, spot, { z: -0.5, who: face });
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
	// What a studio needs around them.
	kit.shop.plant(group, curtain, [-1, 1].map((side) => ({ x: side * 3.35, z: -1.15, ry: -side * 0.22 })));
	kit.shop.plant(group, speaker, [-1, 1].map((side) => ({ x: side * 3.55, z: 0.75, ry: -side * 0.4 })));
	kit.shop.put(group, camera, 3.15, 0, 2.75, 0.62, 1.05);

	// The big screen hangs from a beam over the road.
	const screen = kit.picture(group, kit.data.image, 3.1, 1.72, 0, 3.55, -1.1, { whole: true });
	kit.shop.put(
		group,
		mold([
			...[-1, 1].flatMap((s) => [
				...truss("y", 4.75, 0.26, 10, "#8d939b", [s * 2.15, 0.1, -1.3]),
				[brick(0.6, 0.12, 0.6, 0.02), "#8b8a90", [s * 2.15, 0.06, -1.3], [0, 0, 0], 1, 0, "hewn"],
				[brick(0.04, 0.2, 0.04, 0), "#aab2bf", [s * 1.2, 4.55, -1.24], [0, 0, 0], 1, 0, "metal"],
			]),
			...truss("x", 4.1, 0.28, 11, "#8d939b", [-2.05, 4.78, -1.3]),
			...framed(3.1, 1.72, { frame: "#33363c", face: palette.card, edge: 0.13, deep: 0.16 }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + 3.55, z - 1.11], ...rest]),
			...[-1.75, -0.6, 0.6, 1.75].flatMap((at) => spotlight.map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x + at, y + 4.72, z - 1.05], ...rest])),
		])
	);
	screen.position.z = -1.105;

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
			// Whoever goes on gets a free road.
			const rolling = kit.ball.z - group.position.z;
			sunk += ((rolling < 3.4 ? 1 : 0) - sunk) * ease(9);
			buzzer.position.y = -sunk * 1.15;
			buzzer.visible = sunk < 0.98;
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
