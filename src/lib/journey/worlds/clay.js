import { Bone, BufferAttribute, BufferGeometry, Color, Skeleton, SkinnedMesh, Sphere, Vector3 } from "three";
import { finishOf } from "./paint.js";

/* Models that were sculpted before, see tools/sculpt. One file holds a whole box of parts, and what
   wears which colour is only decided here. */

const boxes = new Map();

async function unzip(file) {
	if (typeof DecompressionStream === "function") return new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
	const { gunzipSync } = await import("three/addons/libs/fflate.module.js");
	return gunzipSync(new Uint8Array(await file.arrayBuffer())).slice().buffer;
}

/** Goes up when a file in static/models changes, so that nobody gets an old one from their browser. */
const EDITION = 1;
/** Everything that was sculpted. The website fetches these files while it builds the first piece of the road. */
export const fetchModels = () => Promise.all(["people", "animals", "things", "vehicles"].map((name) => fetchBox(name, `/models/${name}.bin?${EDITION}`)));

/** Fetches a box of models. Asking twice is free. It never fails: without the file the models are simply missing. */
export function fetchBox(name, url) {
	if (!boxes.has(name)) {
		const box = { ready: null, models: {}, bones: [], bytes: null };
		boxes.set(name, box);
		box.ready = (async () => {
			for (const pause of [0, 700, 2500]) {
				if (pause) await new Promise((done) => setTimeout(done, pause));
				try {
					const answer = await fetch(url, { signal: AbortSignal.timeout?.(25000) });
					if (!answer.ok) continue;
					const bytes = await unzip(await answer.blob());
					const length = new DataView(bytes).getUint32(0, true);
					Object.assign(box, JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length))));
					box.bytes = bytes;
					box.start = 4 + length;
					return;
				} catch {}
			}
			boxes.delete(name);
		})();
	}
	return boxes.get(name).ready;
}

/** Every number was written as the step from the one before, and runs over like a clock. */
function numbers(box, at, Type, count, size, scale, Into = Float32Array) {
	const from = new Type(box.bytes, box.start + at, count * size);
	const to = new Into(count * size);
	const cut = 32 - Type.BYTES_PER_ELEMENT * 8;
	for (let c = 0; c < size; c++) {
		let sum = 0;
		for (let i = 0; i < count; i++) {
			sum = ((sum + from[c * count + i]) << cut) >> cut;
			to[i * size + c] = sum * scale;
		}
	}
	return to;
}
function open(box, part) {
	if (part.open) return part.open;
	const { at, count, corners, wide } = part;
	const boned = box.bones?.length > 0;
	const steps = new (wide ? Uint32Array : Uint16Array)(box.bytes, box.start + at[boned ? 6 : 4], corners);
	const index = new Uint32Array(corners);
	let high = 0;
	for (let i = 0; i < corners; i++) {
		index[i] = high - steps[i];
		if (!steps[i]) high++;
	}
	return (part.open = {
		positions: numbers(box, at[0], Int16Array, count, 3, 1 / 8192),
		normals: numbers(box, at[1], Int8Array, count, 3, 1 / 127),
		tones: numbers(box, at[2], Int8Array, count, 3, 1).map((tone) => (tone & 255) / 128),
		light: numbers(box, at[3], Int8Array, count, 1, 1),
		joints: boned && numbers(box, at[4], Int8Array, count, 2, 1),
		weights: boned && numbers(box, at[5], Int8Array, count, 1, 1),
		index,
	});
}

const tint = new Color();

/**
 * Puts several models of a box together in one geometry.
 * @param {string} name The box.
 * @param {string[]} models
 * @param {Record<string, string | null>} colours By the slots of the models. A slot that is null is left out.
 * @param {string[]} [painted] The slots that take the colour of every single copy, when there are many.
 */
