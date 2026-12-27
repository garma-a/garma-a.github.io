import { Group, Mesh, MeshBasicMaterial, RingGeometry, Shape } from "three";
import { herd } from "../worlds/animals.js";
import { ball, brick, cut, lathe, mold, post, ring } from "../worlds/mold.js";
import { around } from "./parts/furniture.js";
import { framed } from "./parts/signs.js";

// The two halves of the town, one on each side of the road.
const NEAR = 1.42;
const FAR = 4.7;
const [BACK, FRONT] = [-3.3, 2.5];
const GROUND = 0.1;

const roofed = (w, ridge, eave, deep, rows) => {
	const lean = Math.atan2(ridge - eave, w);
	const long = Math.hypot(ridge - eave, w);
	return [-1, 1].flatMap((s) =>
		around(rows, (i) => {
			const t = (i + 0.5) / rows;
			return [brick(long / rows + 0.012, 0.014, deep, 0.002), i % 2 ? "#c9603f" : "#d8714d", [s * w * (1 - t), eave + (ridge - eave) * t + 0.012, 0], [0, 0, -s * (lean - 0.09)], 1, 0, "paper"];
		})
	);
};
/** A house as large as a shoe box: walls, a roof with rows of tiles, windows with frames, and a path. */
const cottage = mold(() => [
	[brick(0.42, 0.33, 0.4, 0.008), "#ffffff", [0, 0.165, 0], [0, 0, 0], 1, 0, "plaster"],
	[cut(new Shape().moveTo(-0.21, 0).lineTo(0.21, 0).lineTo(0, 0.19).closePath(), 0.4, 0, 1), "#ffffff", [0, 0.33, -0.2], [0, 0, 0], 1, 0, "plaster"],
	[brick(0.44, 0.04, 0.42, 0.006), "#8f8078", [0, 0.02, 0], [0, 0, 0], 1, 0, "hewn"],
	...roofed(0.255, 0.535, 0.305, 0.47, 6),
	[post(0.016, 0.016, 0.48, 8), "#a84a30", [0, 0.548, 0], [Math.PI / 2, 0, 0], 1, 0, "paper"],
	...[-1, 1].flatMap((s) => [[brick(0.345, 0.022, 0.014, 0.003), "#f7efe0", [s * 0.128, 0.418, 0.238], [0, 0, -s * 0.734], 1, 0, "wood"]]),
	// The chimney.
	[brick(0.062, 0.2, 0.062, 0.003), "#b5674c", [0.12, 0.52, -0.08], [0, 0, 0], 1, 0, "bricks"],
	[brick(0.076, 0.018, 0.076, 0.004), "#8a4a38", [0.12, 0.62, -0.08], [0, 0, 0], 1, 0, "hewn"],
	// The door with a step, a knob, and a flap for whoever has four legs.
	[brick(0.115, 0.19, 0.014, 0.003), "#f7efe0", [0, 0.125, 0.202], [0, 0, 0], 1, 0, "wood"],
	[brick(0.09, 0.17, 0.016, 0.003), "#1f6b62", [0, 0.12, 0.206], [0, 0, 0], 1, 0, "wood"],
	[brick(0.04, 0.05, 0.004, 0.001), "#154b45", [0, 0.065, 0.216], [0, 0, 0], 1, 0, "leather"],
	[ball(0.007, 7, 5), "#e0b04a", [0.03, 0.12, 0.219], [0, 0, 0], 1, 0, "gold"],
	[brick(0.14, 0.022, 0.07, 0.004), "#a39a92", [0, 0.036, 0.235], [0, 0, 0], 1, 0, "hewn"],
	...[-0.135, 0.135].flatMap((x) => [
		[brick(0.094, 0.104, 0.012, 0.003), "#f7efe0", [x, 0.2, 0.202], [0, 0, 0], 1, 0, "wood"],
		[brick(0.074, 0.084, 0.012, 0), "#ffd99a", [x, 0.2, 0.2045], [0, 0, 0], 1, 1.25],
		[brick(0.006, 0.084, 0.008, 0), "#f7efe0", [x, 0.2, 0.209], [0, 0, 0], 1, 0, "wood"],
		[brick(0.074, 0.006, 0.008, 0), "#f7efe0", [x, 0.205, 0.209], [0, 0, 0], 1, 0, "wood"],
		...[-1, 1].map((s) => [brick(0.03, 0.096, 0.008, 0.002), "#5f8f86", [x + s * 0.061, 0.2, 0.207], [0, 0, 0], 1, 0, "wood"]),
		[brick(0.1, 0.024, 0.026, 0.004), "#8a5f3c", [x, 0.14, 0.218], [0, 0, 0], 1, 0, "wood"],
		...around(5, (i) => [ball(0.012, 6, 4), ["#e8604a", "#f7c9b0", "#ffd98c"][i % 3], [x - 0.036 + i * 0.018, 0.158 + (i % 2) * 0.004, 0.219], [0, 0, 0], 1, 0, "cloth"]),
	]),
	...around(3, (i) => [post(0.03 - i * 0.003, 0.032 - i * 0.003, 0.008, 9), "#b8aea2", [Math.sin(i * 2) * 0.012, 0.006, 0.3 + i * 0.062], [0, i, 0], 1, 0, "hewn"]),
]);
/** A young tree with a stake. Its crown is a pile of leaves, not a ball. */
const sapling = mold(() => [
	[post(0.014, 0.026, 0.26, 8), "#5b4030", [0, 0.13, 0], [0, 0, 0.05], 1, 0, "bark"],
	[post(0.007, 0.007, 0.24, 5), "#a98a5c", [0.05, 0.12, 0.02], [0, 0, 0], 1, 0, "wood"],
	...around(15, (i, a) => {
		const h = i / 15;
		const r = 0.115 * Math.sin(0.5 + h * 2.3);
		return [ball(0.062 + ((i * 7) % 5) * 0.008, 7, 5), ["#4a8f58", "#5fa665", "#3f8050", "#7cb870"][(i * 3) % 4], [Math.cos(a * 5.3) * r, 0.24 + h * 0.23, Math.sin(a * 5.3) * r], [a, a * 2, 0], [1, 0.8, 1], 0, "leaf"];
	}),
]);
/** One field of a white fence. */
const fence = mold(() => [
	...[0.05, 0.115].map((y) => [brick(0.5, 0.016, 0.01, 0.002), "#efe6d4", [0, y, 0], [0, 0, 0], 1, 0, "wood"]),
	...around(6, (i) => [cut(new Shape().moveTo(-0.017, 0).lineTo(0.017, 0).lineTo(0.017, 0.14).lineTo(0, 0.165).lineTo(-0.017, 0.14).closePath(), 0.01, 0, 1), "#fbf4e6", [(i - 2.5) * 0.083, 0, 0.004], [0, 0, ((i * 5) % 3 - 1) * 0.02], 1, 0, "wood"]),
]);

