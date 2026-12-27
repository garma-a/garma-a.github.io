import * as places from "../../src/lib/journey/worlds/city/places.js";
import * as street from "../../src/lib/journey/worlds/city/street.js";
import { trees } from "../../src/lib/journey/worlds/things/trees.js";

/* Props of the street in a row: `of=bench,bin,ahwa&gap=2`. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const names = ask.get("of").split(",");
	const gap = Number(ask.get("gap") ?? 2);
	names.forEach((name, i) => kit.shop.put(group, { ...street, ...places, ...trees(ask.get("rich") !== "0") }[name], (i - (names.length - 1) / 2) * gap, 0, 0, Number(ask.get("ry") ?? 0)));
};
