import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { herd } from "../worlds/animals.js";
import { ball, brick, cone, cut, lathe, mold, pill, plateShape, post, ring } from "../worlds/mold.js";

const SKIN = "#e8ae8e";
const HAIR = ["#2b1440", "#3b1d58", "#4d2772"];
const HOODIE = "#9a5cff";
const JEANS = "#33206a";

/** Contact: the request reaches the engineer, who turns around to say hello. Disturb them again and they complain. */
export function desk(kit, group) {
	const { shop, seeded } = kit;

	/* ── The room ── */
	const paint = new MeshStandardMaterial({ color: "#7a3fb8", roughness: 0.85, metalness: 0.05, emissive: "#3a1262", emissiveIntensity: 0.5 });
	const wall = new Mesh(cut(plateShape(7.9, 4.75, 0.4), 0.14, 0.03), paint);
	wall.position.set(0.25, 2.5, -2.4);
	group.add(wall);
	// The light of the screens on the wall behind them.
	const halo = new Mesh(
		new PlaneGeometry(7.4, 4.4),
		new MeshBasicMaterial({
			map: kit.sheet(128, 128, (pen, done) => {
				const light = pen.createRadialGradient(64, 74, 4, 64, 70, 62);
				light.addColorStop(0, "#b45cff");
				light.addColorStop(0.45, "#4a1a99");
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
			/* The desk. */
			[brick(5.5, 0.13, 1.75, 0.05), "#d3b6ff", [0.3, 1.33, -1.1]],
			...[-2.25, 2.85].map((x) => [brick(0.14, 1.28, 1.4, 0.04), "#6a43c0", [x, 0.64, -1.1]]),
			[brick(0.8, 1.05, 1.2, 0.06), "#6a43c0", [2.3, 0.74, -1.1]],
			...[0.45, 0.78, 1.08].map((y) => [brick(0.7, 0.26, 0.04, 0.02), "#8a63dd", [2.3, y, -0.49]]),
			...[0.45, 0.78, 1.08].map((y) => [brick(0.24, 0.03, 0.03, 0), "#ff7fd0", [2.3, y, -0.45], [0, 0, 0], 1, 1.8]),
			[brick(5.3, 0.03, 0.03, 0), "#a24bff", [0.3, 1.25, -0.24], [0, 0, 0], 1, 2.6],
			/* The keyboard, one light per key, and the mouse. */
			[brick(1.5, 0.05, 0.46, 0.02), "#2b1858", [0.2, 1.42, -0.62]],
			...Array.from({ length: 44 }, (_, i) => [
				brick(0.085, 0.03, 0.075, 0),
				["#c98bff", "#ff6fc0", "#8f5fff", "#f1e4ff"][Math.floor(seeded(i * 3.7) * 4)],
				[-0.45 + (i % 11) * 0.13, 1.455, -0.78 + Math.floor(i / 11) * 0.107],
				[0, 0, 0],
				1,
				0.95,
			]),
			[ball(0.1, 14, 8), "#f1e6ff", [1.22, 1.42, -0.6], [0, 0, 0], [0.75, 0.55, 1.15]],
			/* Coffee, of course. */
			[post(0.13, 0.11, 0.27, 20), "#ffffff", [-1.35, 1.53, -0.62]],
			[ring(0.08, 0.022, Math.PI * 2, 18), "#ffffff", [-1.5, 1.53, -0.62]],
			[post(0.11, 0.11, 0.01, 18), "#4a2314", [-1.35, 1.665, -0.62]],
			/* The feet of the screens. */
			...[-1.2, 1.8].flatMap((x) => [
				[brick(0.8, 0.05, 0.42, 0.02), "#8a63dd", [x, 1.42, -1.55]],
				[brick(0.12, 0.7, 0.08, 0.02), "#8a63dd", [x, 1.75, -1.66]],
			]),
			/* Two shelves: chess, a dumbbell, a rubber duck that helps with debugging, and a cactus. */
			...[-2.55, 3.05].flatMap((x) => [
				[brick(1.75, 0.09, 0.5, 0.03), "#d3b6ff", [x, 3.45, -2.05]],
				[brick(1.6, 0.025, 0.025, 0), "#ff4fb4", [x, 3.39, -1.82], [0, 0, 0], 1, 1.9],
			]),
			...king(-3.15, "#f4eaff"),
			...king(-2.86, "#6a35c8"),
			[pill(0.05, 0.42), "#cdb6ff", [-2.2, 3.68, -2], [0, 0, Math.PI / 2]],
			...[-1, 1].flatMap((s) => [
				[post(0.17, 0.17, 0.1, 18), "#ff5fb8", [-2.2 + s * 0.27, 3.68, -2], [0, 0, Math.PI / 2]],
				[post(0.12, 0.12, 0.08, 18), "#c0479a", [-2.2 + s * 0.36, 3.68, -2], [0, 0, Math.PI / 2]],
			]),
			[ball(0.17), "#ffd34d", [2.62, 3.65, -2], [0, 0, 0], [1.15, 0.9, 0.95]],
			[ball(0.115), "#ffd34d", [2.52, 3.86, -1.96]],
			[cone(0.05, 0.1, 10), "#ff8a3d", [2.42, 3.85, -1.89], [Math.PI / 2, 0, -0.9], [1, 1, 0.6]],
			[ball(0.018, 8, 6), "#1a1026", [2.47, 3.9, -1.86]],
			[ball(0.018, 8, 6), "#1a1026", [2.56, 3.9, -1.85]],
			[post(0.15, 0.11, 0.22, 16), "#ff8fd0", [3.45, 3.61, -2]],
			[pill(0.1, 0.3, 12), "#5fd3a0", [3.45, 3.95, -2]],
			[pill(0.05, 0.12, 10), "#5fd3a0", [3.6, 3.98, -2], [0, 0, -0.5]],
			[ball(0.05, 8, 6), "#ff6fc0", [3.45, 4.22, -2], [0, 0, 0], 1, 1.3],
			...[0, 1, 2].map((i) => [brick(0.1, 0.42 - i * 0.04, 0.32, 0.015), ["#a878ff", "#ff7fc6", "#7a4be0"][i], [2.98 + i * 0.115, 3.7 - i * 0.02, -2.02], [0, 0, i === 2 ? 0.12 : 0]]),
		])
	);

	// The finish line, painted across the road.
	shop.put(
		group,
		mold(
			Array.from({ length: 27 }, (_, i) => {
				const [column, row] = [i % 9, Math.floor(i / 9)];
				return [brick(0.26, 0.012, 0.26, 0), (column + row) % 2 ? "#f3e9ff" : "#2a1250", [(column - 4) * 0.26, 0.008, 4 + row * 0.26], [0, 0, 0], 1, (column + row) % 2 ? 0.9 : 0];
			})
		)
	);

	const screen = (x, turn, draw) => {
		const holder = new Group();
		holder.position.set(x, 2.55, -1.55);
		holder.rotation.y = turn;
		shop.put(holder, mold([[brick(2.2, 1.4, 0.09, 0.04), "#7d56cf", [0, 0, -0.06]]]));
		const texture = kit.sheet(768, 468, draw);
		const face = new Mesh(new PlaneGeometry(2.05, 1.25), new MeshBasicMaterial({ map: texture }));
		holder.add(face);
		group.add(holder);
		return { face, texture };
	};
	const code = screen(-1.2, 0.2, (pen, done) => {
		pen.fillStyle = "#150b2a";
		pen.fillRect(0, 0, 768, 468);
		for (let row = 0; row < 15; row++) {
			let x = 34 + [0, 1, 2, 2, 1, 1, 2, 3, 2, 1, 0, 0, 1, 1, 0][row] * 38;
			for (let word = 0; word < 2 + seeded(row * 3) * 4; word++) {
				const w = 34 + seeded(row * 7 + word) * 120;
				if (x + w > 730) break;
				pen.fillStyle = ["#d3b8ff", "#8a6bc8", "#ff8fd0", "#a24bff"][Math.floor(seeded(row + word * 5) * 3.3)];
				pen.fillRect(x, 24 + row * 29, w, 12);
				x += w + 14;
			}
		}
		done();
	});
	const reply = (text, small) => (pen, done) => {
		pen.fillStyle = "#150b2a";
		pen.fillRect(0, 0, 768, 468);
		pen.textAlign = "center";
		pen.fillStyle = "#b768ff";
		pen.font = '600 150px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(text, 384, 255);
		pen.fillStyle = "#e0d0f8";
		pen.font = '500 40px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(small, 384, 340);
		done();
	};
	const answer = screen(1.8, -0.2, reply("...", "waiting for a request"));

	/* ── The cat runs the place ── */
	const cat = { x: -2.35, z: 1.35, yaw: -1.15, s: 1.5, sit: 1, look: 0.1, happy: 0, color: "#f1e6ff" };
	const pets = herd(group, shop, "cat", [cat]);

	/* ── The engineer, on a chair that spins. They look toward -z. ── */
	const seat = new Group();
	seat.position.set(0.3, 0, 0.62);
	group.add(seat);
	shop.put(
		seat,
		mold([
			[brick(0.98, 0.16, 0.92, 0.07), "#ff6fc0", [0, 0.92, 0]],
			[brick(0.86, 0.86, 0.14, 0.06), "#ff6fc0", [0, 1.5, 0.52], [0.08, 0, 0]],
			[brick(0.12, 0.5, 0.07, 0.03), "#b69aef", [0, 1.12, 0.6]],
			[post(0.05, 0.05, 0.62, 10), "#b69aef", [0, 0.58, 0]],
			...Array.from({ length: 5 }, (_, i) => [brick(0.08, 0.07, 0.56, 0.03), "#b69aef", [Math.sin(i * 1.257) * 0.27, 0.2, Math.cos(i * 1.257) * 0.27], [0, i * 1.257, 0]]),
			...Array.from({ length: 5 }, (_, i) => [ball(0.08, 10, 8), "#3b2470", [Math.sin(i * 1.257) * 0.52, 0.08, Math.cos(i * 1.257) * 0.52]]),
		])
	);
	const body = new Group();
	seat.add(body);
	shop.put(
		body,
		mold([
			[pill(0.34, 0.42, 20), HOODIE, [0, 0.42, 0], [0, 0, 0], [1, 1, 0.8]],
			[ring(0.2, 0.085, Math.PI * 2, 24), "#7a3ff0", [0, 0.86, 0.02], [Math.PI / 2, 0, 0], [1.1, 1, 1]],
			[pill(0.13, 0.14), "#7a3ff0", [0, 0.72, 0.24], [0.5, 0, 0], [1.4, 1, 0.7]],
			[brick(0.34, 0.17, 0.06, 0.05), "#8447f5", [0, 0.24, -0.27]],
			...[-1, 1].flatMap((s) => [
				[pill(0.014, 0.12, 6), "#ffffff", [s * 0.07, 0.68, -0.275]],
				[pill(0.145, 0.42), JEANS, [s * 0.19, 0.06, -0.32], [Math.PI / 2, 0, s * 0.06]],
				[pill(0.12, 0.42), JEANS, [s * 0.22, -0.28, -0.6]],
				[pill(0.105, 0.16), "#fff4fb", [s * 0.22, -0.62, -0.68], [Math.PI / 2, 0, 0], [1, 1, 0.8]],
			]),
		])
	);

	const head = new Group();
	head.position.set(0, 0.94, 0);
	body.add(head);
	const curls = [];
	for (let i = 0; i < 74; i++) {
		// Evenly around the top and the back of the head, and nothing in the face.
		const up = 1 - (i / 73) * 1.3;
		const around = i * 2.4;
		const out = Math.sqrt(1 - up * up);
		const [x, z] = [Math.cos(around) * out, Math.sin(around) * out];
		if (z < -0.25 && up < 0.52) continue;
		if (Math.abs(x) > 0.75 && up < 0.05) continue;
		curls.push([ball(0.085 + seeded(i * 1.9) * 0.045, 8, 6), HAIR[i % 3], [x * 0.335, 0.4 + up * 0.36, z * 0.33]]);
	}
	shop.put(
		head,
		mold([
			[post(0.13, 0.14, 0.2, 14), SKIN, [0, 0.02, 0]],
			[ball(0.35, 24, 18), SKIN, [0, 0.36, 0], [0, 0, 0], [0.98, 1.03, 0.95]],
			[ball(0.045, 10, 8), "#dd9c7c", [0, 0.29, -0.345], [0, 0, 0], [0.9, 0.8, 1]],
			...[-1, 1].flatMap((s) => [
				[ball(0.055, 10, 8), "#ff9d9d", [s * 0.2, 0.235, -0.275], [0, 0, 0], [1.2, 0.7, 0.5]],
				/* Glasses, like in the picture on the badge. */
				[ring(0.108, 0.014, Math.PI * 2, 26, 6), "#ffe9c4", [s * 0.135, 0.365, -0.35], [0, s * 0.22, 0]],
				[brick(0.012, 0.012, 0.32, 0), "#ffe9c4", [s * 0.285, 0.38, -0.2], [0, s * 0.12, 0]],
				/* Headphones. */
				[post(0.13, 0.13, 0.11, 20), "#5a33b0", [s * 0.375, 0.34, 0.02], [0, 0, Math.PI / 2]],
				[ring(0.085, 0.022, Math.PI * 2, 20, 6), "#ff4fb4", [s * 0.432, 0.34, 0.02], [0, Math.PI / 2, 0], 1, 2.4],
			]),
			[brick(0.06, 0.014, 0.012, 0), "#ffe9c4", [0, 0.375, -0.362]],
			[ring(0.445, 0.04, Math.PI, 30), "#7a4bd6", [0, 0.4, 0.02]],
			...curls,
		])
	);
	const eyes = shop.put(
		head,
		mold(
			[-1, 1].flatMap((s) => [
				[ball(0.036, 10, 8), "#1a0f26", [s * 0.13, 0, 0], [0, 0, 0], [0.85, 1.25, 0.6]],
				[ball(0.011, 6, 5), "#ffffff", [s * 0.13 + 0.012, 0.016, -0.02], [0, 0, 0], 1, 1.3],
			])
		),
		0,
		0.36,
		-0.325
	);
	const brows = [-1, 1].map((s) => shop.put(head, mold([[pill(0.016, 0.1, 6), HAIR[0], [0, 0, 0], [0, 0, Math.PI / 2]]]), s * 0.135, 0.515, -0.325));
	const smile = shop.put(head, mold([[ring(0.07, 0.013, Math.PI, 16, 6), "#8a2f3f", [0, 0, 0], [0, 0, Math.PI]]]), 0, 0.2, -0.325);
	const shout = shop.put(head, mold([[ball(0.06, 14, 10), "#5a1430", [0, 0, 0], [0, 0, 0], [1, 0.8, 0.4]]]), 0, 0.17, -0.31);

	/* An arm bends at the shoulder and at the elbow, and hangs down when both are 0. */
	const arms = [-1, 1].map((s) => {
		const shoulder = new Group();
		shoulder.position.set(s * 0.36, 0.72, 0);
		shoulder.rotation.order = "ZXY";
		shop.put(shoulder, mold([[pill(0.115, 0.27), HOODIE, [s * 0.02, -0.17, 0]]]));
		const elbow = new Group();
		elbow.position.set(s * 0.02, -0.38, 0);
		shop.put(
			elbow,
			mold([
				[pill(0.1, 0.24), HOODIE, [0, -0.14, 0]],
				[ring(0.085, 0.03, Math.PI * 2, 18), "#7a3ff0", [0, -0.29, 0], [Math.PI / 2, 0, 0]],
				[ball(0.095, 14, 10), SKIN, [0, -0.38, 0], [0, 0, 0], [1, 1.1, 0.75]],
				[pill(0.027, 0.07, 6), SKIN, [-s * 0.08, -0.4, -0.02], [0, 0, -s * 0.7]],
				...[-1, 0, 1].map((f) => [pill(0.026, 0.07, 6), SKIN, [f * 0.047, -0.5, 0], [0, 0, f * 0.16]]),
				...(s < 0 ? [[ring(0.095, 0.022, Math.PI * 2, 18), "#1d1035", [0, -0.31, 0], [Math.PI / 2, 0, 0]], [brick(0.09, 0.09, 0.04, 0.015), "#6dffd0", [0, -0.31, -0.1], [0, 0, 0], 1, 1.1]] : []),
			])
		);
		shoulder.add(elbow);
		body.add(shoulder);
		return { s, shoulder, elbow, pose: [0, 0, 0, 0] };
	});
	const hit = new Mesh(new SphereGeometry(1.15, 10, 8), new MeshBasicMaterial({ visible: false }));
	hit.position.y = 1.7;
	seat.add(hit);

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
			kit.say(says, { body: head, height: 0.85 }, 4.2);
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
				cat.happy = 1;
				kit.say("You made it! Hi, I'm Garma.", { body: head, height: 0.85 }, 4.6);
			}
			hello = Math.max(0, hello - dt);
			angry = Math.max(0, angry - dt);
			const facing = angry > 0.5 || hello > 0.6;
			turn += ((facing ? Math.PI + 0.2 : 0) - turn) * ease(facing ? 6 : 3.5);
			seat.rotation.y = turn;
			const cross = angry > 0.5;
			const waving = hello > 4.4 && hello < 7.5;
			const pushing = hello > 2.6 && hello < 4;
			arms.forEach(({ s, shoulder, elbow, pose }, i) => {
				const tap = Math.sin(clock * 19 + i * 2.4) * Math.sin(clock * 5.3 + i);
				let wanted = [0.62, 0, 1.02 + tap * 0.12, 0];
				if (facing) wanted = [0.35, s * 0.18, 0.75, -s * 0.5];
				// The arm on the free side waves, the other one pushes the glasses up.
				if (waving && s < 0) wanted = [0.2, s * 2.35, 0.25, Math.sin(clock * 9) * 0.45];
				if (pushing && s > 0) wanted = [1.83, 0.5, 1.04 + Math.sin(clock * 6) * 0.05, 0];
				if (cross) wanted = [0.3, s * (2.1 + Math.sin(clock * 15 + i * 3) * 0.3), 0.6, s * 0.5];
				wanted.forEach((value, k) => (pose[k] += (value - pose[k]) * ease(facing ? 9 : 14)));
				shoulder.rotation.set(pose[0], 0, pose[1]);
				elbow.rotation.set(pose[2], 0, pose[3]);
			});
			head.rotation.x = facing ? -0.1 : 0.1 + Math.sin(clock * 3.1) * 0.05;
			head.rotation.y = facing ? (cross ? Math.sin(clock * 17) * 0.08 : Math.sin(clock * 1.4) * 0.1) : Math.sin(clock * 0.7) * 0.16;
			head.rotation.z = facing && !cross ? Math.sin(clock * 2.2) * 0.06 : 0;
			body.position.y = 1.04 + Math.sin(clock * 1.7) * 0.012;
			eyes.scale.y = (clock + 2) % 3.6 < 0.11 ? 0.1 : cross ? 0.8 : 1;
			brows.forEach((brow, i) => {
				brow.rotation.z += ((cross ? (i ? -0.5 : 0.5) : 0) - brow.rotation.z) * ease(10);
				brow.position.y = 0.515 - (cross ? 0.03 : 0) + (waving ? 0.02 : 0);
			});
			smile.visible = !cross;
			shout.visible = cross;
			shout.scale.y = 0.7 + Math.abs(Math.sin(clock * 11)) * 0.6;
			cat.happy = Math.max(0, cat.happy - dt * 0.12);
			pets.update(clock);
			// Old neon: it stutters now and then.
			sign.material.opacity = Math.sin(clock * 0.9) > 0.97 && Math.sin(clock * 47) > 0 ? 0.35 : 0.96 + Math.sin(clock * 31) * 0.04;
			code.face.material.color.setScalar(0.95 + Math.sin(clock * 9) * 0.04);
		},
	};
}

desk.view = { width: 3.5, height: 2.3, middle: 2.45, eye: 2.2, dock: 2.5, power: 70 };

const king = (x, color) => [
	[
		lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.09, 0.08], [0.055, 0.2], [0.05, 0.32], [0.09, 0.35], [0.06, 0.37], [0.085, 0.47], [0, 0.49]], 18),
		color,
		[x, 3.5, -2],
	],
	[brick(0.03, 0.1, 0.03, 0), color, [x, 4.03, -2]],
	[brick(0.08, 0.03, 0.03, 0), color, [x, 4.04, -2]],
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
