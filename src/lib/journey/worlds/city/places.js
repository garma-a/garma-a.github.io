import { BufferAttribute, BufferGeometry } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, lathe, mold, post, ring, scanned } from "../mold.js";
import { sprig } from "../things/trees.js";

/* Things that belong to one district: a checkpoint, a harbour, a cinema, a garden, Aswan, a roof. */

const add = (parts, geo, color, at, turn = [0, 0, 0], scale = 1, glow = 0, finish = "plaster") => {
	parts.push([geo, color, at, turn, scale, glow, finish]);
};
const thins = new Map();
const thin = (w, h, d) => {
	const key = `${w} ${h} ${d}`;
	if (!thins.has(key)) thins.set(key, brick(w, h, d, 0.011));
	return thins.get(key);
};

const sheets = new Map();
function corrugate(length, height, ribs, face = "side", amp = 0.042) {
	const key = `${length} ${height} ${ribs} ${face} ${amp}`;
	if (sheets.has(key)) return sheets.get(key);
	const pitch = length / ribs;
	const profile = [];
	for (let i = 0; i < ribs; i++) {
		const x0 = -length / 2 + i * pitch;
		profile.push([x0, 0], [x0 + pitch * 0.22, amp], [x0 + pitch * 0.5, amp], [x0 + pitch * 0.78, 0]);
	}
	profile.push([length / 2, 0]);
	const pos = [];
	const nor = [];
	const idx = [];
	const y0 = -height / 2;
	const y1 = height / 2;
	for (let i = 0; i < profile.length; i++) {
		const [x, z] = profile[i];
		const prev = profile[Math.max(0, i - 1)];
		const next = profile[Math.min(profile.length - 1, i + 1)];
		const dx = next[0] - prev[0];
		const dz = next[1] - prev[1];
		const len = Math.hypot(dx, dz) || 1;
		const nx = -dz / len;
		const nz = dx / len;
		pos.push(x, y0, z, x, y1, z);
		nor.push(nx, 0, nz, nx, 0, nz);
	}
	for (let i = 0; i < profile.length - 1; i++) {
		const a = i * 2;
		idx.push(a, a + 2, a + 3, a, a + 3, a + 1);
	}
	const geo = new BufferGeometry();
	geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
	geo.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
	geo.setIndex(idx);
	if (face === "side") geo.rotateY(Math.PI / 2);
	if (face === "roof") geo.rotateX(-Math.PI / 2);
	if (face === "cross") {
		geo.rotateX(-Math.PI / 2);
		geo.rotateY(Math.PI / 2);
	}
	sheets.set(key, geo);
	return geo;
}

export const barrier = mold(() => {
	const parts = [];
	add(parts, lathe([[0.08, 0], [0.1, 0.04], [0.07, 0.08]], 8), "#3a3e48", [-0.95, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.08, 0], [0.1, 0.04], [0.07, 0.08]], 8), "#3a3e48", [0.95, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.045, 0.055, 1.05, 7), "#c8c4bc", [-0.95, 0.55, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.045, 0.055, 1.05, 7), "#c8c4bc", [0.95, 0.55, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(2.05, 0.09, 0.07, 0.018), "#c45a42", [0, 0.95, 0], [0, 0, 0.06], 1, 0, "enamel");
	add(parts, thin(0.38, 0.09, 0.075), "#e8e0d0", [-0.5, 0.95, 0.01], [0, 0, 0.06], 1, 0, "enamel");
	add(parts, thin(0.38, 0.09, 0.075), "#e8e0d0", [0.5, 0.95, 0.01], [0, 0, 0.06], 1, 0, "enamel");
	add(parts, ball(0.04, 6, 5), "#ffb870", [0.95, 1.12, 0], [0, 0, 0], 1, 1.2, "glass");
	return parts;
});

export const guardHut = mold(() => {
	const parts = [];
	const wall = "#6a6fa8";
	const trim = "#c8b090";
	const wood = "#5a3a28";
	const dark = mix(wood, "#2a1810", 0.28);
	const board = mix(wall, "#3a4078", 0.28);
	const wx = -0.34;
	add(parts, brick(1.7, 0.12, 1.6, 0.02), "#8a8680", [0, 0.06, 0], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(1.52, 1.88, 0.08), wall, [0, 1.06, -0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.08, 1.88, 1.36), wall, [-0.72, 1.06, 0], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.08, 1.88, 1.36), wall, [0.72, 1.06, 0], [0, 0, 0], 1, 0, "plaster");
	for (const y of [0.46, 0.82, 1.18, 1.54, 1.88]) {
		add(parts, thin(1.42, 0.032, 0.018), board, [0, y, -0.73], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.018, 0.032, 1.26), board, [-0.77, y, 0], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.018, 0.032, 1.26), board, [0.77, y, 0], [0, 0, 0], 1, 0, "wood");
	}
	add(parts, thin(1.48, 0.08, 0.028), trim, [0, 0.2, -0.735], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.028, 0.08, 1.32), trim, [-0.775, 0.2, 0], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.028, 0.08, 1.32), trim, [0.775, 0.2, 0], [0, 0, 0], 1, 0, "wood");
	for (const x of [-0.76, 0.76]) for (const z of [-0.72, 0.72]) {
		add(parts, thin(0.07, 1.9, 0.07), trim, [x, 1.07, z], [0, 0, 0], 1, 0, "wood");
	}
	add(parts, thin(0.04, 0.42, 0.38), trim, [0.76, 1.42, -0.12], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.016, 0.34, 0.3), "#9ec4d0", [0.78, 1.42, -0.12], [0, 0, 0], 1, 0, "glass");
	add(parts, thin(1.52, 0.36, 0.08), wall, [0, 0.3, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(1.52, 0.28, 0.08), wall, [0, 1.86, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.22, 1.18, 0.08), wall, [-0.65, 1.12, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.16, 1.18, 0.08), wall, [0.06, 1.12, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.2, 0.52, 0.08), wall, [0.66, 1.46, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.56, 0.34, 0.08), wall, [0.44, 1.58, 0.68], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(1.48, 0.08, 0.028), trim, [0, 0.2, 0.735], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.7, 0.08, 0.08), trim, [wx, 1.72, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.7, 0.08, 0.08), trim, [wx, 1.08, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.08, 0.72, 0.08), trim, [wx - 0.31, 1.4, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.08, 0.72, 0.08), trim, [wx + 0.31, 1.4, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.54, 0.56, 0.016), "#9ec4d0", [wx, 1.4, 0.74], [0, 0, 0], 1, 0, "glass");
	add(parts, thin(0.025, 0.56, 0.02), trim, [wx, 1.4, 0.755], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.54, 0.025, 0.02), trim, [wx, 1.4, 0.755], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.78, 0.05, 0.14), trim, [wx, 1.02, 0.78], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.5, 0.3, 0.028), mix(wall, "#1a1830", 0.42), [wx, 0.78, 0.695], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(0.58, 0.04, 0.04), trim, [wx, 0.95, 0.74], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.58, 0.04, 0.04), trim, [wx, 0.61, 0.74], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.38, 0.04), trim, [wx - 0.27, 0.78, 0.74], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.38, 0.04), trim, [wx + 0.27, 0.78, 0.74], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.58, 0.08, 0.08), trim, [0.44, 1.42, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.08, 1.28, 0.08), trim, [0.18, 0.78, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.08, 1.28, 0.08), trim, [0.7, 0.78, 0.73], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.48, 1.3, 0.04), wood, [0.44, 0.77, 0.75], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.42, 0.018), dark, [0.34, 1.02, 0.78], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.42, 0.018), dark, [0.54, 1.02, 0.78], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.38, 0.018), dark, [0.34, 0.42, 0.78], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.38, 0.018), dark, [0.54, 0.42, 0.78], [0, 0, 0], 1, 0, "wood");
	add(parts, ball(0.02, 6, 4), "#c8b070", [0.62, 0.74, 0.79], [0, 0, 0], 1, 0, "gold");
	add(parts, thin(0.035, 0.08, 0.05), "#3a3e48", [0.2, 1.18, 0.76], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.035, 0.08, 0.05), "#3a3e48", [0.2, 0.38, 0.76], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(1.82, 0.08, 1.72, 0.018), "#2a3160", [0, 2.12, 0.02], [0.08, 0, 0], 1, 0, "metal");
	add(parts, thin(1.86, 0.05, 0.06), "#3a3e48", [0, 2.06, 0.88], [0.08, 0, 0], 1, 0, "metal");
	add(parts, thin(1.78, 0.04, 0.05), "#3a3e48", [0, 2.04, -0.82], [0.08, 0, 0], 1, 0, "metal");
	add(parts, post(0.016, 0.016, 0.28, 6), "#3a3e48", [0.82, 1.9, 0.86], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.014, 0.014, 1.72, 6), "#3a3e48", [0.82, 0.92, 0.86], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.14, 0.06, 0.1, 0.012), "#2a2e38", [-0.48, 1.96, 0.7], [0.4, 0, 0], 1, 0, "metal");
	add(parts, ball(0.034, 7, 5), "#ffe2b0", [-0.46, 1.88, 0.82], [0, 0, 0], 1, 1.55, "glass");
	add(parts, brick(0.22, 0.1, 0.12, 0.012), "#2a2e38", [wx, 1.1, 0.8], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.14, 0.05, 0.016), "#c45a42", [wx, 1.13, 0.87], [0, 0, 0], 1, 0.25, "enamel");
	add(parts, post(0.008, 0.008, 0.14, 5), "#8a8680", [wx + 0.1, 1.22, 0.84], [0.5, 0, 0], 1, 0, "metal");
	add(parts, ball(0.012, 5, 4), "#c8b070", [wx - 0.08, 1.12, 0.87], [0, 0, 0], 1, 0, "gold");
	add(parts, lathe([[0.14, 0], [0.15, 0.02], [0.14, 0.04]], 8), "#8a6248", [0.92, 0.46, 0.55], [0, 0.3, 0], 1, 0, "wood");
	add(parts, post(0.02, 0.024, 0.42, 6), "#6a4a32", [0.92, 0.23, 0.55], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.26, 0.025, 0.04), "#6a4a32", [0.92, 0.08, 0.55], [0, 0.3, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.025, 0.26), "#6a4a32", [0.92, 0.08, 0.55], [0, 0.3, 0], 1, 0, "wood");
	return parts;
});

