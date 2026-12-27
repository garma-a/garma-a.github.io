import { park } from "../../src/lib/journey/worlds/park.js";
/* One stretch of the park road. `plain=1` is the main road, otherwise the project page. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const from = Number(ask.get("from") ?? 8);
	const to = Number(ask.get("to") ?? -14);
	const made = park.scatter(kit, group, {
		from,
		to,
		clear: Number(ask.get("clear") ?? 6.4),
		dense: ask.get("dense") === "1",
		plain: ask.get("plain") !== "0",
	});
	return made;
};
