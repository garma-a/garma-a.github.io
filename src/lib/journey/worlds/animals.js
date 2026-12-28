import { Color, InstancedMesh, Object3D } from "three";
import { assemble } from "./clay.js";

/* Dogs and cats. Their pieces were sculpted before (tools/sculpt/models/animals.js). They look toward +x. */

const COLOURS = { fur: "#ffffff", ear: "#c9b3a6", rim: "#241a18", black: "#0d0a0c", glint: "#ffffff", nose: "#2b2124", tongue: "#e8837f", collar: "#6b3f2a", tag: "#e0ab4a", pink: "#eaa79c", whisker: "#efe8df" };

/* Where the joints are, which coats there are, and the colour of the eyes. */
const kinds = {
	dog: {
		at: { hip: [-0.2, 0.42], head: [0.315, 0.645, 0], tail: [-0.27, 0.49, 0], legs: [[-0.205, 0.36, -0.06], [-0.205, 0.36, 0.06], [0.18, 0.36, -0.058], [0.18, 0.36, 0.058]], sink: 0.2 },
		coats: ["#d8bd92", "#8a5633", "#b87a45", "#ddcdb2", "#5c4030", "#cf9b6a"],
		iris: "#3d2414",
	},
	cat: {
		at: { hip: [-0.16, 0.27], head: [0.215, 0.42, 0], tail: [-0.225, 0.33, 0], legs: [[-0.17, 0.237, -0.042], [-0.17, 0.237, 0.042], [0.13, 0.237, -0.038], [0.13, 0.237, 0.038]], sink: 0.12 },
		coats: ["#6d6a70", "#d9cfc0", "#b87a45", "#cf8f52"],
		iris: "#9dae3c",
	},
};
/** One piece of an animal, for the whole herd. */
const piece = (kind, part) => assemble("animals", [`${kind}-${part}`], { ...COLOURS, iris: kinds[kind].iris }, ["fur", "ear"]).rotateY(Math.PI / 2);

/**
 * A herd of one kind, drawn with a handful of instanced meshes. Every member is a plain object:
 * { x, y, z, yaw, s, run (0 to 1), sit (0 to 1), look, nod, color }.
 */
export function herd(parent, workshop, kind, members) {
	const { at, coats } = kinds[kind];
	const rig = new Object3D();
	const make = (part, per = 1) => {
		const mesh = new InstancedMesh(piece(kind, part), workshop.paint, members.length * per);
		mesh.frustumCulled = false;
		mesh.castShadow = mesh.receiveShadow = true;
		for (let i = 0; i < members.length * per; i++) mesh.setColorAt(i, new Color(members[Math.floor(i / per)].color ?? coats[Math.floor(i / per) % coats.length]));
		parent.add(mesh);
		return mesh;
	};
	const limb = () => {
		const object = new Object3D();
		rig.add(object);
		return object;
	};
	const joints = { body: limb(), head: limb(), tail: limb(), legs: at.legs.map(limb) };
	const meshes = { body: make("body"), head: make("head"), tail: make("tail"), back: make("back", 2), front: make("front", 2) };
	joints.head.rotation.order = "YZX";

	return {
		members,
		meshes: Object.values(meshes),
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
				const lean = (joint, x, y) => joint.position.set(hipX + 0.02 * sit + (x - hipX) * cos - (y - hipY) * sin, hipY - at.sink * sit + (x - hipX) * sin + (y - hipY) * cos, 0);
				lean(joints.body, 0, 0);
				lean(joints.head, at.head[0], at.head[1] + Math.sin(clock * 2 + seed) * 0.008);
				lean(joints.tail, at.tail[0], at.tail[1]);
				joints.body.rotation.z = sit * 0.62;
				joints.head.rotation.set(m.tilt ?? 0, (m.look ?? 0) + Math.sin(clock * 0.6 + seed) * 0.12, (m.nod ?? 0) + stride * 0.1);
				joints.tail.rotation.set(Math.sin(clock * (4 + run * 14 + (m.happy ?? 0) * 16) + seed) * (0.25 + (m.happy ?? 0) * 0.45), 0, 0);
				joints.legs.forEach((joint, n) => {
					const back = n < 2;
					joint.position.set(at.legs[n][0] + (back ? 0.03 * sit : 0.02 * sit), at.legs[n][1] - (back ? at.sink * 0.9 * sit : 0), at.legs[n][2] * (back ? 1 + sit * 0.4 : 1));
					joint.rotation.z = back && sit ? 1.25 * sit : stride * (n === 0 || n === 3 ? 0.95 : -0.95);
				});
				rig.updateMatrixWorld();
				for (const part of ["body", "head", "tail"]) meshes[part].setMatrixAt(i, joints[part].matrixWorld);
				joints.legs.forEach((joint, n) => meshes[n < 2 ? "back" : "front"].setMatrixAt(i * 2 + (n % 2), joint.matrixWorld));
			});
			for (const mesh of Object.values(meshes)) mesh.instanceMatrix.needsUpdate = true;
		},
	};
}
