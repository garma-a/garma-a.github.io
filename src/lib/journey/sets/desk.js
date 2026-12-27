import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";
import { ball, brick, cut, lathe, mold, pill, plateShape, post, ring } from "../worlds/mold.js";
import { around, backpack, chair, duck, monstera, mug, notebook } from "./parts/furniture.js";
import { person } from "./parts/people.js";
import { GARMA } from "./parts/scenes.js";

/** How much larger than everybody else on the road the engineer is. Desk and chair as well. */
const SIZE = 1.62;

/** Contact: the request reaches the engineer, who turns around to say hello. Disturb them again and they complain. */
export function desk(kit, group) {
	const { shop, seeded } = kit;

	/* ── The room ── */
	shop.put(
		group,
		mold([
			[cut(plateShape(7.9, 4.75, 0.4), 0.14, 0.03), "#3a4a86", [0.25, 2.5, -2.4], [0, 0, 0], 1, 0, "bricks"],
			[brick(7.5, 0.16, 0.05, 0.015), "#262f58", [0.25, 0.2, -2.3], [0, 0, 0], 1, 0, "wood"],
			// A rug with fringes, a little crooked.
			[brick(4.4, 0.025, 2.5, 0.01), "#4b3f86", [0.5, 0.014, 0.5], [0, 0.05, 0], 1, 0, "cloth"],
			[brick(4.05, 0.027, 2.15, 0.01), "#6a5fae", [0.5, 0.0145, 0.5], [0, 0.05, 0], 1, 0, "cloth"],
			[brick(3.9, 0.029, 2.0, 0.01), "#4b3f86", [0.5, 0.015, 0.5], [0, 0.05, 0], 1, 0, "cloth"],
			...[-1, 1].flatMap((s) => around(26, (i) => [brick(0.11, 0.012, 0.022, 0), "#d8cfe8", [0.5 + s * 2.24 + (i - 12.5) * 0.0048, 0.008, 0.5 + (i - 12.5) * 0.095 - s * 0.112], [0, 0.05 + (seeded(i + s) - 0.5) * 0.5, 0], 1, 0, "cloth"])),
		])
	);
	// The light of the screens on the wall behind them.
	const halo = new Mesh(
		new PlaneGeometry(7.4, 4.4),
		new MeshBasicMaterial({
			map: kit.sheet(128, 128, (pen, done) => {
				const light = pen.createRadialGradient(64, 74, 4, 64, 70, 62);
				light.addColorStop(0, "#ff5f9e");
				light.addColorStop(0.45, "#3a2aa0");
				light.addColorStop(1, "#000000");
				pen.fillStyle = light;
				pen.fillRect(0, 0, 128, 128);
				done();
			}),
			transparent: true,
			depthWrite: false,
			blending: AdditiveBlending,
			opacity: 0.75,
		})
	);
	halo.position.set(0.3, 2.55, -2.27);
	group.add(halo);
	const sign = new Mesh(new PlaneGeometry(3, 1.5), new MeshBasicMaterial({ map: kit.sheet(1024, 512, neon), transparent: true, depthWrite: false, blending: AdditiveBlending }));
	sign.position.set(0.36, 4.03, -2.2);
	group.add(sign);

	shop.put(
		group,
		mold([
			/* The desk: one thick board of oak, a metal frame and a chest with three drawers. */
			[brick(5.5, 0.1, 1.75, 0.03), "#b98350", [0.3, 1.345, -1.1], [0, 0, 0], 1, 0, "wood"],
			[brick(5.2, 0.07, 0.08, 0.015), "#232a4a", [0.3, 1.26, -0.36], [0, 0, 0], 1, 0, "metal"],
			...[-0.42, -1.78].map((z) => [brick(0.1, 1.28, 0.1, 0.02), "#2e3860", [-2.28, 0.64, z], [0, 0, 0], 1, 0, "enamel"]),
			[brick(0.08, 0.08, 1.4, 0.015), "#2e3860", [-2.28, 0.16, -1.1], [0, 0, 0], 1, 0, "enamel"],
			[brick(0.86, 1.22, 1.35, 0.03), "#2e3860", [2.52, 0.67, -1.1], [0, 0, 0], 1, 0, "enamel"],
			...[0.3, 0.7, 1.06].flatMap((y, i) => [
				[brick(0.78, [0.4, 0.34, 0.3][i], 0.03, 0.01), "#46569a", [2.52, y, -0.414 + (i === 2 ? 0.07 : 0)], [0, 0, 0], 1, 0, "enamel"],
				[brick(0.3, 0.022, 0.03, 0.008), "#c9cfdf", [2.52, y + 0.08, -0.37 + (i === 2 ? 0.07 : 0)], [0, 0, 0], 1, 0, "metal"],
			]),
			[brick(0.1, 0.1, 0.004, 0), "#e9b949", [2.32, 0.66, -0.396], [0, 0, 0.1], 1, 0, "paper"],
			[post(0.05, 0.05, 0.004, 18), "#e0408a", [2.7, 0.6, -0.396], [Math.PI / 2, 0, 0], 1, 0, "paper"],
			/* The machine under the desk, with two fans behind glass. */
			[brick(0.5, 0.98, 1.05, 0.03), "#181c30", [-1.72, 0.52, -1.15], [0, 0.04, 0], 1, 0, "enamel"],
			[brick(0.42, 0.9, 0.01, 0), "#0c0f1c", [-1.7, 0.52, -0.62], [0, 0.04, 0], 1, 0, "glass"],
			...[0.31, 0.72].flatMap((y) => [
				[ring(0.155, 0.013, Math.PI * 2, 30, 6), "#c65cff", [-1.7, y, -0.607], [0, 0.04, 0], 1, 1.4],
				...around(7, (i, a) => [brick(0.05, 0.115, 0.006, 0.002), "#3a3f63", [-1.7 + Math.sin(a) * 0.078, y + Math.cos(a) * 0.078, -0.612], [0, 0.3, -a + 0.35], 1, 0, "plastic"]),
				[post(0.032, 0.032, 0.012, 14), "#232845", [-1.7, y, -0.605], [Math.PI / 2, 0, 0], 1, 0, "plastic"],
			]),
			/* A mat, the keyboard with worn keys, and the mouse. */
			[brick(2.55, 0.012, 0.78, 0.006), "#252b4c", [0.5, 1.401, -0.66], [0, 0, 0], 1, 0, "cloth"],
			[brick(1.42, 0.04, 0.47, 0.018), "#1a1f38", [0.2, 1.425, -0.63], [0, 0.02, 0], 1, 0, "metal"],
			...around(5, (row) =>
				around(row === 4 ? 7 : 14, (i) => {
					const wide = row === 4 ? [0.11, 0.11, 0.11, 0.5, 0.11, 0.11, 0.11][i] : 0.083;
					const x = row === 4 ? [-0.6, -0.48, -0.36, -0.04, 0.28, 0.4, 0.52][i] : -0.6 + i * 0.0945 + (row % 2) * 0.02;
					const accent = (row === 0 && i === 0) || (row === 2 && i === 13);
					return [brick(wide, 0.032, 0.073, 0.009), accent ? "#e0408a" : row === 0 || i < 1 || i > 11 ? "#5b659c" : "#cdd2e4", [0.2 + x, 1.456 - row * 0.003, -0.805 + row * 0.087], [0.05, 0.02, 0], 1, 0, "plastic"];
				})
			),
			[ball(0.1, 18, 12), "#d5d8e4", [1.32, 1.428, -0.6], [0, -0.15, 0], [0.68, 0.5, 1.12], 0, "plastic"],
			[post(0.012, 0.012, 0.03, 10), "#e0408a", [1.33, 1.475, -0.655], [0, 0, Math.PI / 2], 1, 0, "rubber"],
			/* Coffee, of course. And the cup from this morning. */
			...larger(mug(0, 0, 0, "#e4e0ee", 2.6), [-1.2, 1.395, -0.5], 1.85),
			...larger(mug(0, 0, 0, "#b8475a", 0.4), [2.62, 1.395, -0.78], 1.7),
			...larger(notebook(0, 0, 0, "#2f7d78", 0.22), [-1.78, 1.395, -0.6], 1.9),
			/* Notes on paper: a plan that changed twice. */
			[brick(0.42, 0.004, 0.56, 0), "#ece6d8", [1.95, 1.398, -0.6], [0, -0.3, 0], 1, 0, "paper"],
			[brick(0.42, 0.004, 0.56, 0), "#f4f0e6", [1.9, 1.403, -0.64], [0, 0.12, 0], 1, 0, "paper"],
			...around(5, (i) => [brick(0.26 - (i % 3) * 0.06, 0.002, 0.014, 0), ["#7f87a8", "#7f87a8", "#e0408a"][i % 3], [1.88 - (i % 3) * 0.03, 1.4065, -0.82 + i * 0.085], [0, 0.12, 0]]),
			/* The feet of the screens, and the cables behind them. */
			...[-1.2, 1.8].flatMap((x) => [
				[brick(0.72, 0.025, 0.4, 0.01), "#c3c8d6", [x, 1.408, -1.6], [0, 0, 0], 1, 0, "metal"],
				[brick(0.13, 0.75, 0.045, 0.012), "#c3c8d6", [x, 1.76, -1.72], [0.06, 0, 0], 1, 0, "metal"],
				[pill(0.014, 0.6, 8), "#10132a", [x + 0.12, 1.65, -1.78], [0, 0, 0.12], 1, 0, "rubber"],
			]),
			/* Two speakers. */
			...[-2.16, 2.78].flatMap((x, i) => [
				[brick(0.3, 0.5, 0.3, 0.025), "#1f2440", [x, 1.65, -1.55], [0, i ? -0.35 : 0.35, 0], 1, 0, "enamel"],
				...[[0.09, 0.085], [-0.09, 0.115]].flatMap(([dy, r]) => [
					[ring(r, 0.012, Math.PI * 2, 24, 7), "#9aa2c4", [x + (i ? -0.053 : 0.053), 1.65 + dy, -1.408], [0, i ? -0.35 : 0.35, 0], 1, 0, "metal"],
					[ball(r * 0.86, 16, 8), "#3b4270", [x + (i ? -0.05 : 0.05), 1.65 + dy, -1.418], [0, i ? -0.35 : 0.35, 0], [1, 1, 0.22], 0, "rubber"],
				]),
			]),
			/* Two shelves on brackets: chess, a dumbbell, a duck that listens to every bug, a cactus and books. */
			...[-2.55, 3.05].flatMap((x) => [
				[brick(1.75, 0.07, 0.5, 0.02), "#b98350", [x, 3.45, -2.05], [0, 0, 0], 1, 0, "wood"],
				...[-0.62, 0.62].flatMap((dx) => [
					[brick(0.035, 0.24, 0.03, 0.006), "#232a4a", [x + dx, 3.31, -2.28], [0, 0, 0], 1, 0, "metal"],
					[brick(0.035, 0.03, 0.4, 0.006), "#232a4a", [x + dx, 3.4, -2.1], [0, 0, 0], 1, 0, "metal"],
				]),
				[brick(1.5, 0.018, 0.018, 0), "#ff5f9e", [x, 3.408, -1.86], [0, 0, 0], 1, 1.3],
			]),
			...king(-3.15, "#e6dcc8"),
			...king(-2.86, "#3a2a24"),
			[pill(0.032, 0.44, 12), "#b9c3de", [-2.2, 3.655, -2], [0, 0, Math.PI / 2], 1, 0, "metal"],
			...[-1, 1].flatMap((s) => [
				[post(0.165, 0.165, 0.09, 6), "#2a2c3a", [-2.2 + s * 0.25, 3.645, -2], [0, 0, Math.PI / 2], 1, 0, "rubber"],
				[post(0.15, 0.165, 0.03, 6), "#3d4054", [-2.2 + s * 0.31, 3.645, -2], [0, 0, (s * -Math.PI) / 2], 1, 0, "rubber"],
				[post(0.05, 0.05, 0.012, 14), "#b9c3de", [-2.2 + s * 0.328, 3.645, -2], [0, 0, Math.PI / 2], 1, 0, "metal"],
			]),
			[lathe([[0.001, 0], [0.1, 0], [0.115, 0.02], [0.15, 0.2], [0.162, 0.2], [0.162, 0.24], [0.14, 0.24], [0.135, 0.205], [0.001, 0.205]], 22), "#c26f4c", [3.62, 3.485, -2.02], [0, 0, 0], 1, 0, "stone"],
			...cactus(3.62, 3.69, -2.02),
			...around(6, (i) => {
				const [w, h, ink] = [[0.1, 0.42, "#4a74b8"], [0.075, 0.38, "#d9a441"], [0.12, 0.44, "#a8434f"], [0.07, 0.36, "#3f8a7c"], [0.09, 0.41, "#6a5fae"], [0.085, 0.4, "#c9c1ae"]][i];
				const x = 2.86 + [0, 0.09, 0.19, 0.29, 0.372, 0.49][i];
				const lean = i === 5 ? 0.16 : 0;
				return [
					[brick(w, h, 0.31, 0.008), ink, [x, 3.487 + h / 2, -2.03], [0, 0, lean], 1, 0, "cloth"],
					[brick(w - 0.016, 0.006, 0.29, 0), "#efe7d6", [x - Math.sin(lean) * (h / 2 + 0.002), 3.488 + h, -2.025], [0, 0, lean], 1, 0, "paper"],
					...[0.32, 0.27].map((up, k) => [brick(w * 0.62, k ? 0.012 : 0.03, 0.003, 0), "#f0e3c0", [x - Math.sin(lean) * (up - h / 2), 3.487 + up, -1.874], [0, 0, lean], 1, 0, "gold"]),
				];
			}),
		])
	);

	shop.put(group, duck(), 2.52, 3.487, -1.98, -0.35, 1.75);
	shop.put(group, monstera("#b9adc9"), -3.35, 0, -1.35, 0.5, 2.35);
	shop.put(group, backpack(), 3.3, 0, -0.75, -0.35, 1.7);

	// The finish line, painted across the road.
	shop.put(
		group,
		mold(
			Array.from({ length: 27 }, (_, i) => {
				const [column, row] = [i % 9, Math.floor(i / 9)];
				return [brick(0.26, 0.012, 0.26, 0), (column + row) % 2 ? "#ffffff" : "#10172f", [(column - 4) * 0.26, 0.008, 4 + row * 0.26], [0, 0, 0], 1, (column + row) % 2 ? 0.9 : 0];
			})
		)
	);

	const screen = (x, turn, draw, notes) => {
		const holder = new Group();
		holder.position.set(x, 2.55, -1.55);
		holder.rotation.y = turn;
		shop.put(holder, mold([[brick(2.17, 1.36, 0.05, 0.02), "#1a1e30", [0, 0, -0.03], [0, 0, 0], 1, 0, "plastic"], [brick(1.5, 0.9, 0.09, 0.04), "#2a3050", [0, -0.05, -0.08], [0, 0, 0], 1, 0, "plastic"], [brick(0.03, 0.006, 0.004, 0), "#8fe3c4", [0.95, -0.655, -0.002], [0, 0, 0], 1, 1.4], ...(notes ? [[brick(0.24, 0.24, 0.004, 0), "#e9c95c", [0.93, 0.62, 0.004], [0, 0, -0.1], 1, 0, "paper"], ...[0, 1, 2].map((i) => [brick(0.15 - i * 0.03, 0.012, 0.002, 0), "#7a6420", [0.92, 0.67 - i * 0.045, 0.008], [0, 0, -0.1]])] : [])]));
		const texture = kit.sheet(768, 468, draw);
		const face = new Mesh(new PlaneGeometry(2.05, 1.25), new MeshBasicMaterial({ map: texture }));
		holder.add(face);
		group.add(holder);
		return { face, texture };
	};
	const code = screen(-1.2, 0.2, (pen, done) => {
		pen.fillStyle = "#0d1330";
		pen.fillRect(0, 0, 768, 468);
		for (let row = 0; row < 15; row++) {
			let x = 34 + [0, 1, 2, 2, 1, 1, 2, 3, 2, 1, 0, 0, 1, 1, 0][row] * 38;
			for (let word = 0; word < 2 + seeded(row * 3) * 4; word++) {
				const w = 34 + seeded(row * 7 + word) * 120;
				if (x + w > 730) break;
				pen.fillStyle = ["#9fd0ff", "#6a7ab0", "#ffcf6b", "#ff6f9f"][Math.floor(seeded(row + word * 5) * 3.3)];
				pen.fillRect(x, 24 + row * 29, w, 12);
				x += w + 14;
			}
		}
		done();
	});
	const reply = (text, small) => (pen, done) => {
		pen.fillStyle = "#0d1330";
		pen.fillRect(0, 0, 768, 468);
		pen.textAlign = "center";
		pen.fillStyle = "#7ee0a0";
		pen.font = '600 150px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(text, 384, 255);
		pen.fillStyle = "#d5ddf5";
		pen.font = '500 40px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(small, 384, 340);
		done();
	};
	const answer = screen(1.8, -0.2, reply("...", "waiting for a request"), true);

	/* ── The engineer, on a chair that turns and rolls. At work they look toward -z. ── */
	const seat = new Group();
	seat.position.set(0.3, 0, 0.3);
	group.add(seat);
	const stool = shop.put(seat, chair(), 0, 0, 0.24, Math.PI, SIZE);
	const garma = person(kit, seat, { ...GARMA, headset: "#e0408a", pose: "sit", turn: Math.PI, size: SIZE });
	const { head } = garma;
	garma.root.position.z = 0.12;
	const poses = garma.arms.map(() => [0.9, 0.6, 0]);
	const hit = new Mesh(new SphereGeometry(1.15, 10, 8), new MeshBasicMaterial({ visible: false }));
	hit.position.y = 1.7;
	seat.add(hit);

	// They talk next to their head, so the logo on the wall stays in sight.
	const speaker = { body: head, height: 0.62, aside: kit.phone ? -0.95 : -1.75 };

	let angry = 0;
	let hello = 0;
	let greeted = false;
	let absent = 9;
	let turn = 0;
	let answered = false;

	return {
		targets: [hit],
		click: () => kit.tell("annoy"),
		act(action, { says }) {
			angry = 4.2;
			hello = 0;
			kit.say(says, speaker, 4.2);
		},
		update(dt, ease, clock) {
			const near = kit.near();
			if (near && !answered) {
				answered = true;
				answer.texture.redraw(reply("200 OK", "request handled"));
			}
			// Everybody who arrives gets a proper welcome.
			absent = near ? 0 : absent + dt;
			if (absent > 6) greeted = false;
			if (near && !greeted) {
				greeted = true;
				hello = 8;
				kit.say("You made it! Hi, I'm Garma.", speaker, 4.6);
			}
			hello = Math.max(0, hello - dt);
			angry = Math.max(0, angry - dt);
			const facing = angry > 0.5 || hello > 0.6;
			turn += ((facing ? Math.PI + 0.2 : 0) - turn) * ease(facing ? 6 : 3.5);
			seat.rotation.y = turn;
			// Nobody can turn around with their knees under the desk.
			const out = Math.sin(Math.min(1, Math.abs(turn) / 1.2) * 1.57);
			seat.position.z = 0.3 + out * 0.95;
			const cross = angry > 0.5;
			const waving = hello > 4.4 && hello < 7.5;
			const pushing = hello > 2.6 && hello < 4;
			garma.breathe(clock);
			garma.arms.forEach((one, i) => {
				const tap = Math.sin(clock * 19 + i * 2.4) * Math.sin(clock * 5.3 + i);
				// How far up, how much the elbow bends, and how far to the side.
				let wanted = [1.08, 0.58 + tap * 0.07, -0.1];
				if (facing) wanted = [0.42, 1.0, 0.06];
				// One arm waves, then the other one pushes the glasses up.
				if (waving && i) wanted = [2.75, 0.45 + Math.sin(clock * 9) * 0.32, 0.42];
				if (pushing && !i) wanted = [1.12, 2.02 + Math.sin(clock * 6) * 0.04, -0.34];
				if (cross) wanted = [2.3 + Math.sin(clock * 15 + i * 3) * 0.25, 0.7, 0.35];
				wanted.forEach((value, k) => (poses[i][k] += (value - poses[i][k]) * ease(facing ? 9 : 14)));
				one.shoulder.rotation.set(-poses[i][0], 0, one.side * poses[i][2]);
				one.elbow.rotation.x = -poses[i][1];
			});
			garma.palms(facing ? 0 : 1.1);
			garma.cross += ((cross ? 1 : 0) - garma.cross) * ease(10);
			garma.stares = facing;
			garma.body.rotation.x = facing ? 0 : 0.06;
			head.rotation.x = facing ? -0.06 : 0.02 + Math.sin(clock * 3.1) * 0.03;
			head.rotation.y = facing ? (cross ? Math.sin(clock * 17) * 0.08 : Math.sin(clock * 1.4) * 0.1) : Math.sin(clock * 0.7) * 0.3;
			head.rotation.z = facing && !cross ? Math.sin(clock * 2.2) * 0.06 : 0;
			stool.rotation.z = Math.sin(clock * 1.1) * 0.006;
			// Old neon: it stutters now and then.
			sign.material.opacity = Math.sin(clock * 0.9) > 0.97 && Math.sin(clock * 47) > 0 ? 0.35 : 0.96 + Math.sin(clock * 31) * 0.04;
			code.face.material.color.setScalar(0.95 + Math.sin(clock * 9) * 0.04);
		},
	};
}

