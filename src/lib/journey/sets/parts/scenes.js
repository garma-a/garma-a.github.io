import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { herd } from "../../worlds/animals.js";
import { microscope } from "../../worlds/clinic.js";
import { server } from "../../worlds/memory.js";
import { ball, mold, post, ring } from "../../worlds/mold.js";
import { pin, van } from "../../worlds/park.js";
import { analyzer, backpack, bench, blanket, bowl, buzzer, cart, desk, handy, medkit, memory, monstera, rack, samples, sofa, vial } from "./furniture.js";
import { person } from "./people.js";

/* What people do with a project. Every scene fills a group in the middle of the road, leaves the
   road itself free, and returns what happens in every frame. */

/** Garma looks the same everywhere: curls, round glasses, and the hoodie. */
export const GARMA = { hair: "short", tint: "#1e1512", glasses: "#2b2b33", wear: "hoodie", top: "#5a54c8", trim: "#e6e2f4", legs: "#2f3b5c", accent: "#e0408a" };

/** Doctors at work: one at the microscope, one with a sample in front of the machine that measured it. */
function* lab(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 1.98 : 2.75;
	const left = new Group();
	left.position.set(-x, 0, 1);
	const right = new Group();
	right.position.set(x, 0, 1);
	spot.add(left, right);

	shop.put(left, bench);
	shop.put(left, microscope, 0.32, 0.86, 0.08, -0.5, 0.3);
	shop.put(left, rack, -0.55, 0.86, 0.1, 0.12);
	shop.put(left, samples, -0.12, 0.86, 0.2, -0.2);
	const first = person(kit, left, { x: 0.3, z: -0.56, coat: "#dfe4e6", top: "#4f97ad", legs: "#2f4a5a", hair: "neat", beard: true, glasses: "#22384a", stethoscope: true, shoes: "#4a4038" });
	yield;

	// The analyzer, with the chart of the day on its screen.
	shop.put(right, bench, 0, 0, 0, 0, 1);
	shop.put(right, analyzer, 0.36, 0.86, -0.02, -0.06);
	const chart = kit.sheet(256, 168, (pen, done) => {
		pen.fillStyle = "#0a2a38";
		pen.fillRect(0, 0, 256, 168);
		pen.lineWidth = 3;
		for (const [y, ink] of [[28, "#ff7d8e"], [84, "#5ae4ff"], [140, "#ff7d8e"]]) {
			pen.strokeStyle = ink;
			pen.beginPath();
			pen.moveTo(10, y);
			pen.lineTo(246, y);
			pen.stroke();
		}
		[84, 66, 98, 76, 110, 58, 90, 74, 20].forEach((y, i, all) => {
			pen.fillStyle = i === all.length - 1 ? "#ff5a6e" : "#ffffff";
			pen.beginPath();
			pen.arc(24 + i * 26, y, i === all.length - 1 ? 11 : 7, 0, 7);
			pen.fill();
		});
		done();
	});
	const machine = shop.put(right, mold([[ring(0.034, 0.006, Math.PI * 2, 18, 6), "#9fb0b7", [0.27, 0.602, -0.08], [Math.PI / 2, 0, 0], 1, 0, "metal"]]), 0.36, 0.86, -0.02, -0.06);
	const display = new Mesh(new PlaneGeometry(0.5, 0.32), new MeshBasicMaterial({ map: chart }));
	display.position.set(0.02, 0.402, 0.169);
	display.rotation.x = -0.12;
	machine.add(display);
	const alarm = shop.put(machine, mold([[ball(0.03, 12, 8), "#ff5a6e", [0, 0, 0], [0, 0, 0], [1, 1.25, 1], 1.5]]), 0.27, 0.625, -0.08);
	const second = person(kit, right, { x: -0.42, z: -0.56, coat: "#dfe4e6", top: "#c9808c", legs: "#4f3d4c", hair: "scarf", tint: "#3f8aa3", card: true, accent: "#c8505a" });
	yield;
	shop.put(second.right.grip, vial, 0, 0, 0.02);
	shop.put(left, monstera(), -1.15, 0, -0.35, 0.4, 1.25);

	return (clock) => {
		first.breathe(clock);
		second.breathe(clock, 2);
		// Bends over the microscope, and turns the wheel on its side.
		const looks = Math.sin(clock * 0.55) > -0.35 ? 1 : 0;
		first.nod = (first.nod ?? 0) + (looks - (first.nod ?? 0)) * 0.06;
		first.body.rotation.x = first.nod * 0.26;
		first.head.rotation.set(first.nod * 0.34, (1 - first.nod) * 0.5, 0);
		first.arm(first.left, 0.95, 0.75 + Math.sin(clock * 3) * 0.05 * first.nod, 0.02);
		first.arm(first.right, 0.9, 0.7 + Math.sin(clock * 2.3) * 0.1, 0.02);
		// Swings the sample against the light.
		second.arm(second.right, 1.75 + Math.sin(clock * 0.9) * 0.12, 0.85, 0.16);
		second.right.hand.rotation.z = Math.sin(clock * 4.2) * 0.35;
		second.head.rotation.set(-0.16, 0.24 + Math.sin(clock * 0.6) * 0.14, 0);
		second.arm(second.left, 0.75, 0.9, 0.05);
		alarm.scale.setScalar(0.8 + Math.max(0, Math.sin(clock * 5)) * 0.45);
	};
}

