import { ExtrudeGeometry, Group, InstancedMesh, MeshStandardMaterial, Path, Shape } from "three";
import { ball, brick, cone, mold, post, ring } from "../worlds/mold.js";

const COVERS = ["#8f5fff", "#c79bff", "#5d35b8", "#ff7fc6", "#7a46dc", "#e2ccff", "#a66bf0"];
// Half of the bookcase, half of the doorway through it, and the shelf above the door.
const SIDE = 3.75;
const DOOR = 1.42;
const OVER = 3.3;
// The request waits this far in front of it.
const DOCK = 3.8;
const WOOD = "#a77be8";

function doorway() {
	const wall = new Shape();
	wall.moveTo(-DOOR - 0.16, 0).lineTo(DOOR + 0.16, 0).lineTo(DOOR + 0.16, OVER).lineTo(-DOOR - 0.16, OVER).closePath();
	const hole = new Path();
	hole.moveTo(-DOOR, 0).lineTo(-DOOR, OVER - 0.14 - DOOR);
	hole.absarc(0, OVER - 0.14 - DOOR, DOOR, Math.PI, 0, true);
	hole.lineTo(DOOR, 0).closePath();
	wall.holes.push(hole);
	const geometry = new ExtrudeGeometry(wall, { depth: 1.36, bevelEnabled: false, curveSegments: 20 });
	geometry.translate(0, 0, -1.38);
	return geometry;
}

