import { casts, microscope } from "../../src/lib/journey/worlds/things/clinic.js";
/* One clinic prop. `prop=cabinet|drip|bed|microscope|hospital|lab|wheelchair` */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const name = ask.get("prop") ?? "bed";
	const made = casts(kit.rich);
	const cast = { microscope, cabinet: made.cabinet, drip: made.drip, bed: made.bed, hospital: made.hospital, lab: made.labWing, wheelchair: made.wheelchair, trolley: made.trolley, rack: made.tubeRack }[name];
	kit.shop.put(group, cast, 0, 0, 0, Number(ask.get("ry") ?? 0));
};
