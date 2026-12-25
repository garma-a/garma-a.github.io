import { CatmullRomCurve3, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry, ShapeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three";

const COMMITS = 9;
const STARS = 45;

/** Open source: the visitor's request becomes a commit and joins the main line of 99. */
export function merge(kit, group) {
	const { metal } = kit;
	const mainY = 2.25;
	const main = new CatmullRomCurve3([new Vector3(-3.6, mainY, 0), new Vector3(0, mainY + 0.12, 0.2), new Vector3(3.9, mainY, 0)]);
	const branch = new CatmullRomCurve3([
		main.getPoint(0.2),
		new Vector3(-1.35, 1.05, 0.75),
		new Vector3(0.15, 0.85, 0.95),
		new Vector3(1.35, 1.15, 0.7),
		main.getPoint(0.8),
	]);
	group.add(new Mesh(new TubeGeometry(main, 60, 0.05, 8), metal));
	const path = new Mesh(new TubeGeometry(branch, 80, 0.035, 8), new MeshBasicMaterial({ color: "#5b6672" }));
	path.geometry.setDrawRange(0, 0);
	const pathLength = path.geometry.index.count;
	group.add(path);

	const ball = new SphereGeometry(0.14, 20, 14);
	const commits = Array.from({ length: COMMITS }, (_, i) => {
		const mesh = new Mesh(ball, new MeshBasicMaterial({ color: "#8d99a6" }));
		mesh.position.copy(main.getPoint(0.04 + (i / (COMMITS - 1)) * 0.92));
		group.add(mesh);
		return { mesh, kick: 0 };
	});
	const mine = new Mesh(new SphereGeometry(0.19, 24, 16), kit.glow);
	mine.position.copy(branch.getPoint(0));
	mine.visible = false;
	group.add(mine);
	const name = kit.sign("garma-a", 0.95);
	name.visible = false;
	group.add(name);

	const reviewer = kit.creature(group, "Reviewer", 3, 1.05, 1.35);

	const repo = kit.picture(group, kit.data.images[0], 3.6, 1.69, -1.55, 3.75, -1.3);
	const people = kit.picture(group, kit.data.images[1], 2.9, 1.5, 2.05, 3.85, -1.1);
	repo.rotation.y = 0.12;
	people.rotation.y = -0.16;

	const star = new Shape();
	for (let i = 0; i < 10; i++) {
		const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
		const r = i % 2 ? 0.42 : 1;
		star[i ? "lineTo" : "moveTo"](Math.cos(angle) * r, Math.sin(angle) * r);
	}
	const stars = new InstancedMesh(new ShapeGeometry(star), new MeshBasicMaterial({ color: kit.hot, side: 2 }), STARS);
	stars.frustumCulled = false;
	stars.visible = false;
	group.add(stars);

	const area = new Mesh(new PlaneGeometry(7.4, 2.2), new MeshBasicMaterial({ visible: false }));
	area.position.set(0, 1.9, 0.2);
	group.add(area);

	let stage = "idle";
	let along = 0;
	let party = 0;

	return {
		width: 3.7,
		height: 2.3,
		middle: 2.35,
		targets: [reviewer.shell, area],
		// Taps move the pull request along. Afterwards the reviewer has had enough.
		click: () => (stage === "merged" ? kit.say("Already merged. Go touch some grass.", reviewer) : kit.tell("next")),
		act(action) {
			if (action === "open") {
				stage = "open";
				along = 0;
				mine.visible = name.visible = true;
				kit.say("A pull request? Let me find my glasses...", reviewer);
			}
			if (action === "merge") {
				stage = "merged";
				party = 6;
				kit.hop(reviewer, 3.4);
				reviewer.joy = 1.4;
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
			commits.forEach((c, i) => {
				if (party > 0 && Math.abs((6 - party) * 9 - Math.abs(i - 7)) < 0.6) c.kick = 1;
				c.kick *= Math.exp(-dt * 1.6);
				c.mesh.material.color.set("#8d99a6").lerp(kit.hot, stage === "merged" ? Math.max(c.kick, i >= 7 ? 0.45 : 0.1) : 0);
				c.mesh.scale.setScalar(1 + c.kick * 0.7);
			});
			reviewer.awake = kit.near() && stage !== "idle";
			reviewer.bar.material.color.copy(kit.asleep).lerp(kit.hot, stage === "open" ? 0.5 + Math.sin(clock * 8) * 0.4 : 0.15);
			kit.move(reviewer, dt, ease);
			party = Math.max(0, party - dt);
			stars.visible = party > 0;
			if (party > 0) {
				const t = 6 - party;
				for (let i = 0; i < STARS; i++) {
					const own = Math.max(0, t - kit.seeded(i) * 1.6);
					const x = 2.4 + (kit.seeded(i * 3) - 0.6) * 5 * Math.min(1, own * 0.7);
					const size = Math.min(1, own * 3) * Math.min(1, party) * (0.05 + kit.seeded(i * 7) * 0.07);
					kit.spin(stars, i, x, 2.2 + own * (0.5 + kit.seeded(i * 5) * 0.7), 0.5 + kit.seeded(i * 11), 0, Math.sin(clock * 2 + i), Math.max(size, 0.0001), Math.max(size, 0.0001));
				}
				stars.instanceMatrix.needsUpdate = true;
			}
		},
	};
}
