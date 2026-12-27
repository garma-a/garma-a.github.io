import { herd } from "../../src/lib/journey/worlds/animals.js";
export default (kit, scene) => {
	const all = [
		herd(scene, kit.shop, "dog", [{ x: -1.9, z: 0, yaw: -1.2 }, { x: -1, z: 0.1, yaw: -0.9, sit: 1, happy: 1 }]),
		herd(scene, kit.shop, "cat", [{ x: 0, z: 0, yaw: -0.8 }, { x: 0.8, z: 0.1, yaw: -1.4, sit: 1 }]),
		herd(scene, kit.shop, "bunny", [{ x: 1.7, z: 0.1, yaw: -1.1 }]),
	];
	return (clock) => all.forEach((one) => one.update(clock));
};
