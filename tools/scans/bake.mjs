/* Turns glTF models into static/scans/: one file for the shape, one picture for the colours, and one for
   the relief (red, green) and how rough it is (blue). Everything of a model shares one draw call, and a
   lighter copy goes to static/scans/small/. See README.md.
   npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer sharp      (in a folder next to this one)
   node bake.mjs <folder with .glb or .gltf> <static/scans> [name ...] */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { gzipSync } from "node:zlib";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { flatten } from "./flatten.mjs";
import { THINGS } from "./things.mjs";

const [, , from, out, ...only] = process.argv;
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
mkdirSync(`${out}/small`, { recursive: true });

const times = (m, [x, y, z], w) => [0, 1, 2].map((i) => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i] * w);
function placed(world, { x = 0, y = 0, z = 0, turn = 0, size = 1 }) {
	const [c, s] = [Math.cos(turn) * size, Math.sin(turn) * size];
	const put = [c, 0, -s, 0, 0, size, 0, 0, s, 0, c, 0, x, y, z, 1];
	return Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((sum, k) => sum + put[k * 4 + (i % 4)] * world[(i >> 2) * 4 + k], 0));
}

/** What a corner is made of, see scans.js: 1 takes the colour of the house, 2 is a window, 3 a lamp, 4 a leaf. */
const kindOf = (material, kinds = {}) => Object.entries(kinds).find(([name]) => material.endsWith(name))?.[1] ?? 0;

/** All pieces of a thing in one list of corners, and its pictures side by side on one sheet. */
export async function gather({ parts, kinds, sheets: wanted, strict }, small) {
	const [positions, normals, places, made, solid, loose, pieces] = [[], [], [], [], [], [], []];
	const sheets = [];
	const slotOf = (model, material) => {
		// Every thing that shares a sheet needs the same pictures at the same place, so those are named.
		const name = wanted?.find((one) => (strict ? material.getName() === one : material.getName().endsWith(one))) ?? (wanted ? wanted[0] : material.getName());
		let at = sheets.findIndex((sheet) => sheet?.key === model + name);
		if (at < 0) sheets[(at = wanted ? wanted.indexOf(name) : sheets.length)] = { key: model + name, material };
		return at;
	};
	for (const part of parts) {
		if (part.panel) {
			pieces.push({ ...part, sheet: wanted.indexOf(part.sheet), kind: kindOf(part.sheet, kinds) });
			continue;
		}
		const root = await model(part.model);
		for (const node of root.listNodes()) {
			const name = node.getName();
			if (!node.getMesh() || (part.only && !part.only.test(name)) || (part.piece && name !== part.piece)) continue;
			const own = node.getWorldMatrix();
			// The pieces of a kit lie side by side in the file.
			if (part.piece) own.splice(12, 3, 0, 0, 0);
			const world = placed(own, part);
			// On a shared sheet there is no room for the odd small part that has a picture of its own.
			const known = (material) => !strict || wanted.includes(material) || kindOf(material, kinds);
			for (const piece of node.getMesh().listPrimitives()) if (known(piece.getMaterial().getName())) pieces.push({ piece, world, sheet: slotOf(part.model, piece.getMaterial()), kind: kindOf(piece.getMaterial().getName(), kinds), keep: part.keep, whole: part.whole?.test(name) });
		}
	}
	const grid = Math.ceil(Math.sqrt((wanted ?? sheets).length));
	const margin = 1 / 256;
	for (const { piece, world, sheet, kind, keep, panel, whole } of pieces) {
		if (panel) {
			// A plain wall: one corner, and the way to the right and up.
			const [at, right, up] = panel;
			const way = [1, 2, 0].map((a, i) => right[a] * up[[2, 0, 1][i]] - right[[2, 0, 1][i]] * up[a]);
			const long = Math.hypot(...way);
			const base = positions.length / 3;
			for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
				positions.push(...at.map((n, i) => n + right[i] * u + up[i] * v));
				normals.push(...way.map((n) => n / long));
				places.push((margin + u * (1 - 2 * margin) + (sheet % grid)) / grid, (margin + (1 - v) * (1 - 2 * margin) + Math.floor(sheet / grid)) / grid);
				made.push(kind);
			}
			loose.push(...[0, 1, 2, 0, 2, 3].map((i) => base + i));
			continue;
		}
		const [position, normal, place] = ["POSITION", "NORMAL", "TEXCOORD_0"].map((name) => piece.getAttribute(name));
		const base = positions.length / 3;
		const inside = [0, 1].map((c) => {
			let [low, high] = [Infinity, -Infinity];
			for (let i = 0; i < place.getCount(); i++) {
				const n = place.getElement(i, [])[c];
				low = Math.min(low, n);
				high = Math.max(high, n);
			}
			// A picture that repeats is stretched to fit once, because its neighbours on the sheet are other pictures.
			if (Math.floor(low + 1e-3) === Math.ceil(high - 1e-3) - 1) low = Math.floor(low + 1e-3);
			else return (n) => (n - low) / Math.max(1, high - low);
			return (n) => Math.min(1, Math.max(0, n - low));
		});
		for (let i = 0; i < position.getCount(); i++) {
			positions.push(...times(world, position.getElement(i, []), 1));
			const way = times(world, normal.getElement(i, []), 0);
			const long = Math.hypot(...way) || 1;
			normals.push(...way.map((n) => n / long));
			const uv = place.getElement(i, []).map((n, c) => (grid === 1 ? inside[c](n) : margin + inside[c](n) * (1 - 2 * margin)));
			places.push((uv[0] + (sheet % grid)) / grid, (uv[1] + Math.floor(sheet / grid)) / grid);
			made.push(kind);
		}
		const corners = Array.from(piece.getIndices().getArray());
		if (kind === 4) for (const i of leaves(positions, base, corners, keep?.[+small] ?? 1)) loose.push(i);
		else for (const i of corners) (whole ? loose : solid).push(base + i);
	}
	return { positions: new Float32Array(positions), normals, places, made, solid: new Uint32Array(solid), loose, sheets, grid };
}

