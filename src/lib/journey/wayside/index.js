import { avenue } from "./avenue.js";
import { cheers } from "./cheers.js";

/**
 * What stands between the stops: the logos of the tools a project was built with, right where the
 * road leads to it or away from it. `like` is the stop whose colours the pedestals wear, and
 * `around` is how much of the road a place needs, before and after its middle.
 *
 * Every builder fills a group whose origin is in the middle of the road and gets a line to say, see
 * `shouts` in content.js. It returns what happens in every frame, `(clock, dt, gap)`: `gap` is how
 * far away the request still is.
 */
export const wayside = [
	{ id: "runtime", z: -42, like: "languages", build: avenue, logos: ["github", "linux"] },
	{ id: "go", z: -149.5, like: "redis", build: avenue, logos: ["go", "redis"], size: 2.2 },
	{ id: "clinic", z: -186.5, around: 7, like: "quality", build: avenue, logos: ["nest", "bun", "pg", "nextjs"] },
	{ id: "park", z: -224.5, around: 7, like: "pupzy", build: avenue, logos: ["flutter", "graphql", "pg", "redis"] },
	{ id: "stores", z: -264.5, like: "pupzy", build: avenue, logos: ["play", "appstore"], size: 2.1 },
	{ id: "review", z: -304, like: "opensource", build: avenue, logos: ["github", "neovim"], size: 2 },
	{ id: "contest", z: -341, like: "solving", build: avenue, logos: ["codeforces", "leetcode"], size: 2 },
	{ id: "cheers", z: -544.5, around: 6, like: "contact", build: cheers },
];
