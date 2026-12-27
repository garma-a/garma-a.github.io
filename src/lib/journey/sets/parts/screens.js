import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { brick, cut, mold, plateShape, post } from "../../worlds/mold.js";

/* The pictures of a project, on real screens left and right of the road. They face the visitor
   while they are close, and swing out of the way before anybody rides through. */

/** How wide a picture is for every 1 of its height. The files are cut to these. */
const shapeOf = (url) => (url.includes("/projects/") ? 1.79 : url.includes("/pupzy/") ? 0.461 : url.includes("/videos/") ? 1.636 : url.includes("/RedisGo/") ? 1 : url.includes("/Sahsah/") ? 1.778 : url.includes("codeForces") ? 2.757 : url.includes("leetCode") ? 1.866 : url.includes("my_name") ? 1.932 : 2.08);

/** A monitor on a pole, or a phone for pictures that are taller than wide. */
function screen(kit, parent, url, { x, y, z = 0, high, wide, pole = true }) {
	const shape = shapeOf(url);
	const h = Math.min(high, wide / shape);
	const w = h * shape;
	const body = new Group();
	body.position.set(x, y, z);
	parent.add(body);
	const phone = shape < 0.7;
	const edge = phone ? 0.07 : 0.09;
	const { line } = kit.palette;
	kit.shop.put(
		body,
		mold(
			phone
				? [
						[cut(plateShape(w + edge * 2, h + edge * 2, 0.16), 0.1, 0.02, 6), "#10151f", [0, 0, -0.08]],
						[cut(plateShape(w + edge * 2 + 0.05, h + edge * 2 + 0.05, 0.18), 0.05, 0.01, 6), line, [0, 0, -0.1], [0, 0, 0], 1, 0.9],
					]
				: [
						[brick(w + edge * 2, h + edge * 2, 0.12, 0.05), "#10151f", [0, 0, -0.08]],
						[brick(w * 0.96, 0.035, 0.04, 0), line, [0, -h / 2 - edge - 0.02, -0.03], [0, 0, 0], 1, 1.5],
						...(pole ? [[post(0.05, 0.06, y, 10), "#8b98ab", [0, -y / 2 - 0.1, -0.16]], [brick(0.7, 0.07, 0.5, 0.03), "#5a667a", [0, -y + 0.03, -0.12]]] : []),
					]
		)
	);
	kit.picture(body, url, w, h, 0, 0, 0.012, { whole: true, light: url.includes("/Qc_") ? 1.5 : 1 });
	// Something large to hit with a finger, bezel included.
	const face = new Mesh(new PlaneGeometry(w + edge * 2, h + edge * 2), new MeshBasicMaterial({ visible: false }));
	face.position.z = 0.03;
	face.userData.url = url;
	body.add(face);
	return { body, face, x, y, z };
}

/**
 * Hangs up to four screens around a spot on the road.
 * @param {string[]} urls
 * @param {{ high?: boolean, beside?: boolean, room?: boolean, aside?: boolean }} how `high` leaves the ground in front of them to
 *   somebody else, `beside` keeps to the right side, `room` leaves the upper edge to a sign,
 *   and `aside` keeps the middle free for two columns.
 */
export function screens(kit, parent, urls, { high = false, beside = false, room = false, aside = false } = {}) {
	const { phone } = kit;
	const tall = shapeOf(urls[0]) < 0.7;
	const many = urls.length > 2;
	const spots = urls.map((url, i) => {
		if (beside) {
			const portrait = shapeOf(url) < 0.7;
			if (portrait) return { x: phone ? 0.72 : 2.45, y: phone ? 2.95 : 2.5, z: -0.9, high: phone ? 1.75 : 2.8, wide: 9 };
			return { x: urls.length > 1 ? (phone ? 2.12 : 5) : phone ? 1.6 : 4.2, y: phone ? 3.05 : 2.95, z: -1, high: 2.3, wide: urls.length > 1 ? (phone ? 1.72 : 3) : phone ? 2.6 : 4 };
		}
		if (room) {
			const [side, second] = [i % 2 ? 1 : -1, i > 1];
			return { x: side * (phone ? 1.36 : 3.3), y: (phone ? 1.05 : 1.2) + (second ? 0 : phone ? 1.55 : 1.72), z: second ? 0.2 : 0, high: phone ? 1.3 : 1.52, wide: phone ? 2.3 : 3.2, pole: false };
		}
		const side = i % 2 ? 1 : -1;
		const second = i > 1;
		if (tall) {
			if (high) return { x: side * (phone ? 2.3 : 5), y: phone ? 2.55 : 2.15, z: phone ? -0.9 : 0, high: phone ? 2.5 : 3.6, wide: 9 };
			if (many) return { x: side * (phone ? (second ? 2.24 : 0.84) : second ? 4.55 : 2.5), y: phone ? 2.1 : 2.1, high: phone ? 2.75 : 3.7, wide: 9 };
			return { x: side * (phone ? 2.2 : 4.4), y: 2.1, high: phone ? 2.6 : 3.7, wide: 9 };
		}
		if (high) return { x: side * (phone ? 1.54 : 3.85), y: phone ? 3.1 : 3.02, z: -1.2, high: phone ? 1.6 : 2.15, wide: phone ? 2.72 : 4.3 };
		if (many) return { x: side * (phone ? 1.54 : 3.5), y: second ? (phone ? 1.42 : 1.12) : phone ? 3.1 : 3.18, z: second ? 0.25 : 0, high: phone ? 1.52 : 1.86, wide: phone ? 2.72 : 3.8, pole: false };
		if (aside) return { x: side * 4.95, y: 2.2, z: -0.2, high: 2.3, wide: 3.1 };
		return { x: side * (phone ? 1.54 : 4.4), y: phone ? 3.1 : 2.2, z: phone ? -0.6 : 0, high: phone ? 1.6 : 2.3, wide: phone ? 2.72 : 3.7 };
	});
	const all = urls.map((url, i) => screen(kit, parent, url, spots[i]));
	const still = beside || room;
	return {
		faces: all.map(({ face }) => face),
		/** `left` is how far the camera still has to go until it stands in front of them. */
		update(left, clock) {
			const come = MathUtils.smoothstep(left, 1, 9);
			const go = MathUtils.smoothstep(-left, 1.5, 7);
			all.forEach((s, i) => {
				const side = Math.sign(s.x);
				s.body.position.set(s.x + side * ((still ? 0 : come * 0.9) + go * 2.4), s.y + Math.sin(clock * 0.9 + i * 1.7) * 0.02, s.z);
				s.body.rotation.y = -side * (phone ? 0.16 : 0.24) - side * (come * 0.55 - go * 0.2);
			});
		},
	};
}
