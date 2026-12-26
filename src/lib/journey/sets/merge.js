import { CatmullRomCurve3, CylinderGeometry, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { ball, brick, cone, mold, post, ring } from "../worlds/mold.js";

const STUDS = 9;
const PARTY = 99;
const LEASH = 9;

/** A road sign with two lines that become one. */
const mergeSign = mold(() => [
	[post(0.045, 0.06, 2.5, 10), "#8a97a6", [0, 1.25, -0.06]],
	[brick(1.02, 1.02, 0.07, 0.05), "#f0f6fc", [0, 2.55, 0], [0, 0, Math.PI / 4]],
	[brick(0.9, 0.9, 0.05, 0.04), "#8a55e8", [0, 2.55, 0.03], [0, 0, Math.PI / 4]],
	[brick(0.09, 0.78, 0.03, 0), "#ffffff", [-0.06, 2.55, 0.07], [0, 0, 0], 1, 1.1],
	[cone(0.13, 0.19, 3), "#ffffff", [-0.06, 2.98, 0.07], [0, 0, 0], [1, 1, 0.2], 1.1],
	[brick(0.09, 0.42, 0.03, 0), "#3fca5c", [0.1, 2.36, 0.07], [0, 0, 0.72], 1, 1.7],
]);

/**
 * Open source: the road is the main line of 99, and a pull request comes in over a merge lane.
 * The plugin keeps AI on a leash, so here it is, on a leash. And a merge is worth 99 balloons.
 */
export function merge(kit, group) {
	const { shop, seeded } = kit;

	/* ── The merge lane ── */
	const lane = new CatmullRomCurve3(
		[[5, 4.4], [3.4, 3.1], [2.25, 1.9], [1.95, 0.2], [1.65, -1.9], [0.6, -4], [0, -5.6], [0, -9], [0, -15]].map(([x, z]) => new Vector3(x, 0, z))
	);
	// How far along the lane the commit is: where it waits, where it stops for the review, and gone.
	const PLACES = { idle: 0.225, open: 0.35, merged: 1 };
	const JOINED = 0.55;
	const bed = new Mesh(new TubeGeometry(lane, 60, 0.44, 8), new MeshStandardMaterial({ color: "#1d2630", metalness: 0.4, roughness: 0.6 }));
	const edge = new Mesh(new TubeGeometry(lane, 60, 0.5, 8), new MeshBasicMaterial({ color: "#8957e5" }));
	bed.scale.y = 0.14;
	edge.scale.y = 0.06;
	const trace = new Mesh(new TubeGeometry(lane, 90, 0.035, 5), new MeshBasicMaterial({ color: "#3b4654" }));
	const path = new Mesh(new TubeGeometry(lane, 90, 0.05, 6), new MeshBasicMaterial({ color: kit.hot }));
	trace.position.y = path.position.y = 0.075;
	const pathLength = path.geometry.index.count;
	// On the road itself the track takes over.
	for (const line of [bed, edge, trace]) line.geometry.setDrawRange(0, Math.floor((line.geometry.index.count * JOINED) / 48) * 48);
	path.geometry.setDrawRange(0, 0);
	group.add(bed, edge, trace, path);

	// Every light in the road is a commit.
	const studs = new InstancedMesh(new CylinderGeometry(0.17, 0.19, 0.05, 20), new MeshBasicMaterial(), STUDS);
	const commits = Array.from({ length: STUDS }, (_, i) => ({ x: 0.62 * (i % 2 ? 1 : -1), z: -3 - i * 1.3, kick: 0 }));
	const matrix = new Matrix4();
	commits.forEach((c, i) => {
		studs.setMatrixAt(i, matrix.makeTranslation(c.x, 0.02, c.z));
		studs.setColorAt(i, kit.asleep);
	});
	studs.computeBoundingSphere();
	group.add(studs);

	const mine = new Mesh(new SphereGeometry(0.21, 24, 16), kit.glow);
	const name = kit.sign("garma-a", 1.1);
	group.add(mine, name);
	shop.put(group, mergeSign, 2.55, 0, -2.9, -0.25);

	/* ── 99, in foil ── */
	const tail = new CatmullRomCurve3([new Vector3(0.5, 0.36, 0), new Vector3(0.52, 0, 0), new Vector3(0.36, -0.48, 0), new Vector3(0.02, -0.8, 0), new Vector3(-0.32, -0.88, 0)]);
	const nine = mold([
		[ring(0.5, 0.25, Math.PI * 2, 40, 16), "#fff", [0, 0.42, 0]],
		[new TubeGeometry(tail, 26, 0.25, 16), "#fff"],
		[ball(0.25, 16, 12), "#fff", [-0.32, -0.88, 0]],
	]).matte;
	const foil = new MeshStandardMaterial({ color: "#e8b84a", metalness: 1, roughness: 0.28, envMapIntensity: 1.7, emissive: "#5a3a00", emissiveIntensity: 0.35 });
	const HIGH = 3.95;
	const digits = [-0.74, 0.74].map((x, i) => {
		const digit = shop.put(group, mold([[ball(0.05, 8, 6), "#c9d4df", [0, -1.12, 0]]]), x + 0.1, HIGH, -0.9);
		digit.add(new Mesh(nine, foil));
		return { digit, x: x + 0.1, seed: i * 1.9, kick: 0 };
	});
	// Their strings are tied to the edges of the road.
	shop.put(group, mold([-1, 1].map((s) => {
		const [ax, ay, bx, by] = [s * 0.74 + 0.1, HIGH - 1.1, s * 1.42, 0.05];
		return [post(0.01, 0.01, Math.hypot(bx - ax, by - ay), 5), "#c9d4df", [(ax + bx) / 2, (ay + by) / 2, -0.9], [0, 0, Math.atan2(bx - ax, ay - by)]];
	})));

	/* ── Proof, on two screens ── */
	const screens = [
		[kit.data.images[0], 2.1, 1.3, -2.85, 0.34],
		[kit.data.images[1], 2.1, 1.12, 2.95, -0.34],
	].map(([image, w, h, x, turn]) => {
		const screen = kit.picture(group, image, w, h, x, 3.5, -0.9, { light: 1.7 });
		screen.rotation.y = turn;
		return screen;
	});

	/* ── The reviewer, who needs glasses ── */
	const reviewer = kit.creature(group, "Reviewer", 3.05, -0.35, 1.4, 0, 0.95);
	reviewer.look = -0.6;
	const glasses = shop.put(
		reviewer.body,
		mold([
			...[-1, 1].map((s) => [ring(0.17, 0.022, Math.PI * 2, 24, 6), "#f0f6fc", [s * 0.2, 0, 0], [0, 0, 0], 1, 1.3]),
			[brick(0.08, 0.025, 0.02, 0), "#f0f6fc", [0, 0.02, 0], [0, 0, 0], 1, 1.3],
		]),
		0,
		reviewer.height - 0.46,
		0.76
	);
	glasses.visible = false;
	let found = 0;

	/* ── The AI, on a leash. It is smaller than it thinks. ── */
	const SMALL = 0.78;
	const PEG = { x: -3.55, y: 0.62, z: 1.75 };
	shop.put(
		group,
		mold([
			[post(0.05, 0.07, 0.62, 10), "#8a97a6", [0, 0.31, 0]],
			[ball(0.1, 12, 9), "#f78166", [0, 0.66, 0], [0, 0, 0], 1, 2],
			[post(0.22, 0.26, 0.08, 18), "#465767", [0, 0.04, 0]],
		]),
		PEG.x,
		0,
		PEG.z
	);
	const pen = new Group();
	pen.scale.setScalar(SMALL);
	group.add(pen);
	const ai = kit.creature(pen, "AI", -2.5 / SMALL, 1.5 / SMALL, 1.2);
	// A collar all around, with a tag, and two antennas because it is very proud of being an AI.
	shop.put(
		ai.body,
		mold([
			...[-1, 1].flatMap((s) => [
				[brick(1.46, 0.09, 0.05, 0.02), "#f78166", [0, 0.07, s * 0.7], [0, 0, 0], 1, 1.5],
				[brick(0.05, 0.09, 1.46, 0.02), "#f78166", [s * 0.7, 0.07, 0], [0, 0, 0], 1, 1.5],
				[post(0.018, 0.018, 0.3, 6), "#c9d4df", [s * 0.26, 1.29, 0], [0, 0, -s * 0.25]],
				[ball(0.07, 10, 8), "#ffa28a", [s * 0.3, 1.46, 0], [0, 0, 0], 1, 1.8],
			]),
		])
	);
	const links = new InstancedMesh(ball(0.04, 8, 6), new MeshBasicMaterial({ color: "#ffa28a" }), LEASH);
	links.frustumCulled = false;
	group.add(links);
	let wish = ai.x;
	let bored = 1;

	/* ── What a merge is worth ── */
	const party = shop.plant(
		group,
		mold([
			[ball(0.13, 12, 9), "#fff", [0, 0, 0], [0, 0, 0], [1, 1.18, 1]],
			[cone(0.035, 0.05, 6), "#fff", [0, -0.165, 0]],
			[post(0.004, 0.004, 0.3, 3), "#c9d4df", [0, -0.33, 0]],
		]),
		Array.from({ length: PARTY }, (_, i) => ({ x: 0, y: -9, z: 0, s: 0.001, color: ["#3fca5c", "#b083ff", "#58a6ff", "#f0f6fc"][i % 4] }))
	);
	const flight = Array.from({ length: PARTY }, (_, i) => ({
		x: (seeded(i * 3.1) - 0.5) * 7.8,
		z: -1.6 + seeded(i * 5.7) * 3.2,
		wait: seeded(i * 1.3) * 2.6,
		rise: 1.5 + seeded(i * 7.9) * 1.1,
		s: 0.8 + seeded(i * 2.7) * 0.6,
	}));

	const area = new Mesh(new PlaneGeometry(3.2, 1.6), new MeshBasicMaterial({ visible: false }));
	area.position.set(2.6, 0.7, 1.4);
	group.add(area);

	let stage = "idle";
	let along = PLACES.idle;
	let merged = 99;

	const pleas = ["Let me fix one more thing. Just one.", "I could rewrite all of it. Tonight.", "The leash is fine. I like the leash."];
	let plea = 0;

	return {
		targets: [ai.shell, reviewer.shell, area],
		// Taps move the pull request along. Afterwards the reviewer has had enough.
		click({ object }) {
			if (object === ai.shell) {
				kit.hop(ai, 3);
				ai.joy = 1.2;
				return kit.say(pleas[plea++ % pleas.length], ai);
			}
			if (stage === "merged") return kit.say("Already merged. Go touch some grass.", reviewer);
			kit.tell("next");
		},
		act(action) {
			if (action === "open") {
				stage = "open";
				along = PLACES.idle;
				found = 0;
				kit.say("A pull request? Let me find my glasses...", reviewer);
			}
			if (action === "merge") {
				stage = "merged";
				merged = 0;
				for (const one of [reviewer, ai]) {
					kit.hop(one, 3.4);
					one.joy = 1.6;
				}
				digits.forEach((d) => (d.kick = 1));
				kit.say("Looks good to me. Merged!", reviewer);
			}
		},
		update(dt, ease, clock) {
			along += (PLACES[stage] - along) * ease(stage === "merged" ? 1.3 : 1.9);
			path.geometry.setDrawRange(0, Math.floor((pathLength * along) / 36) * 36);
			lane.getPoint(along, mine.position);
			mine.position.y = 0.3 + Math.abs(Math.sin(clock * 4)) * 0.05;
			// Far down the road it becomes one with the rest of the code.
			mine.scale.setScalar(MathUtils.clamp((0.93 - along) * 9, 0.001, 1));
			name.visible = along < 0.7;
			name.position.set(mine.position.x, mine.position.y + 0.46, mine.position.z);
			merged += dt;
			commits.forEach((c, i) => {
				if (stage === "merged" && Math.abs(mine.position.z - c.z) < 0.7) c.kick = 1;
				c.kick *= Math.exp(-dt * 1.1);
				const near = Math.exp(-(((kit.ball.z - group.position.z - c.z) / 1.6) ** 2));
				studs.setColorAt(i, kit.color.copy(kit.asleep).lerp(kit.hot, Math.min(1, 0.22 + c.kick + near)));
			});
			studs.instanceColor.needsUpdate = true;

			for (const d of digits) {
				d.kick *= Math.exp(-dt * 1.1);
				d.digit.position.set(d.x + Math.sin(clock * 0.9 + d.seed) * 0.05, HIGH + Math.sin(clock * 1.3 + d.seed) * 0.05 + d.kick * 0.25, -0.9);
				d.digit.rotation.set(0, Math.sin(clock * 0.7 + d.seed) * 0.22, Math.sin(clock * 1.1 + d.seed) * 0.05 + Math.sin(clock * 13) * 0.12 * d.kick);
			}
			screens.forEach((screen, i) => (screen.position.y = 3.5 + Math.sin(clock * 0.8 + i * 2) * 0.04));

			reviewer.awake = kit.near() && stage !== "idle";
			reviewer.bar.material.color.copy(kit.asleep).lerp(kit.hot, stage === "open" ? 0.5 + Math.sin(clock * 8) * 0.4 : 0.15);
			kit.move(reviewer, dt, ease);
			found += ((stage === "idle" ? 0 : 1) - found) * ease(3);
			glasses.visible = found > 0.02;
			glasses.position.set(reviewer.eyes[0].position.x + 0.2, reviewer.height - 0.46 + (1 - found) * 0.7, 0.76);

			// It wants to go everywhere, and gets as far as the leash.
			ai.awake = kit.near();
			bored -= dt;
			if (bored < 0) {
				bored = 1.3 + seeded(clock) * 2.4;
				wish = seeded(clock * 1.7) > 0.4 ? -2 : -2.85 + seeded(clock * 2.3) * 0.5;
				if (ai.awake) kit.hop(ai, 2.6);
			}
			ai.x += (wish / SMALL - ai.x) * ease(2.6);
			const neck = ai.body.position;
			const [neckX, neckY, neckZ] = [neck.x * SMALL - 0.45, neck.y * SMALL + 0.06, neck.z * SMALL];
			// At the end of the leash it leans toward the code it is not allowed to touch.
			ai.body.rotation.z = -Math.max(0, neck.x * SMALL + 2.35) * 0.5;
			ai.bar.material.color.copy(kit.asleep).lerp(kit.hot, ai.awake ? 0.8 : 0.1);
			kit.move(ai, dt, ease);
			const taut = Math.min(1, Math.hypot(neckX - PEG.x, neckZ - PEG.z) / 1.2);
			for (let i = 0; i < LEASH; i++) {
				const t = (i + 0.5) / LEASH;
				const sag = Math.sin(t * Math.PI) * 0.5 * (1 - taut * 0.85);
				links.setMatrixAt(i, matrix.makeTranslation(MathUtils.lerp(PEG.x, neckX, t), Math.max(0.05, MathUtils.lerp(PEG.y, neckY, t) - sag), MathUtils.lerp(PEG.z, neckZ, t)));
			}
			links.instanceMatrix.needsUpdate = true;

			if (merged < 9) {
				flight.forEach((f, i) => {
					const own = merged - f.wait;
					const y = own * f.rise;
					const size = own <= 0 || y > 7.5 ? 0.001 : Math.min(1, own * 3) * f.s;
					party.move(i, { x: f.x + Math.sin(clock * 1.4 + i) * 0.16, y: own <= 0 ? -9 : y, z: f.z, rz: Math.sin(clock * 1.9 + i) * 0.16, s: size });
				});
				party.done();
			}
		},
	};
}

merge.view = { width: 3.6, height: 2.35, middle: 2.55, eye: 2.3, dock: 3.7 };
