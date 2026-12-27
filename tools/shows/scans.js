import { mold, scanned } from "../../src/lib/journey/worlds/mold.js";
import { BoxGeometry } from "three";
/* Everything that was photographed, next to each other. `one=2` shows one of them. */
const names = ["bench", "planter", "pot", "rubber", "cafe", "sofa", "covered", "lantern", "tree", "flats", "corner", "narrow",
	"shutter", "cooler", "hydrant", "bin", "oldbin", "cabinet", "pole", "walllight", "rubbish", "box", "barrier", "chair", "tyre", "drum", "crate"];
export default (kit, group) => {
	const one = new URLSearchParams(location.search).get("one");
	const [from, to] = (new URLSearchParams(location.search).get("some") ?? "0-99").split("-").map(Number);
	const box = mold([[new BoxGeometry(0.4, 0.4, 0.4), "#888888", [0, 0.2, 0]]]);
	names.filter((_, i) => (one === null ? i >= from && i <= to : i === Number(one))).forEach((name, i, { length }) => kit.shop.strew(group, [[scanned(name, box), [{ x: (i - (length - 1) / 2) * 1.35, z: 0, ry: 0.3, color: "#c9a182" }]]]));
};
