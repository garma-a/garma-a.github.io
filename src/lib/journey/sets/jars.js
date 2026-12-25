import { CylinderGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry } from "three";

const BALL = 0.115;
const RADIUS = 0.86;

/** Problem solving: one ball for every solved problem, in three jars, and some bugs left over. */
export function jars(kit, group) {
	const { box, metal, glass } = kit;
	const total = kit.data.solved.reduce((sum, s) => sum + s.count, 0);
	const pile = new InstancedMesh(
		new SphereGeometry(BALL, kit.phone ? 8 : 12, kit.phone ? 6 : 8),
		new MeshStandardMaterial({ metalness: 0.35, roughness: 0.35 }),
		total
	);
	pile.frustumCulled = false;
	group.add(pile);

	const balls = [];
	kit.data.solved.forEach((site, j) => {
		const x = [-1.05, 1.15, 3.1][j];
		const z = [-0.7, -0.4, -0.7][j];
		// Rings of balls, layer on layer. Every other layer is turned a little.
		const spots = [];
		for (let layer = 0; spots.length < site.count; layer++) {
			for (let r = RADIUS - BALL; r > -0.01 && spots.length < site.count; r -= BALL * 2.02) {
				const count = r < BALL ? 1 : Math.floor((Math.PI * 2 * r) / (BALL * 2.04));
				for (let i = 0; i < count && spots.length < site.count; i++) {
					const angle = (i / count) * Math.PI * 2 + layer * 0.4;
					spots.push([x + Math.cos(angle) * Math.max(0, r), 0.24 + layer * BALL * 1.72, z + Math.sin(angle) * Math.max(0, r)]);
				}
			}
		}
		const height = 3.3;
		const jar = new Mesh(new CylinderGeometry(RADIUS + 0.09, RADIUS + 0.09, height, 40, 1, true), glass);
		jar.position.set(x, height / 2 + 0.1, z);
		jar.renderOrder = 3;
		const base = new Mesh(new CylinderGeometry(RADIUS + 0.16, RADIUS + 0.2, 0.14, 40), metal);
		base.position.set(x, 0.07, z);
		const rim = new Mesh(new TorusGeometry(RADIUS + 0.09, 0.035, 8, 48), metal);
		rim.rotation.x = Math.PI / 2;
		rim.position.set(x, height + 0.1, z);
		group.add(jar, base, rim);
		const count = kit.sign(String(site.count), 1.5);
		count.position.set(x, height + 0.5, z);
		const label = kit.sign(site.name, 1.35);
		label.position.set(x, height + 0.92, z);
		label.material.opacity = 0.75;
		group.add(count, label);
		spots.forEach(([bx, by, bz], i) => {
			const shade = kit.seeded(balls.length * 1.3);
			pile.setColorAt(balls.length, kit.color.set(shade > 0.93 ? "#a24bff" : shade > 0.5 ? "#cbb0ff" : "#8f62d8"));
			balls.push({ x: bx, y: by, z: bz, delay: i * 0.0055 + j * 0.25 });
		});
	});

	balls.forEach((b, i) => kit.place(pile, i, b.x, b.y, b.z, 0.0001, 0.0001, 0.0001));

	const shell = new SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
	const bugs = Array.from({ length: 4 }, (_, i) => {
		const bug = new Group();
		const back = new Mesh(shell, new MeshStandardMaterial({ color: "#23133f", metalness: 0.6, roughness: 0.25 }));
		back.scale.set(1.25, 0.85, 1);
		bug.add(back);
		for (const side of [-1, 1]) {
			const eye = new Mesh(new SphereGeometry(0.035, 8, 6), kit.glow);
			eye.position.set(0.2, 0.07, side * 0.06);
			bug.add(eye);
			for (let leg = -1; leg <= 1; leg++) box(bug, metal, 0.03, 0.03, 0.2, leg * 0.11, 0.02, side * 0.19);
		}
		const hit = new Mesh(new SphereGeometry(0.42, 8, 6), new MeshBasicMaterial({ visible: false }));
		hit.userData.bug = i;
		bug.add(hit);
		group.add(bug);
		return { bug, hit, angle: i * 1.7, flat: 0, x: -2 + i * 1.5, z: 1.4 };
	});
	const area = new Mesh(new PlaneGeometry(7.2, 3.6), new MeshBasicMaterial({ visible: false }));
	area.position.set(0.8, 1.6, 0.9);
	group.add(area);

	const hero = kit.creature(group, "Debugger", -2.6, 0.9, 1.15);
	let jump = null;
	let rested = 0;

	let time = 0;
	let settled = false;

	return {
		width: 3.8,
		height: 2.35,
		middle: 2.1,
		targets: [...bugs.map((b) => b.hit), area],
		// Bugs are small and fingers are not, so a tap anywhere near them gets the closest one.
		click({ object, point }) {
			const away = (b) => (b.flat > 0 ? 99 : Math.abs(b.x - point.x));
			const nearest = bugs.reduce((best, b) => (away(b) < away(best) ? b : best));
			kit.tell("squash", { bug: object.userData.bug ?? bugs.indexOf(nearest) });
		},
		act(action, { bug }) {
			const free = bugs.findIndex((b) => b.flat === 0);
			const n = bug ?? free;
			if (jump || n < 0 || bugs[n].flat > 0) return;
			jump = { n, t: 0, x: hero.x, z: hero.body.position.z };
		},
		update(dt, ease, clock) {
			if (kit.near() && !settled) {
				time += dt;
				settled = true;
				balls.forEach((b, i) => {
					const t = Math.max(0, time - b.delay);
					const fall = 5.2 - 9 * t * t;
					const y = Math.max(b.y, b.y + fall);
					if (y > b.y) settled = false;
					const seen = t > 0 ? 1 : 0.0001;
					kit.place(pile, i, b.x, y, b.z, seen, seen, seen);
				});
				pile.instanceMatrix.needsUpdate = true;
			}
			bugs.forEach((b, i) => {
				if (b.flat > 0) {
					b.flat = Math.max(0, b.flat - dt);
					b.bug.scale.set(1.5, b.flat > 0.4 ? 0.08 : 1, 1.5);
					if (b.flat === 0) (b.x = 4.1), (b.z = 1.2 + kit.seeded(clock) * 0.9);
					b.bug.visible = b.flat > 1.2 || b.flat === 0;
				} else {
					b.angle += (Math.sin(clock * 0.9 + i * 2) + Math.sin(clock * 2.3 + i)) * dt * 1.3;
					b.x += Math.cos(b.angle) * dt * 0.55;
					b.z += Math.sin(b.angle) * dt * 0.55;
					if (b.x < -1.7 || b.x > 3.6 || b.z < 0.95 || b.z > 2.3) b.angle = Math.atan2(1.6 - b.z, 1 - b.x);
					b.x = Math.min(4.1, Math.max(-1.9, b.x));
					b.z = Math.min(2.4, Math.max(0.9, b.z));
					b.bug.scale.setScalar(1.25);
					b.bug.visible = true;
				}
				b.bug.position.set(b.x, 0.03 + Math.abs(Math.sin(clock * 16 + i)) * 0.015, b.z);
				b.bug.rotation.y = -b.angle;
			});
			if (jump) {
				jump.t = Math.min(1, jump.t + dt * 2.1);
				const target = bugs[jump.n];
				hero.x = jump.x + (target.x - jump.x) * jump.t;
				hero.body.position.z = jump.z + (target.z - jump.z) * jump.t;
				hero.up = Math.sin(jump.t * Math.PI) * 1.7;
				hero.speed = 0;
				if (jump.t === 1) {
					target.flat = 1.8;
					hero.squash = 0.35;
					hero.up = 0;
					jump = null;
					rested = 0;
				}
			} else if ((rested += dt) > 1.2) {
				hero.x += (-2.6 - hero.x) * ease(2.5);
				hero.body.position.z += (0.9 - hero.body.position.z) * ease(2.5);
			}
			hero.awake = kit.near();
			hero.bar.material.color.copy(kit.asleep).lerp(kit.hot, jump ? 1 : 0.2);
			kit.move(hero, dt, ease);
		},
	};
}
