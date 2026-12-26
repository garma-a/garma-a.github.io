/* The colours of every place. Nothing on the road picks its own purple any more: a stop, its gate,
   its card and its buttons all read from the same few colours, and the road blends from one place
   to the next. Projects wear the colours of their real product. */

/**
 * horizon, sky, floor  The air: behind everything, straight up, and the ground.
 * light                The lamp over the stop.
 * line, second         The two lights along the road.
 * metal, dark, frame   Solid things, the ground they stand on, and the gates.
 * glass                Tint of everything clear.
 * card                 The paper of the card.
 * key, on              A button and the words on it.
 */
export const palettes = {
	garma: {
		horizon: "#24346f", sky: "#070b1f", floor: "#101834", light: "#eaeeff",
		line: "#ff3d86", second: "#7f63ff", metal: "#3d4d88", dark: "#171f3f", frame: "#3a52b4", glass: "#bccaff",
		card: "#131a38", key: "#6d45f5", on: "#ffffff",
	},
	languages: {
		horizon: "#2c405f", sky: "#080e18", floor: "#141d2c", light: "#fff6e0",
		line: "#ffcf33", second: "#4a93f0", metal: "#435675", dark: "#192233", frame: "#4d6a99", glass: "#d5e4ff",
		card: "#152034", key: "#ffcf33", on: "#1f1800",
	},
	backend: {
		horizon: "#23495c", sky: "#07121a", floor: "#10261f", light: "#efffe9",
		line: "#7ed957", second: "#ff5c7f", metal: "#3a6254", dark: "#13251f", frame: "#3f8468", glass: "#cdf7e2",
		card: "#10271f", key: "#74cf4c", on: "#0a1c05",
	},
	data: {
		horizon: "#234a80", sky: "#060d1d", floor: "#101f38", light: "#e6f1ff",
		line: "#5aa8ff", second: "#ff6a5c", metal: "#3b5f8e", dark: "#14233c", frame: "#3f77bd", glass: "#c4deff",
		card: "#112341", key: "#58a6ff", on: "#04162e",
	},
	frontend: {
		horizon: "#125a6c", sky: "#041118", floor: "#0c252e", light: "#e9fdff",
		line: "#27d6ee", second: "#ff86b8", metal: "#336a7b", dark: "#10272f", frame: "#2f8ba0", glass: "#c6f6ff",
		card: "#0d2832", key: "#27d0e8", on: "#03222a",
	},
	shipping: {
		horizon: "#3d4c66", sky: "#0b101c", floor: "#1b2230", light: "#fff0dd",
		line: "#ffa037", second: "#3ba7ff", metal: "#53617c", dark: "#2a2125", frame: "#a8693c", glass: "#ffe2c8",
		card: "#2a1e20", key: "#ffa037", on: "#2b1500",
	},
	redis: {
		horizon: "#43264a", sky: "#0f0a1c", floor: "#1f1429", light: "#ffe9df",
		line: "#ff4e3d", second: "#ffb066", metal: "#5b4470", dark: "#231631", frame: "#b63a32", glass: "#ffcfc4",
		card: "#2b1114", key: "#d8301f", on: "#ffffff",
	},
	clinic: {
		horizon: "#2387a8", sky: "#062033", floor: "#12455c", light: "#f2fdff",
		line: "#5ae4ff", second: "#ff7d8e", metal: "#4d92ac", dark: "#123848", frame: "#5cb4cf", glass: "#dcf9ff",
		card: "#0d2f3e", key: "#3fd0ee", on: "#02222c",
	},
	park: {
		horizon: "#e3b08c", sky: "#1c5a66", floor: "#2f7f5e", light: "#fff1dc",
		line: "#ff9d6e", second: "#6fe0c0", metal: "#3d7d70", dark: "#17403b", frame: "#c9714c", glass: "#e9fff4",
		card: "#123c38", key: "#f09a6c", on: "#2b1104",
	},
	arcade: {
		horizon: "#2b57c8", sky: "#070c33", floor: "#111d5c", light: "#fff7df",
		line: "#ffd23c", second: "#3fdce0", metal: "#2f59bd", dark: "#121c52", frame: "#2563d8", glass: "#cfe4ff",
		card: "#101a4d", key: "#ffd23c", on: "#1f1600",
	},
	github: {
		horizon: "#2b4257", sky: "#070b10", floor: "#111921", light: "#f0f6fc",
		line: "#3fca5c", second: "#b083ff", metal: "#465767", dark: "#171e27", frame: "#41586e", glass: "#d7e8f8",
		card: "#0f161e", key: "#2c9a44", on: "#ffffff",
	},
	contest: {
		horizon: "#1c5c86", sky: "#07121f", floor: "#112b3f", light: "#fffaf0",
		line: "#ffc324", second: "#38a8f0", metal: "#3c6c8d", dark: "#152c3e", frame: "#2f83b8", glass: "#def3ff",
		card: "#10283b", key: "#ffc324", on: "#211700",
	},
	sunset: {
		horizon: "#b07a94", sky: "#241d56", floor: "#40305c", light: "#fff0df",
		line: "#ffc46b", second: "#ff7f8f", metal: "#7a5580", dark: "#35203f", frame: "#d9745f", glass: "#ffe3d3",
		card: "#33203f", key: "#ffb562", on: "#2e1503",
	},
	dusk: {
		horizon: "#6f6aa0", sky: "#17163c", floor: "#2c2a52", light: "#fff3da",
		line: "#ffd98c", second: "#f2a0a0", metal: "#76617c", dark: "#2e2339", frame: "#b98a4e", glass: "#fff0d6",
		card: "#2c2338", key: "#ffd27a", on: "#2a1b02",
	},
	library: {
		horizon: "#35506a", sky: "#0b1420", floor: "#1d2b38", light: "#ffe6c0",
		line: "#ffbd6b", second: "#8fd6a8", metal: "#4c6379", dark: "#2b2320", frame: "#9a6238", glass: "#ffeccf",
		card: "#2b1b14", key: "#f2b162", on: "#2a1502",
	},
};

