import { office, scenes } from "../../src/lib/journey/sets/parts/scenes.js";
import { graduation } from "../../src/lib/journey/sets/graduation.js";
import { desk } from "../../src/lib/journey/sets/desk.js";
import { Group } from "three";
/* What people do: scene=lab, rescue, game, servers, office, graduation or desk (near=1). x and z move it, so one half can be looked at. */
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
	if (name === "desk") {
		const { update } = desk({ ...kit, near: () => ask.get("near") === "1", say() {}, tell() {} }, spot);
		return (clock, dt) => update(dt, (speed) => 1 - Math.exp(-dt * speed), clock);
	}
	return name === "office" ? office(kit, spot, { guest: { hair: "scarf", tint: "#8a5aa0", wear: "shirt", top: "#e8e2d4", legs: "#3c4a5c" } }) : scenes[name](kit, spot);
};
