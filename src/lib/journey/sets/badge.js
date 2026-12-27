import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";
import { mix } from "../palettes.js";
import { ball, brick, cut, lathe, mold, pill, post, ring, starShape } from "../worlds/mold.js";
import { around, mug, notebook } from "./parts/furniture.js";
import { person } from "./parts/people.js";
import { bolts, truss } from "./parts/signs.js";

const STRAP = 0.95;
const SIZE = 0.9;
const TOP = 5.05;

/** What the guard wears on the head. */
const cap = mold(() => [
	[lathe([[0.001, 0.13], [0.09, 0.128], [0.17, 0.1], [0.176, 0.082], [0.13, 0.055], [0.128, 0], [0.001, 0]], 30), "#2c3f86", [0, 0, 0], [0.05, 0, 0], [1, 1, 1.08], 0, "cloth"],
	[post(0.1315, 0.131, 0.034, 30), "#141c40", [0, 0.018, 0], [0, 0, 0], [1, 1, 1.07], 0, "leather"],
	[lathe([[0.001, 0.02], [0.05, 0.018], [0.1, 0.008], [0.135, -0.012], [0.133, -0.017], [0.001, 0.012]], 26), "#0d1330", [0, 0, 0.066], [0.3, 0, 0], [0.9, 1, 1.05], 0, "plastic"],
	[pill(0.006, 0.2, 6), "#d8a94e", [0, 0.034, 0.138], [0, 0, Math.PI / 2], 1, 0, "gold"],
	[cut(starShape(0.032), 0.008, 0.002, 1), "#d8a94e", [0, 0.078, 0.158], [-0.35, 0, 0], 1, 0, "gold"],
]);

/** The little house of the guard: a counter with a window, a roof, and everything somebody needs for a night. */
const booth = ({ frame, metal, line }) => {
	const [wall, trim] = [mix(frame, "#c9d0ea", 0.2), "#e4e2ea"];
	return mold([
		[brick(1.34, 0.1, 1.14, 0.015), "#8b8a90", [0, 0.05, 0], [0, 0, 0], 1, 0, "hewn"],
		[brick(1.24, 0.96, 1.04, 0.02), wall, [0, 0.58, 0], [0, 0, 0], 1, 0, "enamel"],
		...around(6, (i) => [brick(0.012, 0.86, 0.012, 0), mix(wall, "#10163a", 0.4), [-0.5 + i * 0.2, 0.58, 0.522], [0, 0, 0], 1, 0, "enamel"]),
		[brick(1.38, 0.045, 1.22, 0.012), trim, [0, 1.08, 0.03], [0, 0, 0], 1, 0, "wood"],
		...[-1, 1].flatMap((a) => [-1, 1].map((b) => [brick(0.07, 1.2, 0.07, 0.01), trim, [a * 0.58, 1.68, b * 0.48], [0, 0, 0], 1, 0, "enamel"])),
		// Light behind the back window, a calendar and a shelf with a radio.
		[brick(1.1, 1.14, 0.02, 0), mix("#ffd9a0", metal, 0.35), [0, 1.68, -0.47], [0, 0, 0], 1, 0, "plaster"],
		[brick(0.2, 0.26, 0.01, 0), "#f4efe2", [-0.3, 1.95, -0.45], [0, 0, 0.02], 1, 0, "paper"],
		[brick(0.2, 0.06, 0.012, 0), "#c8434f", [-0.3, 2.05, -0.449], [0, 0, 0.02], 1, 0, "paper"],
		...around(12, (i) => [brick(0.022, 0.018, 0.012, 0), "#8c93a8", [-0.366 + (i % 4) * 0.044, 1.97 - Math.floor(i / 4) * 0.04, -0.449], [0, 0, 0.02]]),
		[brick(0.6, 0.03, 0.18, 0.006), "#8a6242", [0.2, 1.62, -0.37], [0, 0, 0], 1, 0, "wood"],
		[brick(0.24, 0.14, 0.08, 0.02), "#b0573f", [0.28, 1.705, -0.36], [0, 0, 0], 1, 0, "plastic"],
		[post(0.04, 0.04, 0.012, 16), "#2a2328", [0.22, 1.7, -0.317], [Math.PI / 2, 0, 0], 1, 0, "plastic"],
		[pill(0.004, 0.24, 5), "#c7ced8", [0.38, 1.88, -0.38], [0, 0, -0.3], 1, 0, "metal"],
		...mug(0.06, 1.635, -0.34, "#e8e2d4"),
		...mug(0.42, 1.1, 0.4, "#c94f5c", -0.6),
		...notebook(-0.2, 1.1, 0.4, "#2a3570", 0.2),
		// The roof with its gutter, and a lamp under it.
		[brick(1.56, 0.1, 1.36, 0.03), trim, [0, 2.33, 0.02], [0, 0, 0], 1, 0, "enamel"],
		[brick(1.4, 0.07, 1.2, 0.03), wall, [0, 2.41, 0.02], [0, 0, 0], 1, 0, "enamel"],
		[brick(0.6, 0.02, 0.14, 0), "#ffe6b8", [0, 2.27, 0.1], [0, 0, 0], 1, 1.6],
		[brick(1.5, 0.018, 0.018, 0), line, [0, 2.3, 0.7], [0, 0, 0], 1, 1.2],
		[ring(0.16, 0.012, Math.PI * 2, 24, 6), "#aab2bf", [0.4, 2.62, -0.2], [0.5, 0.5, 0], 1, 0, "metal"],
		[lathe([[0.001, 0], [0.09, 0.015], [0.16, 0.055], [0.155, 0.06], [0.001, 0.012]], 24), "#dfe3ea", [0.4, 2.62, -0.2], [1.1, 0.5, 0], 1, 0, "enamel"],
		[post(0.014, 0.014, 0.26, 8), "#aab2bf", [0.4, 2.5, -0.23], [0, 0, 0], 1, 0, "metal"],
	]);
};

