import { office, scenes } from "../../src/lib/journey/sets/parts/scenes.js";
import { graduation } from "../../src/lib/journey/sets/graduation.js";
import { Group } from "three";
/* What people do: scene=lab, rescue, game, servers, office or graduation. x and z move it, so one half can be looked at. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const name = ask.get("scene");
	const spot = new Group();
	spot.position.set(-Number(ask.get("x") ?? 0), 0, -Number(ask.get("z") ?? 0));
	group.add(spot);
	if (name === "graduation") {
		const { update } = graduation(kit, spot);
		return (clock, dt) => update(dt, (a) => a, clock);
	}
	return name === "office" ? office(kit, spot, { guest: { hair: "scarf", tint: "#8a5aa0", wear: "shirt", top: "#e8e2d4", legs: "#3c4a5c" } }) : scenes[name](kit, spot);
};
