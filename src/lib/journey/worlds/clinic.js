import { CatmullRomCurve3, Group, Mesh, PlaneGeometry, TubeGeometry, Vector3 } from "three";
import { HALF } from "../road.js";
import { mix } from "../palettes.js";
import { screenMaterial } from "./ground.js";
import { ambulance } from "./city/vehicles.js";
import { ball, brick, crossShape, cut, dome, heartShape, lathe, mold, pill, plateShape, post, puff, ring } from "./mold.js";
import { casts, microscope } from "./things/clinic.js";

/* Quality control: the campus of a teaching hospital in the morning. */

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
	[post(0.13, 0.13, 0.24, 16), WHITE, [0, -0.12, 0], [0, 0, 0], 1, 0, "plastic"],
	[ball(0.13, 14, 10), WHITE, [0, -0.24, 0], [0, 0, 0], 1, 0, "plastic"],
	[post(0.132, 0.132, 0.24, 16), PINK, [0, 0.12, 0], [0, 0, 0], 1, 0, "plastic"],
	[ball(0.132, 14, 10), PINK, [0, 0.24, 0], [0, 0, 0], 1, 0, "plastic"],
]);
const tablet = mold(() => [[post(0.17, 0.17, 0.08, 22), "#cfeaf5", [0, 0, 0], [0, 0, 0], 1, 0, "plastic"], [brick(0.3, 0.02, 0.03, 0), MAIN, [0, 0.045, 0], [0, 0, 0], 1, 0, "enamel"]]);
const rack = mold(() => [
	[brick(3, 0.1, 0.85, 0.03), "#3a8099", [0, 0.38, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(3, 0.08, 0.85, 0.03), "#3a8099", [0, 1.28, 0], [0, 0, 0], 1, 0, "metal"],
	...[-1.42, 1.42].map((x) => [brick(0.1, 1.35, 0.78, 0.03), "#5aa5bd", [x, 0.72, 0], [0, 0, 0], 1, 0, "metal"]),
	[brick(2.8, 0.04, 0.7, 0.015), "#2b6c86", [0, 0.86, 0], [0, 0, 0], 1, 0, "metal"],
]);
const liquid = (color) => mold(() => [[post(0.2, 0.2, 1, 18), color, [0, 0.5, 0], [0, 0, 0], 1, 1.1, "glass"], [ball(0.2, 16, 8), color, [0, 0, 0], [0, 0, 0], 1, 1.1, "glass"]]);
const bottle = mold(() => [
	[post(0.7, 0.7, 1.45, 28), "#e0a04a", [0, 0.82, 0], [0, 0, 0], 1, 0, "plastic"],
	[post(0.72, 0.72, 0.62, 28), WHITE, [0, 0.82, 0], [0, 0, 0], 1, 0, "paper"],
	[cut(crossShape(0.2), 0.03, 0, 2), PINK, [0, 0.82, 0.72], [0, 0, 0], 1, 0, "enamel"],
	[post(0.58, 0.7, 0.12, 28), "#e0a04a", [0, 1.6, 0], [0, 0, 0], 1, 0, "plastic"],
	[brick(0.42, 0.22, 0.02, 0), WHITE, [0, 0.82, 0.73], [0, 0, 0], 1, 0, "paper"],
	[post(0.76, 0.76, 0.32, 28), WHITE, [1.12, 0.28, 0.48], [0, 0, Math.PI / 2 - 0.35], 1, 0, "plastic"],
]);
const syringe = mold(() => [
	[post(0.2, 0.2, 1.2, 20), "#e6f5fb", [0, 0, 0], [0, 0, 0], 1, 0, "glass"],
	[post(0.205, 0.205, 0.7, 20), PINK, [0, -0.22, 0], [0, 0, 0], 1, 0, "plastic"],
	[post(0.03, 0.09, 0.2, 12), WHITE, [0, -0.7, 0], [Math.PI, 0, 0], 1, 0, "plastic"],
	[post(0.014, 0.014, 0.6, 6), STEEL, [0, -1, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.7, 0.06, 0.24, 0.02), WHITE, [0, 0.62, 0], [0, 0, 0], 1, 0, "plastic"],
	[post(0.05, 0.05, 0.7, 10), STEEL, [0, 0.95, 0], [0, 0, 0], 1, 0, "metal"],
	[post(0.2, 0.2, 0.06, 18), WHITE, [0, 1.3, 0], [0, 0, 0], 1, 0, "plastic"],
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
		[brick(w + 0.24, h + 0.24, 0.2, 0.09), WHITE, [0, 0, -0.12], [0, 0, 0], 1, 0, "enamel"],
		[brick(w + 0.04, 0.05, 0.06, 0), PINK, [0, -h / 2 - 0.06, 0], [0, 0, 0], 1, 1.6, "glass"],
	]));
	const material = screenMaterial("beat", kit.color.set("#4dffc4").clone());
	const face = new Mesh(new PlaneGeometry(w, h), material);
	holder.add(face);
	return { holder, face, tick: (clock) => (material.uniforms.time.value = clock) };
}