/** Who wears what, by the id of the stop. */
const wardrobe = {
	home: "garma", about: "garma", languages: "languages", backend: "backend", data: "data", frontend: "frontend", shipping: "shipping",
	redis: "redis", quality: "clinic", pupzy: "park", sahsah: "arcade", opensource: "github", solving: "contest",
	experience: "sunset", certificates: "dusk", books: "library", contact: "garma",
};
export const paletteOf = (id) => palettes[wardrobe[id]];

const split = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour between two others. */
export const mix = (a, b, part) => `#${split(a).map((v, i) => Math.round(v + (split(b)[i] - v) * part).toString(16).padStart(2, "0")).join("")}`;
const clear = (hex, alpha) => `rgba(${split(hex)}, ${alpha})`;

/** The same colours for the page, as CSS variables. site.css says what they are for. */
export function styleOf(id) {
	const { card, line, second, key, on, frame } = paletteOf(id);
	const vars = {
		night: mix(card, "#000000", 0.45),
		ink: mix("#ffffff", line, 0.04),
		soft: mix(mix("#ffffff", card, 0.26), line, 0.06),
		faint: mix(mix("#ffffff", card, 0.42), line, 0.08),
		hot: line,
		second,
		light: mix(line, "#ffffff", 0.35),
		edge: clear(mix(line, "#ffffff", 0.55), 0.24),
		front: `linear-gradient(180deg, ${mix(key, "#ffffff", 0.14)}, ${key})`,
		under: mix(key, "#000000", 0.45),
		on,
		aura: clear(key, 0.5),
		key: mix(card, "#ffffff", 0.13),
		"key-under": mix(card, "#000000", 0.35),
		chosen: mix(card, key, 0.42),
		paper: `linear-gradient(165deg, ${mix(card, "#ffffff", 0.07)}, ${mix(card, "#000000", 0.18)} 75%)`,
		shine: clear(line, 0.16),
		behind: `linear-gradient(140deg, ${mix(line, frame, 0.35)}, ${mix(frame, card, 0.35)} 55%, ${second})`,
		sunk: mix(card, "#000000", 0.5),
	};
	return Object.entries(vars).map(([name, value]) => `--${name}:${value}`).join(";");
}
