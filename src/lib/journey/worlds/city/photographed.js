import { brick, mold, scanned } from "../mold.js";

/* Houses that were photographed, see tools/scans. The plain block keeps their place on the street. The
   front is at z = 0, and the walls get the colour of their spot. */

const block = (wide, high) => mold([[brick(wide, high, 5.5, 0.03), "#a8917a", [0, high / 2, -2.75], [0, 0, 0], 1, 0, "plaster"]]);
const SMALLER = 0.86;
/** `windows` says where the windows of the ground floor are, because there a shop fits in. */
const make = (name, wide, high, windows) => ({ wide: wide * SMALLER, cast: scanned(name, block(wide, high), 1), size: SMALLER, windows: windows.map((x) => x * SMALLER) });

const flats = make("flats", 6, 12.7, [-1.5]);
const corner = make("corner", 9, 15.7, [-3, 3]);
const narrow = make("narrow", 3, 15.7, []);
const ORDER = [flats, narrow, corner, flats, corner, narrow];

/** Sand, cream, clay and grey, like the houses of Cairo. */
const WALLS = ["#d9c3a0", "#c79a78", "#cfc6b6", "#b98468", "#e0d2b4", "#a9a294", "#c9ad8a", "#b7a07e"];

/** The nth house of a row, never the same one twice in a row. `luck` is from 0 to 1. */
export function pick(n, luck) {
	const one = ORDER[(n + Math.floor(luck * 3) * 2) % ORDER.length];
	return { ...one, color: WALLS[Math.floor(luck * 97 + n * 3) % WALLS.length] };
}

/* Photographed things that stand around. A plain box keeps their place. */
const thing = (name, [w, h, d], color, finish, size = 1) => scanned(name, mold([[brick(w, h, d, 0.02), color, [0, h / 2, 0], [0, 0, 0], 1, 0, finish]]), size);
export const carton = thing("box", [0.38, 0.34, 0.52], "#a5835c", "wood", 1.15);
export const sack = thing("rubbish", [0.5, 0.55, 0.44], "#23252a", "plastic");
export const crate = thing("crate", [0.52, 0.45, 1.1], "#8a6a45", "wood", 0.85);
export const stool = thing("chair", [0.6, 0.86, 0.6], "#d9d6cc", "plastic", 0.95);
export const fuse = thing("cabinet", [0.92, 1.1, 0.42], "#7d8478", "metal");
export const jersey = thing("barrier", [1.54, 0.8, 0.6], "#b5aea2", "concrete");
export const tyre = thing("tyre", [0.6, 0.6, 0.16], "#1d1e20", "rubber");
export const covered = thing("covered", [1.7, 1.35, 4.3], "#8b9097", "cloth");
/** These hang on a wall, their back at z = 0. */
export const cooler = thing("cooler", [0.8, 0.92, 0.38], "#d5d2c8", "metal", 0.86);
export const shutter = thing("shutter", [2.1, 1.85, 0.3], "#8a8f92", "metal", 1.12);
export const wallLight = thing("walllight", [0.3, 0.5, 0.3], "#33363b", "metal");
