import {
	BoxGeometry,
	BatchedMesh,
	BufferAttribute,
	BufferGeometry,
	CapsuleGeometry,
	Color,
	ConeGeometry,
	CylinderGeometry,
	Euler,
	ExtrudeGeometry,
	Group,
	InstancedMesh,
	LatheGeometry,
	Matrix3,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Object3D,
	Quaternion,
	Shape,
	SphereGeometry,
	TorusGeometry,
	Vector2,
	Vector3,
} from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { gentle } from "../air.js";
import { scans } from "./scans.js";
import { loadSurfaces } from "../surfaces.js";
import { finishOf, footprints, grain, LIGHT, noGrain, painted } from "./paint.js";

/* Props are cast from many small shapes into one geometry with painted corners, so a whole
   doghouse costs one draw call, and forty trees cost the same as one. */

// The same few balls and posts are used again and again. Nobody changes them, so everybody shares them.
const known = new Map();
const shared = (kind, make) => (...sizes) => {
	const name = `${kind} ${sizes}`;
	if (!known.has(name)) known.set(name, make(...sizes));
	return known.get(name);
};
/** Forgets the shared shapes, once everything is cast. */
export const tidy = () => known.clear();

export const ball = shared("ball", (r, w = 16, h = 12) => new SphereGeometry(r, w, h));
export const dome = shared("dome", (r) => new SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2));
export const post = shared("post", (top, bottom, h, sides = 16, open = false) => new CylinderGeometry(top, bottom, h, sides, 1, open));
export const cone = shared("cone", (r, h, sides = 16) => new ConeGeometry(r, h, sides));
export const ring = shared("ring", (r, tube, arc = Math.PI * 2, sides = 28, around = 8) => new TorusGeometry(r, tube, around, sides, arc));
export const pill = shared("pill", (r, length, sides = 12) => new CapsuleGeometry(r, length, Math.round(sides * 0.4), sides));
export const brick = (w, h, d, r = Math.min(w, h, d) * 0.18) => (r < 0.012 ? new BoxGeometry(w, h, d) : roundBox(w, h, d, r, r > 0.05 ? 2 : 1));

/* A box with round edges. Where its corners are is worked out once, and every other box only
   stretches them. There are thousands of these, and the one that comes with three.js takes far longer. */
const blanks = new Map();
function blank(steps) {
	if (blanks.has(steps)) return blanks.get(steps);
	const cells = steps * 2 + 1;
	const { index, attributes } = new BoxGeometry(1, 1, 1, cells, cells, cells);
	const sides = attributes.position.array.map(Math.sign);
	const normals = attributes.position.array.map((value) => value - (Math.sign(value) * 0.5) / cells);
	for (let i = 0; i < normals.length; i += 3) {
		const size = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
		for (let k = i; k < i + 3; k++) normals[k] /= size;
	}
	blanks.set(steps, { sides, normals: new BufferAttribute(normals, 3), index });
	return blanks.get(steps);
}
export function roundBox(w, h, d, radius, steps = 2) {
	const { sides, normals, index } = blank(steps);
	const r = Math.min(w / 2, h / 2, d / 2, radius);
	const reach = [w / 2 - r, h / 2 - r, d / 2 - r];
	const positions = new Float32Array(sides.length);
	for (let i = 0; i < positions.length; i++) positions[i] = sides[i] * reach[i % 3] + normals.array[i] * r;
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(positions, 3));
	geometry.setAttribute("normal", normals);
	geometry.setIndex(index);
	geometry.userData.bevel = reach;
	return geometry;
}

export const lathe = (points, sides = 22) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), sides);
export function cut(shape, depth, bevel = 0.05, steps = 10) {
	const geometry = new ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: steps, bevelEnabled: bevel > 0 });
	geometry.translate(0, 0, -depth / 2);
	return geometry;
}

/** A shape blown up like a balloon. */
export function puff(shape, depth, bevel, steps = 14) {
	const geometry = new ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 7, curveSegments: steps });
	geometry.translate(0, 0, -depth / 2);
	return toCreasedNormals(geometry, 1);
}

/** A rounded rectangle to cut out: eyes, tags, screens. */
export function plateShape(w, h, r) {
	const s = new Shape();
	const [x, y] = [w / 2, h / 2];
	s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
	s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y);
	s.quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
	return s;
}

