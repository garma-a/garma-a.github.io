import { get } from "svelte/store";
import { calm } from "../motion.js";

/* Rows that are swiped sideways and always stop with one child in the middle. */

const middle = (element) => element.offsetLeft + element.offsetWidth / 2;

/** How far every child is from the middle, counted in children: 0 is in the middle, 1 is the next one. */
export function distances(row) {
	const center = row.scrollLeft + row.clientWidth / 2;
	const children = [...row.children];
	const gap = children.length > 1 ? middle(children[1]) - middle(children[0]) : row.clientWidth;
	return children.map((child) => (middle(child) - center) / gap);
}

export function nearest(row) {
	const away = distances(row).map(Math.abs);
	return away.indexOf(Math.min(...away));
}

export function slideTo(row, index) {
	const child = row.children[index];
	if (!child) return;
	row.scrollTo({ left: middle(child) - row.clientWidth / 2, behavior: get(calm) ? "instant" : "smooth" });
}
