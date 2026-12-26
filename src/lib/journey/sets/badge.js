import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";
import { ball, brick, mold, post } from "../worlds/mold.js";

const STRAP = 1;
const SIZE = 0.9;
const TOP = 5.05;

const pillar = (x) => [
	[brick(0.42, 5.2, 0.5, 0.08), "#6b3fc4", [x, 2.6, 0]],
	[brick(0.5, 0.3, 0.62, 0.08), "#2a1650", [x, 0.15, 0]],
	[brick(0.035, 4.3, 0.035, 0), "#ff5fc4", [x - Math.sign(x) * 0.22, 2.65, 0.24], [0, 0, 0], 1, 2.2],
];

const cap = mold(() => [
	[post(0.62, 0.5, 0.2, 28), "#4a22a0", [0, 0.24, 0], [0, 0, 0], [1, 1, 0.86]],
	[post(0.5, 0.52, 0.16, 28), "#2a1258", [0, 0.09, 0], [0, 0, 0], [1, 1, 0.86]],
	[brick(0.86, 0.045, 0.34, 0.02), "#1b0c3c", [0, 0.03, 0.5], [0.22, 0, 0]],
	[ball(0.1, 12, 9), "#ffd98f", [0, 0.21, 0.46], [0, 0, 0], [1, 1.1, 0.5], 1.3],
]);

/** About: a checkpoint. Security stops the request, prints a badge and opens the barrier. */
export function badge(kit, group) {
	const { box, metal, glass, shop } = kit;

	shop.put(
		group,
		mold([
			...pillar(-2.1),
			...pillar(2.1),
			[brick(4.9, 0.36, 0.6, 0.1), "#6b3fc4", [0, 5.25, 0]],
			// What carries the barrier.
			[brick(0.34, 1.05, 0.4, 0.08), "#3d2374", [1.62, 0.52, 1.6]],
			[ball(0.12, 14, 10), "#ffd9f3", [1.62, 1.14, 1.6], [0, 0, 0], 1, 1.8],
		])
	);
	const scan = box(group, kit.glow, 3.75, 0.025, 0.025, 0, 1, 0.02);

	const barrier = shop.put(
		group,
		mold([
			...Array.from({ length: 7 }, (_, i) => [brick(0.43, 0.17, 0.08, 0.02), i % 2 ? "#f6eeff" : "#ff3d9a", [-0.24 - i * 0.42, 0, 0], [0, 0, 0], 1, i % 2 ? 0.95 : 1.25]),
			[brick(0.5, 0.24, 0.16, 0.05), "#8f63e0", [0.22, 0, 0]],
			[ball(0.09, 12, 9), "#ff5fc4", [-3.02, 0, 0], [0, 0, 0], 1, 2.2],
		]),
		1.62,
		0.86,
		1.84
	);
	// Red, and a moment later green.
	shop.put(group, mold([[brick(0.42, 0.86, 0.3, 0.1), "#21113f", [2.1, 3.1, 0.42]]]));
	const signals = [["#ff2e7e", 0.2], ["#4dffb0", -0.2]].map(([tint, y]) => {
		const lens = new Mesh(new SphereGeometry(0.13, 16, 12), new MeshBasicMaterial({ color: tint }));
		lens.position.set(2.1, 3.1 + y, 0.56);
		lens.userData.tint = tint;
		group.add(lens);
		return lens;
	});

	const arm = new Group();
	arm.position.set(0, TOP, 0.1);
	group.add(arm);
	const strap = box(arm, new MeshBasicMaterial({ color: kit.accent }), 0.16, STRAP, 0.02, 0, -STRAP / 2, 0);
	strap.material.color.multiplyScalar(0.8);
	box(arm, metal, 0.34, 0.16, 0.08, 0, -STRAP, 0);
	const card = new Group();
	card.position.y = -STRAP - 0.05;
	card.scale.setScalar(SIZE);
	arm.add(card);
	const slab = box(card, glass, 2.32, 3.22, 0.1, 0, -1.6, 0);
	const sides = [front, back].map((draw, i) => {
		const texture = kit.sheet(640, 896, (pen, done) => draw(kit, pen, done));
		const material = kit.foil(texture, 0.55);
		const face = new Mesh(new PlaneGeometry(2.16, 3.02), material);
		face.position.set(0, -1.6, i ? -0.07 : 0.07);
		face.rotation.y = i ? Math.PI : 0;
		card.add(face);
		return material;
	});

	const guard = kit.creature(group, "Security", -2.2, 1.25, 1.5);
	guard.look = 0.8;
	shop.put(guard.body, cap, 0, guard.height, 0.06);

	let swing = 0.5;
	let speed = 0;
	let turned = 0;
	let turn = 0;
	let greeted = 0;
	let open = 0;
	let pointer = 0;

	return {
		targets: [slab, guard.shell],
		click(hit) {
			if (hit.object === guard.shell) {
				kit.hop(guard, 3);
				guard.mood = 1.4;
				kit.say("Hands off the security. That is literally my job.", guard);
			} else kit.tell("flip");
		},
		act() {
			turned += Math.PI;
			speed += 1.6;
		},
		update(dt, ease, clock) {
			if (kit.near() && !greeted) {
				speed = 2.4;
				kit.hop(guard, 3.2);
				kit.say("Halt! Who is this request for? ...Oh, Garma. Go ahead.", guard);
			}
			if (greeted || kit.near()) greeted += dt;
			// Whoever goes on goes through, even in a hurry.
			const pass = greeted > 1.7 || kit.ball.z - group.position.z < kit.dock() - 0.25;
			open += ((pass ? 1 : 0) - open) * ease(4);
			barrier.rotation.z = -open * 1.42 - Math.sin(open * Math.PI) * 0.08;
			signals.forEach((lens, i) => lens.material.color.set(lens.userData.tint).multiplyScalar((i ? open : 1 - open) * 1.9 + 0.12));

			// A pendulum that the pointer can push.
			speed += (kit.pointer.x - pointer) * 5;
			pointer = kit.pointer.x;
			speed += (-9 * Math.sin(swing) - speed * 0.75) * dt;
			swing += speed * dt;
			swing = MathUtils.clamp(swing, -0.7, 0.7);
			// It hangs right over the road, so it swings up like a cat flap when somebody comes through.
			const flap = 1 - MathUtils.smoothstep(kit.eye.z - group.position.z, 1.1, 4.4);
			arm.rotation.set(flap * 1.85, 0, swing * 0.55 * (1 - flap));
			turn += (turned - turn) * ease(4.5);
			card.rotation.y = turn + (swing * 0.5 + Math.sin(clock * 0.8) * 0.1) * (1 - flap);
			card.rotation.z = swing * 0.12;
			sides.forEach((m) => (m.uniforms.tilt.value = card.rotation.y * 0.9 + kit.pointer.x * 0.8 + clock * 0.04));
			scan.position.y = 2.6 + Math.sin(clock * 1.3) * 2.2;
			guard.awake = kit.near();
			guard.bar.material.color.copy(kit.asleep).lerp(kit.hot, 0.35);
			kit.move(guard, dt, ease);
		},
	};
}