export function crossShape(size, arm = size * 0.34) {
	const s = new Shape();
	const points = [[-arm, size], [arm, size], [arm, arm], [size, arm], [size, -arm], [arm, -arm], [arm, -size], [-arm, -size], [-arm, -arm], [-size, -arm], [-size, arm], [-arm, arm]];
	points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
	s.closePath();
	return s;
}

export function heartShape(size) {
	const k = size;
	const s = new Shape();
	s.moveTo(0, -k);
	s.bezierCurveTo(-0.35 * k, -0.62 * k, -1.1 * k, -0.2 * k, -1.02 * k, 0.38 * k);
	s.bezierCurveTo(-0.95 * k, 0.92 * k, -0.25 * k, 1.02 * k, 0, 0.5 * k);
	s.bezierCurveTo(0.25 * k, 1.02 * k, 0.95 * k, 0.92 * k, 1.02 * k, 0.38 * k);
	s.bezierCurveTo(1.1 * k, -0.2 * k, 0.35 * k, -0.62 * k, 0, -k);
	return s;
}

export function starShape(size, points = 5) {
	const s = new Shape();
	for (let i = 0; i < points * 2; i++) {
		const r = i % 2 ? size * 0.48 : size;
		const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
		if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	s.closePath();
	return s;
}

const matrix = new Matrix4();
const place = new Vector3();
const size = new Vector3();
const turn = new Euler();
const spin = new Quaternion();
const bent = new Matrix3();
const tint = new Color();

/* How much light the neighbours of a corner take away. Every part is close enough to a box or a ball
   to ask how far away its surface is, a little in front of the corner. */
const REACH = 0.16;
function shaded(pile, frames, positions, normals, stuff, floor) {
	const soft = REACH * 0.6;
	let k = 0;
	pile.forEach(([geometry], self) => {
		const count = geometry.attributes.position.count;
		const mine = frames[self];
		const near = frames.filter((other, i) => {
			if (i === self || other.shines) return false;
			const [dx, dy, dz, far] = [other.x - mine.x, other.y - mine.y, other.z - mine.z, other.r + mine.r + soft * 2];
			return dx * dx + dy * dy + dz * dz < far * far;
		});
		// Millions of rounds on a page with a whole city, so everything in here is plain arithmetic.
		for (let i = 0; i < count; i++, k++) {
			const x = positions[k * 3] + normals[k * 3] * soft;
			const y = positions[k * 3 + 1] + normals[k * 3 + 1] * soft;
			const z = positions[k * 3 + 2] + normals[k * 3 + 2] * soft;
			let dark = floor ? Math.max(0, 1 - y / 0.4) * 0.5 : 0;
			for (let n = 0; n < near.length && dark < 1; n++) {
				const other = near[n];
				const [dx, dy, dz] = [x - other.x, y - other.y, z - other.z];
				if (dx * dx + dy * dy + dz * dz > other.reach) continue;
				const { back: b, half, middle, scale } = other;
				const px = Math.abs(b[0] * x + b[4] * y + b[8] * z + b[12] - middle.x);
				const py = Math.abs(b[1] * x + b[5] * y + b[9] * z + b[13] - middle.y);
				const pz = Math.abs(b[2] * x + b[6] * y + b[10] * z + b[14] - middle.z);
				let away;
				if (other.round) {
					const [u, v, w] = [px / half.x, py / half.y, pz / half.z];
					away = (Math.sqrt(u * u + v * v + w * w) - 1) * other.thin;
				} else {
					const [u, v, w] = [px > half.x ? (px - half.x) * scale.x : 0, py > half.y ? (py - half.y) * scale.y : 0, pz > half.z ? (pz - half.z) * scale.z : 0];
					away = Math.sqrt(u * u + v * v + w * w);
				}
				const shade = 1 - away / soft;
				if (shade > dark) dark = shade;
			}
			stuff[k * 4 + 1] = Math.round(Math.max(0, Math.min(1, dark)) * 165);
		}
	});
}

/** Pours a pile of parts into one geometry. */
export function melt(pile) {
	if (!pile.length) return null;
	const pointsOf = ({ attributes }) => attributes.position.count;
	const cornersOf = (geometry) => geometry.index?.count ?? pointsOf(geometry);
	const points = pile.reduce((sum, [geometry]) => sum + pointsOf(geometry), 0);
	const corners = pile.reduce((sum, [geometry]) => sum + cornersOf(geometry), 0);
	const [positions, normals, colors] = [0, 0, 0].map(() => new Float32Array(points * 3));
	const stuff = new Uint8Array(points * 4);
	const frames = [];
	const index = new (points > 65535 ? Uint32Array : Uint16Array)(corners);
	let point = 0;
	let corner = 0;
	for (const [geometry, color, at = [0, 0, 0], angles = [0, 0, 0], scale = 1, glow = 0, finish] of pile) {
		if (Array.isArray(scale)) size.set(...scale);
		else size.setScalar(scale);
		const m = matrix.compose(place.set(...at), spin.setFromEuler(turn.set(...angles)), size).elements;
		const n = bent.getNormalMatrix(matrix).elements;
		geometry.boundingBox ?? geometry.computeBoundingBox();
		const middle = geometry.boundingBox.getCenter(new Vector3());
		const half = geometry.boundingBox.getSize(new Vector3()).multiplyScalar(0.5).addScalar(1e-4);
		const heart = middle.clone().applyMatrix4(matrix);
		const r = half.clone().multiply(size).length();
		const thin = Math.min(half.x * size.x, half.y * size.y, half.z * size.z);
		frames.push({ x: heart.x, y: heart.y, z: heart.z, r, reach: (r + REACH) ** 2, thin, middle, half, scale: size.clone(), back: matrix.clone().invert().elements, round: geometry.type === "SphereGeometry", shines: Boolean(glow) });
		const kind = finishOf(finish);
		tint.set(color);
		if (glow) tint.multiplyScalar(glow);
		const spots = geometry.attributes.position.array;
		const ways = geometry.attributes.normal.array;
		const count = pointsOf(geometry);
		// Leaves bring a colour for every corner.
		const inks = geometry.attributes.color?.array;
		for (let i = 0, k = point * 3; i < count * 3; i += 3, k += 3) {
			const [x, y, z] = [spots[i], spots[i + 1], spots[i + 2]];
			positions[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
			positions[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
			positions[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
			const [a, b, c] = [ways[i], ways[i + 1], ways[i + 2]];
			const u = n[0] * a + n[3] * b + n[6] * c;
			const v = n[1] * a + n[4] * b + n[7] * c;
			const w = n[2] * a + n[5] * b + n[8] * c;
			const long = Math.sqrt(u * u + v * v + w * w) || 1;
			normals[k] = u / long;
			normals[k + 1] = v / long;
			normals[k + 2] = w / long;
			colors[k] = inks ? tint.r * inks[i] : tint.r;
			colors[k + 1] = inks ? tint.g * inks[i + 1] : tint.g;
			colors[k + 2] = inks ? tint.b * inks[i + 2] : tint.b;
			const own = (point + i / 3) * 4;
			stuff[own] = kind;
			if (LIGHT.has(kind)) stuff[own + 2] = Math.max(0, Math.min(1, positions[k + 1] / 2.6)) * 255;
			// Bit 1 marks a worn bevel. Bit 0 stays for clay that keeps its own colour.
			const reach = geometry.userData.bevel;
			const bevel = reach
				? (Math.abs(x) > reach[0] + 1e-4) + (Math.abs(y) > reach[1] + 1e-4) + (Math.abs(z) > reach[2] + 1e-4) >= 2
				: !/Sphere|Capsule|Torus|Cone|Cylinder|Lathe/.test(geometry.type) && (Math.abs(ways[i]) > 0.32) + (Math.abs(ways[i + 1]) > 0.32) + (Math.abs(ways[i + 2]) > 0.32) >= 2;
			if (bevel) stuff[own + 3] |= 2;
		}
		const order = geometry.index?.array;
		const turns = cornersOf(geometry);
		for (let i = 0; i < turns; i++) index[corner + i] = point + (order ? order[i] : i);
		point += count;
		corner += turns;
	}
	const whole = new BufferGeometry();
	// What stands on the ground leaves a print there, and gets darker toward it. A gate leaves two of them.
	const low = [];
	let lowest = Infinity;
	for (let i = 0; i < positions.length; i += 3) {
		lowest = Math.min(lowest, positions[i + 1]);
		if (positions[i + 1] <= 0.3) low.push([positions[i], positions[i + 2]]);
	}
	const stands = Math.abs(lowest) < 0.13;
	if (stands) {
		const print = (spots) => {
			const [left, back, right, front] = spots.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x), Math.min(b, z), Math.max(c, x), Math.max(d, z)], [Infinity, Infinity, -Infinity, -Infinity]);
			return [(left + right) / 2, (back + front) / 2, right - left, front - back];
		};
		const all = print(low);
		const [left, right] = [-1, 1].map((s) => low.filter(([x]) => (x - all[0]) * s >= 0));
		const two = all[2] > 1.5 && left.length && right.length ? [print(left), print(right)] : null;
		whole.userData.feet = two && two[0][2] + two[1][2] < all[2] * 0.6 ? two : [all];
	}
	if (!pile[0][5]) shaded(pile, frames, positions, normals, stuff, stands);
	whole.setAttribute("position", new BufferAttribute(positions, 3));
	whole.setAttribute("normal", new BufferAttribute(normals, 3));
	whole.setAttribute("color", new BufferAttribute(colors, 3));
	whole.setAttribute("stuff", new BufferAttribute(stuff, 4));
	whole.setIndex(new BufferAttribute(index, 1));
	return whole;
}

/**
 * Nothing is cast before somebody needs it, so a page only pays for the props it shows. For the
 * same reason the props that belong to a whole file hand over a function.
 *
 * @typedef {[geometry: BufferGeometry, color: string, at?: number[], turn?: number[], scale?: number | number[], glow?: number, finish?: string]} Part
 *   A part with `glow` shines by itself, that many times brighter than its colour. `finish` is what it is made of, see paint.js.
 * @param {Part[] | (() => Part[])} parts
 */
export function mold(parts) {
	let cast = null;
	const pour = () => {
		if (cast) return cast;
		const list = typeof parts === "function" ? parts() : parts;
		cast = { matte: melt(list.filter((part) => !part[5])), glow: melt(list.filter((part) => part[5])) };
		parts = null;
		return cast;
	};
	return {
		get matte() {
			return pour().matte;
		},
		get glow() {
			return pour().glow;
		},
	};
}

/** A prop that has been photographed, see scans.js. The molded one keeps its place, and stands there if the photographs never arrive. */
export const scanned = (scan, cast, size = 1) => ({
	scan,
	size,
	get matte() {
		return cast.matte;
	},
	get glow() {
		return cast.glow;
	},
});

/* ── Room for everything ── */

/** The space a prop takes: four corners on the ground, and from where to where it reaches up. */
function room({ matte }, { x, y = 0, z, ry = 0, s = 1 }) {
	matte.boundingBox ?? matte.computeBoundingBox();
	const { min, max } = matte.boundingBox;
	const [cos, sin] = [Math.cos(ry) * s, Math.sin(ry) * s];
	// Leaves and the ends of a roof may touch, so the outermost bit does not count.
	const [cx, cz, hx, hz] = [(min.x + max.x) / 2, (min.z + max.z) / 2, (max.x - min.x) * 0.45, (max.z - min.z) * 0.45];
	const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [x + (cx + a) * cos + (cz + b) * sin, z - (cx + a) * sin + (cz + b) * cos]);
	return { corners, low: y + min.y * s, high: y + max.y * s, at: [(corners[0][0] + corners[2][0]) / 2, (corners[0][1] + corners[2][1]) / 2], wide: Math.max(hx, hz) * 2.2 * s };
}

