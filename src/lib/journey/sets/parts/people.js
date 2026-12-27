import { Group } from "three";
import { assemble, flesh, skeleton } from "../../worlds/clay.js";

/* The people on the road: doctors, rescuers, players, engineers. Their heads, hair, clothes and hands
   were sculpted before (tools/sculpt/models/people.js). Here they are put together, dressed, and kept
   alive: they breathe, blink, and look around. They are 1.95 high and look toward the visitor. */

const SKINS = ["#e3a888", "#c98a63", "#9c6242", "#edbc9d"];
const LIPS = [["#cf8571", "#c4605c"], ["#b07156", "#a4523f"], ["#83503a", "#833a35"], ["#d99882", "#cf6a68"]];

/** Which head goes with which hair, unless somebody asks for another one. */
const HEADS = { short: "head-man", neat: "head-man-2", cap: "head-man", long: "head-woman", bun: "head-woman", scarf: "head-woman" };

const EASY = [["thighL", 0], ["kneeL", 0], ["thighR", 0], ["kneeR", 0], ["footL", 0], ["footR", 0]];
/** How far the hips sink, how far they move back, and how much the legs bend. */
const POSES = {
	stand: { low: 0, back: 0, legs: EASY },
	sit: { low: -0.4, back: -0.12, legs: [["thighL", -1.5], ["kneeL", 1.42], ["thighR", -1.44], ["kneeR", 1.5], ["footL", 0.08], ["footR", -0.06]] },
	kneel: { low: -0.44, back: -0.04, legs: [["thighL", -1.56], ["kneeL", 1.52], ["thighR", 0.06], ["kneeR", 1.5], ["footL", 0.04], ["footR", 0.95]] },
};

/**
 * @param {object} kit
 * @param {Group} parent
 * @param {{ x?: number, y?: number, z?: number, turn?: number, size?: number, skin?: number, hair?: keyof typeof HEADS, tint?: string,
 *   wear?: "tee" | "jumper" | "hoodie" | "shirt" | "scrubs" | "coat" | "gown", top?: string, trim?: string, legs?: string, shoes?: string, sole?: string,
 *   coat?: string, accent?: string, iris?: string, glasses?: string, beard?: boolean, stethoscope?: boolean, headset?: string, card?: boolean,
 *   pose?: keyof typeof POSES }} looks `tint` colours the hair or the scarf, `trim` collars and cuffs, `accent` small things.
 */