desk.view = { width: 3.5, height: 2.3, middle: 2.45, eye: 2.2, dock: 2.5, power: 70 };

/** Small things from the other desks, larger and somewhere else. */
const larger = (parts, [x, y, z], size) => parts.map(([shape, ink, [px, py, pz], turn, scale = 1, ...rest]) => [shape, ink, [x + px * size, y + py * size, z + pz * size], turn, scale * size, ...rest]);

const king = (x, color) => [
	[
		lathe([[0.001, 0], [0.13, 0], [0.13, 0.05], [0.11, 0.07], [0.1, 0.1], [0.06, 0.2], [0.05, 0.31], [0.092, 0.33], [0.092, 0.345], [0.055, 0.36], [0.085, 0.46], [0.06, 0.485], [0.001, 0.495]], 22),
		color,
		[x, 3.485, -2],
		[0, 0, 0],
		1,
		0,
		"wood",
	],
	[brick(0.026, 0.1, 0.026, 0.004), color, [x, 4.01, -2], [0, 0, 0], 1, 0, "wood"],
	[brick(0.076, 0.026, 0.026, 0.004), color, [x, 4.022, -2], [0, 0, 0], 1, 0, "wood"],
];

/** Ribs with small spines, one arm, and one flower that came as a surprise. */
const cactus = (x, y, z) => [
	...around(9, (i, a) => [pill(0.034, 0.27, 10), i % 2 ? "#4f9468" : "#478a5f", [x + Math.sin(a) * 0.062, y + 0.17, z + Math.cos(a) * 0.062], [0, 0, 0], 1, 0, "leaf"]),
	...around(6, (i, a) => [pill(0.019, 0.1, 8), "#4f9468", [x + 0.17 + Math.sin(a) * 0.026, y + 0.24, z + Math.cos(a) * 0.026], [0, 0, 0], 1, 0, "leaf"]),
	[pill(0.036, 0.09, 10), "#478a5f", [x + 0.115, y + 0.165, z], [0, 0, 1.1], 1, 0, "leaf"],
	...around(27, (i) => { const a = (i % 9) * 0.698; return [brick(0.004, 0.004, 0.03, 0), "#efe6c8", [x + Math.sin(a) * 0.106, y + 0.08 + Math.floor(i / 9) * 0.09, z + Math.cos(a) * 0.106], [0, a, 0], 1, 0, "paper"]; }),
	...around(6, (i, a) => [ball(0.022, 8, 6), "#e87a9c", [x + Math.sin(a) * 0.026, y + 0.36, z + Math.cos(a) * 0.026], [0, 0, 0], [1, 0.6, 1], 0, "leaf"]),
	[ball(0.015, 8, 6), "#f2d06b", [x, y + 0.372, z], [0, 0, 0], 1, 0, "leaf"],
];

function neon(pen, done) {
	pen.clearRect(0, 0, 1024, 512);
	pen.translate(352, 88);
	pen.scale(2.9, 2.9);
	pen.lineCap = "square";
	const pink = pen.createLinearGradient(0, 0, 110, 100);
	pink.addColorStop(0, "#ff0055");
	pink.addColorStop(1, "#7000ff");
	const frame = new Path2D("M110 0H0V100H110V60");
	const prompt = new Path2D("M30 40 50 60 30 80");
	for (const [blur, alpha] of [[46, 0.8], [18, 1], [0, 1]]) {
		pen.globalAlpha = alpha;
		pen.shadowBlur = blur;
		pen.shadowColor = "#b400c8";
		pen.strokeStyle = pink;
		pen.lineWidth = 9;
		pen.stroke(frame);
		pen.shadowColor = "#ff5a8c";
		pen.strokeStyle = "#ffffff";
		pen.lineWidth = 6;
		pen.stroke(prompt);
		pen.fillStyle = "#ff0055";
		pen.fillRect(60, 72, 18, 7);
	}
	pen.setTransform(1, 0, 0, 1, 0, 0);
	pen.globalAlpha = 1;
	pen.shadowBlur = 0;
	done();
}
