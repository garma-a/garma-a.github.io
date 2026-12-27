import { district } from "../../src/lib/journey/worlds/city/index.js";

/* One stretch of a district. `id=home` and the others. Look along the road with turn=0. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const id = ask.get("id") ?? "home";
	const at = (z) => ({ x: 0, y: 0, turn: 0 });
	return district(kit, group, at, { id, from: 8, to: -14, clear: Number(ask.get("clear") ?? 4.6) });
};
