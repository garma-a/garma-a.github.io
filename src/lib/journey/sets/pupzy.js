import { ConeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, SphereGeometry } from "three";
import { herd } from "../worlds/animals.js";
import { ball, brick, mold, post } from "../worlds/mold.js";

// The two halves of the town, one on each side of the road.
const NEAR = 1.42;
const FAR = 4.7;
const [BACK, FRONT] = [-3.3, 2.5];
const GROUND = 0.1;

const cottage = mold(() => [
	[brick(0.42, 0.34, 0.42, 0.03), "#ffffff", [0, 0.17, 0]],
	[post(0, 0.36, 0.26, 4), "#ff6fb5", [0, 0.46, 0], [0, Math.PI / 4, 0]],
	[brick(0.055, 0.2, 0.055, 0), "#d9c6ff", [0.12, 0.5, -0.06]],
	[brick(0.1, 0.17, 0.012, 0), "#5a2f9c", [0, 0.085, 0.212]],
	[brick(0.08, 0.09, 0.01, 0), "#ffc7ec", [0.13, 0.2, 0.213], [0, 0, 0], 1, 2],
	[brick(0.08, 0.09, 0.01, 0), "#ffc7ec", [-0.13, 0.2, 0.213], [0, 0, 0], 1, 2],
]);
const sapling = mold(() => [
	[post(0.025, 0.035, 0.2, 6), "#3b2359", [0, 0.1, 0]],
	[ball(0.17, 9, 7), "#8a52d8", [0, 0.32, 0], [0, 0, 0], [1, 1.1, 1]],
	[ball(0.11, 8, 6), "#b083f2", [0.07, 0.42, 0.04]],
]);

