import { person } from "../../src/lib/journey/sets/parts/people.js";
/* Everybody next to each other, in every pose. */
export default (kit, scene) => {
	const looks = [
		{ hair: "short", glasses: "#ffe9c4", top: "#5a54e8", legs: "#26345e", tint: "#1e1512" },
		{ hair: "bun", top: "#1f9c8c", legs: "#17403b", tint: "#4a2b1e", badge: "#ffffff", stethoscope: true, skin: 1, pose: "kneel" },
		{ hair: "neat", coat: "#ffffff", top: "#5cc0d8", legs: "#2b5f78", glasses: "#22384a", stethoscope: true, badge: "#f0455c" },
		{ hair: "scarf", tint: "#4aa9c4", coat: "#ffffff", top: "#f0889a", legs: "#6a4a63", badge: "#f0455c" },
		{ hair: "long", tint: "#5a3320", top: "#ffd23c", legs: "#1c2a66", pose: "sit" },
	];
	const all = looks.map((look, i) => person(kit, scene, { ...look, x: (i - 2) * 1.1 }));
	return (clock) => all.forEach((one, i) => one.breathe(clock, i));
};
