/* The colours of every place. A stop, its gate, its card and its buttons all read from the
   same few colours, and the road blends from one place to the next. Projects wear the colours of their real product. */

/**
 * horizon, sky, floor  The air: behind everything, straight up, and the ground.
 * light                The lamp over the stop.
 * line, second         The two lights along the road.
 * metal, dark, frame   Solid things, the ground they stand on, and the gates.
 * glass                Tint of everything clear.
 * card                 The paper of the card.
 * key, on              A button and the words on it.
 * moon                 What hangs over the horizon: the moon, or by `day` (0 to 1) a low sun.
 * indoors              How much light comes from lamps under a ceiling.
 * land                 What is far away: 0 is a city, 1 are hills.
 */
export const palettes = {
	garma: {
		horizon: "#24346f", sky: "#070b1f", floor: "#101834", light: "#eaeeff",
		line: "#ff3d86", second: "#7f63ff", metal: "#3d4d88", dark: "#171f3f", frame: "#3a52b4", glass: "#bccaff",
		card: "#131a38", key: "#6d45f5", on: "#ffffff",
		moon: "#dfe6ff", day: 0, land: 0,
	},
	stack: {
		horizon: "#234a80", sky: "#060d1d", floor: "#101f38", light: "#e6f1ff",
		line: "#5aa8ff", second: "#ff6a5c", metal: "#3b5f8e", dark: "#14233c", frame: "#3f77bd", glass: "#c4deff",
		card: "#112341", key: "#58a6ff", on: "#04162e",
		moon: "#e4f0ff", day: 0, land: 0,
	},
	projects: {
		horizon: "#125a6c", sky: "#041118", floor: "#0c252e", light: "#e9fdff",
		line: "#27d6ee", second: "#ff86b8", metal: "#336a7b", dark: "#10272f", frame: "#2f8ba0", glass: "#c6f6ff",
		card: "#0d2832", key: "#27d0e8", on: "#03222a",
		moon: "#dff8ff", day: 0, land: 0,
	},
	redis: {
		horizon: "#4d2c55", sky: "#0f0a1c", floor: "#33233f", light: "#ffe9df",
		line: "#ff4e3d", second: "#ffb066", metal: "#7a5e92", dark: "#35234a", frame: "#b63a32", glass: "#ffcfc4",
		card: "#2b1114", key: "#d8301f", on: "#ffffff",
		moon: "#ffd9c4", day: 0, land: 0, indoors: 1,
	},
	clinic: {
		horizon: "#2387a8", sky: "#062033", floor: "#12455c", light: "#f2fdff",
		line: "#5ae4ff", second: "#ff7d8e", metal: "#4d92ac", dark: "#123848", frame: "#5cb4cf", glass: "#dcf9ff",
		card: "#0d2f3e", key: "#3fd0ee", on: "#02222c",
		moon: "#fff3da", day: 0.75, land: 0.15,
	},
	park: {
		horizon: "#e3b08c", sky: "#1c5a66", floor: "#2f7f5e", light: "#fff1dc",
		line: "#ff9d6e", second: "#6fe0c0", metal: "#3d7d70", dark: "#17403b", frame: "#c9714c", glass: "#e9fff4",
		card: "#123c38", key: "#f09a6c", on: "#2b1104",
		moon: "#ffe6b8", day: 1, land: 1,
	},
	arcade: {
		horizon: "#2b57c8", sky: "#070c33", floor: "#111d5c", light: "#fff7df",
		line: "#ffd23c", second: "#3fdce0", metal: "#2f59bd", dark: "#121c52", frame: "#2563d8", glass: "#cfe4ff",
		card: "#101a4d", key: "#ffd23c", on: "#1f1600",
		moon: "#fff0c4", day: 0, land: 0,
	},
	github: {
		horizon: "#2b4257", sky: "#070b10", floor: "#111921", light: "#f0f6fc",
		line: "#3fca5c", second: "#b083ff", metal: "#465767", dark: "#171e27", frame: "#41586e", glass: "#d7e8f8",
		card: "#0f161e", key: "#2c9a44", on: "#ffffff",
		moon: "#e8f2ff", day: 0, land: 0.75,
	},
	sunset: {
		horizon: "#b07a94", sky: "#241d56", floor: "#40305c", light: "#fff0df",
		line: "#ffc46b", second: "#ff7f8f", metal: "#7a5580", dark: "#35203f", frame: "#d9745f", glass: "#ffe3d3",
		card: "#33203f", key: "#ffb562", on: "#2e1503",
		moon: "#ffd9a0", day: 1, land: 0,
	},
	dusk: {
		horizon: "#6f6aa0", sky: "#17163c", floor: "#2c2a52", light: "#fff3da",
		line: "#ffd98c", second: "#f2a0a0", metal: "#76617c", dark: "#2e2339", frame: "#b98a4e", glass: "#fff0d6",
		card: "#2c2338", key: "#ffd27a", on: "#2a1b02",
		moon: "#ffdca6", day: 0.9, land: 1,
	},
};

/** Who wears what, by the id of the stop. */
const wardrobe = {
	home: "garma", about: "garma", experience: "sunset", stack: "stack", projects: "projects",
	redis: "redis", quality: "clinic", pupzy: "park", sahsah: "arcade",
	more: "github", education: "dusk", contact: "garma",
};
export const paletteOf = (id) => palettes[wardrobe[id]];

const split = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour between two others. */
export const mix = (a, b, part) => `#${split(a).map((v, i) => Math.round(v + (split(b)[i] - v) * part).toString(16).padStart(2, "0")).join("")}`;
const clear = (hex, alpha) => `rgba(${split(hex)}, ${alpha})`;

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
