import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";

const TURN = 0.92;
const RADIUS = 2.5;

/** Certificates: a spiral of foil cards, and a stamp that takes its job far too seriously. */
export function vault(kit, group) {
	const { box, metal, darkMetal, glass } = kit;
	const middle = 2.35;

	const column = new Mesh(new CylinderGeometry(0.32, 0.32, 9, 24), metal);
	column.position.set(0.3, 4, -RADIUS);
	const halo = new Mesh(new CylinderGeometry(0.5, 0.5, 9, 24, 1, true), glass);
	halo.position.copy(column.position);
	group.add(column, halo);

	const mark = kit.sheet(512, 176, (pen, done) => {
		pen.strokeStyle = pen.fillStyle = "#a24bff";
		pen.lineWidth = 12;
		pen.beginPath();
		pen.roundRect(12, 12, 488, 152, 22);
		pen.stroke();
		pen.font = '600 88px "Space Grotesk", system-ui, sans-serif';
		pen.textAlign = "center";
		pen.fillText("APPROVED", 256, 120);
		done();
	});
	const ink = new MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false });
	ink.color.multiplyScalar(1.25);

	let index = 0;
	const cards = kit.data.certificates.map((entry, i) => {
		const card = new Group();
		const slab = box(card, darkMetal, 1, 1, 0.06, 0, 0, -0.05);
		const edge = box(card, glass, 1, 1, 0.14, 0, 0, -0.03);
		// In front of the glass. Behind it, white paper turns purple.
		const paper = new Mesh(new PlaneGeometry(1, 1), null);
		paper.position.z = 0.045;
		const material = kit.foil(null);
		paper.material = material;
		paper.visible = false;
		card.add(paper);
		const stamp = new Mesh(new PlaneGeometry(1.02, 0.35), ink);
		stamp.rotation.z = -0.24;
		stamp.visible = false;
		stamp.renderOrder = 4;
		card.add(stamp);
		const size = (w, h) => {
			slab.scale.set(w + 0.1, h + 0.1, 1);
			edge.scale.set(w + 0.2, h + 0.2, 1);
			paper.scale.set(w, h, 1);
			stamp.position.set(w / 2 - 0.55, -h / 2 + 0.3, 0.06);
		};
		size(2.2, 1.6);
		kit.lazy(() =>
			kit.texture(
				entry.image,
				kit.phone ? 512 : 1024,
				(texture) => {
					const { width, height } = texture.image;
					const fit = Math.min(2.5 / width, 1.95 / height);
					size(width * fit, height * fit);
					material.uniforms.map.value = texture;
					paper.visible = true;
				},
				() => Math.abs(i - index) * 0.1
			)
		);
		group.add(card);
		return { card, paper, material, stamp, squash: 0 };
	});

	// The stamp. Its foot points into the scene, so its face can look at the visitor.
	const stamper = new Group();
	const foot = box(stamper, darkMetal, 1.2, 0.5, 0.24, 0, 0, 0);
	box(stamper, new MeshBasicMaterial({ color: kit.accent }), 1.14, 0.44, 0.05, 0, 0, -0.13);
	const neck = new Mesh(new CylinderGeometry(0.13, 0.2, 0.7, 24), metal);
	neck.rotation.x = Math.PI / 2;
	neck.position.z = 0.42;
	const knob = new Mesh(new SphereGeometry(0.36, 28, 20), new MeshStandardMaterial({ color: "#9a7be0", metalness: 0.7, roughness: 0.35 }));
	knob.position.z = 0.88;
	stamper.add(neck, knob);
	const eyes = [-1, 1].map((side) => {
		const eye = new Mesh(kit.eyeShape, kit.eyeWhite);
		eye.position.set(side * 0.13, 0.04, 1.23);
		eye.scale.set(0.42, 0.6, 1);
		eye.rotation.z = side * 0.3;
		stamper.add(eye);
		return eye;
	});
	group.add(stamper);

	const lines = ["APPROVED. I didn't even read it.", "NEXT!", "APPROVED. My arm hurts.", "Very official. APPROVED.", "I love my job.", "APPROVED. Loudly."];
	let at = 0;
	let wait = 0.8;
	let slam = -1;
	let hits = 0;

	return {
		width: 3.1,
		height: 2.2,
		middle,
		targets: [foot, knob, ...cards.map((c) => c.card.children[1])],
		click(hit) {
			const n = cards.findIndex((c) => c.card.children[1] === hit.object);
			if (n < 0 || n === index) {
				if (slam < 0) slam = 0;
			} else kit.tell("pick", { index: n });
		},
		act(action, { index: next }) {
			if (next === index) return;
			index = next;
			wait = 0.55;
			slam = -1;
		},
		update(dt, ease, clock) {
			at += (index - at) * ease(5);
			cards.forEach((c, i) => {
				const away = i - at;
				const angle = away * TURN;
				const near = Math.max(0, 1 - Math.abs(away));
				const front = near * near * (3 - 2 * near);
				c.card.visible = Math.abs(away) < 4.2;
				c.card.position.set(0.3 + Math.sin(angle) * RADIUS * (1 - front * 0.2), middle - away * 0.52, -RADIUS + Math.cos(angle) * RADIUS + front * 0.7);
				c.card.rotation.set(front * -kit.pointer.y * 0.25, angle + front * (kit.pointer.x * 0.5 + Math.sin(clock * 0.7) * 0.07), 0);
				c.squash *= Math.exp(-dt * 8);
				c.card.scale.setScalar((0.72 + front * 0.62) * (1 - c.squash * 0.09));
				c.material.uniforms.tilt.value = angle * 0.8 + kit.pointer.x * 1.2 + kit.pointer.y * 0.6 + clock * 0.06;
				c.material.uniforms.light.value = 0.3 + front * 0.62;
			});

			// Wait for the card, wind up, slam, and go back to hovering.
			const current = cards[index];
			if (kit.near() && !current.stamp.visible) {
				// Nothing to approve on an empty page. Unless the picture takes forever.
				wait -= current.paper.visible ? dt : dt * 0.12;
				if (wait <= 0 && slam < 0) slam = 0;
			}
			let press = 0;
			if (slam >= 0) {
				const before = slam;
				slam += dt * 1.9;
				press = slam < 0.35 ? -Math.sin((slam / 0.35) * Math.PI) * 0.25 : slam < 0.5 ? (slam - 0.35) / 0.15 : Math.max(0, 1 - (slam - 0.62) / 0.4);
				press = Math.min(1, press);
				if (before < 0.5 && slam >= 0.5) {
					current.stamp.visible = true;
					current.squash = 1;
					kit.shake(0.16);
					kit.tell("stamped", { index });
					if (hits++ % 3 === 0) kit.say(lines[(hits / 3) % lines.length | 0], { body: stamper, height: 0.5 });
				}
				if (slam > 1.1) slam = -1;
			}
			const goal = current.card.position;
			const spot = current.stamp.position;
			const size = current.card.scale.x;
			const rest = [2.35, 4.1 + Math.sin(clock * 1.4) * 0.08, 0.9];
			const hit = [goal.x + spot.x * size, goal.y + spot.y * size, goal.z + 0.2];
			const lerp = (a, b) => a + (b - a) * press;
			stamper.position.set(lerp(rest[0], hit[0]), lerp(rest[1], hit[1]), lerp(rest[2], hit[2]));
			stamper.rotation.set(0.1 * (1 - press), -0.25 * (1 - press), -0.24 * press);
			const blink = (clock + 1) % 4 < 0.12 ? 0.1 : 0.6;
			eyes.forEach((eye) => (eye.scale.y = blink));
		},
	};
}