export const hedge = mold(() => [
	[brick(1.55, 0.62, 0.42, 0.08), "#2c5f42", [0, 0.36, 0], [0, 0, 0], 1, 0, "leaf"],
	[ball(0.26, 6, 5), "#3f7f4c", [-0.42, 0.66, 0.04], [0, 0, 0], [1.2, 0.68, 1], 0, "leaf"],
	[ball(0.22, 6, 5), "#5a9a56", [0.32, 0.64, -0.03], [0, 0, 0], 1, 0, "leaf"],
	[ball(0.16, 6, 5), "#86b868", [0.02, 0.72, 0.06], [0, 0, 0], [1.1, 0.6, 1], 0, "leaf"],
]);

export const container = mold(() => {
	const parts = [];
	const paint = "#c9774a";
	const dark = mix(paint, "#161a24", 0.22);
	const rust = mix(paint, "#6a3a22", 0.5);
	const steel = "#5a5e66";
	add(parts, thin(2.12, 0.08, 4.22), dark, [0, 0.04, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.02, 1.86, 4.06), dark, [0, 1.05, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, corrugate(4.16, 1.86, 9, "side"), paint, [-1.07, 1.05, 0], [0, Math.PI, 0], 1, 0, "enamel");
	add(parts, corrugate(4.16, 1.86, 9, "side"), paint, [1.07, 1.05, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, corrugate(2.02, 1.86, 6, "end"), paint, [0, 1.05, -2.1], [0, Math.PI, 0], 1, 0, "enamel");
	add(parts, thin(2.16, 0.06, 0.08), dark, [0, 2.0, 2.1], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.16, 0.06, 0.08), dark, [0, 2.0, -2.1], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.06, 4.2), dark, [-1.06, 2.0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.06, 4.2), dark, [1.06, 2.0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.12, 0.03, 4.12), dark, [0, 2.015, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, corrugate(4.12, 2.18, 11, "cross"), mix(paint, "#161a24", 0.08), [0, 2.03, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(2.16, 0.08, 4.26), rust, [0, 0.12, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.22, 0.18, 0.03), rust, [-0.62, 0.28, 2.16], [0, 0, 0.08], 1, 0, "metal");
	add(parts, thin(0.16, 0.12, 0.03), rust, [0.74, 0.24, -2.14], [0, 0, -0.1], 1, 0, "metal");
	add(parts, thin(0.03, 0.2, 0.55), rust, [-1.09, 0.26, 1.2], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.012, 0.14, 0.32), "#e8e0c8", [1.118, 1.38, -1.52], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.008, 0.018, 0.22), "#2a3160", [1.126, 1.41, -1.52], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.008, 0.012, 0.16), "#8a3030", [1.126, 1.35, -1.52], [0, 0, 0], 1, 0, "paper");
	for (const x of [-1.02, 1.02]) for (const z of [-2.08, 2.08]) for (const y of [0.1, 2.04]) {
		add(parts, thin(0.16, 0.14, 0.16), "#3a3e48", [x, y, z], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.055, 0.035, 0.055), "#1a1e24", [x, y + 0.02, z], [0, 0, 0], 1, 0, "metal");
	}
	for (const s of [-1, 1]) {
		add(parts, corrugate(0.96, 1.78, 5, "end"), paint, [s * 0.5, 1.05, 2.12], [0, 0, 0], 1, 0, "enamel");
		for (const bar of [-0.26, 0.26]) {
			add(parts, post(0.016, 0.016, 1.7, 6), steel, [s * 0.5 + bar, 1.06, 2.22], [0, 0, 0], 1, 0, "metal");
			add(parts, thin(0.05, 0.05, 0.045), steel, [s * 0.5 + bar, 1.84, 2.22], [0, 0, 0], 1, 0, "metal");
			add(parts, thin(0.05, 0.05, 0.045), steel, [s * 0.5 + bar, 0.28, 2.22], [0, 0, 0], 1, 0, "metal");
		}
		add(parts, thin(0.18, 0.035, 0.04), "#c8b070", [s * 0.38, 1.06, 2.24], [0, 0, 0], 1, 0, "gold");
		add(parts, ring(0.038, 0.008, Math.PI * 1.2, 8, 4), steel, [s * 0.16, 1.06, 2.24], [0, Math.PI / 2, 0.4], 1, 0, "metal");
		for (const y of [0.38, 1.06, 1.72]) add(parts, thin(0.05, 0.1, 0.055), steel, [s * 0.98, y, 2.18], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(2.08, 0.07, 0.05), dark, [0, 1.98, 2.14], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.08, 0.06, 0.05), rust, [0, 0.2, 2.14], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.52, 0.18, 0.018, 0.006), "#e8e0c8", [0.48, 1.58, 2.2], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.34, 0.03, 0.01), "#2a3160", [0.48, 1.61, 2.22], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.22, 0.018, 0.01), "#8a3030", [0.48, 1.53, 2.22], [0, 0, 0], 1, 0, "paper");
	return parts;
});

