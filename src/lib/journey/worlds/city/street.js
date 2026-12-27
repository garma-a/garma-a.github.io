import { Euler, Quaternion, Shape, Vector3 } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cone, cut, dome, lathe, mold, pill, post, ring } from "../mold.js";

/* Street furniture and vehicles. Cast in near white where the district tints them. */

const add = (parts, geo, color, at, turn = [0, 0, 0], scale = 1, glow = 0, finish = "plastic") => {
	parts.push([geo, color, at, turn, scale, glow, finish]);
};
const thin = (w, h, d) => brick(w, h, d, 0.011);
const up = new Vector3(0, 1, 0);
const aimQ = new Quaternion();
const aimE = new Euler();
const aimV = new Vector3();

function aimY(dx, dy, dz) {
	aimV.set(dx, dy, dz);
	if (aimV.lengthSq() < 1e-8) return [0, 0, 0];
	aimV.normalize();
	aimQ.setFromUnitVectors(up, aimV);
	aimE.setFromQuaternion(aimQ, "XYZ");
	return [aimE.x, aimE.y, aimE.z];
}

function frondShape(len = 1.05) {
	const s = new Shape();
	s.moveTo(0, 0);
	const n = 11;
	for (let i = 1; i <= n; i++) {
		const t = i / n;
		const y = t * len;
		const w = 0.15 * Math.sin(t * Math.PI) * (1.1 - t * 0.4);
		s.lineTo(w, y - 0.025);
		s.lineTo(0.012, y);
	}
	s.lineTo(0, len + 0.03);
	for (let i = n; i >= 1; i--) {
		const t = i / n;
		const y = t * len;
		const w = 0.14 * Math.sin(t * Math.PI) * (1.05 - t * 0.38);
		s.lineTo(-0.012, y);
		s.lineTo(-w, y - 0.022);
	}
	s.closePath();
	return cut(s, 0.012, 0, 2);
}

export const lamp = mold(() => {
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
});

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

export const bench = mold(() => {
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
});

export const planter = mold(() => {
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
});

export const palm = mold(() => {
	const parts = [];
	const bark = "#6a4e3c";
	add(parts, post(0.11, 0.17, 3.35, 8), bark, [0.02, 1.68, 0], [0.05, 0.1, 0.03], 1, 0, "bark");
	for (let i = 0; i < 22; i++) {
		add(parts, ring(0.128 - i * 0.0014, 0.007, Math.PI * 2, 7, 3), mix(bark, "#3a2a20", 0.22), [0.02, 0.16 + i * 0.14, 0], [Math.PI / 2, i * 0.14, 0.04], 1, 0, "bark");
		if (i % 4 === 0) add(parts, thin(0.03, 0.035, 0.05), mix(bark, "#3a2a20", 0.3), [0.12, 0.18 + i * 0.14, 0.02], [0.2, i, 0], 1, 0, "bark");
	}
	add(parts, ball(0.16, 7, 5), mix(bark, "#3a2a20", 0.15), [0.04, 3.32, 0.02], [0, 0, 0], [1.1, 0.7, 1], 0, "bark");
	const leaf = frondShape(0.95);
	const tip = frondShape(0.72);
	for (let i = 0; i < 9; i++) {
		const a = (i / 11) * Math.PI * 2 + 0.18;
		const out = 0.55 + (i % 3) * 0.08;
		const rise = 0.22 - (i % 4) * 0.06;
		const dx = Math.sin(a);
		const dz = Math.cos(a);
		const tone = i % 3 === 0 ? "#2c5f42" : i % 2 ? "#3f7f4c" : "#5a9a56";
		add(parts, leaf, tone, [0.04 + dx * 0.1, 3.34, 0.02 + dz * 0.1], aimY(dx * out, rise, dz * out), [1, 1, 1], 0, "leaf");
		add(parts, tip, mix(tone, "#86b868", 0.15), [0.04 + dx * 0.72, 3.34 + rise * 0.7, 0.02 + dz * 0.72], aimY(dx * 0.7, rise - 0.55, dz * 0.7), [0.92, 0.92, 1], 0, "leaf");
	}
	add(parts, ball(0.09, 6, 5), "#8a6a30", [0.14, 3.18, 0.08], [0, 0, 0], [1, 1.25, 1], 0, "leaf");
	add(parts, ball(0.08, 6, 5), "#7a5a28", [-0.1, 3.16, -0.05], [0, 0, 0], [1, 1.2, 1], 0, "leaf");
	return parts;
});

function leafShape(len = 0.22, wide = 0.09) {
	const s = new Shape();
	s.moveTo(0, 0);
	s.lineTo(wide, len * 0.32);
	s.lineTo(wide * 0.55, len * 0.72);
	s.lineTo(0, len);
	s.lineTo(-wide * 0.62, len * 0.7);
	s.lineTo(-wide * 0.95, len * 0.3);
	s.closePath();
	return cut(s, 0.008, 0, 1);
}

