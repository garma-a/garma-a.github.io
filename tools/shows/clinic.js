import { clinic } from "../../src/lib/journey/worlds/clinic.js";
/* One stretch of the hospital campus. `plain=1` is the main road. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	return clinic.scatter(kit, group, {
		from: Number(ask.get("from") ?? 8),
		to: Number(ask.get("to") ?? -14),
		clear: Number(ask.get("clear") ?? 6.4),
		dense: ask.get("dense") === "1",
		plain: ask.get("plain") !== "0",
	});
};
