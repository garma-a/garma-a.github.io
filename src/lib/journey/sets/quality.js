import { Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3 } from "three";

const SHOWN = 12;
const STEP = 0.4;

/** Quality control: a nervous lab machine in front of its control chart. */
export function quality(kit, group) {
	const { box, glass, metal, darkMetal } = kit;

	// The chart: one line for the mean, two for the warning limits, two for the failure limits.
	box(group, darkMetal, 5.3, 3.1, 0.12, 0.85, 2.15, -1.3);
	const board = box(group, glass, 5.5, 3.3, 0.3, 0.85, 2.15, -1.2);
	const lines = [0, 2, -2, 3, -3].map((z) => {
		const strength = z === 0 ? 0.55 : Math.abs(z) === 3 ? 1 : 0.4;
		const material = new MeshBasicMaterial({ color: Math.abs(z) === 3 ? kit.accent : "#8fa0b2" });
		material.color.multiplyScalar(strength);
		return box(group, material, 4.9, 0.02, 0.02, 0.85, 2.15 + z * 0.4, -1.02);
	});
	const signs = [
		["+3", 3],
		["mean", 0],
		["-3", -3],
	].map(([text, z]) => {
		const sign = kit.sign(text, 0.5);
		sign.position.set(-1.45, 2.27 + z * 0.4, -1);
		group.add(sign);
		return sign;
	});

	const dot = new SphereGeometry(0.085, 14, 10);
	const history = [0.4, -0.7, 0.1, 1.1, -0.3, -1.2, 0.6, 0.9, -0.2, 0.3, -0.8, 0.2];
	const dots = history.map((z, i) => {
		const mesh = new Mesh(dot, new MeshBasicMaterial({ color: "#c9d6e2" }));
		mesh.position.set(slot(i), 2.15 + z * 0.4, -0.98);
		group.add(mesh);
		return { mesh, z, pop: 0 };
	});
	function slot(i) {
		return 0.95 + (i - (SHOWN - 1) / 2) * STEP;
	}

	const bot = kit.creature(group, "LabBot", -2.35, 0.7, 1.7);
	const tray = box(group, metal, 1.1, 0.1, 0.7, -2.35, 0.1, 1.75);
	const siren = new Mesh(new TorusGeometry(1, 0.025, 8, 48), new MeshBasicMaterial({ color: kit.hot, transparent: true }));
	siren.rotation.x = Math.PI / 2;
	siren.visible = false;
	group.add(siren);
	const shot = kit.picture(group, kit.data.image, 2.1, 1.17, 2.75, 1, 1.1);
	shot.rotation.y = -0.32;

	let alarm = 0;
	let wave = 0;

	const lines_ = {
		PASS: ["Boring. I love boring.", "Textbook. Next patient, please.", "Fine. Everything is fine."],
		WARNING: ["I'm not panicking. You're panicking.", "Hmm. I'm watching this one.", "That's drifting. I hate drifting."],
		FAIL: ["WAKE UP THE WHOLE LAB!", "NOBODY MOVE! Stop that machine!", "This is NOT a drill!"],
	};

	return {
		width: 3.7,
		height: 2,
		middle: 1.75,
		targets: [bot.shell, board],
		click: () => kit.tell("poke"),
		act(action, { z, status }) {
			const first = dots.shift();
			first.z = Math.max(-3.7, Math.min(3.7, z));
			first.pop = 1;
			first.mesh.position.x = slot(SHOWN);
			first.mesh.material.color.set(status === "PASS" ? "#e6eef6" : kit.accent).multiplyScalar(status === "FAIL" ? 3 : 1);
			dots.push(first);
			bot.fear = status === "FAIL" ? 2.6 : status === "WARNING" ? 1.2 : 0;
			alarm = status === "FAIL" ? 2.6 : 0;
			if (status === "PASS") kit.hop(bot, 2.6);
			const choice = lines_[status];
			kit.say(choice[Math.floor(Math.random() * choice.length)], bot);
		},
		update(dt, ease, clock) {
			dots.forEach((d, i) => {
				d.pop *= Math.exp(-dt * 3);
				d.mesh.position.x += (slot(i) - d.mesh.position.x) * ease(7);
				d.mesh.position.y += (2.15 + d.z * 0.4 - d.mesh.position.y) * ease(9);
				d.mesh.scale.setScalar(1 + d.pop * 1.4);
			});
			alarm = Math.max(0, alarm - dt);
			wave = alarm > 0 ? (wave + dt * 1.4) % 1 : 0;
			siren.visible = alarm > 0;
			siren.position.set(-2.35, 0.1 + wave * 1.7, 0.7);
			siren.scale.setScalar(0.8 + wave * 1.1);
			siren.material.opacity = 1 - wave;
			bot.awake = kit.near();
			bot.bar.material.color.copy(kit.asleep).lerp(kit.hot, alarm > 0 ? (Math.sin(clock * 22) + 1) / 2 : 0.18);
			tray.position.y = 0.1 + bot.up * 0.4;
			kit.move(bot, dt, ease);
		},
	};
}
