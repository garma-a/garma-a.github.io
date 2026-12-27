import { Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { brick, cone, lathe, mold, pill, post, ring } from "../worlds/mold.js";
import { around, monstera } from "./parts/furniture.js";
import { person } from "./parts/people.js";

/** Education: graduation day. Garma in a gown on the left, and what it was for on the right. */
export function graduation(kit, group) {
	const { phone, shop, palette } = kit;
	const x = phone ? 1.62 : 2.5;
	// A round stage: two steps of old wood with brass, and a carpet on top.
	const size = phone ? 0.95 : 1.1;
	shop.put(
		group,
		mold([
			[lathe([[0.001, 0], [1.23, 0], [1.23, 0.15], [1.2, 0.165], [1.05, 0.17], [1.05, 0.285], [1.02, 0.3], [0.001, 0.3]], 48), "#6b4636", [0, 0, 0], [0, 0, 0], 1, 0, "wood"],
			[post(0.86, 0.86, 0.012, 44), "#7a2f42", [0, 0.303, 0], [0, 0, 0], 1, 0, "cloth"],
			[ring(0.87, 0.012, Math.PI * 2, 48, 6), "#d8a94e", [0, 0.304, 0], [Math.PI / 2, 0, 0], [1, 1, 0.6], 0, "gold"],
			[ring(1.045, 0.014, Math.PI * 2, 52, 6), "#d8a94e", [0, 0.29, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
			...around(phone ? 18 : 26, (i, a) => [post(0.017, 0.017, 0.012, 10), "#ffdf9a", [Math.sin(a) * 1.056, 0.225, Math.cos(a) * 1.056], [Math.PI / 2, 0, -a], 1, 1.4]),
			...around(12, (i, a) => [brick(0.02, 0.1, 0.012, 0.003), "#8a5d44", [Math.sin(a) * 1.232, 0.08, Math.cos(a) * 1.232], [0, a, 0], 1, 0, "wood"]),
		]),
		-x,
		0,
		0.5,
		0.2,
		size
	);
	const graduate = person(kit, group, { x: -x, y: 0.306 * size, z: 0.5, turn: 0.22, size: phone ? 1.3 : 1.62, hair: "cap", tint: "#1e1512", glasses: "#2b2b33", wear: "gown", coat: "#2a3570", trim: "#d8a94e", top: "#eef0f4", accent: "#8a2f3f", legs: "#1b2247", shoes: "#2a2320", sole: "#3a302b" });
	const scroll = shop.put(graduate.right.grip, mold([
		[post(0.03, 0.03, 0.34, 18, true), "#f2e9d4", [0, 0, 0], [0, 0, 0], 1, 0, "paper"],
		...[0.022, 0.013].flatMap((r) => [-0.168, 0.168].map((y) => [ring(r, 0.0035, Math.PI * 2, 16, 5), "#d9ceb4", [0, y, 0], [Math.PI / 2, 0, 0], 1, 0, "paper"])),
		[post(0.0325, 0.0325, 0.03, 18), "#a8343f", [0, 0, 0], [0, 0, 0], 1, 0, "cloth"],
		...[-1, 1].map((s) => [ring(0.021, 0.007, Math.PI * 2, 12, 6), "#a8343f", [s * 0.022, 0, 0.036], [0.2, 0, s * 0.5], [1.2, 0.7, 1], 0, "cloth"]),
	]), 0, 0, 0);
	scroll.rotation.set(Math.PI / 2 - 0.3, 0, 0.5);

	if (!phone) shop.put(group, monstera("#a8707c"), -x - 1.75, 0, 0.1, 1.1, 1.7);

	// Not a picture of the certificate: only a board with what it says.
	const [w, h] = phone ? [2.7, 2.5] : [4.3, 2.6];
	const at = phone ? [1.5, 2.2, -0.2] : [2.6, 2.2, 0];
	const board = shop.put(group, mold([
		[brick(w + 0.2, h + 0.2, 0.09, 0.02), "#4a3226", [0, 0, -0.1], [0, 0, 0], 1, 0, "wood"],
		// A frame in three steps, darker on the inside.
		...[[0.1, 0.13, "#7a5236", 0], [0.035, 0.06, "#c49a52", 0.02]].flatMap(([out, thick, ink, z]) => [
			...[-1, 1].map((s) => [brick(thick, h + out * 2 + thick, 0.09, 0.018), ink, [s * (w / 2 + out), 0, -0.045 + z], [0, 0, 0], 1, 0, z ? "gold" : "wood"]),
			...[-1, 1].map((s) => [brick(w + out * 2 - thick, thick, 0.09, 0.018), ink, [0, s * (h / 2 + out), -0.045 + z], [0, 0, 0], 1, 0, z ? "gold" : "wood"]),
		]),
		// An easel holds it.
		...[-1, 1].map((s) => [brick(0.075, h + 1.5, 0.05, 0.012), "#8d6a44", [s * w * 0.3, -0.42, -0.24], [0.09, 0, s * 0.05], 1, 0, "wood"]),
		[brick(w * 0.86, 0.07, 0.17, 0.012), "#8d6a44", [0, -h / 2 - 0.2, -0.12], [0, 0, 0], 1, 0, "wood"],
		...[-1, 1].map((s) => [post(0.024, 0.024, 0.03, 12), "#d8a94e", [s * w * 0.3, -h / 2 - 0.2, -0.02], [Math.PI / 2, 0, 0], 1, 0, "gold"]),
	]), ...at);
	board.rotation.y = -0.16;
	const texture = kit.sheet(phone ? 640 : 1024, phone ? 592 : 620, (pen, done) => {
		const { width, height } = pen.canvas;
		pen.fillStyle = "#fff8ea";
		pen.fillRect(0, 0, width, height);
		pen.textAlign = "center";
		const line = (text, size, y, ink, weight = 500) => {
			let now = size;
			do pen.font = `${weight} ${(now -= 2)}px "Space Grotesk", system-ui, sans-serif`;
			while (pen.measureText(text).width > width * 0.88);
			pen.fillStyle = ink;
			pen.fillText(text, width / 2, height * y);
		};
		line("Class of 2026", 54, 0.16, "#9a6a2c");
		line("Bachelor of Science", 100, 0.37, "#232a55", 600);
		line("Computer Science", 100, 0.54, "#232a55", 600);
		line("Arab Academy, Aswan", 56, 0.71, "#5a5570");
		line("Very good with honor", 60, 0.88, "#9a6a2c", 600);
		done();
	});
	const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: texture, color: "#e2dfe0" }));
	board.add(face);

	const colours = ["#ffd27a", "#f2a0a0", "#8fb4ff", "#8fe3c4"];
	const paper = shop.plant(group, mold([[brick(0.09, 0.09, 0.012, 0), "#ffffff"]]), Array.from({ length: phone ? 26 : 50 }, (_, i) => ({ x: 0, y: -9, z: 0, i, color: colours[i % 4] })));
	// Mortarboards of the others, thrown into the air.
	const caps = shop.plant(group, mold([
		[brick(0.6, 0.022, 0.6, 0.008), "#27316e", [0, 0, 0], [0, 0, 0], 1, 0, "cloth"],
		[lathe([[0.001, -0.03], [0.195, -0.08], [0.195, -0.15], [0.21, -0.15], [0.215, -0.08], [0.17, -0.01], [0.001, -0.02]], 20), "#222a5e", [0, 0, 0], [0, 0, 0], 1, 0, "cloth"],
		[post(0.017, 0.017, 0.012, 10), "#d8a94e", [0, 0.016, 0], [0, 0, 0], 1, 0, "gold"],
		[pill(0.0055, 0.28, 6), "#d8a94e", [0.13, 0.02, 0.07], [Math.PI / 2, 0, -1.08], 1, 0, "cloth"],
		[post(0.012, 0.02, 0.14, 10), "#d8a94e", [0.27, -0.06, 0.145], [0, 0, 0.1], 1, 0, "cloth"],
	]), Array.from({ length: phone ? 3 : 5 }, () => ({ x: 0, y: -9, z: 0 })));
	return {
		targets: [face],
		click() {},
		update(dt, ease, clock) {
			graduate.breathe(clock);
			graduate.arm(graduate.right, 2.8 + Math.sin(clock * 3) * 0.1, 0.22, 0.3);
			graduate.arm(graduate.left, 0.1, 0.35, 0.16);
			graduate.head.rotation.set(-0.08, Math.sin(clock * 0.7) * 0.2, 0);
			paper.spots.forEach((_, i) => {
				const t = (clock * (0.07 + kit.seeded(i) * 0.05) + kit.seeded(i * 2.3)) % 1;
				paper.move(i, { x: (kit.seeded(i * 3.1) - 0.5) * (phone ? 6 : 12) + Math.sin(clock + i) * 0.2, y: 4.8 * (1 - t), z: -1.2 - kit.seeded(i * 5) * 2, rx: clock * 2 + i, ry: clock * 1.6 + i, s: Math.min(1, t * 8, (1 - t) * 8) + 0.001 });
			});
			paper.done();
			caps.spots.forEach((_, i) => {
				const t = (clock * 0.22 + i * 0.37) % 1;
				caps.move(i, { x: -x + (i - 1) * (phone ? 0.95 : 1.5), y: 0.6 + Math.sin(t * Math.PI) * 3.3, z: -1.6 - (i % 2) * 0.7, rx: clock * 1.4 + i, rz: clock * 0.9 + i, s: Math.min(1, Math.sin(t * Math.PI) * 4) + 0.001 });
			});
			caps.done();
		},
	};
}

graduation.view = { width: 3, height: 1.95, middle: 2.05, eye: 2.1, dock: 4, power: 40, lamp: [1, 6.5, 7], loose: 1.22, wide: { width: 5, height: 1.95, middle: 2 } };
