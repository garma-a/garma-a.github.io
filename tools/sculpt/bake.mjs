/* Turns the clay models into one small file for the website.
   node tools/sculpt/bake.mjs animals           makes everything in models/animals.js
   node tools/sculpt/bake.mjs people head-man   only makes one model again, and keeps the others

   The file starts with the length of a list, then the list as JSON, then the numbers. Every corner has
   its place (3 x 16 bit), its normal (3 x 8 bit), shade per colour (3 x 8 bit), light (8 bit) and up to
   two bones. All of it is written as the difference to the corner before, because that packs well. */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { openness, skin, thinned } from "./mesh.js";
import { join } from "./clay.js";

const [, , pack, ...wanted] = process.argv;
const { [pack]: models, BONES = [], JOINTS = null, TRIANGLES } = await import(`./models/${pack}.js`);
const cache = `/tmp/clay/${pack}`;
mkdirSync(cache, { recursive: true });

for (const [name, make] of Object.entries(models)) {
	const file = `${cache}/${name}.json`;
	if (wanted.length ? !wanted.some((one) => name.startsWith(one)) && existsSync(file) : existsSync(file) && statSync(file).mtimeMs > statSync(new URL(`./models/${pack}.js`, import.meta.url)).mtimeMs) continue;
	const started = Date.now();
	const parts = make();
	const solid = parts.filter(({ shape }) => shape).map(({ shape }) => shape);
	const all = solid.length ? join(...solid) : null;
	const { made, error } = thinned(parts.map(({ shape, mesh, cell, twin, fine }) => ({ mesh: mesh ?? skin(shape, cell), done: Boolean(mesh), twin, fine })), TRIANGLES[name]);
	const done = parts.map(({ slot, finish = "plastic", bones, shade, twin = false, glow = 0, bright = 0 }, part) => {
		const { positions, normals, index } = made[part];
		const count = positions.length / 3;
		const [tones, open, joints, weights] = [[], [], [], []];
		for (let i = 0; i < count; i++) {
			const [x, y, z] = positions.subarray(i * 3, i * 3 + 3);
			const n = normals.subarray(i * 3, i * 3 + 3);
			const tone = shade?.(x, y, z) ?? 1;
			tones.push(...(Array.isArray(tone) ? tone : [tone, tone, tone]).map((v) => Math.round(Math.max(0, Math.min(1.98, v)) * 32) * 4));
			open.push(all && !glow ? Math.min(255, Math.round(Math.max(bright, openness(all.d, x, y, z, n, 0.07)) * 32) * 8) : 255);
			const pull = bones?.(x, y, z) ?? [["", 1]];
			joints.push(Math.max(0, BONES.indexOf(pull[0][0])), Math.max(0, BONES.indexOf(pull[1]?.[0] ?? pull[0][0])));
			weights.push(Math.min(255, Math.round((pull[1]?.[1] ?? 0) * 32) * 8));
		}
		return { slot, finish, twin, glow, count, corners: index.length, positions: [...positions], normals: [...normals].map((v) => Math.round(v * 63) * 2), tones, open, joints, weights, index: [...index] };
	});
	writeFileSync(file, JSON.stringify(done));
	console.log(`${name}: ${done.reduce((sum, { corners, twin }) => sum + (corners / 3) * (twin ? 2 : 1), 0)} triangles, ${done.map((d) => `${d.slot} ${d.corners / 3}`).join(", ")}   error ${(error * 1000).toFixed(1)} mm   ${((Date.now() - started) / 1000).toFixed(1)} s`);
}

/* ── Packing ── */
const list = {};
const chunks = [];
let at = 0;
const put = (array) => {
	const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
	const spare = (4 - (bytes.length % 4)) % 4;
	chunks.push(bytes, Buffer.alloc(spare));
	const start = at;
	at += bytes.length + spare;
	return start;
};
const steps = (values, size, Type) => {
	// All first numbers, then all second ones: neighbours are alike.
	const count = values.length / size;
	const out = new Type(values.length);
	for (let c = 0; c < size; c++) for (let i = 0; i < count; i++) out[c * count + i] = values[i * size + c] - (i ? values[(i - 1) * size + c] : 0);
	return out;
};
for (const name of Object.keys(models)) {
	const parts = JSON.parse(readFileSync(`${cache}/${name}.json`, "utf8"));
	list[name] = parts.map(({ slot, finish, twin, glow, count, corners, positions, normals, tones, open, joints, weights, index }) => {
		let high = 0;
		const order = Int32Array.from(index, (i) => {
			const step = high - i;
			if (i === high) high++;
			return step;
		});
		const small = order.every((v) => v < 65536);
		return {
			slot, finish, ...(twin && { twin }), ...(glow && { glow }), count, corners,
			at: [
				put(steps(positions.map((v) => Math.round(v * 8192)), 3, Int16Array)),
				put(steps(normals, 3, Int8Array)),
				put(steps(tones, 3, Int8Array)),
				put(steps(open, 1, Int8Array)),
				...(BONES.length ? [put(steps(joints, 2, Int8Array)), put(steps(weights, 1, Int8Array))] : []),
				put(small ? Uint16Array.from(order) : Uint32Array.from(order)),
			],
			...(!small && { wide: true }),
		};
	});
}
const head = Buffer.from(JSON.stringify({ ...(BONES.length && { bones: BONES.map((name) => [name, ...JOINTS[name]]) }), models: list }));
const padded = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, " ")]);
const length = Buffer.alloc(4);
length.writeUInt32LE(padded.length);
const whole = Buffer.concat([length, padded, ...chunks]);
const zipped = gzipSync(whole, { level: 9 });
const out = new URL(`../../static/models/${pack}.bin`, import.meta.url);
mkdirSync(new URL(".", out), { recursive: true });
writeFileSync(out, zipped);
console.log(`${pack}.bin: ${(zipped.length / 1024).toFixed(0)} KB, ${(whole.length / 1024).toFixed(0)} KB unpacked`);
