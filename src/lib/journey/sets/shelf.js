import { ExtrudeGeometry, Mesh, MeshBasicMaterial, Path, PlaneGeometry, Shape } from "three";
import { brick, cut, mold, pill, post } from "../worlds/mold.js";
import { book } from "./book.js";

/* Half of the bookcase, half of the doorway through it, and how high the arch is. */
const SIDE = 3.95;
const DOOR = 1.4;
const HIGH = 4.5;
const DEEP = 0.95;
const WOOD = "#8f5f38";
const DARK = "#5a3820";

/** The front of the bookcase with an arch in it for the road. */
function doorway() {
	const wall = new Shape();
	wall.moveTo(-DOOR - 0.14, 0).lineTo(DOOR + 0.14, 0).lineTo(DOOR + 0.14, 3.5).lineTo(-DOOR - 0.14, 3.5).closePath();
	const hole = new Path();
	const top = 3.32 - DOOR;
	hole.moveTo(-DOOR, 0).lineTo(-DOOR, top);
	hole.absarc(0, top, DOOR, Math.PI, 0, true);
	hole.lineTo(DOOR, 0).closePath();
	wall.holes.push(hole);
	const geometry = new ExtrudeGeometry(wall, { depth: DEEP, bevelEnabled: false, curveSegments: 20 });
	geometry.translate(0, 0, -DEEP);
	return geometry;
}

/** A closed book that stands with its round spine to the front. 1 high, and its foot is at 0. */
function filler(color, gold, wide, bands) {
	const profile = new Shape();
	profile.moveTo(-wide / 2, 0).lineTo(-wide / 2, -0.62).lineTo(wide / 2, -0.62).lineTo(wide / 2, 0);
	profile.quadraticCurveTo(0, wide * 0.42, -wide / 2, 0);
	const back = cut(profile, 1, 0, 6);
	// Drawn from above, so it has to stand up first.
	back.rotateX(-Math.PI / 2);
	back.rotateY(Math.PI);
	back.translate(0, 0.5, 0);
	back.scale(1, 1, -1);
	const { array } = back.attributes.position;
	const { array: ways } = back.attributes.normal;
	// Mirrored, so every triangle has to turn around too.
	for (let i = 0; i < array.length; i += 9) for (const list of [array, ways]) for (let k = 0; k < 3; k++) [list[i + 3 + k], list[i + 6 + k]] = [list[i + 6 + k], list[i + 3 + k]];
	return mold([
		[back, color],
		// The pages on top, a little lower than the boards.
		[brick(wide * 0.72, 0.012, 0.52, 0), "#f1e4c8", [0, 1.001, -0.3]],
		...bands.map((y) => [post(wide * 0.5, wide * 0.5, 0.014, 14, true), gold, [0, y, 0.004], [0, 0, 0], [1.02, 1, 0.45], 0.85]),
		[brick(wide * 0.5, 0.17, 0.012, 0), gold, [0, 0.68, wide * 0.2], [0, 0, 0], 1, 0.7],
	]);
}

const FILLERS = [
	["#8c2f2b", "#e9c376", 0.2, [0.1, 0.13, 0.9]],
	["#24435f", "#e6d3a3", 0.24, [0.08, 0.92]],
	["#2f5b45", "#e9c376", 0.17, [0.14, 0.5, 0.88]],
	["#c98f3c", "#fff1cf", 0.21, [0.1, 0.9]],
	["#e7dcc4", "#8c5a34", 0.16, [0.12, 0.88]],
	["#4b2f48", "#e6c48f", 0.26, [0.07, 0.1, 0.9, 0.93]],
];

