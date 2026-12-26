import { Color, InstancedMesh, Object3D } from "three";
import { ball, brick, cone, mold, pill, ring } from "./mold.js";

const FUR = "#ffffff";
const DARK = "#1a1026";
const NOSE = "#241433";
const BELLY = "#efe6ff";

const face = (y, spread, x) =>
	[-1, 1].flatMap((side) => [
		[ball(0.032, 10, 8), DARK, [x, y, side * spread], [0, 0, 0], [0.7, 1.25, 1]],
		[ball(0.012, 6, 5), "#ffffff", [x + 0.022, y + 0.018, side * spread + 0.008], [0, 0, 0], 1, 1.6],
	]);

const leg = mold(() => [
	[pill(0.052, 0.17), FUR, [0, -0.12, 0]],
	[ball(0.066, 10, 7), BELLY, [0.022, -0.235, 0], [0, 0, 0], [1.3, 0.7, 1]],
]);

/* Every animal is a body with a head, a tail and four legs. They look toward +x. */
const kinds = {
	dog: {
		body: mold(() => [
			[pill(0.17, 0.3), FUR, [0, 0.4, 0], [0, 0, Math.PI / 2], [1.05, 1, 0.94]],
			[ball(0.17), BELLY, [0.13, 0.36, 0], [0, 0, 0], [0.9, 0.86, 0.85]],
			[pill(0.1, 0.1), FUR, [0.24, 0.53, 0], [0, 0, -0.6]],
			[ring(0.115, 0.026), "#a24bff", [0.235, 0.52, 0], [Math.PI / 2, 0.62, 0], 1, 2.4],
			[ball(0.03, 8, 6), "#ff3d9a", [0.33, 0.44, 0], [0, 0, 0], 1, 2.4],
		]),
		head: mold(() => [
			[ball(0.17), FUR, [0.05, 0.08, 0], [0, 0, 0], [1.02, 0.94, 0.95]],
			[ball(0.1), BELLY, [0.2, 0.025, 0], [0, 0, 0], [1.1, 0.74, 0.9]],
			[ball(0.036, 10, 8), NOSE, [0.302, 0.06, 0], [0, 0, 0], [0.9, 0.8, 1.2]],
			[ball(0.04, 8, 6), "#ff7fb4", [0.235, -0.05, 0], [0, 0, 0], [1, 0.35, 0.75]],
			...face(0.115, 0.075, 0.185),
			...[-1, 1].map((s) => [ball(0.09), "#8f7aa8", [-0.01, 0.07, s * 0.165], [s * 0.28, 0, 0.1], [0.72, 1.45, 0.42]]),
		]),
		tail: mold(() => [[pill(0.036, 0.17), FUR, [-0.08, 0.09, 0], [0, 0, 0.75]]]),
		at: { hip: [-0.19, 0.37], head: [0.3, 0.63, 0], tail: [-0.3, 0.45, 0], legs: [[-0.19, 0.3, -0.09], [-0.19, 0.3, 0.09], [0.17, 0.3, -0.09], [0.17, 0.3, 0.09]] },
		coats: ["#e8d9ff", "#8b63c9", "#c79bff", "#f4ecff", "#6d4aa8", "#ffc4e4"],
	},
	cat: {
		body: mold(() => [
			[pill(0.13, 0.28), FUR, [0, 0.37, 0], [0, 0, Math.PI / 2], [1, 1, 0.92]],
			[ball(0.12), BELLY, [0.14, 0.35, 0], [0, 0, 0], [0.9, 0.9, 0.82]],
			[ring(0.09, 0.02), "#ff3d9a", [0.2, 0.46, 0], [Math.PI / 2, 0.8, 0], 1, 2.4],
		]),
		head: mold(() => [
			[ball(0.155), FUR, [0.04, 0.05, 0], [0, 0, 0], [0.95, 0.88, 1.05]],
			[ball(0.06), BELLY, [0.165, 0.015, 0], [0, 0, 0], [0.8, 0.7, 1.2]],
			[ball(0.02, 8, 6), "#ff7fb4", [0.215, 0.04, 0]],
			...face(0.08, 0.075, 0.165),
			...[-1, 1].flatMap((s) => [
				[cone(0.07, 0.15, 5), FUR, [0.02, 0.21, s * 0.092], [s * 0.22, 0, 0]],
				[cone(0.04, 0.09, 5), "#ff9ccb", [0.045, 0.2, s * 0.092], [s * 0.22, 0, -0.1]],
				[brick(0.004, 0.006, 0.17, 0), "#cbb7e8", [0.17, 0.02, s * 0.13], [0.12 * s, 0, 0]],
			]),
		]),
		tail: mold(() => [
			[pill(0.028, 0.22), FUR, [-0.09, 0.09, 0], [0, 0, 0.9]],
			[pill(0.028, 0.16), FUR, [-0.2, 0.26, 0], [0, 0, 0.1]],
		]),
		at: { hip: [-0.16, 0.33], head: [0.27, 0.56, 0], tail: [-0.24, 0.42, 0], legs: [[-0.16, 0.29, -0.07], [-0.16, 0.29, 0.07], [0.15, 0.29, -0.07], [0.15, 0.29, 0.07]] },
		coats: ["#4a2f7a", "#f1e6ff", "#a57bdc", "#ffb3da"],
	},
	bunny: {
		body: mold(() => [
			[ball(0.19), FUR, [-0.03, 0.3, 0], [0, 0, 0], [1.2, 1, 0.95]],
			[ball(0.12), BELLY, [0.09, 0.27, 0], [0, 0, 0], [0.9, 0.95, 0.9]],
		]),
		head: mold(() => [
			[ball(0.135), FUR, [0.03, 0.04, 0]],
			[ball(0.055), BELLY, [0.135, 0, 0], [0, 0, 0], [0.8, 0.75, 1.2]],
			[ball(0.017, 8, 6), "#ff7fb4", [0.182, 0.025, 0]],
			...face(0.065, 0.075, 0.13),
			...[-1, 1].flatMap((s) => [
				[pill(0.037, 0.2), FUR, [-0.03, 0.26, s * 0.06], [s * 0.18, 0, 0.18]],
				[pill(0.02, 0.17), "#ff9ccb", [-0.008, 0.26, s * 0.062], [s * 0.18, 0, 0.18]],
			]),
		]),
		tail: mold(() => [[ball(0.07), BELLY, [-0.05, 0, 0]]]),
		at: { hip: [-0.12, 0.28], head: [0.18, 0.46, 0], tail: [-0.2, 0.32, 0], legs: [[-0.12, 0.28, -0.08], [-0.12, 0.28, 0.08], [0.1, 0.28, -0.07], [0.1, 0.28, 0.07]] },
		coats: ["#f5edff", "#c9a5f5", "#ffcbe6"],
	},
};