export const crane = mold(() => {
	const parts = [];
	const steel = "#c9774a";
	add(parts, brick(1.15, 0.18, 1.15, 0.03), "#22375a", [0, 0.09, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.32, 6.1, 0.32, 0.035), steel, [0, 3.15, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 5.8, 0.08), mix(steel, "#161a24", 0.2), [0.14, 3.1, 0.14], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.26, 0.26, 5.3, 0.025), steel, [0, 6.15, 1.55], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.2, 0.2, 2.1, 0.025), steel, [0, 6.15, -1.15], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.68, 0.48, 0.68, 0.035), "#345079", [0, 5.72, 0.18], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.28, 0.22, 0.04), "#ffd7a0", [0, 5.78, 0.54], [0, 0, 0], 1, 0.9, "glass");
	add(parts, brick(0.07, 0.035, 0.05, 0.008), "#2a2e38", [0.24, 5.98, 0.48], [0.25, 0, 0], 1, 0, "metal");
	add(parts, ball(0.026, 8, 6), "#ffe2b0", [0.24, 5.94, 0.56], [0, 0, 0], 1, 1.45, "glass");
	add(parts, thin(0.025, 1.55, 0.025), "#5a5e66", [0, 5.25, 3.35], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.26, 0.16, 0.26, 0.025), "#ff6a5c", [0, 4.4, 3.35], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.1, 0.06, 0.07, 0.01), "#2a2e38", [0, 6.28, 4.24], [0.35, 0, 0], 1, 0, "metal");
	add(parts, ball(0.032, 8, 6), "#ffe2b0", [0, 6.22, 4.34], [0, 0, 0], 1, 1.6, "glass");
	return parts;
});

export const drum = mold(() => [
	[post(0.27, 0.27, 0.68, 10), "#c9774a", [0, 0.34, 0], [0, 0, 0], 1, 0, "metal"],
	[ring(0.27, 0.018, Math.PI * 2, 10, 4), "#8a4a32", [0, 0.54, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[ring(0.27, 0.018, Math.PI * 2, 10, 4), "#8a4a32", [0, 0.16, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[post(0.24, 0.24, 0.03, 10), "#8a4a32", [0, 0.69, 0], [0, 0, 0], 1, 0, "metal"],
]);

export const marquee = mold(() => {
	const parts = [];
	const iron = "#173a47";
	add(parts, brick(3.22, 0.62, 0.28, 0.025), iron, [0, 3.08, 0.1], [0, 0, 0], 1, 0, "enamel");
	add(parts, brick(2.98, 0.4, 0.05, 0.012), "#c45a78", [0, 3.08, 0.26], [0, 0, 0], 1, 0.55, "enamel");
	add(parts, thin(3.26, 0.05, 0.1), "#2a4a58", [0, 3.4, 0.12], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(3.26, 0.05, 0.1), "#2a4a58", [0, 2.76, 0.12], [0, 0, 0], 1, 0, "metal");
	const bulb = (x, y) => {
		add(parts, ball(0.032, 6, 4), "#ffb870", [x, y, 0.3], [0, 0, 0], 1, 1.5, "glass");
		add(parts, thin(0.016, 0.016, 0.03), "#3a3e48", [x, y, 0.27], [0, 0, 0], 1, 0, "metal");
	};
	for (let i = 0; i < 12; i++) {
		const x = -1.48 + i * 0.269;
		bulb(x, 2.86);
		bulb(x, 3.3);
	}
	for (const y of [2.98, 3.08, 3.18]) {
		bulb(-1.52, y);
		bulb(1.52, y);
	}
	for (const x of [-1.38, 1.38]) {
		add(parts, post(0.05, 0.06, 2.74, 7), iron, [x, 1.37, 0.02], [0, 0, 0], 1, 0, "metal");
		add(parts, brick(0.18, 0.07, 0.18, 0.015), "#2a3160", [x, 0.035, 0.02], [0, 0, 0], 1, 0, "stone");
		add(parts, thin(0.1, 0.1, 0.22), iron, [x, 2.64, 0.1], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.04, 0.04, 0.04), "#8a8680", [x, 2.2, 0.08], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(2.62, 1.28, 0.06), "#2c5c6c", [0, 1.78, 0.04], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(2.66, 0.05, 0.05), iron, [0, 2.42, 0.06], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.66, 0.05, 0.05), iron, [0, 1.14, 0.06], [0, 0, 0], 1, 0, "metal");
	for (const x of [-0.74, 0.74]) {
		add(parts, thin(0.88, 0.07, 0.04), iron, [x, 2.28, 0.09], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.88, 0.07, 0.04), iron, [x, 1.28, 0.09], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.07, 1.07, 0.04), iron, [x - 0.405, 1.78, 0.09], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.07, 1.07, 0.04), iron, [x + 0.405, 1.78, 0.09], [0, 0, 0], 1, 0, "wood");
	}
	add(parts, thin(0.72, 0.92, 0.016), "#f0d8a0", [-0.74, 1.78, 0.105], [0, 0, 0], 1, 0, "paper");
	add(parts, ball(0.12, 8, 6), "#e8b040", [-0.74, 2.02, 0.118], [0, 0, 0], [1, 1, 0.22], 0, "paper");
	add(parts, ball(0.18, 7, 5), "#3f7f4c", [-0.92, 1.5, 0.118], [0, 0, 0], [1.35, 0.48, 0.18], 0, "paper");
	add(parts, ball(0.2, 7, 5), "#2c5f42", [-0.58, 1.46, 0.118], [0, 0, 0], [1.45, 0.42, 0.18], 0, "paper");
	add(parts, thin(0.72, 0.14, 0.012), "#c4a070", [-0.74, 1.4, 0.116], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.72, 0.92, 0.016), "#e8e0d0", [0.74, 1.78, 0.105], [0, 0, 0], 1, 0, "paper");
	add(parts, post(0.17, 0.17, 0.014, 12), "#c45a42", [0.74, 1.96, 0.118], [Math.PI / 2, 0, 0], 1, 0, "paper");
	add(parts, thin(0.72, 0.07, 0.012), "#3a5a78", [0.74, 1.58, 0.116], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.72, 0.07, 0.012), "#c4a060", [0.74, 1.48, 0.116], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.72, 0.07, 0.012), "#8a3040", [0.74, 1.38, 0.116], [0, 0, 0], 1, 0, "paper");
	return parts;
});

