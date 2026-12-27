/* From clay to triangles: a net of small squares is pulled tight around the shape, then every
   triangle that does not add anything is taken out again. */
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

/** The whole net, still far too fine. @returns {{ positions: Float32Array, normals: Float32Array, index: Uint32Array }} */
export function skin(shape, cell) {
	const { d } = shape;
	const low = shape.box.slice(0, 3).map((v) => v - cell * 1.5);
	const size = shape.box.slice(3).map((v, i) => Math.ceil((v + cell * 1.5 - low[i]) / cell) + 1);
	const [nx, ny, nz] = size;
	if (nx * ny * nz > 4e7) throw new Error(`Too many cells: ${size}`);
	const field = new Float32Array(nx * ny * nz).fill(9);
	// First with big steps. Far away from the surface nobody needs to look closely.
	const big = 4;
	for (let k = 0; k < nz; k += big) for (let j = 0; j < ny; j += big) for (let i = 0; i < nx; i += big) {
		const [x, y, z] = [low[0] + (i + 1.5) * cell, low[1] + (j + 1.5) * cell, low[2] + (k + 1.5) * cell];
		const far = d(x, y, z);
		const skip = Math.abs(far) > cell * big * 1.6;
		for (let c = k; c < Math.min(nz, k + big); c++) for (let b = j; b < Math.min(ny, j + big); b++) for (let a = i; a < Math.min(nx, i + big); a++)
			field[a + nx * (b + ny * c)] = skip ? far : d(low[0] + a * cell, low[1] + b * cell, low[2] + c * cell);
	}
	const slope = (x, y, z) => {
		// Not too close, or every tiny fold turns into a hard edge once most triangles are gone.
		const e = cell * 0.75;
		const g = [d(x + e, y, z) - d(x - e, y, z), d(x, y + e, z) - d(x, y - e, z), d(x, y, z + e) - d(x, y, z - e)];
		const long = Math.hypot(...g) || 1;
		return g.map((v) => v / long);
	};
	const spots = new Int32Array(nx * ny * nz).fill(-1);
	const [positions, normals, index] = [[], [], []];
	const at = (i, j, k) => i + nx * (j + ny * k);
	const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n & 1, (n >> 1) & 1, n >> 2]);
	const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
	const v = new Float32Array(8);
	for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
		let inside = 0;
		for (let n = 0; n < 8; n++) {
			v[n] = field[at(i + corners[n][0], j + corners[n][1], k + corners[n][2])];
			if (v[n] < 0) inside++;
		}
		if (inside === 0 || inside === 8) continue;
		let [x, y, z, count] = [0, 0, 0, 0];
		for (const [a, b] of edges) {
			if (v[a] < 0 === v[b] < 0) continue;
			const t = v[a] / (v[a] - v[b]);
			x += corners[a][0] + (corners[b][0] - corners[a][0]) * t;
			y += corners[a][1] + (corners[b][1] - corners[a][1]) * t;
			z += corners[a][2] + (corners[b][2] - corners[a][2]) * t;
			count++;
		}
		let p = [low[0] + (i + x / count) * cell, low[1] + (j + y / count) * cell, low[2] + (k + z / count) * cell];
		let n = slope(...p);
		for (let step = 0; step < 2; step++) {
			const off = Math.max(-cell * 0.5, Math.min(cell * 0.5, d(...p)));
			p = p.map((c, m) => c - n[m] * off);
			n = slope(...p);
		}
		spots[at(i, j, k)] = positions.length / 3;
		positions.push(...p);
		normals.push(...n);
	}
	const quad = (a, b, c, e, flip) => (flip ? index.push(a, c, b, a, e, c) : index.push(a, b, c, a, c, e));
	for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
		const here = field[at(i, j, k)] < 0;
		if (here !== field[at(i + 1, j, k)] < 0) quad(spots[at(i, j - 1, k - 1)], spots[at(i, j, k - 1)], spots[at(i, j, k)], spots[at(i, j - 1, k)], !here);
		if (here !== field[at(i, j + 1, k)] < 0) quad(spots[at(i - 1, j, k - 1)], spots[at(i - 1, j, k)], spots[at(i, j, k)], spots[at(i, j, k - 1)], !here);
		if (here !== field[at(i, j, k + 1)] < 0) quad(spots[at(i - 1, j - 1, k)], spots[at(i, j - 1, k)], spots[at(i, j, k)], spots[at(i - 1, j, k)], !here);
	}
	return { positions: Float32Array.from(positions), normals: Float32Array.from(normals), index: Uint32Array.from(index) };
}

