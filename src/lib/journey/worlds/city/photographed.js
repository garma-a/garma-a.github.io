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