export const ticketBooth = mold(() => {
	const parts = [];
	const body = "#2c5c6c";
	add(parts, brick(1.14, 0.1, 1.04, 0.02), "#8a8680", [0, 0.05, 0], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(1.06, 1.58, 0.07), body, [0, 0.89, -0.46], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.78, 0.7, 0.02), mix(body, "#173a47", 0.28), [0, 0.72, -0.505], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.86, 0.04, 0.03), "#c8b090", [0, 1.09, -0.52], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.86, 0.04, 0.03), "#c8b090", [0, 0.35, -0.52], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.78, 0.03), "#c8b090", [-0.41, 0.72, -0.52], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.78, 0.03), "#c8b090", [0.41, 0.72, -0.52], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.07, 1.58, 0.92), body, [-0.5, 0.89, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.07, 1.58, 0.92), body, [0.5, 0.89, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(1.06, 0.72, 0.07), body, [0, 0.46, 0.46], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(1.06, 0.28, 0.07), body, [0, 1.54, 0.46], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.22, 0.58, 0.07), body, [-0.42, 1.12, 0.46], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.22, 0.58, 0.07), body, [0.42, 1.12, 0.46], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.78, 0.48, 0.02), mix(body, "#173a47", 0.28), [0, 0.42, 0.5], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.86, 0.04, 0.03), "#c8b090", [0, 0.68, 0.515], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.86, 0.04, 0.03), "#c8b090", [0, 0.16, 0.515], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.56, 0.03), "#c8b090", [-0.41, 0.42, 0.515], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.56, 0.03), "#c8b090", [0.41, 0.42, 0.515], [0, 0, 0], 1, 0, "wood");
	for (const x of [-0.535, 0.535]) {
		add(parts, thin(0.02, 0.7, 0.62), mix(body, "#173a47", 0.28), [x, 0.72, 0], [0, 0, 0], 1, 0, "enamel");
		add(parts, thin(0.03, 0.04, 0.7), "#c8b090", [x + Math.sign(x) * 0.012, 1.09, 0], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.04, 0.7), "#c8b090", [x + Math.sign(x) * 0.012, 0.35, 0], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.78, 0.04), "#c8b090", [x + Math.sign(x) * 0.012, 0.72, -0.33], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.03, 0.78, 0.04), "#c8b090", [x + Math.sign(x) * 0.012, 0.72, 0.33], [0, 0, 0], 1, 0, "wood");
	}
	add(parts, thin(1.26, 0.05, 1.16), "#c8b090", [0, 1.72, 0.02], [0.06, 0, 0], 1, 0, "wood");
	add(parts, brick(1.22, 0.08, 1.12, 0.018), "#173a47", [0, 1.78, 0.02], [0.06, 0, 0], 1, 0, "metal");
	add(parts, thin(1.24, 0.035, 0.05), "#3a3e48", [0, 1.73, 0.58], [0.06, 0, 0], 1, 0, "metal");
	add(parts, thin(0.66, 0.08, 0.06), "#c8b090", [0, 1.42, 0.5], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.66, 0.06, 0.06), "#c8b090", [0, 0.98, 0.5], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.06, 0.5, 0.06), "#c8b090", [-0.3, 1.2, 0.5], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.06, 0.5, 0.06), "#c8b090", [0.3, 1.2, 0.5], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.52, 0.4, 0.016), "#9ec4d0", [0, 1.2, 0.52], [0, 0, 0], 1, 0, "glass");
	for (const x of [-0.16, 0, 0.16]) add(parts, thin(0.014, 0.38, 0.014), "#8a8680", [x, 1.2, 0.54], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.5, 0.014, 0.014), "#8a8680", [0, 1.2, 0.54], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.9, 0.05, 0.24), "#a8744e", [0, 0.9, 0.58], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.86, 0.03, 0.04), "#8a6248", [0, 0.86, 0.68], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.12, 0.16), "#5a4030", [-0.32, 0.82, 0.54], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.12, 0.16), "#5a4030", [0.32, 0.82, 0.54], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.04, 0.14), "#5a4030", [-0.32, 0.86, 0.62], [0.4, 0, 0], 1, 0, "wood");
	add(parts, thin(0.04, 0.04, 0.14), "#5a4030", [0.32, 0.86, 0.62], [0.4, 0, 0], 1, 0, "wood");
	add(parts, lathe([[0.038, 0], [0.042, 0.012], [0.04, 0.08]], 8), "#e8dcc4", [0.24, 0.98, 0.56], [0, 0, 0], 1, 0, "paper");
	add(parts, lathe([[0.012, 0], [0.014, 0.01], [0.012, 0.09]], 6), "#c8b090", [0.24, 0.98, 0.56], [Math.PI / 2, 0, 0], 1, 0, "wood");
	add(parts, thin(0.18, 0.035, 0.1), "#e8e0d0", [0.24, 0.95, 0.64], [0.12, 0, 0], 1, 0, "paper");
	add(parts, brick(0.46, 0.16, 0.035, 0.01), "#173a47", [0, 1.62, 0.5], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.34, 0.06, 0.012), "#ffe2b0", [0, 1.62, 0.53], [0, 0, 0], 1, 0.75, "glass");
	add(parts, brick(0.09, 0.045, 0.06, 0.01), "#2a2e38", [0.4, 1.58, 0.48], [0.3, 0, 0], 1, 0, "metal");
	add(parts, ball(0.024, 6, 4), "#ffe2b0", [0.42, 1.54, 0.54], [0, 0, 0], 1, 1.3, "glass");
	add(parts, post(0.022, 0.022, 0.64, 6), "#8a8680", [-0.64, 0.37, 0.64], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.022, 0.022, 0.64, 6), "#8a8680", [0.64, 0.37, 0.64], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.26, 0.022, 0.022), "#8a3040", [0, 0.66, 0.64], [0, 0, 0], 1, 0, "cloth");
	add(parts, thin(0.12, 0.08, 0.02), "#c8b070", [-0.64, 0.7, 0.64], [0, 0, 0], 1, 0, "gold");
	return parts;
});

export const bed = mold(() => {
	const parts = [];
	add(parts, brick(1.28, 0.26, 1.28, 0.025), "#8a6a4a", [0, 0.15, 0], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(1.12, 0.07, 1.12, 0.018), "#3a2a20", [0, 0.3, 0], [0, 0, 0], 1, 0, "grass");
	const greens = ["#2c5f42", "#3f7f4c", "#5a9a56", "#86b868", "#3f7f4c"];
	for (let i = 0; i < 9; i++) add(parts, ball(0.09 + (i % 3) * 0.025, 6, 4), greens[i % 5], [-0.38 + (i % 4) * 0.25, 0.4 + (i % 2) * 0.07, -0.32 + Math.floor(i / 4) * 0.32], [0, 0, 0], [1, 0.65 + (i % 3) * 0.18, 1], 0, "leaf");
	return parts;
});

