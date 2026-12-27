import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, lathe, mold, post, ring } from "../mold.js";

/* A data hall at night: racks, raised floor, cooling, and the things people leave beside the machines. */

export const WALL = "#8d6a84";
export const WALL2 = "#6c4e68";
export const ROOF = "#4a3450";
export const METAL = "#c4b4b6";
export const ACCENT = "#ff6a50";
export const CREAM = "#f1ece2";
export const INK = "#161a24";
export const STEEL = "#b0a0a6";
export const FLOOR = "#3e3348";
export const TILE = "#52445c";
export const CABLE = ["#c45a48", "#c4a05a", "#3a9aa0", "#6a7a9a"];

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const tube = (points, r, color) => [new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 10, r, 5), color, [0, 0, 0], [0, 0, 0], 1, 0, "rubber"];

const rackParts = (rich, open) => {
	const parts = [
		[brick(1.5, 0.08, 1.1, 0.02), mix(INK, WALL2, 0.2), [0, 0.04, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.06, 3.32, 1.1, 0.015), WALL2, [-0.72, 1.7, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.06, 3.32, 1.1, 0.015), WALL2, [0.72, 1.7, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.5, 0.08, 1.1, 0.02), ROOF, [0, 3.36, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.38, 3.2, 0.06, 0.015), mix(WALL2, INK, 0.25), [0, 1.7, -0.5], [0, 0, 0], 1, 0, "plastic"],
		[brick(0.42, 0.08, 0.02, 0), CREAM, [-0.4, 3.22, 0.56], [0, 0, 0], 1, 0, "paper"],
	];
	const doorX = open ? 0.78 : 0;
	const doorTurn = open ? 1.2 : 0;
	const doorZ = open ? 0.28 : 0.56;
	parts.push([brick(0.05, 3.12, 0.04, 0.01), mix(METAL, WALL2, 0.2), [doorX - 0.62, 1.7, doorZ], [0, doorTurn, 0], 1, 0, "metal"]);
	parts.push([brick(0.05, 3.12, 0.04, 0.01), mix(METAL, WALL2, 0.2), [doorX + 0.62, 1.7, doorZ], [0, doorTurn, 0], 1, 0, "metal"]);
	parts.push([brick(1.28, 0.05, 0.04, 0.01), mix(METAL, WALL2, 0.2), [doorX, 3.22, doorZ], [0, doorTurn, 0], 1, 0, "metal"]);
	parts.push([brick(1.28, 0.05, 0.04, 0.01), mix(METAL, WALL2, 0.2), [doorX, 0.18, doorZ], [0, doorTurn, 0], 1, 0, "metal"]);
	parts.push([brick(0.04, 0.16, 0.05, 0.008), ACCENT, [doorX + 0.52, 1.7, doorZ + 0.03], [0, doorTurn, 0], 1, 0, "enamel"]);
	// A warm strip on the door edge, so the rack is not a black shape from the road.
	parts.push([brick(0.028, 3.02, 0.02, 0), "#ffd2a4", [doorX + 0.64, 1.7, doorZ + 0.02], [0, doorTurn, 0], 1, 1.05, "glass"]);
	parts.push([ball(0.028, 6, 4), "#ffe0b4", [doorX + 0.58, 3.08, doorZ + 0.03], [0, doorTurn, 0], 1, 1.25, "glass"]);
	if (rich) {
		for (let i = 0; i < 10; i++) {
			const y = 0.4 + i * 0.28;
			parts.push([brick(1.12, 0.012, 0.015, 0), mix(INK, METAL, 0.25), [doorX, y, doorZ + 0.01], [0, doorTurn, 0], 1, 0, "metal"]);
		}
	}
	for (let i = 0; i < 12; i++) {
		const y = 0.28 + i * 0.25;
		const kind = i % 4;
		if (kind === 0) {
			parts.push([brick(1.22, 0.2, 0.05, 0.01), mix(STEEL, WALL2, 0.25), [0, y, 0.5], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.18, 0.06, 0.04, 0.008), METAL, [-0.38, y, 0.52], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.18, 0.06, 0.04, 0.008), METAL, [0.38, y, 0.52], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.55, 0.04, 0.02, 0), mix(INK, WALL, 0.2), [0, y, 0.52], [0, 0, 0], 1, 0, "metal"]);
		} else if (kind === 1) {
			parts.push([brick(1.22, 0.2, 0.04, 0.01), mix(WALL, STEEL, 0.18), [0, y, 0.5], [0, 0, 0], 1, 0, "enamel"]);
		} else if (kind === 2) {
			parts.push([brick(1.22, 0.2, 0.05, 0.01), mix(METAL, WALL2, 0.2), [0, y, 0.5], [0, 0, 0], 1, 0, "metal"]);
			for (let k = 0; k < (rich ? 8 : 4); k++) {
				const x = -0.48 + k * (rich ? 0.13 : 0.26);
				parts.push([brick(0.06, 0.05, 0.03, 0.006), CABLE[k % 4], [x, y, 0.52], [0, 0, 0], 1, 0, "plastic"]);
			}
		} else {
			parts.push([brick(1.22, 0.2, 0.05, 0.01), mix(WALL2, STEEL, 0.22), [0, y, 0.5], [0, 0, 0], 1, 0, "metal"]);
			parts.push([brick(0.7, 0.03, 0.02, 0), mix(INK, STEEL, 0.3), [0.05, y, 0.52], [0, 0, 0], 1, 0, "metal"]);
		}
		const blink = dice(i * 3.7 + (open ? 2 : 0));
		parts.push([ball(0.018, 6, 4), blink > 0.55 ? ACCENT : mix(ACCENT, CREAM, 0.3), [0.52, y, 0.53], [0, 0, 0], 1, blink > 0.35 ? 1.4 : 0.2, "glass"]);
		parts.push([ball(0.018, 6, 4), blink > 0.7 ? "#e8c48a" : mix(METAL, INK, 0.3), [0.58, y, 0.53], [0, 0, 0], 1, blink > 0.6 ? 1.1 : 0, "glass"]);
		if (rich) parts.push([brick(0.16, 0.035, 0.01, 0), mix(CREAM, METAL, 0.2), [-0.48, y + 0.06, 0.52], [0, 0, 0], 1, 0, "paper"]);
	}
	if (rich) {
		parts.push(tube([[-0.2, 1.55, 0.54], [-0.05, 1.15, 0.72], [0.18, 0.85, 0.58]], 0.012, CABLE[0]));
		parts.push(tube([[0.1, 2.05, 0.54], [0.28, 1.7, 0.78], [0.05, 1.35, 0.56]], 0.012, CABLE[1]));
		parts.push(tube([[-0.35, 2.55, 0.54], [-0.15, 2.2, 0.74], [0.22, 1.9, 0.55]], 0.011, CABLE[2]));
		parts.push(tube([[0.3, 0.8, 0.54], [0.42, 0.45, 0.7], [0.1, 0.28, 0.55]], 0.011, CABLE[3]));
	}
	return parts;
};