const mid = (kit, z) => kit.middle?.(z) ?? 0;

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
		kit.shop.put(spot, mold([[post(0.06, 0.06, 1.3, 10), STEEL, [0, 0.65, -0.1], [0, 0, 0], 1, 0, "metal"], [post(0.55, 0.65, 0.1, 24), STEEL, [0, 0.05, -0.1], [0, 0, 0], 1, 0, "metal"]]));
		kit.shop.put(spot, casts(true).bed, 0.2, 0, 1.55, 0.12, 0.8);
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
	*scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded, rich, phone } = kit;
		const c = casts(rich);
		yield;
		const span = from - to;
		const zMid = (from + to) / 2;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const pathW = narrow ? 0.9 : 1.7;
		const pathX = HALF + 0.42 + pathW / 2;
		for (const side of [-1, 1]) {
			const path = narrow ? (side < 0 ? c.slabPhoneL : c.slabPhoneR) : side < 0 ? c.slabDeskL : c.slabDeskR;
			put(path, [{ x: side * pathX, z: zMid, along: kit.road, from, to }]);
			put(c.guide, [{ x: side * (pathX - pathW * 0.28), z: zMid, along: kit.road, from, to }]);
		}

		const cabinets = [];
		const drips = [];
		const beds = [];
		const chairs = [];
		const trolleys = [];
		const fridges = [];
		const coolers = [];
		const plants = [];
		const benches = [];
		const ways = [];
		const planters = [];
		const wings = [];
		const walks = [];
		const hospitals = [];
		const helis = [];
		const bays = [];
		const vans = [];
		const clocks = [];
		const sanit = [];
		const racks = [];
		const spins = [];
		const incub = [];
		const bikes = [];

		for (let z = from - 0.8, n = 0; z > to + 0.5; z -= 1.85 + seeded(z * 1.4) * 0.9, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 1.8 + side * 6);
				if (chance < 0.07) continue;
				const x = side * (clear + 0.95 + chance * (dense ? 2.6 : 1.7));
				const spot = { x: x + mid(kit, z), z: z + (chance - 0.5) * 0.7, ry: -side * (0.55 + chance * 0.45), s: 0.92 + chance * 0.16 };
				const kind = seeded(z * 2.7 + side);
				if (kind > 0.7) cabinets.push(spot);
				else if (kind > 0.48) beds.push({ ...spot, ry: side * 1.15, s: 0.88 });
				else if (kind > 0.28) trolleys.push(spot);
				else chairs.push(spot);
				if (chance > 0.38) drips.push({ x: side * (clear + 0.5) + mid(kit, z), z: z - 0.95, ry: chance * 4, s: 0.95 });
				if (rich && chance > 0.5) plants.push({ x: side * (clear + 2.8 + chance) + mid(kit, z), z: z + 0.35, s: 0.9 + chance * 0.2 });
				if (n % 2 === (side > 0 ? 1 : 0) && chance > 0.3) ways.push({ x: side * (clear + 0.22) + mid(kit, z), z: z - 0.35, ry: side > 0 ? Math.PI : 0 });
			}
		}

		const once = (list, z, side, extra = {}) => {
			if (z > to && z < from) list.push({ x: side * (clear + (extra.dx ?? 1.2)) + mid(kit, z), z, ry: extra.ry ?? -side * 0.35, s: extra.s ?? 1, y: extra.y });
		};
		once(hospitals, from - 6.2, 1, { dx: 5.6, ry: -Math.PI / 2, s: 0.9 });
		once(bikes, from - 4.6, 1, { dx: 2.05, ry: -Math.PI / 2 });
		once(hospitals, from - span * 0.82, -1, { dx: 8.4, ry: Math.PI / 2, s: 0.7 });
		once(wings, from - 3.8, -1, { dx: 2.7, ry: Math.PI / 2 });
		once(walks, from - 8.8, -1, { dx: 3.6, ry: 0.08 });
		if (from - 4.8 > to && from - 4.8 < from) bays.push({ x: pathX + mid(kit, from - 4.8), z: from - 4.8, ry: 0, s: 1 });
		once(vans, from - 5.2, 1, { dx: 2.05, ry: 0.08, s: 0.86 });
		once(benches, from - 5.4, 1, { dx: 1.7, ry: -Math.PI / 2 });
		once(helis, from - 3.6, 1, { dx: 0.4, ry: -0.4 });
		once(benches, from - 4.1, -1, { ry: 0.15 });
		once(benches, from - 10.8, 1, { ry: Math.PI - 0.1, dx: 1.4 });
		once(planters, from - 2.8, 1, { dx: 1.7, s: 1.7 });
		once(planters, from - 7.5, -1, { dx: 1.85, s: 1.5 });
		once(planters, from - 15.2, 1, { dx: 1.6, s: 1.8 });
		once(fridges, from - 6.6, -1, { dx: 1.5, ry: 0.4 });
		once(coolers, from - 9.2, 1, { dx: 1.15 });
		once(racks, from - 7.1, -1, { dx: 2.1, ry: 0.5, s: 0.85 });
		once(spins, from - 6.9, -1, { dx: 2.55, y: 0.96 });
		once(incub, from - 14.4, -1, { dx: 1.7, ry: 0.3 });
		if (rich) {
			once(clocks, from - 5.0, -1, { dx: 2.55, y: 2.15, ry: Math.PI / 2 });
			once(sanit, from - 5.2, -1, { dx: 2.5, y: 0, ry: Math.PI / 2 });
		}
		if (dense) {
			once(hospitals, from - span * 0.18, -1, { dx: 9.4, ry: Math.PI / 2, s: 0.72 });
			once(planters, from - 11.4, -1, { dx: 1.9, s: 1.6 });
			once(benches, from - 16.2, -1, { dx: 1.3 });
		}

		put(c.hospital, hospitals);
		put(c.bikeStand, bikes);
		put(c.labWing, wings);
		put(c.walkway, walks);
		put(c.bay, bays);
		put(ambulance, vans);
		put(c.heli, helis);
		put(c.bench, benches);
		put(c.planter, rich ? planters : planters.map((spot) => ({ ...spot, s: 1 })));
		put(c.cabinet, cabinets);
		put(c.bed, beds);
		put(c.drip, drips);
		put(c.wheelchair, chairs);
		put(c.trolley, trolleys);
		put(c.fridge, fridges);
		put(c.cooler, coolers);
		put(c.plant, plants);
		put(c.way, ways);
		put(c.tubeRack, racks);
		put(c.centrifuge, spins);
		put(c.incubator, incub);
		put(c.clock, clocks);
		put(c.sanitiser, sanit);
		yield* shop.spread(group, still, kit.road);
		yield;

		if (plain || phone) return () => {};

		const many = dense ? 18 : 10;
		const length = span;
		const stream = shop.plant(group, cell, Array.from({ length: many }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		const guards = shop.plant(group, whiteCell, Array.from({ length: Math.ceil(many / 8) }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		const drift = (planted, speed) => (clock) => {
			const count = planted.spots.length;
			planted.spots.forEach((_, i) => {
				const t = (i / count + clock * speed) % 1;
				const side = i % 2 ? 1 : -1;
				const wide = clear + 0.4 + seeded(i * 3.7) * 1.5;
				planted.move(i, {
					x: side * wide + Math.sin(t * 22 + i) * 0.5 + mid(kit, from - t * length),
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
			moves.forEach((m) => m(clock));
		};
	},

	/** A capsule that takes its patients seriously. It floats ahead and looks back while somebody reads. */
	guide(kit, group) {
		const spot = kit.shop.put(group, mold([
			[brick(0.36, 0.34, 0.28, 0.06), WHITE, [0, 0.52, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.3, 0.22, 0.04, 0.012), DARK, [0.17, 0.56, 0], [0, Math.PI / 2, 0], 1, 0, "glass"],
			[brick(0.2, 0.1, 0.02, 0.006), "#7dffd2", [0.195, 0.57, 0], [0, Math.PI / 2, 0], 1, 1.15, "glass"],
			...[-1, 1].map((s) => [ball(0.028, 8, 6), WHITE, [0.2, 0.58, s * 0.05], [0, 0, 0], [0.7, 1.15, 1], 1.25]),
			[brick(0.32, 0.28, 0.24, 0.05), mix(WHITE, MAIN, 0.12), [0, 0.22, 0], [0, 0, 0], 1, 0, "enamel"],
			[post(0.05, 0.05, 0.08, 8), STEEL, [0, 0.4, 0], [0, 0, 0], 1, 0, "metal"],
			[cut(crossShape(0.07), 0.02, 0, 2), PINK, [0.17, 0.24, 0], [0, Math.PI / 2, 0], 1, 0, "enamel"],
			[brick(0.16, 0.2, 0.12, 0.03), mix(MAIN, DARK, 0.1), [-0.18, 0.5, 0], [0, 0, 0], 1, 0, "plastic"],
			[brick(0.04, 0.08, 0.08, 0.01), STEEL, [-0.26, 0.54, 0], [0, 0, 0], 1, 0, "metal"],
			[post(0.02, 0.02, 0.1, 6), STEEL, [0.04, 0.74, 0], [0, 0, 0], 1, 0, "metal"],
			[ball(0.028, 6, 5), PINK, [0.04, 0.81, 0], [0, 0, 0], 1, 1.2, "glass"],
			...[-1, 1].flatMap((s) => [
				[post(0.03, 0.035, 0.16, 8), STEEL, [0, 0.4, s * 0.2], [0.25, 0, s * 0.35], 1, 0, "metal"],
				[ball(0.038, 8, 6), WHITE, [0.02, 0.3, s * 0.26], [0, 0, 0], 1, 0, "enamel"],
				[ball(0.022, 6, 5), STEEL, [0, 0.4, s * 0.16], [0, 0, 0], 1, 0, "metal"],
				[post(0.028, 0.032, 0.12, 8), STEEL, [0.02, 0.12, s * 0.08], [0, 0, 0], 1, 0, "metal"],
				[brick(0.1, 0.04, 0.07, 0.01), DARK, [0.04, 0.03, s * 0.08], [0, 0, 0], 1, 0, "rubber"],
			]),
		]), 0, 0, 0, 0, 1.15);
		return {
			spot,
			update(clock, speed) {
				const bob = 0.08 + Math.sin(clock * 2.4) * 0.04;
				spot.position.y = bob;
				spot.rotation.z = -speed * 0.28;
			},
		};
	},
};
export { beatAt, bottle, capsule, cell, heart, helix, microscope, monitor, rack, dome };
