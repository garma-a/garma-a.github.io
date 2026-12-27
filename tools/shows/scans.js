import { mold, scanned } from "../../src/lib/journey/worlds/mold.js";
import { BoxGeometry } from "three";
/* Everything that was photographed, next to each other. `one=2` shows one of them. */
const names = ["bench", "planter", "pot", "rubber", "cafe", "sofa", "covered", "lantern", "tree", "flats", "corner", "narrow"];
export default (kit, group) => {
	const one = new URLSearchParams(location.search).get("one");
	const box = mold([[new BoxGeometry(0.4, 0.4, 0.4), "#888888", [0, 0.2, 0]]]);
	names.filter((_, i) => one === null || i === Number(one)).forEach((name, i, { length }) => kit.shop.strew(group, [[scanned(name, box), [{ x: (i - (length - 1) / 2) * 1.35, z: 0, ry: 0.3, color: "#c9a182" }]]]));
};
