import { toys } from "../../src/lib/journey/sets/index.js";
import { order, projects, dogs } from "../../src/lib/journey/content.js";
import { Object3D } from "three";
/* What stands at the start of a project page: toy=quality, pupzy, sahsah or redis. do=right, wrong, fail, pin lets something happen. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const id = ask.get("toy");
	const at = new Object3D();
	const place = (mesh, i, x, y, z, w, h, d) => { at.position.set(x, y, z); at.rotation.set(0, 0, 0); at.scale.set(w, h, d); at.updateMatrix(); mesh.setMatrixAt(i, at.matrix); };
	const picture = (parent, url, w, h, x, y, z) => kit.box(parent, kit.glass, w, h, 0.01, x, y, z);
	const own = { ...kit, ball: { x: 0, y: 0, z: 9, speed: 0 }, data: { ...projects[id], dogs }, place, picture, spin() {}, near: () => true, dock: () => 3, away: () => 6, say() {}, tell() {} };
	const toy = toys[id](own, group);
	const deed = ask.get("do");
	if (id === "sahsah" && deed) toy.act(deed, { score: [1, 2] });
	if (id === "quality" && deed) toy.act("", { z: 3.4, status: deed.toUpperCase() });
	if (id === "pupzy" && deed) toy.act("", { x: -2.6, y: 1.6, runners: dogs.slice(0, 3).map((d) => d.name) });
	return (clock, dt) => toy.update(dt, (speed) => 1 - Math.exp(-dt * speed), clock);
};
