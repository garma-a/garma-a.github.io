import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { HALF } from "../road.js";
import { mix } from "../palettes.js";
import { screenMaterial } from "./ground.js";
import { ball, brick, cone, cut, dome, lathe, mold, pill, post, ring, starShape } from "./mold.js";
import { pick } from "./city/photographed.js";
import { casts } from "./things/arcade.js";

/* Sahsah: game night on a square, with an ahwa and a stage. */

const MAIN = "#2f7bff";
const PINK = "#f2452f";
const BLUE = "#35cfd8";
const GOLD = "#ffd23c";
const WHITE = "#fff6e0";
const DARK = "#0e1746";

const dots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
const dieOf = (body, dot, glow = 0) =>
	mold(() => [
		[brick(1, 1, 1, 0.16), body],
		...[
			[1, (a, b) => [a, b, 0.5], [Math.PI / 2, 0, 0]],
			[6, (a, b) => [a, b, -0.5], [Math.PI / 2, 0, 0]],
			[2, (a, b) => [0.5, a, b], [0, 0, Math.PI / 2]],
			[5, (a, b) => [-0.5, a, b], [0, 0, Math.PI / 2]],
			[3, (a, b) => [a, 0.5, b], [0, 0, 0]],
			[4, (a, b) => [a, -0.5, b], [0, 0, 0]],
		].flatMap(([n, at, angle]) => dots[n].map(([a, b]) => [post(0.09, 0.09, 0.02, 12), dot, at(a * 0.25, b * 0.25), angle, 1, glow])),
	]);
const die = dieOf(WHITE, PINK);
const darkDie = dieOf("#1f55c4", WHITE, 0.9);

const question = (color, glow) => [
	[ring(0.42, 0.13, Math.PI * 1.35, 22), color, [0, 0.72, 0], [0, 0, -Math.PI * 0.45], 1, glow],
	[pill(0.13, 0.22), color, [0.0, 0.12, 0], [0, 0, 0], 1, glow],
	[ball(0.16), color, [0, -0.38, 0], [0, 0, 0], 1, glow],
];
const mark = mold(() => question(PINK, 1.5));
const block = mold(() => [
	[brick(1, 1, 1, 0.08), "#ffb020"],
	...[[0, 0, 0.51, 0], [0.51, 0, 0, Math.PI / 2], [0, 0, -0.51, Math.PI], [-0.51, 0, 0, -Math.PI / 2]].flatMap(([x, y, z, a]) =>
		question("#fffbe8", 0.95).map(([g, c, [px, py, pz], [, , rz], , glow]) => {
			const shape = g.clone().rotateZ(rz).scale(0.42, 0.42, 0.2).translate(px * 0.42, py * 0.42 - 0.08, pz).rotateY(a);
			return [shape, c, [x, y, z], [0, 0, 0], 1, glow];
		})
	),
	...[-1, 1].flatMap((a) => [-1, 1].map((b) => [ball(0.05, 8, 6), "#fff1c4", [a * 0.38, b * 0.38, 0.5]])),
]);
const coin = mold(() => [
	[post(0.34, 0.34, 0.09, 26), "#f7a81c", [0, 0, 0], [Math.PI / 2, 0, 0], 1, 0.62],
	[ring(0.3, 0.03, Math.PI * 2, 26), "#ffd76a", [0, 0, 0.05], [0, 0, 0], 1, 0.9],
	[ring(0.3, 0.03, Math.PI * 2, 26), "#ffd76a", [0, 0, -0.05], [0, 0, 0], 1, 0.9],
	[cut(starShape(0.17), 0.12, 0, 2), "#ffe9a0", [0, 0, 0], [0, 0, 0], 1, 0.95],
]);
const pawnOf = (color) =>
	mold(() => [
		[lathe([[0, 0], [0.34, 0], [0.36, 0.08], [0.3, 0.16], [0.18, 0.26], [0.13, 0.5], [0.2, 0.58], [0.2, 0.63], [0.1, 0.66]]), color],
		[ball(0.21), color, [0, 0.82, 0]],
	]);