export const greenhouse = mold(() => {
	const parts = [];
	const frame = "#e8e4dc";
	const [long, deep, eaves, ridge] = [2.08, 1.48, 1.22, 1.78];
	const rod = (w, h, d, at, turn = [0, 0, 0]) => add(parts, thin(w, h, d), frame, at, turn, 1, 0, "enamel");
	const pane = (w, h, at, turn = [0, 0, 0]) => add(parts, thin(w, h, 0.008), "#bfe0dc", at, turn, 1, 0, "glass");
	add(parts, brick(2.24, 0.16, 1.64, 0.018), "#8a8070", [0, 0.08, 0], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(2.0, 0.02, 1.4), "#5a4a38", [0, 0.165, 0], [0, 0, 0], 1, 0, "wood");
	const slope = Math.atan2(ridge - eaves, deep / 2);
	const run = Math.hypot(ridge - eaves, deep / 2);
	rod(long + 0.1, 0.05, 0.05, [0, ridge, 0]);
	for (const s of [-1, 1]) {
		const z = (s * deep) / 2;
		for (const y of [0.18, 0.62, eaves]) rod(long, 0.035, 0.035, [0, y, z]);
		for (let i = 0; i <= 4; i++) {
			const x = -long / 2 + (i * long) / 4;
			// The middle of the front is the door.
			if (!(s > 0 && i === 2)) rod(0.032, eaves - 0.16, 0.032, [x, (eaves + 0.16) / 2, z]);
			rod(0.03, 0.03, run, [x, (eaves + ridge) / 2, z / 2], [s * slope, 0, 0]);
		}
		// The roof and the back are glazed. The front stays open to the eye, so the plants are seen.
		for (let i = 0; i < 4; i++) {
			const x = -long / 2 + ((i + 0.5) * long) / 4;
			if (s < 0) {
				pane(long / 4 - 0.04, 0.54, [x, 0.91, z]);
				pane(long / 4 - 0.04, 0.38, [x, 0.4, z]);
			}
			// One window in the roof is propped open.
			const open = s > 0 && i === 2 ? 0.42 : 0;
			const mid = [x, (eaves + ridge) / 2 + open * 0.42, z / 2 + open * 0.2];
			add(parts, thin(long / 4 - 0.04, 0.008, run - 0.05), "#bfe0dc", mid, [s * slope - open, 0, 0], 1, 0, "glass");
			if (open) rod(0.012, 0.26, 0.012, [x, eaves + 0.2, z * 0.92], [0.2, 0, 0]);
		}
		// Both ends, up to the ridge.
		const x = (s * long) / 2;
		for (const y of [0.18, 0.62, eaves]) rod(0.035, 0.035, deep, [x, y, 0]);
		rod(0.032, ridge - 0.16, 0.032, [x, (ridge + 0.16) / 2, 0]);
	}
	// The door stands ajar.
	add(parts, thin(0.44, 1.0, 0.03), frame, [0.16, 0.68, deep / 2 + 0.16], [0, -0.75, 0], 1, 0, "enamel");
	add(parts, thin(0.34, 0.88, 0.036), "#bfe0dc", [0.16, 0.68, deep / 2 + 0.16], [0, -0.75, 0], 1, 0, "glass");
	add(parts, ball(0.02, 6, 5), "#c8b070", [0.3, 0.68, deep / 2 + 0.34], [0, 0, 0], 1, 0, "gold");
	// Two benches with pots, and a lamp for the winter.
	for (const x of [-0.62, 0.62]) {
		add(parts, thin(0.72, 0.03, 0.9), "#8a6a4a", [x, 0.52, -0.2], [0, 0, 0], 1, 0, "wood");
		for (const dx of [-0.32, 0.32]) for (const z of [-0.6, 0.2]) add(parts, thin(0.035, 0.36, 0.035), "#6a4a32", [x + dx, 0.34, z], [0, 0, 0], 1, 0, "wood");
		[[-0.2, 0.08, 0.17], [0.2, 0.04, 0.14], [-0.04, -0.38, 0.19]].forEach(([dx, z, r], i) => {
			add(parts, lathe([[0.001, 0], [0.055, 0], [0.075, 0.1], [0.082, 0.1], [0.082, 0.125], [0.066, 0.125], [0.001, 0.11]], 10), ["#a8603c", "#b87048", "#8f4e34"][i], [x + dx, 0.535, z], [0, 0, 0], 1, 0, "stone");
			add(parts, sprig(r, i * 3 + x), "#ffffff", [x + dx, 0.66 + r * 0.72, z], [0, i, 0], 1, 0, "foliage");
		});
	}
	add(parts, post(0.006, 0.006, 0.34, 4), "#3a3e48", [0, ridge - 0.17, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, cone(0.12, 0.09, 14), "#2f4a48", [0, ridge - 0.36, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, ball(0.045, 10, 8), "#ffd9a0", [0, ridge - 0.42, 0], [0, 0, 0], 1, 1.8, "glass");
	add(parts, lathe([[0.001, 0], [0.09, 0], [0.1, 0.17], [0.09, 0.17], [0.08, 0.03], [0.001, 0.03]], 12), "#3a6a78", [-0.75, 0.17, 0.5], [0, 0, 0], 1, 0, "metal");
	return parts;
});

export const column = mold(() => [
	[post(0.3, 0.34, 0.16, 10), "#c9a07e", [0, 0.08, 0], [0, 0, 0], 1, 0, "stone"],
	[post(0.19, 0.23, 2.15, 10), "#c9a07e", [0, 1.22, 0], [0, 0, 0], 1, 0, "stone"],
	[ring(0.22, 0.03, Math.PI * 2, 10, 4), "#b89070", [0, 2.2, 0], [Math.PI / 2, 0, 0], 1, 0, "stone"],
	[post(0.3, 0.2, 0.14, 10), "#b89070", [0, 2.38, 0], [0, 0, 0], 1, 0, "stone"],
]);

export const nileWall = mold(() => [
	[brick(4.4, 0.68, 0.26, 0.035), "#9a6a44", [0, 0.34, 0], [0, 0, 0], 1, 0, "stone"],
	[brick(4.5, 0.07, 0.32, 0.018), "#c9a07e", [0, 0.7, 0], [0, 0, 0], 1, 0, "stone"],
	[brick(0.18, 0.22, 0.18, 0.02), "#8a5a38", [-1.6, 0.82, 0], [0, 0, 0], 1, 0, "stone"],
	[brick(0.18, 0.22, 0.18, 0.02), "#8a5a38", [1.4, 0.82, 0], [0, 0, 0], 1, 0, "stone"],
]);

export const boulder = mold(() => [
	[ball(0.52, 7, 5), "#6a5478", [0, 0.26, 0], [0.2, 0.4, 0.1], [1.2, 0.68, 1], 0, "stone"],
	[ball(0.3, 6, 5), "#9d7f96", [0.34, 0.16, 0.1], [0, 0.3, 0], 1, 0, "stone"],
	[ball(0.18, 6, 4), "#8a6a70", [-0.28, 0.12, 0.12], [0.1, 0.2, 0], 1, 0, "stone"],
]);

export const rug = mold(() => [
	[brick(1.75, 0.025, 1.15, 0.01), "#6a3040", [0, 0.015, 0], [0, 0.18, 0], 1, 0, "cloth"],
	[brick(1.45, 0.018, 0.88, 0.01), "#c8a060", [0, 0.03, 0], [0, 0.18, 0], 1, 0, "cloth"],
	[brick(1.15, 0.012, 0.62, 0.01), "#6a3040", [0, 0.04, 0], [0, 0.18, 0], 1, 0, "cloth"],
]);

export const loft = mold(() => [
	[brick(0.88, 0.66, 0.68, 0.025), "#7a5a4c", [0, 0.48, 0], [0, 0.1, 0], 1, 0, "wood"],
	[brick(0.98, 0.05, 0.76, 0.018), "#2a3160", [0, 0.84, 0], [0.08, 0.1, 0], 1, 0, "wood"],
	[brick(0.11, 0.15, 0.035), "#161a24", [0, 0.5, 0.35], [0, 0, 0], 1, 0, "wood"],
	[post(0.025, 0.025, 0.22, 5), "#5a5e66", [-0.28, 0.11, 0.18], [0, 0, 0], 1, 0, "metal"],
	[post(0.025, 0.025, 0.22, 5), "#5a5e66", [0.28, 0.11, -0.14], [0, 0, 0], 1, 0, "metal"],
	[ball(0.05, 6, 4), "#8a8680", [0.12, 0.9, 0.1], [0, 0, 0], 1, 0, "fur"],
]);

export const tower = mold(() => {
	const parts = [];
	add(parts, post(0.07, 0.2, 7.6, 6), "#6a6fa8", [0, 3.8, 0], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < 7; i++) {
		const y = 1.1 + i * 1.0;
		const w = 0.72 - i * 0.055;
		add(parts, thin(w, 0.035, 0.035), "#4a5590", [0, y, 0], [0, i * 0.35, 0.45], 1, 0, "metal");
		add(parts, thin(0.035, 0.035, w), "#4a5590", [0, y, 0], [0.45, i * 0.35, 0], 1, 0, "metal");
		add(parts, thin(w * 0.9, 0.025, 0.025), "#4a5590", [0, y + 0.45, 0], [0, i * 0.35 + 0.4, -0.4], 1, 0, "metal");
	}
	add(parts, ball(0.2, 7, 5), "#ffb870", [0, 7.65, 0], [0, 0, 0], 1, 1.75, "glass");
	add(parts, cone(0.11, 0.38, 6), "#6a6fa8", [0, 8.0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.7, 0.12, 0.7, 0.02), "#2a3160", [0, 0.06, 0], [0, 0, 0], 1, 0, "stone");
	return parts;
});

export const river = mold(() => [
	[brick(18, 0.035, 4.6, 0.01), "#1a3058", [0, 0.018, 0], [0, 0, 0], 1, 0, "water"],
	[brick(18, 0.02, 0.4, 0.01), "#2a4068", [0, 0.03, 2.1], [0, 0, 0], 1, 0, "water"],
]);

export const hospital = mold(() => {
	const parts = [];
	add(parts, brick(4.2, 3.4, 2.4, 0.05), "#c8c0b4", [0, 1.7, -1.1], [0, 0, 0], 1, 0, "plaster");
	add(parts, brick(4.3, 0.12, 2.5, 0.03), "#8a8078", [0, 3.42, -1.1], [0, 0, 0], 1, 0, "stone");
	add(parts, brick(1.1, 1.8, 0.08, 0.02), "#3a2418", [0, 0.95, 0.12], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(0.7, 0.7, 0.06, 0.02), "#8a3030", [1.3, 2.4, 0.12], [0, 0, 0], 1, 0.25, "enamel");
	add(parts, thin(0.42, 0.1, 0.04), "#f1ece2", [1.3, 2.4, 0.16], [0, 0, 0], 1, 0.8, "enamel");
	add(parts, thin(0.1, 0.42, 0.04), "#f1ece2", [1.3, 2.4, 0.16], [0, 0, 0], 1, 0.8, "enamel");
	add(parts, thin(1.4, 0.9, 0.04), "#1a2438", [-1.2, 1.8, 0.12], [0, 0, 0], 1, 0.3, "glass");
	return parts;
});

export const flood = mold(() => [
	[post(0.05, 0.07, 4.2, 6), "#3a3e48", [0, 2.1, 0], [0, 0, 0], 1, 0, "metal"],
	[brick(0.22, 0.12, 0.14, 0.02), "#2a2e38", [0.1, 4.16, 0.02], [0.35, 0, 0], 1, 0, "metal"],
	[ball(0.04, 8, 6), "#ffe2b0", [0.16, 4.08, 0.16], [0, 0, 0], 1, 1.55, "glass"],
]);

export const fence = mold(() => {
	const parts = [];
	for (const x of [-1.1, 0, 1.1]) add(parts, post(0.03, 0.035, 1.15, 5), "#3a3e48", [x, 0.58, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.3, 0.03, 0.03), "#3a3e48", [0, 1.05, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(2.3, 0.03, 0.03), "#3a3e48", [0, 0.55, 0], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < 8; i++) add(parts, thin(0.02, 1.0, 0.02), "#4a4e56", [-1.05 + i * 0.3, 0.55, 0], [0, 0, 0], 1, 0, "metal");
	return parts;
});

export const notice = mold(() => [
	[post(0.04, 0.045, 1.3, 6), "#5a4030", [-0.4, 0.65, 0], [0, 0, 0], 1, 0, "wood"],
	[post(0.04, 0.045, 1.3, 6), "#5a4030", [0.4, 0.65, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(1.05, 0.7, 0.05, 0.018), "#3a2a20", [0, 1.15, 0], [0, 0, 0], 1, 0, "wood"],
	[thin(0.9, 0.55, 0.02), "#d8d0c0", [0, 1.15, 0.03], [0, 0, 0], 1, 0, "paper"],
]);

export const forklift = mold(() => {
	const parts = [];
	const paint = "#c9774a";
	const steel = "#5a5e66";
	add(parts, brick(0.7, 0.22, 0.92, 0.03), paint, [0, 0.34, -0.02], [0, 0, 0], 1, 0, "enamel");
	add(parts, brick(0.64, 0.28, 0.36, 0.04), mix(paint, "#6a3a28", 0.18), [0, 0.38, -0.52], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.58, 0.08, 0.28), mix(paint, "#161a24", 0.15), [0, 0.5, -0.52], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.56, 0.16, 0.4, 0.025), "#345079", [0, 0.54, -0.16], [0, 0, 0], 1, 0, "enamel");
	add(parts, brick(0.32, 0.07, 0.26, 0.018), "#2a2420", [0, 0.66, -0.2], [0, 0, 0], 1, 0, "leather");
	add(parts, thin(0.3, 0.26, 0.04), "#2a2420", [0, 0.82, -0.32], [-0.18, 0, 0], 1, 0, "leather");
	add(parts, ring(0.085, 0.012, Math.PI * 2, 10, 4), "#1a1e24", [0, 0.82, 0.04], [1.2, 0, 0], 1, 0, "rubber");
	add(parts, post(0.012, 0.012, 0.18, 5), steel, [0, 0.72, 0.02], [0.95, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.04, 0.06), "#2a2e38", [0.16, 0.58, -0.02], [0, 0, 0], 1, 0, "metal");
	for (const x of [-0.2, 0.2]) {
		add(parts, thin(0.05, 1.52, 0.06), steel, [x, 0.92, 0.5], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.018, 1.42, 0.04), "#8a8680", [x, 0.92, 0.54], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.022, 1.28, 0.022), "#8a8680", [x * 0.45, 0.95, 0.52], [0, 0, 0], 1, 0, "metal");
		for (let i = 0; i < 7; i++) add(parts, ring(0.018, 0.004, Math.PI * 2, 6, 3), "#5a5e66", [x * 0.45, 0.42 + i * 0.16, 0.52], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(0.48, 0.05, 0.06), steel, [0, 1.66, 0.5], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.48, 0.04, 0.05), steel, [0, 0.26, 0.5], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.44, 0.1, 0.07), steel, [0, 0.4, 0.56], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.028, 0.028, 0.42, 6), "#8a8680", [0, 0.62, 0.42], [0.2, 0, 0], 1, 0, "metal");
	add(parts, post(0.016, 0.016, 0.28, 6), steel, [0, 0.9, 0.46], [0.15, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.028, 0.68), "#8a8680", [-0.14, 0.16, 0.88], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.028, 0.68), "#8a8680", [0.14, 0.16, 0.88], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.14, 0.04), steel, [-0.14, 0.24, 0.54], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.14, 0.04), steel, [0.14, 0.24, 0.54], [0, 0, 0], 1, 0, "metal");
	for (const x of [-0.28, 0.28]) for (const z of [-0.3, 0.2]) {
		add(parts, post(0.018, 0.018, 0.98, 6), steel, [x, 1.14, z], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(0.66, 0.05, 0.62), steel, [0, 1.64, -0.04], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.62, 0.02, 0.58), "#3a3e48", [0, 1.67, -0.04], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.6, 0.018, 0.035), steel, [0, 1.64, 0.22], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.6, 0.018, 0.035), steel, [0, 1.64, -0.28], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.035, 0.018, 0.52), steel, [0, 1.64, -0.04], [0, 0, 0], 1, 0, "metal");
	const wheel = (x, z, r, w) => {
		add(parts, post(r, r, w, 10), "#1a1e24", [x, r, z], [0, 0, Math.PI / 2], 1, 0, "rubber");
		add(parts, post(r * 0.42, r * 0.42, w + 0.02, 8), "#8a8680", [x, r, z], [0, 0, Math.PI / 2], 1, 0, "metal");
		add(parts, post(r * 0.14, r * 0.14, w + 0.04, 6), "#3a3e48", [x, r, z], [0, 0, Math.PI / 2], 1, 0, "metal");
		for (let i = 0; i < 6; i++) add(parts, thin(0.03, 0.018, w + 0.01), "#2a2e34", [x, r + Math.cos((i / 6) * Math.PI * 2) * r * 0.92, z + Math.sin((i / 6) * Math.PI * 2) * r * 0.92], [(i / 6) * Math.PI * 2, 0, 0], 1, 0, "rubber");
	};
	wheel(-0.36, 0.28, 0.2, 0.12);
	wheel(0.36, 0.28, 0.2, 0.12);
	wheel(-0.32, -0.42, 0.16, 0.11);
	wheel(0.32, -0.42, 0.16, 0.11);
	add(parts, thin(0.08, 0.04, 0.05), "#c45a42", [0.22, 0.52, -0.68], [0, 0, 0], 1, 0.2, "glass");
	add(parts, thin(0.72, 0.035, 0.56), "#8a6248", [0, 0.1, 0.98], [0, 0, 0], 1, 0, "wood");
	for (const z of [0.78, 0.98, 1.18]) add(parts, thin(0.72, 0.028, 0.07), "#6a4a32", [0, 0.04, z], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.06, 0.08, 0.56), "#6a4a32", [-0.33, 0.06, 0.98], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.06, 0.08, 0.56), "#6a4a32", [0.33, 0.06, 0.98], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(0.28, 0.2, 0.24, 0.012), "#c4a070", [-0.14, 0.22, 0.94], [0, 0.1, 0], 1, 0, "paper");
	add(parts, brick(0.24, 0.18, 0.22, 0.012), "#b89460", [0.16, 0.21, 1.02], [0, -0.12, 0], 1, 0, "paper");
	add(parts, brick(0.22, 0.16, 0.2, 0.01), "#d8c8a0", [0.02, 0.4, 0.96], [0, 0.05, 0], 1, 0, "paper");
	return parts;
});

