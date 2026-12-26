import { cheers } from "./cheers.js";
import { cloakroom, customs, hitchhiker, legacy, patient, protest, review, sleeper } from "./folk.js";
import { breach, cat, ducks, keeper, slide } from "./zoo.js";

/**
 * Who waits between the stops, and where. Most of them stand behind a road sign that warned about
 * them. `around` is how much of the road a scene needs, before and after its middle.
 *
 * Every builder fills a group whose origin is in the middle of the road and gets a line to say, see
 * `shouts` in content.js. It returns what happens in every frame, `(clock, dt, gap)`: `gap` is how
 * far away the request still is. Nothing may start before the request has left the stop behind it.
 */
export const wayside = [
	{ id: "cat", z: -12, build: cat },
	{ id: "hitchhiker", z: -42, build: hitchhiker },
	{ id: "elephant", z: -83.3, build: keeper },
	{ id: "penguins", z: -118.5, build: slide },
	{ id: "whale", z: -149, around: 7, build: breach },
	{ id: "patient", z: -186, around: 9, build: patient },
	{ id: "ducks", z: -227, build: ducks },
	{ id: "phones", z: -264, build: cloakroom },
	{ id: "review", z: -302, around: 7, build: review },
	{ id: "bugs", z: -341, build: protest },
	{ id: "legacy", z: -371.5, build: legacy },
	{ id: "customs", z: -412, around: 14, build: customs },
	{ id: "garbage", z: -510.5, build: sleeper },
	{ id: "cheers", z: -544.5, around: 6, build: cheers },
];
