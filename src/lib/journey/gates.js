import { Color, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Path, Shape } from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { RISE } from "./road.js";
import { ball, brick, crossShape, cut, mold, post, ring } from "./worlds/mold.js";

/* Gates over the road. Every one is a row of frames, one inside the other, and the next stop waits
   at the end of it. Outlines are lists of corners around the opening, with y = 0 on the road. */

const around = (cx, cy, r, count, start = 0) =>
	Array.from({ length: count }, (_, i) => [cx + Math.cos(start + (i / count) * Math.PI * 2) * r, cy + Math.sin(start + (i / count) * Math.PI * 2) * r]);

function rounded(w, h, r, corner = 6) {
	const spots = [[w - r, r, -Math.PI / 2], [w - r, h - r, 0], [r - w, h - r, Math.PI / 2], [r - w, r, Math.PI]];
	return spots.flatMap(([x, y, start]) => Array.from({ length: corner + 1 }, (_, i) => [x + Math.cos(start + (i / corner) * (Math.PI / 2)) * r, y + Math.sin(start + (i / corner) * (Math.PI / 2)) * r]));
}

const outlines = {
	square: rounded(1.9, 3.7, 0.5),
	hexagon: around(0, 1.78, 2.38, 6),
	ring: around(0, 1.7, 2.2, 44),
	house: [[-1.9, 0], [1.9, 0], [1.9, 2.75], [0, 4.35], [-1.9, 2.75]],
	window: rounded(2, 3.4, 0.2, 4),
	pixel: [[-1.9, 0], [1.9, 0], [1.9, 2.95], [1.55, 2.95], [1.55, 3.3], [1.2, 3.3], [1.2, 3.65], [-1.2, 3.65], [-1.2, 3.3], [-1.55, 3.3], [-1.55, 2.95], [-1.9, 2.95]],
	arch: [[-1.9, 0], [1.9, 0], ...Array.from({ length: 21 }, (_, i) => [Math.cos((i / 20) * Math.PI) * 1.9, 2 + Math.sin((i / 20) * Math.PI) * 1.9])],
	plus: [[-1.35, 0], [1.35, 0], [1.35, 0.75], [2.1, 0.75], [2.1, 3.05], [1.35, 3.05], [1.35, 3.85], [-1.35, 3.85], [-1.35, 3.05], [-2.1, 3.05], [-2.1, 0.75], [-1.35, 0.75]],
};
const topOf = (points) => Math.max(...points.map(([, y]) => y));

/** The same outline, `by` further out on every side. */
function grow(points, by) {
	const count = points.length;
	return points.map(([x, y], i) => {
		const [ax, ay] = points[(i + count - 1) % count];
		const [bx, by_] = points[(i + 1) % count];
		const [inX, inY] = [x - ax, y - ay];
		const [outX, outY] = [bx - x, by_ - y];
		const [inSize, outSize] = [Math.hypot(inX, inY) || 1, Math.hypot(outX, outY) || 1];
		const [nx, ny] = [inY / inSize + outY / outSize, -inX / inSize - outX / outSize];
		const size = nx * nx + ny * ny || 1;
		return [x + (nx * 2 * by) / size, y + (ny * 2 * by) / size];
	});
}

const draw = (pen, points) => {
	points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
	pen.closePath();
	return pen;
};

/** A frame around an outline: `from` and `to` say how far it reaches outwards. */
function frame(points, from, to, depth, bevel = 0.03) {
	const shape = draw(new Shape(), grow(points, to));
	shape.holes.push(draw(new Path(), grow(points, from)));
	const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
	geometry.translate(0, 0, -depth / 2);
	return toCreasedNormals(geometry, 0.7);
}

