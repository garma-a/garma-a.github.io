/* Bakes the surface pictures the road wears until the photographed set arrives.
   Each name gets a colour map and a map of normal x, normal y and roughness, seamless, 2 m per tile.
   node tools/surfaces/stub.mjs */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const names = [
	"asphalt", "asphalt-worn", "paving", "cobble", "concrete", "plaster", "plaster-old", "brick", "stone", "wood",
	"wood-painted", "metal-painted", "metal-rust", "metal-bare", "cloth", "denim", "leather", "bark", "soil", "grass",
];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const fade = (t) => t * t * (3 - 2 * t);
const fract = (v) => v - Math.floor(v);
const wrap = (i, p) => ((i % p) + p) % p;

function hash(x, y, seed) {
	let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
	n = Math.imul(n ^ (n >>> 13), 1274126177);
	return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise(x, y, period, seed) {
	const x0 = Math.floor(x);
	const y0 = Math.floor(y);
	const fx = fade(x - x0);
	const fy = fade(y - y0);
	const x1 = wrap(x0 + 1, period);
	const y1 = wrap(y0 + 1, period);
	const xa = wrap(x0, period);
	const ya = wrap(y0, period);
	return mix(mix(hash(xa, ya, seed), hash(x1, ya, seed), fx), mix(hash(xa, y1, seed), hash(x1, y1, seed), fx), fy);
}

function fbm(x, y, period, seed, octaves = 5) {
	let sum = 0;
	let amp = 0.5;
	let norm = 0;
	let p = period;
	let f = 1;
	for (let i = 0; i < octaves; i++) {
		sum += amp * noise(x * f, y * f, p, seed + i * 19);
		norm += amp;
		amp *= 0.5;
		f *= 2;
		p *= 2;
	}
	return sum / norm;
}

function worley(x, y, cells, seed) {
	const gx = Math.floor(x * cells);
	const gy = Math.floor(y * cells);
	let first = 9;
	let second = 9;
	let id = 0;
	for (let oy = -1; oy <= 1; oy++) {
		for (let ox = -1; ox <= 1; ox++) {
			const cx = wrap(gx + ox, cells);
			const cy = wrap(gy + oy, cells);
			const px = (gx + ox + hash(cx, cy, seed)) / cells;
			const py = (gy + oy + hash(cx, cy, seed + 7)) / cells;
			const d = Math.hypot(x - px, y - py);
			if (d < first) {
				second = first;
				first = d;
				id = hash(cx, cy, seed + 3);
			} else if (d < second) second = d;
		}
	}
	return { first, second, edge: second - first, id };
}

function ridge(x, y, period, seed) {
	return 1 - Math.abs(fbm(x, y, period, seed, 4) * 2 - 1);
}

function put(px, i, r, g, b, a = 255) {
	px[i] = clamp(r) * 255;
	px[i + 1] = clamp(g) * 255;
	px[i + 2] = clamp(b) * 255;
	px[i + 3] = a;
}

function shade(base, amount) {
	return [clamp(base[0] * amount), clamp(base[1] * amount), clamp(base[2] * amount)];
}

function mix3(a, b, t) {
	return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

const makers = {
	asphalt(u, v) {
		const grit = fbm(u * 90, v * 90, 90, 2, 4);
		const fine = fbm(u * 180, v * 180, 180, 5, 2);
		const broad = fbm(u * 3.2, v * 3.2, 4, 8, 4);
		const chip = hash(Math.floor(u * 220), Math.floor(v * 220), 9);
		const pale = chip > 0.972 ? (chip - 0.972) / 0.028 : 0;
		const dark = chip < 0.04 ? 1 : 0;
		const wander = fbm(u * 2.4, v * 1.6, 4, 11, 4);
		const seam = Math.abs(fract(v * 1.15 + wander * 0.55) - 0.5);
		const crack = seam < 0.006 && fbm(u * 6, v * 3, 6, 12, 3) > 0.48 ? 1 - seam / 0.006 : 0;
		const branch = Math.abs(fract(u * 1.7 - wander * 0.4 + v * 0.35) - 0.5) < 0.004 && fbm(u * 4, v * 5, 8, 15, 2) > 0.58 ? 0.7 : 0;
		const patch = smooth(0.62, 0.78, fbm(u * 1.6, v * 1.6, 2, 19, 3));
		const oil = smooth(0.74, 0.9, fbm(u * 2.1, v * 2.4, 3, 21, 3));
		const h = 0.52 + grit * 0.16 + fine * 0.07 + pale * 0.08 - dark * 0.04 - crack * 0.28 - branch * 0.12 - oil * 0.03;
		let c = mix3([0.16, 0.155, 0.145], [0.34, 0.325, 0.3], grit * 0.55 + fine * 0.25 + broad * 0.2);
		c = mix3(c, [0.46, 0.44, 0.38], pale * 0.85);
		c = mix3(c, [0.1, 0.098, 0.092], dark * 0.45);
		c = mix3(c, [0.22, 0.21, 0.19], patch * 0.35);
		c = mix3(c, [0.07, 0.068, 0.062], crack * 0.9 + branch * 0.55);
		c = mix3(c, [0.09, 0.085, 0.07], oil * 0.55);
		return { c, h, rough: clamp(0.78 + grit * 0.14 - oil * 0.32 - pale * 0.08) };
	},
	"asphalt-worn"(u, v) {
		const base = makers.asphalt(u, v);
		const polish = fbm(u * 2.2, v * 6, 8, 9, 3);
		const grit = fbm(u * 70, v * 70, 70, 5, 3);
		const c = mix3(base.c, mix3([0.28, 0.27, 0.25], [0.4, 0.38, 0.34], grit), 0.35 + polish * 0.25);
		return { c, h: base.h * 0.72 + 0.12 - polish * 0.04, rough: clamp(0.58 + grit * 0.16 - polish * 0.18) };
	},
	paving(u, v) {
		const warp = fbm(u * 2.2, v * 2.2, 3, 4, 4) * 1.6 - 0.3;
		const cols = 3;
		const rows = 4;
		const x = u * cols + warp * 0.42;
		const y = v * rows + (Math.floor(u * cols) % 2) * 0.28 + warp * 0.28;
		const ix = Math.floor(x);
		const iy = Math.floor(y);
		const fx = x - ix;
		const fy = y - iy;
		const jx = 0.045 + hash(wrap(ix, cols), wrap(iy, rows), 2) * 0.02;
		const jy = 0.05 + hash(wrap(ix, cols), wrap(iy, rows), 6) * 0.02;
		const joint = fx < jx || fy < jy || fx > 1 - jx || fy > 1 - jy;
		const id = hash(wrap(ix, cols), wrap(iy, rows), 3);
		const grit = fbm(u * 28, v * 28, 28, 4, 4);
		const stain = fbm(u * 2.2, v * 2.6, 3, 12, 4);
		const chip = !joint && worley(u, v, 7, 9).first < 0.008 && hash(Math.floor(u * 7), Math.floor(v * 7), 9) > 0.72;
		const dirt = joint ? 1 : smooth(0.0, 0.08, Math.min(fx, fy, 1 - fx, 1 - fy)) * 0.35;
		let h = joint ? 0.16 : 0.58 + grit * 0.14 + id * 0.06 - (chip ? 0.16 : 0) - dirt * 0.08;
		let c = joint ? mix3([0.16, 0.14, 0.11], [0.24, 0.2, 0.15], grit) : mix3([0.38, 0.34, 0.28], [0.62, 0.56, 0.46], id * 0.65 + grit * 0.2);
		c = mix3(c, shade(c, 0.7), stain * 0.45 + dirt * 0.4);
		c = mix3(c, [0.28, 0.24, 0.18], grit * 0.18);
		if (chip) c = mix3(c, [0.7, 0.64, 0.52], 0.4);
		return { c, h, rough: joint ? 0.94 : 0.74 + grit * 0.16 };
	},
	cobble(u, v) {
		const cell = worley(u, v, 7, 2);
		const grit = fbm(u * 28, v * 28, 28, 7, 3);
		const joint = smooth(0.018, 0.0, cell.edge);
		const dome = clamp(1 - cell.first * 6.2);
		const h = mix(0.22, 0.42 + dome * 0.42 + grit * 0.05, 1 - joint);
		let c = mix3([0.32, 0.3, 0.27], [0.52, 0.48, 0.42], cell.id * 0.7 + grit * 0.2);
		c = mix3(c, shade(c, 0.78), (1 - dome) * 0.35);
		c = mix3(c, [0.16, 0.15, 0.13], joint);
		return { c, h, rough: mix(0.68 + grit * 0.14, 0.94, joint) };
	},
	concrete(u, v) {
		const grit = fbm(u * 42, v * 42, 42, 1, 4);
		const fine = fbm(u * 96, v * 96, 96, 4, 2);
		const pit = worley(u, v, 36, 8);
		const form = Math.abs(fract(v * 2.0) - 0.5) > 0.47 ? 1 : 0;
		const stain = fbm(u * 2.2, v * 2.8, 3, 15, 4);
		const hole = pit.first < 0.01 ? 1 - pit.first / 0.01 : 0;
		const h = 0.55 + grit * 0.1 + fine * 0.05 - hole * 0.22 - form * 0.08;
		let c = mix3([0.46, 0.45, 0.42], [0.64, 0.62, 0.56], grit * 0.55 + fine * 0.2);
		c = mix3(c, [0.32, 0.31, 0.28], stain * 0.42 + hole * 0.5);
		c = mix3(c, shade(c, 0.86), form * 0.5);
		return { c, h, rough: 0.8 + grit * 0.12 + hole * 0.06 };
	},
	plaster(u, v) {
		const trowel = fbm(u * 6, v * 11, 12, 3, 4);
		const sweep = fbm(u * 3.5, v * 9, 12, 7, 3);
		const grit = fbm(u * 48, v * 48, 48, 6, 3);
		const stain = smooth(0.42, 0.72, fbm(u * 2.1, v * 2.8, 3, 18, 4));
		const drip = smooth(0.62, 0.86, fbm(u * 11, v * 1.8, 12, 21, 3));
		const pit = worley(u, v, 9, 14).first < 0.01 && fbm(u * 3, v * 3, 3, 14, 2) > 0.62 ? 1 : 0;
		let h = 0.48 + trowel * 0.36 + sweep * 0.22 + grit * 0.12 - drip * 0.1 - pit * 0.08;
		let c = mix3([0.58, 0.54, 0.46], [0.9, 0.86, 0.76], trowel * 0.45 + sweep * 0.3 + grit * 0.18);
		c = mix3(c, [0.34, 0.28, 0.2], stain * 0.72 + drip * 0.48);
		c = mix3(c, [0.46, 0.4, 0.32], pit * 0.35);
		return { c, h, rough: 0.84 + grit * 0.1 + stain * 0.06 };
	},
	"plaster-old"(u, v) {
		const base = makers.plaster(u, v);
		const stain = smooth(0.38, 0.7, fbm(u * 2.2, v * 3.0, 4, 22, 4));
		const peel = smooth(0.66, 0.84, fbm(u * 5, v * 5, 6, 27, 4));
		const drip = smooth(0.58, 0.84, fbm(u * 10, v * 1.7, 12, 31, 3));
		let c = mix3(base.c, [0.4, 0.34, 0.26], stain * 0.5 + drip * 0.28);
		c = mix3(c, [0.34, 0.24, 0.18], peel * 0.55);
		const h = base.h - peel * 0.22 - drip * 0.05;
		return { c, h, rough: clamp(base.rough + stain * 0.05 + peel * 0.08) };
	},
	brick(u, v) {
		const cols = 8;
		const rows = 24;
		const mortar = 0.08;
		const y = v * rows;
		const row = Math.floor(y);
		const fy = y - row;
		const x = u * cols + (row % 2) * 0.5;
		const col = Math.floor(x);
		const fx = x - col;
		const joint = fx < mortar || fy < mortar * 1.4 || fx > 1 - mortar || fy > 1 - mortar * 1.4;
		const id = hash(wrap(col, cols), wrap(row, rows), 5);
		const grit = fbm(u * 24, v * 24, 24, 2, 3);
		const chip = !joint && hash(Math.floor(u * 48), Math.floor(v * 36), 11) > 0.992;
		const kiln = mix3([0.38, 0.16, 0.12], [0.55, 0.28, 0.18], id);
		const burnt = mix3(kiln, [0.28, 0.14, 0.12], hash(wrap(col, cols), wrap(row, rows), 8) * 0.45);
		let h = joint ? 0.22 : 0.68 + grit * 0.08 - (chip ? 0.18 : 0);
		let c = joint ? mix3([0.32, 0.29, 0.25], [0.22, 0.2, 0.17], grit) : mix3(burnt, shade(burnt, 0.78), grit * 0.4);
		if (chip) c = mix3(c, [0.62, 0.5, 0.4], 0.45);
		return { c, h, rough: joint ? 0.94 : 0.8 + grit * 0.1 };
	},
	stone(u, v) {
		const warp = fbm(u * 2.4, v * 2.4, 3, 4, 4) * 1.7 - 0.35;
		const cols = 3;
		const rows = 5;
		const x = u * cols + warp * 0.46;
		const y = v * rows + (Math.floor(u * cols) % 2) * 0.32 + warp * 0.3;
		const ix = Math.floor(x);
		const iy = Math.floor(y);
		const fx = x - ix;
		const fy = y - iy;
		const joint = fx < 0.055 || fy < 0.06 || fx > 0.945 || fy > 0.94;
		const id = hash(wrap(ix, cols), wrap(iy, rows), 4);
		const tool = fbm(u * 16, v * 22, 24, 9, 4);
		const grit = fbm(u * 52, v * 52, 52, 1, 3);
		const pit = worley(u, v, 18, 7);
		const chip = !joint && worley(u, v, 6, 12).first < 0.008 && hash(Math.floor(u * 6), Math.floor(v * 6), 12) > 0.7;
		let h = joint ? 0.14 : 0.52 + tool * 0.2 + grit * 0.1 + id * 0.05 - (pit.first < 0.025 ? 0.14 : 0) - (chip ? 0.16 : 0);
		let c = joint ? mix3([0.16, 0.14, 0.12], [0.24, 0.2, 0.16], grit) : mix3([0.34, 0.3, 0.25], [0.66, 0.58, 0.46], id * 0.6 + tool * 0.28);
		c = mix3(c, shade(c, 0.68), grit * 0.35);
		c = mix3(c, [0.28, 0.24, 0.18], smooth(0.42, 0.74, fbm(u * 2.2, v * 2.4, 3, 16, 3)) * 0.4);
		if (chip) c = mix3(c, [0.72, 0.66, 0.54], 0.45);
		return { c, h, rough: joint ? 0.95 : 0.7 + grit * 0.16 };
	},
	wood(u, v) {
		const planks = 5;
		const x = u * planks;
		const ix = Math.floor(x);
		const fx = x - ix;
		const gap = fx < 0.025 || fx > 0.975;
		const id = hash(ix, 0, 6);
		const grain = fbm(fx * 2.2 + id, v * 36, 36, 3 + ix, 5);
		const fibre = fbm(u * 4, v * 70, 70, 8 + ix, 3);
		const ring = Math.sin((v * 11 + grain * 3.2 + id * 5) * Math.PI) * 0.5 + 0.5;
		const knot = worley(fx, v, 3, 12 + ix);
		const eye = knot.first < 0.08 ? (1 - knot.first / 0.08) ** 1.4 : 0;
		let h = gap ? 0.2 : 0.55 + grain * 0.08 + fibre * 0.05 + ring * 0.04 - eye * 0.12;
		let c = gap ? [0.16, 0.1, 0.06] : mix3([0.34, 0.2, 0.1], [0.5, 0.32, 0.16], id * 0.45 + grain * 0.35);
		c = mix3(c, [0.24, 0.14, 0.07], ring * 0.22 + fibre * 0.12 + eye * 0.5);
		return { c, h, rough: gap ? 0.9 : 0.62 + grain * 0.18 };
	},
	"wood-painted"(u, v) {
		const raw = makers.wood(u, v);
		const chip = smooth(0.7, 0.86, fbm(u * 6, v * 6, 6, 19, 4));
		const paint = [0.55, 0.58, 0.52];
		const c = mix3(mix3(paint, shade(paint, 0.9), raw.h * 0.15), raw.c, chip);
		return { c, h: raw.h * 0.7 + 0.15, rough: mix(0.48, raw.rough, chip) };
	},
	"metal-painted"(u, v) {
		const peel = fbm(u * 30, v * 30, 30, 4, 3);
		const chip = smooth(0.84, 0.94, fbm(u * 7, v * 7, 7, 16, 4));
		const scratch = ridge(u * 2, v * 28, 28, 8) > 0.96 ? 1 : 0;
		const paint = mix3([0.3, 0.34, 0.33], [0.38, 0.42, 0.4], peel * 0.45);
		const bare = [0.55, 0.56, 0.54];
		const c = mix3(paint, bare, Math.max(chip, scratch * 0.7));
		return { c, h: 0.55 + peel * 0.04 - chip * 0.08, rough: mix(0.38 + peel * 0.08, 0.28, chip) };
	},
	"metal-rust"(u, v) {
		const rust = fbm(u * 4, v * 4, 4, 7, 5);
		const pit = worley(u, v, 24, 3);
		const flake = smooth(0.42, 0.7, rust);
		const metal = [0.42, 0.43, 0.42];
		const oxide = mix3([0.38, 0.18, 0.08], [0.55, 0.28, 0.1], rust);
		const c = mix3(metal, oxide, flake);
		const h = 0.5 + rust * 0.12 - (pit.first < 0.02 ? 0.15 : 0);
		return { c, h, rough: mix(0.32, 0.86, flake) };
	},
	"metal-bare"(u, v) {
		const brush = fbm(u * 2, v * 40, 40, 2, 3);
		const scratch = ridge(u * 1.5, v * 24, 24, 9);
		const c = mix3([0.52, 0.53, 0.54], [0.62, 0.63, 0.64], brush);
		return { c: mix3(c, shade(c, 0.85), scratch > 0.9 ? 0.4 : 0), h: 0.52 + brush * 0.05, rough: 0.28 + brush * 0.12 };
	},
	cloth(u, v) {
		const warp = Math.sin(u * Math.PI * 64) * 0.5 + 0.5;
		const weft = Math.sin(v * Math.PI * 64) * 0.5 + 0.5;
		const weave = warp * 0.55 + weft * 0.45;
		const fold = fbm(u * 3, v * 3, 3, 5, 3);
		const c = mix3([0.55, 0.52, 0.48], [0.68, 0.64, 0.58], weave * 0.5 + fold * 0.3);
		return { c, h: 0.45 + weave * 0.2 + fold * 0.08, rough: 0.86 + weave * 0.08 };
	},
	denim(u, v) {
		const twill = Math.sin((u * 48 + v * 48) * Math.PI) * 0.5 + 0.5;
		const fade = fbm(u * 3, v * 3, 3, 8, 3);
		const c = mix3([0.16, 0.22, 0.38], [0.28, 0.36, 0.52], twill * 0.45 + fade * 0.35);
		return { c, h: 0.46 + twill * 0.16, rough: 0.82 + twill * 0.08 };
	},
	leather(u, v) {
		const cell = worley(u, v, 18, 4);
		const grit = fbm(u * 12, v * 12, 12, 6, 3);
		const pebble = clamp(1 - cell.first * 10);
		const c = mix3([0.22, 0.12, 0.08], [0.38, 0.22, 0.12], pebble * 0.5 + grit * 0.3 + cell.id * 0.2);
		return { c, h: 0.4 + pebble * 0.28 + grit * 0.06, rough: 0.48 + (1 - pebble) * 0.2 };
	},
	bark(u, v) {
		const ridgeN = ridge(u * 14, v * 2.4, 16, 3);
		const crack = ridge(u * 22, v * 3.2, 24, 7);
		const grit = fbm(u * 28, v * 10, 28, 2, 3);
		const h = 0.28 + ridgeN * 0.55 + crack * 0.14;
		const c = mix3([0.14, 0.09, 0.06], [0.38, 0.25, 0.14], ridgeN * 0.65 + grit * 0.25);
		return { c: mix3(c, [0.08, 0.05, 0.03], crack > 0.82 ? 0.45 : 0), h, rough: 0.9 };
	},
	soil(u, v) {
		const clump = fbm(u * 8, v * 8, 8, 4, 5);
		const grit = fbm(u * 36, v * 36, 36, 9, 3);
		const pebble = worley(u, v, 28, 5);
		const stone = pebble.first < 0.014 ? 1 : 0;
		const h = 0.4 + clump * 0.22 + grit * 0.12 + stone * 0.1;
		let c = mix3([0.2, 0.13, 0.08], [0.38, 0.27, 0.15], clump * 0.7 + grit * 0.3);
		c = mix3(c, mix3([0.34, 0.32, 0.28], [0.48, 0.44, 0.36], pebble.id), stone * 0.75);
		return { c, h, rough: 0.92 };
	},
	grass(u, v) {
		const blade = fbm(u * 18, v * 55, 64, 2, 4);
		const clump = fbm(u * 5, v * 5, 5, 6, 3);
		const dry = smooth(0.58, 0.8, fbm(u * 3, v * 3, 3, 11, 3));
		const h = 0.38 + blade * 0.4 + clump * 0.08;
		let c = mix3([0.12, 0.22, 0.07], [0.26, 0.4, 0.12], blade);
		c = mix3(c, [0.34, 0.32, 0.12], dry * 0.4);
		c = mix3(c, [0.1, 0.14, 0.06], (1 - clump) * 0.28);
		return { c, h, rough: 0.84 + blade * 0.1 };
	},
};

function smooth(a, b, x) {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
}

function bake(name, size) {
	const colour = Buffer.alloc(size * size * 4);
	const height = new Float32Array(size * size);
	const rough = new Float32Array(size * size);
	const make = makers[name];
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const { c, h, rough: r } = make(x / size, y / size);
			const i = (y * size + x) * 4;
			put(colour, i, c[0], c[1], c[2]);
			height[y * size + x] = h;
			rough[y * size + x] = r;
		}
	}
	const packed = Buffer.alloc(size * size * 4);
		const strength = name.startsWith("asphalt") || name === "cobble" || name === "bark" ? 5.4 : name === "brick" || name === "stone" || name === "paving" ? 4.6 : name.startsWith("plaster") || name === "concrete" ? 4.8 : 3.2;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const at = (xx, yy) => height[wrap(yy, size) * size + wrap(xx, size)];
			const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
			const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
			const len = Math.hypot(dx, dy, 1);
			const i = (y * size + x) * 4;
			packed[i] = clamp((-dx / len) * 0.5 + 0.5) * 255;
			packed[i + 1] = clamp((-dy / len) * 0.5 + 0.5) * 255;
			packed[i + 2] = clamp(rough[y * size + x]) * 255;
			packed[i + 3] = 255;
		}
	}
	const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	let r = 0;
	let g = 0;
	let b = 0;
	for (let i = 0; i < colour.length; i += 4) {
		r += linear(colour[i] / 255);
		g += linear(colour[i + 1] / 255);
		b += linear(colour[i + 2] / 255);
	}
	const n = size * size;
	return { colour, packed, mean: [r / n, g / n, b / n] };
}