const floorStrip = (wide, rich) => {
	const parts = [[brick(wide, 0.05, 22.4, 0.008), "#6a6660", [0, 0.025, 0], [0, 0, 0], 1, 0, "concrete"]];
	const cell = rich ? 0.6 : 0.9;
	const cols = Math.floor((wide - 0.1) / cell);
	const rows = Math.round(22 / cell);
	const deep = 22 / rows;
	const x0 = -((cols - 1) * cell) / 2;
	const z0 = -((rows - 1) * deep) / 2;
	for (let i = 0; i < cols; i++) {
		for (let k = 0; k < rows; k++) {
			const x = x0 + i * cell;
			const z = z0 + k * deep;
			parts.push([brick(cell - 0.04, 0.016, deep - 0.04, 0.004), mix("#8a8680", "#6e6a64", dice(i * 5 + k) * 0.2), [x, 0.055, z], [0, 0, 0], 1, 0, "concrete"]);
			if (rich && (i + k) % 3 === 0) {
				parts.push([brick(0.08, 0.008, 0.08, 0), mix(INK, FLOOR, 0.35), [x - 0.12, 0.066, z], [0, 0, 0], 1, 0, "plastic"]);
				parts.push([brick(0.08, 0.008, 0.08, 0), mix(INK, FLOOR, 0.35), [x + 0.12, 0.066, z + 0.1], [0, 0, 0], 1, 0, "plastic"]);
			}
		}
	}
	parts.push([brick(0.08, 0.012, 22.2, 0), "#c6a43a", [wide / 2 - 0.12, 0.068, 0], [0, 0, 0], 1, 0, "enamel"]);
	parts.push([brick(0.08, 0.012, 22.2, 0), "#c6a43a", [-wide / 2 + 0.12, 0.068, 0], [0, 0, 0], 1, 0, "enamel"]);
	return parts;
};