/** How far two props stand in each other, 0 if they do not. */
function overlap(a, b) {
	if (Math.min(a.high, b.high) - Math.max(a.low, b.low) < 0.1) return 0;
	// Most props are far from each other, and that is quick to see.
	const reachable = (a.wide + b.wide) * 0.75;
	if (Math.abs(a.at[1] - b.at[1]) > reachable || Math.abs(a.at[0] - b.at[0]) > reachable) return 0;
	let least = Infinity;
	for (const { corners } of [a, b]) for (let i = 0; i < 4; i++) {
		const [[x0, z0], [x1, z1]] = [corners[i], corners[(i + 1) % 4]];
		const long = Math.hypot(x1 - x0, z1 - z0) || 1;
		const reach = (one) => one.corners.map(([x, z]) => (x * (z1 - z0) + z * (x0 - x1)) / long);
		const [p, q] = [reach(a), reach(b)];
		const over = Math.min(Math.max(...p), Math.max(...q)) - Math.max(Math.min(...p), Math.min(...q));
		if (over <= 0) return 0;
		least = Math.min(least, over);
	}
	return least;
}

const STEPS = [0.7, -0.7, 1.4, -1.4, 2.1, -2.1];
/**
 * Nothing stands in anything else. What has a `firm` spot always stays. Buildings make room for that, and
 * everything small walks along the road until there is a free place, or stays away.
 * What lies flat on the ground is left alone, and what lies on something (y) goes with it.
 * `standing` holds the space that is taken by the parts of the road that were built before.
 */
