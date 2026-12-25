import { writable } from "svelte/store";

const KEY = "motion";

/**
 * True when the visitor's system asks for less motion and they did not press play here.
 * Things still react in calm mode, but nothing flies: the camera cuts and backgrounds rest.
 */
export const calm = writable(false);

function apply(value) {
	// app-wide CSS reads this class instead of the media query, so pressing play switches it too.
	document.documentElement.classList.toggle("calm", value);
	calm.set(value);
}

/** Reads the system setting and the visitor's earlier choice. Call it once the page has mounted. */
export function readMotion() {
	let chosen = null;
	try {
		chosen = localStorage.getItem(KEY);
	} catch {
		// Storage can be blocked. Then the choice lasts until the page is closed.
	}
	apply(matchMedia("(prefers-reduced-motion: reduce)").matches && chosen !== "full");
}

/** The visitor asked for the full ride. */
export function playFull() {
	try {
		localStorage.setItem(KEY, "full");
	} catch {
		// See above.
	}
	apply(false);
}

/** The visitor wants it calm again. */
export function calmDown() {
	try {
		localStorage.removeItem(KEY);
	} catch {
		// See above.
	}
	apply(true);
}