export const casts = (rich) => ({
	floorDesk: mold(() => floorStrip(1.7, rich)),
	floorPhone: mold(() => floorStrip(0.9, false)),
	rack: mold(() => rackParts(rich, false)),
	rackOpen: mold(() => rackParts(rich, true)),
	cooler: mold(() => [
		[brick(1.2, 2.35, 0.9, 0.04), mix(WALL, STEEL, 0.18), [0, 1.18, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.08, 0.08, 0.06, 0.015), METAL, [0, 2.18, 0.46], [0, 0, 0], 1, 0, "metal"],
		[brick(1.02, 0.55, 0.04, 0.01), mix(WALL2, INK, 0.15), [0, 1.85, 0.46], [0, 0, 0], 1, 0, "enamel"],
		...[-0.32, -0.16, 0, 0.16, 0.32].map((x) => [brick(0.08, 0.42, 0.03, 0.006), mix(INK, STEEL, 0.25), [x, 1.85, 0.49], [0, 0, 0], 1, 0, "metal"]),
		[ring(0.34, 0.025, Math.PI * 2, 16, 6), mix(INK, METAL, 0.2), [0, 1.22, 0.47], [0, 0, 0], 1, 0, "metal"],
		[post(0.05, 0.05, 0.05, 8), STEEL, [0, 1.22, 0.5], [Math.PI / 2, 0, 0], 1, 0, "metal"],
		...[0, 1, 2, 3, 4].map((i) => [brick(0.07, 0.26, 0.016, 0.004), mix(METAL, CREAM, 0.08), [Math.cos(i * 1.256) * 0.14, 1.22 + Math.sin(i * 1.256) * 0.14, 0.5], [0, 0, i * 1.256 + 0.4], 1, 0, "metal"]),
		[brick(0.72, 0.14, 0.04, 0.01), mix(INK, WALL, 0.2), [0, 0.38, 0.47], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.18, 0.08, 0.03, 0.006), CREAM, [-0.28, 0.38, 0.5], [0, 0, 0], 1, 0, "paper"],
		[post(0.04, 0.04, 0.35, 6), mix(STEEL, WALL, 0.2), [0.52, 0.55, 0.2], [0.4, 0, 0.3], 1, 0, "rubber"],
		[ball(0.03, 6, 4), ACCENT, [0.42, 2.08, 0.47], [0, 0, 0], 1, 1.2, "glass"],
		[ball(0.025, 6, 4), "#e8c48a", [0.32, 2.08, 0.47], [0, 0, 0], 1, 0.9, "glass"],
	]),
	pipe: mold(() => [
		[post(0.09, 0.09, 3.4, 8), mix(METAL, WALL, 0.15), [0, 4.55, 0], [0, 0, Math.PI / 2], 1, 0, "metal"],
		[post(0.12, 0.12, 0.1, 8), mix(STEEL, ACCENT, 0.15), [-0.8, 4.55, 0], [0, 0, Math.PI / 2], 1, 0, "metal"],
		[ring(0.11, 0.025, Math.PI * 2, 10, 5), ACCENT, [0.7, 4.55, 0], [0, Math.PI / 2, 0], 1, 0, "enamel"],
		[post(0.04, 0.04, 0.28, 6), METAL, [0.7, 4.35, 0], [0, 0, 0], 1, 0, "metal"],
		[lathe([[0, 0], [0.08, 0], [0.09, 0.04], [0.06, 0.08], [0, 0.08]], 10), CREAM, [0.7, 4.18, 0.08], [Math.PI / 2, 0, 0], 1, 0, "glass"],
		[post(0.012, 0.012, 0.05, 4), INK, [0.7, 4.18, 0.12], [1.1, 0, 0], 1, 0, "metal"],
	]),
	tray: mold(() => [
		[brick(3.6, 0.04, 0.28, 0.01), mix(STEEL, WALL2, 0.2), [0, 4.85, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(3.6, 0.08, 0.03, 0.008), METAL, [0, 4.9, 0.14], [0, 0, 0], 1, 0, "metal"],
		[brick(3.6, 0.08, 0.03, 0.008), METAL, [0, 4.9, -0.14], [0, 0, 0], 1, 0, "metal"],
		[post(0.03, 0.03, 0.7, 6), STEEL, [-1.4, 5.2, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.03, 0.03, 0.7, 6), STEEL, [1.4, 5.2, 0], [0, 0, 0], 1, 0, "metal"],
		...(rich
			? [
					tube([[-1.5, 4.9, 0.04], [-0.4, 4.82, 0.08], [0.8, 4.88, -0.02], [1.5, 4.9, 0.05]], 0.025, CABLE[0]),
					tube([[-1.4, 4.92, -0.05], [0.2, 4.84, -0.08], [1.4, 4.9, -0.03]], 0.022, CABLE[2]),
					tube([[-1.2, 4.88, 0], [0.5, 4.8, 0.06], [1.3, 4.91, 0.02]], 0.02, CABLE[1]),
				]
			: []),
	]),
	beam: mold(() => [
		[brick(0.16, 0.18, 3.2, 0.02), mix(ROOF, WALL2, 0.2), [0, 5.55, 0], [0, 0, 0], 1, 0, "metal"],
		// The thin rail runs between the two posts. A rail along the road would end in the gap to the next beam.
		[brick(0.07, 0.07, 2.9, 0.012), mix(METAL, WALL2, 0.15), [0, 5.72, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.055, 0.07, 5.5, 6), mix(METAL, WALL2, 0.1), [0, 2.75, -1.45], [0, 0, 0], 1, 0, "metal"],
		[post(0.055, 0.07, 5.5, 6), mix(METAL, WALL2, 0.1), [0, 2.75, 1.45], [0, 0, 0], 1, 0, "metal"],
		[brick(0.22, 0.06, 0.22, 0.012), mix(WALL2, INK, 0.1), [0, 0.04, -1.45], [0, 0, 0], 1, 0, "metal"],
		[brick(0.22, 0.06, 0.22, 0.012), mix(WALL2, INK, 0.1), [0, 0.04, 1.45], [0, 0, 0], 1, 0, "metal"],
		[brick(0.55, 0.06, 0.22, 0.015), mix(INK, METAL, 0.15), [0, 5.42, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(0.42, 0.05, 0.16, 0.01), "#ffe2b0", [0, 5.36, 0.46], [0.35, 0, 0], 1, 1.55, "glass"],
		[post(0.32, 0.32, 0.01, 10), "#ffe2b0", [0, 0.07, 0.4], [0, 0, 0], 1, 0.16, "glass"],
	]),
	openTile: mold(() => [
		[brick(0.7, 0.04, 0.7, 0.01), mix(INK, FLOOR, 0.15), [0, 0.02, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.62, 0.03, 0.62, 0.008), mix(WALL2, INK, 0.2), [0.55, 0.08, 0.15], [0.15, 0.4, 0.1], 1, 0, "metal"],
		tube([[-0.15, 0.04, -0.1], [0.05, -0.08, 0.1], [0.2, 0.02, 0.2]], 0.018, CABLE[0]),
		tube([[0.1, 0.04, -0.15], [-0.05, -0.1, 0.05], [-0.2, 0.02, 0.18]], 0.016, CABLE[2]),
		[post(0.04, 0.05, 0.55, 8), METAL, [-0.55, 0.32, 0.35], [0.2, 0, 0.15], 1, 0, "metal"],
		[post(0.12, 0.12, 0.04, 10), mix(INK, METAL, 0.2), [-0.62, 0.08, 0.42], [0, 0, 0], 1, 0, "rubber"],
		[brick(0.16, 0.04, 0.08, 0.01), ACCENT, [-0.48, 0.58, 0.28], [0.2, 0, 0], 1, 0, "enamel"],
	]),
	cart: mold(() => [
		[brick(0.78, 0.08, 0.54, 0.015), mix(WALL, STEEL, 0.12), [0, 0.98, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.74, 0.42, 0.5, 0.02), mix(WALL2, STEEL, 0.1), [0, 0.72, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.7, 0.04, 0.04, 0.008), METAL, [0, 0.82, 0.26], [0, 0, 0], 1, 0, "metal"],
		[brick(0.7, 0.04, 0.04, 0.008), METAL, [0, 0.64, 0.26], [0, 0, 0], 1, 0, "metal"],
		[brick(0.12, 0.03, 0.03, 0.006), ACCENT, [0.22, 0.82, 0.28], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.12, 0.03, 0.03, 0.006), METAL, [0.22, 0.64, 0.28], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.92, 0.05, 0.01), METAL, [-0.34, 0.5, -0.22], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.92, 0.05, 0.01), METAL, [0.34, 0.5, -0.22], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.92, 0.05, 0.01), METAL, [-0.34, 0.5, 0.22], [0, 0, 0], 1, 0, "metal"],
		[brick(0.05, 0.92, 0.05, 0.01), METAL, [0.34, 0.5, 0.22], [0, 0, 0], 1, 0, "metal"],
		[brick(0.42, 0.04, 0.28, 0.01), mix(INK, WALL, 0.2), [0.02, 1.06, -0.04], [-0.2, 0, 0], 1, 0, "plastic"],
		[brick(0.3, 0.2, 0.04, 0.01), mix(INK, CREAM, 0.08), [0.02, 1.2, -0.16], [-0.4, 0, 0], 1, 1.1, "glass"],
		[brick(0.34, 0.025, 0.14, 0.006), mix(WALL2, CREAM, 0.15), [-0.02, 1.04, 0.14], [0, 0.1, 0], 1, 0, "plastic"],
		[brick(0.08, 0.04, 0.22, 0.01), METAL, [0.4, 1.08, 0], [0, 0, 0.4], 1, 0, "metal"],
		...[-0.28, 0.28].flatMap((x) => [-0.2, 0.2].map((z) => [post(0.055, 0.055, 0.04, 8), INK, [x, 0.055, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"])),
	]),
	lamp: mold(() => [
		[brick(0.06, 0.06, 0.04, 0.01), INK, [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
		[ball(0.03, 6, 4), "#ffd2a4", [0, 0, 0.055], [0, 0, 0], 1, 1.4, "glass"],
	]),
	ladder: mold(() => [
		[brick(0.05, 2.4, 0.05, 0.012), mix(ACCENT, "#8a6a62", 0.2), [-0.22, 1.2, 0], [0.12, 0, 0], 1, 0, "enamel"],
		[brick(0.05, 2.4, 0.05, 0.012), mix(ACCENT, "#8a6a62", 0.2), [0.22, 1.2, 0], [0.12, 0, 0], 1, 0, "enamel"],
		...[0.35, 0.75, 1.15, 1.55, 1.95].map((y) => [brick(0.44, 0.04, 0.04, 0.01), METAL, [0, y, 0.04], [0.12, 0, 0], 1, 0, "metal"]),
		[brick(0.5, 0.05, 0.35, 0.012), mix(WALL2, STEEL, 0.1), [0, 0.08, 0.15], [0, 0, 0], 1, 0, "metal"],
	]),
	trolley: mold(() => [
		[brick(0.85, 0.05, 0.55, 0.015), METAL, [0, 0.72, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.85, 0.05, 0.55, 0.015), METAL, [0, 0.38, 0], [0, 0, 0], 1, 0, "metal"],
		[post(0.025, 0.025, 0.7, 6), STEEL, [-0.38, 0.38, -0.22], [0, 0, 0], 1, 0, "metal"],
		[post(0.025, 0.025, 0.7, 6), STEEL, [0.38, 0.38, -0.22], [0, 0, 0], 1, 0, "metal"],
		[brick(0.04, 0.7, 0.04, 0.01), STEEL, [-0.38, 0.55, 0.28], [0.3, 0, 0], 1, 0, "metal"],
		[brick(0.04, 0.7, 0.04, 0.01), STEEL, [0.38, 0.55, 0.28], [0.3, 0, 0], 1, 0, "metal"],
		...[-0.22, 0, 0.22].map((x, i) => [brick(0.18, 0.08, 0.28, 0.015), mix(WALL2, INK, 0.1), [x, 0.8, 0], [0, 0.1 * i, 0], 1, 0, "metal"]),
		...[-0.32, 0.32].flatMap((x) => [-0.2, 0.2].map((z) => [post(0.045, 0.045, 0.035, 8), INK, [x, 0.045, z], [Math.PI / 2, 0, 0], 1, 0, "rubber"])),
	]),
	extinguisher: mold(() => [
		[lathe([[0, 0], [0.09, 0], [0.1, 0.04], [0.1, 0.42], [0.07, 0.48], [0.03, 0.5]], 10), mix(ACCENT, WALL, 0.15), [0, 0.02, 0], [0, 0, 0], 1, 0, "enamel"],
		[post(0.025, 0.025, 0.12, 6), INK, [0, 0.56, 0], [0, 0, 0], 1, 0, "metal"],
		[brick(0.08, 0.03, 0.03, 0.006), INK, [0.04, 0.6, 0], [0, 0, 0.4], 1, 0, "metal"],
		[brick(0.12, 0.08, 0.01, 0), CREAM, [0, 0.28, 0.1], [0, 0, 0], 1, 0, "paper"],
		[brick(0.16, 0.04, 0.12, 0.01), mix(WALL2, STEEL, 0.1), [0, 0.55, -0.08], [0, 0, 0], 1, 0, "metal"],
	]),
	mark: mold(() => [
		[brick(1.4, 0.01, 0.08, 0), mix(ACCENT, CREAM, 0.15), [0, 0.07, 0], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 0.01, 0.7, 0), mix(ACCENT, CREAM, 0.15), [-0.66, 0.07, 0.3], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.08, 0.01, 0.7, 0), mix(ACCENT, CREAM, 0.15), [0.66, 0.07, 0.3], [0, 0, 0], 1, 0, "enamel"],
	]),
});

/** Server rack. Keep 1.5 wide, 3.4 high, 1.1 deep: scenes.js places it beside people. */
export const server = mold(() => rackParts(true, false));