const models = new Map();
function model(name) {
	if (!models.has(name)) models.set(name, io.read([`${from}/${name}.glb`, `${from}/${name}/${name}_1k.gltf`].find(existsSync)).then((file) => file.getRoot()));
	return models.get(name);
}

/** A tree has far more leaves than anybody can count. Keeps a part of them, and makes those larger. */
function leaves(positions, base, corners, keep) {
	if (keep === 1) return corners.map((i) => base + i);
	const parent = new Map();
	const root = (i) => {
		while (parent.has(i)) i = parent.get(i);
		return i;
	};
	for (let i = 0; i < corners.length; i += 3) for (const k of [1, 2]) {
		const [a, b] = [root(corners[i]), root(corners[i + k])];
		if (a !== b) parent.set(a, b);
	}
	const islands = new Map();
	for (let i = 0; i < corners.length; i++) {
		const key = root(corners[i]);
		if (!islands.has(key)) islands.set(key, []);
		islands.get(key).push(base + corners[i]);
	}
	const kept = [];
	let n = 0;
	for (const list of islands.values()) {
		if ((n = (n + 0.61803) % 1) > keep) continue;
		const own = [...new Set(list)];
		const middle = [0, 1, 2].map((c) => own.reduce((sum, i) => sum + positions[i * 3 + c], 0) / own.length);
		const grow = keep ** -0.42;
		for (const i of own) for (const c of [0, 1, 2]) positions[i * 3 + c] = middle[c] + (positions[i * 3 + c] - middle[c]) * grow;
		kept.push(...list);
	}
	return kept;
}

/** Writes a shape as one file: column by column, and every number as the step from the one before, because that packs best. */
export function pack(name, { index, positions, normals, places, made }, fine = 8192) {
	const [remap, count] = MeshoptEncoder.reorderMesh(index, true, true);
	if (count > 65535) throw new Error(`${name} has too many corners`);
	const source = new Uint32Array(count);
	remap.forEach((to, i) => to !== 0xffffffff && (source[to] = i));
	const head = Buffer.alloc(12);
	[count, index.length, fine].forEach((n, i) => head.writeUInt32LE(n, i * 4));
	const file = [head];
	const column = (Type, wide, read) => {
		for (let c = 0; c < wide; c++) {
			const list = new Type(count);
			for (let i = 0, last = 0; i < count; i++) {
				const value = Math.round(read(source[i], c));
				list[i] = value - last;
				last = value;
			}
			file.push(Buffer.from(list.buffer));
		}
		const over = (Type.BYTES_PER_ELEMENT * count * wide) % 4;
		if (over) file.push(Buffer.alloc(4 - over));
	};
	column(Int16Array, 3, (i, c) => positions[i * 3 + c] * fine);
	column(Int16Array, 2, (i, c) => places[i * 2 + c] * 32767);
	column(Int8Array, 3, (i, c) => normals[i * 3 + c] * 127);
	column(Int8Array, 1, (i) => made[i]);
	const steps = new Uint16Array(index.length);
	let high = 0;
	index.forEach((i, k) => {
		steps[k] = high - i;
		if (i === high) high++;
	});
	file.push(Buffer.from(steps.buffer));
	return gzipSync(Buffer.concat(file), { level: 9 });
}

