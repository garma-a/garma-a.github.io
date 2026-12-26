import { skillGroups } from "../skills.js";
import { badge } from "./badge.js";
import { crowd } from "./crowd.js";
import { desk } from "./desk.js";
import { jars } from "./jars.js";
import { lift } from "./lift.js";
import { merge } from "./merge.js";
import { pupzy } from "./pupzy.js";
import { quality } from "./quality.js";
import { redis } from "./redis.js";
import { sahsah } from "./sahsah.js";
import { shelf } from "./shelf.js";
import { vault } from "./vault.js";

/**
 * One builder per stop, by the stop's id in the page. A builder fills a group and returns what can
 * be done with it: `targets` to click on, `click`, `act` and `update(dt, ease, clock)`.
 *
 * Every builder has a `view`, which is known before anything is built. `width` and `height` are
 * half of what the camera has to show and `middle` is where that is above the road. The camera
 * rides `eye` high, the request stops `dock` in front of the set, and a light of `power` hangs at
 * `lamp`. `least` and `loose` limit how close and how far the camera may be, see ride.js.
 */
export const sets = {
	about: badge,
	...Object.fromEntries(skillGroups.map(({ id }) => [id, crowd])),
	redis,
	quality,
	pupzy,
	sahsah,
	opensource: merge,
	solving: jars,
	experience: lift,
	certificates: vault,
	books: shelf,
	contact: desk,
};
