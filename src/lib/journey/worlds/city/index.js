import { BufferAttribute, BufferGeometry, Color, Mesh } from "three";
import { mix } from "../../palettes.js";
import { finishOf } from "../paint.js";
import { HALF } from "../../road.js";
import { person } from "../../sets/parts/people.js";
import { walker } from "./walkers.js";
import { houseCasts, HOME_TONES } from "./houses.js";
import { carton, cooler, covered, crate, fuse, jersey, pick, sack, shutter, stool, tyre, wallLight } from "./photographed.js";
import { dress, SHOPS as KINDS } from "./shops.js";
import { birds, cars, steam } from "./life.js";
import {
	barrier, bed, boulder, can, chair, column, compost, container, crane, drum, fence, flood,
	forklift, greenhouse, guardHut, hedge, hospital, lighthouse, loft, marquee, nileWall, notice,
	parapet, rug, shed, ticketBooth, tinPlant, tower, tramStop,
} from "./places.js";
import {
	ahwa, bin, bulbs, catSit, catSleep, crates, foldSign, hydrant, koshary,
	lamp, newsstand, planter, pole, postbox, rack, traffic, weed, wirePole,
} from "./street.js";
import { bicycle, car, microbus, scooter, tuktuk } from "./vehicles.js";
import { bench } from "../things/park.js";
import { trees } from "../things/trees.js";

/* The city along the road. One call fills 22 units on both sides. */

// The same trees as in the park, with fewer leaves on phones and weak devices.
const [fullTrees, lightTrees] = [trees(true), trees(false)];

const TONES = {
	home: HOME_TONES,
	about: HOME_TONES,
	contact: HOME_TONES,
	experience: { wall: "#dbb4ac", wall2: "#b394aa", roof: "#5a3a5e", wood: "#8a5a44", accent: "#ffc46b" },
	stack: { wall: "#7a98bc", wall2: "#6a84a4", roof: "#22375a", wood: "#c9774a", accent: "#ff6a5c" },
	projects: { wall: "#74a8b4", wall2: "#6894a0", roof: "#173a47", wood: "#a8744e", accent: "#ff86b8" },
	more: { wall: "#7a90a0", wall2: "#6a7e90", roof: "#1f2d3a", wood: "#8a6a4a", accent: "#3fca5c" },
	education: { wall: "#dcc0a4", wall2: "#c0a8b4", roof: "#6a5478", wood: "#9a6a44", accent: "#ffd98c" },
};

/** Who walks through which street. All of them have a part somewhere else as well, so they are here already. */
const PASSERS = { about: "player1", more: "player2", education: "player4", contact: "nurse" };

const SHOPS = ["cafe", "door", "pharmacy", "books", "garage", "workshop"];
const STYLES = {
	home: ["cairo", "cairo", "cairo", "brick"],
	about: ["cairo", "modern", "cairo"],
	experience: ["modern", "cairo", "modern"],
	stack: ["workshop", "brick", "workshop"],
	projects: ["cairo", "modern", "cairo"],
	more: ["brick", "cairo", "modern"],
	education: ["nubian", "nubian", "cairo"],
	contact: ["cairo", "cairo", "brick"],
};

const HOUSE_OF = {
	nubian: "nubianHouse",
	workshop: "workshopHouse",
	modern: "modernHouse",
	brick: "brickHouse",
	cafe: "cairoCafe",
	pharmacy: "cairoPharmacy",
	books: "cairoBooks",
	garage: "cairoGarage",
	door: "cairoDoorHouse",
};

const PAVE = {
	home: "#6468a4",
	about: "#6266a2",
	contact: "#60649e",
	experience: "#b48474",
	stack: "#547098",
	projects: "#4e8486",
	more: "#5e7c6c",
	education: "#8e7aa4",
};

function shade(hex, amount) {
	const c = new Color(hex);
	c.multiplyScalar(1 + amount);
	c.r = Math.min(c.r, 0.86);
	c.g = Math.min(c.g, 0.84);
	c.b = Math.min(c.b, 0.88);
	return `#${c.getHexString()}`;
}