export const lighthouse = mold(() => [
	[lathe([[0.35, 0], [0.32, 0.2], [0.22, 2.4], [0.26, 2.55]], 8), "#e8e0d0", [0, 0, 0], [0, 0, 0], 1, 0, "plaster"],
	[lathe([[0.28, 0], [0.3, 0.08], [0.22, 0.12]], 8), "#8a3030", [0, 1.1, 0], [0, 0, 0], 1, 0, "enamel"],
	[post(0.18, 0.18, 0.28, 8), "#1a2438", [0, 2.7, 0], [0, 0, 0], 1, 0.4, "glass"],
	[cone(0.22, 0.22, 8), "#8a3030", [0, 2.95, 0], [0, 0, 0], 1, 0, "enamel"],
	[ball(0.04, 8, 6), "#ffe2b0", [0, 2.7, 0.2], [0, 0, 0], 1, 1.6, "glass"],
]);

export const tramStop = mold(() => {
	const parts = [];
	const iron = "#3a3e48";
	add(parts, post(0.038, 0.044, 2.18, 6), iron, [-0.72, 1.09, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.038, 0.044, 2.18, 6), iron, [0.72, 1.09, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.14, 0.05, 0.14, 0.012), "#2a2e38", [-0.72, 0.025, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.14, 0.05, 0.14, 0.012), "#2a2e38", [0.72, 0.025, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(1.66, 0.07, 0.82, 0.015), "#173a47", [0, 2.22, 0.04], [0.1, 0, 0], 1, 0, "metal");
	add(parts, thin(1.7, 0.03, 0.05), "#2a4a58", [0, 2.16, 0.44], [0.1, 0, 0], 1, 0, "metal");
	add(parts, thin(1.7, 0.025, 0.04), "#2a4a58", [0, 2.16, -0.36], [0.1, 0, 0], 1, 0, "metal");
	add(parts, thin(0.05, 0.22, 0.34), iron, [-0.72, 2.06, 0.0], [0.45, 0, 0], 1, 0, "metal");
	add(parts, thin(0.05, 0.22, 0.34), iron, [0.72, 2.06, 0.0], [0.45, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.04, 0.04), "#8a8680", [-0.72, 2.12, 0.12], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.04, 0.04), "#8a8680", [0.72, 2.12, 0.12], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.38, 1.12, 0.012), "#b7d4de", [0, 1.36, -0.2], [0, 0, 0], 1, 0, "glass");
	add(parts, thin(1.44, 0.035, 0.035), iron, [0, 1.92, -0.2], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.44, 0.035, 0.035), iron, [0, 0.8, -0.2], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.03, 1.12, 0.03), iron, [-0.7, 1.36, -0.2], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.03, 1.12, 0.03), iron, [0.7, 1.36, -0.2], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < 5; i++) add(parts, thin(1.24, 0.03, 0.05), i === 2 ? "#c4a070" : "#a8744e", [0, 0.46, -0.16 + i * 0.078], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(1.24, 0.08, 0.03), "#a8744e", [0, 0.62, -0.2], [0.15, 0, 0], 1, 0, "wood");
	add(parts, thin(1.24, 0.04, 0.04), iron, [0, 0.42, -0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.4, 0.04), iron, [-0.52, 0.22, -0.02], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.4, 0.04), iron, [0.52, 0.22, -0.02], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.28, 0.22), iron, [-0.52, 0.58, -0.16], [0.2, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.28, 0.22), iron, [0.52, 0.58, -0.16], [0.2, 0, 0], 1, 0, "metal");
	add(parts, thin(0.3, 0.38, 0.012), "#e8e0d0", [0.4, 1.46, -0.18], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.24, 0.022, 0.01), "#173a47", [0.4, 1.58, -0.17], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.22, 0.014, 0.01), "#5a5e66", [0.4, 1.5, -0.17], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.22, 0.014, 0.01), "#5a5e66", [0.4, 1.44, -0.17], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.18, 0.012, 0.01), "#8a3040", [0.4, 1.36, -0.17], [0, 0, 0], 1, 0, "paper");
	add(parts, brick(0.12, 0.04, 0.12, 0.01), "#2a2e38", [-0.98, 0.02, 0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.022, 0.026, 1.92, 6), iron, [-0.98, 0.96, 0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.12, 0.12, 0.028, 12), "#c45a42", [-0.98, 1.96, 0.16], [Math.PI / 2, 0, 0], 1, 0, "enamel");
	add(parts, post(0.075, 0.075, 0.03, 12), "#e8e0d0", [-0.98, 1.96, 0.175], [Math.PI / 2, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.08, 0.05, 0.01), "#173a47", [-0.98, 1.96, 0.19], [0, 0, 0], 1, 0, "enamel");
	return parts;
});

