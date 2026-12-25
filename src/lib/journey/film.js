/* Frames in /static/imgs/journey/film, named 000.webp and up. The recorder uses the same numbers. */

/** Frames from one stop to the next. */
export const PER_STOP = 14;
/** Frames from one page of a stop to its next page. */
export const PER_STEP = 4;

/**
 * Which frame belongs to which scroll position.
 * @param {HTMLElement} root The scrolling element whose `[data-stop]` children are the stops.
 * @param {number} height Of the screen.
 * @returns {{y: number, frame: number}[]}
 */
export function marksOf(root, height) {
	const total = Math.max(1, root.offsetHeight - height);
	const marks = [];
	for (const stop of root.querySelectorAll("[data-stop]")) {
		const pages = Number(stop.dataset.steps ?? 1);
		for (let page = 0; page < pages; page++) {
			const last = marks.at(-1);
			marks.push({
				y: last ? Math.min(total, stop.offsetTop + ((stop.offsetHeight - height) * (page + 0.5)) / pages) : 0,
				frame: last ? last.frame + (page ? PER_STEP : PER_STOP) : 0,
			});
		}
	}
	return marks;
}

/** The frame that shows each stop, for pages without any motion. */
export const STILLS = Object.fromEntries(
	["home", "about", "languages", "backend", "data", "frontend", "shipping", "redis", "quality", "pupzy", "sahsah", "opensource", "solving"]
		.map((id, i) => [id, i * PER_STOP])
		.concat([["experience", 182], ["certificates", 208], ["books", 266], ["contact", 280]])
);
export const frameName = (n) => `/imgs/journey/film/${String(n).padStart(3, "0")}.webp`;
