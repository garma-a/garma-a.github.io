import { person } from "../../src/lib/journey/sets/parts/people.js";
/* Everybody next to each other. `row=1` shows the others. */
const rows = [
	[
		{ hair: "short", glasses: "#2b2b33", wear: "hoodie", top: "#5a54c8", trim: "#e6e2f4", legs: "#2f3b5c", tint: "#1e1512" },
		{ hair: "neat", coat: "#e9ebee", top: "#5cb0c8", legs: "#3a4a5e", glasses: "#22384a", stethoscope: true, beard: true, shoes: "#4a4038" },
		{ hair: "scarf", tint: "#4a93b0", coat: "#e9ebee", top: "#d98896", legs: "#5a4458", card: true },
		{ hair: "bun", wear: "scrubs", top: "#2a8f82", trim: "#1c6f66", legs: "#24504b", tint: "#4a2b1e", stethoscope: true, skin: 1 },
		{ hair: "long", tint: "#5a3320", wear: "shirt", top: "#e0b04a", trim: "#fff3d8", legs: "#2c3a66" },
	],
	[
		{ hair: "short", wear: "jumper", top: "#c8553d", trim: "#8f3a2b", legs: "#2c3f66", skin: 2, tint: "#1e1512", beard: true },
		{ hair: "cap", wear: "gown", coat: "#2a3570", trim: "#d8a94e", top: "#eef0f4", accent: "#8a2f3f", legs: "#1b2247", shoes: "#23202a", sole: "#23202a", glasses: "#2b2b33" },
		{ hair: "neat", wear: "tee", top: "#e8e2d4", trim: "#c94f5c", legs: "#3c4a5c", skin: 1, headset: "#e0503f" },
		{ hair: "long", wear: "hoodie", top: "#d99a55", trim: "#fff0dc", pose: "sit", tint: "#3a2418", skin: 1 },
		{ hair: "bun", wear: "scrubs", top: "#2a8f82", trim: "#1c6f66", legs: "#24504b", pose: "kneel", tint: "#4a2b1e" },
	],
];
export default (kit, scene) => {
	const ask = new URLSearchParams(location.search);
	const looks = rows[Number(ask.get("row") ?? 0)].filter((_, i) => !ask.get("one") || i === Number(ask.get("one")));
	const all = looks.map((look, i) => person(kit, scene, { ...look, x: (i - (looks.length - 1) / 2) * 1.05 }));
	return (clock) => all.forEach((one, i) => one.breathe(clock, i));
};