/** A rescue: somebody reported a hurt dog, a vet treats it, and the van is waiting. */
function* rescue(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 1.95 : 2.55;
	// The patient on the right, with the vet beside it.
	const place = new Group();
	place.position.set(x, 0, 1.15);
	spot.add(place);
	shop.put(place, blanket(), -0.1, 0, 0.18, -0.12, 1.05);
	shop.put(place, medkit(), 0.78, 0, 0.5, -0.5, 1.05);
	shop.put(place, bowl(), -0.86, 0, 0.62, 0, 1);
	const patient = herd(place, shop, "dog", [{ x: -0.28, y: 0.08, z: 0.2, yaw: -1.0, s: 1.3, sit: 1, happy: 0.5, color: "#d9a066" }]);
	// A fresh bandage around the front leg.
	shop.put(place, mold([[post(0.079, 0.07, 0.15, 18), "#f3eee2", [0, 0, 0], [0, 0, 0], 1, 0, "cloth"], ...[0, 1, 2].map((i) => [ring(0.077 - i * 0.002, 0.006, Math.PI * 2, 18, 6), "#ddd5c4", [0, 0.045 - i * 0.045, 0], [Math.PI / 2, 0.12, 0], 1, 0, "cloth"])]), -0.245, 0.29, 0.471);
	const vet = person(kit, place, { x: 0.36, z: -0.12, turn: -0.75, pose: "kneel", wear: "scrubs", top: "#2a8478", trim: "#1c625a", legs: "#235048", hair: "bun", tint: "#4a2b1e", stethoscope: true, skin: 1 });
	yield;
	// The person who found it, with the app in one hand.
	const other = new Group();
	other.position.set(-x, 0, 1.15);
	spot.add(other);
	const finder = person(kit, other, { x: phone ? 0.1 : -0.4, turn: 0.5, wear: "jumper", top: "#c8553d", trim: "#8f3a2b", legs: "#34466a", hair: "short", skin: 2, tint: "#1e1512" });
	yield;
	shop.put(other, backpack(), phone ? 0.62 : -0.98, 0, phone ? 0.25 : 0.5, 0.5, 0.95);
	shop.put(finder.right.grip, handy("#8fe0cf"));
	const marker = shop.put(other, pin, phone ? -0.75 : -1.2, 0, 0.1, 0.2, 0.42);
	const friend = phone ? null : herd(other, shop, "cat", [{ x: 0.5, z: 0.35, yaw: -1.2, s: 1.25, sit: 1, color: "#d3cabb" }]);
	// Parked behind the finder. The screens hang at the same height, so it keeps away from them.
	const car = shop.put(spot, van, phone ? -2.6 : -2.95, 0, phone ? -2.9 : -4.6, phone ? -0.5 : -0.62, phone ? 0.78 : 1);
	return (clock) => {
		patient.members[0].tilt = Math.sin(clock * 0.8) > 0.3 ? 0.25 : 0;
		patient.update(clock);
		friend?.update(clock);
		vet.breathe(clock);
		vet.body.rotation.x = 0.28;
		vet.head.rotation.set(0.2, Math.sin(clock * 0.5) * 0.12, 0);
		// One hand holds the paw, the other one winds the bandage.
		vet.arm(vet.right, 0.75, 0.55, 0.05);
		vet.arm(vet.left, 0.72 + Math.sin(clock * 3.2) * 0.13, 0.75 + Math.cos(clock * 3.2) * 0.2, 0.02);
		finder.breathe(clock, 1);
		finder.arm(finder.right, 0.95, 1.05, 0.04);
		// Waves the van over from time to time.
		const waves = Math.max(0, Math.sin(clock * 0.7)) > 0.5;
		finder.wave = (finder.wave ?? 0) + ((waves ? 1 : 0) - (finder.wave ?? 0)) * 0.08;
		finder.arm(finder.left, 0.1 + finder.wave * 2.7, 0.25 + finder.wave * (0.25 + Math.sin(clock * 9) * 0.3), 0.15 + finder.wave * 0.25);
		finder.head.rotation.set(0.24 * (1 - finder.wave), -finder.wave * 0.5, 0);
		marker.position.y = Math.abs(Math.sin(clock * 2)) * 0.14;
		car.position.y = Math.abs(Math.sin(clock * 9)) * 0.012;
		car.children[1].material = Math.sin(clock * 7) > 0 ? shop.light : kit.dimLight;
	};
}

