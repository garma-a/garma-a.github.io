import { casts, house, lampPost, pin, van } from "../../src/lib/journey/worlds/things/park.js";
/* One park prop. `prop=van|ficus|palm|cypress|bush|house|pin|lamp` */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const name = ask.get("prop") ?? "van";
	const made = casts(kit.rich);
	const cast = { van, house, pin, lamp: lampPost, ficus: made.ficus, palm: made.palm, cypress: made.cypress, bush: made.bush, tuft: made.tuft }[name];
	kit.shop.put(group, cast, 0, 0, 0, Number(ask.get("ry") ?? 0));
};
