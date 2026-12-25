import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from "three";

const LENGTH = 1.55;

/** About: security prints a badge for the person this request is looking for. It swings and flips. */
export function badge(kit, group) {
	const { box, metal, glass } = kit;

	// The checkpoint: two posts, a bar on top, and a line of light that scans.
	for (const x of [-1.95, 2.35]) {
		box(group, metal, 0.36, 5.1, 0.5, x, 2.6, -0.4);
		box(group, glass, 0.52, 5.2, 0.68, x, 2.62, -0.4);
	}
	box(group, metal, 4.9, 0.36, 0.6, 0.2, 5.2, -0.4);
	const scan = box(group, kit.glow, 3.9, 0.025, 0.025, 0.2, 1, -0.36);

	const arm = new Group();
	arm.position.set(0.2, 5, 0.1);
	group.add(arm);
	const strap = box(arm, new MeshBasicMaterial({ color: kit.accent }), 0.16, LENGTH, 0.02, 0, -LENGTH / 2, 0);
	strap.material.color.multiplyScalar(0.8);
	box(arm, metal, 0.34, 0.16, 0.08, 0, -LENGTH, 0);
	const card = new Group();
	card.position.y = -LENGTH - 0.05;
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

	const guard = kit.creature(group, "Security", -2.75, 0.6, 1.5);

	let swing = 0.5;
	let speed = 0;
	let turned = 0;
	let turn = 0;
	let greeted = false;
	let pointer = 0;

	return {
		width: 3.3,
		height: 2.75,
		middle: 2.6,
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
				greeted = true;
				speed = 2.4;
				kit.hop(guard, 3.2);
				kit.say("Halt! Who is this request for? ...Oh, Garma. Go ahead.", guard);
			}
			// A pendulum that the pointer can push.
			speed += (kit.pointer.x - pointer) * 5;
			pointer = kit.pointer.x;
			speed += (-9 * Math.sin(swing) - speed * 0.75) * dt;
			swing += speed * dt;
			swing = Math.max(-0.7, Math.min(0.7, swing));
			arm.rotation.z = swing * 0.55;
			turn += (turned - turn) * ease(4.5);
			card.rotation.y = turn + swing * 0.5 + Math.sin(clock * 0.8) * 0.1;
			card.rotation.z = swing * 0.12;
			sides.forEach((m) => (m.uniforms.tilt.value = card.rotation.y * 0.9 + kit.pointer.x * 0.8 + clock * 0.04));
			scan.position.y = 2.7 + Math.sin(clock * 1.3) * 2.1;
			guard.awake = kit.near();
			guard.bar.material.color.copy(kit.asleep).lerp(kit.hot, 0.35);
			kit.move(guard, dt, ease);
		},
	};
}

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
