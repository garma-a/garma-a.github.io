import { CatmullRomCurve3, Group, Mesh, PlaneGeometry, TubeGeometry, Vector3 } from "three";
import { ground, screenMaterial } from "./ground.js";
import { ball, brick, crossShape, cut, dome, heartShape, lathe, mold, pill, plateShape, post, puff, ring } from "./mold.js";

/* Quality control: a hospital ward. A heart that beats, blood on the move, and things in glass. */

const MAIN = "#2aa7c9";
const PINK = "#f0455c";
const WHITE = "#f4fbff";
const STEEL = "#a9c2cf";
const DARK = "#17465a";

const tube = (points, r, color, glow = 0) => [new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 24, r, 10), color, [0, 0, 0], [0, 0, 0], 1, glow];

// It has a face. A lifelike heart next to a text about patients looks like an accident.
const heart = mold(() => [
	[puff(heartShape(1), 0.3, 0.4), "#ec4a5e"],
	tube([[-0.05, 0.75, -0.05], [0, 1.3, 0], [0.32, 1.62, 0], [0.72, 1.42, -0.02]], 0.17, "#ff9a9a"),
	tube([[-0.42, 1.0, -0.1], [-0.5, 1.42, -0.05], [-0.86, 1.6, 0]], 0.13, "#3f8fd0"),
	...[-1, 1].flatMap((s) => [
		[cut(plateShape(0.21, 0.34, 0.1), 0.04, 0, 4), "#ffffff", [s * 0.34, 0.2, 0.555], [0, 0, 0], 1, 1.05],
		[ball(0.13, 12, 8), "#ff9a9a", [s * 0.72, -0.1, 0.52], [0, 0, 0], [1.1, 0.7, 0.22]],
	]),
	[ring(0.17, 0.042, Math.PI, 16), "#ffffff", [0, -0.06, 0.555], [0, 0, Math.PI], 1, 1.05],
]);
const plinth = mold(() => [
	[post(1.15, 1.3, 0.24, 36), DARK, [0, 0.12, 0]],
	[ring(1.16, 0.035, Math.PI * 2, 48), MAIN, [0, 0.25, 0], [Math.PI / 2, 0, 0], 1, 2.4],
]);
const cell = mold(() => [[lathe([[0, 0.05], [0.1, 0.055], [0.2, 0.1], [0.28, 0.08], [0.31, 0], [0.28, -0.08], [0.2, -0.1], [0.1, -0.055], [0, -0.05]], 16), "#e8394a"]]);
const whiteCell = mold(() => [[ball(0.2, 12, 9), "#e6f5fb"], ...[0, 1, 2, 3, 4, 5].map((i) => [ball(0.08, 8, 6), "#bfe0ec", [Math.cos(i * 1.05) * 0.16, Math.sin(i * 2.3) * 0.14, Math.sin(i * 1.05) * 0.16]])]);
const capsule = mold(() => [
	[post(0.13, 0.13, 0.24, 16), WHITE, [0, -0.12, 0]],
	[ball(0.13, 14, 10), WHITE, [0, -0.24, 0]],
	[post(0.132, 0.132, 0.24, 16), PINK, [0, 0.12, 0]],
	[ball(0.132, 14, 10), PINK, [0, 0.24, 0]],
]);
const tablet = mold(() => [[post(0.17, 0.17, 0.08, 22), "#cfeaf5"], [brick(0.3, 0.02, 0.03, 0), MAIN, [0, 0.045, 0]]]);
const sign = mold(() => [
	[cut(crossShape(0.42), 0.08, 0.02, 2), PINK, [0, 0, 0], [0, 0, 0], 1, 1.5],
	[ring(0.62, 0.025, Math.PI * 2, 32), MAIN, [0, 0, 0], [0, 0, 0], 1, 2],
]);
const drip = mold(() => [
	[post(0.025, 0.025, 2.4, 8), STEEL, [0, 1.2, 0]],
	[brick(0.7, 0.03, 0.03, 0), STEEL, [0, 2.4, 0]],
	...[0, 1, 2, 3].map((i) => [brick(0.42, 0.04, 0.05, 0), STEEL, [Math.cos(i * 1.57) * 0.2, 0.05, Math.sin(i * 1.57) * 0.2], [0, -i * 1.57, 0]]),
	[pill(0.13, 0.26), PINK, [0.3, 2.05, 0], [0, 0, 0], [1, 1, 0.6], 0.9],
	[pill(0.13, 0.26), "#cfeaf5", [-0.3, 2.05, 0], [0, 0, 0], [1, 1, 0.6]],
	tube([[0.3, 1.8, 0], [0.34, 1.3, 0.1], [0.2, 0.9, 0.2], [0.32, 0.5, 0.25]], 0.012, "#ff8a94", 1),
]);
const cabinet = mold(() => [
	[brick(1.3, 2.3, 0.6, 0.06), "#2b6c86", [0, 1.15, 0]],
	[brick(1.1, 0.95, 0.04, 0), "#0c2c3a", [0, 1.62, 0.3]],
	[brick(1.1, 0.02, 0.05, 0), MAIN, [0, 1.08, 0.31], [0, 0, 0], 1, 1.6],
	...[-0.36, -0.12, 0.12, 0.36].map((x, i) => [post(0.075, 0.075, 0.3 + (i % 2) * 0.12, 10), ["#cfeaf5", PINK, WHITE, MAIN][i], [x, 1.3 + (i % 2) * 0.06, 0.3], [0, 0, 0], 1, i % 2 ? 1 : 0]),
	[cut(crossShape(0.15), 0.02, 0, 2), PINK, [0, 0.62, 0.32], [0, 0, 0], 1, 1.7],
]);
const bed = mold(() => [
	[brick(2.6, 0.12, 1.1, 0.04), STEEL, [0, 0.55, 0]],
	[brick(2.5, 0.2, 1, 0.09), WHITE, [0, 0.72, 0]],
	[brick(0.5, 0.16, 0.76, 0.07), "#ffffff", [-0.92, 0.88, 0]],
	[brick(1.5, 0.08, 1.06, 0.035), "#5cc0d8", [0.5, 0.82, 0]],
	[brick(0.08, 0.95, 1.1, 0.03), STEEL, [-1.3, 0.82, 0]],
	...[[-1.15, -0.45], [-1.15, 0.45], [1.15, -0.45], [1.15, 0.45]].map(([x, z]) => [post(0.035, 0.035, 0.5, 8), STEEL, [x, 0.27, z]]),
]);
const rack = mold(() => [
	[brick(3, 0.14, 0.9, 0.05), "#3a8099", [0, 0.32, 0]],
	[brick(3, 0.1, 0.9, 0.04), "#3a8099", [0, 1.3, 0]],
	...[-1.42, 1.42].map((x) => [brick(0.12, 1.4, 0.8, 0.04), "#5aa5bd", [x, 0.72, 0]]),
]);
const liquid = (color) => mold(() => [[post(0.2, 0.2, 1, 18), color, [0, 0.5, 0], [0, 0, 0], 1, 1.1], [ball(0.2, 16, 8), color, [0, 0, 0], [0, 0, 0], 1, 1.1]]);
const microscope = mold(() => [
	[brick(1.5, 0.2, 1.1, 0.07), "#f4fbff", [0, 0.12, 0]],
	[brick(0.34, 1.75, 0.46, 0.1), "#f4fbff", [0.5, 1.05, 0], [0, 0, 0.1]],
	[brick(1, 0.1, 0.9, 0.03), "#2b6c86", [-0.12, 0.85, 0]],
	[brick(0.5, 0.02, 0.3, 0), PINK, [-0.25, 0.92, 0], [0, 0, 0], 1, 1.6],
	[post(0.19, 0.19, 1.05, 22), "#5aa5bd", [-0.24, 1.92, 0], [0, 0, 0.25]],
	[post(0.14, 0.22, 0.24, 22), "#17465a", [-0.4, 2.5, 0], [0, 0, 0.25]],
	[post(0.2, 0.09, 0.3, 18), STEEL, [-0.1, 1.28, 0], [0, 0, 0.25]],
	[post(0.06, 0.05, 0.26, 12), STEEL, [-0.05, 1.05, 0], [0, 0, 0.1]],
	[post(0.2, 0.2, 0.66, 20), MAIN, [0.56, 0.78, 0], [Math.PI / 2, 0, 0]],
	[post(0.12, 0.12, 0.05, 20), WHITE, [-0.24, 0.26, 0], [0, 0, 0], 1, 1.05],
]);
const bottle = mold(() => [
	[post(0.72, 0.72, 1.5, 32), "#f5a623", [0, 0.85, 0]],
	[post(0.74, 0.74, 0.72, 32), WHITE, [0, 0.85, 0]],
	[cut(crossShape(0.22), 0.03, 0, 2), PINK, [0, 0.85, 0.74], [0, 0, 0], 1, 1.6],
	[post(0.62, 0.72, 0.14, 32), "#f5a623", [0, 1.66, 0]],
	[post(0.8, 0.8, 0.36, 32), WHITE, [1.15, 0.3, 0.5], [0, 0, Math.PI / 2 - 0.35]],
]);
const syringe = mold(() => [
	[post(0.2, 0.2, 1.2, 20), "#e6f5fb", [0, 0, 0]],
	[post(0.205, 0.205, 0.7, 20), PINK, [0, -0.22, 0], [0, 0, 0], 1, 1],
	[post(0.03, 0.09, 0.2, 12), WHITE, [0, -0.7, 0], [Math.PI, 0, 0]],
	[post(0.014, 0.014, 0.6, 6), STEEL, [0, -1, 0]],
	[brick(0.7, 0.06, 0.24, 0.02), WHITE, [0, 0.62, 0]],
	[post(0.05, 0.05, 0.7, 10), STEEL, [0, 0.95, 0]],
	[post(0.2, 0.2, 0.06, 18), WHITE, [0, 1.3, 0]],
]);