export function assemble(name, models, colours, painted) {
	const box = boxes.get(name);
	const parts = models.flatMap((model) => box?.models[model] ?? []).filter(({ slot }) => colours[slot] !== null).flatMap((part) => (part.twin ? [[part, 1], [part, -1]] : [[part, 1]]));
	const boned = box?.bones?.length > 0;
	const [points, corners] = parts.reduce(([a, b], [part]) => [a + part.count, b + part.corners], [0, 0]);
	const [positions, normals, colors] = [0, 0, 0].map(() => new Float32Array(points * 3));
	const stuff = new Uint8Array(points * 4);
	const joints = new Uint8Array(boned ? points * 4 : 0);
	const weights = new Uint8Array(boned ? points * 4 : 0);
	const index = new (points > 65535 ? Uint32Array : Uint16Array)(corners);
	// The left arm is the right one in a mirror, so it also hangs on the other bones.
	const other = box?.bones?.map(([bone]) => box.bones.findIndex(([one]) => one === bone.replace(/([LR])$/, (side) => (side === "R" ? "L" : "R"))));
	let [point, corner] = [0, 0];
	for (const [part, side] of parts) {
		const from = open(box, part);
		const kind = finishOf(part.finish);
		tint.set(colours[part.slot] ?? "#888888").multiplyScalar(part.glow ? part.glow * 2 : 1);
		const base = [tint.r, tint.g, tint.b];
		for (let i = 0; i < part.count; i++) {
			const k = (point + i) * 3;
			for (let c = 0; c < 3; c++) {
				const flip = c ? 1 : side;
				positions[k + c] = from.positions[i * 3 + c] * flip;
				normals[k + c] = from.normals[i * 3 + c] * flip;
				colors[k + c] = base[c] * from.tones[i * 3 + c];
			}
			const own = (point + i) * 4;
			stuff[own] = kind;
			stuff[own + 1] = (255 - (from.light[i] & 255)) * 0.7;
			stuff[own + 3] = painted && !painted.includes(part.slot) ? 1 : 0;
			if (!boned) continue;
			for (let c = 0; c < 2; c++) joints[own + c] = side > 0 ? from.joints[i * 2 + c] : other[from.joints[i * 2 + c]];
			weights[own + 1] = from.weights[i] & 255;
			weights[own] = 255 - weights[own + 1];
		}
		for (let i = 0; i < part.corners; i += 3) {
			index[corner + i] = point + from.index[i];
			index[corner + i + 1] = point + from.index[i + (side > 0 ? 1 : 2)];
			index[corner + i + 2] = point + from.index[i + (side > 0 ? 2 : 1)];
		}
		point += part.count;
		corner += part.corners;
	}
	const whole = new BufferGeometry();
	whole.setAttribute("position", new BufferAttribute(positions, 3));
	whole.setAttribute("normal", new BufferAttribute(normals, 3));
	whole.setAttribute("color", new BufferAttribute(colors, 3));
	whole.setAttribute("stuff", new BufferAttribute(stuff, 4));
	if (boned) {
		whole.setAttribute("skinIndex", new BufferAttribute(joints, 4));
		whole.setAttribute("skinWeight", new BufferAttribute(weights, 4, true));
	}
	whole.setIndex(new BufferAttribute(index, 1));
	return whole;
}

/** Forgets what was unpacked, once everybody is dressed. The files themselves stay, in case the graphics have to start again. */
export function putAway() {
	casts.clear();
	for (const { models } of boxes.values()) for (const part of Object.values(models).flat()) delete part.open;
}

const casts = new Map();
/** A sculpted thing, ready for the workshop. The same thing in the same colours is only made once. */
export function cast(model, colours, name = "things") {
	const key = `${name} ${model} ${JSON.stringify(colours)}`;
	const old = casts.get(key);
	if (old) return old;
	const matte = assemble(name, [model], colours);
	matte.computeBoundingBox();
	const { min, max } = matte.boundingBox;
	if (min.y < 0.06) matte.userData.feet = [[(min.x + max.x) / 2, (min.z + max.z) / 2, (max.x - min.x) * 0.92, (max.z - min.z) * 0.92]];
	const made = { matte };
	if (boxes.get(name)?.bytes) casts.set(key, made);
	return made;
}

/** The bones of a box, hanging on each other, in the pose the models were made in. */
export function skeleton(name) {
	const bones = {};
	const places = {};
	for (const [bone, parent, x, y, z] of boxes.get(name)?.bones ?? []) {
		const one = (bones[bone] = new Bone());
		places[bone] = [x, y, z];
		const [px, py, pz] = places[parent] ?? [0, 0, 0];
		one.position.set(x - px, y - py, z - pz);
		bones[parent]?.add(one);
	}
	return bones;
}

/** A body that moves with its bones. */
export function flesh(geometry, material, bones, root) {
	const mesh = new SkinnedMesh(geometry, material);
	mesh.add(bones[root]);
	mesh.updateMatrixWorld(true);
	mesh.bind(new Skeleton(Object.values(bones)));
	// Arms and legs move, so the room it may need is larger than the model.
	mesh.boundingSphere = new Sphere(new Vector3(0, 1, 0), 1.7);
	mesh.castShadow = mesh.receiveShadow = true;
	return mesh;
}
