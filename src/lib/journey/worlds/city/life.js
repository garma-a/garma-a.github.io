import { Shape } from "three";
import { ball, cut, mold } from "../mold.js";
import { car, microbus } from "./vehicles.js";

/* Moving things. Everything comes from the clock, nothing is stored between frames. */

function wing() {
	const s = new Shape();
	s.moveTo(0, 0);
	s.lineTo(0.16, 0.04);
	s.lineTo(0.02, 0.07);
	s.closePath();
	return cut(s, 0.008, 0, 1);
}

export function birds(kit, group, { x = 0, z = 0, y = 6.2, n = 6 } = {}) {
	const flap = wing();
	const bird = mold(() => [
		[ball(0.045, 6, 4), "#4a4e58", [0, 0, 0], [0, 0, 0], [1.5, 0.7, 0.85], 0, "fur"],
		[flap, "#3a3e48", [-0.02, 0, 0], [0, 0.2, 0.4], 1, 0, "fur"],
		[flap, "#3a3e48", [0.02, 0, 0], [0, Math.PI - 0.2, -0.4], 1, 0, "fur"],
	]);
	const flock = kit.shop.plant(group, bird, Array.from({ length: n }, (_, i) => ({ x, y, z, i })));
	return (clock) => {
		for (let i = 0; i < n; i++) {
			const a = clock * 0.35 + i * 1.1;
			const r = 1.6 + (i % 3) * 0.35;
			flock.move(i, {
				x: x + Math.cos(a) * r,
				y: y + Math.sin(clock * 1.4 + i) * 0.25,
				z: z + Math.sin(a) * r * 0.7,
				ry: -a + Math.PI / 2,
				rz: Math.sin(clock * 9 + i) * 0.35,
			});
		}
		flock.done();
	};
}

export function cars(kit, group, { x, z, span = 10 } = {}) {
	const ride = kit.shop.put(group, kit.seeded(z) > 0.5 ? microbus : car, x, 0, z, 0);
	return (clock) => {
		const t = (clock * 0.08 + kit.seeded(z * 1.7)) % 1;
		ride.position.z = z - span / 2 + t * span;
	};
}

export function laundry(kit, group, spots) {
	const cloth = mold(() => [
		[ball(0.02, 5, 4), "#5a5e66", [0, 0.12, 0], [0, 0, 0], [8, 0.2, 0.2], 0, "metal"],
		[ball(0.07, 6, 4), "#d8d0c0", [-0.08, -0.04, 0], [0.1, 0.2, 0.08], [1.3, 1.7, 0.12], 0, "cloth"],
		[ball(0.06, 6, 4), "#4a6884", [0.1, -0.06, 0.02], [-0.08, -0.15, -0.1], [1.2, 1.9, 0.12], 0, "cloth"],
	]);
	const hung = kit.shop.plant(group, cloth, spots);
	return (clock) => {
		spots.forEach((spot, i) => hung.move(i, { ...spot, rz: Math.sin(clock * 1.3 + i) * 0.18, rx: Math.sin(clock * 0.9 + i * 1.4) * 0.08 }));
		hung.done();
	};
}

export function steam(kit, group, spots) {
	const puff = mold(() => [[ball(0.07, 6, 5), "#d8dce4", [0, 0, 0], [0, 0, 0], 1, 0.12, "glass"]]);
	const cloud = kit.shop.plant(group, puff, spots);
	return (clock) => {
		spots.forEach((spot, i) => {
			const t = (clock * 0.35 + kit.seeded(i * 3.1)) % 1;
			cloud.move(i, { ...spot, y: (spot.y ?? 0.1) + t * 0.9, s: 0.4 + t * 1.1 });
		});
		cloud.done();
	};
}

export function flags(kit, group, spots) {
	const cloth = mold(() => [
		[ball(0.015, 5, 4), "#5a5e66", [0, 0, 0], [0, 0, 0], [0.3, 8, 0.3], 0, "metal"],
		[ball(0.1, 6, 4), "#c45a62", [0.14, 0.18, 0], [0, 0, 0], [1.6, 0.85, 0.1], 0, "cloth"],
	]);
	const hung = kit.shop.plant(group, cloth, spots);
	return (clock) => {
		spots.forEach((spot, i) => hung.move(i, { ...spot, ry: (spot.ry ?? 0) + Math.sin(clock * 2.1 + i) * 0.25 }));
		hung.done();
	};
}

export function boats(kit, group, spots) {
	const hull = mold(() => [
		[ball(0.55, 8, 6), "#8a6248", [0, 0.1, 0], [0, 0, 0], [0.42, 0.26, 1.45], 0, "wood"],
		[ball(0.08, 6, 4), "#5a4030", [0, 0.55, 0], [0, 0, 0], [0.3, 6, 0.3], 0, "wood"],
		[ball(0.7, 6, 4), "#f1ece2", [0.08, 0.95, 0], [0, 0.15, 0], [0.06, 1.15, 0.72], 0, "cloth"],
	]);
	const fleet = kit.shop.plant(group, hull, spots);
	return (clock) => {
		spots.forEach((spot, i) => fleet.move(i, { ...spot, x: spot.x + Math.sin(clock * 0.25 + i) * 0.4, rz: Math.sin(clock * 0.4 + i) * 0.04 }));
		fleet.done();
	};
}
