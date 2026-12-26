import { Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, TorusGeometry } from "three";
import { beatAt, heart } from "../worlds/clinic.js";
import { ball, brick, crossShape, cut, mold, post, ring } from "../worlds/mold.js";

const cap = mold(() => [
	[brick(1.02, 0.3, 0.8, 0.08), "#f4fbff", [0, 0.12, 0.02]],
	[cut(crossShape(0.12), 0.03, 0, 2), "#f0455c", [0, 0.13, 0.43], [0, 0, 0], 1, 1.8],
]);
const stethoscope = mold(() => [
	[ring(0.34, 0.035, Math.PI, 20), "#f4fbff", [0, 0.1, 0], [0, 0, Math.PI]],
	[post(0.03, 0.03, 0.12, 8), "#f4fbff", [0, -0.28, 0]],
	[post(0.1, 0.1, 0.06, 18), "#f0455c", [0, -0.34, 0.01], [Math.PI / 2, 0, 0], 1, 1.5],
]);
const sample = mold(() => [
	[post(0.13, 0.13, 0.34, 14), "#f0455c", [0, 0.2, 0], [0, 0, 0], 1, 1.1],
	[ball(0.13, 14, 8), "#f0455c", [0, 0.04, 0], [0, 0, 0], 1, 1.1],
	[post(0.16, 0.16, 0.1, 16), "#f4fbff", [0, 0.74, 0]],
	[ring(0.135, 0.012, Math.PI * 2, 18), "#f4fbff", [0, 0.6, 0], [Math.PI / 2, 0, 0]],
	[ring(0.135, 0.012, Math.PI * 2, 18), "#f4fbff", [0, 0.38, 0], [Math.PI / 2, 0, 0]],
]);

const SHOWN = 12;
const STEP = 0.36;
// The middle of the chart, and how much one z-score is worth in height.
const MIDDLE = 3.86;
const UNIT = 0.34;

