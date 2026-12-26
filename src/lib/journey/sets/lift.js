import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry } from "three";
import { STOREY } from "../trail.js";
import { ball, brick, cone, mold, pill, post } from "../worlds/mold.js";

// The building is this wide on both sides of the road, and the door on the last floor this high.
const SIDE = 3.15;
const [BACK, FRONT] = [-1.6, 1.3];
const DOOR = { half: 1.55, high: 3.05 };

/**
 * Experience: a piece of the road is an elevator, and it only goes up. Every floor is a role. On
 * the last one the road goes on, right through an office that waits for somebody.
 */
export function lift(kit, group) {
	const { box, metal, shop } = kit;
	const { floors } = kit.data;
	const top = floors.length * STOREY;
	const last = floors.length - 1;

	const wall = new MeshStandardMaterial({ color: "#743cb2", roughness: 0.82, metalness: 0.05, emissive: "#3a1262", emissiveIntensity: 0.5 });
	const slab = new MeshStandardMaterial({ color: "#9a5fd6", roughness: 0.6, metalness: 0.1, emissive: "#3a1262", emissiveIntensity: 0.4 });
	const depth = FRONT - BACK;
	const centre = (FRONT + BACK) / 2;

	// A lamp for every floor. The next one has the best light of all.
	const pendant = mold([
		[post(0.012, 0.012, 0.2, 5), "#cdb6ff", [0, -0.1, 0]],
		[cone(0.24, 0.2, 20), "#c08cff", [0, -0.28, 0]],
		[ball(0.085, 12, 8), "#ffd9f3", [0, -0.4, 0], [0, 0, 0], 1, 2.6],
	]);

	const people = [];
	let steam = null;
	for (const x of [-SIDE, SIDE]) box(group, slab, 0.24, top, depth, x, top / 2, centre);
	box(group, slab, SIDE * 2 + 0.6, 0.24, depth + 0.4, 0, top, centre);
	floors.forEach((floor, i) => {
		const y = i * STOREY;
		if (i) box(group, slab, SIDE * 2, 0.2, depth, 0, y - 0.11, centre);
		box(group, kit.glow, SIDE * 2, 0.025, 0.03, 0, y - (i ? 0.02 : -0.1), FRONT + 0.02);
		const year = kit.sign(floor.year, 1.8);
		const sign = kit.sign(floor.sign, 1.9);
		sign.material.opacity = 0.85;
		group.add(year, sign);
		if (floor.image) {
			box(group, wall, SIDE * 2, STOREY - 0.2, 0.1, 0, y + STOREY / 2, BACK);
			year.position.set(1.85, y + 3.1, BACK + 0.2);
			sign.position.set(1.85, y + 2.66, BACK + 0.2);
			shop.put(group, pendant, 1.85, y + STOREY - 0.2, -0.6);
			box(group, metal, 3.02, 2.42, 0.1, -1.05, y + 1.95, BACK + 0.16);
			kit.picture(group, floor.image, 2.8, 2.2, -1.05, y + 1.95, BACK + 0.28, { whole: true, light: 0.8 });
			// On a step, so the railing of the elevator never hides who they are.
			people.push(kit.creature(group, ["Doctor", "Teacher", "Robot"][i], 2, 0.1, 1.4, y, 0.62));
		} else {
			const beside = SIDE - DOOR.half;
			for (const side of [-1, 1]) box(group, wall, beside, STOREY - 0.2, 0.1, side * (DOOR.half + beside / 2), y + STOREY / 2, BACK);
			box(group, wall, DOOR.half * 2, STOREY - 0.2 - DOOR.high, 0.1, 0, y + (STOREY + DOOR.high) / 2 - 0.05, BACK);
			year.position.set(0, y + 3.62, BACK + 0.2);
			sign.position.set(0, y + 3.27, BACK + 0.2);
			office(kit, group, y);
			steam = coffee(kit, group, y);
		}
	});

	// The elevator itself: rails on both sides, and a panel with one button that works.
	const car = new Group();
	group.add(car);
	shop.put(
		car,
		mold([
			...[-1, 1].flatMap((s) => [
				...[3.7, 6.2, 8.7, 11.2, 13.7].map((z) => [post(0.035, 0.045, 0.9, 8), "#9a6be8", [s * 1.42, 0.42, z]]),
				[brick(0.06, 0.06, 10.4, 0.02), "#c9a6ff", [s * 1.42, 0.88, 8.7]],
				[brick(0.025, 0.025, 10.4, 0), "#ff5fc4", [s * 1.42, 0.5, 8.7], [0, 0, 0], 1, 1.8],
				// What moves it.
				[brick(0.3, 0.3, 12.2, 0.05), "#2b1858", [s * 1.1, -0.32, 9.2]],
			]),
			[brick(0.34, 0.6, 0.12, 0.05), "#2b1858", [-1.42, 1.16, 4.4]],
			// Arms that hold on to the rails.
			...[-1, 1].flatMap((s) => [3.9, 14.6].map((z) => [brick(1.2, 0.12, 0.2, 0.04), "#5b32b0", [s * 1.8, -0.24, z]])),
		])
	);
	const arrow = new Shape();
	arrow.moveTo(0, 0.1);
	arrow.lineTo(0.11, -0.08);
	arrow.lineTo(-0.11, -0.08);
	const up = new Mesh(new ShapeGeometry(arrow), kit.glow);
	up.position.set(-1.42, 1.28, 4.47);
	const down = new Mesh(new ShapeGeometry(arrow), new MeshBasicMaterial({ color: "#5b4680" }));
	down.rotation.z = Math.PI;
	down.position.set(-1.42, 1.02, 4.47);
	car.add(up, down);
	const panel = new Mesh(new PlaneGeometry(1.2, 1.4), new MeshBasicMaterial({ visible: false }));
	panel.position.set(-1.42, 1.1, 4.5);
	car.add(panel);
	// The rails at the corners. Their marks run past on the way up.
	shop.plant(
		group,
		mold([
			[brick(0.16, STOREY, 0.16, 0.03), "#6d3fc6", [0, STOREY / 2, 0]],
			...Array.from({ length: 8 }, (_, i) => [brick(0.2, 0.045, 0.2, 0), i ? "#a66bff" : "#ff5fc4", [0, i * 0.5, 0], [0, 0, 0], 1, i ? 1 : 2.2]),
		]),
		[-2.42, 2.42].flatMap((x) => [3.9, 14.6].flatMap((z) => floors.map((_, i) => ({ x, y: i * STOREY - (i === last ? STOREY * 0.04 : 0), z }))))
	);

	const rider = { body: { getWorldPosition: (v) => v.set(kit.ball.x, kit.ball.y + 0.35, kit.ball.z) }, height: 0.3 };
	let floor = 0;
	let shake = 0;
	return {
		targets: [panel, ...people.map((p) => p.shell)],
		click({ object }) {
			const person = people.findIndex((p) => p.shell === object);
			if (person < 0) return kit.tell("up");
			kit.hop(people[person], 3);
			kit.say(["Your uptime looks healthy.", "120 hours. I counted every one.", "I read your code. We can still be friends."][person], people[person]);
		},
		act(action, { index }) {
			if (action === "down") {
				shake = 1;
				kit.shake(0.12);
				kit.say("The down button was never connected. The only way is up.", rider);
				return;
			}
			if (index === floor) return;
			floor = index;
			if (people[floor]) kit.hop(people[floor], 3);
		},
		update(dt, ease, clock) {
			shake *= Math.exp(-dt * 3);
			car.position.set(Math.sin(clock * 60) * 0.04 * shake, kit.road(group.position.z + 8).y, 0);
			up.scale.setScalar(1 + Math.max(0, Math.sin(clock * 5)) * 0.25);
			people.forEach((p, i) => {
				p.awake = kit.near() && i === floor;
				p.look = -0.6;
				p.bar.material.color.copy(kit.asleep).lerp(kit.hot, i === floor ? 0.8 : 0);
				kit.move(p, dt, ease);
			});
			steam(clock);
		},
	};
}

