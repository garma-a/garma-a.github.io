import { CatmullRomCurve3, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { ball, brick, cone, mold, post, ring } from "../worlds/mold.js";

const COMMITS = 9;
const PARTY = 99;
const LEASH = 9;

/**
 * Open source: the visitor's request becomes a commit and joins the main line of 99. The plugin
 * keeps AI on a leash, so here it is, on a leash. And a merge is worth 99 balloons.
 */
export function merge(kit, group) {
	const { shop, seeded } = kit;

	/* ── The main line, and the branch that comes back to it ── */
	const mainY = 1.98;
	const main = new CatmullRomCurve3([new Vector3(-3.7, mainY, 0), new Vector3(0, mainY + 0.12, 0.2), new Vector3(3.9, mainY, 0)]);
	const branch = new CatmullRomCurve3([
		main.getPoint(0.2),
		new Vector3(-1.35, 0.95, 0.75),
		new Vector3(0.15, 0.72, 0.95),
		new Vector3(1.35, 0.98, 0.7),
		main.getPoint(0.8),
	]);
	const pipe = new Mesh(new TubeGeometry(main, 60, 0.075, 10), kit.glass);
	group.add(new Mesh(new TubeGeometry(main, 60, 0.03, 6), new MeshBasicMaterial({ color: "#8a4bff" })), pipe);
	const path = new Mesh(new TubeGeometry(branch, 80, 0.04, 8), new MeshBasicMaterial({ color: kit.hot }));
	path.geometry.setDrawRange(0, 0);
	const pathLength = path.geometry.index.count;
	const trace = new Mesh(new TubeGeometry(branch, 80, 0.018, 5), new MeshBasicMaterial({ color: "#4b2f86" }));
	group.add(path, trace);

	// Commits are glass marbles with a light in the middle.
	const marbles = new InstancedMesh(new SphereGeometry(0.19, 20, 14), kit.glass, COMMITS);
	const lights = new InstancedMesh(new SphereGeometry(0.115, 14, 10), new MeshBasicMaterial(), COMMITS);
	marbles.frustumCulled = lights.frustumCulled = false;
	marbles.renderOrder = 3;
	const matrix = new Matrix4();
	const commits = Array.from({ length: COMMITS }, (_, i) => ({ at: main.getPoint(0.04 + (i / (COMMITS - 1)) * 0.92), kick: 0 }));
	group.add(lights, marbles);
	const trunk = kit.sign("main", 0.85);
	trunk.position.set(-3.3, mainY - 0.42, 0.1);
	group.add(trunk);

	const mine = new Mesh(new SphereGeometry(0.19, 24, 16), kit.glow);
	mine.position.copy(branch.getPoint(0));
	mine.visible = false;
	const name = kit.sign("garma-a", 0.95);
	name.visible = false;
	group.add(mine, name);

	/* ── 99, in foil ── */
	const tail = new CatmullRomCurve3([new Vector3(0.5, 0.36, 0), new Vector3(0.52, 0, 0), new Vector3(0.36, -0.48, 0), new Vector3(0.02, -0.8, 0), new Vector3(-0.32, -0.88, 0)]);
	const nine = mold([
		[ring(0.5, 0.25, Math.PI * 2, 40, 16), "#fff", [0, 0.42, 0]],
		[new TubeGeometry(tail, 26, 0.25, 16), "#fff"],
		[ball(0.25, 16, 12), "#fff", [-0.32, -0.88, 0]],
	]).matte;
	const foil = new MeshStandardMaterial({ color: "#b26bff", metalness: 1, roughness: 0.2, envMapIntensity: 2.6, emissive: "#5a14b8", emissiveIntensity: 0.55 });
	const string = mold([[post(0.012, 0.012, 2.3, 5), "#cdb6ff", [0, -2.2, 0]]]);
	const digits = [-0.74, 0.74].map((x, i) => {
		const digit = shop.put(group, string, x + 0.1, 3.62, -1.15);
		digit.add(new Mesh(nine, foil));
		return { digit, x: x + 0.1, seed: i * 1.9, kick: 0 };
	});

	/* ── Proof, on two screens ── */
	const screens = [
		[kit.data.images[0], 2.1, 1.3, -2.75, 0.34],
		[kit.data.images[1], 2.1, 1.12, 2.95, -0.34],
	].map(([image, w, h, x, turn]) => {
		const screen = kit.picture(group, image, w, h, x, 3.62, -0.9, { light: 1.25 });
		screen.rotation.y = turn;
		return screen;
	});

	/* ── The reviewer, who needs glasses ── */
	const reviewer = kit.creature(group, "Reviewer", 3, 1.05, 1.35);
	const glasses = shop.put(
		reviewer.body,
		mold([
			...[-1, 1].map((s) => [ring(0.17, 0.022, Math.PI * 2, 24, 6), "#ffd0f2", [s * 0.2, 0, 0], [0, 0, 0], 1, 1.3]),
			[brick(0.08, 0.025, 0.02, 0), "#ffd0f2", [0, 0.02, 0], [0, 0, 0], 1, 1.3],
		]),
		0,
		reviewer.height - 0.46,
		0.76
	);
	glasses.visible = false;
	let found = 0;

	/* ── The AI, on a leash. It is smaller than it thinks. ── */
	const SMALL = 0.66;
	const PEG = { x: -3.45, y: 0.62, z: 1.7 };
	shop.put(
		group,
		mold([
			[post(0.05, 0.07, 0.62, 10), "#b48cff", [0, 0.31, 0]],
			[ball(0.1, 12, 9), "#ff4fb4", [0, 0.66, 0], [0, 0, 0], 1, 2],
			[post(0.22, 0.26, 0.08, 18), "#7a4bd6", [0, 0.04, 0]],
		]),
		PEG.x,
		0,
		PEG.z
	);
	const pen = new Group();
	pen.scale.setScalar(SMALL);
	group.add(pen);
	const ai = kit.creature(pen, "AI", -2.4 / SMALL, 1.45 / SMALL, 1.15);
	// A collar all around, with a tag, and two antennas because it is very proud of being an AI.
	shop.put(
		ai.body,
		mold([
			...[-1, 1].flatMap((s) => [
				[brick(1.46, 0.09, 0.05, 0.02), "#ff4fb4", [0, 0.07, s * 0.7], [0, 0, 0], 1, 1.5],
				[brick(0.05, 0.09, 1.46, 0.02), "#ff4fb4", [s * 0.7, 0.07, 0], [0, 0, 0], 1, 1.5],
				[post(0.018, 0.018, 0.3, 6), "#cdb6ff", [s * 0.26, 1.29, 0], [0, 0, -s * 0.25]],
				[ball(0.07, 10, 8), "#ff8fd0", [s * 0.3, 1.46, 0], [0, 0, 0], 1, 1.8],
			]),
		])
	);
	const links = new InstancedMesh(ball(0.04, 8, 6), new MeshBasicMaterial({ color: "#ff8fd0" }), LEASH);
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
			[post(0.004, 0.004, 0.3, 3), "#cdb6ff", [0, -0.33, 0]],
		]),
		Array.from({ length: PARTY }, (_, i) => ({ x: 0, y: -9, z: 0, s: 0.001, color: ["#c98bff", "#ff6fc0", "#8a4bff", "#f3e4ff"][i % 4] }))
	);
	const flight = Array.from({ length: PARTY }, (_, i) => ({
		x: (seeded(i * 3.1) - 0.5) * 7.4,
		z: -1.6 + seeded(i * 5.7) * 3.2,
		wait: seeded(i * 1.3) * 2.6,
		rise: 1.5 + seeded(i * 7.9) * 1.1,
		s: 0.8 + seeded(i * 2.7) * 0.6,
	}));

	const area = new Mesh(new PlaneGeometry(7.4, 2.2), new MeshBasicMaterial({ visible: false }));
	area.position.set(0, 1.9, 0.2);
	group.add(area);

	let stage = "idle";
	let along = 0;
	let merged = 99;

	const pleas = ["Let me fix one more thing. Just one.", "I could rewrite all of it. Tonight.", "The leash is fine. I like the leash."];
	let plea = 0;

	return {
		width: 3.75,
		height: 2.35,
		middle: 2.35,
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
				along = 0;
				found = 0;
				mine.visible = name.visible = true;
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
			const goal = stage === "idle" ? 0 : stage === "open" ? 0.62 : 1;
			along += (goal - along) * ease(stage === "merged" ? 3.4 : 1.7);
			path.geometry.setDrawRange(0, Math.floor((pathLength * Math.min(1, along + 0.015)) / 48) * 48);
			branch.getPoint(Math.min(1, along), mine.position);
			mine.scale.setScalar(1 + Math.sin(clock * 5) * 0.08);
			name.position.set(mine.position.x, mine.position.y - 0.4, mine.position.z + 0.1);
			merged += dt;
			commits.forEach((c, i) => {
				if (Math.abs(merged * 9 - Math.abs(i - 7)) < 0.6) c.kick = 1;
				c.kick *= Math.exp(-dt * 1.6);
				const size = 1 + c.kick * 0.6 + Math.sin(clock * 1.8 + i) * 0.03;
				matrix.makeScale(size, size, size).setPosition(c.at);
				marbles.setMatrixAt(i, matrix);
				lights.setMatrixAt(i, matrix);
				lights.setColorAt(i, kit.color.copy(kit.asleep).lerp(kit.hot, Math.min(1, 0.3 + c.kick + (stage === "merged" && i >= 7 ? 0.5 : 0))));
			});
			marbles.instanceMatrix.needsUpdate = lights.instanceMatrix.needsUpdate = lights.instanceColor.needsUpdate = true;

			for (const d of digits) {
				d.kick *= Math.exp(-dt * 1.1);
				d.digit.position.set(d.x + Math.sin(clock * 0.9 + d.seed) * 0.05, 3.62 + Math.sin(clock * 1.3 + d.seed) * 0.06 + d.kick * 0.25, -1.15);
				d.digit.rotation.set(0, Math.sin(clock * 0.7 + d.seed) * 0.22, Math.sin(clock * 1.1 + d.seed) * 0.05 + Math.sin(clock * 13) * 0.12 * d.kick);
			}
			screens.forEach((screen, i) => (screen.position.y = 3.62 + Math.sin(clock * 0.8 + i * 2) * 0.04));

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
				wish = seeded(clock * 1.7) > 0.4 ? -1.75 : -2.6 + seeded(clock * 2.3) * 0.5;
				if (ai.awake) kit.hop(ai, 2.6);
			}
			ai.x += (wish / SMALL - ai.x) * ease(2.6);
			const neck = ai.body.position;
			const [neckX, neckY, neckZ] = [neck.x * SMALL - 0.45, neck.y * SMALL + 0.06, neck.z * SMALL];
			// At the end of the leash it leans toward the code it is not allowed to touch.
			ai.body.rotation.z = -Math.max(0, neck.x * SMALL + 2.1) * 0.5;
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
