import { Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { house, houseCasts } from "../../src/lib/journey/worlds/city/houses.js";
import { mold } from "../../src/lib/journey/worlds/mold.js";

/* One downtown house, from the height of the visitor. `kind=door|pharmacy|books|garage` picks another ground floor. */
export default (kit, group) => {
	const ask = new URLSearchParams(location.search);
	const kind = ask.get("kind") ?? "cafe";
	const style = ask.get("style") ?? "cairo";
	const floors = Number(ask.get("floors") ?? 3);
	const tones = { wall: "#4a5590", wall2: "#6a6fa8", roof: "#2a3160", wood: "#7a5a4c", accent: "#ffb870" };
	const rich = kit.rich && !kit.phone;
	const cast = kind === "cafe" && style === "cairo" && floors === 3
		? houseCasts(rich).cairoCafe[0]
		: mold(() => house({ wide: 4.3, deep: 4.5, floors, style, tones, seed: 11, shop: kind, rich }));
	kit.shop.put(group, cast, 0, 0, 0);
	const words = { cafe: "قهوة", pharmacy: "صيدلية", books: "مكتبة" }[kind];
	if (words) {
		const texture = kit.sheet(256, 64, (pen, done) => {
			pen.fillStyle = kind === "pharmacy" ? "#1a3e30" : "#2a2018";
			pen.fillRect(0, 0, 256, 64);
			pen.fillStyle = "#e8dcc4";
			pen.font = "600 34px 'Space Grotesk', sans-serif";
			pen.textAlign = "center";
			pen.textBaseline = "middle";
			pen.fillText(words, 128, 34);
			done();
		});
		const sign = new Mesh(new PlaneGeometry(1.18, 0.28), new MeshBasicMaterial({ map: texture }));
		sign.position.set(kind === "cafe" ? -0.7 : kind === "books" ? -0.85 : -0.15, 2.86, 0.15);
		group.add(sign);
	}
};