/** Pupzy: a small town with the road as its main street. Drop a pin and the nearest dogs run to it. */
export function pupzy(kit, group) {
	const { box, darkMetal, seeded, shop } = kit;
	const lawn = new MeshStandardMaterial({ color: "#4a2a80", roughness: 0.85 });
	const middle = (NEAR + FAR) / 2;
	const tiles = [-1, 1].map((side) => {
		box(group, darkMetal, FAR - NEAR + 0.2, 0.1, FRONT - BACK + 0.2, side * middle, 0, (FRONT + BACK) / 2);
		return box(group, lawn, FAR - NEAR, 0.16, FRONT - BACK, side * middle, GROUND - 0.08, (FRONT + BACK) / 2);
	});

	// Houses in rows, and every row stands a little higher than the one in front of it.
	const homes = [];
	const green = [];
	for (const side of [-1, 1]) {
		for (let row = 0; row < 3; row++) {
			for (let z = BACK + 0.5; z < FRONT - (row ? 0.2 : 1.4); z += 1.18) {
				const chance = seeded(z * 7.3 + row * 3.1 + side * 5);
				const spot = { x: side * (NEAR + 0.62 + row * 1.02), y: GROUND, z: z + (row % 2) * 0.4, ry: -side * (0.35 + chance * 0.4) };
				if (chance < 0.24) green.push({ ...spot, s: 1.7 + chance * 2 });
				else homes.push({ ...spot, s: 1.6 + row * 0.42 + chance * 0.3, color: ["#c5abf2", "#9a75dc", "#e2d2ff", "#ab88ea"][Math.floor(chance * 97) % 4] });
				if (chance > 0.6) green.push({ ...spot, x: spot.x + side * 0.42, z: spot.z + 0.56, s: 1 + chance * 0.5 });
			}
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
	pin.scale.setScalar(1.7);
	pin.visible = false;
	group.add(pin);
	const rings = [0, 1].map(() => {
		const ring = new Mesh(new RingGeometry(0.94, 1, 48), new MeshBasicMaterial({ color: kit.hot, transparent: true, depthWrite: false }));
		ring.rotation.x = -Math.PI / 2;
		ring.visible = false;
		group.add(ring);
		return ring;
	});

	// Two of them live on the road itself. They run after everything that rolls.
	const pack = herd(
		group,
		shop,
		"dog",
		kit.data.dogs.map((home, i) => ({ home, street: Math.abs(home.x) < NEAR, x: home.x, y: GROUND, z: home.y, yaw: seeded(i * 3.7) * 6, s: 1.5, sit: 1, wait: 0, stay: 0, to: null, seed: i }))
	);
	const heightAt = (x) => (Math.abs(x) > NEAR ? GROUND : 0);

	// The app itself, on a billboard in front of the town.
	const billboard = new Group();
	billboard.position.set(3.1, 0, -1.7);
	billboard.rotation.y = -0.3;
	group.add(billboard);
	shop.put(billboard, mold([-1.15, 1.15].map((x) => [post(0.06, 0.07, 3.2, 10), "#8a63dd", [x, 1.6, -0.12]])));
	kit.picture(billboard, kit.data.image, 3, 1.68, 0, 3.45, 0);

	let pulse = -1;

	return {
		targets: tiles,
		click: ({ point }) => kit.tell("pin", { x: point.x - group.position.x, y: point.z - group.position.z }),
		act(action, { x, y, runners }) {
			pin.position.set(x, heightAt(x) + 1.4, y);
			pin.visible = true;
			pulse = 0;
			pack.members.forEach((d) => {
				const rank = runners.indexOf(d.home.name);
				if (rank < 0) return void ((d.to = null), (d.stay = 0));
				const angle = 0.6 + rank * 2.1;
				d.to = { x: x + Math.cos(angle) * 0.95, y: y + Math.sin(angle) * 0.75 };
				d.wait = rank * 0.18;
				d.stay = 7;
			});
			// The bubble hangs over whoever is first.
			const first = pack.members.find((d) => d.home.name === runners[0]);
			kit.say("WOOF! On my way!", { body: { getWorldPosition: (v) => group.localToWorld(v.set(first.x, first.y, first.z)) }, height: 1.2 });
		},
		update(dt, ease, clock) {
			const floor = heightAt(pin.position.x);
			if (pin.visible) pin.position.y += (floor - pin.position.y) * ease(8);
			head.position.y = 0.62 + Math.sin(clock * 3) * 0.03;
			if (pulse >= 0) pulse = (pulse + dt * 0.55) % 2;
			rings.forEach((ring, i) => {
				const t = ((pulse + i) % 2) / 2;
				ring.visible = pulse >= 0;
				ring.position.set(pin.position.x, floor + 0.16, pin.position.z);
				ring.scale.setScalar(0.2 + t * 2.4);
				ring.material.opacity = (1 - t) * 0.5;
			});
			const rolling = kit.ball.z - group.position.z;
			for (const d of pack.members) {
				d.stay = Math.max(0, d.stay - dt);
				d.wait = Math.max(0, d.wait - dt);
				const side = d.home.x < 0 ? -1 : 1;
				const chasing = d.street && rolling < 3.1;
				// Behind the ball, one on each side of the track, until the end of the street.
				const goal = chasing ? { x: side * 0.62, y: Math.max(BACK - 5, rolling + 0.9 + d.seed * 0.12) } : d.stay > 0 && d.to ? d.to : d.home;
				const dx = goal.x - d.x;
				const dy = goal.y - d.z;
				const far = Math.hypot(dx, dy);
				const running = far > 0.06 && d.wait === 0;
				if (running) {
					const step = Math.min(far, dt * (chasing ? 2.5 + far * 3 : d.stay > 0 ? 3.8 : 1.5 + far * 0.4));
					d.x += (dx / far) * step;
					d.z += (dy / far) * step;
				}
				const face = running ? Math.atan2(-dy, dx) : d.stay > 0 ? Math.atan2(d.z - pin.position.z, pin.position.x - d.x) : d.street ? -Math.PI / 2 - side * 0.5 : d.yaw;
				d.yaw += Math.atan2(Math.sin(face - d.yaw), Math.cos(face - d.yaw)) * ease(10);
				d.run = (d.run ?? 0) + ((running ? 1 : 0) - (d.run ?? 0)) * ease(12);
				d.sit += ((running ? 0 : 1) - d.sit) * ease(8);
				d.happy = d.stay > 0 || chasing ? 1 : 0.1;
				// The way over a garden fence is up.
				const crossing = running && !chasing ? 0.42 : 0;
				d.y += (heightAt(d.x) + crossing - d.y) * ease(12);
			}
			pack.update(clock);
		},
	};
}

pupzy.view = { width: 3.5, height: 1.75, middle: 1.75, eye: 2.5, dock: 3.9, power: 80 };