/** Two teams on two sofas, everybody on their own phone. When one side scores, that side goes wild. */
function* game(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 2.05 : 2.75;
	const lit = handy("#f0cf7a");
	const teams = [];
	for (const s of [-1, 1]) {
		const place = new Group();
		place.position.set(s * x, 0, 1.1);
		place.rotation.y = -s * 0.28;
		spot.add(place);
		const red = s < 0;
		shop.put(place, red ? sofa("#a8503f", "#7d392e", "#e0b04a", "#efe2c8") : sofa("#3f8fa8", "#2c6a86", "#e6dcc6", "#d9a441"), 0, 0, 0, 0, phone ? 0.92 : 1);
		const looks = red
			? [{ hair: "short", tint: "#1e1512", skin: 1, top: "#d9774a", legs: "#2f3d66", wear: "hoodie", trim: "#f0e2cc" }, { hair: "long", tint: "#5a3320", wear: "shirt", top: "#e0b04a", trim: "#fff3d8", legs: "#33405f" }]
			: [{ hair: "scarf", tint: "#4a62b0", wear: "jumper", top: "#7fb8c9", trim: "#5b97a9", legs: "#3a3f5c" }, { hair: "neat", tint: "#2b1d17", skin: 2, wear: "tee", top: "#e6dcc6", trim: "#c94f5c", legs: "#2f3d66", glasses: "#2b2b33" }];
		const players = [];
		for (const [i, look] of looks.entries()) {
			const one = person(kit, place, { ...look, x: (i ? 1 : -1) * 0.42, y: 0.02, z: 0.1, pose: "sit" });
			shop.put(one.right.grip, lit);
			players.push(one);
			yield;
		}
		teams.push({ players, joy: 0 });
	}
	shop.put(spot, buzzer.table, 0, 0, -0.6);
	const button = shop.put(spot, buzzer.button, 0, 0.472, -0.6);
	return (clock, dt) => {
		// Six seconds of thinking, then somebody has it.
		const round = Math.floor(clock / 6);
		const t = clock % 6;
		button.scale.y = 1 - Math.max(0, 1 - Math.abs(t - 3.6) * 7) * 0.4;
		teams.forEach((team, k) => {
			const wins = t > 3.7 && round % 2 === k;
			team.joy += ((wins ? 1 : 0) - team.joy) * (1 - Math.exp(-dt * 9));
			team.players.forEach((one, i) => {
				const { joy } = team;
				one.breathe(clock, i + k * 2);
				one.root.position.y = 0.02 + Math.abs(Math.sin(clock * 7 + i)) * 0.2 * joy;
				one.arm(one.left, 0.7 + joy * 2.1, 1.15 - joy * 0.9 + Math.sin(clock * 11 + i) * 0.2 * joy, 0.02 + joy * 0.35);
				one.arm(one.right, 0.72 + joy * 2.1, 1.2 - joy * 0.95, 0.02 + joy * 0.35);
				one.head.rotation.set(0.3 * (1 - joy) - joy * 0.12, Math.sin(clock * 0.7 + i * 2 + k) * 0.16, joy * Math.sin(clock * 7) * 0.1);
				// Whoever lost this round lets the head hang for a moment.
				if (t > 3.7 && !wins) one.head.rotation.x = 0.45;
			});
		});
	};
}

