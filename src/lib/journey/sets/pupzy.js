import {
	BoxGeometry,
	ConeGeometry,
	Group,
	InstancedMesh,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	RingGeometry,
	SphereGeometry,
} from "three";

const TILE = [6.6, 4.4];
const TOP = 0.32;

/** Pupzy: a small city. Drop a pin and the nearest dogs run to it, over the roofs. */
export function pupzy(kit, group) {
	const { box, glass, metal, darkMetal, seeded } = kit;
	const tile = box(group, darkMetal, TILE[0], 0.2, TILE[1], 0, 0.2, 0);
	box(group, glass, TILE[0] + 0.3, 0.34, TILE[1] + 0.3, 0, 0.18, 0);

	// City blocks, with a river through them.
	const river = box(group, new MeshStandardMaterial({ color: "#1d3a4c", metalness: 0.9, roughness: 0.12 }), 0.62, 0.02, TILE[1], 1.2, TOP, 0);
	river.rotation.y = 0.12;
	const homes = [];
	for (let x = -3; x <= 3; x += 0.6) {
		for (let y = -1.95; y <= 1.95; y += 0.6) {
			const chance = seeded(x * 7.3 + y * 3.1);
			if (Math.abs(x - 1.2 - y * 0.12) < 0.55 || chance < 0.16) continue;
			homes.push([x, y, 0.08 + chance * chance * 0.42]);
		}
	}
	const walls = new MeshStandardMaterial({ metalness: 0.45, roughness: 0.42 });
	const city = new InstancedMesh(kit.cube, walls, homes.length);
	homes.forEach(([x, y, h], i) => {
		kit.place(city, i, x, TOP + h / 2, y, 0.44, h, 0.44);
		city.setColorAt(i, kit.color.set(seeded(i * 1.9) > 0.9 ? "#ff5a1f" : ["#4b5764", "#38424d", "#616e7c"][i % 3]));
	});
	group.add(city);

	const pin = new Group();
	const head = new Mesh(new SphereGeometry(0.17, 20, 14), kit.glow);
	head.position.y = 0.62;
	const tip = new Mesh(new ConeGeometry(0.11, 0.5, 16), kit.glow);
	tip.rotation.x = Math.PI;
	tip.position.y = 0.27;
	pin.add(head, tip);
	pin.visible = false;
	group.add(pin);
	const rings = [0, 1].map(() => {
		const ring = new Mesh(new RingGeometry(0.94, 1, 48), new MeshBasicMaterial({ color: kit.hot, transparent: true, depthWrite: false }));
		ring.rotation.x = -Math.PI / 2;
		ring.visible = false;
		group.add(ring);
		return ring;
	});

	const coats = ["#c9d3dc", "#5b6672", "#8d99a6"].map((color) => new MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.5 }));
	const collar = new MeshBasicMaterial({ color: kit.accent });
	const block = new BoxGeometry(1, 1, 1);
	const pack = kit.data.dogs.map((home, i) => {
		const dog = new Group();
		const coat = coats[i % coats.length];
		const part = (material, w, h, d, x, y, z) => {
			const mesh = new Mesh(block, material);
			mesh.scale.set(w, h, d);
			mesh.position.set(x, y, z);
			dog.add(mesh);
			return mesh;
		};
		part(coat, 0.46, 0.22, 0.2, 0, 0.3, 0);
		part(coat, 0.2, 0.2, 0.2, 0.3, 0.45, 0);
		part(coat, 0.12, 0.09, 0.12, 0.43, 0.41, 0);
		part(kit.black, 0.04, 0.04, 0.06, 0.5, 0.44, 0);
		part(collar, 0.05, 0.16, 0.21, 0.2, 0.36, 0);
		for (const side of [-1, 1]) {
			part(coats[(i + 1) % 3], 0.07, 0.13, 0.05, 0.25, 0.54, side * 0.1);
			part(kit.eyeWhite, 0.02, 0.05, 0.04, 0.405, 0.49, side * 0.055);
		}
		const tail = part(coat, 0.2, 0.05, 0.05, -0.3, 0.42, 0);
		tail.rotation.z = -0.7;
		const legs = [
			[-0.17, -0.07],
			[-0.17, 0.07],
			[0.17, -0.07],
			[0.17, 0.07],
		].map(([x, z]) => part(coat, 0.06, 0.2, 0.06, x, 0.1, z));
		dog.scale.setScalar(1.35);
		dog.position.set(home.x, TOP, home.y);
		dog.rotation.y = seeded(i * 3.7) * 6;
		group.add(dog);
		return { dog, tail, legs, home, to: null, wait: 0, stay: 0, seed: seeded(i + 2) };
	});

	const shot = kit.picture(group, kit.data.image, 2.9, 1.62, 1.3, 1.6, -2.9);
	shot.rotation.x = -0.05;

	let pulse = -1;

	return {
		width: 3.7,
		height: 1.7,
		middle: 0.9,
		lift: 0.62,
		targets: [tile, city],
		click: (hit) => kit.tell("pin", { x: hit.point.x, y: hit.point.z - group.position.z }),
		act(action, { x, y, runners }) {
			pin.position.set(x, TOP + 1.2, y);
			pin.visible = true;
			pulse = 0;
			pack.forEach((d) => {
				const rank = runners.indexOf(d.home.name);
				if (rank < 0) return void ((d.to = null), (d.stay = 0));
				const angle = 0.6 + rank * 2.1;
				d.to = { x: x + Math.cos(angle) * 0.62, y: y + Math.sin(angle) * 0.5 };
				d.wait = rank * 0.18;
				d.stay = 7;
			});
			const first = pack.find((d) => d.home.name === runners[0]);
			kit.say("WOOF! On my way!", { body: first.dog, height: 0.7 });
		},
		update(dt, ease, clock) {
			if (pin.visible) pin.position.y += (TOP - pin.position.y) * ease(8);
			head.position.y = 0.62 + Math.sin(clock * 3) * 0.03;
			if (pulse >= 0) pulse = (pulse + dt * 0.55) % 2;
			rings.forEach((ring, i) => {
				const t = (pulse + i) % 2 / 2;
				ring.visible = pulse >= 0;
				ring.position.set(pin.position.x, TOP + 0.3, pin.position.z);
				ring.scale.setScalar(0.2 + t * 2.4);
				ring.material.opacity = (1 - t) * 0.5;
			});
			for (const d of pack) {
				d.stay = Math.max(0, d.stay - dt);
				d.wait = Math.max(0, d.wait - dt);
				const goal = d.stay > 0 && d.to ? d.to : d.home;
				const dx = goal.x - d.dog.position.x;
				const dy = goal.y - d.dog.position.z;
				const far = Math.hypot(dx, dy);
				const running = far > 0.06 && d.wait === 0;
				if (running) {
					const step = Math.min(far, dt * (d.stay > 0 ? 3.4 : 1.5));
					d.dog.position.x += (dx / far) * step;
					d.dog.position.z += (dy / far) * step;
				}
				const face = running ? Math.atan2(-dy, dx) : d.stay > 0 ? Math.atan2(d.dog.position.z - pin.position.z, pin.position.x - d.dog.position.x) : d.dog.rotation.y;
				const turn = Math.atan2(Math.sin(face - d.dog.rotation.y), Math.cos(face - d.dog.rotation.y));
				d.dog.rotation.y += turn * ease(10);
				const stride = running ? Math.sin(clock * 22 + d.seed * 6) : 0;
				d.dog.position.y += (TOP + (running ? 0.24 + Math.abs(stride) * 0.2 : 0.02) - d.dog.position.y) * ease(12);
				d.legs.forEach((leg, i) => (leg.rotation.z = stride * (i % 3 === 0 ? 0.8 : -0.8)));
				d.tail.rotation.y = Math.sin(clock * (d.stay > 0 ? 26 : 7) + d.seed * 9) * 0.6;
			}
		},
	};
}