const beatAt = (clock) => {
	const t = (clock * 0.95) % 1;
	return Math.exp(-(((t - 0.12) / 0.07) ** 2)) + 0.6 * Math.exp(-(((t - 0.34) / 0.08) ** 2));
};

/** A strand of life: two rows of balls with bars between them. */
function helix(kit, spot, { steps = 22, height = 4.4, r = 0.85 } = {}) {
	const ends = [];
	const bars = [];
	for (let i = 0; i < steps; i++) {
		const a = i * 0.42;
		const y = (i / (steps - 1)) * height;
		for (const s of [0, Math.PI]) ends.push({ x: Math.cos(a + s) * r, y, z: Math.sin(a + s) * r, color: s ? "#ff7a7f" : "#46b8dc" });
		bars.push({ x: 0, y, z: 0, ry: -a });
	}
	const strand = new Group();
	spot.add(strand);
	kit.shop.plant(strand, mold([[ball(0.15, 14, 10), "#ffffff"]]), ends);
	kit.shop.plant(strand, mold([[brick(r, 0.05, 0.05, 0), "#46b8dc", [r / 2, 0, 0], [0, 0, 0], 1, 1.3], [brick(r, 0.05, 0.05, 0), "#ff7a7f", [-r / 2, 0, 0], [0, 0, 0], 1, 1.3]]), bars);
	return strand;
}

