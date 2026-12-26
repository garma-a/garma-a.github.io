import { InstancedMesh, MeshBasicMaterial } from "three";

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