/**
 * A herd of one kind, drawn with a handful of instanced meshes. Every member is a plain object:
 * { x, y, z, yaw, s, run (0 to 1), sit (0 to 1), look, nod, color }.
 */
export function herd(parent, workshop, kind, members) {
	const { body, head, tail, at, coats } = kinds[kind];
	const rig = new Object3D();
	const make = (cast, per = 1) =>
		[cast.matte && [cast.matte, workshop.paint], cast.glow && [cast.glow, workshop.light]].filter(Boolean).map(([geometry, material], glow) => {
			const mesh = new InstancedMesh(geometry, material, members.length * per);
			mesh.frustumCulled = false;
			if (!glow) for (let i = 0; i < members.length * per; i++) mesh.setColorAt(i, new Color(members[Math.floor(i / per)].color ?? coats[Math.floor(i / per) % coats.length]));
			parent.add(mesh);
			return mesh;
		});
	const limb = () => {
		const object = new Object3D();
		rig.add(object);
		return object;
	};
	const joints = { body: limb(), head: limb(), tail: limb(), legs: at.legs.map(limb) };
	const meshes = { body: make(body), head: make(head), tail: make(tail), legs: make(leg, 4) };
	joints.head.rotation.order = "YZX";

	return {
		members,
		meshes: [...meshes.body, ...meshes.head, ...meshes.tail, ...meshes.legs],
		update(clock) {
			members.forEach((m, i) => {
				const seed = i * 1.7 + (m.seed ?? 0);
				const run = m.run ?? 0;
				const sit = m.sit ?? 0;
				const stride = Math.sin(clock * 15 + seed) * run;
				rig.position.set(m.x, (m.y ?? 0) + Math.abs(Math.sin(clock * 15 + seed)) * 0.09 * run, m.z);
				rig.rotation.set(0, m.yaw ?? 0, stride * 0.06);
				rig.scale.setScalar(m.s ?? 1);
				// Sitting: the hip sinks and everything on the back turns around it. The front legs stay straight.
				const cos = Math.cos(sit * 0.62);
				const sin = Math.sin(sit * 0.62);
				const [hipX, hipY] = at.hip;
				const lean = (joint, x, y) => joint.position.set(hipX + 0.02 * sit + (x - hipX) * cos - (y - hipY) * sin, hipY - 0.16 * sit + (x - hipX) * sin + (y - hipY) * cos, 0);
				lean(joints.body, 0, 0);
				lean(joints.head, at.head[0], at.head[1] + Math.sin(clock * 2 + seed) * 0.008);
				lean(joints.tail, at.tail[0], at.tail[1]);
				joints.body.rotation.z = sit * 0.62;
				joints.head.rotation.set(m.tilt ?? 0, (m.look ?? 0) + Math.sin(clock * 0.6 + seed) * 0.12, (m.nod ?? 0) + stride * 0.1);
				joints.tail.rotation.set(Math.sin(clock * (4 + run * 14 + (m.happy ?? 0) * 16) + seed) * (0.25 + (m.happy ?? 0) * 0.45), 0, 0);
				joints.legs.forEach((joint, n) => {
					const back = n < 2;
					joint.position.set(at.legs[n][0] + (back ? 0.03 * sit : 0.02 * sit), at.legs[n][1] - (back ? 0.14 * sit : 0), at.legs[n][2] * (back ? 1 + sit * 0.4 : 1));
					joint.rotation.z = back && sit ? 1.25 * sit : stride * (n === 0 || n === 3 ? 0.95 : -0.95);
				});
				rig.updateMatrixWorld();
				meshes.body.forEach((mesh) => mesh.setMatrixAt(i, joints.body.matrixWorld));
				meshes.head.forEach((mesh) => mesh.setMatrixAt(i, joints.head.matrixWorld));
				meshes.tail.forEach((mesh) => mesh.setMatrixAt(i, joints.tail.matrixWorld));
				joints.legs.forEach((joint, n) => meshes.legs.forEach((mesh) => mesh.setMatrixAt(i * 4 + n, joint.matrixWorld)));
			});
			for (const list of Object.values(meshes)) for (const mesh of list) mesh.instanceMatrix.needsUpdate = true;
		},
	};
}
