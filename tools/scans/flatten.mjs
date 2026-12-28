/* Houses for phones. Every house is photographed straight from the front, and that picture goes on a few flat
   walls. The alpha channel says what a dot is made of: a wall takes the colour of the house, glass can be lit. */
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { gather, pack, sheetOf } from "./bake.mjs";

const SIZE = 1024;
const DOTS = 56; // For every metre.
const FINER = 2; // Drawn larger, and then made smaller.
const WALL = 170;
const GLASS = 60;

/** The front of a house as four pictures: colours, normals, depth, and what everything is made of. */
async function photograph(thing) {
	const { positions, normals, places, made, solid, loose, sheets, grid } = await gather(thing, false);
	const own = thing.size;
	const colours = await sheetOf({ sheets, grid, size: own, pale: thing.pale }, (m) => m.getBaseColorTexture(), [128, 128, 129, 255]);
	const shine = await sheetOf({ sheets, grid, size: own }, (m) => m.getMetallicRoughnessTexture(), [0, 200, 0, 255]);
	const [wide, high] = [Math.round(thing.wide * DOTS * FINER), Math.round(thing.high * DOTS * FINER)];
	const depth = new Float32Array(wide * high).fill(-9);
	const [colour, relief] = [Buffer.alloc(wide * high * 4, 255), Buffer.alloc(wide * high * 3, 128)];
	const index = [...solid, ...loose];
	for (let t = 0; t < index.length; t += 3) {
		const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
		const [ax, ay, bx, by, cx, cy] = [a, b, c].flatMap((i) => [(positions[i * 3] / thing.wide + 0.5) * wide, (1 - positions[i * 3 + 1] / thing.high) * high]);
		const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
		if (Math.abs(area) < 1e-6) continue;
		for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y < Math.min(high, Math.ceil(Math.max(ay, by, cy))); y++) {
			for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x < Math.min(wide, Math.ceil(Math.max(ax, bx, cx))); x++) {
				const [px, py] = [x + 0.5, y + 0.5];
				const v = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / area;
				const w = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / area;
				const u = 1 - v - w;
				if (u < 0 || v < 0 || w < 0) continue;
				const mixed = (list, step, k) => list[a * step + k] * u + list[b * step + k] * v + list[c * step + k] * w;
				const z = mixed(positions, 3, 2);
				const at = y * wide + x;
				if (z <= depth[at]) continue;
				depth[at] = z;
				const from = (Math.min(own - 1, Math.floor(mixed(places, 2, 1) * own)) * own + Math.min(own - 1, Math.floor(mixed(places, 2, 0) * own))) * 4;
				const glass = made[a] === 2;
				for (const k of [0, 1, 2]) colour[at * 4 + k] = glass ? 30 : colours[from + k];
				colour[at * 4 + 3] = glass ? GLASS : made[a] === 1 ? WALL : 255;
				const flip = mixed(normals, 3, 2) < 0 ? -1 : 1;
				relief[at * 3] = 128 + mixed(normals, 3, 0) * flip * 127;
				relief[at * 3 + 1] = 128 + mixed(normals, 3, 1) * flip * 127;
				relief[at * 3 + 2] = glass ? 20 : shine[from + 1];
			}
		}
	}
	// What lies deeper than its neighbours gets less light, most of all from above.
	const reach = Math.round(0.11 * DOTS * FINER);
	for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
		const at = y * wide + x;
		let shade = 0;
		for (const [dx, dy, weight] of [[0, -1, 1.5], [0, -2, 1.2], [-1, 0, 0.6], [1, 0, 0.6], [0, 1, 0.3], [-1, -1, 0.7], [1, -1, 0.7]]) {
			const [nx, ny] = [x + dx * reach, y + dy * reach];
			if (nx < 0 || ny < 0 || nx >= wide || ny >= high) continue;
			shade += weight * Math.min(0.3, Math.max(0, depth[ny * wide + nx] - depth[at] - 0.015));
		}
		for (const k of [0, 1, 2]) colour[at * 4 + k] *= Math.max(0.35, 1 - shade * 1.3);
	}
	const smaller = { width: wide / FINER, height: high / FINER, fit: "fill" };
	const [rgb, alpha] = [colour, colour].map((data, k) => sharp(data, { raw: { width: wide, height: high, channels: 4 } })[k ? "extractChannel" : "removeAlpha"](3));
	return {
		...smaller,
		colour: await rgb.resize(smaller).raw().toBuffer(),
		// Kinds must not run into each other.
		alpha: await alpha.resize({ ...smaller, kernel: "nearest" }).raw().toBuffer(),
		relief: await sharp(relief, { raw: { width: wide, height: high, channels: 3 } }).resize(smaller).raw().toBuffer(),
	};
}

