import { logo } from "../logos/index.js";
import { brick, mold } from "../worlds/mold.js";
import { passage, talker } from "./manners.js";

/* Every tool the request met on the way has taken a shortcut, and waits at the finish line. */

const LONG = 9;
const FANS = ["js", "node", "pg", "docker", "go", "redis", "ts", "nest", "nextjs", "github", "supabase", "tailwind"];
const COLOURS = ["#ff3d86", "#7f63ff", "#ffd23c", "#3fdce0", "#7ed957"];
const scrap = mold(() => [[brick(0.09, 0.09, 0.012, 0), "#ffffff", [0, 0, 0]]]);

export function cheers(kit, group, says) {
	const { shop, seeded } = kit;
	for (const side of [-1, 1]) {
		kit.box(group, kit.darkMetal, 1.3, 0.3, LONG, side * 2.4, 0.02, 0);
		kit.box(group, kit.metal, 1.3, 1.1, LONG, side * 3.7, 0.4, 0);
		kit.box(group, kit.glow, 0.04, 0.04, LONG - 0.2, side * 1.76, 0.15, 0);
	}
	const paint = shop.brand(0.6);
	const fans = FANS.map((name, i) => {
		const side = i % 2 ? 1 : -1;
		const back = Math.floor(i / 2) % 2;
		const made = logo(name, kit.phone ? 3 : 5);
		const spot = { x: side * (2.4 + back * 1.25), y: 0.2 + back * 0.78 + made.high / 2, z: LONG / 2 - 0.9 - Math.floor(i / 2) * 1.42, ry: -side * 0.55, beat: seeded(i * 5) * 6 };
		return { spot, planted: shop.plant(group, { matte: made.matte }, [spot], paint) };
	});
	const confetti = shop.plant(group, scrap, Array.from({ length: 90 }, (_, i) => ({ x: (seeded(i * 3.1) - 0.5) * 6.4, y: -9, z: (seeded(i * 5.7) - 0.5) * LONG, color: COLOURS[i % 5] })));
	const talk = talker(kit, { body: group, height: 2.6 }, says, 13);
	return (clock, dt, gap) => {
		const wild = 0.35 + passage(gap, 17, 8) * 0.65;
		fans.forEach(({ spot, planted }, i) => {
			const beat = Math.sin(clock * (5 + (i % 3)) + spot.beat);
			planted.move(0, { ...spot, y: spot.y + Math.max(0, beat) * 0.4 * wild, rz: beat * 0.09 * wild });
			planted.done();
		});
		const fall = passage(gap, 12, 7);
		confetti.spots.forEach((one, i) => {
			const t = (clock * (0.16 + seeded(i) * 0.1) + seeded(i * 2.3)) % 1;
			confetti.move(i, { x: one.x + Math.sin(clock * 1.7 + i) * 0.3, y: 5.4 * (1 - t), z: one.z, rx: clock * 3 + i, ry: clock * 2.2 + i, rz: i, s: fall * Math.min(1, t * 8, (1 - t) * 8) + 0.001 });
		});
		confetti.done();
		talk(gap);
	};
}