/* What makes a gate more than a frame. Everything stands on the road, next to it or on the frame. */
const trimmings = {
	/** A window of a browser: three buttons and an address. */
	window: (kit, group, top) => {
		kit.shop.put(
			group,
			mold([
				[brick(4.9, 0.72, 0.42, 0.12), "#2f8ba0", [0, top + 0.42, 0]],
				...["#ff5f57", "#febc2e", "#28c840"].map((color, i) => [ball(0.11, 14, 10), color, [-2.05 + i * 0.34, top + 0.42, 0.2], [0, 0, 0], [1, 1, 0.5], 1.4]),
				[brick(3.05, 0.44, 0.06, 0.02), "#0a1f27", [0.75, top + 0.42, 0.22]],
			])
		);
		return { x: 0.75, y: top + 0.42, z: 0.26, plain: true };
	},
	/** Containers, stacked like a gate. */
	cargo: (kit, group) => {
		const box = (w, x, y, z, color, turned) => {
			const [h, d] = [1.72, 1.9];
			return [
				[brick(w, h, d, 0.05), color, [x, y, z]],
				...Array.from({ length: Math.round(w / 0.24) - 1 }, (_, i) => [brick(0.075, h - 0.28, 0.06, 0), color, [x - w / 2 + (i + 1) * 0.24, y, z + d / 2 + 0.02]]),
				...[-1, 1].map((s) => [brick(w + 0.04, 0.1, 0.08, 0.02), "#2a2125", [x, y + s * (h / 2 - 0.06), z + d / 2 + 0.02]]),
				...(turned ? [] : [[brick(0.12, 0.12, 0.05, 0), "#fff0dd", [x + w / 2 - 0.2, y + h / 2 - 0.26, z + d / 2 + 0.05], [0, 0, 0], 1, 2]]),
			];
		};
		kit.shop.put(
			group,
			mold([
				...box(1.5, -2.55, 0.86, 0, "#f08a2c"),
				...box(1.5, -2.6, 2.6, -0.1, "#2b7fd0"),
				...box(1.5, 2.55, 0.86, 0, "#3aa56a"),
				...box(1.5, 2.6, 2.6, 0.1, "#d8483c"),
				...box(6, 0, 4.36, 0, "#e8b13a", true),
				// The hook that brought them.
				[post(0.035, 0.035, 3, 8), "#c9c2c0", [0, 6.9, 0]],
				[ring(0.2, 0.06, Math.PI * 1.5, 18), "#ffd36b", [0, 5.32, 0], [0, 0, Math.PI * 0.75]],
			])
		);
		return { x: 0, y: 4.36, z: 1.06, plain: true };
	},
	/** Curly braces, the oldest gate in programming. */
	braces: (kit, group) => {
		const line = [[0.72, 0.02], [0.3, 0.12], [0.08, 0.5], [0.08, 1.35], [-0.42, 1.95], [0.08, 2.55], [0.08, 3.4], [0.3, 3.78], [0.72, 3.88]];
		const rods = (side) =>
			line.slice(1).flatMap(([x, y], i) => {
				const [ax, ay] = line[i];
				const long = Math.hypot(x - ax, y - ay);
				return [
					[post(0.17, 0.17, long, 12), "#ffcf33", [side * (2.35 - (x + ax) / 2), (y + ay) / 2, 0], [0, 0, side * Math.atan2(x - ax, y - ay)]],
					[ball(0.17, 12, 9), "#ffcf33", [side * (2.35 - x), y, 0]],
					[post(0.05, 0.05, long, 6), "#4a93f0", [side * (2.35 - (x + ax) / 2), (y + ay) / 2, 0.15], [0, 0, side * Math.atan2(x - ax, y - ay)], 1, 1.9],
				];
			});
		kit.shop.put(group, mold([...rods(-1), ...rods(1)]));
		return { x: 0, y: 4.5, z: 0 };
	},
	/** A cross on the roof of the hospital. */
	plus: (kit, group, top) => {
		kit.shop.put(group, mold([[cut(crossShape(0.42), 0.16, 0.04, 2), "#f0455c", [0, top + 1.35, 0], [0, 0, 0], 1, 1.4]]));
		return { x: 0, y: top + 0.55, z: 0 };
	},
	/** The door of a very large doghouse. */
	house: (kit, group, top) => {
		kit.shop.put(
			group,
			mold([
				...[-1, 1].map((s) => [brick(3.15, 0.2, 0.95, 0.08), "#d9694a", [s * 1.3, top - 0.5, 0], [0, 0, -s * 0.7]]),
				...[-1, 1].flatMap((s) => [
					[ball(0.36, 14, 10), "#8d5a3a", [s * 1.95, top - 0.55, 0], [0, 0, -s * 0.5], [0.72, 1.5, 0.4]],
					[ball(0.24, 12, 9), "#f2b090", [s * 1.95, top - 0.58, 0.1], [0, 0, -s * 0.5], [0.7, 1.4, 0.3]],
				]),
			])
		);
		// In front of the roof, so its tip never cuts through the name.
		return { x: 0, y: top + 0.62, z: 0.56 };
	},
};

