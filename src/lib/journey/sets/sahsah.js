import { CylinderGeometry, InstancedMesh, Mesh, MeshBasicMaterial, SphereGeometry } from "three";

const LIGHTS = 20;
const PAPER = 70;

/** Sahsah: a buzzer, a ring of lights for the clock, and two teams. */
export function sahsah(kit, group) {
	const { box, metal, darkMetal, glass } = kit;
	const cylinder = (material, top, bottom, height, x, y, z) => {
		const mesh = new Mesh(new CylinderGeometry(top, bottom, height, 40), material);
		mesh.position.set(x, y, z);
		group.add(mesh);
		return mesh;
	};
	cylinder(darkMetal, 1.35, 1.5, 0.5, 0, 0.35, 0.7);
	cylinder(glass, 1.5, 1.65, 0.62, 0, 0.35, 0.7);
	cylinder(metal, 0.98, 1.05, 0.2, 0, 0.7, 0.7);
	const dome = new Mesh(new SphereGeometry(0.82, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new MeshBasicMaterial({ color: kit.accent }));
	dome.scale.y = 0.62;
	dome.position.set(0, 0.78, 0.7);
	group.add(dome);

	const lights = new InstancedMesh(kit.cube, new MeshBasicMaterial(), LIGHTS);
	for (let i = 0; i < LIGHTS; i++) {
		const angle = (i / LIGHTS) * Math.PI * 2 - Math.PI / 2;
		kit.place(lights, i, Math.cos(angle) * 1.24, 0.66, 0.7 + Math.sin(angle) * 1.24, 0.13, 0.08, 0.13);
		lights.setColorAt(i, kit.color.copy(kit.asleep));
	}
	group.add(lights);

	const you = kit.creature(group, "You", -2.35, -0.5, 1.6, 0.35);
	const rival = kit.creature(group, "Rivals", 2.35, -0.5, 1.6, 0.35);
	const points = [you, rival].map((c, side) =>
		[0, 1, 2].map((i) => box(group, new MeshBasicMaterial({ color: "#2b3138" }), 0.26, 0.09, 0.05, c.body.position.x + (i - 1) * 0.36, 0.18, 0.25))
	);
	const shot = kit.picture(group, kit.data.image, 3.2, 1.78, 0, 2.35, -2);

	// Confetti
	const paper = new InstancedMesh(kit.flat, new MeshBasicMaterial({ side: 2 }), PAPER);
	paper.frustumCulled = false;
	const bits = Array.from({ length: PAPER }, (_, i) => {
		paper.setColorAt(i, kit.color.set(["#ffffff", "#96a4b4", "#ff5a1f"][i % 3]));
		return { x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, spin: kit.seeded(i) * 9 };
	});
	paper.visible = false;
	group.add(paper);

	let left = 1;
	let press = 0;
	let party = 0;

	return {
		width: 3.4,
		height: 2,
		middle: 1.5,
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
					Object.assign(b, { x: 0, y: 1.2, z: 0.7, vx: Math.cos(angle) * push, vz: Math.sin(angle) * push * 0.6, vy: 3.6 + kit.seeded(i * 5) * 2.4 });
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
