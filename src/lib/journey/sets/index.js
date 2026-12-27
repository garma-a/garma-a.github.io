import { badge } from "./badge.js";
import { career } from "./career.js";
import { chapter } from "./chapter.js";
import { desk } from "./desk.js";
import { graduation } from "./graduation.js";
import { project } from "./project.js";
import { pupzy } from "./pupzy.js";
import { quality } from "./quality.js";
import { redis } from "./redis.js";
import { sahsah } from "./sahsah.js";
import { tools } from "./tools.js";
import { works } from "./works.js";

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
	experience: career,
	stack: tools,
	projects: chapter,
	quality: project,
	pupzy: project,
	sahsah: project,
	redis: project,
	more: works,
	education: graduation,
	contact: desk,
};

/** What a project's own page starts with instead: something to play with. */
export const toys = { redis, quality, pupzy, sahsah };