function shrink(src, size) {
	const half = size / 2;
	const out = Buffer.alloc(half * half * 4);
	for (let y = 0; y < half; y++) {
		for (let x = 0; x < half; x++) {
			const i = (y * half + x) * 4;
			for (let c = 0; c < 4; c++) {
				const a = src[(y * 2 * size + x * 2) * 4 + c];
				const b = src[(y * 2 * size + x * 2 + 1) * 4 + c];
				const d = src[((y * 2 + 1) * size + x * 2) * 4 + c];
				const e = src[((y * 2 + 1) * size + x * 2 + 1) * 4 + c];
				out[i + c] = (a + b + d + e) / 4;
			}
		}
	}
	return out;
}

async function save(path, data, size) {
	await sharp(data, { raw: { width: size, height: size, channels: 4 } }).webp({ quality: 74, effort: 5 }).toFile(path);
}

const means = {};
await mkdir(join(root, "static/surfaces/small"), { recursive: true });
for (const name of names) {
	const full = bake(name, 512);
	means[name] = full.mean.map((v) => Math.round(v * 1000) / 1000);
	await save(join(root, `static/surfaces/${name}-c.webp`), full.colour, 512);
	await save(join(root, `static/surfaces/${name}-n.webp`), full.packed, 512);
	await save(join(root, `static/surfaces/small/${name}-c.webp`), shrink(full.colour, 512), 256);
	await save(join(root, `static/surfaces/small/${name}-n.webp`), shrink(full.packed, 512), 256);
	console.log(name, means[name].join(" "));
}
await writeFile(join(root, "static/surfaces/means.json"), `${JSON.stringify(means, null, "\t")}\n`);
await writeFile(
	join(root, "static/surfaces/SOURCES.md"),
	"Every picture in this folder is our own. `tools/surfaces/stub.mjs` baked them: colour, and a map of normal x, normal y and roughness. They stand in until the photographed set arrives under the same names.\n",
);
console.log("wrote", names.length, "surfaces");