function apart(list, road = () => ({ x: 0 }), standing = []) {
	const all = list.flatMap(([cast, spots], row) => spots.map((spot) => ({ cast, spot, row, stays: true })));
	const taken = [];
	const later = [];
	for (const one of all) {
		if (one.spot.along || one.spot.rx || one.spot.rz) continue;
		one.room = one.was = room(one.cast, one.spot);
		one.free = one.spot.y > 0.15 || one.room.high - one.room.low < 0.14;
		if (one.free) continue;
		if (one.spot.firm) taken.push(one.room);
		else later.push(one);
	}
	const [near, far] = [Math.max(...later.map(({ room: { at } }) => at[1])), Math.min(...later.map(({ room: { at } }) => at[1]))];
	const fresh = taken.length;
	taken.unshift(...standing.filter(({ at }) => at[1] < near + 12 && at[1] > far - 12));
	const first = taken.length - fresh;
	const hits = (own, others, most) => others.some((other) => overlap(own, other) > most);
	// A house is several props on the same spot, so all of them go or all of them stay.
	const landmarks = [...taken];
	const gone = new Set(later.filter((one) => one.room.wide > 4 && hits(one.room, landmarks, 0.3)).map(({ spot }) => spot));
	for (const one of all) if (gone.has(one.spot)) one.stays = false;
	for (const one of later) if (one.stays && one.room.wide > 4) taken.push(one.room);
	for (const one of later) {
		if (!one.stays || one.room.wide > 4) continue;
		if (hits(one.room, taken, 0.06)) {
			const { spot } = one;
			one.stays = STEPS.some((step) => {
				const moved = { ...spot, z: spot.z + step, x: spot.x + road(spot.z + step).x - road(spot.z).x };
				const own = room(one.cast, moved);
				if (hits(own, taken, 0.06)) return false;
				Object.assign(one, { spot: moved, room: own, moved: [moved.x - spot.x, step] });
				return true;
			});
		}
		if (one.stays) taken.push(one.room);
	}
	// What lies on something goes where that goes. From the bottom to the top, because a pile has several floors.
	const inside = ({ corners: [a, b, c] }, x, z) => Math.hypot(x - (a[0] + c[0]) / 2, z - (a[1] + c[1]) / 2) < Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6;
	for (const one of all.filter(({ free, spot }) => free && spot.y > 0.15).sort((a, b) => a.spot.y - b.spot.y)) {
		const { x, y, z } = one.spot;
		const under = all.find((other) => other !== one && other.was && Math.abs(other.was.high - y) < 0.2 && inside(other.was, x, z));
		if (!under) continue;
		if (!under.stays) one.stays = false;
		else if (under.moved) Object.assign(one, { moved: under.moved, spot: { ...one.spot, x: x + under.moved[0], z: z + under.moved[1] } });
	}
	standing.push(...taken.slice(first));
	return list.map(([cast], row) => [cast, all.filter((one) => one.row === row && one.stays).map(({ spot }) => spot)]);
}

