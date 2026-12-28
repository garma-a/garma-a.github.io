import { person } from "../../src/lib/journey/sets/parts/people.js";
/* Everybody next to each other. `row=1` shows the others, `one=2` only the third of them. */
const rows = [["garma", "doctor", "nurse", "guard", "graduate", "vet"], ["finder", "helper", "worker", "tester", "boss", "boss2"], ["player1", "player2", "player3", "player4"]];
export default (kit, scene) => {
	const ask = new URLSearchParams(location.search);
	const names = rows[Number(ask.get("row") ?? 0)].filter((_, i) => !ask.get("one") || i === Number(ask.get("one")));
	const all = names.map((who, i) => person(kit, scene, { who, x: (i - (names.length - 1) / 2) * 0.72 }));
	return (clock) => all.forEach((one, i) => one.breathe?.(clock, i));
};