/**
 * @param {object} kit Materials and tools of the scene.
 * @param {import("three").Group} group
 * @param {(z: number) => { x: number, y: number, turn: number }} at Where the road runs.
 * @param {object} options
 * @param {keyof outlines} options.kind The shape of the frames.
 * @param {number} options.from Where the first frame stands. The others follow, `gap` apart.
 * @param {string} [options.name] Written over the entrance.
 * @param {string[]} [options.labels] Engraved in the frames.
 * @param {string} [options.trim] What stands around the entrance.
 * @param {boolean} [options.bare] Only the trimmings, and no thick frame in front.
 */
export function gate(kit, group, at, { kind = "square", from, gap = 1.9, count = 4, name, labels = [], trim, bare = false }) {
	const outline = outlines[kind];
	const metal = kit.frame;
	const top = topOf(outline);
	const spots = Array.from({ length: count }, (_, i) => {
		const z = from - i * gap;
		const { x, y, turn } = at(z);
		return { x, y: y + RISE, z, turn, lit: 0 };
	});
	const [first, ...others] = spots;

	const front = new Group();
	front.position.set(first.x, first.y, first.z);
	front.rotation.y = first.turn;
	group.add(front);
	if (!bare) front.add(new Mesh(frame(outline, 0.02, 0.42, 0.46), metal));

	// The farthest one comes first, so the glass is drawn from back to front.
	const place = (mesh, list) => {
		list.forEach((s, i) => mesh.setMatrixAt(i, kit.stand(s.x, s.y, s.z, s.turn)));
		mesh.computeBoundingSphere();
		group.add(mesh);
		return mesh;
	};
	const behind = [...others].reverse();
	const solid = behind.filter((_, i) => (behind.length - i) % 3 === 2);
	const clear = behind.filter((s) => !solid.includes(s));
	if (clear.length) place(new InstancedMesh(frame(outline, 0.02, 0.3, 0.1), kit.glass, clear.length), clear).renderOrder = 3;
	if (solid.length) place(new InstancedMesh(frame(outline, 0.02, 0.26, 0.3), metal, solid.length), solid);
	// A line of light along the inside of every frame. It wakes up when the request rolls through.
	const wires = bare ? others : spots;
	const wire = wires.length ? place(new InstancedMesh(frame(outline, -0.03, 0.02, 0.05, 0), new MeshBasicMaterial(), wires.length), wires) : null;

	const board = trimmings[trim]?.(kit, front, top) ?? { x: 0, y: top + 0.62, z: 0.1 };
	if (name) {
		const text = kit.sign(name, board.plain ? 2.7 : 3);
		text.position.set(board.x, board.y, board.z + 0.07);
		front.add(text);
		if (!board.plain) {
			kit.box(front, kit.darkMetal, 3.3, 0.7, 0.12, board.x, board.y, board.z - 0.02);
			for (const side of [-1, 1]) kit.box(front, kit.glow, 3.2, 0.03, 0.03, board.x, board.y + side * 0.33, board.z + 0.05);
		}
	}
	labels.forEach((label, i) => {
		const spot = spots[i];
		if (!spot) return;
		const text = kit.sign(label, 0.95);
		text.position.set(spot.x, spot.y + top - 0.2, spot.z + 0.1);
		text.rotation.y = spot.turn;
		group.add(text);
	});

	const color = new Color();
	return (clock, dt) => {
		if (!wire) return;
		const depth = kit.ball.z;
		wires.forEach((s, i) => {
			const near = Math.exp(-(((s.z - depth) / 3.4) ** 2));
			s.lit += (Math.max(near, depth < s.z ? 0.34 : 0.16) - s.lit) * (1 - Math.exp(-dt * 7));
			wire.setColorAt(i, color.copy(kit.asleep).lerp(i % 2 ? kit.warm : kit.hot, Math.min(1, s.lit)));
		});
		wire.instanceColor.needsUpdate = true;
	};
}