function pave(at, from, to, clear, seeded, tones, pits, rich = true, id = "home") {
	const inner = HALF + 0.32;
	const outer = clear + 3.05;
	const positions = [];
	const normals = [];
	const colors = [];
	const stuff = [];
	const index = [];
	const cracks = [];
	const stone = finishOf("hewn");
	const metal = finishOf("metal");
	const base = "#8d8680";
	const joint = shade(mix(base, "#5c564e", 0.4), -0.08);
	const kerb = shade("#9a9288", -0.04);
	const drain = shade("#4a4640", -0.06);
	const border = shade("#7a746c", -0.06);
	const cobble = shade("#6e6860", -0.04);
	const push = (x, y, z, color, kind, nx, ny, nz) => {
		positions.push(x, y, z);
		normals.push(nx, ny, nz);
		const c = new Color(color);
		colors.push(c.r, c.g, c.b);
		stuff.push(kind, 40, 0, 0);
	};
	const quad = (a, b, c, d, color, kind = stone, want = [0, 1, 0]) => {
		const i = positions.length / 3;
		const ux = b[0] - a[0];
		const uy = b[1] - a[1];
		const uz = b[2] - a[2];
		const vx = c[0] - a[0];
		const vy = c[1] - a[1];
		const vz = c[2] - a[2];
		let nx = uy * vz - uz * vy;
		let ny = uz * vx - ux * vz;
		let nz = ux * vy - uy * vx;
		const flip = nx * want[0] + ny * want[1] + nz * want[2] < 0;
		if (flip) {
			nx = -nx;
			ny = -ny;
			nz = -nz;
		}
		const len = Math.hypot(nx, ny, nz) || 1;
		nx /= len;
		ny /= len;
		nz /= len;
		for (const p of [a, b, c, d]) push(p[0], p[1], p[2], color, kind, nx, ny, nz);
		if (flip) index.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
		else index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
	};
	const place = (side, along, across, y) => {
		const { x, y: ry, turn } = at(along);
		const px = side * across;
		return [x + px * Math.cos(turn), ry + y, along - px * Math.sin(turn)];
	};
	const inPit = (side, z, across) => pits.some((pit) => pit.side === side && Math.abs(pit.z - z) < 0.55 && across > pit.across - 0.5 && across < pit.across + 0.5);
	const tile = rich ? 0.74 : 0.92;
	const gap = rich ? 0.028 : 0.034;
	for (const side of [-1, 1]) {
		// The kerb itself belongs to the road. The pavement starts just outside it.
		quad(place(side, from, inner + 0.36, 0.028), place(side, from, outer, 0.028), place(side, to, inner + 0.36, 0.028), place(side, to, outer, 0.028), joint);
		let z = from;
		let row = 0;
		while (z > to + 0.04) {
			const z1 = Math.max(to, z - tile + gap);
			const shift = row % 2 ? tile * 0.5 : 0;
			let x0 = inner + 0.38 - shift;
			let col = 0;
			while (x0 < outer - 0.04) {
				const x1 = Math.min(outer, x0 + tile - gap);
				const left = Math.max(x0, inner + 0.38);
				if (x1 - left > 0.08) {
					const midZ = (z + z1) / 2;
					const midX = (left + x1) / 2;
					if (!inPit(side, midZ, midX)) {
						const luck = seeded(z * 1.7 + side * 9 + col * 3.1);
						const near = seeded(Math.round(z * 2) * 1.3 + Math.round(midX * 2) * 2.1 + side * 5);
						const step = luck < 0.34 ? -0.08 : luck < 0.68 ? 0 : 0.08;
						const dRow = 8 + Math.floor(seeded(side * 6.1 + from) * 2);
						const dCol = 3 + Math.floor(seeded(side * 3.7 + 1.4) * 2);
						const diamond = ((row === dRow || row === dRow + 1) && (col === dCol || col === dCol + 1))
							|| ((row === dRow + 12 || row === dRow + 13) && (col === dCol + 1 || col === dCol + 2));
						const edge = midX > outer - tile * 0.85;
						const tone = diamond
							? shade(mix(base, "#cfc4b0", 0.18), 0.04)
							: edge
								? border
								: shade(mix(base, "#8a8074", 0.16 + near * 0.1), step * 1.4);
						quad(place(side, z, left, 0.044), place(side, z, x1, 0.044), place(side, z1, left, 0.044), place(side, z1, x1, 0.044), tone);
						if (luck > 0.982 && midX > outer - 0.7) cracks.push({ side, z: midZ, across: midX });
					}
				}
				x0 += tile;
				col++;
			}
			z = z1 - gap;
			row++;
		}
		for (let z = from - 1.2; z > to + 0.8; z -= 5.5) {
			const z0 = z;
			const z1 = z - 0.46;
			for (let across = inner + 0.42; across < outer - 0.12; across += 0.16) {
				const wobble = (seeded(z * 2.2 + across * 5 + side) - 0.5) * 0.03;
				quad(
					place(side, z0, across, 0.058),
					place(side, z0, Math.min(outer - 0.04, across + 0.12), 0.058),
					place(side, z1, across, 0.058),
					place(side, z1, Math.min(outer - 0.04, across + 0.12), 0.058),
					shade(cobble, wobble),
				);
			}
		}
		for (let z = from - 2; z > to; z -= 9) {
			const z0 = z;
			const z1 = z - 0.42;
			const a0 = inner + 0.62;
			const a1 = inner + 1.28;
			const bar = shade(mix(base, "#8a8680", 0.22), 0.02);
			const slot = shade(mix(base, tones.roof, 0.35), -0.06);
			quad(place(side, z0, a0, 0.05), place(side, z0, a1, 0.05), place(side, z0 - 0.035, a0, 0.05), place(side, z0 - 0.035, a1, 0.05), bar, metal);
			quad(place(side, z1 + 0.035, a0, 0.05), place(side, z1 + 0.035, a1, 0.05), place(side, z1, a0, 0.05), place(side, z1, a1, 0.05), bar, metal);
			quad(place(side, z0, a0, 0.05), place(side, z0, a0 + 0.035, 0.05), place(side, z1, a0, 0.05), place(side, z1, a0 + 0.035, 0.05), bar, metal);
			quad(place(side, z0, a1 - 0.035, 0.05), place(side, z0, a1, 0.05), place(side, z1, a1 - 0.035, 0.05), place(side, z1, a1, 0.05), bar, metal);
			const span = a1 - a0 - 0.07;
			for (let s = 0; s < 8; s++) {
				const t0 = a0 + 0.035 + (s / 8) * span;
				const t1 = a0 + 0.035 + ((s + 0.62) / 8) * span;
				quad(place(side, z0 - 0.04, t0, 0.046), place(side, z0 - 0.04, t1, 0.046), place(side, z1 + 0.04, t0, 0.046), place(side, z1 + 0.04, t1, 0.046), slot, metal);
				if (s < 7) {
					const b0 = t1;
					const b1 = a0 + 0.035 + ((s + 1) / 8) * span;
					quad(place(side, z0 - 0.04, b0, 0.052), place(side, z0 - 0.04, b1, 0.052), place(side, z1 + 0.04, b0, 0.052), place(side, z1 + 0.04, b1, 0.052), bar, metal);
				}
			}
		}
		for (const pit of pits.filter((one) => one.side === side)) {
			const rim = border;
			quad(place(side, pit.z + 0.5, pit.across - 0.5, 0.05), place(side, pit.z + 0.5, pit.across + 0.5, 0.05), place(side, pit.z - 0.5, pit.across - 0.5, 0.05), place(side, pit.z - 0.5, pit.across + 0.5, 0.05), rim);
			quad(place(side, pit.z + 0.38, pit.across - 0.38, 0.036), place(side, pit.z + 0.38, pit.across + 0.38, 0.036), place(side, pit.z - 0.38, pit.across - 0.38, 0.036), place(side, pit.z - 0.38, pit.across + 0.38, 0.036), shade(mix("#5a4a38", tones.wall, 0.28), 0.04));
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
	geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
	geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
	geometry.setAttribute("stuff", new BufferAttribute(new Uint8Array(stuff), 4));
	geometry.setIndex(index);
	return { geometry, cracks };
}

/** How high a prop is, for what is put on top of it. */
function tallOf({ matte }) {
	matte.boundingBox ?? matte.computeBoundingBox();
	return matte.boundingBox.max.y;
}

function spotAt(at, side, z, across, extra = {}) {
	const { x, y, turn } = at(z);
	return {
		x: x + side * across * Math.cos(turn),
		y,
		z: z - side * across * Math.sin(turn),
		ry: turn + (side > 0 ? -Math.PI / 2 : Math.PI / 2),
		s: 1,
		...extra,
	};
}

function spotsAlong(kit, at, from, to, side, across, gap, seed, keep = 0.22) {
	const spots = [];
	let z = from - kit.seeded(seed) * gap;
	let n = 0;
	while (z > to) {
		const luck = kit.seeded(z * 1.3 + side * 5 + seed);
		if (luck > keep) {
			spots.push(spotAt(at, side, z, across + (luck - 0.5) * 0.25, {
				ry: at(z).turn + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (luck - 0.5) * 0.2,
				s: 0.92 + luck * 0.18,
				color: mix("#f1ece2", "#d0c8b8", luck),
			}));
		}
		z -= gap * (0.75 + kit.seeded(z + n) * 0.6);
		n++;
	}
	return spots;
}

function houseName(style, shop) {
	if (HOUSE_OF[style] && style !== "cairo") return HOUSE_OF[style];
	return HOUSE_OF[shop] ?? "cairoDoorHouse";
}

function housesAlong(kit, at, from, to, side, clear, id, casts, rich) {
	const tones = TONES[id] ?? HOME_TONES;
	const styles = STYLES[id] ?? STYLES.home;
	const list = [];
	let z = from - 0.35 - kit.seeded(from + side) * 0.4;
	let n = 0;
	let prev = "";
	while (z > to + 2.4) {
		const luck = kit.seeded(z * 2.1 + side * 11);
		let style = styles[Math.floor(kit.seeded(z + 13) * styles.length)];
		// Most houses are photographed. Workshops, Nubian houses and here and there a shop are not.
		if (!["workshop", "nubian"].includes(style) && (n % 3 !== 1 || id === "home")) {
			const { cast, wide, size, color, windows } = pick(n + (side > 0 ? 1 : 0), luck);
			const mid = z - wide / 2;
			// Most windows on the ground floor belong to a shop, and next to each other they are all different.
			const shops = windows.map((x, i) => ({ at: x, luck: kit.seeded(mid * 3.1 + x), kind: Math.abs(Math.floor(mid * 0.37) + i * 3 + (side > 0 ? 4 : 0)) % KINDS.length }));
			list.push({ cast: [cast], spot: spotAt(at, side, mid, clear + 1.75, { s: size, color, shops }), wide, z: mid, gap: 0.06 });
			z -= wide + (luck > 0.7 ? 1.2 : 0.06);
			if (++n > 7) break;
			continue;
		}
		let wide = 3.2 + luck * 1.6;
		let shop = SHOPS[Math.floor(kit.seeded(z + 17) * SHOPS.length)];
		let tall = kit.seeded(z + 7) > 0.5 ? 1 : 0;
		let name = houseName(style, shop);
		if (!rich) {
			const phoneNames = ["cairoCafe", "cairoDoorHouse", "brickHouse", "cairoPharmacy"];
			name = phoneNames[n % phoneNames.length];
			tall = 0;
		}
		let key = `${name}:${tall}`;
		if (key === prev || name === prev.split(":")[0]) {
			tall = tall ? 0 : 1;
			shop = SHOPS[(SHOPS.indexOf(shop) + 1 + n) % SHOPS.length];
			style = styles[(styles.indexOf(style) + 1) % styles.length];
			name = houseName(style, shop);
			wide += 0.45;
			key = `${name}:${tall}`;
		}
		const gap = luck > 0.82 ? 1.05 + luck * 0.7 : 0.16 + luck * 0.28;
		const mid = z - wide / 2;
		list.push({
			cast: casts.pieces(name, rich ? side : -1, rich ? tall : 0),
			spot: spotAt(at, side, mid, clear + 3.8, {
				s: wide / 4.3,
				color: mix("#e7e0d4", tones.wall2, 0.08 + tall * 0.22 + luck * 0.16),
			}),
			wide,
			z: mid,
			gap,
		});
		prev = key;
		z -= wide + gap;
		n++;
		if (n > 7) break;
	}
	return list;
}

function farAlong(kit, at, from, to, side, clear, casts) {
	const list = [];
	let z = from - kit.seeded(from + side * 3);
	while (z > to + 3) {
		const luck = kit.seeded(z * 1.9 + side * 4);
		const wide = 4.2 + luck * 3.2;
		const floors = 4 + Math.floor(luck * 5);
		const mid = z - wide / 2;
		list.push({
			cast: luck > 0.5 ? casts.farBlock : casts.farBlockB,
			spot: spotAt(at, side, mid, clear + 12 + luck * 0.8, { s: 0.85 + luck * 0.35 + floors * 0.04 }),
		});
		z -= wide + 0.35 + luck * 0.8;
	}
	return list;
}

function lampsInPairs(kit, at, from, to, side, clear) {
	const spots = [];
	let z = from - 1.2 - kit.seeded(side + 2) * 1.4;
	while (z > to + 1) {
		const verge = Math.max(clear - 0.18, HALF + 0.7);
		spots.push(spotAt(at, side, z, verge, { s: 0.96 + kit.seeded(z) * 0.08 }));
		if (kit.seeded(z + 4) > 0.35) spots.push(spotAt(at, side, z - 1.35, verge + 0.06, { s: 0.94 + kit.seeded(z + 1) * 0.1 }));
		z -= 7.4 + kit.seeded(z) * 2.2;
	}
	return spots;
}

/** A place next to a house: `x` along its front, `z` toward the street. */
const beside = (spot, x, z, more = {}) => ({
	...more,
	x: spot.x + x * Math.cos(spot.ry) + z * Math.sin(spot.ry),
	y: more.y ?? spot.y,
	z: spot.z - x * Math.sin(spot.ry) + z * Math.cos(spot.ry),
	ry: spot.ry + (more.ry ?? 0),
	s: more.s ?? 1,
});

/** What people put in front of their shop and what they throw away. */
function clutter(kit, row, rich) {
	const list = [];
	for (const { spot } of row) for (const { at: x, luck } of spot.shops ?? []) {
		const dice = (n) => kit.seeded(spot.z * 2.3 + x * 5 + n * 7.7);
		const out = 0.62 + dice(1) * 0.2;
		const left = x + (dice(2) > 0.5 ? 0.95 : -0.95);
		if (dice(3) > 0.35) {
			list.push([crate, [beside(spot, left, out, { ry: Math.PI / 2 + (dice(4) - 0.5) * 0.3 })]]);
			if (dice(5) > 0.4) list.push([crate, [beside(spot, left + 0.05, out, { y: spot.y + 0.44 * 0.85, ry: Math.PI / 2 + (dice(6) - 0.5) * 0.5 })]]);
		} else list.push([stool, [beside(spot, left, out + 0.1, { ry: (dice(7) - 0.5) * 1.6 })]]);
		if (!rich) continue;
		if (dice(8) > 0.45) list.push([carton, [beside(spot, x - (left - x) * 1.18, out - 0.05, { ry: dice(9) * 2 }), beside(spot, x - (left - x) * 1.55, out + 0.12, { ry: dice(10) * 3, s: 0.85 })]]);
		if (dice(11) > 0.62) list.push([sack, [beside(spot, x + 1.5, 0.5, { ry: dice(12) * 6 }), beside(spot, x + 1.85, 0.62, { ry: dice(13) * 6, s: 0.8 })]]);
		if (luck > 0.8) list.push([tyre, [beside(spot, x - 1.45, 0.42, { ry: 0.5 })]]);
	}
	return list;
}

/** Leaves and paper collect along the kerb and the walls, grass grows in the joints. */
function litterAlong(kit, at, from, to, clear, rich) {
	const list = [];
	const gap = rich ? 0.85 : 1.9;
	for (const side of [-1, 1]) for (let z = from; z > to; z -= gap) {
		const dice = (n) => kit.seeded(z * 3.7 + side * 11 + n * 5.3);
		const where = dice(1);
		const i = dice(2) > 0.55 ? 0 : dice(2) > 0.36 ? 3 : dice(2) > 0.2 ? 1 : 2;
		// In the gutter, on the pavement behind the kerb, and at the foot of the houses.
		const [across, y] = where < 0.45 ? [HALF - 0.12 - dice(3) * 0.75, 0.034] : where < 0.72 ? [HALF + 0.55 + dice(3) * 0.8, 0.062] : [clear + 0.9 + dice(3) * 0.7, 0.062];
		const grass = i === 2;
		const spot = spotAt(at, side, z - dice(4) * gap, grass ? (where < 0.6 ? HALF + 0.36 : clear + 1.62) : across, { ry: dice(5) * 6.3 });
		list.push({ i, size: grass ? 0.26 + dice(6) * 0.2 : i === 1 ? 0.42 + dice(6) * 0.2 : 0.6 + dice(6) * 0.7, spot: { ...spot, y: spot.y + (grass ? 0.03 : y) } });
	}
	return list;
}

/** Every so many metres stands a pole with wires, and the wires go on to the next one. */
const SPAN = 11;
function lines(kit, at, from, to, goes, packed) {
	const wires = [];
	const spots = [];
	const poleAt = (z) => {
		const { x, y, turn } = at(z);
		const across = -(HALF + 0.85);
		return { x: x + across * Math.cos(turn), y, z: z - across * Math.sin(turn), ry: turn };
	};
	const end = ({ x, y, z, ry }, reach, high) => [x + reach * Math.cos(ry), y + high, z - reach * Math.sin(ry)];
	for (let z = Math.floor((from - 4) / SPAN) * SPAN + 4; z > to; z -= SPAN) {
		const here = poleAt(z);
		spots.push({ ...here, firm: true });
		// Across the street, to the houses on the other side.
		const over = at(z - 1.4);
		wires.push([end(here, 0.2, 4.7), [over.x + (HALF + 2.9) * Math.cos(over.turn), over.y + 5.3, z - 1.4 - (HALF + 2.9) * Math.sin(over.turn)], 0.42, 0.013]);
		if (!goes && z - SPAN < to) continue;
		const next = poleAt(z - SPAN);
		for (const [reach, high, sag, thick] of [[-0.5, 5.72, 0.34, 0.011], [0.5, 5.72, 0.38, 0.011], [0.12, 5.1, 0.46, 0.013], [0.06, 4.62, 0.6, 0.026]]) wires.push([end(here, reach, high), end(next, reach, high), sag * (0.85 + kit.seeded(z + reach) * 0.3), thick]);
	}
	if (spots.length) packed.push([wirePole, spots]);
	return wires;
}

/** Fills both sides of the road from `from` back to `to`. */
export function* district(kit, group, at, { id, from, to, clear, goes = false }) {
	const rich = kit.rich && !kit.phone;
	const tones = TONES[id] ?? HOME_TONES;
	const casts = houseCasts(rich);
	const pits = [];
	if (id === "home" || id === "education" || id === "projects") {
		for (const side of [-1, 1]) {
			let z = from - 2.2 - kit.seeded(side + 8) * 2;
			let n = 0;
			while (z > to + 1 && n < (rich ? 2 : 1)) {
				pits.push({ side, z, across: clear + 0.35 });
				z -= 9 + kit.seeded(z) * 3;
				n++;
			}
		}
	}
	const paved = pave(at, from, to, clear, kit.seeded, tones, pits, rich, id);
	const floor = new Mesh(paved.geometry, kit.shop.paint);
	floor.receiveShadow = true;
	group.add(floor);
	yield;

	const still = [];
	const putRow = (cast, spots) => spots.length && still.push([cast, spots]);
	/** What makes this part of the city special. Everything else makes room for it. Short parts have no room for any. */
	const landmark = (cast, spots) => from - to > 10 && putRow(cast, spots.map((spot) => ({ ...spot, firm: true })));
	const grass = [];
	for (const side of [-1, 1]) {
		let z = from - 1.4;
		let n = 0;
		while (z > to + 0.6 && n < 3) {
			if (kit.seeded(z * 1.7 + side * 4) > 0.35) {
				grass.push(spotAt(at, side, z, clear + 2.85, { s: 1.05 + kit.seeded(z) * 0.2, ry: kit.seeded(z + 2) * 2 }));
				grass.push(spotAt(at, side, z + 0.35, clear - 0.02, { s: 0.9, ry: 0.6 }));
				n++;
			}
			z -= 3.4 + kit.seeded(z + side) * 1.6;
		}
	}
	putRow(weed, grass);

	for (const side of [-1, 1]) {
		const verge = Math.max(clear - 0.15, HALF + 0.75);
		putRow(lamp, id === "home" ? lampsInPairs(kit, at, from, to, side, clear) : spotsAlong(kit, at, from, to, side, verge, 7.6, 2, 0.18));
		putRow(bin, spotsAlong(kit, at, from, to, side, Math.max(clear - 0.05, HALF + 0.7), 9.2, 6, 0.4));
		if (kit.seeded(from + side) > 0.42) putRow(bench, spotsAlong(kit, at, from, to, side, Math.max(clear - 0.5, HALF + 0.85), 12, 8, 0.2).slice(0, 1));
		if (rich) putRow(planter, spotsAlong(kit, at, from, to, side, Math.max(clear - 0.2, HALF + 0.7), 10, 10, 0.45));
		const wood = rich ? fullTrees : lightTrees;
		if (pits.length) putRow(wood.palm, pits.filter((pit) => pit.side === side).map((pit) => spotAt(at, side, pit.z, pit.across, { s: 1.32 + kit.seeded(pit.z) * 0.22 })));
		if (id === "experience" || id === "more") putRow(wood.ficus, spotsAlong(kit, at, from, to, side, clear + 0.6, 9.5, 14, 0.3).slice(0, rich ? 2 : 1).map((spot) => ({ ...spot, s: spot.s * 1.45, color: undefined })));
		if (rich && kit.seeded(from * side + 3) > 0.55) putRow(hydrant, spotsAlong(kit, at, from, to, side, clear + 0.15, 16, 16, 0.1).slice(0, 1));
		if (rich && kit.seeded(from + side * 2) > 0.58) putRow(postbox, spotsAlong(kit, at, from, to, side, clear + 0.2, 17, 18, 0.1).slice(0, 1));

		const row = housesAlong(kit, at, from, to, side, clear, id, casts, rich);
		for (const one of row) {
			for (const cast of one.cast) still.push([cast, [one.spot]]);
			if (one.gap > 0.9) {
				still.push([bin, [spotAt(at, side, one.z - one.wide / 2 - one.gap / 2, clear + 0.7, { s: 0.9 })]]);
				if (rich) still.push([catSleep, [spotAt(at, side, one.z - one.wide / 2 - one.gap * 0.4, clear + 1.05, { s: 0.95, ry: 0.4 })]]);
			}
			yield;
		}
		for (const one of farAlong(kit, at, from, to, side, clear, casts)) still.push([one.cast, [one.spot]]);
		still.push(...clutter(kit, row, rich));
		if (kit.seeded(from * 1.3 + side) > 0.4) still.push([fuse, [spotAt(at, side, from - 3 - kit.seeded(from + side * 7) * 12, clear + 1.35)]]);
	}

	const mid = (from + to) / 2;
	const here = at(mid);
	if (id === "home" || id === "about" || id === "more") {
		// Somebody left a car under its cover, and work on the street has been going on for a while.
		const across = HALF - 1.05;
		if (HALF > 3) landmark(covered, [{ ...spotAt(at, 1, from - 17.4, across), ry: at(from - 17.4).turn }]);
		if (HALF > 3) putRow(jersey, [0, 1, 2].map((i) => ({ ...spotAt(at, -1, from - 18 - i * 1.7, HALF - 0.62), ry: at(from - 18).turn + Math.PI / 2 + (kit.seeded(i + from) - 0.5) * 0.16 })));
	}
	if (id === "home") {
		landmark(microbus, [{ ...spotAt(at, -1, from - 6.2, clear + 0.95), ry: 0.06, s: 1 }]);
		landmark(ahwa, [spotAt(at, 1, from - 11.2, clear + 0.85, { ry: 0.04 })]);
		landmark(parapet, [spotAt(at, -1, from - 4.1, clear + 0.15, { s: 0.42 })]);
		putRow(catSit, [{ ...spotAt(at, -1, from - 4.1, clear + 0.15), y: 0.32, ry: 0.7 }]);
		landmark(bulbs, [{ x: here.x, y: here.y, z: from - 8.1, ry: 0, s: 1 }]);
		if (rich) landmark(koshary, [spotAt(at, -1, from - 13.1, clear + 0.9, { ry: 0.05 })]);
		if (from > -5) {
			landmark(tower, [{ x: here.x - clear - 13, y: 0, z: to - 10, s: 1.4 }]);
		}
	}
	if (id === "about") {
		landmark(barrier, [spotAt(at, -1, from - 3.2, clear + 1.3, { ry: 0.04, s: 0.72 })]);
		landmark(guardHut, [spotAt(at, 1, from - 6.4, clear + 0.4, { ry: -Math.PI / 2 })]);
		landmark(hedge, [spotAt(at, -1, from - 5.2, clear + 0.2), spotAt(at, -1, from - 7.1, clear + 0.25, { s: 0.92 })]);
		landmark(flood, [spotAt(at, 1, from - 4.4, clear + 0.6), spotAt(at, -1, from - 8.8, clear + 0.55)]);
		landmark(fence, [spotAt(at, 1, from - 9.5, clear + 0.3), spotAt(at, -1, from - 10.2, clear + 0.3)]);
		landmark(notice, [spotAt(at, -1, from - 3.8, clear + 0.15)]);
		landmark(traffic, [spotAt(at, 1, from - 2.4, clear + 0.15)]);
		landmark(pole, [spotAt(at, -1, from - 13, clear + 0.45)]);
	}
	if (id === "experience") {
		landmark(scooter, [spotAt(at, 1, from - 5.5, clear + 0.55, { ry: 0.05 })]);
		landmark(bicycle, [spotAt(at, -1, from - 7.2, clear + 0.55, { ry: 0.04 })]);
		landmark(rack, [spotAt(at, -1, from - 7.2, clear + 0.35, { ry: 0.02 })]);
		landmark(koshary, [spotAt(at, 1, from - 12.4, clear + 0.9, { ry: -0.04 })]);
		landmark(ahwa, [spotAt(at, -1, from - 9.6, clear + 0.85, { ry: 0.05 })]);
		if (to < -8) landmark(hospital, [spotAt(at, 1, to + 3.2, clear + 1.4)]);
	}
	if (id === "stack") {
		landmark(container, [spotAt(at, 1, from - 5.2, clear + 2.2, { s: 0.85 }), spotAt(at, 1, from - 5.4, clear + 2.3, { y: tallOf(container) * 0.85, s: 0.82, ry: 0.08 })]);
		landmark(container, [spotAt(at, -1, from - 8.4, clear + 2.4, { s: 0.9, color: "#4d74a4" })]);
		landmark(crane, [spotAt(at, -1, from - 4.6, clear + 3.4, { s: 0.92 })]);
		if (rich) landmark(crane, [spotAt(at, 1, from - 11.2, clear + 3.6, { s: 0.88, ry: 0.2 })]);
		landmark(drum, [spotAt(at, 1, from - 7.8, clear + 0.25), spotAt(at, 1, from - 8.5, clear + 0.3, { s: 0.92 })]);
		landmark(forklift, [spotAt(at, -1, from - 10.4, clear + 0.7, { ry: 0.06 })]);
		putRow(crates, spotsAlong(kit, at, from, to, 1, clear + 0.35, 6.5, 30, 0.35));
		landmark(lighthouse, [{ x: here.x + clear + 11, y: 0, z: to - 8, s: 1.1 }]);
		landmark(pole, [spotAt(at, -1, from - 12, clear + 0.5)]);
	}
	if (id === "projects") {
		landmark(marquee, [spotAt(at, -1, from - 6.2, clear + 1.25)]);
		landmark(ticketBooth, [spotAt(at, 1, from - 5.4, clear + 0.2)]);
		landmark(tramStop, [spotAt(at, 1, from - 10.6, clear + 0.2)]);
		landmark(foldSign, [spotAt(at, -1, from - 4.2, clear + 0.15)]);
	}
	if (id === "more") {
		const beds = [];
		for (let row = 0; row < 7; row++) {
			for (let col = 0; col < (rich ? 6 : 4); col++) {
				if (kit.seeded(row * 9 + col * 3 + from) < 0.18) continue;
				beds.push(spotAt(at, row < 4 ? -1 : 1, from - 2.4 - col * 1.7 - kit.seeded(row + col) * 0.2, clear + 0.4 + (row % 4) * 1.35, { s: 0.72 + kit.seeded(row * 2 + col) * 0.2 }));
			}
		}
		putRow(bed, beds);
		landmark(greenhouse, [spotAt(at, 1, from - 8.5, clear + 2.6)]);
		landmark(shed, [spotAt(at, -1, from - 11.2, clear + 1.6)]);
		landmark(can, [spotAt(at, -1, from - 6.4, clear + 0.15)]);
		landmark(compost, [spotAt(at, 1, from - 12.2, clear + 0.8)]);
		putRow(bench, [spotAt(at, 1, from - 4.8, clear - 0.5)]);
	}
	if (id === "education") {
		landmark(nileWall, [spotAt(at, 1, from - 6, clear + 3.4, { s: 1.2 }), spotAt(at, 1, from - 11, clear + 3.5, { s: 1.15 })]);
		landmark(column, [spotAt(at, -1, from - 5.2, clear + 1.8), spotAt(at, -1, from - 8.4, clear + 2.1, { s: 0.92 })]);
		landmark(boulder, [spotAt(at, 1, from - 4.2, clear + 2.2), spotAt(at, -1, from - 12, clear + 2.4, { s: 1.1 })]);
		landmark(chair, [spotAt(at, -1, from - 4.4, clear + 0.2, { ry: 0.06 }), spotAt(at, -1, from - 5.3, clear + 0.25, { ry: -0.05 }), spotAt(at, -1, from - 6.2, clear + 0.18, { ry: 0.04 })]);
	}
	if (id === "contact") {
		landmark(parapet, [spotAt(at, -1, from - 4, clear + 0.2, { s: 1.1 }), spotAt(at, 1, from - 5.2, clear + 0.25, { s: 1.05 })]);
		putRow(tinPlant, [spotAt(at, -1, from - 3.2, clear + 0.15), spotAt(at, 1, from - 6.8, clear + 0.2, { s: 0.9 })]);
		landmark(rug, [spotAt(at, 1, from - 7.2, clear + 0.85, { ry: 0.2, s: 1 })]);
		landmark(loft, [spotAt(at, 1, from - 9.4, clear + 1.1)]);
		landmark(tower, [{ x: here.x - 5.8, y: 0, z: to - 6, s: 1.15 }]);
		putRow(catSleep, [{ ...spotAt(at, -1, from - 3.4, clear + 0.2), y: 0.58 }]);
		for (const one of farAlong(kit, at, from, to, 1, clear + 1.5, casts)) still.push([one.cast, [{ ...one.spot, y: -1.4 }]]);
	}
	if (rich) {
		if (kit.seeded(from + 9) > 0.4) putRow(newsstand, [spotAt(at, 1, from - 8.6, clear + 0.7, { ry: 0.03 })]);
		if (id !== "home" && kit.seeded(from + 4) > 0.45) putRow(car, [spotAt(at, -1, from - 9.2, clear + 0.95, { ry: 0.05 })]);
		if (id === "home" || id === "projects") landmark(tuktuk, [spotAt(at, 1, from - 13.4, clear + 0.6, { ry: -0.06 })]);
	}

	const packed = [];
	const byCast = new Map();
	for (const [cast, spots] of still) {
		if (!spots.length) continue;
		if (!byCast.has(cast)) {
			byCast.set(cast, []);
			packed.push([cast, byCast.get(cast)]);
		}
		byCast.get(cast).push(...spots);
	}
	const wires = lines(kit, at, from, to, goes, packed);
	const kept = yield* kit.shop.spread(group, packed, at);
	yield;
	// Everything that hangs on the houses, now that it is clear which of them are there.
	const houses = kept.flatMap(([, spots]) => spots.filter((spot) => spot.shops));
	const all = houses.flatMap((spot) => spot.shops.map((one) => ({ ...one, spot })));
	const shut = ({ luck }) => luck < 0.14;
	const coolers = [];
	for (const spot of houses) for (const x of spot.shops.length > 1 ? [-1.29, 1.29] : spot.shops.length ? [0] : []) for (const y of [3.35, 5.95, 8.5]) {
		if (kit.seeded(spot.z * 1.7 + x + y * 3.3) > 0.52) coolers.push(beside(spot, x + 0.02, 0.05, { y: spot.y + y }));
	}
	kit.shop.strew(group, [
		[cooler, coolers],
		[shutter, all.filter(shut).map(({ spot, at: x }) => beside(spot, x, 0.06))],
		[wallLight, rich ? houses.map((spot) => beside(spot, spot.shops.length > 1 ? 0 : 1.29, 0.12, { y: spot.y + 2.42 })) : []],
	]);
	dress(kit, group, { shops: all.filter((one) => !shut(one)), wires, litter: litterAlong(kit, at, from, to, clear, rich) });
	yield;

	const ticks = [];
	if (id === "home" && from > 0) {
		// Garma goes ahead, and somebody else comes the other way.
		const line = [[-0.34, 3.4], [-0.34, 14.6], [0.62, 14.6], [0.62, 3.4]].map(([side, far]) => [at(from - far).x + side * HALF, from - far]);
		ticks.push(walker(kit, group, { who: "garma", line, ahead: 0.6 }));
		yield;
		if (rich) ticks.push(walker(kit, group, { who: "boss2", line, ahead: 16.5 }));
		yield;
	}
	if (rich) {
		const seat = (side, z, across, localX, localZ) => {
			const spot = spotAt(at, side, z, across);
			const c = Math.cos(spot.ry);
			const s = Math.sin(spot.ry);
			return { x: spot.x + localX * c + localZ * s, z: spot.z - localX * s + localZ * c, turn: spot.ry + Math.PI };
		};
		const folk = id === "home" || id === "experience"
			? [
				{ ...seat(id === "home" ? 1 : -1, from - (id === "home" ? 11.2 : 9.6), clear + 0.85, -0.58, 0.12), pose: "sit", who: "player4", seed: 1.2 },
				{ side: -1, who: "finder" },
			]
			: [
				{ ...spotAt(at, -1, from - 5.6, clear + 2.4), pose: "stand", turn: Math.PI * 0.92, who: "player3", seed: 1.6 },
				{ side: 1, who: PASSERS[id] ?? "helper" },
			];
		for (const one of folk) {
			if (one.side) {
				// Between the kerb and the lamps, or next to the kerb where the pavement is full.
				const lane = clear > 6 ? HALF + 0.62 : HALF - 0.75;
				const way = [2.5, 6, 10, 14].filter((far) => from - far > to + 1);
				const row = (list, across) => list.map((far) => [spotAt(at, one.side, from - far, across).x, from - far]);
				if (id !== "stack" && id !== "projects" && way.length > 1) ticks.push(walker(kit, group, { who: one.who, line: [...row(way, lane), ...row(way.toReversed(), lane + 0.45)], ahead: 3 }));
				yield;
				continue;
			}
			const who = person(kit, group, {
				x: one.x, y: one.pose === "sit" ? 0.02 : 0, z: one.z, turn: one.turn ?? one.ry ?? 0, size: 0.92,
				pose: one.pose, who: one.who,
			});
			if (one.pose === "stand") {
				who.arm(who.left, 0.55, 0.85, 0.18);
				who.arm(who.right, 0.35, 0.7, 0.12);
			}
			ticks.push((clock) => who.breathe(clock, one.seed));
			yield;
		}
	}
	ticks.push(birds(kit, group, { x: here.x, z: mid - 2, y: 7.2, n: rich ? 6 : 3 }));
	if (rich) ticks.push(cars(kit, group, { x: here.x + clear + 11, z: mid, span: Math.min(16, from - to) }));
	if (id === "home" || id === "stack") ticks.push(steam(kit, group, [{ x: at(from - 5).x - (clear + 0.9), y: 0.08, z: from - 5 }]));

	return (clock, dt) => ticks.forEach((tick) => tick(clock, dt));
}

export { HOUSES } from "./houses.js";