export async function flatten(houses, out) {
	const [colours, relief] = [Buffer.alloc(SIZE * SIZE * 4, 128), Buffer.alloc(SIZE * SIZE * 3, 128)];
	const report = [];
	let left = 0;
	for (const [name, thing] of houses) {
		const photo = await photograph(thing);
		const top = SIZE - photo.height;
		for (let y = 0; y < photo.height; y++) for (let x = 0; x < photo.width; x++) {
			const [from, to] = [y * photo.width + x, (top + y) * SIZE + left + x];
			for (const k of [0, 1, 2]) {
				colours[to * 4 + k] = photo.colour[from * 3 + k];
				relief[to * 3 + k] = photo.relief[from * 3 + k];
			}
			colours[to * 4 + 3] = photo.alpha[from];
		}
		const [positions, normals, places, made, index] = [[], [], [], [], []];
		/** A wall from one corner to the right and up. `piece` is the part of the photograph on it, in metres. */
		const wall = ([x, y, z], right, up, [u0, v0, u1, v1]) => {
			const way = [right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]];
			const long = Math.hypot(...way);
			const base = made.length;
			for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
				positions.push(x + right[0] * a + up[0] * b, y + right[1] * a + up[1] * b, z + right[2] * a + up[2] * b);
				normals.push(...way.map((n) => n / long));
				places.push((left + 0.5 + (u0 + (u1 - u0) * a) * DOTS * (1 - 1 / photo.width)) / SIZE, (SIZE - 0.5 - (v0 + (v1 - v0) * b) * DOTS * (1 - 1 / photo.height)) / SIZE);
				made.push(0);
			}
			index.push(base, base + 1, base + 2, base, base + 2, base + 3);
		};
		const { wide, high, deep } = thing;
		const [half, eaves, out2] = [wide / 2, high - 0.75, 0.33];
		wall([-half, 0, 0], [wide, 0, 0], [0, eaves, 0], [0, 0, wide, eaves]);
		// The eaves stand out, and so do their ends.
		wall([-half, eaves, out2], [wide, 0, 0], [0, 0.75, 0], [0, eaves, wide, high]);
		wall([-half, eaves, 0], [wide, 0, 0], [0, 0, out2], [0, eaves + 0.03, wide, eaves + 0.06]);
		wall([half, eaves, out2], [0, 0, -out2], [0, 0.75, 0], [0, eaves, 0.3, high]);
		wall([-half, eaves, 0], [0, 0, out2], [0, 0.75, 0], [0, eaves, 0.3, high]);
		// Plain walls use a strip of plaster beside the windows, floor by floor.
		for (let y = 0; y < eaves; y += 3) {
			wall([half, y, 0], [0, 0, -deep], [0, 3, 0], [wide - 0.16, 3.2, wide - 0.02, 5.7]);
			wall([-half, y, -deep], [0, 0, deep], [0, 3, 0], [wide - 0.16, 3.2, wide - 0.02, 5.7]);
		}
		wall([half, eaves, 0], [0, 0, -deep], [0, 0.75, 0], [wide - 0.16, 3.2, wide - 0.02, 3.8]);
		wall([-half, eaves, -deep], [0, 0, deep], [0, 0.75, 0], [wide - 0.16, 3.2, wide - 0.02, 3.8]);
		wall([-half, eaves, 0], [wide, 0, 0], [0, 0, -deep], [wide - 0.16, 3.2, wide - 0.02, 5.7]);
		const file = pack(name, { index: new Uint32Array(index), positions, normals, places, made }, thing.fine);
		writeFileSync(`${out}/${name}.bin`, file);
		report.push(`${name} ${index.length / 3} triangles, ${(file.length / 1024).toFixed(1)} KB`);
		left += photo.width + 4;
	}
	const [c, n] = [
		await sharp(colours, { raw: { width: SIZE, height: SIZE, channels: 4 } }).webp({ quality: 78, alphaQuality: 100, effort: 6, exact: true }).toBuffer(),
		await sharp(relief, { raw: { width: SIZE, height: SIZE, channels: 3 } }).webp({ quality: 74, effort: 6 }).toBuffer(),
	];
	writeFileSync(`${out}/${houses[0][0]}-c.webp`, c);
	writeFileSync(`${out}/${houses[0][0]}-n.webp`, n);
	return `flat fronts: ${report.join(", ")}, pictures ${Math.round(c.length / 1024)} + ${Math.round(n.length / 1024)} KB`;
}
