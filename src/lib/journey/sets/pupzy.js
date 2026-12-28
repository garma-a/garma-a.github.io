import { CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, RingGeometry, TubeGeometry, Vector3 } from "three";
import { herd } from "../worlds/animals.js";
import { brick, crossShape, cut, mold, post, ring } from "../worlds/mold.js";
import { casts, kennel } from "../worlds/things/park.js";
import { around } from "./parts/furniture.js";
import { framed } from "./parts/signs.js";

// The two halves of the yard, one on each side of the road.
const NEAR = 1.42;
const FAR = 4.7;
const [BACK, FRONT] = [-3.3, 2.5];
const GROUND = 0.1;

const flat = [0, 0, 0];
const COATS = ["#a8713f", "#d9c3a0", "#6d4a33", "#b98a55", "#4a3a33", "#c99a62"];

/** One field of a wire fence: two posts of wood, two wires, and a mesh that somebody repaired. 0.96 wide. */
const fence = mold(() => [
	[post(0.026, 0.03, 0.66, 8), "#6d543c", [-0.48, 0.33, 0], [0, 0, 0.02], 1, 0, "bark"],
	...[0.06, 0.32, 0.56].map((y) => [brick(0.96, 0.006, 0.006, 0), "#a4a8a6", [0, y, 0], flat, 1, 0, "metal"]),
	...around(13, (i) => [-1, 1].map((s) => [brick(0.004, 0.7, 0.004, 0), "#8d9290", [(i - 6) * 0.075, 0.31, s * 0.002], [0, 0, s * 0.76], [1, 0.98, 1], 0, "metal"])),
	...[0.32, 0.56].map((y) => [ring(0.03, 0.004, Math.PI * 2, 10, 4), "#c2c5c2", [-0.48, y, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"]),
]);

/** A hose of rubber that lies where it was used last. */
const hose = mold(() => [
	[new TubeGeometry(new CatmullRomCurve3(around(26, (i) => {
		const a = i * 0.72;
		const r = 0.34 - i * 0.006;
		return [i > 22 ? new Vector3(0.34 + (i - 22) * 0.2, 0.02, 0.1 + (i - 22) * 0.12) : new Vector3(Math.cos(a) * r, 0.02 + (i % 9) * 0.004, Math.sin(a) * r)];
	})), 120, 0.017, 6), "#3f6b4a", flat, flat, 1, 0, "rubber"],
	[post(0.022, 0.028, 0.11, 8), "#c79a45", [1, 0.03, 0.47], [0, 0.5, Math.PI / 2], 1, 0, "metal"],
]);

/** What a volunteer puts into the ground where help is needed: a pole with a round plate. */
const marker = (ink) => mold([
	[post(0.02, 0.02, 1.5, 10), "#c3c7c4", [0, 0.75, 0], flat, 1, 0, "metal"],
	[post(0.17, 0.2, 0.05, 16), "#4a4d4f", [0, 0.025, 0], flat, 1, 0, "rubber"],
	[post(0.26, 0.26, 0.022, 32), ink, [0, 1.42, 0.03], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
	[ring(0.245, 0.013, Math.PI * 2, 32, 6), "#f4ecdc", [0, 1.42, 0.042], flat, [1, 1, 0.4], 0, "enamel"],
	[cut(crossShape(0.13), 0.01, 0, 2), "#f4ecdc", [0, 1.42, 0.04], flat, 1, 0, "enamel"],
	...[1.34, 1.5].map((y) => [post(0.012, 0.012, 0.012, 6), "#8d9290", [0, y, 0.046], [Math.PI / 2, 0, 0], 1, 0, "metal"]),
]);

/** Pupzy: the yard of a shelter with the road in its middle. Call for help and the nearest dogs run to it. */
export function pupzy(kit, group) {
	const { seeded, shop, palette, rich } = kit;
	const middle = (NEAR + FAR) / 2;
	const [wide, long] = [FAR - NEAR, FRONT - BACK];
	const c = casts(rich);
	// A piece of land on each side: kerb stones, and soil that many paws made hard.
	const land = mold([
		[brick(wide, 0.1, long, 0.006), "#9c8260", [0, GROUND - 0.05, 0], flat, 1, 0, "soil"],
		...[-1, 1].flatMap((s) => around(11, (i) => [brick(0.13, 0.17, long / 11 - 0.02, 0.01), i % 3 ? "#a79c89" : "#938975", [s * (wide / 2 + 0.05), 0.045, ((i + 0.5) / 11 - 0.5) * long], [0, 0, ((i * 5) % 3 - 1) * 0.02], 1, 0, "stone"])),
		...[-1, 1].flatMap((s) => around(6, (i) => [brick(wide / 6 - 0.02, 0.17, 0.13, 0.01), i % 2 ? "#a79c89" : "#8f8571", [((i + 0.5) / 6 - 0.5) * wide, 0.045, s * (long / 2 + 0.05)], flat, 1, 0, "stone"])),
	]);
	const tiles = [-1, 1].map((side) => shop.put(group, land, side * middle, 0, (FRONT + BACK) / 2)).map((one) => one.children[0]);
	shop.plant(group, fence, [-1, 1].flatMap((side) => around(6, (i) => (i === 3 ? [] : [{ x: side * (NEAR + 0.1), y: GROUND - 0.02, z: BACK + 0.55 + i * 0.96, ry: (side * Math.PI) / 2 }]))));
	// The kennels stand at the back, and every one looks to the road.
	shop.plant(group, kennel, [
		{ x: -3.75, z: -2.5, ry: 1.15 }, { x: -3.85, z: -0.75, ry: 1.4 }, { x: -3.8, z: 1.35, ry: 1.25 },
		{ x: 3.8, z: -1.55, ry: -1.3 }, { x: 3.85, z: 0.05, ry: -1.15 },
	].map((spot, i) => ({ ...spot, y: GROUND, s: 1.1 + (i % 2) * 0.08 })));
	shop.put(group, c.feed, -2.35, GROUND, -0.35, 0.5, 0.95);
	shop.put(group, c.feed, 2.35, GROUND, -0.35, -2.4, 0.9);
	shop.put(group, c.tap, 3.95, GROUND, 1.65, -1.1, 1.1);
	shop.put(group, hose, 3.0, GROUND, 2.05, 2.6);
	// Grass survives only where nobody walks.
	shop.strew(group, [[c.tuft, around(rich ? 46 : 20, (i) => {
		const side = i % 2 ? 1 : -1;
		const luck = seeded(i * 4.7);
		const edge = i % 3;
		return [{ x: side * (edge ? FAR - 0.1 - luck * 0.35 : NEAR + 0.12 + luck * 0.14), y: GROUND, z: BACK + 0.2 + seeded(i * 9.1) * (long - 0.4), ry: luck * 6, s: 0.7 + luck * 0.6 }];
	})]]);

	const pin = new Group();
	const head = shop.put(pin, marker(palette.key));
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
		kit.data.dogs.map((home, i) => ({ home, street: Math.abs(home.x) < NEAR, x: home.x, y: GROUND, z: home.y, yaw: seeded(i * 3.7) * 6, s: 1.3, color: COATS[i % COATS.length], sit: 1, wait: 0, stay: 0, to: null, seed: i }))
	);
	const heightAt = (x) => (Math.abs(x) > NEAR ? GROUND : 0);

	// The app itself, on a billboard at the end of the yard.
	const billboard = new Group();
	billboard.position.set(3.1, 0, -2.75);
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
			// The pole still swings a little after it went into the ground.
			head.rotation.z = pulse >= 0 ? Math.sin(clock * 9) * 0.05 * Math.max(0, 1 - pulse) : 0;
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