/** All pictures of one sort next to each other. */
export async function sheetOf({ sheets, grid, size, pale }, texture, empty) {
	const cell = Math.round(size / grid);
	const whole = Buffer.alloc(size * size * 4);
	for (let i = 0; i < whole.length; i++) whole[i] = empty[i % 4];
	for (const [k, sheet] of sheets.entries()) {
		const material = sheet?.material;
		if (!material) continue;
		const image = texture(material)?.getImage();
		if (!image) continue;
		const raw = await sharp(Buffer.from(image)).resize(cell, cell, { fit: "fill" }).ensureAlpha().raw().toBuffer();
		// The house brings the colour, so its walls are only light and dark.
		if (empty[2] === 129 && pale?.some((name) => material.getName().endsWith(name))) {
			const light = (i) => raw[i] * 0.3 + raw[i + 1] * 0.59 + raw[i + 2] * 0.11;
			let sum = 0;
			for (let i = 0; i < raw.length; i += 4) sum += light(i);
			const gain = 178 / (sum / (raw.length / 4));
			for (let i = 0; i < raw.length; i += 4) raw.fill(Math.min(255, light(i) * gain), i, i + 3);
		}
		const [left, top] = [(k % grid) * cell, Math.floor(k / grid) * cell];
		for (let y = 0; y < cell; y++) raw.copy(whole, ((top + y) * size + left) * 4, y * cell * 4, (y + 1) * cell * 4);
	}
	return whole;
}

const lines = [];
async function bake(name, thing) {
	const report = [];
	for (const small of thing.flat ? [false] : [false, true]) {
		const { positions, normals, places, made, solid, loose, sheets, grid } = await gather(thing, small);
		if (!small) report.push(name, `${sheets.length} pictures`);
		const [corners, size] = [(small ? thing.corners[1] : thing.corners[0]) * 3, (thing.size ?? 512) / (small ? 2 : 1)];
		let index = solid;
		if (index.length > corners && thing.weld) {
			// Bark has no lines to keep, so only the form counts.
			const first = new Map();
			index = index.map((i) => {
				const key = [0, 1, 2].map((c) => Math.round(positions[i * 3 + c] * 2000)).join();
				if (!first.has(key)) first.set(key, i);
				return first.get(key);
			});
			[index] = MeshoptSimplifier.simplify(index, positions, 3, corners, 0.1, ["Prune", "Permissive"]);
		} else if (index.length > corners) {
			const extras = new Float32Array((normals.length / 3) * 5);
			for (let i = 0; i < normals.length / 3; i++) extras.set([normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2], places[i * 2], places[i * 2 + 1]], i * 5);
			[index] = MeshoptSimplifier.simplifyWithAttributes(index, positions, 3, extras, 5, [0.4, 0.4, 0.4, 0.8, 0.8], null, corners, 0.2, thing.prune ? ["Prune"] : []);
			// Too many loose ends to do it well, so it goes roughly.
			if (index.length > corners * (small ? 1.6 : 3)) [index] = MeshoptSimplifier.simplifySloppy(index, positions, 3, null, corners, 0.05);
		}
		index = new Uint32Array([...index, ...loose]);
		const shape = pack(name, { index, positions, normals, places, made }, thing.fine);
		// The sheet also holds the pictures of everything else that uses it.
		if (thing.strict && !thing.sheet) for (const other of Object.values(THINGS)) {
			if (other.sheet !== name) continue;
			(await gather(other, small)).sheets.forEach((one, i) => (sheets[i] ??= one));
		}
		const picture = (texture, empty) => sheetOf({ sheets, grid, size, pale: thing.pale }, texture, empty);
		const colours = await picture((m) => m.getBaseColorTexture(), [128, 128, 129, 255]);
		const [bumps, shine] = [await picture((m) => m.getNormalTexture(), [128, 128, 255, 255]), await picture((m) => m.getMetallicRoughnessTexture(), [0, 200, 0, 255])];
		const relief = Buffer.alloc(size * size * 3);
		for (let i = 0; i < size * size; i++) relief.set([bumps[i * 4], bumps[i * 4 + 1], shine[i * 4 + 1]], i * 3);
		const files = { ".bin": shape };
		// Several things can share one sheet, and then the first one brings it.
		if (!thing.sheet) Object.assign(files, {
			"-c.webp": await sharp(colours, { raw: { width: size, height: size, channels: 4 } }).webp({ quality: (thing.quality?.[0] ?? 82) - (small ? 4 : 0), alphaQuality: 70, effort: 6 }).toBuffer(),
			"-n.webp": await sharp(relief, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: thing.quality?.[1] ?? 80, effort: 6 }).toBuffer(),
		});
		for (const [end, data] of Object.entries(files)) writeFileSync(`${out}/${small ? "small/" : ""}${name}${end}`, data);
		report.push(`${index.length / 3} triangles, ${Object.values(files).map((data) => Math.round(data.length / 1024)).join(" + ")} KB`);
	}
	lines.push(report.join("  "));
}
const chosen = Object.entries(THINGS).filter(([name]) => !only.length || only.includes(name));
await Promise.all(chosen.map(([name, thing]) => bake(name, thing)));
// Phones get houses with flat fronts, and those share one picture.
if (chosen.some(([, thing]) => thing.flat)) lines.push(await flatten(Object.entries(THINGS).filter(([, thing]) => thing.flat), `${out}/small`));
console.log(lines.sort().join("\n"));
