import { Group } from "three";
import { ball, brick, mold, pill, post, ring } from "../../worlds/mold.js";

/* The people on the road: doctors, rescuers, players, engineers. All of them are built from the
   same few parts, about 1.95 high, and look toward the visitor. */

const SKINS = ["#e8ae8e", "#d9966f", "#b97a55", "#f0c3a4"];

const hairs = {
	short: (color) => Array.from({ length: 34 }, (_, i) => {
		const up = 1 - (i / 33) * 0.95;
		const a = i * 2.4;
		const out = Math.sqrt(1 - up * up);
		const z = Math.sin(a) * out;
		return z > 0.45 && up < 0.62 ? null : [ball(0.105, 8, 6), color, [Math.cos(a) * out * 0.25, 0.32 + up * 0.24, z * 0.25 - 0.02]];
	}).filter(Boolean),
	neat: (color) => [
		[ball(0.305, 18, 12), color, [0, 0.36, -0.05], [0, 0, 0], [1.02, 0.95, 0.98]],
		[ball(0.16, 12, 8), color, [0.09, 0.57, 0.15], [0, 0, 0], [1.5, 0.6, 0.8]],
	],
	bun: (color) => [
		[ball(0.305, 18, 12), color, [0, 0.36, -0.05], [0, 0, 0], [1.03, 0.97, 1]],
		[ball(0.14, 12, 8), color, [0, 0.66, -0.16]],
		[ball(0.15, 12, 8), color, [-0.1, 0.56, 0.14], [0, 0, 0], [1.4, 0.55, 0.8]],
	],
	long: (color) => [
		[ball(0.315, 18, 12), color, [0, 0.36, -0.05], [0, 0, 0], [1.04, 0.97, 1]],
		[pill(0.2, 0.34), color, [0, 0.06, -0.17], [0, 0, 0], [1.35, 1, 0.62]],
		[ball(0.15, 12, 8), color, [0.1, 0.56, 0.14], [0, 0, 0], [1.4, 0.55, 0.8]],
	],
	scarf: (color) => [
		[ball(0.335, 20, 14), color, [0, 0.33, -0.06], [0, 0, 0], [1, 1.05, 0.95]],
		[ring(0.25, 0.075, Math.PI * 2, 22), color, [0, 0.3, 0.1], [0, 0, 0], [1, 1.12, 1]],
		[pill(0.2, 0.12), color, [0, -0.02, 0], [0, 0, 0], [1.25, 1, 1]],
	],
	/** The cap of a graduate. */
	cap: (color) => [
		...hairs.short("#2b1d17").filter(([, , [, y]]) => y < 0.5),
		[post(0.27, 0.29, 0.16, 20), color, [0, 0.55, -0.02]],
		[brick(0.78, 0.045, 0.78, 0.012), color, [0, 0.65, -0.02], [0.06, 0.5, 0]],
		[brick(0.02, 0.26, 0.02, 0), "#ffd27a", [0.36, 0.52, 0.1]],
		[ball(0.045, 8, 6), "#ffd27a", [0.36, 0.38, 0.1]],
	],
};

const face = (skin, { glasses, brow = "#2b1d17" }) => [
	[post(0.09, 0.1, 0.16, 12), skin, [0, 0.02, 0]],
	[ball(0.28, 22, 16), skin, [0, 0.32, 0], [0, 0, 0], [0.98, 1.04, 0.95]],
	[ball(0.036, 8, 6), skin, [0, 0.28, 0.275]],
	[ring(0.06, 0.012, Math.PI, 14, 6), "#8a2f3f", [0, 0.21, 0.262], [-0.2, 0, Math.PI]],
	...[-1, 1].flatMap((s) => [
		[ball(0.034, 10, 8), "#1a1218", [s * 0.1, 0.345, 0.25], [0, 0, 0], [0.85, 1.25, 0.6]],
		[ball(0.01, 6, 5), "#ffffff", [s * 0.1 + 0.01, 0.36, 0.272], [0, 0, 0], 1, 1.1],
		[pill(0.012, 0.07, 6), brow, [s * 0.105, 0.44, 0.24], [0, 0, Math.PI / 2 - s * 0.1]],
		[ball(0.05, 8, 6), "#f19a8c", [s * 0.17, 0.245, 0.2], [0, 0, 0], [1.1, 0.7, 0.5]],
		...(glasses ? [[ring(0.078, 0.012, Math.PI * 2, 20, 6), glasses, [s * 0.1, 0.345, 0.275], [0, s * 0.2, 0]]] : []),
	]),
];

/**
 * @param {object} kit
 * @param {Group} parent
 * @param {{ x?: number, y?: number, z?: number, turn?: number, size?: number, skin?: number, hair?: keyof typeof hairs, tint?: string,
 *   top?: string, legs?: string, shoes?: string, coat?: string, badge?: string, glasses?: string, stethoscope?: boolean, headset?: string,
 *   pose?: "stand" | "sit" | "kneel" }} looks `coat` is a long one, open in front. `badge` is a small cross.
 */