badge.view = { width: 2.75, height: 1.75, middle: 2.6, eye: 1.85, dock: 3.1, wide: { dock: 2.5 } };

const font = (pen, size, weight = 500) => (pen.font = `${weight} ${size}px "Space Grotesk", system-ui, sans-serif`);

function panel(pen) {
	pen.fillStyle = "#1a0f33";
	pen.fillRect(0, 0, 640, 896);
	pen.fillStyle = "#a24bff";
	pen.fillRect(0, 0, 640, 18);
	pen.fillStyle = "#0d0718";
	pen.beginPath();
	pen.roundRect(270, 42, 100, 22, 11);
	pen.fill();
}

function front(kit, pen, done) {
	const photo = new Image();
	photo.onload = () => {
		panel(pen);
		pen.save();
		pen.beginPath();
		pen.roundRect(48, 96, 544, 470, 20);
		pen.clip();
		const scale = 544 / photo.width;
		pen.drawImage(photo, 48, 86, 544, photo.height * scale);
		pen.restore();
		pen.fillStyle = "#f6f0ff";
		font(pen, 62, 600);
		pen.fillText("Girgis Emad", 46, 648);
		pen.fillStyle = "#c3b3df";
		font(pen, 31);
		pen.fillText("Backend Software Engineer", 48, 696);
		pen.fillStyle = "#a24bff";
		pen.beginPath();
		pen.roundRect(48, 736, 214, 58, 10);
		pen.fill();
		pen.fillStyle = "#ffffff";
		font(pen, 29, 600);
		pen.fillText("Access: root", 68, 775);
		pen.fillStyle = "#efe6ff";
		for (let x = 330, i = 0; x < 588; i++) {
			const w = 2 + Math.floor(kit.seeded(i * 3.3) * 7);
			pen.fillRect(x, 730, w, 92);
			x += w + 3 + Math.floor(kit.seeded(i * 1.7) * 6);
		}
		pen.fillStyle = "#9d8abf";
		font(pen, 23);
		pen.fillText("Also answers to Garma", 48, 848);
		done();
	};
	photo.src = kit.data.photo;
}

function back(kit, pen, done) {
	panel(pen);
	pen.fillStyle = "#f6f0ff";
	font(pen, 44, 600);
	pen.fillText("If found, return to", 48, 156);
	pen.fillText("the nearest terminal", 48, 208);
	const rows = [
		["Runs on", "Coffee and Postgres"],
		["Motto", "The only way is up"],
		["Allergic to", "Friday deploys"],
		["Weak spot", "Centering a div"],
		["Uptime", "Better than the cat's"],
	];
	rows.forEach(([key, value], i) => {
		const y = 306 + i * 104;
		pen.fillStyle = "#9d8abf";
		font(pen, 26);
		pen.fillText(key, 48, y);
		pen.fillStyle = "#f6f0ff";
		font(pen, 36);
		pen.fillText(value, 48, y + 42);
	});
	done();
}
