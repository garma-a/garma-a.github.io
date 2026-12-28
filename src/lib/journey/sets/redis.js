import { Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import { brick, mold, pill, post } from "../worlds/mold.js";
import { actor } from "./parts/actor.js";
import { around } from "./parts/furniture.js";
import { framed, signLamps } from "./parts/signs.js";

const COLS = 7;
const ROWS = 6;
const LAYERS = 5;
// The way through: three cells wide, three cells high.
const inDoor = (col, row) => row < 3 && col > 1 && col < 5;

/** The front of one cell: a frame of steel, hinges, a handle, a label, and a lamp. The pane sits behind it. */
const door = mold(() => [
	...[-1, 1].flatMap((s) => [
		[brick(0.075, 0.78, 0.06, 0.004), "#5b5f64", [s * 0.445, 0, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.98, 0.075, 0.06, 0.004), "#5b5f64", [0, s * 0.365, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.02, 0.09, 0.03, 0.003), "#9a9fa3", [-0.47, s * 0.24, 0.035], [0, 0, 0], 1, 0, "metal"],
		[brick(0.018, 0.018, 0.045, 0), "#b9bec2", [0.41, s * 0.075, 0.05], [0, 0, 0], 1, 0, "metal"],
	]),
	[brick(0.02, 0.19, 0.018, 0.004), "#c4c8cb", [0.41, 0, 0.075], [0, 0, 0], 1, 0, "metal"],
	[brick(0.2, 0.05, 0.006, 0), "#e2ddcc", [-0.24, -0.363, 0.033], [0, 0, 0], 1, 0, "paper"],
	[brick(0.13, 0.008, 0.003, 0), "#3a3d40", [-0.25, -0.357, 0.037]],
	[brick(0.018, 0.018, 0.012, 0), "#59d98a", [0.36, -0.363, 0.034], [0, 0, 0], 1, 1.3],
	...around(5, (i) => [brick(0.028, 0.012, 0.004, 0), "#1a1c1e", [0.02 + i * 0.045, 0.367, 0.032], [0, 0, 0], 1, 0, "plastic"]),
	// The inside: a shelf, and walls that keep the light of the neighbours out.
	...[-1, 1].map((s) => [brick(0.03, 0.8, 0.9, 0), "#3a3d41", [s * 0.495, 0, -0.45], [0, 0, 0], 1, 0, "metal"]),
	[brick(0.96, 0.02, 0.86, 0), "#6a6e72", [0, -0.32, -0.45], [0, 0, 0], 1, 0, "metal"],
]);

/** Redis: a wall of memory with a door in it. Every command sends a light from the request to its cell, or back. */
export function redis(kit, group) {
	const { cube, glass, metal, accent, color, palette, shop } = kit;
	const cells = [];
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; col++) {
			if (inDoor(col, row)) continue;
			cells.push({ pos: new Vector3((col - 3) * 1.02, 0.5 + row * 0.84, 0), key: null, entry: null, kick: 0, layers: new Array(LAYERS).fill(0) });
		}
	}
	const planted = (material, count) => {
		const mesh = new InstancedMesh(cube, material, count);
		mesh.frustumCulled = false;
		group.add(mesh);
		return mesh;
	};
	const backs = planted(metal, cells.length);
	const data = planted(new MeshBasicMaterial(), cells.length * LAYERS);
	const fronts = planted(glass, cells.length);
	shop.plant(group, door, cells.map(({ pos }) => ({ x: pos.x, y: pos.y, z: 0.46 })));
	cells.forEach(({ pos }, i) => {
		kit.place(fronts, i, pos.x, pos.y, 0.45, 0.84, 0.68, 0.02);
		kit.place(backs, i, pos.x, pos.y, pos.z - 0.56, 0.96, 0.78, 0.2);
	});
	// The housing: a rack of steel with rails, vents, screws and the cables that somebody tied together.
	const [shell, rail] = ["#565b60", "#8b8f94"];
	shop.put(
		group,
		mold([
			...[-1, 1].flatMap((s) => [
				[brick(0.24, 5.3, 1.5, 0.02), shell, [s * 3.74, 2.65, -0.1], [0, 0, 0], 1, 0, "enamel"],
				[brick(0.05, 5.1, 0.05, 0.006), rail, [s * 3.6, 2.6, 0.64], [0, 0, 0], 1, 0, "metal"],
				...around(24, (i) => [post(0.011, 0.011, 0.012, 6), "#3a3644", [s * 3.6, 0.18 + i * 0.212, 0.668], [Math.PI / 2, 0, 0], 1, 0, "metal"]),
				...around(16, (i) => [brick(0.012, 0.03, 0.9, 0), "#17121d", [s * 3.862, 3.1 + i * 0.09, -0.1], [0, 0, 0], 1, 0, "plastic"]),
				[brick(0.36, 0.14, 1.6, 0.02), "#4a4652", [s * 3.74, 0.05, -0.1], [0, 0, 0], 1, 0, "rubber"],
				// The posts of the way through, with a strip of light.
				[brick(0.16, 2.6, 1.5, 0.02), shell, [s * 1.51, 1.3, -0.1], [0, 0, 0], 1, 0, "enamel"],
				[brick(0.03, 2.44, 0.03, 0), palette.second, [s * 1.415, 1.24, 0.66], [0, 0, 0], 1, 1.6],
				...around(5, (i) => [pill(0.022, 4.9, 7), [palette.line, "#d8a94e", "#4c6fae", "#d9d3c8", "#3f3a48"][i], [s * (4.0 + (i % 2) * 0.045), 2.65, -0.62 + i * 0.06], [0, 0, 0], 1, 0, "rubber"]),
				...around(6, (i) => [brick(0.16, 0.035, 0.36, 0.006), "#1b1720", [s * 4.01, 0.6 + i * 0.85, -0.5], [0, 0, 0], 1, 0, "plastic"]),
			]),
			[brick(7.72, 0.26, 1.5, 0.03), shell, [0, 5.24, -0.1], [0, 0, 0], 1, 0, "enamel"],
			[brick(2.86, 0.14, 1.5, 0.02), shell, [0, 2.62, -0.1], [0, 0, 0], 1, 0, "enamel"],
			[brick(2.8, 0.03, 0.03, 0), palette.second, [0, 2.53, 0.66], [0, 0, 0], 1, 1.6],
			[brick(7.3, 0.03, 0.03, 0), palette.line, [0, 5.09, 0.66], [0, 0, 0], 1, 1.8],
			...around(3, (i) => [post(0.32, 0.34, 0.1, 26), "#2a2431", [(i - 1) * 2.7 + (i === 1 ? 1.35 : 0), 5.4, -0.2], [0, 0, 0], 1, 0, "metal"]),
			...framed(3.1, 0.62, { frame: "#7b7f83", face: palette.card, edge: 0.05, deep: 0.1, finish: "metal" }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + 5.78, z + 0.34], ...rest]),
			...signLamps(2.6, 6.2, 3, "#3a3d41").map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y, z + 0.36], ...rest]),
			...[-1, 1].map((s) => [post(0.04, 0.04, 0.3, 10), rail, [s * 1.1, 5.42, 0.26], [0, 0, 0], 1, 0, "metal"]),
			// A ladder for the top rows.
			...[-1, 1].map((s) => [post(0.028, 0.028, 5.3, 10), "#c9a45c", [3.02 + s * 0.24, 2.55, 0.92], [-0.09, 0, 0], 1, 0, "metal"]),
			...around(15, (i) => [post(0.02, 0.02, 0.48, 8), "#c9a45c", [3.02, 0.3 + i * 0.33, 1.125 - i * 0.0298], [0, 0, Math.PI / 2], 1, 0, "metal"]),
		])
	);
	const name = kit.sign("Redis, in Go", 2.7);
	name.position.set(0, 5.75, 0.4);
	group.add(name);

	const worker = actor(kit, group, { x: -2.35, z: 2.7, turn: 0.3, size: 1.12, who: "worker" });
	const hands = new Vector3(-2.2, 1.2, 3);
	// Where the request waits. Commands leave from here.
	const start = new Vector3(0, 0.42, 4.4);
	const light = new SphereGeometry(0.1, 16, 12);
	const motes = Array.from({ length: 6 }, () => {
		const mote = new Mesh(light, kit.glow);
		mote.visible = false;
		group.add(mote);
		return mote;
	});
	const label = new Group();
	const aboveCell = new Vector3(0, 0.46, 0.5);
	group.add(label);
	const trips = [];
	let memory = [];
	let tagged = null;

	function cellFor(key) {
		const known = cells.find((c) => c.key === key);
		if (known) return known;
		let hash = 7;
		for (const ch of key) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
		for (let i = 0; i < cells.length; i++) {
			const cell = cells[(hash + i) % cells.length];
			if (cell.key === null) {
				cell.key = key;
				return cell;
			}
		}
		return null;
	}

	// Shows the newest memory, except for keys whose request is still on its way.
	function showMemory() {
		for (const cell of cells) {
			if (cell.key === null || trips.some((t) => t.key === cell.key)) continue;
			cell.entry = memory.find((e) => e.key === cell.key) ?? null;
			if (!cell.entry) {
				cell.key = null;
				if (tagged === cell) tagged = null;
			}
		}
	}

	function travel(from, to, key, land) {
		// Every light is in use: land the oldest trip early instead of dropping this one.
		if (trips.length === motes.length) finish(trips[0]);
		trips.push({ from: from.clone(), to: to.clone(), key, land, t: 0, mote: motes.find((m) => !trips.some((t) => t.mote === m)) });
	}
	function finish(trip) {
		trips.splice(trips.indexOf(trip), 1);
		trip.mote.visible = false;
		trip.land?.();
	}

	function drawMemory(dt, ease) {
		const time = Date.now();
		cells.forEach((cell, n) => {
			cell.kick *= Math.exp(-dt * 2.2);
			const { entry } = cell;
			const left = entry?.expiresAt ? MathUtils.clamp((entry.expiresAt - time) / entry.ttl, 0, 1) : 1;
			color.copy(left > 0 ? accent : kit.expired).multiplyScalar(0.5 + cell.kick * 2.6);
			for (let layer = 0; layer < LAYERS; layer++) {
				const wanted = entry && layer < Math.min(LAYERS, entry.count) ? 1 : 0;
				cell.layers[layer] += (wanted - cell.layers[layer]) * ease(9);
				const size = Math.max(0.001, cell.layers[layer]);
				if (entry) cell.type = entry.type;
				let [dx, dy, w, h] = [0, 0, 0.56, 0.4];
				if (cell.type === "list") [dx, w] = [(layer - 2) * 0.15, 0.1];
				if (cell.type === "stream") [dy, w, h] = [(layer - 2) * 0.11, 0.62, 0.06];
				if (cell.type === "string" && left < 1) {
					h = 0.05 + 0.35 * left;
					dy = (h - 0.4) / 2;
				}
				const id = n * LAYERS + layer;
				kit.place(data, id, cell.pos.x + dx, cell.pos.y + dy, cell.pos.z, w * size, h * size, 0.42 * size);
				data.setColorAt(id, color);
			}
		});
		data.instanceMatrix.needsUpdate = true;
		data.instanceColor.needsUpdate = true;
	}

	return {
		targets: [worker.reach],
		click() {
			worker.mood = 1.8;
			kit.say("I'm blocked on a BLPOP. Send me a job and I'll be happy.", worker);
		},
		get busy() {
			return trips.length > 0;
		},
		/** The cell that was used last, for the label that follows it. */
		get tagged() {
			return tagged && label;
		},
		update(dt, ease, clock) {
			for (const trip of [...trips]) {
				trip.t = Math.min(1, trip.t + dt / 0.75);
				const t = trip.t * trip.t * (3 - 2 * trip.t);
				trip.mote.visible = true;
				trip.mote.position.lerpVectors(trip.from, trip.to, t);
				trip.mote.position.z += Math.sin(t * Math.PI) * 0.8;
				trip.mote.position.y += Math.sin(t * Math.PI) * 0.7;
				if (trip.t === 1) finish(trip);
			}
			if (tagged) label.position.copy(tagged.pos).add(aboveCell);
			worker.update(dt, ease, clock);
			drawMemory(dt, ease);
		},
		/** Shows memory without any animation. */
		load(snapshot) {
			memory = snapshot;
			snapshot.forEach((e) => cellFor(e.key));
			showMemory();
		},
		/** Plays the result of one command. */
		send({ key, action, handoff }, snapshot) {
			memory = snapshot;
			if (action === "wait") worker.waits = true;
			if (action === "handoff") {
				travel(start, hands, null, () => {
					worker.waits = false;
					worker.joy = 1.8;
				});
			}
			const cell = key && ["write", "read", "purge"].includes(action) ? cellFor(key) : null;
			if (cell) {
				const arrive = () => {
					cell.kick = 1;
					tagged = cell;
					showMemory();
				};
				if (action === "write") travel(start, cell.pos, key, arrive);
				else {
					arrive();
					if (action === "read") travel(cell.pos, start, null);
				}
			}
			showMemory();
		},
		/** The worker's BLPOP timed out. */
		rest() {
			worker.waits = false;
		},
	};
}

redis.view = { width: 3.85, height: 2.7, middle: 2.75, dock: 4.4, power: 90, lamp: [2, 13, 9] };
