import { CylinderGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { SHEET } from "../trail.js";
import { ball, brick, mold, post } from "../worlds/mold.js";

// Where a certificate hangs while somebody looks at it, and where it waits before and after.
const HIGH = 2.5;
const ASIDE = 2.7;
const FIT = [3.05, 2.3];

const easel = mold(() => [
	...[-1, 1].map((s) => [post(0.045, 0.045, 2.7, 8), "#9a6be8", [s * 0.5, 1.28, 0.02], [-0.12, 0, s * 0.2]]),
	[post(0.045, 0.045, 2.6, 8), "#7a4bd6", [0, 1.2, -0.42], [0.3, 0, 0]],
	[brick(1.7, 0.09, 0.2, 0.03), "#c9a6ff", [0, 0.92, 0.12]],
	[ball(0.07, 10, 8), "#ff5fc4", [0, 2.6, -0.1], [0, 0, 0], 1, 1.8],
]);

/** Certificates: an avenue of easels. Every paper floats over the road when it is its turn, and a stamp takes its job far too seriously. */
export function vault(kit, group) {
	const { box, metal, darkMetal, glass } = kit;
	const { certificates } = kit.data;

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

	const spots = certificates.map((_, i) => ({ side: i % 2 ? 1 : -1, z: -i * SHEET }));
	kit.shop.plant(group, easel, spots.map(({ side, z }) => ({ x: side * ASIDE, z, ry: -side * 0.75 })));

	let index = 0;
	const cards = certificates.map((entry, i) => {
		const card = new Group();
		const slab = box(card, darkMetal, 1, 1, 0.06, 0, 0, -0.05);
		const edge = box(card, glass, 1, 1, 0.14, 0, 0, -0.03);
		// In front of the glass. Behind it, white paper turns purple.
		const material = kit.foil(null);
		const paper = new Mesh(new PlaneGeometry(1, 1), material);
		paper.position.z = 0.045;
		paper.visible = false;
		card.add(paper);
		const stamp = new Mesh(new PlaneGeometry(1.1, 0.38), ink);
		stamp.rotation.z = -0.24;
		stamp.visible = false;
		stamp.renderOrder = 4;
		card.add(stamp);
		const size = (w, h) => {
			card.userData.edge = [w / 2, h / 2];
			slab.scale.set(w + 0.1, h + 0.1, 1);
			edge.scale.set(w + 0.2, h + 0.2, 1);
			paper.scale.set(w, h, 1);
			stamp.position.set(w / 2 - 0.6, 0.32 - h / 2, 0.06);
		};
		size(2.7, 1.95);
		kit.lazy(() =>
			kit.texture(
				entry.image,
				kit.phone ? 512 : 1024,
				(texture) => {
					const { width, height } = texture.image;
					const fit = Math.min(FIT[0] / width, FIT[1] / height);
					size(width * fit, height * fit);
					material.uniforms.map.value = texture;
					paper.visible = true;
				},
				() => Math.abs(i - index) * 0.1
			)
		);
		group.add(card);
		return { card, edge, paper, material, stamp, squash: 0, ...spots[i] };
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
	// On a phone the words cover the paper, so there it talks less.
	const often = kit.phone ? 5 : 3;
	let wait = 0.8;
	let slam = -1;
	let hits = 0;
	let ahead = 0;

	return {
		get along() {
			return -ahead;
		},
		targets: [foot, knob, ...cards.map((c) => c.edge)],
		click(hit) {
			const n = cards.findIndex((c) => c.edge === hit.object);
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
			const away = kit.away();
			const eye = kit.eye.z - group.position.z;
			for (const c of cards) {
				// It floats in while the visitor comes closer, and makes room before they get there.
				const left = eye - c.z - away;
				const turn = left > 0 ? 1 - MathUtils.smoothstep(left, 0.9, 4.4) : MathUtils.smoothstep(left, -2.9, -0.6);
				c.card.visible = left < 32 && left > -away - 1;
				if (!c.card.visible) continue;
				const lift = Math.sin(turn * Math.PI) * 0.35;
				c.card.position.set(c.side * ASIDE * (1 - turn), 1.72 + (HIGH - 1.72) * turn + lift, c.z + 0.3 + Math.sin(turn * Math.PI) * 0.5);
				c.card.rotation.set(-0.12 * (1 - turn) - turn * kit.pointer.y * 0.25, -c.side * 0.75 * (1 - turn) + turn * (kit.pointer.x * 0.5 + Math.sin(clock * 0.7) * 0.05), 0);
				c.squash *= Math.exp(-dt * 8);
				c.card.scale.setScalar((0.62 + turn * 0.38) * (1 - c.squash * 0.09));
				c.material.uniforms.tilt.value = left * 0.22 + kit.pointer.x * 1.2 + kit.pointer.y * 0.6 + clock * 0.06;
				c.material.uniforms.light.value = 0.5 + turn * 0.42;
				c.turn = turn;
			}

			// Wait for the paper, wind up, slam, and go back to hovering.
			const current = cards[index];
			if (kit.near() && !current.stamp.visible && current.turn > 0.95) {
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
					if (hits % often === 0) kit.say(lines[(hits / often) % lines.length], kit.phone ? { body: stamper, height: 0.4 } : { body: stamper, height: 0, aside: -1 }, 2.4);
					hits++;
				}
				if (slam > 1.1) slam = -1;
			}
			const goal = current.card.position;
			const spot = current.stamp.position;
			// It flies along with the visitor, always at the next paper.
			ahead = MathUtils.clamp(eye - away, cards.at(-1).z, 0);
			// In between it waits at the edge of the paper: next to it on phones, and on top of it on wide screens.
			const [w, h] = current.card.userData.edge;
			const beside = kit.phone ? [w + 0.55, h * 0.45] : [w - 0.4, h + 0.27];
			const rest = [beside[0], HIGH + beside[1] + Math.sin(clock * 1.4) * 0.05, ahead + 0.4];
			const hit = [goal.x + spot.x, goal.y + spot.y, goal.z + 0.2];
			const lerp = (a, b) => a + (b - a) * press;
			stamper.position.set(lerp(rest[0], hit[0]), lerp(rest[1], hit[1]), lerp(rest[2], hit[2]));
			stamper.rotation.set(0.1 * (1 - press), -0.25 * (1 - press), -0.24 * press);
			stamper.scale.setScalar(lerp(kit.phone ? 0.62 : 0.55, 1));
			const blink = (clock + 1) % 4 < 0.12 ? 0.1 : 0.6;
			eyes.forEach((eyeball) => (eyeball.scale.y = blink));
		},
	};
}

// On wide screens the camera comes so close that the road is out of sight. There the request floats up and reads along.
vault.view = { width: 1.68, height: 1.3, middle: HIGH, eye: 1.95, dock: 2.1, least: 5.4, loose: 1.5, wide: { middle: 2.61, dock: 0.3, rise: 0.7 } };
