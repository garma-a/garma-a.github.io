import {
	ahwa, bench, bicycle, bin, bollard, bulbs, car, catSit, catSleep, crates, ficus, foldSign,
	hydrant, koshary, lamp, manhole, microbus, newsstand, palm, planter, pole, postbox, rack,
	scooter, traffic, tuktuk,
} from "../../src/lib/journey/worlds/city/street.js";

/* Street props in a row. `set=cars` shows the vehicles. */
const SETS = {
	all: [lamp, bench, planter, bin, bollard, bicycle, hydrant, postbox, catSit],
	trees: [palm, ficus, planter],
	cars: [microbus, tuktuk, car, scooter, bicycle],
	food: [koshary, ahwa, crates, newsstand, foldSign],
	rest: [traffic, rack, manhole, pole, bulbs, catSleep, lamp],
};

export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const list = SETS[ask.get("set") ?? "all"];
	list.forEach((cast, i) => kit.shop.put(group, cast, (i - (list.length - 1) / 2) * 2.1, 0, 0, 0.35));
};
