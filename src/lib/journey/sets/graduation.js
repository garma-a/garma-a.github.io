import { Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { brick, cone, mold, pill, post, ring } from "../worlds/mold.js";
import { person } from "./parts/people.js";

/** Education: graduation day. Garma in a gown on the left, and what it was for on the right. */
export function graduation(kit, group) {
	const { phone, shop, palette } = kit;
	const x = phone ? 1.62 : 2.5;
	const stage = shop.put(group, mold([[post(1.05, 1.2, 0.3, 40), "#7a4a5e", [0, 0.15, 0]], [ring(1.08, 0.03, Math.PI * 2, 44), palette.line, [0, 0.3, 0], [Math.PI / 2, 0, 0], 1, 1.8]]), -x, 0, 0.5, 0, phone ? 0.95 : 1.1);
	const graduate = person(kit, group, { x: -x, y: phone ? 0.29 : 0.33, z: 0.5, turn: 0.22, size: phone ? 1.3 : 1.62, hair: "cap", tint: "#27316e", glasses: "#ffe9c4", top: "#ffffff", coat: "#27316e", legs: "#1b2247", shoes: "#141828" });
	shop.put(graduate.body, mold([[ring(0.2, 0.05, Math.PI * 1.2, 20, 6), "#ffc46b", [0, 0.4, 0.09], [-0.35, 0, Math.PI * 0.9]], ...[-1, 1].map((s) => [brick(0.09, 0.4, 0.03, 0.01), "#ffc46b", [s * 0.12, 0.13, 0.215]])]));
	const scroll = shop.put(graduate.right.hand, mold([[pill(0.055, 0.42, 14), "#fff6e6", [0, 0, 0]], [post(0.062, 0.062, 0.07, 14), "#f0455c", [0, 0, 0]]]), 0, 0, 0.06);
	scroll.rotation.z = 0.5;

	// Not a picture of the certificate: only a board with what it says.
	const [w, h] = phone ? [2.7, 2.5] : [4.3, 2.6];
	const at = phone ? [1.5, 2.2, -0.2] : [2.6, 2.2, 0];
	const board = shop.put(group, mold([[brick(w + 0.2, h + 0.2, 0.14, 0.07), "#b98a4e", [0, 0, -0.09]], ...[-1, 1].map((s) => [post(0.06, 0.07, 1.6, 10), "#8d6a44", [s * w * 0.34, -h / 2 - 0.3, -0.2]])]), ...at);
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
	const caps = shop.plant(group, mold([[cone(0.001, 0.001, 3), "#27316e"], [brick(0.62, 0.05, 0.62, 0.012), "#27316e"], [post(0.2, 0.22, 0.14, 16), "#1d2558", [0, -0.09, 0]]]), Array.from({ length: phone ? 3 : 5 }, () => ({ x: 0, y: -9, z: 0 })));
	return {
		targets: [face],
		click() {},
		update(dt, ease, clock) {
			graduate.breathe(clock);
			graduate.arm(graduate.right, 2.75 + Math.sin(clock * 3) * 0.12, 0.25, 0.22);
			graduate.arm(graduate.left, 0.1, 0.35, 0.16);
			graduate.head.rotation.set(-0.08, Math.sin(clock * 0.7) * 0.2, 0);
			stage.rotation.y = clock * 0.1;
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