/** Books: a cache with a door in it. Pull a known book for a hit, or a blank one for a miss. */
export function shelf(kit, group) {
	const { box, metal, shop, seeded } = kit;
	const beside = (SIDE + DOOR) / 2 + 0.08;
	shop.put(
		group,
		mold([
			[doorway(), "#8a5fd0"],
			...[-1, 1].flatMap((s) => [
				[brick(0.16, 5.2, 1.36, 0.06), WOOD, [s * SIDE, 2.6, -0.7]],
				...[0.12, 1.72].map((y) => [brick(SIDE - DOOR - 0.16, 0.14, 1.36, 0.05), WOOD, [s * beside, y, -0.7]]),
				[brick(SIDE - DOOR - 0.2, 3.2, 0.08, 0.02), "#5a2f96", [s * beside, 1.7, -1.35]],
				[brick(SIDE - DOOR - 0.3, 0.035, 0.035, 0), "#e58bff", [s * beside, 1.6, -0.1], [0, 0, 0], 1, 1.9],
			]),
			...[OVER, 5.15].map((y) => [brick(SIDE * 2 + 0.16, 0.16, 1.36, 0.06), WOOD, [0, y, -0.7]]),
			[brick(SIDE * 2, 1.8, 0.08, 0.02), "#5a2f96", [0, 4.2, -1.35]],
			[brick(SIDE * 2 - 0.2, 0.035, 0.035, 0), "#e58bff", [0, 5.02, -0.1], [0, 0, 0], 1, 1.9],
			// Light around the door.
			[ring(DOOR + 0.03, 0.03, Math.PI, 36, 6), "#ff5fc4", [0, OVER - 0.14 - DOOR, 0.02], [0, 0, 0], 1, 2.2],
			...[-1, 1].map((s) => [brick(0.05, OVER - 0.14 - DOOR, 0.05, 0), "#ff5fc4", [s * (DOOR + 0.03), (OVER - 0.14 - DOOR) / 2, 0.02], [0, 0, 0], 1, 2.2]),
			// On top: a globe and a plant, like in every library.
			[post(0.2, 0.24, 0.07, 20), "#d9bfff", [-2.6, 5.27, -0.7]],
			[post(0.03, 0.03, 0.2, 8), "#d9bfff", [-2.6, 5.39, -0.7]],
			[ball(0.3, 20, 14), "#7f4be8", [-2.6, 5.73, -0.7]],
			...[[0.2, 0.14], [-0.17, -0.05], [0.05, -0.2], [-0.08, 0.2]].map(([x, y]) => [ball(0.13, 10, 8), "#ff8fd0", [-2.6 + x * 0.85, 5.73 + y * 0.85, -0.52], [0, 0, 0], [1, 0.8, 0.6]]),
			[post(0.22, 0.16, 0.34, 16), "#ff8fd0", [2.7, 5.4, -0.7]],
			...Array.from({ length: 11 }, (_, i) => {
				const lean = 0.12 + (i % 4) * 0.2;
				const [x, z] = [Math.cos(i * 2.4) * lean, Math.sin(i * 2.4) * lean];
				return [cone(0.07, 0.62 - lean * 0.2, 6), ["#5fd3a0", "#8ff0c4", "#3fae84"][i % 3], [2.7 + x * 0.42, 5.77, -0.7 + z * 0.42], [z, 0, -x], [1, 1, 0.55]];
			}),
		])
	);

	// Five rows of books. The four that Garma recommends have a name, and stand where everybody sees them.
	const rows = [
		{ from: -SIDE + 0.14, to: -DOOR - 0.2, y: 0.19 },
		{ from: DOOR + 0.2, to: SIDE - 0.12, y: 0.19 },
		{ from: -SIDE + 0.14, to: -DOOR - 0.2, y: 1.79, known: 0, at: 1.05 },
		{ from: DOOR + 0.2, to: SIDE - 0.12, y: 1.79, known: 1, at: 0.6 },
		{ from: -SIDE + 0.14, to: SIDE - 0.12, y: OVER + 0.08, known: 2, at: 2.3 },
	];
	const blank = [];
	const known = [];
	rows.forEach((row, r) => {
		let x = row.from;
		let next = row.known;
		for (let i = 0; ; i++) {
			const due = next !== undefined && x - row.from >= row.at + (next === 3 ? 2.1 : 0);
			const dice = seeded(r * 31 + i * 2.1);
			const [wide, tall] = due ? [0.46, 1.42] : [0.24 + dice * 0.16, 1.02 + seeded(r * 17 + i * 4.7) * 0.34];
			if (x + wide > row.to) break;
			const spot = { x: x + wide / 2, y: row.y + tall / 2, z: -0.62, w: wide, h: tall, out: 0, nudge: 0 };
			if (due) {
				known[next] = spot;
				next = next === 2 ? 3 : undefined;
			} else blank.push({ ...spot, color: COVERS[Math.floor(seeded(r * 13 + i * 6.1) * COVERS.length)] });
			x += wide + 0.035;
		}
	});

	const covers = new InstancedMesh(kit.cube, new MeshStandardMaterial({ roughness: 0.55, metalness: 0.08 }), blank.length);
	const put = (b, i) => kit.place(covers, i, b.x, b.y, b.z + b.nudge * 0.45, b.w, b.h, 1.1);
	blank.forEach((b, i) => {
		put(b, i);
		covers.setColorAt(i, kit.color.set(b.color));
	});
	covers.computeBoundingSphere();
	group.add(covers);
	const books = known.map((b, i) => {
		const entry = kit.data.books[i];
		const book = new Group();
		const body = box(book, metal, b.w, b.h, 1.12, 0, 0, 0);
		const spine = kit.sign(entry.title, 1.32);
		spine.rotation.z = Math.PI / 2;
		spine.position.z = 0.575;
		book.add(spine);
		box(book, kit.glow, b.w, 0.03, 0.02, 0, 0.12 - b.h / 2, 0.565);
		const cover = kit.picture(book, entry.image, 1.1, 1.4, 0, 0, 0);
		cover.position.set(b.w / 2 + 0.012, 0, 0);
		cover.rotation.y = Math.PI / 2;
		book.position.set(b.x, b.y, b.z);
		group.add(book);
		return { ...b, book, body };
	});
	const keeper = kit.creature(group, "Cache", 2.3, 1.75, 1.2);
	keeper.look = -1;

	let pulled = -1;

	return {
		targets: [covers, keeper.shell, ...books.map((b) => b.body)],
		click({ object, instanceId }) {
			if (object === keeper.shell) {
				kit.hop(keeper, 3);
				return kit.say("I never sleep. I expire.", keeper);
			}
			const index = books.findIndex((b) => b.body === object);
			if (index >= 0) return kit.tell("pull", { index });
			blank[instanceId].nudge = 1;
			kit.tell("miss");
			kit.say("Cache miss. Nobody has written that one yet.", keeper);
		},
		act(action, { index, says }) {
			pulled = index;
			if (index >= 0) {
				kit.hop(keeper, 2.6);
				kit.say(says, keeper);
			}
		},
		update(dt, ease, clock) {
			// Nobody can drive through an open book.
			const open = kit.ball.z - group.position.z > DOCK - 0.8;
			books.forEach((b, i) => {
				b.out += ((i === pulled && open ? 1 : 0) - b.out) * ease(4.5);
				if (b.out < 0.001 && b.book.position.z === b.z) return;
				const slide = Math.min(1, b.out * 2);
				const turn = Math.max(0, b.out * 2 - 1);
				b.book.position.set(
					b.x + (0.15 - b.x) * turn,
					b.y + (2.55 - b.y) * turn + Math.sin(clock * 1.5) * 0.04 * turn,
					b.z + (b.out < 0.001 ? 0 : slide * 1.5 + turn * 1.1)
				);
				b.book.rotation.y = -turn * (Math.PI / 2 - 0.2 - kit.pointer.x * 0.4);
				b.book.scale.setScalar(1 + turn * 0.55);
			});
			let moved = false;
			blank.forEach((b, i) => {
				if (b.nudge < 0.001) return;
				b.nudge *= Math.exp(-dt * 2.5);
				moved = true;
				put(b, i);
			});
			if (moved) covers.instanceMatrix.needsUpdate = true;
			keeper.awake = kit.near();
			keeper.bar.material.color.copy(kit.asleep).lerp(kit.hot, pulled >= 0 ? 0.9 : 0.15);
			kit.move(keeper, dt, ease);
		},
	};
}

shelf.view = { width: 3.4, height: 2.1, middle: 2.75, eye: 2, dock: DOCK };
