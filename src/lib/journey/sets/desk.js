import { AdditiveBlending, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry } from "three";

/** Contact: the request reaches the engineer. Disturb them and they turn around to complain. */
export function desk(kit, group) {
	const { box, metal, darkMetal, glass, seeded } = kit;

	box(group, metal, 5.4, 0.12, 1.7, 0.4, 1.35, -1.1);
	box(group, glass, 5.6, 0.2, 1.85, 0.4, 1.35, -1.1);
	for (const x of [-2.1, 2.9]) box(group, darkMetal, 0.14, 1.3, 1.4, x, 0.66, -1.1);
	box(group, darkMetal, 0.75, 1.15, 1.2, 2.35, 0.62, -1.1);
	for (let i = 0; i < 3; i++) box(group, kit.glow, 0.02, 0.02, 0.7, 1.96, 0.35 + i * 0.28, -1.1);

	const screen = (w, h, x, y, z, turn, draw) => {
		const holder = new Group();
		holder.position.set(x, y, z);
		holder.rotation.y = turn;
		box(holder, darkMetal, w + 0.14, h + 0.14, 0.09, 0, 0, -0.06);
		box(holder, metal, 0.12, 0.5, 0.1, 0, -h / 2 - 0.28, -0.06);
		box(holder, metal, 0.8, 0.05, 0.4, 0, -h / 2 - 0.5, -0.02);
		const texture = kit.sheet(768, Math.round((768 * h) / w), draw);
		const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: texture }));
		holder.add(face);
		group.add(holder);
		return { face, texture };
	};
	const code = screen(2.05, 1.25, -0.85, 2.6, -1.5, 0.22, (pen, done) => {
		pen.fillStyle = "#0b0e12";
		pen.fillRect(0, 0, 768, 480);
		for (let row = 0; row < 15; row++) {
			let x = 34 + [0, 1, 2, 2, 1, 1, 2, 3, 2, 1, 0, 0, 1, 1, 0][row] * 38;
			for (let word = 0; word < 2 + seeded(row * 3) * 4; word++) {
				const w = 34 + seeded(row * 7 + word) * 120;
				if (x + w > 730) break;
				pen.fillStyle = ["#96a4b4", "#5b6672", "#dfe6ec", "#ff5a1f"][Math.floor(seeded(row + word * 5) * 3.3)];
				pen.fillRect(x, 28 + row * 30, w, 12);
				x += w + 14;
			}
		}
		done();
	});
	const reply = (text, small) => (pen, done) => {
		pen.fillStyle = "#0b0e12";
		pen.fillRect(0, 0, 768, 470);
		pen.textAlign = "center";
		pen.fillStyle = "#ff5a1f";
		pen.font = '600 150px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(text, 384, 255);
		pen.fillStyle = "#a9b1bb";
		pen.font = '500 40px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(small, 384, 340);
		done();
	};
	const answer = screen(2.05, 1.25, 1.45, 2.6, -1.5, -0.22, reply("...", "waiting for a request"));

	// The logo as a neon sign on the wall: the end of the trip is the only purple thing in the machine.
	const sign = new Mesh(
		new PlaneGeometry(3.4, 1.7),
		new MeshBasicMaterial({ map: kit.sheet(1024, 512, neon), transparent: true, depthWrite: false, blending: AdditiveBlending })
	);
	sign.position.set(0.3, 4.05, -2.1);
	group.add(sign);

	box(group, darkMetal, 1.25, 0.06, 0.42, 0.25, 1.45, -0.62);
	box(group, kit.glow, 1.25, 0.012, 0.02, 0.25, 1.43, -0.4);
	const mug = new Mesh(new CylinderGeometry(0.13, 0.11, 0.26, 20), new MeshStandardMaterial({ color: "#dfe6ec", roughness: 0.4 }));
	mug.position.set(1.35, 1.56, -0.6);
	const ear = new Mesh(new TorusGeometry(0.075, 0.022, 8, 20), mug.material);
	ear.position.set(1.5, 1.56, -0.6);
	group.add(mug, ear);

	// The engineer, on a chair that spins.
	const seat = new Group();
	seat.position.set(0.25, 0, 0.75);
	group.add(seat);
	const cloth = new MeshStandardMaterial({ color: "#39434e", metalness: 0.3, roughness: 0.6 });
	const skin = new MeshStandardMaterial({ color: "#c9d3dc", metalness: 0.35, roughness: 0.42 });
	box(seat, darkMetal, 0.95, 0.14, 0.9, 0, 0.92, 0);
	box(seat, darkMetal, 0.9, 1.15, 0.12, 0, 1.6, 0.5);
	box(seat, metal, 0.12, 0.75, 0.12, 0, 0.5, 0);
	for (let i = 0; i < 5; i++) {
		const foot = box(seat, metal, 0.08, 0.07, 0.6, Math.sin(i * 1.257) * 0.28, 0.08, Math.cos(i * 1.257) * 0.28);
		foot.rotation.y = i * 1.257;
	}
	const body = new Group();
	body.position.y = 1;
	seat.add(body);
	box(body, cloth, 0.86, 0.98, 0.5, 0, 0.5, 0.05);
	box(body, glass, 1, 1.12, 0.64, 0, 0.5, 0.05);
	for (const side of [-1, 1]) {
		box(body, cloth, 0.28, 0.26, 0.85, side * 0.24, 0.05, -0.35);
		box(body, cloth, 0.24, 0.8, 0.24, side * 0.24, -0.4, -0.72);
	}
	const arms = [-1, 1].map((side) => {
		const arm = new Group();
		arm.position.set(side * 0.54, 0.82, 0);
		box(arm, cloth, 0.22, 0.24, 0.62, 0, -0.14, -0.26);
		box(arm, skin, 0.17, 0.17, 0.4, -side * 0.08, -0.2, -0.72);
		body.add(arm);
		return arm;
	});
	const head = new Group();
	head.position.set(0, 1.14, 0);
	body.add(head);
	box(head, skin, 0.62, 0.62, 0.6, 0, 0.3, 0);
	box(head, darkMetal, 0.68, 0.2, 0.68, 0, 0.62, 0.02);
	box(head, darkMetal, 0.68, 0.62, 0.16, 0, 0.36, 0.28);
	const band = new Mesh(new TorusGeometry(0.4, 0.045, 10, 32, Math.PI), metal);
	band.position.y = 0.36;
	head.add(band);
	const cups = [-1, 1].map((side) => {
		const cup = new Mesh(new CylinderGeometry(0.17, 0.17, 0.12, 24), kit.glow);
		cup.rotation.z = Math.PI / 2;
		cup.position.set(side * 0.38, 0.3, 0);
		head.add(cup);
		return cup;
	});
	const eyes = [-1, 1].map((side) => {
		const eye = new Mesh(kit.eyeShape, kit.black);
		eye.position.set(side * 0.15, 0.32, -0.31);
		eye.rotation.y = Math.PI;
		eye.scale.set(0.5, 0.62, 1);
		head.add(eye);
		const brow = box(head, darkMetal, 0.2, 0.05, 0.05, side * 0.15, 0.48, -0.31);
		brow.rotation.z = side * 0.35;
		return eye;
	});
	const hit = new Mesh(new SphereGeometry(1.15, 10, 8), new MeshBasicMaterial({ visible: false }));
	hit.position.y = 1.7;
	seat.add(hit);

	let angry = 0;
	let turn = 0;
	let answered = false;

	return {
		width: 3.5,
		height: 2.6,
		middle: 2.25,
		power: 110,
		targets: [hit],
		click: () => kit.tell("annoy"),
		act(action, { says }) {
			angry = 4.2;
			kit.say(says, { body: head, height: 1 }, 4.2);
		},
		update(dt, ease, clock) {
			if (kit.near() && !answered) {
				answered = true;
				answer.texture.redraw(reply("200 OK", "request handled"));
			}
			angry = Math.max(0, angry - dt);
			turn += ((angry > 0.5 ? Math.PI + 0.35 : 0) - turn) * ease(angry > 0.5 ? 7 : 3.5);
			seat.rotation.y = turn;
			const typing = angry > 0.5 ? 0 : 1;
			arms.forEach((arm, i) => {
				const tap = Math.sin(clock * 19 + i * 2.4) * Math.sin(clock * 5.3 + i) * 0.09;
				arm.rotation.x += ((typing ? tap - 0.05 : 0.95 + Math.sin(clock * 14 + i * 3) * 0.3) - arm.rotation.x) * ease(typing ? 14 : 9);
			});
			head.rotation.x = typing ? 0.08 + Math.sin(clock * 3.1) * 0.05 : 0;
			head.rotation.y = typing ? Math.sin(clock * 0.7) * 0.16 : Math.sin(clock * 17) * 0.08;
			body.position.y = 1 + Math.sin(clock * 1.7) * 0.012;
			cups.forEach((cup) => cup.scale.setScalar(1 + Math.max(0, Math.sin(clock * 6.2)) * 0.1));
			const blink = (clock + 2) % 3.6 < 0.11 ? 0.08 : 0.62;
			eyes.forEach((eye) => (eye.scale.y = blink));
			// Old neon: it stutters now and then.
			sign.material.opacity = Math.sin(clock * 0.9) > 0.97 && Math.sin(clock * 47) > 0 ? 0.35 : 0.96 + Math.sin(clock * 31) * 0.04;
			code.face.material.color.setScalar(0.92 + Math.sin(clock * 9) * 0.04);
		},
	};
}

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
