import { badge } from "../../src/lib/journey/sets/badge.js";
import { chapter } from "../../src/lib/journey/sets/chapter.js";
/* A whole stop: stop=badge or chapter. x and z move it. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const make = { badge, chapter }[ask.get("stop")];
	group.position.set(-Number(ask.get("x") ?? 0), 0, -Number(ask.get("z") ?? 0));
	const { update } = make({ ...kit, data: { screens: [] }, near: () => true, dock: () => 3, away: () => 6, say() {}, tell() {} }, group);
	return (clock, dt) => update(dt, (speed) => 1 - Math.exp(-dt * speed), clock);
};