const pawn = pawnOf("#ffffff");
const platform = mold(() => [
	[brick(1, 0.42, 1, 0.06), "#2458c8", [0, 0, 0]],
	[brick(1.04, 0.14, 1.04, 0.05), "#3ecf6a", [0, 0.2, 0]],
	[brick(0.9, 0.03, 0.9, 0), PINK, [0, -0.23, 0], [0, 0, 0], 1, 1.4],
]);
const arch = mold(() => [
	[ring(3.4, 0.06, Math.PI, 40), MAIN, [0, 0, 0], [0, 0, 0], 1, 2.2],
	[ring(3.65, 0.03, Math.PI, 40), PINK, [0, 0, 0], [0, 0, 0], 1, 2.2],
]);
const pad = mold(() => [
	[pill(0.62, 1.5), "#fff6e0", [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.52]],
	[pill(0.42, 0.62), "#fff6e0", [-1.15, -0.55, 0.02], [0, 0, -0.42], [1, 1, 0.62]],
	[pill(0.42, 0.62), "#fff6e0", [1.15, -0.55, 0.02], [0, 0, 0.42], [1, 1, 0.62]],
	[brick(0.62, 0.2, 0.12, 0.03), DARK, [-0.82, 0.14, 0.34]],
	[brick(0.2, 0.62, 0.12, 0.03), DARK, [-0.82, 0.14, 0.34]],
	...[[0.82, 0.38, PINK], [0.82, -0.1, BLUE], [0.58, 0.14, MAIN], [1.06, 0.14, GOLD]].map(([x, y, c]) => [post(0.11, 0.11, 0.1, 18), c, [x, y, 0.35], [Math.PI / 2, 0, 0], 1, 1.8]),
	...[-0.36, 0.36].flatMap((x) => [[post(0.24, 0.24, 0.12, 22), DARK, [x, -0.3, 0.34], [Math.PI / 2, 0, 0]], [dome(0.2), "#1f55c4", [x, -0.3, 0.42], [Math.PI / 2, 0, 0], [1, 0.6, 1]]]),
	[brick(0.36, 0.08, 0.05, 0.02), MAIN, [0, 0.24, 0.35], [0, 0, 0], 1, 2],
	...[-0.95, 0.95].map((x) => [brick(0.62, 0.2, 0.3, 0.07), "#1f55c4", [x, 0.62, -0.05]]),
]);
const cabinet = mold(() => [
	[brick(1.7, 1.5, 1.4, 0.06), "#1f4fb8", [0, 0.75, 0]],
	[brick(1.7, 1.7, 0.7, 0.06), "#1f4fb8", [0, 2.2, -0.32]],
	[brick(1.78, 0.5, 0.95, 0.07), "#f2452f", [0, 3.1, -0.18]],
	[brick(1.56, 0.34, 0.02, 0), "#0a1240", [0, 3.1, 0.31], [0, 0, 0], 1, 1],
	[brick(1.7, 0.12, 0.85, 0.04), "#0e1746", [0, 1.55, 0.36], [0.22, 0, 0]],
	[post(0.03, 0.03, 0.3, 8), WHITE, [-0.45, 1.75, 0.42]],
	[ball(0.1), PINK, [-0.45, 1.94, 0.42], [0, 0, 0], 1, 1.8],
	...[0.1, 0.36, 0.62].map((x, i) => [post(0.085, 0.085, 0.07, 14), [PINK, GOLD, BLUE][i], [x, 1.66, 0.44], [0.22, 0, 0], 1, 1.8]),
	[brick(0.5, 0.62, 0.03, 0), "#0e1746", [0, 0.68, 0.71]],
	...[-0.12, 0.12].map((x) => [brick(0.035, 0.18, 0.03, 0), PINK, [x, 0.78, 0.735], [0, 0, 0], 1, 2]),
	...[-0.86, 0.86].map((x) => [brick(0.02, 2.9, 0.06, 0), PINK, [x, 1.5, -0.3], [0, 0, 0], 1, 1.8]),
]);
const cup = mold(() => [
	[lathe([[0, 0.9], [0.18, 0.95], [0.5, 1.25], [0.68, 1.75], [0.74, 2.3], [0.68, 2.32], [0.6, 1.8], [0, 1.4]], 30), GOLD, [0, 0, 0], [0, 0, 0], 1],
	...[-1, 1].map((s) => [ring(0.34, 0.07, Math.PI * 1.1, 20), GOLD, [s * 0.72, 1.82, 0], [0, 0, s > 0 ? -Math.PI * 0.55 : Math.PI * 0.45]]),
	[post(0.1, 0.16, 0.5, 16), GOLD, [0, 0.72, 0]],
	[post(0.42, 0.5, 0.18, 28), GOLD, [0, 0.42, 0]],
	[brick(1.3, 0.34, 1.1, 0.06), "#1f4fb8", [0, 0.17, 0]],
	[brick(0.9, 0.12, 0.02, 0), PINK, [0, 0.17, 0.56], [0, 0, 0], 1, 1.8],
	[cut(starShape(0.3), 0.08, 0.02, 2), "#fff0cf", [0, 1.84, 0.76], [-0.16, 0, 0], 1, 0.95],
]);
const star = mold(() => [[cut(starShape(0.3), 0.1, 0.03, 2), "#ffe08a", [0, 0, 0], [0, 0, 0], 1, 0.95]]);
const watch = mold(() => [
	[post(1.25, 1.25, 0.36, 48), WHITE, [0, 0, 0], [Math.PI / 2, 0, 0]],
	[ring(1.25, 0.09, Math.PI * 2, 56), PINK, [0, 0, 0.12], [0, 0, 0], 1, 1.6],
	[post(1.12, 1.12, 0.02, 48), "#0e1746", [0, 0, 0.19], [Math.PI / 2, 0, 0]],
	...Array.from({ length: 12 }, (_, i) => [brick(0.05, i % 3 ? 0.12 : 0.22, 0.02, 0), i % 3 ? "#9ff0f2" : PINK, [Math.sin((i / 12) * Math.PI * 2) * 0.94, Math.cos((i / 12) * Math.PI * 2) * 0.94, 0.21], [0, 0, (-i / 12) * Math.PI * 2], 1, 1.4]),
	[post(0.14, 0.14, 0.28, 16), MAIN, [0, 1.42, 0]],
	[post(0.24, 0.24, 0.16, 20), "#1f55c4", [0, 1.6, 0]],
	[post(0.1, 0.1, 0.22, 14), "#1f55c4", [0.92, 1.1, 0], [0, 0, -0.7]],
]);
const hand = mold(() => [[brick(0.07, 0.86, 0.03, 0.01), PINK, [0, 0.36, 0.24], [0, 0, 0], 1, 2.2], [ball(0.1), WHITE, [0, 0, 0.24]]]);