export function person(kit, parent, { x = 0, y = 0, z = 0, turn = 0, size = 1, skin = 0, hair = "short", tint = "#2b1d17", top = "#4a7de8", legs = "#26345e", shoes = "#f4f6ff", coat, badge, glasses, stethoscope, headset, pose = "stand" }) {
	const { shop } = kit;
	const tone = SKINS[skin];
	const sleeve = coat ?? top;
	const root = new Group();
	root.position.set(x, y, z);
	root.rotation.y = turn;
	root.scale.setScalar(size);
	parent.add(root);

	/* Legs stay where they are. Everything above the hips can lean. */
	const low = { stand: 0, sit: -0.24, kneel: -0.34 }[pose];
	shop.put(
		root,
		mold([
			...[-1, 1].flatMap((s) => {
				if (pose === "sit")
					return [
						[pill(0.115, 0.36), legs, [s * 0.15, 0.5, 0.2], [Math.PI / 2, 0, s * -0.12]],
						[pill(0.095, 0.3), legs, [s * 0.17, 0.27, 0.45]],
						[pill(0.085, 0.13), shoes, [s * 0.17, 0.08, 0.52], [Math.PI / 2, 0, 0]],
					];
				if (pose === "kneel")
					return s < 0
						? [
								[pill(0.115, 0.32), legs, [-0.15, 0.44, 0.17], [Math.PI / 2, 0, 0.1]],
								[pill(0.095, 0.24), legs, [-0.17, 0.23, 0.38]],
								[pill(0.085, 0.13), shoes, [-0.17, 0.08, 0.45], [Math.PI / 2, 0, 0]],
							]
						: [
								[pill(0.115, 0.26), legs, [0.15, 0.3, 0.02]],
								[pill(0.095, 0.34), legs, [0.15, 0.1, -0.24], [Math.PI / 2, 0, 0]],
								[pill(0.085, 0.1), shoes, [0.15, 0.1, -0.52]],
							];
				return [
					[pill(0.105, 0.52), legs, [s * 0.13, 0.42, 0]],
					[pill(0.085, 0.13), shoes, [s * 0.13, 0.08, 0.06], [Math.PI / 2, 0, 0]],
				];
			}),
		])
	);
	const body = new Group();
	body.position.y = 0.72 + low;
	root.add(body);
	shop.put(
		body,
		mold([
			[pill(0.235, 0.3, 18), top, [0, 0.27, 0], [0, 0, 0], [1.05, 1, 0.8]],
			...(coat
				? [
						...[-1, 1].map((s) => [pill(0.2, 0.36, 14), coat, [s * 0.105, 0.27, -0.015], [0, 0, 0], [0.86, 1, 0.98]]),
						...(pose === "stand" ? [[post(0.255, 0.31, 0.52, 20), coat, [0, -0.13, -0.02], [0, 0, 0], [1, 1, 0.8]]] : []),
						[brick(0.12, 0.09, 0.02, 0.01), "#dfe8f2", [0.14, 0.12, 0.19]],
						[brick(0.02, 0.62, 0.015, 0), "#c4d3e2", [0, 0.06, 0.205]],
					]
				: []),
			...(badge ? [[brick(0.13, 0.045, 0.02, 0), badge, [-0.12, 0.38, 0.2], [0, 0, 0], 1, 1.3], [brick(0.045, 0.13, 0.02, 0), badge, [-0.12, 0.38, 0.2], [0, 0, 0], 1, 1.3]] : []),
			...(stethoscope ? [[ring(0.15, 0.018, Math.PI * 1.15, 18, 6), "#2c3a4c", [0, 0.44, 0.13], [-0.35, 0, Math.PI * 0.93]], [post(0.04, 0.04, 0.03, 12), "#c9d3de", [0.09, 0.25, 0.2], [Math.PI / 2, 0, 0]]] : []),
		])
	);
	const head = new Group();
	head.position.y = 0.6;
	body.add(head);
	shop.put(
		head,
		mold([
			...face(tone, { glasses, brow: hair === "scarf" ? "#2b1d17" : tint === "#d8d8d8" ? "#9a9a9a" : tint }),
			...hairs[hair](tint),
			...(headset ? [[ring(0.33, 0.028, Math.PI, 22, 6), "#2a3142", [0, 0.34, 0]], ...[-1, 1].map((s) => [post(0.1, 0.1, 0.09, 16), headset, [s * 0.3, 0.32, 0], [0, 0, Math.PI / 2], 1, 0.9])] : []),
		])
	);
	/* Two joints per arm. Turning a joint around x by less than 0 brings it to the front. */
	const arms = [-1, 1].map((s) => {
		const shoulder = new Group();
		shoulder.position.set(s * 0.285, 0.42, 0);
		body.add(shoulder);
		shop.put(shoulder, mold([[pill(0.08, 0.2), sleeve, [0, -0.13, 0]]]));
		const elbow = new Group();
		elbow.position.y = -0.27;
		shoulder.add(elbow);
		shop.put(elbow, mold([[pill(0.07, 0.17), sleeve, [0, -0.09, 0]], [ball(0.075, 12, 8), tone, [0, -0.24, 0]]]));
		const hand = new Group();
		hand.position.y = -0.27;
		elbow.add(hand);
		return { shoulder, elbow, hand, side: s };
	});
	const one = {
		root, body, head, arms,
		left: arms[0],
		right: arms[1],
		/** `up` swings the whole arm forward, `bend` the elbow, `out` moves it away from the body. */
		arm(which, up, bend, out = 0.12) {
			which.shoulder.rotation.set(-up, 0, which.side * out);
			which.elbow.rotation.x = -bend;
		},
		/** Breathing, so nobody stands there like a statue. */
		breathe(clock, seed = 0) {
			body.scale.y = 1 + Math.sin(clock * 1.8 + seed) * 0.008;
		},
	};
	one.arm(one.left, 0.05, 0.25);
	one.arm(one.right, 0.05, 0.25);
	return one;
}
