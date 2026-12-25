import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry } from "three";
import { ball, brick, cone, mold, pill, post } from "../worlds/mold.js";

const STOREY = 4;

/** Experience: an elevator that only goes up. Every floor is a role. */
export function lift(kit, group) {
	const { box, metal, darkMetal, glass, shop } = kit;
	const count = kit.data.floors.length;
	const top = count * STOREY + 0.6;

	const wall = new MeshStandardMaterial({ color: "#743cb2", roughness: 0.82, metalness: 0.05, emissive: "#3a1262", emissiveIntensity: 0.5 });
	const slab = new MeshStandardMaterial({ color: "#9a5fd6", roughness: 0.6, metalness: 0.1, emissive: "#3a1262", emissiveIntensity: 0.4 });
	const shaft = new MeshStandardMaterial({ color: "#a070e0", roughness: 0.4, metalness: 0.5, emissive: "#3a1262", emissiveIntensity: 0.5 });

	for (const x of [-3.25, -1.35]) for (const z of [-0.95, 0.95]) box(group, shaft, 0.12, top, 0.12, x, top / 2, z);
	box(group, shaft, 2.1, 0.3, 2.1, -2.3, top, 0);
	const cable = box(group, darkMetal, 0.05, top, 0.05, -2.3, top / 2, 0);

	// A lamp for every floor. The next one has the best light of all.
	const pendant = mold([
		[post(0.012, 0.012, 0.2, 5), "#cdb6ff", [0, -0.1, 0]],
		[cone(0.24, 0.2, 20), "#c08cff", [0, -0.28, 0]],
		[ball(0.085, 12, 8), "#ffd9f3", [0, -0.4, 0], [0, 0, 0], 1, 2.6],
	]);

	const people = [];
	let steam = null;
	kit.data.floors.forEach((floor, i) => {
		const y = i * STOREY;
		if (i) box(group, slab, 4.7, 0.2, 2.6, 1.25, y, 0);
		box(group, kit.glow, 4.7, 0.025, 0.03, 1.25, y + 0.1, 1.31);
		box(group, wall, 4.7, STOREY - 0.2, 0.1, 1.25, y + STOREY / 2, -1.3);
		const year = kit.sign(floor.year, 1.7);
		year.position.set(2.75, y + 2.95, -1.1);
		const sign = kit.sign(floor.sign, 1.9);
		sign.position.set(2.75, y + 2.5, -1.1);
		sign.material.opacity = 0.8;
		group.add(year, sign);
		shop.put(group, pendant, 2.75, y + STOREY - 0.1, -0.85);
		if (floor.image) {
			box(group, metal, 2.62, 2.12, 0.1, 0.55, y + 1.75, -1.12);
			kit.picture(group, floor.image, 2.4, 1.9, 0.55, y + 1.75, -1, { whole: true });
			const person = kit.creature(group, ["Doctor", "Teacher", "Robot"][i], 2.8, 0.1, 1.35, y + 0.1);
			people.push(person);
		} else steam = office(kit, group, y + 0.1);
	});

	const cabin = new Group();
	group.add(cabin);
	box(cabin, shaft, 1.7, 0.12, 1.7, 0, 0.06, 0);
	box(cabin, shaft, 1.7, 0.12, 1.7, 0, 2.6, 0);
	const walls = box(cabin, glass, 1.7, 2.5, 1.7, 0, 1.33, 0);
	const arrow = new Shape();
	arrow.moveTo(0, 0.12);
	arrow.lineTo(0.13, -0.09);
	arrow.lineTo(-0.13, -0.09);
	const up = new Mesh(new ShapeGeometry(arrow), kit.glow);
	up.position.set(-0.18, 2.42, 0.87);
	const down = new Mesh(new ShapeGeometry(arrow), new MeshBasicMaterial({ color: "#453463" }));
	down.rotation.z = Math.PI;
	down.position.set(0.18, 2.42, 0.87);
	cabin.add(up, down);
	const rider = kit.creature(group, "You", -2.3, 0, 1.4);

	let floor = 0;
	let y = 0;
	let shake = 0;
	const set = {
		width: 3.6,
		height: 1.95,
		middle: 1.75,
		rise: 0,
		targets: [walls, rider.shell, ...people.map((p) => p.shell)],
		click({ object }) {
			const person = people.findIndex((p) => p.shell === object);
			if (person < 0) return kit.tell("up");
			kit.hop(people[person], 3);
			kit.say(["Your uptime looks healthy.", "120 hours. I counted every one.", "I read your code. We can still be friends."][person], people[person]);
		},
		act(action, { index }) {
			if (action === "down") {
				shake = 1;
				rider.fear = 0.9;
				kit.say("The down button was never connected. The only way is up.", rider);
				return;
			}
			if (index === floor) return;
			floor = index;
			if (people[floor]) kit.hop(people[floor], 3);
		},
		update(dt, ease, clock) {
			y += (floor * STOREY - y) * ease(3.2);
			shake *= Math.exp(-dt * 3);
			cabin.position.set(-2.3 + Math.sin(clock * 60) * 0.05 * shake, y, 0);
			cable.scale.y = Math.max(0.1, top - y - 2.6) / top;
			cable.position.y = (top + y + 2.6) / 2;
			set.rise = y;
			rider.ground = y + 0.13;
			rider.awake = kit.near();
			rider.bar.material.color.copy(kit.hot);
			up.scale.setScalar(1 + Math.max(0, Math.sin(clock * 5)) * 0.25);
			kit.move(rider, dt, ease);
			people.forEach((p, i) => {
				p.awake = kit.near() && i === floor;
				p.bar.material.color.copy(kit.asleep).lerp(kit.hot, i === floor ? 0.8 : 0);
				kit.move(p, dt, ease);
			});
			steam?.(clock);
		},
	};
	return set;
}