export const ficus = mold(() => {
	const parts = [];
	const bark = "#6a4e3c";
	const leaf = leafShape(0.34, 0.14);
	add(parts, post(0.13, 0.22, 1.35, 8), bark, [0.02, 0.66, 0], [0.03, 0.15, 0.04], 1, 0, "bark");
	add(parts, post(0.07, 0.11, 1.05, 7), bark, [0.26, 1.62, 0.08], [0.22, 0.35, -0.55], 1, 0, "bark");
	add(parts, post(0.065, 0.1, 0.95, 7), bark, [-0.24, 1.58, -0.06], [-0.18, -0.25, 0.58], 1, 0, "bark");
	add(parts, post(0.04, 0.06, 0.55, 6), bark, [0.1, 2.05, -0.16], [0.55, 0.7, 0.1], 1, 0, "bark");
	add(parts, ball(0.18, 6, 5), bark, [0.16, 0.08, 0.1], [0.2, 0.4, 0], [1.4, 0.35, 1.1], 0, "bark");
	add(parts, ball(0.14, 6, 5), bark, [-0.14, 0.07, -0.08], [0, 0.3, 0.2], [1.3, 0.32, 1], 0, "bark");
	add(parts, post(0.035, 0.05, 0.7, 6), bark, [0.34, 1.95, -0.18], [0.4, 0.5, -0.7], 1, 0, "bark");
	add(parts, post(0.03, 0.045, 0.62, 6), bark, [-0.32, 1.92, 0.16], [-0.35, -0.4, 0.65], 1, 0, "bark");
	add(parts, post(0.028, 0.04, 0.5, 5), bark, [0.08, 2.15, 0.22], [0.55, 0.2, 0.15], 1, 0, "bark");
	const leafB = leafShape(0.24, 0.1);
	const leafC = leafShape(0.18, 0.08);
	add(parts, post(0.022, 0.034, 0.48, 5), bark, [0.42, 2.12, 0.12], [0.15, 0.4, -0.9], 1, 0, "bark");
	add(parts, post(0.02, 0.03, 0.44, 5), bark, [-0.4, 2.08, -0.1], [-0.2, -0.3, 0.85], 1, 0, "bark");
	add(parts, post(0.018, 0.028, 0.4, 5), bark, [0.06, 2.28, -0.28], [0.7, 0.2, 0.1], 1, 0, "bark");
	const tips = [[0.42, 2.18, 0.16], [-0.4, 2.14, -0.12], [0.12, 2.32, -0.3], [0.08, 2.28, 0.28], [-0.08, 2.4, 0.04], [0.28, 2.05, -0.22]];
	for (let i = 0; i < 60; i++) {
		const tip = tips[i % tips.length];
		const a = i * 2.399;
		const spread = 0.08 + (i % 5) * 0.045;
		const x = tip[0] * 0.55 + Math.cos(a) * spread;
		const y = tip[1] + ((i % 4) - 1.5) * 0.07;
		const z = tip[2] * 0.55 + Math.sin(a) * spread * 0.9;
		const tone = y > 2.35 ? "#86b868" : y > 2.15 ? "#5a9a56" : i % 3 ? "#3f7f4c" : "#2c5f42";
		const shape = i % 3 === 0 ? leaf : i % 3 === 1 ? leafB : leafC;
		add(parts, shape, tone, [x, y, z], aimY(x, 0.35, z), 0.95 + (i % 3) * 0.1, 0, "leaf");
	}
	return parts;
});

export const bin = mold(() => {
	const parts = [];
	add(parts, lathe([[0.15, 0], [0.19, 0.04], [0.21, 0.52], [0.19, 0.6]], 10), "#3a4a42", [0, 0, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.22, 0.22, 0.045, 10), "#2a322e", [0, 0.62, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.07, 0.035, 0.1, 0.012), "#2a322e", [0, 0.66, 0.07], [0, 0, 0], 1, 0, "metal");
	add(parts, ring(0.17, 0.011, Math.PI * 2, 10, 4), "#2a322e", [0, 0.28, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.18, 0.04), "#2a322e", [0.18, 0.42, 0], [0, 0, 0], 1, 0, "metal");
	return parts;
});