/** Pupzy: a small town with the road as its main street. Drop a pin and the nearest dogs run to it. */
export function pupzy(kit, group) {
	const { seeded, shop, palette } = kit;
	const middle = (NEAR + FAR) / 2;
	const [wide, long] = [FAR - NEAR, FRONT - BACK];
	// A piece of land on each side: a wall of stones, a lawn, and a fence to the road.
	const land = mold([
		[brick(wide + 0.16, 0.13, long + 0.16, 0.02), "#a3978a", [0, 0.02, 0], [0, 0, 0], 1, 0, "hewn"],
		[brick(wide, 0.09, long, 0.01), "#4c9463", [0, GROUND - 0.045, 0], [0, 0, 0], 1, 0, "grass"],
	]);
	const tiles = [-1, 1].map((side) => shop.put(group, land, side * middle, 0, (FRONT + BACK) / 2)).map((one) => one.children[0]);
	shop.plant(group, fence, [-1, 1].flatMap((side) => around(Math.floor(long / 0.52), (i) => (i % 4 === 2 ? [] : [{ x: side * (NEAR + 0.07), y: GROUND, z: BACK + 0.3 + i * 0.52, ry: (side * Math.PI) / 2, s: 1.02 }]))));

	// Houses in rows, and every row stands a little higher than the one in front of it.
	const homes = [];
	const green = [];
	for (const side of [-1, 1]) {
		for (let row = 0; row < 3; row++) {
			for (let z = BACK + 0.5; z < FRONT - (row ? 0.2 : 1.4); z += 1.18) {
				const chance = seeded(z * 7.3 + row * 3.1 + side * 5);
				const spot = { x: side * (NEAR + 0.62 + row * 1.02), y: GROUND, z: z + (row % 2) * 0.4, ry: -side * (0.35 + chance * 0.4) };
				if (chance < 0.24) green.push({ ...spot, s: 1.7 + chance * 2 });
				else homes.push({ ...spot, s: 1.6 + row * 0.42 + chance * 0.3, color: ["#f7e6c8", "#e8c79a", "#fffaf0", "#f3d3b8"][Math.floor(chance * 97) % 4] });
				if (chance > 0.6) green.push({ ...spot, x: spot.x + side * 0.42, z: spot.z + 0.56, s: 1 + chance * 0.5 });
			}
		}
	}
	shop.plant(group, cottage, homes);
	shop.plant(group, sapling, green);

	const pin = new Group();
	const head = shop.put(pin, mold([
		[lathe([[0.001, 0], [0.012, 0.01], [0.1, 0.3], [0.17, 0.46], [0.19, 0.57], [0.17, 0.68], [0.11, 0.755], [0.001, 0.78]], 28), palette.key, [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
		[ring(0.1, 0.022, Math.PI * 2, 26, 8), "#fff6e6", [0, 0.57, 0.155], [0, 0, 0], 1, 0, "enamel"],
		[ball(0.085, 16, 10), "#fff6e6", [0, 0.57, 0.15], [0, 0, 0], [1, 1, 0.4], 0, "enamel"],
	]));
	pin.scale.setScalar(1.7);
	pin.visible = false;
	group.add(pin);
	const rings = [0, 1].map(() => {
		const ring = new Mesh(new RingGeometry(0.94, 1, 48), new MeshBasicMaterial({ color: kit.hot, transparent: true, depthWrite: false }));
		ring.rotation.x = -Math.PI / 2;
		ring.visible = false;
		group.add(ring);
		return ring;
	});

	// Two of them live on the road itself. They run after everything that rolls.
	const pack = herd(
		group,
		shop,
		"dog",
		kit.data.dogs.map((home, i) => ({ home, street: Math.abs(home.x) < NEAR, x: home.x, y: GROUND, z: home.y, yaw: seeded(i * 3.7) * 6, s: 1.5, sit: 1, wait: 0, stay: 0, to: null, seed: i }))
	);
	const heightAt = (x) => (Math.abs(x) > NEAR ? GROUND : 0);

	// The app itself, on a billboard in front of the town.
	const billboard = new Group();
	billboard.position.set(3.1, 0, -1.7);
	billboard.rotation.y = -0.3;
	group.add(billboard);
	shop.put(billboard, mold([
		...framed(3, 1.68, { frame: "#8a5f3c", face: palette.card, edge: 0.1, deep: 0.14, finish: "wood" }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + 3.45, z - 0.01], ...rest]),
		...[-1, 1].flatMap((s) => [
			[brick(0.13, 4.2, 0.13, 0.012), "#7a5236", [s * 1.15, 2.1, -0.2], [0, 0, 0], 1, 0, "wood"],
			[brick(0.09, 1.5, 0.07, 0.01), "#7a5236", [s * 1.15, 0.7, -0.5], [0.42, 0, 0], 1, 0, "wood"],
			[brick(0.3, 0.12, 0.3, 0.02), "#a3978a", [s * 1.15, 0.06, -0.2], [0, 0, 0], 1, 0, "hewn"],
		]),
		[brick(2.3, 0.08, 0.05, 0.01), "#8a5f3c", [0, 1.7, -0.2], [0, 0, 0.09], 1, 0, "wood"],
	]));
	kit.picture(billboard, kit.data.image, 3, 1.68, 0, 3.45, 0.005, { whole: true });

	let pulse = -1;

	return {
		targets: tiles,
		click: ({ point }) => kit.tell("pin", { x: point.x - group.position.x, y: point.z - group.position.z }),
		act(action, { x, y, runners }) {
			pin.position.set(x, heightAt(x) + 1.4, y);
			pin.visible = true;
			pulse = 0;
			pack.members.forEach((d) => {
				const rank = runners.indexOf(d.home.name);
				if (rank < 0) return void ((d.to = null), (d.stay = 0));
				const angle = 0.6 + rank * 2.1;
				d.to = { x: x + Math.cos(angle) * 0.95, y: y + Math.sin(angle) * 0.75 };
				d.wait = rank * 0.18;
				d.stay = 7;
			});
			// The bubble hangs over whoever is first.
			const first = pack.members.find((d) => d.home.name === runners[0]);
			kit.say("WOOF! On my way!", { body: { getWorldPosition: (v) => group.localToWorld(v.set(first.x, first.y, first.z)) }, height: 1.2 });
		},
		update(dt, ease, clock) {
			const floor = heightAt(pin.position.x);
			if (pin.visible) pin.position.y += (floor - pin.position.y) * ease(8);
			head.position.y = 0.05 + Math.sin(clock * 3) * 0.03;
			head.rotation.y = Math.sin(clock * 1.2) * 0.5;
			if (pulse >= 0) pulse = (pulse + dt * 0.55) % 2;
			rings.forEach((ring, i) => {
				const t = ((pulse + i) % 2) / 2;
				ring.visible = pulse >= 0;
				ring.position.set(pin.position.x, floor + 0.16, pin.position.z);
				ring.scale.setScalar(0.2 + t * 2.4);
				ring.material.opacity = (1 - t) * 0.5;
			});
			const rolling = kit.ball.z - group.position.z;
			for (const d of pack.members) {
				d.stay = Math.max(0, d.stay - dt);
				d.wait = Math.max(0, d.wait - dt);
				const side = d.home.x < 0 ? -1 : 1;
				const chasing = d.street && rolling < 3.1;
				// Behind the ball, one on each side of the track, until the end of the street.
				const goal = chasing ? { x: side * 0.62, y: Math.max(BACK - 5, rolling + 0.9 + d.seed * 0.12) } : d.stay > 0 && d.to ? d.to : d.home;
				const dx = goal.x - d.x;
				const dy = goal.y - d.z;
				const far = Math.hypot(dx, dy);
				const running = far > 0.06 && d.wait === 0;
				if (running) {
					const step = Math.min(far, dt * (chasing ? 2.5 + far * 3 : d.stay > 0 ? 3.8 : 1.5 + far * 0.4));
					d.x += (dx / far) * step;
					d.z += (dy / far) * step;
				}
				const face = running ? Math.atan2(-dy, dx) : d.stay > 0 ? Math.atan2(d.z - pin.position.z, pin.position.x - d.x) : d.street ? -Math.PI / 2 - side * 0.5 : d.yaw;
				d.yaw += Math.atan2(Math.sin(face - d.yaw), Math.cos(face - d.yaw)) * ease(10);
				d.run = (d.run ?? 0) + ((running ? 1 : 0) - (d.run ?? 0)) * ease(12);
				d.sit += ((running ? 0 : 1) - d.sit) * ease(8);
				d.happy = d.stay > 0 || chasing ? 1 : 0.1;
				// The way over a garden fence is up.
				const crossing = running && !chasing ? 0.42 : 0;
				d.y += (heightAt(d.x) + crossing - d.y) * ease(12);
			}
			pack.update(clock);
		},
	};
}

pupzy.view = { width: 3.5, height: 2.05, middle: 2.05, eye: 2.5, dock: 3.9, power: 30 };
