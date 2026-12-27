/* Where everything stands along the road. z goes down on the way, and x is how far the road has
   moved to the side by then.

   A stop with `steps` is a row of places, `PACE` apart, and the visitor comes to rest in front of
   every one of them. `gate` leads to a stop, see gates.js, and its last frame stands `at` this far
   in front of it. The streets change right behind the gate, and they are laid in pieces of 22,
   so `after` is chosen to end a long stop with a whole piece. */

/** From one step of a stop to the next one. */
export const PACE = 11;

const row = [
	{ id: "home", x: 0, gate: { kind: "street", from: 3, gap: 1.75, count: 7 } },
	{ id: "about", x: 0, after: 28, gate: { kind: "gantry", count: 3, at: 5, name: "About me" } },
	{ id: "experience", x: -2.4, steps: 4, gate: { kind: "gantry", name: "Experience" } },
	{ id: "stack", x: 1.6, after: 33, steps: 5, gate: { kind: "ring", name: "Tech stack" } },
	{ id: "projects", x: 0, after: 44, gate: { kind: "arch", name: "Now: the projects" } },
	{ id: "quality", x: -2.4, steps: 4, gate: { kind: "plus", name: "Lab quality control" } },
	{ id: "pupzy", x: 2.4, after: 33, steps: 4, gate: { kind: "house", name: "Pupzy" } },
	{ id: "sahsah", x: -2, after: 33, steps: 4, gate: { kind: "pixel", name: "Sahsah" } },
	{ id: "redis", x: 2, after: 33, steps: 4, gate: { kind: "gantry", name: "RedisGo" } },
	{ id: "more", x: -1.5, after: 33, gate: { kind: "arch", name: "Open source" } },
	{ id: "education", x: 1.2, gate: { kind: "temple", name: "Education" } },
	{ id: "contact", x: 0, end: true, gate: { kind: "gantry", name: "Contact" } },
];

let z = 3;
export const trail = row.map(({ after = 36, steps = 1, gate, ...stop }, i) => {
	const { long = 0 } = row[i - 1]?.placed ?? {};
	if (i) z -= long + after;
	const placed = { ...stop, z, long: (steps - 1) * PACE, gate: { at: 14.5, count: 3, ...gate } };
	row[i].placed = placed;
	return placed;
});
