import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { stand } from "../logos/stand.js";
import { mix } from "../palettes.js";
import { mold } from "../worlds/mold.js";
import { office } from "./parts/scenes.js";
import { screens } from "./parts/screens.js";
import { framed, legs, signLamps } from "./parts/signs.js";

const GUESTS = [
	{ hair: "neat", wear: "shirt", top: "#dfe3ea", trim: "#8d6a44", legs: "#3a4660", skin: 1, beard: true, shoes: "#5a3d2a" },
	{ hair: "bun", wear: "jumper", top: "#5f9c86", trim: "#3f7463", legs: "#40305c", tint: "#4a2b1e", glasses: "#7a3d52" },
	{ hair: "long", wear: "shirt", top: "#d9a45c", trim: "#fff0d8", legs: "#2c3a66", tint: "#3a2418", skin: 1, card: true, accent: "#3f86c4" },
	{ hair: "scarf", tint: "#3f8aa3", coat: "#dfe4e6", top: "#4f97ad", legs: "#2b4a5c", stethoscope: true },
];

/** Experience: one place of work after the other. A sign says where, and there is always somebody at work. */
export function* career(kit, group) {
	const { phone, palette } = kit;
	const parts = [];
	for (const [i, step] of kit.data.steps.entries()) {
		const spot = new Group();
		spot.position.z = -i * kit.pace;
		group.add(spot);
		const [w, h] = phone ? [2.72, 1.42] : [4, 2.1];
		const board = new Group();
		const home = phone ? -1.54 : -4;
		board.position.set(home, phone ? 3.1 : 2.95, -0.9);
		board.rotation.y = 0.18;
		spot.add(board);
		const up = board.position.y;
		kit.shop.put(board, mold([
			...framed(w, h, { frame: mix(palette.frame, "#5a2a34", 0.45), face: palette.card }),
			// Upright screens have the sign half above the road, so both legs stand under its outer half.
			...legs(phone ? 1.1 : w * 0.72, up + h / 2 - 0.1, { colour: "#d8c3b2", z: -0.19 }).map(([shape, ink, [px, py, pz], ...rest]) => [shape, ink, [px - (phone ? 0.43 : 0), py - up, pz], ...rest]),
			...signLamps(w * 0.96, h / 2 + 0.1, phone ? 2 : 3, "#3a2230"),
		]));
		const paper = kit.sheet(768, 400, (pen, done) => {
			pen.fillStyle = mix(palette.card, palette.frame, 0.12);
			pen.fillRect(0, 0, 768, 400);
			pen.fillStyle = palette.line;
			pen.fillRect(56, 292, 120, 10);
			const write = (text, size, y, ink, weight) => {
				let now = size;
				do pen.font = `${weight} ${(now -= 2)}px "Space Grotesk", system-ui, sans-serif`;
				while (pen.measureText(text).width > 660);
				pen.fillStyle = ink;
				pen.fillText(text, 52, y);
			};
			write(step.sign[0], 138, 190, "#ffffff", 600);
			write(step.sign[1], 60, 262, "#f6dccd", 500);
			done();
		});
		const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: paper }));
		board.add(face);
		yield;

		const all = [];
		const faces = [];
		if (step.screens) {
			// Next to the sign, never behind it.
			const side = new Group();
			spot.add(side);
			const wall = screens(kit, side, step.screens, { beside: true });
			all.push(wall.update);
			faces.push(...wall.faces);
		}
		const logos = (step.logos ?? []).slice(0, step.screens ? 0 : 2).map((name, k) => {
			const one = stand(kit, spot, name, { x: phone ? 0.95 + k * 1.35 : 4.35 + k * 1.7, z: -1.3, size: phone ? 1.05 : 1.2, tall: phone ? 2.05 : 1.55, turn: -0.2 });
			one.awake = true;
			one.home = one.body.position.x;
			return one;
		});
		yield;
		const work = yield* office(kit, spot, { guest: GUESTS[i] });
		all.push((left, clock, ease, dt) => {
			work(clock);
			const go = MathUtils.smoothstep(-left, 1.5, 7) * 2.6;
			board.position.x = home - go;
			logos.forEach((one) => (one.body.position.x = one.home + go));
			for (const one of logos) one.update(dt, ease, clock);
		});
		kit.shop.settle(spot);
		parts.push({ spot, all, faces, z: spot.position.z });
		yield;
	}
	return {
		get along() {
			return Math.max(0, Math.min(-parts.at(-1).z, kit.away() - (kit.eye.z - group.position.z)));
		},
		targets: parts.flatMap(({ faces }) => faces),
		click: ({ object }) => kit.tell("screen", { url: object.userData.url }),
		update(dt, ease, clock) {
			const eye = kit.eye.z - group.position.z;
			for (const { spot, all, z } of parts) {
				const left = eye - z - kit.away();
				// What is right next to the camera would only be in the way.
				spot.visible = left < 34 && left > -7.5;
				if (!spot.visible) continue;
				for (const update of all) update(left, clock, ease, dt);
			}
		},
	};
}

career.view = { width: 2.98, height: 1.95, middle: 2.05, eye: 2.1, dock: 4.2, power: 60, lamp: [1.5, 6.5, 7], loose: 1.22, wide: { width: 6, height: 2.05, middle: 2.1 } };
