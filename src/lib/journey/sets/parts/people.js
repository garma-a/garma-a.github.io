import { Bone, BufferAttribute, BufferGeometry, Group, Skeleton, SkinnedMesh, Sphere, Vector3 } from "three";
import BONES from "./bones.json";
import { outfit } from "./wardrobe.js";

/* The people on the road: doctors, rescuers, players, engineers. Bodies, faces and clothes were made
   before (tools/people). Here they get their bones and are kept alive: they breathe, blink, and look
   around. Men are 1.95 high, and everybody looks toward the visitor. */

const EASY = [["thighL", 0], ["kneeL", 0], ["thighR", 0], ["kneeR", 0], ["footL", 0], ["footR", 0]];
/** How much the legs bend, how far the hips move back, and how high they are, measured in shins. */
const POSES = {
	stand: { high: 0, back: 0, legs: EASY },
	sit: { high: 1.02, back: -0.12, legs: [["thighL", -1.5], ["kneeL", 1.42], ["thighR", -1.44], ["kneeR", 1.5], ["footL", 0.08], ["footR", -0.06]] },
	kneel: { high: 0.96, back: -0.04, legs: [["thighL", -1.56], ["kneeL", 1.52], ["thighR", 0.06], ["kneeR", 1.5], ["footL", 0.04], ["footR", 0.95]] },
};

/** How far somebody gets with two steps. */
const STRIDE = 1.62;

/**
 * @param {object} kit
 * @param {Group} parent
 * @param {{ who: keyof typeof BONES, x?: number, y?: number, z?: number, turn?: number, size?: number, pose?: keyof typeof POSES }} looks
 */
export function person(kit, parent, { who, x = 0, y = 0, z = 0, turn = 0, size = 1, pose = "stand" }) {
	const root = new Group();
	root.position.set(x, y, z);
	root.rotation.y = turn;
	root.scale.setScalar(size);
	parent.add(root);

	const bones = {};
	const places = {};
	for (const [name, on, ...at] of BONES[who]) {
		const one = (bones[name] = new Bone());
		places[name] = at;
		one.position.set(...at.map((n, i) => n - (places[on]?.[i] ?? 0)));
		bones[on]?.add(one);
	}
	const bone = (name) => bones[name];
	const { material, ready } = outfit(kit, who);
	// Until the body is there, a dot stands here: so the graphics card already knows how people are drawn.
	const nobody = new BufferGeometry();
	for (const [name, wide] of [["position", 3], ["normal", 4], ["uv", 2], ["stuff", 4], ["skinIndex", 4], ["skinWeight", 4]]) nobody.setAttribute(name, new BufferAttribute(new Float32Array(3 * wide), wide));
	// What the shade under somebody is made for: the two feet, or the knees.
	nobody.userData.feet = [pose === "kneel" ? [0, 0.05, 0.42, 0.8] : pose === "sit" ? [0, 0.25, 0.4, 0.5] : [0, 0.02, 0.38, 0.32]];
	const body = new SkinnedMesh(nobody, material);
	body.add(bones.hips);
	body.updateMatrixWorld(true);
	body.bind(new Skeleton(Object.values(bones)));
	// Arms and legs move, so the room it may need is larger than the model.
	body.boundingSphere = new Sphere(new Vector3(0, 1, 0), 1.7);
	body.castShadow = body.receiveShadow = true;
	ready.then((geometry) => (body.geometry = geometry), () => {});
	root.add(body);

	const { high, back, legs: bent } = POSES[pose];
	if (high) bone("hips").position.y = places.kneeL[1] * high;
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
		grip.position.set(-side * 0.03, -0.1, 0.02);
		bone(`hand${letter}`).add(grip);
		return { shoulder: bone(`shoulder${letter}`), elbow: bone(`elbow${letter}`), hand: bone(`hand${letter}`), grip, side };
	});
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
		/** One moment of a walk, `far` metres after its start. The lower foot always stands on the ground. */
		walk(far) {
			const phase = (far / size / STRIDE) * Math.PI * 2;
			const [thigh, shin] = [places.thighL[1] - places.kneeL[1], places.kneeL[1] - places.footL[1]];
			let reach = 0;
			for (const [letter, late] of [["L", 0], ["R", Math.PI]]) {
				const at = phase + late;
				const hip = -0.06 - Math.sin(at) * 0.4;
				// The knee gives way while the leg swings to the front, and a little when the weight lands on it.
				const knee = 0.1 + Math.max(0, Math.cos(at)) ** 1.4 * 0.86 + Math.max(0, Math.sin(at + 0.5)) * 0.08;
				bone(`thigh${letter}`).rotation.x = hip;
				bone(`knee${letter}`).rotation.x = knee;
				bone(`foot${letter}`).rotation.x = -(hip + knee) * 0.72 + Math.max(0, -Math.cos(at) * Math.sin(-at)) * 0.35;
				reach = Math.max(reach, Math.cos(hip) * thigh + Math.cos(hip + knee) * shin);
			}
			bone("hips").position.y = places.hips[1] - (thigh + shin - reach);
			bone("hips").rotation.y = -Math.sin(phase) * 0.07;
			one.body.rotation.y = Math.sin(phase) * 0.12;
			one.body.rotation.x = 0.03;
			one.arm(one.left, -Math.sin(phase) * 0.36 + 0.02, 0.3 - Math.sin(phase) * 0.14, 0.07);
			one.arm(one.right, Math.sin(phase) * 0.36 + 0.02, 0.3 + Math.sin(phase) * 0.14, 0.07);
		},
		/** Breathing, blinking and looking around, so nobody stands there like a statue. */
		breathe(clock, seed = 0) {
			const t = clock + start + seed;
			const breath = Math.sin(t * 1.7);
			one.body.scale.set(1 + breath * 0.004, 1 + breath * 0.003, 1 + breath * 0.012);
			one.body.rotation.z = Math.sin(t * 0.43) * 0.014;
			// Every few seconds, and sometimes twice.
			const wink = t % 3.7;
			const again = Math.floor(t / 3.7) % 3 === 0 ? 0.34 : 0;
			const shut = Math.max(0, 1 - Math.abs(wink - 0.09) / 0.09, again ? 1 - Math.abs(wink - again) / 0.09 : 0);
			// `cross` from 0 to 1: narrow eyes that stare.
			bone("lids").rotation.x = Math.max(shut * 0.62, one.cross * 0.16);
			// Eyes jump, they do not glide.
			const step = Math.floor(t / 1.9);
			const free = one.stares ? 0.25 : 1;
			const aside = (kit.seeded(step + start) - 0.5) * 0.34 * free;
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