export function person(kit, parent, looks = {}) {
	const { x = 0, y = 0, z = 0, turn = 0, size = 1, skin = 0, hair = "short", tint = "#2b1d17", top = "#4a7de8", legs = "#2c3a5e", shoes = "#e8e4dc", sole = "#efece4", coat } = looks;
	const { wear = coat ? "coat" : "tee", trim = top, accent = "#c94f5c", iris = "#5b3a22", glasses, beard, stethoscope, headset, card, pose = "stand" } = looks;
	const root = new Group();
	root.position.set(x, y, z);
	root.rotation.y = turn;
	root.scale.setScalar(size);
	parent.add(root);

	const woman = HEADS[hair] === "head-woman";
	const parts = [HEADS[hair], `hair-${hair}`, "hands", "shoes", "legs", wear];
	// Under a coat there is always something.
	if (wear === "coat") parts.push("vest");
	if (beard) parts.push("beard");
	if (glasses) parts.push("glasses");
	if (stethoscope) parts.push("stethoscope");
	if (headset) parts.push("headset");
	if (card) parts.push("card");
	const geometry = assemble("people", parts, {
		skin: SKINS[skin], lips: LIPS[skin][Number(woman)], hair: tint, brow: hair === "scarf" ? "#33221b" : tint, iris, white: "#f3ede6", black: "#17131a", glint: "#ffffff",
		top, trim, legs, belt: "#3a2a22", metal: "#b9bcc4", shoes, sole, socks: "#d9d4ca", coat: coat ?? "#e9ebee", accent: headset ?? accent, glasses: glasses ?? "#2a2a30", gold: "#d8a94e",
	});
	const bones = skeleton("people");
	const spare = new Group();
	const bone = (name) => bones[name] ?? spare;
	const body = bones.hips ? flesh(geometry, kit.shop.paint, bones, "hips") : spare;
	// What the shade under somebody is made for: the two feet, or the knees.
	geometry.userData.feet = [pose === "kneel" ? [0, 0.05, 0.42, 0.8] : pose === "sit" ? [0, 0.25, 0.4, 0.5] : [0, 0.02, 0.38, 0.32]];
	root.add(body);

	// A little larger than in life, so that faces can be read from far away.
	bone("head").scale.setScalar(1.12);
	bone("head").position.y -= 0.018;

	const { low, back, legs: bent } = POSES[pose];
	bone("hips").position.y += low;
	bone("hips").position.z += back;
	// First aside, then up: so the knees point outwards and the shins still hang straight down.
	for (const side of ["L", "R"]) bone(`thigh${side}`).rotation.order = "YXZ";
	for (const [name, angle] of bent) bone(name).rotation.x = angle;
	if (pose === "stand") {
		// Nobody stands like a soldier: the feet point outwards.
		bone("footL").rotation.y = -0.16;
		bone("footR").rotation.y = 0.2;
	} else if (pose === "sit") {
		bone("thighL").rotation.y = -0.16;
		bone("thighR").rotation.y = 0.1;
	}

	const arms = ["L", "R"].map((letter) => {
		const side = letter === "L" ? -1 : 1;
		// Whatever is held lies in the palm, between the thumb and the fingers.
		const grip = new Group();
		grip.position.set(-side * 0.018, -0.075, 0.03);
		bone(`hand${letter}`).add(grip);
		return { shoulder: bone(`shoulder${letter}`), elbow: bone(`elbow${letter}`), hand: bone(`hand${letter}`), grip, side };
	});
	const wide = woman ? 0.9 : 1;
	const start = kit.seeded(x * 3.1 + z * 7.7 + size) * 9;
	const one = {
		cross: 0,
		/** Looks straight ahead instead of around. */
		stares: false,
		root, body: bone("body"), head: bone("head"), arms,
		left: arms[0],
		right: arms[1],
		/** `up` swings the whole arm forward, `bend` the elbow, `out` moves it away from the body. */
		arm(which, up, bend, out = 0.12) {
			which.shoulder.rotation.set(-up, 0, which.side * out);
			which.elbow.rotation.x = -bend;
		},
		/** Turns the palms down, for keyboards and tables. */
		palms(turned) {
			for (const { hand, side } of arms) hand.rotation.y = side * turned;
		},
		/** Breathing, blinking and looking around, so nobody stands there like a statue. */
		breathe(clock, seed = 0) {
			const t = clock + start + seed;
			const breath = Math.sin(t * 1.7);
			one.body.scale.set(wide * (1 + breath * 0.006), 1 + breath * 0.004, wide * (1 + breath * 0.012));
			one.body.rotation.z = Math.sin(t * 0.43) * 0.014;
			// Every few seconds, and sometimes twice.
			const wink = t % 3.7;
			const again = Math.floor(t / 3.7) % 3 === 0 ? 0.34 : 0;
			const shut = Math.max(0, 1 - Math.abs(wink - 0.09) / 0.09, again ? 1 - Math.abs(wink - again) / 0.09 : 0);
			// `cross` from 0 to 1: narrow eyes that stare.
			bone("lids").rotation.x = Math.max(shut * 1.06, one.cross * 0.34) - 0.1;
			// Eyes jump, they do not glide.
			const step = Math.floor(t / 1.9);
			const free = one.stares ? 0.25 : 1;
			const aside = (kit.seeded(step + start) - 0.5) * 0.42 * free;
			const down = (kit.seeded(step * 1.7 + start) - 0.5) * 0.16 * free;
			for (const eye of ["eyeL", "eyeR"]) {
				const { rotation } = bone(eye);
				rotation.y += (aside - rotation.y) * 0.35;
				rotation.x += (down - rotation.x) * 0.35;
			}
		},
	};
	one.breathe(0);
	one.arm(one.left, 0.03, 0.2, 0.07);
	one.arm(one.right, 0.06, 0.28, 0.06);
	return one;
}