/** Books: a library with a door in it. Take a book for a cache hit, or a nameless one for a miss. */
export function shelf(kit, group) {
	const { shop, seeded } = kit;
	const beside = (SIDE + DOOR + 0.14) / 2;
	const bay = SIDE - DOOR - 0.14;
	const FLOORS = [0.3, 2.32];
	const planks = [0.24, 2.26, HIGH];

	shop.put(
		group,
		mold([
			[doorway(), WOOD],
			...[-1, 1].flatMap((s) => [
				[brick(0.16, HIGH, DEEP + 0.1, 0.03), WOOD, [s * SIDE, HIGH / 2, -DEEP / 2]],
				[brick(bay, HIGH, 0.06, 0), DARK, [s * beside, HIGH / 2, -DEEP]],
				...planks.map((y) => [brick(bay + 0.05, 0.12, DEEP + 0.06, 0.025), WOOD, [s * beside, y, -DEEP / 2]]),
				[brick(bay + 0.05, 0.22, DEEP + 0.08, 0.02), DARK, [s * beside, 0.1, -DEEP / 2]],
				// A small brass lamp over every shelf.
				...planks.slice(1).map((y) => [brick(bay * 0.8, 0.03, 0.05, 0), "#ffdca0", [s * beside, y - 0.09, -0.12], [0, 0, 0], 1, 1.7]),
			]),
			[brick(SIDE * 2 + 0.5, 0.2, DEEP + 0.34, 0.05), WOOD, [0, HIGH + 0.12, -DEEP / 2]],
			[brick(SIDE * 2 + 0.3, 0.1, DEEP + 0.2, 0.03), DARK, [0, HIGH + 0.02, -DEEP / 2]],
			[brick(DOOR * 2 + 0.3, 1, 0.08, 0.02), WOOD, [0, 3.98, -0.06]],
			[brick(2.3, 0.56, 0.06, 0.02), DARK, [0, 4, 0]],
			// A plant, because every library has one.
			[post(0.22, 0.16, 0.34, 18), "#d98a5a", [3.1, HIGH + 0.38, -0.5]],
			...Array.from({ length: 9 }, (_, i) => {
				const a = i * 2.4;
				const lean = 0.3 + (i % 3) * 0.24;
				return [pill(0.055, 0.5, 8), ["#4f9a5f", "#6fb877", "#3d7f50"][i % 3], [3.1 + Math.cos(a) * lean * 0.36, HIGH + 0.8 - (i % 3) * 0.05, -0.5 + Math.sin(a) * lean * 0.36], [Math.sin(a) * lean, 0, -Math.cos(a) * lean], [1, 1, 0.4]];
			}),
		])
	);
	const name = kit.sign("The library", 2);
	name.position.set(0, 4, 0.05);
	group.add(name);

	/* The four that Garma recommends look at the visitor, like in a good book shop. */
	const known = kit.data.books.map((entry, i) => {
		const side = i % 2 ? 1 : -1;
		const high = 1.66;
		const wide = high * entry.shape;
		const one = book(kit, entry, { high, wide, thick: entry.thick });
		// It leans back a little. Its middle is where it turns around.
		const home = { x: side * (DOOR + 0.24 + wide / 2), y: FLOORS[i < 2 ? 1 : 0] + high / 2 + 0.02, z: -0.2, turn: -side * 0.16 };
		one.body.rotation.order = "YXZ";
		group.add(one.body);
		const shade = new Mesh(new PlaneGeometry(wide * 1.15, 0.5), dark(kit));
		shade.rotation.x = -Math.PI / 2;
		shade.position.set(home.x, home.y - high / 2 - 0.005, -0.18);
		group.add(shade);
		return { ...one, home, wide, high, out: 0, peek: 0, shade };
	});

	/* Next to them, books without a name fill the shelves. */
	const lots = FILLERS.map(() => []);
	known.forEach(({ home, wide }, i) => {
		const side = Math.sign(home.x);
		let x = Math.abs(home.x) + wide / 2 + 0.1;
		for (let k = 0; ; k++) {
			const kind = Math.floor(seeded(i * 7.7 + k * 3.3) * FILLERS.length);
			const w = FILLERS[kind][2];
			if (x + w > SIDE - 0.1) break;
			lots[kind].push({ x: side * (x + w / 2), y: FLOORS[i < 2 ? 1 : 0], z: -0.18 - seeded(i + k * 5) * 0.1, s: 1.22 + seeded(i * 3 + k * 1.9) * 0.4, rz: 0, nudge: 0 });
			x += w + 0.012;
		}
	});
	const fillers = lots.map((spots, i) => ({ spots, planted: spots.length ? shop.plant(group, filler(...FILLERS[i]), spots) : null }));
	const rows = fillers.filter(({ planted }) => planted);
	const before = group.children.filter((child) => child.isInstancedMesh);

	let pulled = -1;
	const speaker = { body: known[0].body, height: 1.15 };

	return {
		targets: [...known.flatMap((one) => one.targets), ...before],
		click({ object, instanceId }) {
			const index = known.findIndex((one) => one.targets.includes(object));
			if (index >= 0) return kit.tell("pull", { index });
			const row = rows.find(({ spots }) => spots.length > instanceId && object.count === spots.length);
			if (row) row.spots[instanceId].nudge = 1;
			kit.tell("miss");
		},
		act(action, { index, says }) {
			pulled = index;
			// On phones the bubble would cover the book, and its card says the same.
			if (index >= 0 && !kit.phone) kit.say(says, { ...speaker, body: known[index].body });
		},
		update(dt, ease, clock) {
			// Nobody can drive through an open book.
			const free = kit.ball.z - group.position.z > kit.dock() - 0.8;
			known.forEach((one, i) => {
				const { home, wide } = one;
				one.out += ((i === pulled && free ? 1 : 0) - one.out) * ease(3.4);
				if (one.out < 0.0005 && one.settled) return;
				one.settled = one.out < 0.0005;
				const far = one.out;
				const lift = Math.sin(far * Math.PI) * 0.25;
				const open = Math.max(0, (far - 0.45) / 0.55) ** 1.4;
				one.open(open);
				// Closed, it turns around its own middle. Open, around its spine.
				const middle = (wide / 2) * (1 - open);
				const turn = home.turn * (1 - far) + kit.pointer.sx * 0.35 * far;
				const x = home.x * (1 - far);
				const y = home.y + (2.35 - home.y) * far + lift + Math.sin(clock * 1.4) * 0.03 * far;
				const z = home.z + far * 1.55;
				one.body.position.set(x - Math.cos(turn) * middle, y, z + Math.sin(turn) * middle);
				one.body.rotation.set(-0.07 * (1 - far) - 0.12 * far, turn, 0);
				one.body.scale.setScalar(1 + far * 0.18);
				one.shade.material.opacity = 0.6 * (1 - far);
			});
			for (const { spots, planted } of rows) {
				let moved = false;
				spots.forEach((spot, i) => {
					if (spot.nudge < 0.001) return;
					spot.nudge *= Math.exp(-dt * 2.2);
					planted.move(i, { ...spot, z: spot.z + spot.nudge * 0.42 });
					moved = true;
				});
				if (moved) planted.done();
			}
		},
	};
}

shelf.view = { width: 3.6, height: 2.35, middle: 2.35, eye: 2, dock: 3.8, power: 26, lamp: [0.6, 5.4, 6.5] };

/** The shadow right under something that stands. */
function dark(kit) {
	const soft = kit.sheet(64, 64, (pen, done) => {
		const spot = pen.createRadialGradient(32, 32, 4, 32, 32, 32);
		spot.addColorStop(0, "rgba(0, 0, 0, 1)");
		spot.addColorStop(1, "rgba(0, 0, 0, 0)");
		pen.fillStyle = spot;
		pen.fillRect(0, 0, 64, 64);
		done();
	});
	return new MeshBasicMaterial({ map: soft, transparent: true, opacity: 0.6, depthWrite: false });
}