export const shed = mold(() => {
	const parts = [];
	const [plank, dark] = ["#8a6a4a", "#5a4030"];
	const LEAN = 0.16;
	/** Where the underside of the roof is. The walls are cut to it. */
	const under = (z) => 1.2 - z * Math.tan(LEAN);
	const board = (x, z, wide, along, tone) => {
		const [low, high] = [0.05, under(z + (along ? 0.06 : 0)) - 0.01];
		add(parts, along ? thin(0.028, high - low, wide) : thin(wide, high - low, 0.028), tone, [x, (low + high) / 2, z], [0, 0, 0], 1, 0, "wood");
	};
	add(parts, thin(1.32, 0.07, 1.04), dark, [0, 0.035, 0], [0, 0, 0], 1, 0, "wood");
	for (const x of [-0.62, 0.62]) for (const z of [-0.48, 0.48]) add(parts, thin(0.06, under(z) - 0.05, 0.06), dark, [x, under(z) / 2, z], [0, 0, 0], 1, 0, "wood");
	const tones = [plank, mix(plank, "#c4a070", 0.22), mix(plank, "#3a2a20", 0.18), plank, mix(plank, "#c4a070", 0.1)];
	for (let i = 0; i < 9; i++) {
		const x = -0.56 + i * 0.14;
		if (i < 3 || i > 6) board(x, 0.5, 0.13, false, tones[i % 5]);
		board(x, -0.5, 0.13, false, tones[(i + 2) % 5]);
	}
	for (let i = 0; i < 7; i++) for (const x of [-0.64, 0.64]) board(x, -0.42 + i * 0.14, 0.13, true, tones[(i + (x > 0 ? 1 : 3)) % 5]);
	// The door between two posts, with a lintel, a brace and a padlock.
	for (const x of [-0.2, 0.34]) add(parts, thin(0.07, 1.06, 0.05), dark, [x, 0.56, 0.515], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.61, 0.07, 0.05), dark, [0.07, 1.075, 0.515], [0, 0, 0], 1, 0, "wood");
	for (const [i, x] of [-0.105, 0.012, 0.128, 0.245].entries()) add(parts, thin(0.112, 0.96, 0.03), ["#6f4f36", "#644630", "#74543a", "#684a33"][i], [x, 0.55, 0.51], [0, 0, 0], 1, 0, "wood");
	for (const y of [0.24, 0.86]) {
		add(parts, thin(0.45, 0.07, 0.024), dark, [0.07, y, 0.535], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.2, 0.028, 0.012), "#3a3e48", [-0.08, y, 0.551], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(0.66, 0.06, 0.022), dark, [0.07, 0.55, 0.534], [0, 0, 0.98], 1, 0, "wood");
	add(parts, thin(0.09, 0.03, 0.012), "#3a3e48", [0.27, 0.55, 0.55], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.05, 0.06, 0.028, 0.008), "#c8a850", [0.27, 0.5, 0.562], [0, 0, 0], 1, 0, "gold");
	add(parts, ring(0.017, 0.005, Math.PI, 8, 5), "#a8b0ba", [0.27, 0.53, 0.562], [0, 0, 0], 1, 0, "metal");
	// Rafters that look out under the sheet.
	for (const x of [-0.56, -0.19, 0.19, 0.56]) add(parts, thin(0.05, 0.06, 1.2), dark, [x, under(0) - 0.025, 0], [LEAN, 0, 0], 1, 0, "wood");
	add(parts, corrugate(1.5, 1.26, 10, "roof"), "#3a4a56", [0, 1.215, 0], [LEAN, 0, 0], 1, 0, "metal");
	for (const x of [-0.74, 0.74]) add(parts, thin(0.03, 0.07, 1.27), dark, [x, 1.205, 0], [LEAN, 0, 0], 1, 0, "wood");
	add(parts, lathe([[0.001, 0], [0.075, 0], [0.095, 0.16], [0.088, 0.16], [0.07, 0.02], [0.001, 0.02]], 12), "#8a8680", [0.5, 0, 0.64], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.014, 0.014, 1.15, 7), "#a8845a", [-0.5, 0.57, 0.6], [-0.13, 0, 0.06], 1, 0, "wood");
	add(parts, thin(0.26, 0.03, 0.03), "#59616f", [-0.53, 0.03, 0.68], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < 6; i++) add(parts, thin(0.012, 0.06, 0.012), "#59616f", [-0.64 + i * 0.044, 0.045, 0.7], [0.4, 0, 0], 1, 0, "metal");
	return parts;
});