lift.view = { width: 3.05, height: 1.9, middle: 2.05, eye: 1.95, dock: 5.4, wide: { dock: 3.9 }, power: 26, lamp: [0.4, 3.1, 2.4] };

/** Nobody works here yet. It has a window, a desk, a plant and a door that leads further up the road. */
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
	const pane = new Mesh(new PlaneGeometry(1.3, 0.9), new MeshBasicMaterial({ map: view }));
	pane.position.set(-2.34, y + 2.35, BACK + 0.1);
	group.add(pane);
	const frame = "#d9bfff";
	shop.put(
		group,
		mold([
			// The window.
			[brick(1.46, 0.08, 0.14, 0.03), frame, [-2.34, 2.84, BACK + 0.12]],
			[brick(1.56, 0.1, 0.26, 0.04), frame, [-2.34, 1.86, BACK + 0.16]],
			...[-0.69, 0, 0.69].map((x) => [brick(x ? 0.08 : 0.04, 0.96, 0.1, 0.02), frame, [x - 2.34, 2.35, BACK + 0.12]]),
			// The frame of the door, with a light all around it.
			...[-1, 1].flatMap((s) => [
				[brick(0.16, DOOR.high, 0.24, 0.04), frame, [s * (DOOR.half + 0.02), DOOR.high / 2, BACK]],
				[brick(0.04, DOOR.high - 0.1, 0.04, 0), "#ff5fc4", [s * (DOOR.half - 0.1), DOOR.high / 2, BACK + 0.14], [0, 0, 0], 1, 2.2],
			]),
			[brick(DOOR.half * 2 + 0.2, 0.16, 0.24, 0.04), frame, [0, DOOR.high, BACK]],
			[brick(DOOR.half * 2 - 0.2, 0.04, 0.04, 0), "#ff5fc4", [0, DOOR.high - 0.12, BACK + 0.14], [0, 0, 0], 1, 2.2],
			// The desk, with a laptop that is already open.
			[brick(1.4, 0.09, 0.8, 0.04), "#d9bfff", [-2.32, 0.92, -0.75]],
			...[-2.92, -1.72].flatMap((x) => [-1.05, -0.45].map((z) => [post(0.035, 0.028, 0.9, 8), "#8a66d8", [x, 0.45, z]])),
			[brick(0.56, 0.03, 0.36, 0.01), "#8a66d8", [-2.3, 0.98, -0.66]],
			[brick(0.56, 0.38, 0.03, 0.01), "#8a66d8", [-2.3, 1.18, -0.88], [-0.22, 0, 0]],
			[brick(0.5, 0.31, 0.005, 0), "#c98bff", [-2.3, 1.18, -0.86], [-0.22, 0, 0], 1, 1.5],
			// The chair.
			[brick(0.6, 0.12, 0.56, 0.05), "#ff6fc0", [-2.3, 0.58, 0.1]],
			[brick(0.58, 0.62, 0.11, 0.05), "#ff6fc0", [-2.3, 1, 0.4], [0.1, 0, 0]],
			[post(0.04, 0.04, 0.5, 8), "#8a66d8", [-2.3, 0.3, 0.1]],
			[post(0.28, 0.3, 0.05, 16), "#8a66d8", [-2.3, 0.05, 0.1]],
			// The plant.
			[post(0.24, 0.18, 0.42, 16), "#ff8fd0", [2.68, 0.21, 0.6]],
			...Array.from({ length: 9 }, (_, i) => {
				const a = i * 2.4;
				const lean = 0.35 + (i % 3) * 0.22;
				return [pill(0.07, 0.62, 8), i % 2 ? "#8f5fff" : "#b98bff", [2.68 + Math.cos(a) * lean * 0.45, 0.78 + (i % 3) * 0.1, 0.6 + Math.sin(a) * lean * 0.45], [Math.sin(a) * lean, 0, -Math.cos(a) * lean], [1, 1, 0.35]];
			}),
		]),
		0,
		y,
		0
	);
}

