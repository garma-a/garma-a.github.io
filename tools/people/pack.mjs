// Makes the files the website loads from what cook.py made: fewer triangles, whole numbers, small pictures.
// node tools/people/pack.mjs <folder of cook.py> name [name…]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [folder, ...names] = process.argv.slice(2);
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const WIDE = 11 + 18;
/** How many triangles a piece may keep, on computers and on phones. Faces and hands are looked at the most. */
const ROOM = {
	head: [3000, 760], hands: [1700, 330], hair: [2200, 620], eyes: [420, 110], eyebrows: [150, 48], eyelashes: [170, 0], legs: [1300, 330], top: [2300, 620], shirt: [560, 150],
	shoes: [1000, 260], hood: [800, 220], coat: [1100, 320], gown: [2600, 760], stole: [500, 170], scarf: [1500, 420], cap: [160, 90], body: [620, 170], glasses: [620, 200], headset: [900, 260], stethoscope: [420, 130],
};
const OTHERS = [260, 80];
const out = "static/people";
mkdirSync(`${out}/small`, { recursive: true });
const cards = {};
for (const name of names) {
	const info = JSON.parse(readFileSync(`${folder}/${name}.json`, "utf8"));
	const read = (end, Type) => { const b = readFileSync(`${folder}/${name}.${end}`); return new Type(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
	const [points, corners] = [read("v", Float32Array), read("i", Uint32Array)];
	const parts = [...new Set(info.parts)];
	cards[name] = info.bones;
	for (const small of [0, 1]) {
		const kept = [];
		for (const part of parts) {
			const which = new Set(info.parts.flatMap((one, i) => (one === part ? [i] : [])));
			const own = [];
			for (let i = 0; i < corners.length; i += 3) if (which.has(points[corners[i] * WIDE + 10])) own.push(corners[i], corners[i + 1], corners[i + 2]);
			const room = (ROOM[part] ?? OTHERS)[small] * 3;
			if (!room || !own.length) continue;
			const old = [...new Set(own)];
			const place = new Map(old.map((at, i) => [at, i]));
			const positions = new Float32Array(old.flatMap((at) => [...points.subarray(at * WIDE, at * WIDE + 3)]));
			const extra = new Float32Array(old.flatMap((at) => [...points.subarray(at * WIDE + 3, at * WIDE + 8), points[at * WIDE + 9]]));
			let index = new Uint32Array(own.map((at) => place.get(at)));
			if (index.length > room) {
				const flat = part === "hair" || part === "eyelashes" || part === "eyebrows";
				[index] = MeshoptSimplifier.simplifyWithAttributes(index, positions, 3, extra, 6, [0.35, 0.35, 0.35, flat ? 1.2 : 0.6, flat ? 1.2 : 0.6, 0.15], null, room, flat ? 0.12 : 0.05, []);
				// Thick cloth has an inside nobody sees: what is still too much may lose its small holes and folds.
				if (index.length > room * 1.35 && !flat) [index] = MeshoptSimplifier.simplifySloppy(index, positions, 3, null, Math.round(room / 3) * 3, 0.02);
			}
			for (const at of index) kept.push(old[at]);
			info[`${part}${small}`] = index.length / 3;
		}
		// In the order they are used, so that the steps between neighbours stay small.
		const order = new Uint32Array(kept);
		const [remap, count] = MeshoptEncoder.reorderMesh(order, true, true);
		const from = new Uint32Array(count);
		remap.forEach((to, at) => to !== 0xffffffff && (from[to] = at));
		const columns = [];
		const column = (Type, size, value) => {
			for (let c = 0; c < size; c++) {
				const list = new Type(count);
				let last = 0;
				for (let i = 0; i < count; i++) {
					const now = Math.round(value(from[i] * WIDE, c));
					list[i] = now - last;
					last = now;
				}
				columns.push(Buffer.from(list.buffer));
			}
			const wide = Type.BYTES_PER_ELEMENT * count * size;
			if (wide % 4) columns.push(Buffer.alloc(4 - (wide % 4)));
		};
		const strongest = new Map();
		const pull = (at) => {
			if (!strongest.has(at)) {
				const list = [...points.subarray(at + 11, at + WIDE)].map((w, bone) => [w, bone]).sort((a, b) => b[0] - a[0]).slice(0, 3);
				const sum = list.reduce((all, [w]) => all + w, 0);
				strongest.set(at, list.map(([w, bone]) => [w / sum, w > 0.004 ? bone : list[0][1]]));
			}
			return strongest.get(at);
		};
		column(Int16Array, 3, (at, c) => points[at + c] * 8192);
		column(Int16Array, 2, (at, c) => points[at + 6 + c] * 32767);
		column(Int8Array, 3, (at, c) => points[at + 3 + c] * 127);
		column(Int8Array, 1, (at) => points[at + 8]);
		column(Int8Array, 1, (at) => points[at + 9] * 255);
		column(Int8Array, 3, (at, c) => pull(at)[c][1]);
		column(Int8Array, 2, (at, c) => pull(at)[c][0] * 255);
		const steps = new (count > 65535 ? Uint32Array : Uint16Array)(order.length);
		let high = 0;
		order.forEach((at, i) => { steps[i] = high - at; if (at === high) high++; });
		columns.push(Buffer.from(steps.buffer));
		const head = Buffer.alloc(8);
		head.writeUInt32LE(count, 0);
		head.writeUInt32LE(order.length, 4);
		const file = gzipSync(Buffer.concat([head, ...columns]), { level: 9 });
		const at = small ? `${out}/small/${name}` : `${out}/${name}`;
		writeFileSync(`${at}.bin`, file);
		const side = small ? 512 : 1024;
		const picture = await sharp(`${folder}/${name}-c.png`).resize(side, side, { kernel: "lanczos3" }).webp({ quality: small ? 76 : 84, alphaQuality: 70, effort: 6 }).toBuffer();
		const bumps = await sharp(`${folder}/${name}-n.png`).resize(side / 2, side / 2).webp({ quality: small ? 70 : 82, effort: 6, smartSubsample: true }).toBuffer();
		writeFileSync(`${at}-c.webp`, picture);
		writeFileSync(`${at}-n.webp`, bumps);
		console.log(name, small ? "small" : "large", count, "points", order.length / 3, "triangles", [file, picture, bumps].map((b) => Math.round(b.length / 1024)).join(" + "), "KB");
	}
}
// The bones are part of the code, because the scenes hang things on them before anybody is loaded.
const list = "src/lib/journey/sets/parts/bones.json";
let old = {};
try { old = JSON.parse(readFileSync(list, "utf8")); } catch {}
writeFileSync(list, `${JSON.stringify({ ...old, ...cards })}\n`);