/** Glowing letters for a sign. */
function lettering(text, color) {
	const sheet = document.createElement("canvas");
	sheet.width = 512;
	sheet.height = 128;
	const pen = sheet.getContext("2d");
	pen.font = '600 84px "Space Grotesk", system-ui, sans-serif';
	pen.textAlign = "center";
	pen.fillStyle = color;
	pen.fillText(text, 256, 94);
	const texture = new CanvasTexture(sheet);
	texture.colorSpace = SRGBColorSpace;
	return new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
}

/** The board of the real game: 36 questions, six by six. */
function board(kit, spot) {
	const group = new Group();
	spot.add(group);
	kit.shop.put(group, mold([[brick(3.7, 3, 0.16, 0.08), DARK, [0, 0, -0.12]], [ring(0.12, 0.03), PINK, [0, 1.62, 0], [0, 0, 0], 1, 2]]));
	const spots = [];
	for (let i = 0; i < 36; i++) spots.push({ x: ((i % 6) - 2.5) * 0.58, y: (Math.floor(i / 6) - 2.5) * 0.46, z: 0.03, i, color: ["#f2452f", "#ffd23c", "#3ecf6a", "#35cfd8", "#2f7bff", "#fff6e0"][i % 6] });
	const tiles = kit.shop.plant(group, mold([[brick(0.52, 0.4, 0.09, 0.03), "#ffffff"], [brick(0.52, 0.4, 0.02, 0), "#14245f", [0, 0, -0.06]]]), spots);
	return {
		group,
		tick(clock) {
			spots.forEach((s, i) => {
				const t = (clock * 0.22 + kit.seeded(i * 5.1)) % 1;
				tiles.move(i, { ...s, rx: t < 0.12 ? (t / 0.12) * Math.PI * 2 : 0, z: 0.03 + (t < 0.12 ? Math.sin((t / 0.12) * Math.PI) * 0.35 : 0) });
			});
			tiles.done();
		},
	};
}