/** Takes out triangles, as long as the shape does not change by more than `error` units. A wrong light counts as well. */
export function thin({ positions, normals, index }, error) {
	const scale = MeshoptSimplifier.getScale(positions, 3);
	const light = 0.011 / scale;
	const [fewer] = MeshoptSimplifier.simplifyWithAttributes(index, positions, 3, normals, 3, [light, light, light], null, 36, error / scale, []);
	return { positions, normals, index: fewer };
}

/** Finds the one error with which all parts together stay under `most` triangles, so the detail goes where it is needed. */
export function thinned(parts, most) {
	const count = (made) => made.reduce((sum, { index }, i) => sum + (index.length / 3) * (parts[i].twin ? 2 : 1), 0);
	const wide = parts.map(({ mesh: { positions } }) => {
		const [low, high] = [[9, 9, 9], [-9, -9, -9]];
		positions.forEach((v, i) => { low[i % 3] = Math.min(low[i % 3], v); high[i % 3] = Math.max(high[i % 3], v); });
		return Math.hypot(...high.map((v, c) => v - low[c]));
	});
	const make = (error) => parts.map(({ mesh, done, fine = 1 }, i) => (done ? mesh : thin(mesh, Math.min(error * fine, wide[i] * 0.05))));
	let [low, high] = [0.0002, 0.03];
	for (let i = 0; i < 9; i++) {
		const middle = Math.sqrt(low * high);
		if (count(make(middle)) > most) low = middle;
		else high = middle;
	}
	return { made: make(high).map(tidy), error: high };
}

/** Leaves out the corners nobody uses, and puts the others into the order they are needed in. */
export function tidy({ positions, normals, index }) {
	const names = new Map();
	// Neighbours next to each other: that packs better, and graphics cards like it as well.
	const near = Uint32Array.from(index);
	const [places] = MeshoptEncoder.reorderMesh(near, true, true);
	const back = new Map([...places].map((to, from) => [to, from]));
	const order = Uint32Array.from(near, (n) => {
		const i = back.get(n);
		if (!names.has(i)) names.set(i, names.size);
		return names.get(i);
	});
	const [p, n] = [new Float32Array(names.size * 3), new Float32Array(names.size * 3)];
	for (const [from, to] of names) for (let c = 0; c < 3; c++) {
		p[to * 3 + c] = positions[from * 3 + c];
		n[to * 3 + c] = normals[from * 3 + c];
	}
	return { positions: p, normals: n, index: order };
}

/** How much sky a corner sees, from 0 (none) to 1, asked at five distances in front of it. */
export function openness(d, x, y, z, [nx, ny, nz], reach = 0.12) {
	let closed = 0;
	for (let i = 1; i <= 5; i++) {
		const far = (reach * i) / 5;
		closed += Math.max(0, far - d(x + nx * far, y + ny * far, z + nz * far)) / far / (1 + i * 0.35);
	}
	return Math.max(0, 1 - closed * 0.42);
}

/** A piece of a ball around `at`, `open` radians wide, that looks along `way`. For eyes. */
export function cap(at, r, way, open, rings = 5, sides = 18, from = 0) {
	const [positions, normals, index] = [[], [], []];
	const long = Math.hypot(...way);
	const w = way.map((v) => v / long);
	const side = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0];
	const l2 = Math.hypot(...side);
	const u = side.map((v) => v / l2);
	const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
	for (let i = 0; i <= rings; i++) for (let j = 0; j < sides; j++) {
		const [a, b] = [from + ((open - from) * i) / rings, (j / sides) * Math.PI * 2];
		const n = [0, 1, 2].map((c) => w[c] * Math.cos(a) + (u[c] * Math.cos(b) + v[c] * Math.sin(b)) * Math.sin(a));
		positions.push(...n.map((c, k) => at[k] + c * r));
		normals.push(...n);
		if (!i) continue;
		const [q, next] = [(i - 1) * sides, (j + 1) % sides];
		index.push(q + j, q + sides + j, q + next, q + next, q + sides + j, q + sides + next);
	}
	return { positions: Float32Array.from(positions), normals: Float32Array.from(normals), index: Uint32Array.from(index) };
}