/** Nobody works here yet. It has a window, a desk, a plant and, as promised, a coffee machine. */
function office(kit, group, y) {
	const { shop } = kit;
	const view = kit.sheet(384, 256, (pen, done) => {
		const sky = pen.createLinearGradient(0, 0, 0, 256);
		sky.addColorStop(0, "#5a22c8");
		sky.addColorStop(0.55, "#c04be0");
		sky.addColorStop(1, "#ffb0c8");
		pen.fillStyle = sky;
		pen.fillRect(0, 0, 384, 256);
		pen.fillStyle = "#fff0dc";
		pen.beginPath();
		pen.arc(250, 168, 42, 0, 7);
		pen.fill();
		for (let i = 0; i < 17; i++) {
			const h = 34 + kit.seeded(i * 3.3) * 92;
			pen.fillStyle = i % 2 ? "#3a1580" : "#4d1f9e";
			pen.fillRect(i * 24 - 6, 256 - h, 26, h);
			pen.fillStyle = "#ffd9a8";
			for (let k = 0; k < 7; k++) if (kit.seeded(i * 7 + k) > 0.5) pen.fillRect(i * 24 + (k % 2) * 9, 264 - h + (k >> 1) * 15, 4, 6);
		}
		done();
	});
	const pane = new Mesh(new PlaneGeometry(2.1, 1.4), new MeshBasicMaterial({ map: view, color: "#ffffff" }));
	pane.position.set(0.45, y + 2.1, -1.2);
	group.add(pane);
	shop.put(
		group,
		mold([
			// The window frame.
			[brick(2.3, 0.1, 0.14, 0.03), "#c9a6ff", [0, 0.72, 0]],
			[brick(2.5, 0.12, 0.3, 0.04), "#c9a6ff", [0, -0.75, 0.05]],
			...[-1.1, 0, 1.1].map((x) => [brick(x ? 0.1 : 0.05, 1.45, 0.12, 0.02), "#c9a6ff", [x, 0, 0]]),
		]),
		0.45,
		y + 2.1,
		-1.18
	);
	shop.put(
		group,
		mold([
			// The desk.
			[brick(1.9, 0.09, 0.85, 0.04), "#d9bfff", [0, 0.92, 0]],
			...[-0.85, 0.85].flatMap((x) => [-0.32, 0.32].map((z) => [post(0.035, 0.028, 0.9, 8), "#8a66d8", [x, 0.45, z]])),
			// The coffee machine, which is the reason to come.
			[brick(0.5, 0.12, 0.44, 0.04), "#4b2a92", [-0.5, 1.03, 0]],
			[brick(0.5, 0.62, 0.18, 0.05), "#5c36ad", [-0.5, 1.36, -0.13]],
			[brick(0.52, 0.2, 0.44, 0.06), "#7a4bd6", [-0.5, 1.68, 0]],
			[ball(0.035, 8, 6), "#6dffb8", [-0.36, 1.68, 0.225], [0, 0, 0], 1, 1.6],
			[ball(0.035, 8, 6), "#ff4fb4", [-0.48, 1.68, 0.225], [0, 0, 0], 1, 2],
			[post(0.03, 0.03, 0.08, 8), "#cdb6ff", [-0.5, 1.55, 0.08]],
			[post(0.09, 0.07, 0.15, 14), "#ffffff", [-0.5, 1.17, 0.08]],
			// A laptop that is already open.
			[brick(0.52, 0.03, 0.34, 0.01), "#8a66d8", [0.32, 0.98, 0.06]],
			[brick(0.52, 0.34, 0.03, 0.01), "#8a66d8", [0.32, 1.16, -0.14], [-0.22, 0, 0]],
			[brick(0.46, 0.27, 0.005, 0), "#c98bff", [0.32, 1.16, -0.12], [-0.22, 0, 0], 1, 1.5],
			// The chair.
			[brick(0.6, 0.12, 0.56, 0.05), "#ff6fc0", [0.3, 0.58, 0.78]],
			[brick(0.58, 0.62, 0.11, 0.05), "#ff6fc0", [0.3, 1, 1.06], [0.1, 0, 0]],
			[post(0.04, 0.04, 0.5, 8), "#8a66d8", [0.3, 0.3, 0.78]],
			[post(0.28, 0.3, 0.05, 16), "#8a66d8", [0.3, 0.05, 0.78]],
			// The plant.
			[post(0.24, 0.18, 0.42, 16), "#ff8fd0", [2.15, 0.21, 0.1]],
			...Array.from({ length: 9 }, (_, i) => {
				const a = i * 2.4;
				const lean = 0.35 + (i % 3) * 0.22;
				return [pill(0.07, 0.62, 8), i % 2 ? "#8f5fff" : "#b98bff", [2.15 + Math.cos(a) * lean * 0.45, 0.78 + (i % 3) * 0.1, 0.1 + Math.sin(a) * lean * 0.45], [Math.sin(a) * lean, 0, -Math.cos(a) * lean], [1, 1, 0.35]];
			}),
		]),
		0.6,
		y,
		-0.35
	);
	// Steam.
	const puffs = shop.plant(group, mold([[ball(0.05, 8, 6), "#f1e4ff", [0, 0, 0], [0, 0, 0], 1, 0.9]]), Array.from({ length: 4 }, () => ({ x: 0.1, y: y + 1.3, z: -0.27, s: 0.5 })));
	return (clock) => {
		for (let i = 0; i < 4; i++) {
			const t = (clock * 0.45 + i / 4) % 1;
			puffs.move(i, { x: 0.1 + Math.sin(t * 7 + i) * 0.03, y: y + 1.26 + t * 0.5, z: -0.2, s: Math.sin(t * Math.PI) * 0.75 + 0.001 });
		}
		puffs.done();
	};
}