/** Quality control: a chart over the road, and a nervous lab machine next to it. */
export function quality(kit, group) {
	const { box, metal, darkMetal } = kit;

	// The chart: one line for the mean, two for the warning limits, two for the failure limits.
	box(group, darkMetal, 5.1, 2.8, 0.14, 0, MIDDLE, -0.5);
	const paper = kit.sheet(512, 272, (pen, done) => {
		pen.fillStyle = "#0a2a38";
		pen.fillRect(0, 0, 512, 272);
		pen.strokeStyle = "#15495e";
		pen.lineWidth = 2;
		for (let x = 16; x < 512; x += 32) pen.strokeRect(x, -4, 32, 280);
		for (let y = 8; y < 272; y += 32) pen.strokeRect(-4, y, 520, 32);
		done();
	});
	const board = new Mesh(new PlaneGeometry(4.9, 2.6), new MeshBasicMaterial({ map: paper }));
	board.position.set(0, MIDDLE, -0.4);
	group.add(board);
	[0, 2, -2, 3, -3].forEach((z) => {
		const strength = z === 0 ? 0.55 : Math.abs(z) === 3 ? 1 : 0.4;
		const material = new MeshBasicMaterial({ color: Math.abs(z) === 3 ? kit.second : "#8fd0e4" });
		material.color.multiplyScalar(strength);
		box(group, material, 4.4, 0.02, 0.02, 0.05, MIDDLE + z * UNIT, -0.22);
	});
	[
		["+3", 3],
		["mean", 0],
		["-3", -3],
	].forEach(([text, z]) => {
		const sign = kit.sign(text, 0.5);
		sign.position.set(-2.05, MIDDLE + 0.12 + z * UNIT, -0.2);
		group.add(sign);
	});
	// Two legs, one on each side of the road.
	kit.shop.put(
		group,
		mold(
			[-2.62, 2.62].flatMap((x) => [
				[post(0.09, 0.11, 5.3, 12), "#4fa6c0", [x, 2.65, -0.45]],
				[brick(0.46, 0.18, 0.46, 0.06), "#17465a", [x, 0.09, -0.45]],
				[ball(0.12, 12, 9), "#5ae4ff", [x, 5.36, -0.45], [0, 0, 0], 1, 2],
			])
		)
	);

	const dot = new SphereGeometry(0.1, 14, 10);
	const history = [0.4, -0.7, 0.1, 1.1, -0.3, -1.2, 0.6, 0.9, -0.2, 0.3, -0.8, 0.2];
	const dots = history.map((z, i) => {
		const mesh = new Mesh(dot, new MeshBasicMaterial({ color: "#e8fbff" }));
		mesh.position.set(slot(i), MIDDLE + z * UNIT, -0.18);
		group.add(mesh);
		return { mesh, z, pop: 0 };
	});
	function slot(i) {
		return 0.2 + (i - (SHOWN - 1) / 2) * STEP;
	}

	const bot = kit.creature(group, "LabBot", -2.1, 1.35, 1.65, 0, 0.3);
	bot.look = 0.6;
	kit.shop.put(bot.body, cap, 0, 1.65, 0);
	kit.shop.put(bot.body, stethoscope, 0, 0.82, 0.7);
	const blood = [-0.34, 0, 0.34].map((x) => kit.shop.put(group, sample, 2.05 + x, 0.16, 2.1));
	const organ = kit.shop.put(group, heart, 2.72, 2.35, 1.1, -0.35, 0.36);
	const tray = box(group, metal, 1.1, 0.1, 0.7, 2.05, 0.1, 2.1);
	const siren = new Mesh(new TorusGeometry(1, 0.025, 8, 48), new MeshBasicMaterial({ color: kit.second, transparent: true }));
	siren.rotation.x = Math.PI / 2;
	siren.visible = false;
	group.add(siren);
	const shot = kit.picture(group, kit.data.image, 1.9, 1.06, 2.5, 1.32, 0.75);
	shot.rotation.y = -0.4;

	let alarm = 0;
	let rush = 0;
	let wave = 0;

	const lines_ = {
		PASS: ["Boring. I love boring.", "Textbook. Next patient, please.", "Fine. Everything is fine."],
		WARNING: ["I'm not panicking. You're panicking.", "Hmm. I'm watching this one.", "That's drifting. I hate drifting."],
		FAIL: ["WAKE UP THE WHOLE LAB!", "NOBODY MOVE! Stop that machine!", "This is NOT a drill!"],
	};

	return {
		targets: [bot.shell, board],
		click: () => kit.tell("poke"),
		act(action, { z, status }) {
			const first = dots.shift();
			first.z = Math.max(-3.7, Math.min(3.7, z));
			first.pop = 1;
			first.mesh.position.x = slot(SHOWN);
			first.mesh.material.color.set(status === "PASS" ? "#e8fbff" : kit.second).multiplyScalar(status === "FAIL" ? 3 : 1);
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
				d.mesh.position.y += (MIDDLE + d.z * UNIT - d.mesh.position.y) * ease(9);
				d.mesh.scale.setScalar(1 + d.pop * 1.4);
			});
			alarm = Math.max(0, alarm - dt);
			wave = alarm > 0 ? (wave + dt * 1.4) % 1 : 0;
			siren.visible = alarm > 0;
			siren.position.set(-2.1, 0.4 + wave * 1.7, 1.35);
			siren.scale.setScalar(0.8 + wave * 1.1);
			siren.material.opacity = 1 - wave;
			bot.awake = kit.near();
			bot.bar.material.color.copy(kit.asleep).lerp(kit.hot, alarm > 0 ? (Math.sin(clock * 22) + 1) / 2 : 0.18);
			tray.position.y = 0.1 + bot.up * 0.4;
			blood.forEach((b, i) => (b.position.y = 0.16 + bot.up * (0.5 + i * 0.08)));
			rush += dt * (alarm > 0 ? 2.4 : 1);
			organ.scale.setScalar(0.36 * (1 + beatAt(rush) * 0.1));
			kit.move(bot, dt, ease);
		},
	};
}

quality.view = { width: 3.15, height: 1.9, middle: 3, eye: 1.9, dock: 3.2, wide: { height: 2.25, middle: 2.6, dock: 1.5 } };
