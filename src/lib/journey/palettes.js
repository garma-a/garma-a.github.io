import { hours } from "./hours.js";

/* The colours of every place. A stop, its gate, its card and its buttons all read from the
   same few colours, and the road blends from one place to the next. Projects wear the colours of their real product. */

/**
 * line, second         The two accents of a place: its lamps, its buttons, its signs.
 * metal, dark, frame   Solid things, the ground they stand on, and the gates.
 * glass                Tint of everything clear.
 * card                 The paper of the card.
 * key, on              A button and the words on it.
 * hour                 The time of day, see hours.js.
 * land                 What is far away: 0 is a city, 1 are hills.
 */
const palettes = {
	garma: {
		line: "#ff3d86", second: "#7f63ff", metal: "#3d4d88", dark: "#171f3f", frame: "#3a52b4", glass: "#bccaff",
		card: "#131a38", key: "#6d45f5", on: "#ffffff",
		hour: "bluehour", land: 0,
	},
	stack: {
		line: "#5aa8ff", second: "#ff6a5c", metal: "#3b5f8e", dark: "#14233c", frame: "#3f77bd", glass: "#c4deff",
		card: "#112341", key: "#58a6ff", on: "#04162e",
		hour: "harbour", land: 0,
	},
	projects: {
		line: "#27d6ee", second: "#ff86b8", metal: "#336a7b", dark: "#10272f", frame: "#2f8ba0", glass: "#c6f6ff",
		card: "#0d2832", key: "#27d0e8", on: "#03222a",
		hour: "dusk", land: 0,
	},
	redis: {
		line: "#ff4e3d", second: "#ffb066", metal: "#7a5e92", dark: "#35234a", frame: "#b63a32", glass: "#ffcfc4",
		card: "#2b1114", key: "#d8301f", on: "#ffffff",
		hour: "hall", land: 0,
	},
	clinic: {
		line: "#5ae4ff", second: "#ff7d8e", metal: "#4d92ac", dark: "#123848", frame: "#5cb4cf", glass: "#dcf9ff",
		card: "#0d2f3e", key: "#3fd0ee", on: "#02222c",
		hour: "morning", land: 0.15,
	},
	park: {
		line: "#ff9d6e", second: "#6fe0c0", metal: "#3d7d70", dark: "#17403b", frame: "#c9714c", glass: "#e9fff4",
		card: "#123c38", key: "#f09a6c", on: "#2b1104",
		hour: "late", land: 1,
	},
	arcade: {
		line: "#ffd23c", second: "#3fdce0", metal: "#2f59bd", dark: "#121c52", frame: "#2563d8", glass: "#cfe4ff",
		card: "#101a4d", key: "#ffd23c", on: "#1f1600",
		hour: "fair", land: 0,
	},
	github: {
		line: "#3fca5c", second: "#b083ff", metal: "#465767", dark: "#171e27", frame: "#41586e", glass: "#d7e8f8",
		card: "#0f161e", key: "#2c9a44", on: "#ffffff",
		hour: "overcast", land: 0.75,
	},
	sunset: {
		line: "#ffc46b", second: "#ff7f8f", metal: "#7a5580", dark: "#35203f", frame: "#d9745f", glass: "#ffe3d3",
		card: "#33203f", key: "#ffb562", on: "#2e1503",
		hour: "golden", land: 0,
	},
	dusk: {
		line: "#ffd98c", second: "#f2a0a0", metal: "#76617c", dark: "#2e2339", frame: "#b98a4e", glass: "#fff0d6",
		card: "#2c2338", key: "#ffd27a", on: "#2a1b02",
		hour: "campus", land: 1,
	},
};

/** Who wears what, by the id of the stop. */
const wardrobe = {
	home: "garma", about: "garma", experience: "sunset", stack: "stack", projects: "projects",
	redis: "redis", quality: "clinic", pupzy: "park", sahsah: "arcade",
	more: "github", education: "dusk", contact: "garma",
};
const split = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour between two others. */
export const mix = (a, b, part) => `#${split(a).map((v, i) => Math.round(v + (split(b)[i] - v) * part).toString(16).padStart(2, "0")).join("")}`;
const clear = (hex, alpha) => `rgba(${split(hex)}, ${alpha})`;

/** Paint that has been outside for years: steel is grey first, and only then blue or red. */
const weathered = (hex, part) => {
	const [r, g, b] = split(hex);
	const grey = Math.round(r * 0.3 + g * 0.55 + b * 0.15);
	const tone = `#${[grey + 4, grey + 1, grey - 3].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;
	return mix(hex, tone, part);
};
for (const palette of Object.values(palettes)) {
	Object.assign(palette, hours[palette.hour], {
		light: hours[palette.hour].lamp,
		metal: weathered(palette.metal, 0.78),
		dark: weathered(palette.dark, 0.78),
		frame: weathered(palette.frame, 0.62),
		glass: weathered(palette.glass, 0.6),
	});
}
export const paletteOf = (id) => palettes[wardrobe[id]];

const channel = (value) => {
	const c = value / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lightOf = (hex) => {
	const [r, g, b] = split(hex).map(channel);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [lightOf(a), lightOf(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

/** The same colours for the page, as CSS variables. site.css says what they are for. */
export function styleOf(id) {
	const { card, line, second } = paletteOf(id);
	const paper = mix(card, "#0b0d10", 0.72);
	const ink = "#f3f5f4";
	const dark = "#101410";
	const light = "#ffffff";
	let hot = line;
	const on = contrast(hot, dark) >= contrast(hot, light) ? dark : light;
	for (let i = 0; i < 20 && (contrast(hot, on) < 7 || contrast(hot, paper) < 4.5); i++) {
		hot = mix(hot, on === dark ? light : "#000000", 0.08);
	}
	const vars = {
		night: mix(card, "#000000", 0.45),
		ink,
		soft: "#e6eae8",
		faint: "#c9d0cd",
		hot,
		second,
		light: mix(hot, "#ffffff", 0.28),
		edge: "rgba(255, 255, 255, 0.09)",
		front: hot,
		under: mix(hot, "#000000", 0.35),
		on,
		aura: "transparent",
		key: mix(paper, "#ffffff", 0.08),
		"key-under": paper,
		chosen: mix(paper, "#ffffff", 0.1),
		paper,
		shine: "transparent",
		behind: paper,
		sunk: mix(paper, "#000000", 0.28),
	};
	return Object.entries(vars).map(([name, value]) => `--${name}:${value}`).join(";");
}
