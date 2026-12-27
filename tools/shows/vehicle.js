import * as vehicles from "../../src/lib/journey/worlds/city/vehicles.js";

/* One vehicle alone: `id=scooter`. */
export default (kit, group) => {
	const id = new URLSearchParams(location.search).get("id") ?? "scooter";
	kit.shop.put(group, vehicles[id], 0, 0, 0);
};
