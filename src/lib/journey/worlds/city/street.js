import { Euler, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, dome, lathe, mold, pill, post, ring, scanned } from "../mold.js";

/* Street furniture and vehicles. Cast in near white where the district tints them. */

const add = (parts, geo, color, at, turn = [0, 0, 0], scale = 1, glow = 0, finish = "plastic") => {
	parts.push([geo, color, at, turn, scale, glow, finish]);
};
const thins = new Map();
const thin = (w, h, d) => {
	const key = `${w} ${h} ${d}`;
	if (!thins.has(key)) thins.set(key, brick(w, h, d, 0.011));
	return thins.get(key);
};

export const lamp = scanned("lantern", mold(() => {
	const iron = "#2a2e38";
	const parts = [];
	add(parts, lathe([[0.16, 0], [0.18, 0.04], [0.14, 0.1], [0.1, 0.16], [0.08, 0.22]], 10), iron, [0, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.042, 0.068, 2.55, 8), iron, [0, 1.4, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, ring(0.07, 0.016, Math.PI * 2, 10, 5), iron, [0, 0.55, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, ring(0.058, 0.014, Math.PI * 2, 10, 5), iron, [0, 1.35, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, post(0.028, 0.032, 0.72, 6), iron, [0.28, 2.72, 0], [0, 0, -0.95], 1, 0, "metal");
	add(parts, lathe([[0.012, 0], [0.055, 0.02], [0.09, 0.06], [0.108, 0.12], [0.1, 0.18], [0.07, 0.24], [0.028, 0.28]], 24), "#ffe2b0", [0.52, 2.5, 0], [0, 0, 0], 1, 1.7, "glass");
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		add(parts, thin(0.01, 0.26, 0.01), iron, [0.52 + Math.cos(a) * 0.118, 2.64, Math.sin(a) * 0.118], [0, -a, 0], 1, 0, "metal");
	}
	add(parts, ring(0.118, 0.008, Math.PI * 2, 16, 4), iron, [0.52, 2.52, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, ring(0.1, 0.008, Math.PI * 2, 16, 4), iron, [0.52, 2.76, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.02, 0], [0.12, 0.01], [0.1, 0.04], [0.02, 0.055]], 16), iron, [0.52, 2.8, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.2, 0.025, 0.025), iron, [0.18, 2.32, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.14, 0.2, 0.016), "#8a3040", [0.18, 2.2, 0.02], [0.1, 0.2, 0.05], 1, 0, "cloth");
	return parts;
}), 0.98);

export const traffic = mold(() => {
	const parts = [];
	add(parts, lathe([[0.1, 0], [0.12, 0.04], [0.08, 0.1]], 8), "#2a2e38", [0, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.045, 0.06, 2.4, 8), "#2a2e38", [0, 1.2, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.26, 0.76, 0.2, 0.035), "#1a1e28", [0, 2.55, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, ball(0.065, 7, 5), "#8a3030", [0, 2.78, 0.1], [0, 0, 0], 1, 0.35, "glass");
	add(parts, ball(0.065, 7, 5), "#8a7030", [0, 2.55, 0.1], [0, 0, 0], 1, 0.28, "glass");
	add(parts, ball(0.065, 7, 5), "#2a6a40", [0, 2.32, 0.1], [0, 0, 0], 1, 1.35, "glass");
	add(parts, thin(0.3, 0.06, 0.12), "#1a1e28", [0, 2.96, 0.06], [0.2, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.22, 0.05, 0.1), "#1a1e28", [0, 2.78, 0.14], [0.35, 0, 0], 1, 0, "enamel");
	return parts;
});

export const bench = scanned("bench", mold(() => {
	const iron = "#2c3038";
	const wood = "#8a6248";
	const parts = [];
	for (const s of [-1, 1]) {
		add(parts, brick(0.07, 0.08, 0.5, 0.02), iron, [s * 0.72, 0.06, 0], [0, 0, 0], 1, 0, "metal");
		add(parts, brick(0.06, 0.4, 0.06, 0.015), iron, [s * 0.72, 0.26, 0.18], [0, 0, 0], 1, 0, "metal");
		add(parts, brick(0.06, 0.52, 0.06, 0.015), iron, [s * 0.72, 0.58, -0.2], [0.18, 0, 0], 1, 0, "metal");
		add(parts, ring(0.09, 0.014, Math.PI, 8, 5), iron, [s * 0.72, 0.4, 0.16], [0, Math.PI / 2, 0], 1, 0, "metal");
		add(parts, thin(0.05, 0.05, 0.42), iron, [s * 0.72, 0.46, 0], [0, 0, 0], 1, 0, "metal");
	}
	for (let i = 0; i < 6; i++) {
		const tone = i === 3 ? mix(wood, "#c4a070", 0.35) : wood;
		add(parts, brick(1.5, 0.04, 0.075, 0.012), tone, [0, 0.46, -0.18 + i * 0.078], [0, 0, 0], 1, 0, "wood");
	}
	for (let i = 0; i < 3; i++) add(parts, brick(1.5, 0.038, 0.065, 0.012), wood, [0, 0.62 + i * 0.12, -0.24], [0.18, 0, 0], 1, 0, "wood");
	return parts;
}), 1.2);

export const planter = scanned("planter", mold(() => {
	const parts = [];
	add(parts, lathe([[0.26, 0], [0.32, 0.04], [0.34, 0.26], [0.3, 0.32]], 10), "#8a7060", [0, 0, 0], [0, 0, 0], 1, 0, "stone");
	add(parts, post(0.28, 0.28, 0.035, 10), "#4a3a30", [0, 0.3, 0], [0, 0, 0], 1, 0, "stone");
	add(parts, ball(0.22, 7, 5), "#2c5f42", [-0.04, 0.46, 0.02], [0, 0, 0], [1.2, 0.7, 1], 0, "leaf");
	add(parts, ball(0.16, 7, 5), "#3f7f4c", [0.14, 0.52, 0.08], [0, 0, 0], 1, 0, "leaf");
	add(parts, ball(0.13, 6, 5), "#5a9a56", [-0.12, 0.56, -0.06], [0, 0, 0], 1, 0, "leaf");
	add(parts, ball(0.1, 6, 5), "#86b868", [0.04, 0.62, 0.04], [0, 0, 0], [1.1, 0.7, 1], 0, "leaf");
	add(parts, ball(0.045, 6, 5), "#c45a78", [0.12, 0.66, 0.1], [0, 0, 0], 1, 0, "leaf");
	add(parts, ball(0.04, 6, 5), "#d46a88", [-0.1, 0.62, 0.12], [0, 0, 0], 1, 0, "leaf");
	add(parts, ball(0.038, 6, 5), "#b84a68", [0.02, 0.68, -0.08], [0, 0, 0], 1, 0, "leaf");
	add(parts, thin(0.08, 0.02, 0.18), "#3f7f4c", [0.18, 0.4, 0.16], [0.4, 0.3, 0.2], 1, 0, "leaf");
	return parts;
}), 0.95);

export const bin = scanned("bin", mold(() => {
	const parts = [];
	add(parts, lathe([[0.15, 0], [0.19, 0.04], [0.21, 0.52], [0.19, 0.6]], 10), "#3a4a42", [0, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.22, 0.22, 0.045, 10), "#2a322e", [0, 0.62, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.07, 0.035, 0.1, 0.012), "#2a322e", [0, 0.66, 0.07], [0, 0, 0], 1, 0, "metal");
	add(parts, ring(0.17, 0.011, Math.PI * 2, 10, 4), "#2a322e", [0, 0.28, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.18, 0.04), "#2a322e", [0.18, 0.42, 0], [0, 0, 0], 1, 0, "metal");
	return parts;
}), 0.9);

export const bollard = mold(() => [
	[lathe([[0.08, 0], [0.1, 0.04], [0.09, 0.52], [0.07, 0.6], [0.035, 0.64]], 8), "#3a3e48", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
	[ring(0.082, 0.011, Math.PI * 2, 8, 4), "#c8b070", [0, 0.46, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
	[lathe([[0.09, 0], [0.1, 0.03], [0.08, 0.05]], 8), "#2a2e38", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
]);

export { bicycle, car, microbus, scooter, tuktuk } from "./vehicles.js";

/** The cart of a koshary seller: painted panels, brass rails, a glass case with the pots, and an awning. */
export const koshary = mold(() => {
	const parts = [];
	const [red, deep, cream, blue, brass, wood] = ["#b8452f", "#7d2a26", "#efe0c2", "#2f6f8a", "#d0a040", "#5a4030"];
	add(parts, brick(1.32, 0.5, 0.66, 0.03), red, [0, 0.68, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, brick(1.4, 0.05, 0.74, 0.02), deep, [0, 0.42, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, brick(1.42, 0.045, 0.76, 0.02), cream, [0, 0.94, 0], [0, 0, 0], 1, 0, "enamel");
	// Three painted fields in front and behind, a diamond in each, and one at both ends.
	const field = (w, at, turn, inner) => {
		const [x, y, z] = at;
		const out = Math.sin(turn);
		const front = Math.cos(turn);
		const lay = (geo, tone, lift, spin = 0) => add(parts, geo, tone, [x + out * lift, y, z + front * lift], [0, turn, spin], 1, 0, "enamel");
		lay(thin(w, 0.36, 0.012), cream, 0.004);
		lay(thin(w - 0.05, 0.31, 0.012), inner, 0.009);
		lay(thin(0.15, 0.15, 0.012), brass, 0.014, Math.PI / 4);
		lay(thin(0.09, 0.09, 0.012), inner === blue ? red : blue, 0.019, Math.PI / 4);
	};
	for (const s of [0, 1]) for (const [i, x] of [-0.43, 0, 0.43].entries()) field(0.38, [x, 0.68, s ? -0.33 : 0.33], s * Math.PI, i === 1 ? blue : deep);
	for (const s of [-1, 1]) field(0.5, [s * 0.66, 0.68, 0], (s * Math.PI) / 2, blue);
	// Two large wheels on one axle, and two legs to stand on.
	add(parts, post(0.022, 0.022, 1.62, 8), "#59616f", [0, 0.31, -0.06], [0, 0, Math.PI / 2], 1, 0, "metal");
	for (const x of [-0.78, 0.78]) {
		add(parts, ring(0.27, 0.022, Math.PI * 2, 22, 6), deep, [x, 0.31, -0.06], [0, Math.PI / 2, 0], 1, 0, "wood");
		add(parts, ring(0.295, 0.012, Math.PI * 2, 22, 5), "#4b5264", [x, 0.31, -0.06], [0, Math.PI / 2, 0], 1, 0, "metal");
		for (let i = 0; i < 5; i++) add(parts, thin(0.022, 0.54, 0.028), cream, [x, 0.31, -0.06], [(i / 5) * Math.PI, 0, 0], 1, 0, "enamel");
		add(parts, post(0.05, 0.05, 0.08, 12), brass, [x, 0.31, -0.06], [0, 0, Math.PI / 2], 1, 0, "metal");
		add(parts, thin(0.04, 0.4, 0.04), wood, [x * 0.72, 0.2, 0.26], [0, 0, 0], 1, 0, "wood");
	}
	// The case: brass corners, glass at the back and the sides, open to the customers.
	for (const x of [-0.58, 0.58]) for (const z of [-0.26, 0.24]) add(parts, post(0.014, 0.014, z < 0 ? 0.84 : 0.76, 8), brass, [x, z < 0 ? 1.38 : 1.34, z], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.14, 0.34, 0.012), "#a9cfd2", [0, 1.16, -0.26], [0, 0, 0], 1, 0, "glass");
	for (const x of [-0.58, 0.58]) add(parts, thin(0.012, 0.34, 0.48), "#a9cfd2", [x, 1.16, -0.01], [0, 0, 0], 1, 0, "glass");
	add(parts, thin(1.2, 0.028, 0.54), cream, [0, 1.35, -0.01], [0, 0, 0], 1, 0, "enamel");
	add(parts, post(0.012, 0.012, 1.16, 8), brass, [0, 1.07, 0.25], [0, 0, Math.PI / 2], 1, 0, "metal");
	// Rice, lentils and pasta in wide steel bowls, onions and sauce next to them.
	for (const [i, x] of [-0.4, -0.08, 0.24].entries()) {
		add(parts, lathe([[0.001, 0], [0.09, 0], [0.145, 0.09], [0.155, 0.095], [0.14, 0.1], [0.001, 0.1]], 16), "#aab2bc", [x, 0.965, 0.04], [0, 0, 0], 1, 0, "metal");
		add(parts, ball(0.13, 12, 8), ["#f1ead8", "#7a4f2a", "#e2b45c"][i], [x, 1.055, 0.04], [0, 0, 0], [1, 0.62, 1], 0, "grass");
		for (let k = 0; k < 5; k++) add(parts, pill(0.012, 0.03, 6), ["#fffaf0", "#94602f", "#f0c878"][i], [x + Math.cos(k * 2.4) * 0.06, 1.125 - (k % 2) * 0.012, 0.04 + Math.sin(k * 2.4) * 0.06], [1.2, k, 0.4], 1, 0, "plastic");
	}
	add(parts, lathe([[0.001, 0], [0.1, 0], [0.115, 0.04], [0.115, 0.17], [0.125, 0.175], [0.125, 0.185], [0.02, 0.215], [0.02, 0.24], [0.001, 0.245]], 16), "#8f98a5", [-0.24, 0.965, -0.115], [0, 0, 0], 1, 0, "metal");
	for (const [i, tone] of ["#c43a22", "#e6c24a"].entries()) {
		add(parts, lathe([[0.001, 0], [0.028, 0], [0.03, 0.1], [0.012, 0.14], [0.012, 0.165], [0.001, 0.165]], 10), tone, [0.46 + i * 0.07, 0.965, 0.1 - i * 0.06], [0, 0, 0], 1, 0, "plastic");
	}
	for (let i = 0; i < 6; i++) add(parts, lathe([[0.001, 0], [0.045, 0], [0.066, 0.035], [0.06, 0.035], [0.001, 0.008]], 12), "#dfe4ea", [0.45, 0.965 + i * 0.012, -0.15], [0, 0, 0], 1, 0, "metal");
	// A striped awning with a waved edge, and three lamps under it.
	for (let i = 0; i < 8; i++) {
		const x = -0.63 + i * 0.18;
		const tone = i % 2 ? cream : red;
		add(parts, thin(0.18, 0.02, 0.92), tone, [x, 1.76, 0.02], [0.2, 0, 0], 1, 0, "cloth");
		add(parts, thin(0.18, 0.08, 0.018), tone, [x, 1.64, 0.476], [0, 0, 0], 1, 0, "cloth");
		add(parts, post(0.09, 0.09, 0.018, 14), tone, [x, 1.605, 0.476], [Math.PI / 2, 0, 0], [1, 1, 0.62], 0, "cloth");
	}
	for (const x of [-0.36, 0, 0.36]) {
		add(parts, post(0.004, 0.004, 0.14, 4), "#2a2f3a", [x, 1.62, 0.2], [0, 0, 0], 1, 0, "metal");
		add(parts, ball(0.032, 10, 8), "#ffd48a", [x, 1.53, 0.2], [0, 0, 0], 1, 1.8, "glass");
	}
	// Two shafts to push it with.
	for (const z of [-0.2, 0.2]) add(parts, post(0.02, 0.024, 0.46, 8), wood, [0.86, 0.86, z], [0, 0, -1.35], 1, 0, "wood");
	add(parts, post(0.02, 0.02, 0.44, 8), brass, [1.07, 0.91, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	return parts;
});

export const newsstand = mold(() => {
	const parts = [];
	add(parts, brick(0.94, 1.08, 0.5, 0.025), "#3a5a48", [0, 0.66, -0.02], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.9, 0.04, 0.46), "#2a3e34", [0, 1.22, -0.02], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(1.14, 0.05, 0.8, 0.018), "#2a3e34", [0, 1.34, 0.12], [-0.28, 0, 0], 1, 0, "wood");
	for (let i = 0; i < 7; i++) add(parts, thin(0.15, 0.02, 0.72), i % 2 ? "#e8dcc4" : "#8a3040", [-0.45 + i * 0.15, 1.26, 0.28], [-0.42, 0, 0], 1, 0, "cloth");
	add(parts, thin(1.08, 0.16, 0.03), "#8a3040", [0, 1.16, 0.46], [-0.5, 0, 0], 1, 0, "cloth");
	add(parts, thin(0.78, 0.05, 0.16), "#6a4a32", [0, 0.78, 0.28], [0, 0, 0], 1, 0, "wood");
	const papers = ["#d8d0c0", "#8a3040", "#3a5a78", "#c4a060", "#e8e0d0", "#6a3040"];
	for (let row = 0; row < 3; row++) {
		for (let col = 0; col < 4; col++) {
			const x = -0.3 + col * 0.2;
			const y = 0.98 - row * 0.2;
			add(parts, thin(0.16, 0.18, 0.012), papers[(row + col) % 6], [x, y, 0.26], [0.08, 0, (col - 1.5) * 0.04], 1, 0, "paper");
			add(parts, thin(0.04, 0.02, 0.02), "#8a8680", [x, y + 0.08, 0.28], [0, 0, 0], 1, 0, "metal");
		}
	}
	const covers = ["#c45a42", "#3a5a78", "#c4a060", "#8a3040", "#2c5f42", "#e8dcc4"];
	for (let row = 0; row < 2; row++) {
		const y = 0.4 - row * 0.16;
		add(parts, thin(0.74, 0.014, 0.014), "#8a8680", [0, y + 0.07, 0.255], [0, 0, 0], 1, 0, "metal");
		for (let col = 0; col < 5; col++) {
			const x = -0.28 + col * 0.14;
			add(parts, thin(0.12, 0.14, 0.01), covers[(row * 2 + col) % 6], [x, y, 0.262], [0.08, 0, 0], 1, 0, "paper");
			add(parts, thin(0.024, 0.014, 0.014), "#8a8680", [x, y + 0.062, 0.272], [0, 0, 0], 1, 0, "metal");
		}
	}
	add(parts, post(0.028, 0.032, 0.12, 6), "#3a3e48", [-0.32, 0.06, 0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.028, 0.032, 0.12, 6), "#3a3e48", [0.32, 0.06, 0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.7, 0.04), "#3a5a48", [-0.44, 0.95, 0.2], [0.15, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.7, 0.04), "#3a5a48", [0.44, 0.95, 0.2], [-0.15, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.12, 0.01), "#e8e0d0", [0.28, 0.82, 0.3], [0.1, 0, 0.08], 1, 0, "paper");
	add(parts, thin(0.16, 0.2, 0.012), "#d8d0c0", [-0.34, 0.9, 0.3], [0.12, 0.08, 0.1], 1, 0, "paper");
	add(parts, thin(0.14, 0.18, 0.012), "#3a5a78", [0.08, 0.86, 0.31], [0.08, -0.06, -0.08], 1, 0, "paper");
	add(parts, brick(0.22, 0.04, 0.16, 0.01), "#c8c0b0", [-0.18, 0.82, 0.3], [0, 0.1, 0], 1, 0, "paper");
	add(parts, lathe([[0.03, 0], [0.035, 0.01], [0.03, 0.03]], 6), "#8a8680", [0.22, 0.82, 0.3], [0, 0, 0], 1, 0, "metal");
	return parts;
});

function crate(parts, x, y, z, w, h, d, turn, tone) {
	const dark = mix(tone, "#3a2a20", 0.2);
	const spin = new Euler(...turn);
	const put = (geo, color, lx, ly, lz) => {
		const p = new Vector3(lx, ly, lz).applyEuler(spin);
		add(parts, geo, color, [x + p.x, y + p.y, z + p.z], turn, 1, 0, "wood");
	};
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(thin(0.03, h, 0.03), dark, sx * (w / 2 - 0.02), 0, sz * (d / 2 - 0.02));
	for (let i = 0; i < 3; i++) {
		const yy = -h / 2 + 0.05 + i * ((h - 0.08) / 2);
		put(thin(w - 0.04, 0.035, 0.018), tone, 0, yy, d / 2);
		put(thin(w - 0.04, 0.035, 0.018), tone, 0, yy, -d / 2);
		put(thin(0.018, 0.035, d - 0.04), tone, w / 2, yy, 0);
		put(thin(0.018, 0.035, d - 0.04), tone, -w / 2, yy, 0);
	}
	put(thin(w - 0.06, 0.02, d - 0.06), dark, 0, -h / 2 + 0.02, 0);
}

export const crates = mold(() => {
	const parts = [];
	crate(parts, 0, 0.14, 0, 0.42, 0.26, 0.32, [0, 0.1, 0], "#8a6248");
	crate(parts, 0.06, 0.4, 0.03, 0.4, 0.24, 0.3, [0, -0.12, 0], "#7a563c");
	crate(parts, -0.04, 0.64, -0.02, 0.36, 0.22, 0.28, [0, 0.16, 0], "#8a6248");
	crate(parts, 0.4, 0.12, 0.22, 0.34, 0.22, 0.26, [0, 0.35, 0], "#7a563c");
	for (let i = 0; i < 6; i++) {
		const x = -0.12 + (i % 3) * 0.08;
		const z = -0.06 + Math.floor(i / 3) * 0.08;
		add(parts, ball(0.036, 6, 5), i % 2 ? "#d47830" : "#c86828", [x, 0.59, z], [0, 0, 0], 1, 0, "leaf");
		add(parts, thin(0.026, 0.008, 0.016), "#3f7f4c", [x + 0.016, 0.624, z], [0.4, i, 0.2], 1, 0, "leaf");
	}
	add(parts, lathe([[0.026, 0], [0.034, 0.018], [0.03, 0.13], [0.016, 0.15]], 7), "#3a6a48", [-0.06, 0.04, 0.02], [0, 0.1, 0], 1, 0, "glass");
	add(parts, lathe([[0.024, 0], [0.032, 0.018], [0.028, 0.12]], 7), "#3a5a78", [0.06, 0.04, -0.02], [0, 0.1, 0], 1, 0, "glass");
	return parts;
});

export const ahwa = scanned("cafe", mold(() => {
	const parts = [];
	add(parts, lathe([[0.26, 0], [0.3, 0.025], [0.28, 0.05], [0.055, 0.07], [0.048, 0.7], [0.2, 0.72], [0.23, 0.76]], 12), "#c8a060", [0, 0, 0], [0, 0, 0], 1, 0, "gold");
	for (const [x, z, ry] of [[-0.58, 0.12, 0.45], [0.52, -0.18, -0.55]]) {
		add(parts, lathe([[0.16, 0], [0.18, 0.02], [0.17, 0.04]], 8), "#c4a070", [x, 0.44, z], [0, ry, 0], 1, 0, "wood");
		add(parts, ring(0.17, 0.016, Math.PI * 1.15, 8, 4), "#b89460", [x, 0.62, z], [0.15, ry, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.42, 0.03), "#8a6248", [x - 0.12, 0.22, z - 0.1], [0, ry, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.42, 0.03), "#8a6248", [x + 0.12, 0.22, z + 0.08], [0, ry, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.42, 0.03), "#8a6248", [x - 0.1, 0.22, z + 0.12], [0, ry, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.28, 0.03), "#b89460", [x, 0.7, z - 0.16], [0.2, ry, 0], 1, 0, "wood");
		add(parts, thin(0.28, 0.025, 0.025), "#b89460", [x, 0.82, z - 0.16], [0.1, ry, 0], 1, 0, "wood");
	}
	add(parts, lathe([[0.022, 0], [0.032, 0.018], [0.028, 0.075]], 7), "#e8e0d0", [-0.08, 0.78, 0.05], [0, 0, 0], 1, 0, "glass");
	add(parts, lathe([[0.022, 0], [0.032, 0.018], [0.028, 0.075]], 7), "#e8e0d0", [0.1, 0.78, -0.04], [0, 0, 0], 1, 0, "glass");
	add(parts, lathe([[0.035, 0], [0.045, 0.018], [0.04, 0.09]], 7), "#8a8680", [0.02, 0.78, 0.12], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.02, 0], [0.028, 0.015], [0.018, 0.04]], 7), "#c8a060", [0.02, 0.88, 0.12], [0, 0, 0], 1, 0, "gold");
	return parts;
}), 1.05);

export const pole = mold(() => {
	const parts = [];
	add(parts, post(0.075, 0.11, 5.2, 8), "#5a4a3c", [0, 2.6, 0], [0.02, 0, 0.03], 1, 0, "wood");
	add(parts, brick(1.35, 0.07, 0.07, 0.018), "#5a4a3c", [0, 4.7, 0], [0, 0.1, 0.04], 1, 0, "wood");
	add(parts, brick(0.07, 0.07, 0.85, 0.018), "#5a4a3c", [0.1, 4.35, 0], [0.05, 0.2, 0], 1, 0, "wood");
	add(parts, ball(0.045, 6, 5), "#c8c4bc", [-0.55, 4.7, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, ball(0.045, 6, 5), "#c8c4bc", [0.55, 4.68, 0.04], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(1.8, 0.012, 0.012), "#2a2e38", [0.7, 4.52, 0.1], [0.08, 0.15, 0.1], 1, 0, "rubber");
	add(parts, thin(1.6, 0.012, 0.012), "#2a2e38", [-0.5, 4.38, -0.05], [-0.06, -0.2, -0.08], 1, 0, "rubber");
	add(parts, thin(0.04, 0.5, 0.04), "#5a4a3c", [0.08, 4.5, 0.02], [0, 0, 0], 1, 0, "wood");
	return parts;
});

/** It carries the wires, see lines() in index.js. */
export const wirePole = scanned("pole", mold(() => [
	[post(0.09, 0.13, 6.1, 8), "#5a4a3c", [0, 3.05, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(1.2, 0.09, 0.09, 0.018), "#5a4a3c", [0, 5.6, 0], [0, 0, 0], 1, 0, "wood"],
]));

export const bulbs = mold(() => {
	const parts = [];
	for (let i = 0; i < 13; i++) {
		const t = i / 12;
		const x = -4.4 + t * 8.8;
		const y = 5.6 - Math.sin(t * Math.PI) * 0.48;
		if (i < 12) {
			const t2 = (i + 1) / 12;
			const x2 = -4.4 + t2 * 8.8;
			const y2 = 5.6 - Math.sin(t2 * Math.PI) * 0.48;
			add(parts, thin(0.016, 0.016, Math.hypot(x2 - x, y2 - y) + 0.02), "#2a2e38", [(x + x2) / 2, (y + y2) / 2 + 0.06, 0], [Math.atan2(y2 - y, x2 - x), Math.PI / 2, 0], 1, 0, "rubber");
		}
		add(parts, ball(0.042, 6, 5), "#ffb870", [x, y, 0], [0, 0, 0], 1, 1.65, "glass");
		add(parts, thin(0.012, 0.08, 0.012), "#2a2e38", [x, y + 0.06, 0], [0, 0, 0], 1, 0, "rubber");
	}
	return parts;
});

export const awning = mold(() => {
	const parts = [];
	for (let i = 0; i < 6; i++) add(parts, thin(0.26, 0.02, 0.88), i % 2 ? "#e8dcc4" : "#6a3040", [-0.65 + i * 0.26, 2.28, 0.38], [-0.5, 0, 0], 1, 0, "cloth");
	add(parts, brick(1.7, 0.05, 0.07, 0.018), "#5a4030", [0, 2.5, 0], [0, 0, 0], 1, 0, "wood");
	return parts;
});

export const foldSign = mold(() => {
	const parts = [];
	const lean = 0.26;
	const h = 0.7;
	const cy = (h / 2) * Math.cos(lean);
	const cz = (h / 2) * Math.sin(lean);
	const top = h * Math.cos(lean);
	const put = (side, geo, color, lx, ly, lz, finish = "wood") => {
		const turn = [-side * lean, 0, 0];
		const p = new Vector3(lx, ly, lz).applyEuler(new Euler(...turn));
		add(parts, geo, color, [p.x, cy + p.y, side * cz + p.z], turn, 1, 0, finish);
	};
	for (const side of [-1, 1]) {
		put(side, brick(0.44, h, 0.028, 0.012), "#3a2a20", 0, 0, 0);
		put(side, thin(0.34, 0.5, 0.012), "#2a2e28", 0, 0.02, side * 0.02, "wood");
		put(side, thin(0.4, 0.028, 0.018), "#5a4030", 0, 0.28, side * 0.024);
		put(side, thin(0.4, 0.028, 0.018), "#5a4030", 0, -0.26, side * 0.024);
		put(side, thin(0.028, 0.56, 0.018), "#5a4030", -0.186, 0.01, side * 0.024);
		put(side, thin(0.028, 0.56, 0.018), "#5a4030", 0.186, 0.01, side * 0.024);
	}
	put(1, thin(0.09, 0.07, 0.008), "#e8e0d0", 0, 0.02, 0.03, "paper");
	put(1, ring(0.026, 0.006, Math.PI, 8, 4), "#e8e0d0", 0.05, 0.03, 0.03, "paper");
	put(1, thin(0.16, 0.01, 0.008), "#e8e0d0", 0, -0.14, 0.03, "paper");
	put(1, thin(0.12, 0.01, 0.008), "#e8e0d0", 0, -0.18, 0.03, "paper");
	add(parts, thin(0.05, 0.045, 0.05), "#3a3e48", [-0.16, top - 0.01, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.05, 0.045, 0.05), "#3a3e48", [0.16, top - 0.01, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.38, 0.018, 0.018), "#5a5e66", [0, top, 0], [0, 0, 0], 1, 0, "metal");
	const reach = Math.tan(lean) * (top - 0.22);
	for (let i = 0; i < 8; i++) {
		const t = i / 7;
		const z = -reach + t * reach * 2;
		const sag = Math.sin(t * Math.PI) * 0.035;
		add(parts, ring(0.02, 0.0045, Math.PI * 2, 7, 4), "#8a8680", [0, 0.22 - sag, z], [0, Math.PI / 2, 0], 1, 0, "metal");
	}
	add(parts, thin(0.028, 0.028, 0.028), "#3a3e48", [0, 0.22, reach], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.028, 0.028, 0.028), "#3a3e48", [0, 0.22, -reach], [0, 0, 0], 1, 0, "metal");
	return parts;
});

export const hydrant = scanned("hydrant", mold(() => [
	[lathe([[0.1, 0], [0.12, 0.04], [0.1, 0.26], [0.075, 0.4], [0.095, 0.46]], 8), "#8a3030", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	[post(0.035, 0.035, 0.14, 6), "#8a3030", [0.12, 0.26, 0], [0, 0, Math.PI / 2], 1, 0, "enamel"],
	[post(0.035, 0.035, 0.14, 6), "#8a3030", [-0.12, 0.26, 0], [0, 0, Math.PI / 2], 1, 0, "enamel"],
	[post(0.03, 0.03, 0.1, 6), "#6a2424", [0, 0.38, 0.1], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
	[dome(0.075), "#6a2424", [0, 0.48, 0], [0, 0, 0], 1, 0, "enamel"],
	[ring(0.08, 0.012, Math.PI * 2, 8, 4), "#c8b070", [0, 0.18, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
]), 0.9);

export const postbox = mold(() => [
	[brick(0.36, 0.62, 0.3, 0.035), "#8a3030", [0, 0.72, 0], [0, 0, 0], 1, 0, "enamel"],
	[brick(0.4, 0.1, 0.34, 0.03), "#6a2424", [0, 1.06, 0], [0.15, 0, 0], 1, 0, "enamel"],
	[brick(0.2, 0.035, 0.035, 0.01), "#1a1e24", [0, 0.86, 0.15], [0, 0, 0], 1, 0, "metal"],
	[post(0.045, 0.055, 0.38, 8), "#3a3e48", [0, 0.19, 0], [0, 0, 0], 1, 0, "metal"],
	[lathe([[0.08, 0], [0.1, 0.03], [0.08, 0.05]], 8), "#2a2e38", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
]);

export const catSit = mold(() => {
	const fur = "#c4a070";
	return [
		[ball(0.13, 7, 5), fur, [0, 0.15, -0.02], [0, 0, 0], [0.95, 0.82, 1.2], 0, "fur"],
		[ball(0.09, 7, 5), fur, [0, 0.3, 0.12], [0.15, 0, 0], 1, 0, "fur"],
		[ball(0.05, 6, 5), mix(fur, "#e8d8b0", 0.25), [0, 0.26, 0.2], [0, 0, 0], [1.1, 0.7, 0.8], 0, "fur"],
		[cone(0.032, 0.08, 5), fur, [-0.05, 0.4, 0.1], [0.1, 0, 0.28], 1, 0, "fur"],
		[cone(0.032, 0.08, 5), fur, [0.05, 0.4, 0.1], [0.1, 0, -0.28], 1, 0, "fur"],
		[pill(0.028, 0.1, 5), fur, [-0.06, 0.08, 0.12], [1.2, 0, 0], 1, 0, "fur"],
		[pill(0.028, 0.1, 5), fur, [0.06, 0.08, 0.12], [1.2, 0, 0], 1, 0, "fur"],
		[pill(0.02, 0.22, 5), fur, [0.1, 0.16, -0.14], [0.7, 0.5, 0], 1, 0, "fur"],
		[ball(0.014, 6, 4), "#2a2420", [-0.03, 0.32, 0.2], [0, 0, 0], 1, 0, "plastic"],
		[ball(0.014, 6, 4), "#2a2420", [0.03, 0.32, 0.2], [0, 0, 0], 1, 0, "plastic"],
		[ball(0.01, 5, 4), "#c47a6a", [0, 0.28, 0.22], [0, 0, 0], 1, 0, "skin"],
	];
});

export const catSleep = mold(() => [
	[ball(0.14, 7, 5), "#8a7060", [0, 0.08, 0], [0, 0.35, 0], [1.35, 0.48, 0.82], 0, "fur"],
	[ball(0.08, 7, 5), "#8a7060", [0.16, 0.1, 0.07], [0.1, 0.45, 0], 1, 0, "fur"],
	[ball(0.04, 6, 4), mix("#8a7060", "#e8d8b0", 0.2), [0.22, 0.08, 0.1], [0, 0.45, 0], [1.1, 0.6, 0.8], 0, "fur"],
	[cone(0.028, 0.06, 5), "#8a7060", [0.18, 0.17, 0.08], [0.3, 0.45, 0.2], 1, 0, "fur"],
	[cone(0.028, 0.06, 5), "#8a7060", [0.13, 0.17, 0.12], [0.2, 0.45, -0.15], 1, 0, "fur"],
	[pill(0.016, 0.2, 5), "#8a7060", [-0.16, 0.06, -0.04], [0.15, 1.15, 0], 1, 0, "fur"],
	[pill(0.022, 0.08, 5), "#8a7060", [0.08, 0.05, 0.1], [1.3, 0.4, 0], 1, 0, "fur"],
]);

export const weed = mold(() => {
	const parts = [];
	const blades = [
		[0.0, 0.0, 0.18, 0.09],
		[0.02, 0.012, -0.35, 0.07],
		[-0.018, 0.01, 0.55, 0.08],
		[0.01, -0.018, -0.7, 0.062],
		[-0.012, -0.014, 0.9, 0.068],
	];
	for (const [x, z, lean, h] of blades) {
		add(parts, thin(0.012, h, 0.005), lean > 0 ? "#3d4a28" : "#465230", [x, h / 2, z], [lean * 0.35, lean, lean * 0.2], 1, 0, "leaf");
	}
	return parts;
});

export const rack = mold(() => {
	const parts = [];
	add(parts, thin(1.35, 0.035, 0.035), "#3a3e48", [0, 0.34, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.35, 0.035, 0.035), "#3a3e48", [0, 0.08, 0], [0, 0, 0], 1, 0, "metal");
	for (const x of [-0.58, -0.18, 0.22, 0.58]) {
		add(parts, thin(0.035, 0.38, 0.32), "#3a3e48", [x, 0.2, 0], [0, 0, 0], 1, 0, "metal");
		add(parts, post(0.025, 0.03, 0.06, 5), "#3a3e48", [x, 0.03, 0.14], [0, 0, 0], 1, 0, "metal");
	}
	return parts;
});