export const can = mold(() => [
	[lathe([[0.08, 0], [0.1, 0.03], [0.09, 0.16], [0.04, 0.18]], 8), "#3fca5c", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	[thin(0.02, 0.02, 0.16), "#3fca5c", [0.12, 0.12, 0], [0, 0, 0.4], 1, 0, "enamel"],
	[ring(0.06, 0.01, Math.PI, 8, 4), "#3fca5c", [0, 0.2, 0], [0, 0, 0], 1, 0, "enamel"],
]);

export const compost = mold(() => [
	[brick(0.7, 0.45, 0.55, 0.025), "#5a4030", [0, 0.24, 0], [0, 0, 0], 1, 0, "wood"],
	[brick(0.74, 0.05, 0.58, 0.015), "#3a2a20", [0, 0.48, 0], [0.08, 0, 0], 1, 0, "wood"],
]);

export const chair = mold(() => [
	[brick(0.38, 0.03, 0.36, 0.012), "#c4a070", [0, 0.42, 0], [0, 0.1, 0], 1, 0, "wood"],
	[brick(0.36, 0.32, 0.03, 0.012), "#b89460", [0, 0.6, -0.15], [0.12, 0.1, 0], 1, 0, "wood"],
	[thin(0.03, 0.4, 0.03), "#8a6248", [-0.14, 0.2, -0.12], [0, 0.1, 0], 1, 0, "wood"],
	[thin(0.03, 0.4, 0.03), "#8a6248", [0.14, 0.2, 0.1], [0, 0.1, 0], 1, 0, "wood"],
	[thin(0.16, 0.12, 0.01), "#e8e0d0", [0.02, 0.44, 0.02], [0, 0.2, 0], 1, 0, "paper"],
]);

export const tinPlant = scanned("pot", mold(() => [
	[lathe([[0.1, 0], [0.12, 0.03], [0.11, 0.22]], 8), "#8a8680", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
	[ball(0.14, 6, 5), "#3f7f4c", [0, 0.32, 0], [0, 0, 0], [1.1, 0.8, 1], 0, "leaf"],
	[ball(0.08, 6, 4), "#5a9a56", [0.06, 0.38, 0.04], [0, 0, 0], 1, 0, "leaf"],
]), 0.9);

export const parapet = mold(() => [
	[brick(3.2, 0.55, 0.18, 0.03), "#4a5590", [0, 0.28, 0], [0, 0, 0], 1, 0, "plaster"],
	[brick(3.28, 0.06, 0.22, 0.018), "#6a6fa8", [0, 0.58, 0], [0, 0, 0], 1, 0, "stone"],
]);
