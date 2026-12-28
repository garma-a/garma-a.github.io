import * as vehicles from "../../src/lib/journey/worlds/city/vehicles.js";
import * as arcade from "../../src/lib/journey/worlds/things/arcade.js";
import * as clinic from "../../src/lib/journey/worlds/things/clinic.js";
import * as memory from "../../src/lib/journey/worlds/things/memory.js";
import * as park from "../../src/lib/journey/worlds/things/park.js";

/* One prop alone: `of=park&prop=bench`. `of` is park, clinic, memory, arcade or vehicles, and `ry` turns it. */
const shelves = { park, clinic, memory, arcade, vehicles };

export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const [shelf, name] = [shelves[ask.get("of") ?? "park"], ask.get("prop") ?? "bench"];
	kit.shop.put(group, shelf[name] ?? shelf.casts(kit.rich)[name], 0, 0, 0, Number(ask.get("ry") ?? 0));
};
