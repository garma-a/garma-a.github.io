/* Where everything stands along the road. z goes down on the way, x is how far the road has moved
   to the side by then, and y is its height: after the elevator it runs through the sky. */

export const STOREY = 4;
const FLOORS = 4;
/** How high the road is after the elevator. */
export const TOP = STOREY * (FLOORS - 1);
/** From one certificate to the next. */
export const SHEET = 5.8;

/* `gate` leads to a stop, see gates.js, and its last frame stands `at` this far in front of it. At a
   large stop the visitor comes to rest between the frames, so nothing is in the way.
   `open` gates leave the view on wide screens free.
   `advice` is how far behind a stop the next highway sign stands. */
export const trail = [
	{ id: "home", z: 3, x: 0, gate: { kind: "square", from: 3, gap: 1.75, count: 7, labels: ["DNS", "TCP", "TLS", "HTTP"] } },
	{ id: "about", z: -25, x: 0, gate: { kind: "square", count: 3, at: 5, name: "Security" } },
	{ id: "languages", z: -61, x: -3, gate: { open: true, kind: "square", trim: "braces", bare: true, count: 4, at: 5, name: "Languages" } },
	{ id: "backend", z: -78, x: -1.4, gate: { open: true, kind: "hexagon", count: 3, at: 5, name: "Backend" } },
	{ id: "data", z: -95, x: -3, gate: { open: true, kind: "ring", count: 4, gap: 1.5, at: 5, name: "Data" } },
	{ id: "frontend", z: -112, x: -1.4, gate: { open: true, kind: "window", trim: "window", count: 3, at: 5, name: "Front end" } },
	{ id: "shipping", z: -130, x: -3, gate: { open: true, kind: "square", trim: "cargo", bare: true, count: 3, at: 5, name: "Shipping" } },
	{ id: "redis", z: -168, x: 2, gate: { kind: "square", count: 4, at: 9.5, name: "Memory ahead" } },
	{ id: "quality", z: -206, x: -2.5, gate: { kind: "plus", trim: "plus", count: 4, name: "Hospital" } },
	{ id: "pupzy", z: -244, x: 2.5, gate: { kind: "house", trim: "house", count: 4, name: "Pupzy" } },
	{ id: "sahsah", z: -282, x: -2, gate: { kind: "pixel", count: 4, name: "Sahsah" } },
	{ id: "opensource", z: -320, x: 2, advice: 17, gate: { kind: "arch", count: 4, name: "Open source" } },
	{ id: "solving", z: -358, x: -2, gate: { kind: "hexagon", count: 4, name: "Problem solving" } },
	{ id: "experience", z: -397, x: 1, gate: { kind: "square", count: 3, name: "Experience", at: 17 } },
	{ id: "certificates", z: -430, x: -1.5, y: TOP, long: SHEET * 11, gate: { kind: "ring", count: 3, name: "Certificates" } },
	{ id: "books", z: -526, x: 1.5, y: TOP, gate: { kind: "arch", count: 3, name: "Books" } },
	{ id: "contact", z: -562, x: 0, y: TOP, end: true, gate: { kind: "square", count: 3, name: "Garma's desk" } },
];