/** Two engineers and the machines: one types, one plugs in another block of memory. */
function* servers(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 2 : 2.7;
	shop.plant(spot, server, phone ? [{ x: -2.75, z: -0.3, ry: 0.4, s: 0.86 }, { x: 2.75, z: -0.3, ry: -0.4, s: 0.86 }] : [{ x: -4.2, z: 0.5, ry: 0.35, s: 0.66 }, { x: 4.2, z: 0.5, ry: -0.35, s: 0.66 }]);
	const left = new Group();
	left.position.set(-x, 0, 1.25);
	const right = new Group();
	right.position.set(x, 0, 1.25);
	spot.add(left, right);
	shop.put(left, cart, 0, 0, 0.46);
	const typist = person(kit, left, { ...GARMA, headset: "#c8402f" });
	yield;
	const helper = person(kit, right, { turn: 0.55, hair: "long", tint: "#3a2418", wear: "shirt", top: "#d99a55", trim: "#f6ead6", legs: "#463a5a", skin: 1 });
	yield;
	const stick = shop.put(helper.right.grip, memory, 0, 0, 0.03);
	return (clock) => {
		typist.breathe(clock);
		typist.arm(typist.left, 0.62, 1.05 + Math.sin(clock * 13) * 0.07, -0.12);
		typist.arm(typist.right, 0.62, 1.05 + Math.cos(clock * 11) * 0.07, -0.12);
		typist.head.rotation.set(0.2, Math.sin(clock * 0.5) * 0.2, 0);
		helper.breathe(clock, 2);
		const reach = 0.5 + Math.sin(clock * 0.9) * 0.5;
		helper.arm(helper.right, 0.9 + reach * 0.75, 0.9 - reach * 0.6, 0.08);
		helper.arm(helper.left, 0.85 + reach * 0.7, 0.95 - reach * 0.6, -0.1);
		helper.head.rotation.set(0.12 - reach * 0.15, 0.2, 0);
		stick.rotation.x = 1.4 - reach * 0.4;
	};
}

/** Garma at a standing desk. `guest` is somebody from the company who has a look at the work. */
export function* office(kit, spot, { guest }) {
	const { shop, phone } = kit;
	const place = new Group();
	place.position.set(phone ? 1.75 : 2.6, 0, 1.2);
	place.rotation.y = -0.25;
	spot.add(place);
	shop.put(place, desk, 0, 0, 0.46);
	const garma = person(kit, place, GARMA);
	yield;
	const visitor = guest && person(kit, spot, { x: phone ? -1.9 : -2.5, z: 1.1, turn: 0.45, ...guest });
	yield;
	return (clock) => {
		garma.breathe(clock);
		garma.arm(garma.left, 0.62, 1.05 + Math.sin(clock * 13) * 0.07, -0.12);
		garma.arm(garma.right, 0.62, 1.05 + Math.cos(clock * 11) * 0.07, -0.12);
		garma.head.rotation.set(0.18, Math.sin(clock * 0.6) * 0.3 - 0.1, 0);
		if (!visitor) return;
		visitor.breathe(clock, 2);
		const talks = Math.max(0, Math.sin(clock * 0.8));
		visitor.arm(visitor.right, 0.4 + talks * 0.7, 0.9 + Math.sin(clock * 4) * 0.2 * talks, 0.15);
		visitor.arm(visitor.left, 0.15, 0.35, 0.1);
		visitor.head.rotation.set(0.05 + Math.sin(clock * 3) * 0.05 * talks, 0.15, 0);
	};
}

export const scenes = { lab, rescue, game, servers };
