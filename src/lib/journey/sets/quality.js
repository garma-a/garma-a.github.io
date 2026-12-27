import { Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";
import { mix } from "../palettes.js";
import { brick, lathe, mold, post } from "../worlds/mold.js";
import { actor } from "./parts/actor.js";
import { analyzer, bench, cart, rack, samples } from "./parts/furniture.js";
import { framed, monitor, monitorStand } from "./parts/signs.js";

const SHOWN = 12;
const STEP = 0.36;
// The middle of the chart, and how much one z-score is worth in height.
const MIDDLE = 3.86;
const UNIT = 0.34;

/** Quality control: a chart over the road, and somebody next to it who takes every point personally. */
export function quality(kit, group) {
	const { box, shop, palette } = kit;

	// The chart: one line for the mean, two for the warning limits, two for the failure limits.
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
	// Two legs, one on each side of the road, and on every one a lamp that turns when something is wrong.
	const steel = mix(palette.metal, "#dfe9ec", 0.35);
	shop.put(
		group,
		mold([
			...framed(4.9, 2.6, { frame: "#e4ecee", face: palette.card, edge: 0.12, deep: 0.16 }).map(([shape, ink, [x, y, z], ...rest]) => [shape, ink, [x, y + MIDDLE, z - 0.41], ...rest]),
			...[-1, 1].flatMap((s) => [
				[post(0.085, 0.1, 5.3, 18), steel, [s * 2.72, 2.65, -0.45], [0, 0, 0], 1, 0, "enamel"],
				[brick(0.62, 0.14, 0.62, 0.03), "#8f979b", [s * 2.72, 0.07, -0.45], [0, 0, 0], 1, 0, "hewn"],
				[post(0.17, 0.17, 0.03, 18), steel, [s * 2.72, 0.155, -0.45], [0, 0, 0], 1, 0, "metal"],
				...[-0.9, 0.9].map((y) => [brick(0.26, 0.07, 0.1, 0.01), "#9aa5ab", [s * 2.64, MIDDLE + y, -0.44], [0, 0, 0], 1, 0, "metal"]),
				[post(0.12, 0.13, 0.06, 20), "#2b3b43", [s * 2.72, 5.33, -0.45], [0, 0, 0], 1, 0, "plastic"],
			]),
		])
	);
	const lamps = [-1, 1].map((s) => {
		const lamp = new Mesh(lathe([[0.1, 0], [0.1, 0.12], [0.075, 0.19], [0.001, 0.215]], 20), new MeshBasicMaterial({ color: "#6b2630" }));
		lamp.position.set(s * 2.72, 5.36, -0.45);
		group.add(lamp);
		return lamp;
	});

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

	// The bench on the left with the machine that measures, and whoever has to believe it.
	const bot = actor(kit, group, { x: -2.62, z: 0.62, turn: 0.32, size: 1.06, hair: "neat", tint: "#241712", beard: true, glasses: "#22384a", coat: "#e9ebee", top: "#5cb0c8", legs: "#3a4a5e", stethoscope: true, shoes: "#4a4038", look: 0.12 });
	shop.put(group, bench, -2.62, 0, 1.4, 0.32, 1.04);
	shop.put(group, analyzer, -2.98, 0.9, 1.54, 0.4, 0.86);
	shop.put(group, rack, -2.2, 0.9, 1.3, 0.2, 1.05);
	shop.put(group, samples, -2.24, 0.9, 1.06, 0.3, 0.7);
	// The dashboard on the right, and a cart with samples that still wait.
	shop.put(group, cart, 2.35, 0, 1.95, -0.5, 1);
	shop.put(group, rack, 2.3, 0.97, 1.95, -0.4, 0.95);
	const shown = shop.put(group, mold([...monitor(1.9, 1.06, palette.line), ...monitorStand(1.06, 1.62)]), 2.72, 1.62, 0.72, -0.4);
	kit.picture(shown, kit.data.image, 1.9, 1.06, 0, 0, 0.012, { whole: true });

	let alarm = 0;

	const lines_ = {
		PASS: ["Boring. I love boring.", "Textbook. Next patient, please.", "Fine. Everything is fine."],
		WARNING: ["I'm not panicking. You're panicking.", "Hmm. I'm watching this one.", "That's drifting. I hate drifting."],
		FAIL: ["WAKE UP THE WHOLE LAB!", "NOBODY MOVE! Stop that machine!", "This is NOT a drill!"],
	};

	return {
		targets: [bot.reach, board],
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
			if (status === "PASS") bot.joy = 0.5;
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
			const beat = alarm > 0 ? (Math.sin(clock * 11) + 1) / 2 : 0;
			lamps.forEach((lamp, i) => lamp.material.color.set("#6b2630").lerp(kit.second, alarm > 0 ? (i ? beat : 1 - beat) : 0).multiplyScalar(alarm > 0 ? 1.6 : 1));
			bot.update(dt, ease, clock);
		},
	};
}

quality.view = { width: 3.15, height: 1.9, middle: 3, eye: 1.9, dock: 3.2, wide: { height: 2.25, middle: 2.6, dock: 1.5 } };
