import { Group, Mesh, PlaneGeometry } from "three";

/** Books: a cache with two shelves. Pull a known book for a hit, or a blank one for a miss. */
export function shelf(kit, group) {
	const { box, metal, darkMetal, glass, seeded } = kit;
	for (const y of [0.12, 2.12, 4.1]) box(group, metal, 6.3, 0.14, 1.3, 0.3, y, -0.7);
	for (const x of [-2.85, 3.45]) box(group, metal, 0.14, 4.1, 1.3, x, 2.1, -0.7);
	box(group, darkMetal, 6.2, 4, 0.08, 0.3, 2.1, -1.35);

	const real = { 3: 0, 9: 1, 17: 2, 23: 3 };
	const all = [];
	let x = 0;
	for (let i = 0; i < 28; i++) {
		if (i % 14 === 0) x = -2.55;
		const known = real[i];
		const thick = known === undefined ? 0.26 + seeded(i * 2.1) * 0.16 : 0.46;
		const tall = known === undefined ? 1.25 + seeded(i * 4.7) * 0.4 : 1.68;
		const book = new Group();
		const y = (i < 14 ? 2.2 : 0.2) + tall / 2;
		book.position.set(x + thick / 2, y, -0.65);
		x += thick + 0.045;
		if (x > 3.4) continue;
		const body = box(book, known === undefined ? glass : metal, thick, tall, 1.12, 0, 0, 0);
		if (known !== undefined) {
			const entry = kit.data.books[known];
			const spine = kit.sign(entry.title, 1.5);
			spine.rotation.z = Math.PI / 2;
			spine.position.z = 0.575;
			book.add(spine);
			box(book, kit.glow, thick, 0.03, 0.02, 0, -tall / 2 + 0.12, 0.565);
			const cover = kit.picture(book, entry.image, 1.1, 1.64, 0, 0, 0);
			cover.position.set(thick / 2 + 0.012, 0, 0);
			cover.rotation.y = Math.PI / 2;
		}
		group.add(book);
		all.push({ book, body, known, home: book.position.clone(), out: 0, nudge: 0 });
	}
	const keeper = kit.creature(group, "Cache", 3.05, 1.55, 1.2);

	let pulled = -1;

	return {
		width: 3.6,
		height: 2.3,
		middle: 2.1,
		get targets() {
			return all.map((b) => b.body);
		},
		click(hit) {
			const found = all.find((b) => b.body === hit.object);
			if (found.known !== undefined) return kit.tell("pull", { index: found.known });
			found.nudge = 1;
			kit.tell("miss");
			kit.say("Cache miss. Nobody has written that one yet.", keeper);
		},
		act(action, { index, says }) {
			pulled = index;
			if (index >= 0) {
				kit.hop(keeper, 2.6);
				kit.say(says, keeper);
			}
		},
		update(dt, ease, clock) {
			for (const b of all) {
				b.out += ((b.known !== undefined && b.known === pulled ? 1 : 0) - b.out) * ease(4.5);
				b.nudge *= Math.exp(-dt * 2.5);
				if (b.out < 0.001 && b.nudge < 0.001 && b.book.position.equals(b.home)) continue;
				const slide = Math.min(1, b.out * 2);
				const turn = Math.max(0, b.out * 2 - 1);
				b.book.position.set(
					b.home.x + (-0.35 - b.home.x) * turn,
					b.home.y + (2.15 - b.home.y) * turn + Math.sin(clock * 1.5) * 0.04 * turn,
					b.home.z + slide * 1.5 + turn * 0.9 + b.nudge * 0.4
				);
				b.book.rotation.y = -turn * (Math.PI / 2 - 0.28 - kit.pointer.x * 0.4);
				b.book.scale.setScalar(1 + turn * 0.45);
			}
			keeper.awake = kit.near();
			keeper.bar.material.color.copy(kit.asleep).lerp(kit.hot, pulled >= 0 ? 0.9 : 0.15);
			kit.move(keeper, dt, ease);
		},
	};
}