export const bollard = mold(() => [
	[lathe([[0.08, 0], [0.1, 0.04], [0.09, 0.52], [0.07, 0.6], [0.035, 0.64]], 8), "#3a3e48", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
	[ring(0.082, 0.011, Math.PI * 2, 8, 4), "#c8b070", [0, 0.46, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
	[lathe([[0.09, 0], [0.1, 0.03], [0.08, 0.05]], 8), "#2a2e38", [0, 0, 0], [0, 0, 0], 1, 0, "metal"],
]);

export { bicycle, car, microbus, scooter, tuktuk } from "./vehicles.js";

export const koshary = mold(() => {
	const parts = [];
	add(parts, brick(1.28, 0.62, 0.68, 0.04), "#b8b4ac", [0, 0.68, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(1.22, 0.08, 0.62, 0.02), "#8a8680", [0, 1.02, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(1.12, 0.42, 0.48, 0.02), "#d0e0e8", [0, 1.26, 0.04], [0, 0, 0], 1, 0.18, "glass");
	add(parts, lathe([[0.11, 0], [0.15, 0.03], [0.14, 0.16]], 8), "#8a8680", [-0.28, 1.06, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.1, 0], [0.13, 0.03], [0.12, 0.15]], 8), "#8a8680", [0.04, 1.06, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.08, 0], [0.11, 0.03], [0.1, 0.13]], 8), "#c8a060", [0.32, 1.06, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.07, 0], [0.09, 0.02], [0.08, 0.22]], 8), "#c45a42", [-0.52, 0.42, 0.22], [0, 0, 0], 1, 0, "enamel");
	for (const x of [-0.48, 0.48]) {
		add(parts, ring(0.22, 0.028, Math.PI * 2, 10, 5), "#1a1e24", [x, 0.22, 0.26], [0, Math.PI / 2, 0], 1, 0, "rubber");
		for (let i = 0; i < 6; i++) add(parts, thin(0.012, 0.38, 0.012), "#c8c4bc", [x, 0.22, 0.26], [0, 0, (i / 6) * Math.PI], 1, 0, "metal");
	}
	for (let i = 0; i < 6; i++) add(parts, thin(0.2, 0.025, 0.72), i % 2 ? "#e8dcc4" : "#8a3040", [-0.5 + i * 0.2, 1.58, 0], [-0.18, 0, 0], 1, 0, "cloth");
	add(parts, post(0.025, 0.025, 0.72, 5), "#5a4030", [-0.55, 1.22, 0.28], [0, 0, 0], 1, 0, "wood");
	add(parts, post(0.025, 0.025, 0.72, 5), "#5a4030", [0.55, 1.22, 0.28], [0, 0, 0], 1, 0, "wood");
	add(parts, post(0.025, 0.025, 0.72, 5), "#5a4030", [-0.55, 1.22, -0.28], [0, 0, 0], 1, 0, "wood");
	add(parts, post(0.025, 0.025, 0.72, 5), "#5a4030", [0.55, 1.22, -0.28], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(0.26, 0.035, 0.26, 0.012), "#8a6248", [0.72, 0.42, 0.38], [0, 0.3, 0], 1, 0, "wood");
	add(parts, thin(0.035, 0.4, 0.035), "#5a4030", [0.72, 0.2, 0.38], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.7, 0.04, 0.18), "#8a6248", [0, 0.95, 0.38], [0, 0, 0], 1, 0, "wood");
	return parts;
});

