import { Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from "three";

const STOREY = 3.6;

/** Experience: an elevator that only goes up. Every floor is a role. */
export function lift(kit, group) {
	const { box, metal, darkMetal, glass } = kit;
	const count = kit.data.floors.length;
	const top = count * STOREY + 0.6;

	for (const x of [-3.25, -1.35]) for (const z of [-0.95, 0.95]) box(group, metal, 0.12, top, 0.12, x, top / 2, z);
	box(group, metal, 2.1, 0.3, 2.1, -2.3, top, 0);
	const cable = box(group, darkMetal, 0.05, top, 0.05, -2.3, top / 2, 0);

	const people = [];
	kit.data.floors.forEach((floor, i) => {
		const y = i * STOREY;
		if (i) box(group, darkMetal, 4.7, 0.2, 2.6, 1.25, y, 0);
		box(group, kit.glow, 4.7, 0.025, 0.03, 1.25, y + 0.1, 1.31);
		box(group, darkMetal, 4.7, STOREY - 0.2, 0.1, 1.25, y + STOREY / 2, -1.3);
		const year = kit.sign(floor.year, 1.7);
		year.position.set(2.75, y + 2.95, -1.1);
		const sign = kit.sign(floor.sign, 1.9);
		sign.position.set(2.75, y + 2.5, -1.1);
		sign.material.opacity = 0.75;
		group.add(year, sign);
		if (floor.image) {
			box(group, metal, 2.62, 2.12, 0.1, 0.55, y + 1.75, -1.12);
			kit.picture(group, floor.image, 2.4, 1.9, 0.55, y + 1.75, -1, true);
			const person = kit.creature(group, ["Doctor", "Teacher", "Robot"][i], 2.8, 0.1, 1.35, y + 0.1);
			people.push(person);
		} else {
			// Nobody works here yet: a desk, a chair and a plant.
			box(group, metal, 1.7, 0.08, 0.8, 0.7, y + 0.95, -0.4);
			for (const x of [-0.05, 1.45]) box(group, metal, 0.08, 0.86, 0.7, x, y + 0.52, -0.4);
			box(group, metal, 0.6, 0.08, 0.55, 0.7, y + 0.6, 0.55);
			box(group, metal, 0.6, 0.7, 0.08, 0.7, y + 0.98, 0.8);
			box(group, glass, 0.5, 0.6, 0.5, 2.8, y + 0.4, 0);
			for (let leaf = 0; leaf < 5; leaf++) {
				const blade = box(group, metal, 0.07, 0.9, 0.16, 2.8 + Math.sin(leaf * 1.3) * 0.16, y + 1.1, Math.cos(leaf * 1.3) * 0.16);
				blade.rotation.set(Math.cos(leaf * 1.3) * 0.4, 0, -Math.sin(leaf * 1.3) * 0.4);
			}
		}
	});

	const cabin = new Group();
	group.add(cabin);
	box(cabin, metal, 1.7, 0.12, 1.7, 0, 0.06, 0);
	box(cabin, metal, 1.7, 0.12, 1.7, 0, 2.6, 0);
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
		},
	};
	return set;
}
