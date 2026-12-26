import { InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { mix } from "./palettes.js";
import { RISE } from "./road.js";
import { brick, mold, post } from "./worlds/mold.js";

/* What stands along the road between the stops. Everything here is built for a part of the road:
   a function that fills a group and returns what has to happen in every frame. */

/** A highway sign over the road, with advice nobody asked for. */
export function roadside(kit, group, at, { z, lines }) {
	const { x, y, turn } = at(z);
	const sign = kit.shop.put(
		group,
		mold([
			...[-2.05, 2.05].flatMap((side) => [
				[post(0.07, 0.09, 5.1, 10), "#8b95a5", [side, 2.55, -0.12]],
				[brick(0.34, 0.14, 0.34, 0.04), "#3a4150", [side, 0.05, -0.12]],
			]),
			[brick(4.3, 0.09, 0.09, 0.02), "#8b95a5", [0, 5.02, -0.12]],
			[brick(3.95, 1.55, 0.12, 0.05), kit.palette.frame, [0, 4.08, 0]],
			// Two lamps that light the board from above.
			...[-1.1, 1.1].flatMap((side) => [
				[brick(0.05, 0.05, 0.5, 0), "#8b95a5", [side, 5.1, 0.12]],
				[brick(0.4, 0.06, 0.12, 0.02), "#fff3df", [side, 5.05, 0.38], [0.4, 0, 0], 1, 2.2],
			]),
		]),
		x,
		y + RISE,
		z,
		turn
	);
	const texture = kit.sheet(1024, 380, (pen, done) => {
		pen.fillStyle = mix(kit.palette.dark, kit.palette.frame, 0.35);
		pen.fillRect(0, 0, 1024, 380);
		pen.strokeStyle = "#ffffff";
		pen.lineWidth = 9;
		pen.beginPath();
		pen.roundRect(20, 20, 984, 340, 34);
		pen.stroke();
		pen.textAlign = "center";
		lines.forEach((line, n) => {
			let size = n ? 84 : 104;
			do pen.font = `${n ? 500 : 600} ${(size -= 2)}px "Space Grotesk", system-ui, sans-serif`;
			while (pen.measureText(line).width > 890);
			pen.fillStyle = n ? "#e4eaf4" : "#ffffff";
			pen.fillText(line, 512, n ? 288 : 172);
		});
		done();
	});
	const face = new Mesh(new PlaneGeometry(3.78, 1.4), new MeshBasicMaterial({ map: texture }));
	face.position.set(0, 4.08, 0.075);
	sign.add(face);
	return () => {};
}

/** Blocks without a name behind everything else, so the machine feels bigger than the stops. */
export function skyline(kit, group, at, { from, to, clear, gap = 2, columns = 2, low = 0, tall = 2.6 }) {
	const blocks = [];
	for (let z = from; z > to; z -= gap) {
		for (const side of [-1, 1]) {
			for (let column = 0; column < columns; column++) {
				const chance = kit.seeded(z * 1.7 + side * 5 + column * 11);
				if (chance < 0.2) continue;
				blocks.push({ x: at(z).x + side * (clear + column * 1.8 + chance * 0.7), z, y: low, h: 0.6 + chance * chance * tall * (column ? 1.9 : 1), lit: 0 });
			}
		}
	}
	const planted = (geometry, material) => {
		const mesh = new InstancedMesh(geometry, material, blocks.length);
		group.add(mesh);
		return mesh;
	};
	const cores = planted(kit.roughCube, kit.metal);
	const bars = planted(kit.barShape, new MeshBasicMaterial());
	const shells = planted(kit.roughCube, kit.glass);
	shells.userData.fancy = true;
	blocks.forEach((b, i) => {
		kit.place(cores, i, b.x, b.y + b.h * 0.42, b.z, 0.82, b.h * 0.8, 0.82);
		kit.place(shells, i, b.x, b.y + b.h / 2, b.z, 1.16, b.h, 1.16);
		kit.place(bars, i, b.x, b.y + b.h * 0.84, b.z, 1, 1, 1);
		bars.setColorAt(i, kit.asleep);
	});
	for (const mesh of [cores, bars, shells]) mesh.computeBoundingSphere();
	return (clock, dt) => {
		const { x, z } = kit.ball;
		const ease = 1 - Math.exp(-dt * 7);
		blocks.forEach((b, i) => {
			const warm = Math.max(0, 1 - Math.hypot(b.x - x, b.z - z) / 6);
			b.lit += (Math.max(warm, z < b.z ? 0.12 : 0) - b.lit) * ease;
			bars.setColorAt(i, kit.color.copy(kit.asleep).lerp(i % 3 ? kit.hot : kit.warm, Math.min(1, b.lit * 1.4)));
		});
		bars.instanceColor.needsUpdate = true;
	};
}