/** About: a checkpoint. Somebody from security stops the request, checks a badge and opens the barrier. */
export function badge(kit, group) {
	const { box, metal, glass, shop, palette, phone } = kit;
	const steel = mix(palette.frame, palette.metal, 0.5);
	const grey = "#aab2bf";

	shop.put(
		group,
		mold([
			...[-1, 1].flatMap((s) => [
				...truss("y", 5.1, 0.28, 11, steel, [s * 2.3, 0.12, 0]),
				[brick(0.56, 0.14, 0.56, 0.02), "#8b8a90", [s * 2.3, 0.07, 0], [0, 0, 0], 1, 0, "hewn"],
			]),
			...truss("x", 4.32, 0.32, 11, steel, [-2.16, 5.2, 0]),
			// The motor of the barrier: a cabinet with a door, a lock and stripes.
			[brick(0.42, 0.08, 0.5, 0.012), "#8b8a90", [1.72, 0.04, 1.6], [0, 0, 0], 1, 0, "hewn"],
			[brick(0.34, 0.96, 0.42, 0.03), "#e2e4ec", [1.72, 0.56, 1.6], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.27, 0.6, 0.012, 0.004), "#cfd3de", [1.72, 0.5, 1.812], [0, 0, 0], 1, 0, "enamel"],
			[post(0.014, 0.014, 0.012, 10), "#2a2d38", [1.81, 0.55, 1.822], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			...around(4, (i) => [brick(0.2, 0.01, 0.006, 0), "#6d7383", [1.72, 0.3 + i * 0.025, 1.82], [0, 0, 0], 1, 0, "metal"]),
			[brick(0.35, 0.07, 0.43, 0.01), "#d8405a", [1.72, 0.94, 1.6], [0, 0, 0], 1, 0, "enamel"],
			[post(0.07, 0.07, 0.34, 18), "#6d7383", [1.68, 0.86, 1.86], [Math.PI / 2, 0, 0], 1, 0, "metal"],
			[lathe([[0.001, 0], [0.05, 0], [0.05, 0.05], [0.03, 0.085], [0.001, 0.09]], 16), "#ffb347", [1.72, 1.04, 1.6], [0, 0, 0], 1, 1.4],
		])
	);
	const scan = box(group, kit.glow, 4.2, 0.012, 0.012, 0, 1, 0.16);

	const barrier = shop.put(
		group,
		mold([
			[pill(0.052, 3.05, 12), "#f2eee6", [-1.62, 0, 0], [0, 0, Math.PI / 2], [1.25, 1, 0.8], 0, "enamel"],
			...around(6, (i) => [post(0.0545, 0.0545, 0.27, 12), "#d8405a", [-0.5 - i * 0.48, 0, 0], [0, 0, Math.PI / 2], [1.25, 1, 0.8], 0, "enamel"]),
			...around(4, (i) => [ball(0.022, 8, 6), "#ff4d5e", [-0.74 - i * 0.72, 0.062, 0.02], [0, 0, 0], 1, 1.8]),
			// The weight on its other end.
			[brick(0.36, 0.2, 0.12, 0.03), "#3a4152", [0.26, 0, 0], [0, 0, 0], 1, 0, "metal"],
			[brick(0.3, 0.14, 0.09, 0.02), steel, [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
			...bolts(0.2, 0.08, 0.05, 0.012),
		]),
		1.68,
		0.86,
		2.02
	);
	// Red, and a moment later green. Every lens hides under a small hood.
	shop.put(group, mold([
		[brick(0.3, 0.72, 0.2, 0.05), "#1a1e2e", [2.3, 3.1, 0.34], [0, 0, 0], 1, 0, "plastic"],
		[brick(0.36, 0.78, 0.02, 0.01), "#10131f", [2.3, 3.1, 0.26], [0, 0, 0], 1, 0, "plastic"],
		...[0.18, -0.18].map((y) => [post(0.125, 0.125, 0.15, 20, true), "#1a1e2e", [2.3, 3.1 + y, 0.5], [Math.PI / 2, 0, 0], 1, 0, "plastic"]),
		...[-1, 1].map((s) => [brick(0.06, 0.04, 0.2, 0.006), grey, [2.3, 3.1 + s * 0.26, 0.18], [0, 0, 0], 1, 0, "metal"]),
	]));
	const signals = [["#ff3b4a", 0.18], ["#4dffb0", -0.18]].map(([tint, y]) => {
		const lens = new Mesh(new SphereGeometry(0.105, 18, 12), new MeshBasicMaterial({ color: tint }));
		lens.scale.z = 0.4;
		lens.position.set(2.3, 3.1 + y, 0.45);
		lens.userData.tint = tint;
		group.add(lens);
		return lens;
	});
	shop.put(group, booth(palette), phone ? -3.05 : -3.35, 0, 0.75, 0.32);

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

	const guard = person(kit, group, { x: phone ? -1.95 : -2.2, z: 1.7, turn: 0.42, size: phone ? 1.12 : 1.2, hair: "neat", beard: true, skin: 1, wear: "shirt", top: "#c9d4f0", trim: "#26336a", legs: "#1d2750", shoes: "#1a1a22", sole: "#15151b", tint: "#17110f", card: true, accent: "#ff3d86" });
	shop.put(guard.head, cap, 0, 0.318, 0.008, 0, 1.2);
	const talks = { body: guard.head, height: 0.62 };
	// Somebody to click on, without asking every finger of the hand.
	const reach = new Mesh(kit.cube, new MeshBasicMaterial({ visible: false }));
	reach.scale.set(0.8, 2, 0.6);
	reach.position.y = 1;
	guard.root.add(reach);

	let swing = 0.5;
	let speed = 0;
	let turned = 0;
	let turn = 0;
	let greeted = 0;
	let open = 0;
	let pointer = 0;
	let annoyed = 0;
	let stop = 0;
	let salute = 0;

	return {
		targets: [slab, reach],
		click(hit) {
			if (hit.object === reach) {
				annoyed = 2.6;
				kit.say("Hands off the security. That is literally my job.", talks);
			} else kit.tell("flip");
		},
		act() {
			turned += Math.PI;
			speed += 1.6;
		},
		update(dt, ease, clock) {
			if (kit.near() && !greeted) {
				speed = 2.4;
				kit.say("Halt! Who is this request for? ...Oh, Garma. Go ahead.", talks);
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
			// A flat hand that says stop, and a salute as soon as the way is free.
			annoyed = Math.max(0, annoyed - dt);
			const greets = greeted > 1.7 && greeted < 4.6;
			stop += ((greeted > 0 && greeted <= 1.7 ? 1 : 0) - stop) * ease(7);
			salute += ((greets ? 1 : 0) - salute) * ease(6);
			guard.cross += ((annoyed ? 1 : 0) - guard.cross) * ease(6);
			guard.arm(guard.right, 0.06 + stop * 1.35 + salute * 1.05, 0.28 + salute * 1.95 - stop * 0.1, 0.06 + salute * 0.75);
			guard.right.hand.rotation.x = -stop * 1.25;
			guard.arm(guard.left, 0.03 + Math.min(1, annoyed) * 0.2, 0.2 + Math.min(1, annoyed) * 1.3, 0.07 + Math.min(1, annoyed) * 0.4);
			guard.head.rotation.set(salute * -0.04, -0.3 + Math.sin(clock * 0.5) * 0.12, 0);
			guard.breathe(clock);
		},
	};
}

badge.view = { width: 2.75, height: 1.75, middle: 2.6, eye: 1.85, dock: 3.1, wide: { dock: 2.5 } };

const font = (pen, size, weight = 500) => (pen.font = `${weight} ${size}px "Space Grotesk", system-ui, sans-serif`);

function panel(pen) {
	pen.fillStyle = "#10172f";
	pen.fillRect(0, 0, 640, 896);
	pen.fillStyle = "#7f63ff";
	pen.fillRect(0, 0, 640, 18);
	pen.fillStyle = "#070b1f";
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
		pen.fillStyle = "#ffffff";
		font(pen, 62, 600);
		pen.fillText("Girgis Emad", 46, 648);
		pen.fillStyle = "#b9c4e6";
		font(pen, 31);
		pen.fillText("Backend Software Engineer", 48, 696);
		pen.fillStyle = "#7f63ff";
		pen.beginPath();
		pen.roundRect(48, 736, 214, 58, 10);
		pen.fill();
		pen.fillStyle = "#ffffff";
		font(pen, 29, 600);
		pen.fillText("Access: root", 68, 775);
		pen.fillStyle = "#eaeeff";
		for (let x = 330, i = 0; x < 588; i++) {
			const w = 2 + Math.floor(kit.seeded(i * 3.3) * 7);
			pen.fillRect(x, 730, w, 92);
			x += w + 3 + Math.floor(kit.seeded(i * 1.7) * 6);
		}
		pen.fillStyle = "#8e9ac2";
		font(pen, 23);
		pen.fillText("Also answers to Garma", 48, 848);
		done();
	};
	photo.src = kit.data.photo;
}

function back(kit, pen, done) {
	panel(pen);
	pen.fillStyle = "#ffffff";
	font(pen, 44, 600);
	pen.fillText("If found, return to", 48, 156);
	pen.fillText("the nearest terminal", 48, 208);
	const rows = [
		["Runs on", "Coffee and Postgres"],
		["Motto", "The only way is up"],
		["Allergic to", "Friday deploys"],
		["Weak spot", "Centering a div"],
		["Uptime", "Better than my sleep"],
	];
	rows.forEach(([key, value], i) => {
		const y = 306 + i * 104;
		pen.fillStyle = "#8e9ac2";
		font(pen, 26);
		pen.fillText(key, 48, y);
		pen.fillStyle = "#ffffff";
		font(pen, 36);
		pen.fillText(value, 48, y + 42);
	});
	done();
}