const heroes = [
	function machine(kit, spot) {
		const body = kit.shop.put(spot, cabinet, 0, 0, 0, -0.15, 1.05);
		const material = screenMaterial("game", kit.color.set("#3fe0a0").clone());
		const face = new Mesh(new PlaneGeometry(1.36, 1.1), material);
		face.position.set(0, 2.27, 0.06);
		body.add(face);
		const marquee = new Mesh(new PlaneGeometry(1.4, 0.35), lettering("SAHSAH", "#ffd23c"));
		marquee.position.set(0, 3.09, 0.325);
		body.add(marquee);
		const coins = kit.shop.plant(spot, coin, [0, 1, 2].map((i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			material.uniforms.time.value = clock;
			coins.spots.forEach((_, i) => coins.move(i, { x: 1.55 + i * 0.12, y: 0.9 + i * 0.85 + Math.sin(clock * 1.6 + i) * 0.1, z: 0.7, ry: clock * 2 + i }));
			coins.done();
		};
	},
	function dice(kit, spot) {
		const a = kit.shop.put(spot, die, -0.75, 1.3, 0.2, 0, 1.35);
		const b = kit.shop.put(spot, darkDie, 0.95, 2.3, -0.3, 0, 1.1);
		const pieces = kit.shop.plant(spot, pawn, ["#f2452f", "#2f7bff", "#3ecf6a"].map((color, i) => ({ x: -0.2 + i * 0.85, z: 1.3 - (i % 2) * 0.35, s: 1.05, color })));
		return (clock) => {
			a.rotation.set(clock * 0.5, clock * 0.7, 0.4);
			a.position.y = 1.55 + Math.sin(clock * 1.2) * 0.22;
			b.rotation.set(clock * -0.4, clock * 0.5, 0.9);
			b.position.y = 2.55 + Math.sin(clock * 1.2 + 2) * 0.2;
			return pieces;
		};
	},
	function questions(kit, spot) {
		const { group, tick } = board(kit, spot);
		group.position.set(0, 2.05, 0);
		const loose = kit.shop.put(spot, mark, 1.9, 1.3, 1.1, 0, 0.8);
		return (clock) => {
			tick(clock);
			group.rotation.y = Math.sin(clock * 0.45) * 0.2;
			loose.rotation.y = clock * 1.1;
			loose.position.y = 1.3 + Math.sin(clock * 1.7) * 0.15;
		};
	},
	function gamepad(kit, spot) {
		const thing = kit.shop.put(spot, pad, 0, 2, 0, 0, 1.05);
		const steps = kit.shop.plant(spot, platform, [-1.5, 0, 1.5].map((x, i) => ({ x, y: 0.35 + i * 0.12, z: 0.7, s: 0.9 })));
		return (clock) => {
			thing.rotation.set(-0.28 + Math.sin(clock * 0.9) * 0.1, Math.sin(clock * 0.6) * 0.45, Math.sin(clock * 0.8) * 0.08);
			thing.position.y = 2.15 + Math.sin(clock * 1.2) * 0.14;
			return steps;
		};
	},
	function trophy(kit, spot) {
		const prize = kit.shop.put(spot, cup, 0, 0, 0, 0, 1.2);
		const stars = kit.shop.plant(spot, star, Array.from({ length: 7 }, (_, i) => ({ x: 0, y: 0, z: 0, i })));
		return (clock) => {
			prize.rotation.y = Math.sin(clock * 0.6) * 0.6;
			stars.spots.forEach((_, i) => {
				const a = clock * 0.7 + (i / 7) * Math.PI * 2;
				stars.move(i, { x: Math.cos(a) * 1.7, y: 2.2 + Math.sin(a * 2) * 0.5, z: Math.sin(a) * 1.2, ry: a, s: 0.9 + Math.sin(clock * 3 + i) * 0.2 });
			});
			stars.done();
		};
	},
	function timer(kit, spot) {
		const clockface = kit.shop.put(spot, watch, 0, 1.75, 0, 0, 1.15);
		const needle = kit.shop.put(clockface, hand);
		const boxes = kit.shop.plant(spot, block, [{ x: -1.75, y: 0.5, z: 0.7, ry: 0.4 }, { x: 1.8, y: 0.5, z: 0.5, ry: -0.3, s: 0.8 }]);
		return (clock) => {
			needle.rotation.z = (-Math.floor(clock * 2) / 30) * Math.PI * 2;
			clockface.rotation.set(0, Math.sin(clock * 0.5) * 0.35, Math.sin(clock * 2) * 0.03);
			return boxes;
		};
	},
];

export const arcade = {
	heroes,

	*scatter(kit, group, { from, to, clear, dense, plain }) {
		const { shop, seeded, rich } = kit;
		const c = casts(rich);
		yield;
		const span = from - to;
		const zMid = (from + to) / 2;
		const mid = (z) => kit.middle?.(z) ?? 0;
		const still = [];
		const put = (cast, spots) => still.push([cast, spots]);
		const narrow = HALF < 3.2;
		const path = narrow ? c.tilesPhone : c.tilesDesk;
		const pathW = narrow ? 6.2 : 9.0;
		const pathX = HALF + 0.42 + pathW / 2;
		for (const side of [-1, 1]) {
			put(path, [{ x: side * pathX, z: zMid, along: kit.road, from, to }]);
		}

		const tables = [];
		const chairs = [];
		const crates = [];
		const lamps = [];
		const once = (list, z, side, extra = {}) => {
			if (z > to && z < from) list.push({ x: side * (clear + (extra.dx ?? 1.3)) + mid(z), z, ry: extra.ry ?? -side * 0.3, s: extra.s ?? 1, y: extra.y, color: extra.color, firm: extra.firm ?? true });
		};

		for (let z = from - 1.4, n = 0; z > to + 0.6; z -= 3.4 + seeded(z * 1.6) * 1.2, n++) {
			for (const side of [-1, 1]) {
				const chance = seeded(z * 2.2 + side * 5);
				if (chance < 0.22) continue;
				const x = side * (clear + 2.15 + chance * (dense ? 1.6 : 1.05));
				if (side < 0 && chance > 0.5) {
					tables.push({ x: x + mid(z), z, ry: chance * 2.4, s: 0.96 + chance * 0.06 });
					chairs.push({ x: x + 0.58 + mid(z), z: z + 0.36, ry: 0.5 + chance, s: 1 });
					if (chance > 0.68) chairs.push({ x: x - 0.55 + mid(z), z: z - 0.4, ry: -0.9 + chance * 0.4, s: 0.97 });
				} else if (chance > 0.34) {
					crates.push({ x: x + mid(z), z: z - 0.15, ry: chance * 2.2, s: 0.92 + chance * 0.1 });
					if (chance > 0.64) crates.push({ x: x + mid(z) + 0.08, z: z - 0.1, y: 0.52, ry: chance * 2.2 + 0.3, s: 0.86 });
				}
				if (n % 2 === (side > 0 ? 0 : 1)) lamps.push({ x: side * (clear + 0.28) + mid(z), z: z - 0.45 });
			}
		}

		const stages = [];
		const wheels = [];
		const prizes = [];
		const galleries = [];
		const teas = [];
		const strings = [];
		const booths = [];
		const tickets = [];
		const generators = [];
		const ferris = [];
		const signs = [];
		const walls = [];
		const houses = [];
		// The first stretch beside the road is what the visitor sees, so the fair stands there.
		once(tickets, from - 2.8, 1, { dx: 1.05, ry: -0.16, s: 1.05 });
		once(booths, from - 3.4, -1, { dx: 1.08, ry: 0.16, s: 1.05 });
		once(wheels, from - 5.8, -1, { dx: 1.18, ry: 0.18 });
		once(galleries, from - 5.2, 1, { dx: 2.15, ry: -0.1, s: 1.04 });
		once(prizes, from - 5.4, -1, { dx: 2.35, ry: 0.08 });
		once(teas, from - 6.2, -1, { dx: 2.25, ry: 0.16 });
		once(generators, from - 2.4, -1, { dx: 2.45, ry: 0.22 });
		once(signs, from - 2.1, 1, { dx: 0.58, ry: -0.1 });
		once(stages, from - 10.6, 1, { dx: 2.55, ry: 0.18, s: 0.92 });
		once(strings, from - 3.8, -1, { dx: 1.85, ry: 0.04 });
		once(strings, from - 8.2, 1, { dx: 1.9, ry: -0.05 });
		once(strings, from - 12.2, -1, { dx: 1.85, ry: 0.03 });
		once(ferris, from - 13.4, -1, { dx: 4.9, ry: 0.06, s: 1 });
		once(booths, from - 12.4, -1, { dx: 1.18, ry: 0.12, s: 0.96 });
		once(galleries, from - 14.6, 1, { dx: 1.22, ry: -0.1, s: 0.94 });
		chairs.push({ x: -1 * (clear + 1.85) + mid(from - 6.0), z: from - 5.85, ry: 0.55, s: 1, firm: true });
		chairs.push({ x: -1 * (clear + 1.55) + mid(from - 6.7), z: from - 6.75, ry: -0.7, s: 0.97, firm: true });
		crates.push({ x: 1 * (clear + 2.15) + mid(from - 3.4), z: from - 3.55, ry: 0.4, s: 0.95, firm: true });
		crates.push({ x: -1 * (clear + 2.2) + mid(from - 4.1), z: from - 4.2, ry: -0.3, s: 0.92, firm: true });
		if (dense) {
			once(teas, from - span * 0.55, -1, { dx: 1.3, ry: 0.2 });
			once(booths, from - span * 0.7, 1, { dx: 1.15, ry: -0.16, s: 0.94 });
		}

		let nHouse = 0;
		for (const side of [-1, 1]) {
			let z = from - 0.4;
			while (z > to + 3) {
				const luck = seeded(z * 2.1 + side * 11);
				const { cast, wide, size, color } = pick(nHouse + (side > 0 ? 1 : 0), luck);
				const midZ = z - wide / 2;
				if (midZ < from && midZ > to) {
					houses.push({ cast, spot: { x: side * (clear + 8.4) + mid(midZ), z: midZ, ry: side > 0 ? -Math.PI / 2 : Math.PI / 2, s: size, color } });
				}
				z -= wide + (luck > 0.72 ? 0.8 : 0.08);
				if (++nHouse > 8) break;
			}
		}
		const byCast = new Map();
		for (const { cast, spot } of houses) {
			if (!byCast.has(cast)) byCast.set(cast, []);
			byCast.get(cast).push(spot);
		}
		for (const [cast, spots] of byCast) put(cast, spots);

		put(c.stage, stages);
		put(c.wheel, wheels);
		put(c.prize, prizes);
		put(c.gallery, galleries);
		put(c.tea, teas);
		put(c.string, strings);
		put(c.booth, booths);
		put(c.ticket, tickets);
		put(c.generator, generators);
		put(c.ferris, ferris);
		put(c.sign, signs);
		put(c.wall, walls);
		put(c.table, tables);
		put(rich ? c.scannedChair : c.chair, chairs);
		put(rich ? c.scannedCrate : c.crate, crates);
		put(c.lamp, lamps);
		if (rich) put(c.scannedTea, teas.map((s) => ({ ...s, x: s.x + (s.x > 0 ? 1.15 : -1.15), ry: (s.ry ?? 0) + 0.35 })));
		yield* shop.spread(group, still, kit.road);
		yield;
		return () => {};
	},

	/** The visitor's own piece. It hops over the board. */
	guide(kit, group) {
		const spot = kit.shop.put(group, mold([
			[lathe([[0, 0], [0.28, 0], [0.3, 0.06], [0.22, 0.14], [0.16, 0.28], [0.18, 0.4], [0.12, 0.46]], 14), PINK, [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.34, 0.28, 0.26, 0.06), mix(PINK, WHITE, 0.12), [0, 0.58, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.26, 0.18, 0.04, 0.012), DARK, [0.16, 0.6, 0], [0, Math.PI / 2, 0], 1, 0, "glass"],
			[brick(0.16, 0.08, 0.02, 0.006), "#7dffd2", [0.185, 0.61, 0], [0, Math.PI / 2, 0], 1, 1.2, "glass"],
			...[-1, 1].map((s) => [ball(0.028, 8, 6), WHITE, [0.19, 0.62, s * 0.045], [0, 0, 0], [0.7, 1.1, 1], 1.3]),
			[brick(0.16, 0.2, 0.12, 0.03), GOLD, [-0.16, 0.58, 0], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.04, 0.08, 0.08, 0.01), DARK, [-0.24, 0.62, 0], [0, 0, 0], 1, 0, "metal"],
			...[-1, 1].flatMap((s) => [
				[post(0.035, 0.04, 0.16, 8), mix(PINK, DARK, 0.15), [0, 0.42, s * 0.2], [0.4, 0, s * 0.5], 1, 0, "plastic"],
				[ball(0.045, 8, 6), WHITE, [0.02, 0.32, s * 0.26], [0, 0, 0], 1, 0, "enamel"],
				[post(0.03, 0.035, 0.14, 8), mix(PINK, DARK, 0.1), [0.02, 0.16, s * 0.1], [0, 0, 0], 1, 0, "plastic"],
				[brick(0.1, 0.04, 0.08, 0.012), DARK, [0.04, 0.04, s * 0.1], [0, 0, 0], 1, 0, "rubber"],
			]),
			[post(0.02, 0.02, 0.08, 6), GOLD, [0.08, 0.74, 0], [0, 0, 0], 1, 0, "gold"],
			[ball(0.03, 6, 5), GOLD, [0.08, 0.8, 0], [0, 0, 0], 1, 0.8, "gold"],
		]), 0, 0, 0, 0, 1.05);
		return {
			spot,
			update(clock, speed) {
				const hop = Math.abs(Math.sin(clock * 7)) * Math.min(1, speed * 1.6);
				spot.position.y = hop * 0.28;
				spot.rotation.z = -speed * 0.2;
				spot.scale.set(0.98 - hop * 0.04, 0.98 + hop * 0.08, 0.98 - hop * 0.04);
			},
		};
	},
};

export { block, coin, cone, die, mark, pad, pawn };
