import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { herd } from "../../worlds/animals.js";
import { microscope } from "../../worlds/clinic.js";
import { server } from "../../worlds/memory.js";
import { ball, brick, crossShape, cut, mold, post, ring } from "../../worlds/mold.js";
import { pin, van } from "../../worlds/park.js";
import { person } from "./people.js";

/* What people do with a project. Every scene fills a group in the middle of the road, leaves the
   road itself free, and returns what happens in every frame. */

const table = (w, d, h, top, side) => [
	[brick(w, 0.08, d, 0.03), top, [0, h, 0]],
	[brick(w - 0.1, h - 0.06, d - 0.12, 0.03), side, [0, h / 2 - 0.02, 0]],
	[brick(w * 0.9, 0.02, 0.02, 0), "#5ae4ff", [0, h - 0.1, d / 2 - 0.05], [0, 0, 0], 1, 1.3],
];

const tubeOf = (color) => [
	[post(0.045, 0.045, 0.2, 10), "#eefaff", [0, 0.02, 0]],
	[post(0.048, 0.048, 0.13, 10), color, [0, -0.03, 0], [0, 0, 0], 1, 1],
	[post(0.055, 0.055, 0.05, 10), "#f4fbff", [0, 0.14, 0]],
];

/** Doctors at work: one at the microscope, one with a sample in front of the machine that measured it. */
function lab(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 1.98 : 2.75;
	const left = new Group();
	left.position.set(-x, 0, 1);
	const right = new Group();
	right.position.set(x, 0, 1);
	spot.add(left, right);

	shop.put(left, mold([...table(1.75, 0.72, 0.82, "#f4fbff", "#3d87a0"), ...[-0.62, -0.46, -0.3].map((dx, i) => [post(0.05, 0.05, 0.22, 10), ["#f0455c", "#5ae4ff", "#ffb14d"][i], [dx, 0.97, 0.16], [0, 0, 0], 1, 1]), [brick(0.52, 0.07, 0.16, 0.02), "#a9c2cf", [-0.46, 0.89, 0.16]]]));
	shop.put(left, microscope, 0.32, 0.86, 0.08, -0.5, 0.3);
	const first = person(kit, left, { x: 0.3, z: -0.56, coat: "#ffffff", top: "#5cc0d8", legs: "#2b5f78", hair: "neat", glasses: "#22384a", stethoscope: true, badge: "#f0455c" });

	// The analyzer, with the chart of the day on its screen.
	shop.put(right, mold([...table(1.75, 0.72, 0.82, "#f4fbff", "#3d87a0"), [brick(0.8, 0.62, 0.5, 0.06), "#dcebf2", [0.42, 1.16, -0.02]], [brick(0.84, 0.05, 0.52, 0.02), "#f0455c", [0.42, 0.89, 0]]]));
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
	const display = new Mesh(new PlaneGeometry(0.66, 0.43), new MeshBasicMaterial({ map: chart }));
	display.position.set(0.42, 1.2, 0.235);
	right.add(display);
	const alarm = shop.put(right, mold([[ball(0.07, 12, 8), "#ff5a6e", [0, 0, 0], [0, 0, 0], 1, 1.8]]), 0.72, 1.54, 0);
	const second = person(kit, right, { x: -0.42, z: -0.56, coat: "#ffffff", top: "#f0889a", legs: "#6a4a63", hair: "scarf", tint: "#4aa9c4", skin: 0, badge: "#f0455c" });
	shop.put(second.right.grip, mold(tubeOf("#f0455c")), 0, 0.02, 0.06);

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

const blanket = mold(() => [
	[brick(1.25, 0.07, 0.95, 0.03), "#ff9d6e", [0, 0.05, 0]],
	[brick(1.05, 0.02, 0.05, 0), "#fff1dc", [0, 0.09, 0.32]],
	[brick(1.05, 0.02, 0.05, 0), "#fff1dc", [0, 0.09, -0.32]],
]);
const kitBag = mold(() => [
	[brick(0.42, 0.3, 0.24, 0.05), "#f4fbff", [0, 0.17, 0]],
	[ring(0.09, 0.018, Math.PI, 12, 6), "#9fb0bd", [0, 0.32, 0]],
	[cut(crossShape(0.09), 0.02, 0, 2), "#f0455c", [0, 0.17, 0.13], [0, 0, 0], 1, 1.4],
]);
const bandage = mold(() => [
	[ring(0.115, 0.03, Math.PI * 2, 18), "#ffffff", [0, 0, 0], [0, Math.PI / 2, 0]],
	[cut(crossShape(0.035), 0.012, 0, 2), "#f0455c", [0, 0.03, 0.14], [0, 0, 0], 1, 1.5],
]);

/** A rescue: somebody reported a hurt dog, a vet treats it, and the van is waiting. */
function rescue(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 1.95 : 2.55;
	// The patient on the right, with the vet beside it.
	const place = new Group();
	place.position.set(x, 0, 1.15);
	spot.add(place);
	shop.put(place, blanket, -0.1, 0, 0.18);
	shop.put(place, kitBag, 0.72, 0, 0.62, -0.4);
	const patient = herd(place, shop, "dog", [{ x: -0.28, y: 0.08, z: 0.2, yaw: -1.0, s: 1.3, sit: 1, happy: 0.5, color: "#d9a066" }]);
	shop.put(place, bandage, -0.5, 0.36, 0.5, 0.3, 0.9);
	const vet = person(kit, place, { x: 0.36, z: -0.12, turn: -0.75, pose: "kneel", top: "#1f9c8c", legs: "#17403b", hair: "bun", tint: "#4a2b1e", badge: "#ffffff", stethoscope: true, skin: 1 });
	// The person who found it, with the app in one hand.
	const other = new Group();
	other.position.set(-x, 0, 1.15);
	spot.add(other);
	const finder = person(kit, other, { x: phone ? 0.1 : -0.4, turn: 0.5, top: "#f5694a", legs: "#2c3f66", hair: "short", skin: 2, tint: "#1e1512" });
	shop.put(finder.right.grip, mold([[brick(0.13, 0.25, 0.025, 0.012), "#10151f", [0, 0.05, 0.05]], [brick(0.11, 0.21, 0.004, 0), "#8ff0dc", [0, 0.05, 0.034], [0, 0, 0], 1, 1.4]]), 0, 0, 0.02);
	const marker = shop.put(other, pin, phone ? -0.75 : -1.2, 0, 0.1, 0.2, 0.42);
	const friend = phone ? null : herd(other, shop, "cat", [{ x: 0.5, z: 0.35, yaw: -1.2, s: 1.25, sit: 1, color: "#fbf7ee" }]);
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

const seat = (color, dark) =>
	mold([
		[brick(1.95, 0.34, 0.8, 0.1), color, [0, 0.24, 0]],
		[brick(1.95, 0.72, 0.24, 0.1), dark, [0, 0.62, -0.38]],
		...[-1, 1].map((s) => [brick(0.24, 0.52, 0.84, 0.09), dark, [s * 0.98, 0.36, 0]]),
		...[-1, 1].map((s) => [post(0.04, 0.03, 0.1, 8), "#fff6e0", [s * 0.85, 0.04, 0.3]]),
	]);

/** Two teams on two sofas, everybody on their own phone. When one side scores, that side goes wild. */
function game(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 2.05 : 2.75;
	const handy = mold([[brick(0.13, 0.25, 0.025, 0.012), "#10151f", [0, 0.05, 0.05]], [brick(0.11, 0.21, 0.004, 0), "#ffe27a", [0, 0.05, 0.034], [0, 0, 0], 1, 1.4]]);
	const teams = [-1, 1].map((s) => {
		const sofa = new Group();
		sofa.position.set(s * x, 0, 1.1);
		sofa.rotation.y = -s * 0.28;
		spot.add(sofa);
		const red = s < 0;
		shop.put(sofa, seat(red ? "#f2452f" : "#35b6d8", red ? "#b52a1c" : "#1f7fb0"), 0, 0, 0, 0, phone ? 0.92 : 1);
		const shirt = red ? "#ffd23c" : "#fff6e0";
		const looks = red
			? [{ hair: "short", tint: "#1e1512", skin: 1 }, { hair: "long", tint: "#5a3320", skin: 0 }]
			: [{ hair: "scarf", tint: "#2563d8", skin: 0 }, { hair: "neat", tint: "#2b1d17", skin: 2, glasses: "#ffe9c4" }];
		const players = looks.map((look, i) => {
			const one = person(kit, sofa, { ...look, x: (i ? 1 : -1) * 0.44, y: 0.02, z: 0.08, pose: "sit", top: i ? shirt : red ? "#ff8a5c" : "#6fd6ea", legs: "#1c2a66" });
			shop.put(one.right.grip, handy);
			return one;
		});
		return { sofa, players, joy: 0 };
	});
	const buzzer = shop.put(spot, mold([[post(0.34, 0.4, 0.18, 26), "#14245f", [0, 0.09, 0]], [ball(0.27, 20, 12), "#ff4a34", [0, 0.17, 0], [0, 0, 0], [1, 0.62, 1], 1.2]]), 0, 0, -0.6);
	return (clock, dt) => {
		// Six seconds of thinking, then somebody has it.
		const round = Math.floor(clock / 6);
		const t = clock % 6;
		buzzer.scale.y = 1 - Math.max(0, 1 - Math.abs(t - 3.6) * 7) * 0.4;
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
function servers(kit, spot) {
	const { shop, phone } = kit;
	const x = phone ? 2 : 2.7;
	shop.plant(spot, server, phone ? [{ x: -2.75, z: -0.3, ry: 0.4, s: 0.86 }, { x: 2.75, z: -0.3, ry: -0.4, s: 0.86 }] : [{ x: -4.2, z: 0.5, ry: 0.35, s: 0.66 }, { x: 4.2, z: 0.5, ry: -0.35, s: 0.66 }]);
	const left = new Group();
	left.position.set(-x, 0, 1.25);
	const right = new Group();
	right.position.set(x, 0, 1.25);
	spot.add(left, right);
	shop.put(
		left,
		mold([
			[brick(0.95, 0.06, 0.55, 0.02), "#ffcfc4", [0, 0.94, 0.42]],
			[post(0.04, 0.04, 0.9, 10), "#8a7aa0", [0, 0.48, 0.42]],
			[post(0.3, 0.34, 0.05, 20), "#5b4470", [0, 0.04, 0.42]],
			[brick(0.5, 0.025, 0.32, 0.01), "#cfd6e2", [0, 0.985, 0.4]],
			[brick(0.5, 0.34, 0.025, 0.01), "#cfd6e2", [0, 1.15, 0.6], [0.25, 0, 0]],
			[ball(0.04, 10, 8), "#ff4e3d", [0, 1.16, 0.62], [0, 0, 0], 1, 1.6],
		])
	);
	const typist = person(kit, left, { hair: "short", glasses: "#ffe9c4", top: "#5a54e8", legs: "#26345e", tint: "#1e1512", headset: "#ff4e3d" });
	const helper = person(kit, right, { turn: 0.55, hair: "long", tint: "#3a2418", top: "#ffb066", legs: "#40305c", skin: 1 });
	const stick = shop.put(helper.right.grip, mold([[brick(0.42, 0.2, 0.05, 0.015), "#b63a32", [0, 0, 0.08]], ...[-0.13, 0, 0.13].map((dx) => [brick(0.09, 0.11, 0.02, 0), "#ffcfc4", [dx, 0.02, 0.112]]), [brick(0.4, 0.025, 0.055, 0), "#ffc46b", [0, -0.1, 0.08], [0, 0, 0], 1, 1.2]]));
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
export function office(kit, spot, { guest }) {
	const { shop, phone } = kit;
	const place = new Group();
	place.position.set(phone ? 1.75 : 2.6, 0, 1.2);
	place.rotation.y = -0.25;
	spot.add(place);
	shop.put(
		place,
		mold([
			[brick(1.55, 0.07, 0.72, 0.03), "#d9a877", [0, 0.94, 0.42]],
			...[-0.66, 0.66].map((dx) => [brick(0.07, 0.92, 0.55, 0.02), "#fff0df", [dx, 0.47, 0.42]]),
			[brick(0.56, 0.025, 0.36, 0.01), "#cfd6e2", [0, 0.985, 0.38]],
			[brick(0.56, 0.38, 0.025, 0.01), "#cfd6e2", [0, 1.165, 0.6], [0.25, 0, 0]],
			[ball(0.04, 10, 8), "#ff3d86", [0, 1.18, 0.62], [0, 0, 0], 1, 1.5],
			[post(0.07, 0.06, 0.15, 14), "#ffffff", [0.52, 1.05, 0.5]],
		])
	);
	const garma = person(kit, place, { hair: "short", glasses: "#ffe9c4", top: "#5a54e8", legs: "#26345e", tint: "#1e1512" });
	const visitor = guest && person(kit, spot, { x: phone ? -1.9 : -2.5, z: 1.1, turn: 0.45, ...guest });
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
