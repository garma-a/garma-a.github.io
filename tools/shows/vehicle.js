import * as vehicles from "../../src/lib/journey/worlds/city/vehicles.js";
import { casts } from "../../src/lib/journey/worlds/things/park.js";

/* One vehicle alone: `id=scooter`. `id=kite` is something else that moves. */
export default (kit, group) => {
	const id = new URLSearchParams(location.search).get("id") ?? "scooter";
	kit.shop.put(group, vehicles[id] ?? casts(true)[id], 0, id === "kite" ? 1.2 : 0, 0);
};
