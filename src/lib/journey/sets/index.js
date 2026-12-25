import { badge } from "./badge.js";
import { desk } from "./desk.js";
import { jars } from "./jars.js";
import { lift } from "./lift.js";
import { merge } from "./merge.js";
import { pupzy } from "./pupzy.js";
import { quality } from "./quality.js";
import { sahsah } from "./sahsah.js";
import { shelf } from "./shelf.js";
import { vault } from "./vault.js";

/** One builder per stop, by the stop's id in the page. */
export const sets = {
	about: badge,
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
