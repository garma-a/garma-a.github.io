import { ConeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, SphereGeometry } from "three";
import { herd } from "../worlds/animals.js";
import { ball, brick, mold, post } from "../worlds/mold.js";

const TILE = [6.6, 4.4];
const TOP = 0.32;

const cottage = mold([
	[brick(0.42, 0.34, 0.42, 0.03), "#ffffff", [0, 0.17, 0]],
	[post(0, 0.36, 0.26, 4), "#ff6fb5", [0, 0.46, 0], [0, Math.PI / 4, 0]],
	[brick(0.1, 0.12, 0.01, 0), "#ffc7ec", [0.08, 0.2, 0.213], [0, 0, 0], 1, 2],
	[brick(0.1, 0.12, 0.01, 0), "#ffc7ec", [-0.1, 0.2, 0.213], [0, 0, 0], 1, 2],
]);
const sapling = mold([
	[post(0.025, 0.035, 0.2, 6), "#3b2359", [0, 0.1, 0]],
	[ball(0.17, 9, 7), "#8a52d8", [0, 0.32, 0], [0, 0, 0], [1, 1.1, 1]],
	[ball(0.11, 8, 6), "#b083f2", [0.07, 0.42, 0.04]],
]);

/** Pupzy: a small town. Drop a pin and the nearest dogs run to it, over the roofs. */
export function pupzy(kit, group) {
	const { box, glass, darkMetal, seeded, shop } = kit;
	const tile = box(group, new MeshStandardMaterial({ color: "#3a2066", roughness: 0.8 }), TILE[0], 0.2, TILE[1], 0, 0.2, 0);
	box(group, glass, TILE[0] + 0.3, 0.34, TILE[1] + 0.3, 0, 0.18, 0);
	box(group, darkMetal, TILE[0] + 0.4, 0.08, TILE[1] + 0.4, 0, 0.04, 0);

	// Streets, gardens, and a river through the middle of them.
	const river = box(group, new MeshStandardMaterial({ color: "#5a6bff", metalness: 0.7, roughness: 0.12 }), 0.62, 0.02, TILE[1], 1.2, TOP, 0);
	river.rotation.y = 0.12;
	const homes = [];
	const green = [];
	for (let x = -3; x <= 3; x += 0.6) {
		for (let y = -1.95; y <= 1.95; y += 0.6) {
			const chance = seeded(x * 7.3 + y * 3.1);
			if (Math.abs(x - 1.2 - y * 0.12) < 0.55) continue;
			if (chance < 0.42) green.push({ x: x + chance * 0.2, y: TOP, z: y, s: 0.8 + chance, ry: chance * 9 });
			else homes.push({ x, y: TOP, z: y, s: 0.86 + chance * 0.22, ry: Math.floor(chance * 40) % 2 ? 0 : 0.12, color: ["#b79be8", "#8f6bd0", "#d9c6ff", "#a07be0"][Math.floor(chance * 97) % 4] });
		}
	}
	shop.plant(group, cottage, homes);
	shop.plant(group, sapling, green);

	const pin = new Group();
	const head = new Mesh(new SphereGeometry(0.17, 20, 14), kit.glow);
	head.position.y = 0.62;
	const tip = new Mesh(new ConeGeometry(0.11, 0.5, 16), kit.glow);
	tip.rotation.x = Math.PI;
	tip.position.y = 0.27;
	pin.add(head, tip);
	pin.scale.setScalar(1.35);
	pin.visible = false;
	group.add(pin);
	const rings = [0, 1].map(() => {
		const ring = new Mesh(new RingGeometry(0.94, 1, 48), new MeshBasicMaterial({ color: kit.hot, transparent: true, depthWrite: false }));
		ring.rotation.x = -Math.PI / 2;
		ring.visible = false;
		group.add(ring);
		return ring;
	});

	const pack = herd(
		group,
		shop,
		"dog",
		kit.data.dogs.map((home, i) => ({ home, x: home.x, y: TOP, z: home.y, yaw: seeded(i * 3.7) * 6, s: 1.05, sit: 1, wait: 0, stay: 0, to: null, seed: i }))
	);

	const shot = kit.picture(group, kit.data.image, 2.9, 1.62, 1.3, 1.6, -2.9);
	shot.rotation.x = -0.05;

	let pulse = -1;

	return {
		width: 3.7,
		height: 1.7,
		middle: 0.9,
		lift: 0.62,
		power: 80,
		targets: [tile],
		click: (hit) => kit.tell("pin", { x: hit.point.x, y: hit.point.z - group.position.z }),
		act(action, { x, y, runners }) {
			pin.position.set(x, TOP + 1.2, y);
			pin.visible = true;
			pulse = 0;
			pack.members.forEach((d) => {
				const rank = runners.indexOf(d.home.name);
				if (rank < 0) return void ((d.to = null), (d.stay = 0));
				const angle = 0.6 + rank * 2.1;
				d.to = { x: x + Math.cos(angle) * 0.72, y: y + Math.sin(angle) * 0.6 };
				d.wait = rank * 0.18;
				d.stay = 7;
			});
			// The bubble hangs over whoever is first.
			const first = pack.members.find((d) => d.home.name === runners[0]);
			kit.say("WOOF! On my way!", { body: { getWorldPosition: (v) => group.localToWorld(v.set(first.x, first.y, first.z)) }, height: 0.9 });
		},
		update(dt, ease, clock) {
			if (pin.visible) pin.position.y += (TOP - pin.position.y) * ease(8);
			head.position.y = 0.62 + Math.sin(clock * 3) * 0.03;
			if (pulse >= 0) pulse = (pulse + dt * 0.55) % 2;
			rings.forEach((ring, i) => {
				const t = ((pulse + i) % 2) / 2;
				ring.visible = pulse >= 0;
				ring.position.set(pin.position.x, TOP + 0.3, pin.position.z);
				ring.scale.setScalar(0.2 + t * 2.4);
				ring.material.opacity = (1 - t) * 0.5;
			});
			for (const d of pack.members) {
				d.stay = Math.max(0, d.stay - dt);
				d.wait = Math.max(0, d.wait - dt);
				const goal = d.stay > 0 && d.to ? d.to : d.home;
				const dx = goal.x - d.x;
				const dy = goal.y - d.z;
				const far = Math.hypot(dx, dy);
				const running = far > 0.06 && d.wait === 0;
				if (running) {
					const step = Math.min(far, dt * (d.stay > 0 ? 3.4 : 1.5));
					d.x += (dx / far) * step;
					d.z += (dy / far) * step;
				}
				const face = running ? Math.atan2(-dy, dx) : d.stay > 0 ? Math.atan2(d.z - pin.position.z, pin.position.x - d.x) : d.yaw;
				d.yaw += Math.atan2(Math.sin(face - d.yaw), Math.cos(face - d.yaw)) * ease(10);
				d.run += ((running ? 1 : 0) - d.run) * ease(12);
				d.sit += ((running ? 0 : 1) - d.sit) * ease(8);
				d.happy = d.stay > 0 ? 1 : 0.1;
				d.y += (TOP + (running ? 0.42 : 0) - d.y) * ease(12);
			}
			pack.update(clock);
		},
	};
}