export const newsstand = mold(() => {
	const parts = [];
	add(parts, brick(0.92, 1.12, 0.52, 0.035), "#3a5a48", [0, 0.68, 0], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(1.12, 0.06, 0.78, 0.02), "#2a3e34", [0, 1.32, 0.1], [-0.22, 0, 0], 1, 0, "wood");
	add(parts, thin(1.05, 0.18, 0.04), "#8a3040", [0, 1.22, 0.42], [-0.35, 0, 0], 1, 0, "cloth");
	add(parts, brick(0.72, 0.55, 0.03, 0.012), "#d8d0c0", [0, 0.82, 0.27], [0, 0, 0], 1, 0, "paper");
	add(parts, brick(0.2, 0.26, 0.018), "#8a3040", [-0.2, 0.92, 0.3], [0, 0, 0.06], 1, 0, "paper");
	add(parts, brick(0.18, 0.24, 0.018), "#3a5a78", [0.1, 0.84, 0.3], [0, 0, -0.08], 1, 0, "paper");
	add(parts, brick(0.16, 0.2, 0.018), "#c4a060", [0.26, 0.72, 0.29], [0.08, 0, 0.1], 1, 0, "paper");
	add(parts, thin(0.14, 0.22, 0.012), "#d8d0c0", [-0.28, 0.7, 0.32], [0.1, 0.1, 0.08], 1, 0, "paper");
	add(parts, thin(0.7, 0.04, 0.12), "#2a3e34", [0, 0.52, 0.28], [0, 0, 0], 1, 0, "wood");
	add(parts, brick(0.7, 0.42, 0.04, 0.012), "#c8c0b0", [0, 0.28, 0.26], [0.1, 0, 0], 1, 0, "paper");
	add(parts, post(0.03, 0.035, 0.12, 6), "#3a3e48", [-0.32, 0.06, 0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, post(0.03, 0.035, 0.12, 6), "#3a3e48", [0.32, 0.06, 0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.04, 0.55, 0.04), "#3a5a48", [-0.42, 0.95, 0.22], [0.2, 0, 0], 1, 0, "wood");
	return parts;
});

export const crates = mold(() => {
	const parts = [];
	add(parts, brick(0.42, 0.26, 0.32, 0.02), "#8a6248", [0, 0.13, 0], [0, 0.1, 0], 1, 0, "wood");
	add(parts, brick(0.4, 0.24, 0.3, 0.02), "#7a563c", [0.08, 0.38, 0.04], [0, -0.15, 0], 1, 0, "wood");
	add(parts, brick(0.36, 0.22, 0.28, 0.02), "#8a6248", [-0.05, 0.61, -0.02], [0, 0.18, 0], 1, 0, "wood");
	for (let i = 0; i < 6; i++) add(parts, ball(0.048, 6, 5), "#d47830", [-0.1 + (i % 3) * 0.1, 0.76, -0.04 + Math.floor(i / 3) * 0.1], [0, 0, 0], 1, 0, "leaf");
	add(parts, lathe([[0.028, 0], [0.038, 0.02], [0.032, 0.15], [0.018, 0.17]], 7), "#3a6a48", [0.28, 0.18, 0.18], [0, 0, 0], 1, 0, "glass");
	add(parts, lathe([[0.026, 0], [0.036, 0.02], [0.03, 0.14]], 7), "#3a5a78", [0.36, 0.16, 0.12], [0, 0, 0], 1, 0, "glass");
	add(parts, brick(0.34, 0.035, 0.2, 0.012), "#c4a070", [0.42, 0.52, -0.1], [0.1, 0.3, 0], 1, 0, "wood");
	add(parts, ball(0.055, 6, 5), "#e8d8b0", [0.38, 0.57, -0.08], [0, 0, 0], [1.2, 0.55, 0.8], 0, "paper");
	add(parts, ball(0.048, 6, 5), "#e0d0a8", [0.5, 0.56, -0.12], [0, 0, 0], [1.1, 0.5, 0.75], 0, "paper");
	return parts;
});

export const ahwa = mold(() => {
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
});

export const manhole = mold(() => [
	[post(0.32, 0.32, 0.035, 12), "#3a3e48", [0, 0.018, 0], [0, 0, 0], 1, 0, "metal"],
	[ring(0.22, 0.014, Math.PI * 2, 12, 4), "#2a2e38", [0, 0.038, 0], [Math.PI / 2, 0, 0], 1, 0, "metal"],
	[thin(0.16, 0.016, 0.035), "#2a2e38", [0, 0.042, 0], [0, 0.4, 0], 1, 0, "metal"],
	[thin(0.16, 0.016, 0.035), "#2a2e38", [0, 0.042, 0], [0, -0.5, 0], 1, 0, "metal"],
]);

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

export const foldSign = mold(() => [
	[brick(0.4, 0.68, 0.035, 0.018), "#3a2a20", [0, 0.52, 0], [0.1, 0.2, 0], 1, 0, "wood"],
	[brick(0.4, 0.68, 0.035, 0.018), "#3a2a20", [0.08, 0.52, 0.12], [0.1, -0.35, 0], 1, 0, "wood"],
	[brick(0.3, 0.48, 0.016), "#d8d0c0", [0, 0.52, 0.025], [0.1, 0.2, 0], 1, 0, "paper"],
	[thin(0.22, 0.04, 0.012), "#8a3040", [0, 0.62, 0.035], [0.1, 0.2, 0], 1, 0, "paper"],
]);

export const hydrant = mold(() => [
	[lathe([[0.1, 0], [0.12, 0.04], [0.1, 0.26], [0.075, 0.4], [0.095, 0.46]], 8), "#8a3030", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	[post(0.035, 0.035, 0.14, 6), "#8a3030", [0.12, 0.26, 0], [0, 0, Math.PI / 2], 1, 0, "enamel"],
	[post(0.035, 0.035, 0.14, 6), "#8a3030", [-0.12, 0.26, 0], [0, 0, Math.PI / 2], 1, 0, "enamel"],
	[post(0.03, 0.03, 0.1, 6), "#6a2424", [0, 0.38, 0.1], [Math.PI / 2, 0, 0], 1, 0, "enamel"],
	[dome(0.075), "#6a2424", [0, 0.48, 0], [0, 0, 0], 1, 0, "enamel"],
	[ring(0.08, 0.012, Math.PI * 2, 8, 4), "#c8b070", [0, 0.18, 0], [Math.PI / 2, 0, 0], 1, 0, "gold"],
]);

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
