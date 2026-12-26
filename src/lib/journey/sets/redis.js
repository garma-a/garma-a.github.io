import { Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import { brick, mold } from "../worlds/mold.js";

const COLS = 7;
const ROWS = 6;
const LAYERS = 5;
// The way through: three cells wide, three cells high.
const inDoor = (col, row) => row < 3 && col > 1 && col < 5;

/** Redis: a wall of memory with a door in it. Every command sends a light from the request to its cell, or back. */
export function redis(kit, group) {
	const { box, cube, glass, metal, accent, color } = kit;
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
	cells.forEach(({ pos }, i) => {
		kit.place(fronts, i, pos.x, pos.y, pos.z, 0.94, 0.76, 0.9);
		kit.place(backs, i, pos.x, pos.y, pos.z - 0.56, 0.96, 0.78, 0.2);
	});
	for (const x of [-3.72, 3.72]) box(group, metal, 0.2, 5.3, 1.5, x, 2.62, -0.1);
	box(group, metal, 7.64, 0.2, 1.5, 0, 5.2, -0.1);
	for (const x of [-1.5, 1.5]) box(group, metal, 0.12, 2.56, 1.5, x, 1.28, -0.1);
	box(group, metal, 3.12, 0.12, 1.5, 0, 2.6, -0.1);
	kit.shop.put(
		group,
		mold([
			...[-1.42, 1.42].map((x) => [brick(0.035, 2.5, 0.035, 0), "#ff4fb4", [x, 1.27, 0.66], [0, 0, 0], 1, 2]),
			[brick(2.87, 0.035, 0.035, 0), "#ff4fb4", [0, 2.51, 0.66], [0, 0, 0], 1, 2],
			[brick(7.5, 0.035, 0.035, 0), "#a24bff", [0, 5.08, 0.66], [0, 0, 0], 1, 2.4],
		])
	);
	box(group, kit.darkMetal, 3.1, 0.72, 0.14, 0, 5.72, 0.4);
	const name = kit.sign("Redis, in Go", 2.7);
	name.position.set(0, 5.72, 0.49);
	group.add(name);

	const worker = kit.creature(group, "Worker", -2.35, 2.9, 1.3);
	// Where the request waits. Commands leave from here.
	const door = new Vector3(0, 0.42, 4.4);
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
		targets: [worker.shell],
		click() {
			kit.hop(worker, 3);
			worker.mood = 1.4;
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
			if (worker.waiting && worker.up === 0 && (clock + 1) % 1.6 < dt) kit.hop(worker, 1.5);
			worker.cheer = Math.max(0, (worker.cheer ?? 0) - dt);
			worker.awake = worker.waiting || worker.cheer > 0 || worker.mood > 0;
			if (worker.cheer > 0) kit.hop(worker, 3.4);
			worker.bar.material.color.copy(kit.asleep).lerp(kit.hot, worker.cheer > 0 ? 1 : worker.waiting ? 0.3 : 0);
			kit.move(worker, dt, ease, clock);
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
			if (action === "wait") worker.waiting = true;
			if (action === "handoff") {
				travel(door, worker.body.position.clone().setY(0.9), null, () => {
					worker.waiting = false;
					worker.cheer = 1.8;
				});
			}
			const cell = key && ["write", "read", "purge"].includes(action) ? cellFor(key) : null;
			if (cell) {
				const arrive = () => {
					cell.kick = 1;
					tagged = cell;
					showMemory();
				};
				if (action === "write") travel(door, cell.pos, key, arrive);
				else {
					arrive();
					if (action === "read") travel(cell.pos, door, null);
				}
			}
			showMemory();
		},
		/** The worker's BLPOP timed out. */
		rest() {
			worker.waiting = false;
		},
	};
}

redis.view = { width: 3.85, height: 2.7, middle: 2.75, dock: 4.4, power: 130, lamp: [2, 13, 9] };
