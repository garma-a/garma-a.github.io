import { MathUtils, Shape, ShapeUtils } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { cut, melt } from "../worlds/mold.js";
import { outlines } from "./outlines.js";

/* The logos of the tools, cut out of thick material. Everybody knows them at a glance, and every
   one of them is a single draw call. */

const reader = new SVGLoader();

/** Drawings count downwards. Turned over, every triangle has to change its direction too. */
function upright(geometry) {
	geometry.scale(1, -1, 1);
	for (const { array } of [geometry.attributes.position, geometry.attributes.normal])
		for (let i = 0; i < array.length; i += 9) for (let k = 0; k < 3; k++) [array[i + 3 + k], array[i + 6 + k]] = [array[i + 6 + k], array[i + 3 + k]];
	return geometry;
}

const shapesOf = (outline) => reader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${outline}"/></svg>`).paths.flatMap((path) => SVGLoader.createShapes(path));

const known = new Map();
/**
 * A logo as one geometry, 1 high or 1 wide, whichever is more, with its middle at 0. It looks toward +z.
 * @param {keyof typeof outlines} name
 */
export function logo(name) {
	if (known.has(name)) return known.get(name);
	const { plate, round, layers } = outlines[name];
	const drawn = layers.map(([color, outline, size = 1]) => ({ color, size, shapes: shapesOf(outline) }));
	const spots = drawn.flatMap(({ shapes }) => shapes.flatMap((shape) => shape.getPoints(3)));
	const [left, right] = [Math.min(...spots.map(({ x }) => x)), Math.max(...spots.map(({ x }) => x))];
	const [top, bottom] = [Math.min(...spots.map(({ y }) => y)), Math.max(...spots.map(({ y }) => y))];
	const scale = 1 / Math.max(right - left, bottom - top);
	const [x, y] = [(left + right) / 2, (top + bottom) / 2];

	const THICK = 0.17;
	const parts = [];
	const add = (shapes, color, from, to, size = 1) => {
		for (const shape of shapes) {
			// A circle made of four curves needs finer steps than an elephant made of a hundred.
			const curves = [shape, ...shape.holes].reduce((sum, { curves }) => sum + curves.length, 0);
			const geometry = upright(cut(shape, 1, 0, MathUtils.clamp(Math.round(170 / curves), 5, 18)));
			parts.push([geometry, color, [-x * scale * size, y * scale * size, (from + to) / 2], [0, 0, 0], [scale * size, scale * size, to - from]]);
		}
	};
	if (plate) {
		// The outer edge of the drawing without its holes, a little further back. Where a hole reaches the edge, a disc does it.
		const disc = new Shape().absarc(x, y, 0.495 / scale, 0, Math.PI * 2);
		const whole = round ? [disc] : drawn[0].shapes.filter((shape) => Math.abs(ShapeUtils.area(shape.getPoints(3))) * scale * scale > 0.02).map((shape) => Object.assign(shape.clone(), { holes: [] }));
		add(whole, plate, -THICK / 2 + 0.012, THICK / 2 - 0.05);
	}
	// Whatever is painted later stands a little further out.
	drawn.forEach(({ shapes, color, size }, i) => add(shapes, color, -THICK / 2 - i * 0.006, THICK / 2 + i * 0.012, size));
	const made = { matte: melt(parts), name: outlines[name].name, wide: (right - left) * scale, high: (bottom - top) * scale };
	known.set(name, made);
	return made;
}