/** As promised on the card. */
function coffee(kit, group, y) {
	const [x, z] = [2.3, -0.95];
	kit.shop.put(
		group,
		mold([
			[brick(1.3, 0.86, 0.9, 0.06), "#6a43c0", [0, 0.43, 0]],
			...[-0.31, 0.31].flatMap((dx) => [
				[brick(0.56, 0.7, 0.04, 0.02), "#8a63dd", [dx, 0.43, 0.46]],
				[brick(0.2, 0.03, 0.03, 0), "#ff7fd0", [dx, 0.68, 0.5], [0, 0, 0], 1, 1.8],
			]),
			[brick(1.4, 0.08, 1, 0.03), "#d9bfff", [0, 0.9, 0]],
			[brick(0.62, 0.12, 0.5, 0.04), "#4b2a92", [0, 1, 0]],
			[brick(0.62, 0.7, 0.2, 0.05), "#5c36ad", [0, 1.38, -0.15]],
			[brick(0.64, 0.24, 0.5, 0.06), "#7a4bd6", [0, 1.74, 0]],
			[ball(0.04, 8, 6), "#6dffb8", [0.16, 1.74, 0.255], [0, 0, 0], 1, 1.6],
			[ball(0.04, 8, 6), "#ff4fb4", [0, 1.74, 0.255], [0, 0, 0], 1, 2],
			[post(0.035, 0.035, 0.1, 8), "#cdb6ff", [0, 1.58, 0.09]],
			[post(0.1, 0.08, 0.17, 14), "#ffffff", [0, 1.15, 0.09]],
			[post(0.09, 0.07, 0.15, 14), "#ffb0dc", [0.48, 1.02, 0.12]],
		]),
		x,
		y,
		z
	);
	const puffs = kit.shop.plant(group, mold([[ball(0.05, 8, 6), "#f1e4ff", [0, 0, 0], [0, 0, 0], 1, 0.9]]), Array.from({ length: 4 }, () => ({ x, y: y + 1.3, z, s: 0.5 })));
	return (clock) => {
		for (let i = 0; i < 4; i++) {
			const t = (clock * 0.45 + i / 4) % 1;
			puffs.move(i, { x: x + Math.sin(t * 7 + i) * 0.03, y: y + 1.26 + t * 0.5, z: z + 0.16, s: Math.sin(t * Math.PI) * 0.8 + 0.001 });
		}
		puffs.done();
	};
}