/** A long prop that was made straight, laid along the bends of the road and cut off where its part of the road ends. */
function laid(geometry, { x = 0, z = 0, along, from = Infinity, to = -Infinity }) {
	const copy = geometry.clone();
	const { array } = copy.attributes.position;
	for (let i = 0; i < array.length; i += 3) {
		array[i + 2] = Math.min(from, Math.max(to, z + array[i + 2])) - z;
		const at = along(z + array[i + 2]);
		// In a bend the road takes more room from left to right.
		array[i] = (x + array[i]) / Math.cos(at.turn) - x + at.x;
		array[i + 1] += at.y;
	}
	return copy;
}

/**
 * Materials and ways to place molds. One workshop per scene, so everything shares two materials.
 * `air` is the colour of the horizon, and `rich` is for devices that can take every detail.
 */
export function workshop({ renderer, air = new Color("#334"), rich = false, phone = false } = {}) {
	const shared = {
		grain: { value: noGrain() },
		time: { value: 0 },
		air: { value: air },
		evening: { value: 1 },
		colourMap: { value: null },
		reliefMap: { value: null },
		photoMean: { value: new Float32Array(60).fill(0.5) },
		fade: { value: 0 },
		ground: { value: -0.6 },
		anisotropy: phone ? 4 : 8,
	};
	let sheet = null;
	if (renderer) {
		shared.grain.value.dispose();
		sheet = grain(renderer);
		shared.grain.value = sheet.texture;
	}
	const surfaces = loadSurfaces(shared, { renderer, phone, rich });
	const paint = painted(shared, rich);
	const light = gentle(new MeshBasicMaterial({ vertexColors: true }));

	const meshes = ({ matte, glow }, make) =>
		[matte && make(matte, paint), glow && make(glow, light)].filter(Boolean).map((mesh) => {
			mesh.castShadow = mesh.receiveShadow = mesh.material !== light;
			return mesh;
		});

	const library = scans({ phone, rich, shared });
	const standing = [];
	const dummy = new Object3D();
	const stand = (spot) => {
		dummy.position.set(spot.x, spot.y ?? 0, spot.z);
		dummy.rotation.set(spot.rx ?? 0, spot.ry ?? 0, spot.rz ?? 0);
		dummy.scale.setScalar(spot.s ?? 1);
		dummy.updateMatrix();
	};
	return {
		paint,
		light,
		/** Paint for logos. They shine a little by themselves, `lit` from 0 to 1, so their colours stay the official ones in any light. */
		brand(lit = 0.5) {
			const own = { lit: { value: lit } };
			const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, envMapIntensity: 0.45 });
			material.onBeforeCompile = (shader) => {
				Object.assign(shader.uniforms, own);
				shader.fragmentShader = shader.fragmentShader
					.replace("#include <common>", "#include <common>\nuniform float lit;")
					.replace("#include <color_fragment>", "#include <color_fragment>\nvec3 brand = diffuseColor.rgb;\ndiffuseColor.rgb *= 0.12 + 0.3 * lit;")
					.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += brand * lit * 0.95;");
			};
			material.customProgramCacheKey = () => "brand";
			material.lit = own.lit;
			return material;
		},
		/** One prop that can move on its own. */
		put(parent, cast, x = 0, y = 0, z = 0, angle = 0, scale = 1) {
			const prop = new Group();
			if (cast.scan) this.scatter(prop, cast, [{ x: 0, z: 0 }]);
			else prop.add(...meshes(cast, (geometry, material) => new Mesh(geometry, material)));
			prop.position.set(x, y, z);
			prop.rotation.y = angle;
			prop.scale.setScalar(scale);
			parent.add(prop);
			return prop;
		},
		shared,
		/** The wind, and everything else in the paint that moves. */
		tick(clock) {
			shared.time.value = clock;
			surfaces.tick();
		},
		/** Shade under everything in a group that stands on the ground. Call it when the group is complete. */
		settle: (group) => footprints(group),
		dispose() {
			sheet?.dispose();
			surfaces.dispose();
		},
		/** Copies of something photographed, as soon as the photographs are here. */
		scatter(parent, cast, spots) {
			const { material, ready } = library(cast.scan);
			const group = new Group();
			// It throws its shade on the ground from the start.
			group.userData.feet = [[cast.matte.userData.feet, spots]];
			parent.add(group);
			ready.then(
				(geometry) => {
					const mesh = new InstancedMesh(geometry, material, spots.length);
					spots.forEach((spot, i) => {
						stand({ ...spot, s: (spot.s ?? 1) * cast.size });
						mesh.setMatrixAt(i, dummy.matrix);
						if (spot.color) mesh.setColorAt(i, tint.set(spot.color));
					});
					mesh.castShadow = mesh.receiveShadow = true;
					mesh.computeBoundingSphere();
					group.add(mesh);
				},
				() => this.plant(group, cast, spots)
			);
		},
		/** Many photographed things with one material, as soon as all of them are here. */
		gather(parent, material, casts) {
			const group = new Group();
			group.userData.feet = casts.map(([cast, spots]) => [cast.matte.userData.feet, spots]);
			parent.add(group);
			Promise.all(casts.map(([cast]) => library(cast.scan).ready)).then(
				(shapes) => {
					const sum = (what) => casts.reduce((total, [, spots], i) => total + what(shapes[i], spots), 0);
					const kinds = [...new Set(shapes)];
					const mesh = new BatchedMesh(sum((_, spots) => spots.length), kinds.reduce((n, { attributes }) => n + attributes.position.count, 0), kinds.reduce((n, { index }) => n + index.count, 0), material);
					mesh.sortObjects = false;
					mesh.castShadow = mesh.receiveShadow = true;
					const known = new Map(kinds.map((shape) => [shape, mesh.addGeometry(shape)]));
					casts.forEach(([cast, spots], i) => {
						for (const spot of spots) {
							const one = mesh.addInstance(known.get(shapes[i]));
							stand({ ...spot, s: (spot.s ?? 1) * cast.size });
							mesh.setMatrixAt(one, dummy.matrix);
							mesh.setColorAt(one, tint.set(spot.color ?? "#ffffff"));
						}
					});
					group.add(mesh);
				},
				() => casts.forEach(([cast, spots]) => this.plant(group, cast, spots))
			);
		},
		/** Everything that never moves: a list of [prop, spots]. All of it together takes two draw calls.
		    A long prop with `along` in its spot, like a pavement, follows the road: along(z) says where that is. */
		strew(parent, list) {
			// Photographed things that share their pictures share a draw call as well.
			const sheets = new Map();
			for (const [cast, spots] of list) {
				if (!cast.scan || !spots.length) continue;
				const { material } = library(cast.scan);
				if (!sheets.has(material)) sheets.set(material, []);
				sheets.get(material).push([cast, spots]);
			}
			for (const [material, casts] of sheets) casts.length > 1 ? this.gather(parent, material, casts) : this.scatter(parent, ...casts[0]);
			const wanted = list.filter(([cast, spots]) => spots.length && !cast.scan);
			for (const [layer, material] of [["matte", paint], ["glow", light]]) {
				const casts = wanted.filter(([cast]) => cast[layer]);
				if (!casts.length) continue;
				const sum = (what) => casts.reduce((total, [cast, spots]) => total + what(cast[layer], spots), 0);
				const shapes = (spots) => Math.max(1, spots.filter(({ along }) => along).length);
				const mesh = new BatchedMesh(sum((_, spots) => spots.length), sum(({ attributes }, spots) => attributes.position.count * shapes(spots)), sum(({ index }, spots) => index.count * shapes(spots)), material);
				mesh.sortObjects = false;
				mesh.castShadow = mesh.receiveShadow = layer === "matte";
				for (const [cast, spots] of casts) {
					let shape;
					for (const spot of spots) {
						if (spot.along) shape = mesh.addGeometry(laid(cast[layer], spot));
						else shape ??= mesh.addGeometry(cast[layer]);
						const one = mesh.addInstance(shape);
						stand(spot);
						mesh.setMatrixAt(one, dummy.matrix);
						mesh.setColorAt(one, tint.set(layer === "matte" && spot.color ? spot.color : "#ffffff"));
					}
				}
				if (layer === "matte") mesh.userData.feet = casts.map(([cast, spots]) => [cast.matte.userData.feet, spots]);
				parent.add(mesh);
			}
		},
		/** Like strew, but with a pause after every prop that has to be cast first, and nothing ends up in
		    anything else. For builders that are generators. Returns what found a place. */
		*spread(parent, list, road) {
			for (const [cast, spots] of list) {
				if (!spots.length) continue;
				cast.matte;
				yield;
			}
			const free = apart(list, road, standing);
			yield;
			this.strew(parent, free);
			return free;
		},
		/** Many copies of one prop. A spot is { x, y, z, rx, ry, rz, s, color }. `own` is another material than the usual one. */
		plant(parent, cast, spots, own) {
			if (!spots.length) return { move() {}, done() {} };
			const all = meshes(cast, (geometry, material) => {
				const mesh = new InstancedMesh(geometry, own ?? material, spots.length);
				parent.add(mesh);
				return mesh;
			});
			const move = (i, spot) => {
				stand(spot);
				all.forEach((mesh) => mesh.setMatrixAt(i, dummy.matrix));
			};
			spots.forEach((spot, i) => {
				move(i, spot);
				if (spot.color) all[0].setColorAt(i, tint.set(spot.color));
			});
			all.forEach((mesh) => mesh.computeBoundingSphere());
			return {
				spots,
				/** Moving copies leave the sphere they were planted in, so they are never culled one by one. */
				move(i, spot) {
					move(i, spot);
				},
				done() {
					all.forEach((mesh) => {
						mesh.frustumCulled = false;
						mesh.instanceMatrix.needsUpdate = true;
					});
				},
			};
		},
	};
}