/** A monitor on a stand with a heartbeat on it. */
function monitor(kit, spot, w = 2.7, h = 1.6) {
	const holder = new Group();
	spot.add(holder);
	kit.shop.put(holder, mold([
		[brick(w + 0.24, h + 0.24, 0.2, 0.09), WHITE, [0, 0, -0.12]],
		[brick(w + 0.04, 0.05, 0.06, 0), PINK, [0, -h / 2 - 0.06, 0], [0, 0, 0], 1, 1.6],
	]));
	const material = screenMaterial("beat", kit.color.set("#4dffc4").clone());
	const face = new Mesh(new PlaneGeometry(w, h), material);
	holder.add(face);
	return { holder, face, tick: (clock) => (material.uniforms.time.value = clock) };
}

const heroes = [
	function theHeart(kit, spot) {
		kit.shop.put(spot, plinth);
		const organ = kit.shop.put(spot, heart, 0, 2, 0);
		const flow = kit.shop.plant(spot, cell, Array.from({ length: 12 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			const beat = beatAt(clock);
			organ.scale.set(1 + beat * 0.09, 1 + beat * 0.07, 1 + beat * 0.12);
			organ.rotation.y = Math.sin(clock * 0.5) * 0.5;
			flow.spots.forEach((s, i) => {
				const a = clock * 0.5 + (i / 12) * Math.PI * 2;
				// The ring is tilted: low in front, high at the back. Nothing passes in front of the face.
				flow.move(i, { x: Math.cos(a) * 2, y: 1.95 - Math.sin(a) * 1.05, z: Math.sin(a) * 1.35, rx: a * 2, ry: a, s: 0.62 });
			});
			flow.done();
		};
	},
	function dna(kit, spot) {
		kit.shop.put(spot, plinth, 0, 0, 0, 0, 0.9);
		const strand = helix(kit, spot, { height: 3.7, steps: 19 });
		strand.position.y = 0.5;
		return (clock) => (strand.rotation.y = clock * 0.6);
	},
	function vitals(kit, spot) {
		const { holder, tick } = monitor(kit, spot);
		holder.position.set(0, 2, 0);
		kit.shop.put(spot, mold([[post(0.06, 0.06, 1.3, 10), STEEL, [0, 0.65, -0.1]], [post(0.55, 0.65, 0.1, 24), STEEL, [0, 0.05, -0.1]]]));
		kit.shop.put(spot, bed, 0.2, 0, 1.55, 0.12, 0.8);
		return (clock) => {
			tick(clock);
			holder.rotation.y = Math.sin(clock * 0.4) * 0.14;
		};
	},
	function tubes(kit, spot) {
		kit.shop.put(spot, rack, 0, 0, 0, 0, 1);
		const glass = new Group();
		spot.add(glass);
		const shell = kit.pane(mold([[post(0.25, 0.25, 1.7, 20, true), "#ffffff", [0, 0.85, 0]], [ball(0.25, 18, 10), "#ffffff"]]), [-0.96, -0.32, 0.32, 0.96].map((x) => ({ x, y: 0.42, z: 0 })));
		glass.add(...shell);
		const levels = [PINK, MAIN, "#ffb14d", "#4aa0f0"].map((color, i) => kit.shop.put(spot, liquid(color), -0.96 + i * 0.64, 0.42, 0));
		const bubbles = kit.shop.plant(spot, mold([[ball(0.045, 8, 6), "#ffffff", [0, 0, 0], [0, 0, 0], 1, 0.95]]), Array.from({ length: 12 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			levels.forEach((l, i) => (l.scale.y = 0.75 + Math.sin(clock * 0.8 + i * 1.6) * 0.3));
			bubbles.spots.forEach((b, i) => {
				const t = (clock * 0.35 + i * 0.27) % 1;
				bubbles.move(i, { x: -0.96 + (i % 4) * 0.64 + Math.sin(i * 7 + t * 9) * 0.07, y: 1.5 + t * 1.6, z: 0, s: 1.3 * Math.sin(t * Math.PI) });
			});
			bubbles.done();
		};
	},
	function scope(kit, spot) {
		const device = kit.shop.put(spot, microscope, 0, 0, 0, 0.4, 1.15);
		const slide = kit.shop.plant(spot, whiteCell, [{ x: -1.7, y: 1.6, z: 0.2, s: 1.6 }, { x: 1.6, y: 2.5, z: -0.2, s: 1.2 }]);
		const red = kit.shop.plant(spot, cell, [{ x: -1.5, y: 2.6, z: 0 }, { x: 1.75, y: 1.3, z: 0.4 }]);
		return (clock) => {
			device.rotation.y = 0.4 + Math.sin(clock * 0.4) * 0.3;
			slide.spots.forEach((s, i) => slide.move(i, { ...s, y: s.y + Math.sin(clock + i * 2) * 0.12, ry: clock * 0.5 }));
			red.spots.forEach((s, i) => red.move(i, { ...s, y: s.y + Math.sin(clock * 0.8 + i * 3) * 0.14, rx: clock * 0.7, rz: clock * 0.3, s: 1.2 }));
			slide.done();
			red.done();
		};
	},
	function pharmacy(kit, spot) {
		kit.shop.put(spot, bottle, -0.3, 0, 0, 0.1, 1.05);
		const needle = kit.shop.put(spot, syringe, 1.35, 2.35, -0.2, 0, 0.95);
		const pills = kit.shop.plant(spot, capsule, Array.from({ length: 9 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		const flat = kit.shop.plant(spot, tablet, [{ x: 0.9, y: 0.05, z: 1.2 }, { x: 0.45, y: 0.05, z: 1.5 }, { x: -1.2, y: 0.05, z: 1.1 }]);
		return (clock) => {
			needle.rotation.z = -0.5 + Math.sin(clock * 0.7) * 0.12;
			needle.position.y = 2.35 + Math.sin(clock * 0.9) * 0.1;
			pills.spots.forEach((_, i) => {
				const t = (clock * 0.16 + i / 9) % 1;
				const a = i * 0.7 + t * 5;
				pills.move(i, { x: -0.3 + Math.cos(a) * (0.25 + t * 1.2), y: 1.7 + Math.sin(t * Math.PI) * 1.35, z: Math.sin(a) * (0.25 + t * 0.9), rx: a * 2, rz: a, s: Math.min(1, Math.sin(t * Math.PI) * 3) });
			});
			pills.done();
			return flat;
		};
	},
];

export const clinic = {
	heroes,

	/** `plain` leaves out whatever flies, for a road with more important things on it. */
	scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded } = kit;
		const cabinets = [];
		const drips = [];
		const beds = [];
		const signs = [];
		const pills = [];
		const gap = dense ? 3.4 : 4.2;
		for (let z = from, n = 0; z > to; z -= gap, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.7 + side * 5);
				const x = side * (clear + 1.7);
				if ((n + (side > 0 ? 1 : 0)) % 3) cabinets.push({ x: x + side * 1.1, z, ry: -side * 0.9, s: 1 + chance * 0.25 });
				else beds.push({ x: x + side * 0.8, z, ry: side * 1.35, s: 1 });
				if (chance > 0.45) drips.push({ x: x - side * 0.5, z: z - 1.5, ry: chance * 5 });
				if (n % 2 === (side > 0 ? 0 : 1)) signs.push({ x: side * (clear + 3.6 + chance * 2), y: 3.3 + chance * 2.4, z: z - 1, ry: -side * 0.7, s: 1.1 + chance * 0.8 });
				pills.push({ x: side * (clear * 0.8 + chance * 2), y: 0.14, z: z - chance * 3, rz: Math.PI / 2, ry: chance * 9, s: 1.05 });
			}
		}
		shop.plant(group, cabinet, cabinets);
		shop.plant(group, bed, beds);
		shop.plant(group, drip, drips);
		const lines = ground(group, "tiles", kit.color.set("#4fd8f0").clone(), { width: 40, length: from - to + (plain ? 0 : 20), z: (from + to) / 2 });
		if (plain) return lines;
		shop.plant(group, sign, signs);
		shop.plant(group, capsule, pills);

		// Blood on its way: a stream of cells that swings through the air on both sides.
		const many = dense ? 32 : 14;
		const length = from - to;
		const stream = shop.plant(group, cell, Array.from({ length: many }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		const guards = shop.plant(group, whiteCell, Array.from({ length: Math.ceil(many / 9) }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		const drift = (planted, speed) => (clock) => {
			const count = planted.spots.length;
			planted.spots.forEach((_, i) => {
				const t = (i / count + clock * speed) % 1;
				const side = i % 2 ? 1 : -1;
				const wide = clear + 0.4 + seeded(i * 3.7) * 1.5;
				planted.move(i, {
					x: side * wide + Math.sin(t * 22 + i) * 0.5,
					y: 2.5 + Math.sin(t * 30 + i * 0.4) * 0.8 + seeded(i * 9) * 1.2,
					z: from - t * length,
					rx: clock * 0.6 + i,
					ry: clock * 0.4 + i * 2,
					s: 0.8 + seeded(i) * 0.7,
				});
			});
			planted.done();
		};
		const moves = [drift(stream, 0.012), drift(guards, 0.009)];
		return (clock) => {
			lines(clock);
			moves.forEach((m) => m(clock));
		};
	},

	/** A capsule that takes its patients seriously. It floats ahead and looks back while somebody reads. */
	guide(kit, group) {
		const spot = kit.shop.put(group, mold([
			[pill(0.22, 0.24, 26), WHITE, [0, 0.42, 0]],
			[post(0.226, 0.226, 0.13, 24), PINK, [0, 0.36, 0]],
			[ball(0.223, 26, 16), PINK, [0, 0.3, 0]],
			// A dark visor with two eyes, and a cross on the back for whoever walks behind it.
			[ball(0.19, 28, 18), "#0c2c3a", [0.075, 0.56, 0], [0, 0, 0], [0.86, 0.66, 0.98]],
			...[-1, 1].map((s) => [cut(plateShape(0.05, 0.085, 0.024), 0.02, 0, 4), "#ffffff", [0.232, 0.565, s * 0.068], [0, Math.PI / 2, 0], 1, 1.25]),
			[cut(crossShape(0.085), 0.02, 0, 2), "#ffffff", [-0.225, 0.3, 0], [0, Math.PI / 2, 0], 1, 1.05],
			...[-1, 1].map((s) => [ball(0.065, 10, 8), "#ff9a9a", [0.02, 0.36, s * 0.29]]),
		]), 0, 0, 0, 0, 1.3);
		return {
			spot,
			update(clock, speed) {
				const bob = 0.12 + Math.sin(clock * 2.4) * 0.05;
				for (const part of spot.children) {
					part.position.y = bob;
					part.rotation.z = -speed * 0.35;
				}
			},
		};
	},
};
export { beatAt, bottle, capsule, cell, heart, helix, microscope, monitor, rack, dome };
