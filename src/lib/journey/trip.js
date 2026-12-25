import { writable } from "svelte/store";

/** What this visitor's request did on the way. The last stop prints it as a receipt. */
export const trip = writable({
	pokes: 0,
	commands: 0,
	alarms: 0,
	dogs: 0,
	rounds: 0,
	points: 0,
	merged: false,
	bugs: 0,
	stamps: [],
	books: 0,
});

export const count = (what, by = 1) => trip.update((t) => ({ ...t, [what]: t[what] + by }));
export const note = (change) => trip.update((t) => ({ ...t, ...change }));
