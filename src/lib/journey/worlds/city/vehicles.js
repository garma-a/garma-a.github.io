import { Shape } from "three";
import { mix } from "../../palettes.js";
import { ball, brick, cut, lathe, mold, post, ring } from "../mold.js";

/* Cars and bikes. Front toward +z, so a parked car along the kerb keeps its nose down the road. */

const add = (parts, geo, color, at, turn = [0, 0, 0], scale = 1, glow = 0, finish = "plastic") => {
	parts.push([geo, color, at, turn, scale, glow, finish]);
};
const thin = (w, h, d) => brick(w, h, d, 0.011);
const SIDE = [0, -Math.PI / 2, 0];

function wheel(parts, x, z, r = 0.27) {
	const out = x === 0 ? 1 : Math.sign(x);
	add(parts, ring(r * 0.78, r * 0.2, Math.PI * 2, 10, 4), "#1a1e24", [x, r, z], [0, Math.PI / 2, 0], 1, 0, "rubber");
	add(parts, post(r * 0.58, r * 0.58, 0.07, 20), "#c8c4bc", [x, r, z], [0, 0, Math.PI / 2], 1, 0, "metal");
	add(parts, post(r * 0.2, r * 0.2, 0.09, 20), "#8a8680", [x + out * 0.012, r, z], [0, 0, Math.PI / 2], 1, 0, "metal");
	for (let i = 0; i < 5; i++) {
		const a = (i / 5) * Math.PI * 2 + 0.3;
		add(parts, post(0.011, 0.011, 0.028, 20), "#5a5e66", [x + out * 0.042, r + Math.sin(a) * r * 0.32, z + Math.cos(a) * r * 0.32], [0, 0, Math.PI / 2], 1, 0, "metal");
	}
}

function arch(parts, x, z, r = 0.36) {
	add(parts, ring(r, 0.02, Math.PI, 8, 3), "#1c1814", [x, r * 0.72, z], [0, Math.PI / 2, 0], 1, 0, "rubber");
}

function lamp(parts, x, y, z, color, glow, face = 1) {
	add(parts, ring(0.058, 0.01, Math.PI * 2, 12, 5), "#d8d4cc", [x, y, z], [face < 0 ? Math.PI : 0, 0, 0], 1, 0, "metal");
	add(parts, ball(0.04, 8, 6), color, [x, y, z + face * 0.016], [0, 0, 0], 1, glow, "glass");
}

function carBody() {
	const s = new Shape();
	s.moveTo(-1.95, 0.2);
	s.lineTo(-1.62, 0.2);
	s.absarc(-1.22, 0.2, 0.38, Math.PI, 0, true);
	s.lineTo(0.84, 0.2);
	s.absarc(1.22, 0.2, 0.38, Math.PI, 0, true);
	s.lineTo(1.86, 0.22);
	s.quadraticCurveTo(1.96, 0.28, 1.94, 0.42);
	s.lineTo(1.78, 0.58);
	s.lineTo(1.42, 0.7);
	s.lineTo(0.48, 0.74);
	s.lineTo(-1.48, 0.76);
	s.lineTo(-1.78, 0.64);
	s.quadraticCurveTo(-1.96, 0.48, -1.95, 0.2);
	return cut(s, 1.6, 0.03, 5);
}

function carCabin() {
	const s = new Shape();
	s.moveTo(-1.12, 0.72);
	s.lineTo(0.42, 0.72);
	s.lineTo(0.18, 1.34);
	s.lineTo(-0.86, 1.38);
	s.closePath();
	return cut(s, 1.28, 0.025, 4);
}

export const car = mold(() => {
	const parts = [];
	const paint = "#b7aea0";
	const glass = mix("#c5dcea", "#4a6880", 0.28);
	add(parts, carBody(), paint, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, carCabin(), paint, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, thin(1.16, 0.5, 0.02), glass, [0, 1.04, 0.32], [0.52, 0, 0], 1, 0.28, "glass");
	add(parts, thin(1.1, 0.38, 0.02), glass, [0, 1.05, -0.98], [-0.42, 0, 0], 1, 0.18, "glass");
	add(parts, thin(0.02, 0.4, 0.42), glass, [0.65, 1.05, 0.02], [0, 0, 0], 1, 0.22, "glass");
	add(parts, thin(0.02, 0.4, 0.42), glass, [-0.65, 1.05, 0.02], [0, 0, 0], 1, 0.22, "glass");
	add(parts, thin(0.02, 0.36, 0.34), glass, [0.65, 1.03, -0.5], [0, 0, 0], 1, 0.16, "glass");
	add(parts, thin(0.02, 0.36, 0.34), glass, [-0.65, 1.03, -0.5], [0, 0, 0], 1, 0.16, "glass");
	add(parts, thin(0.035, 0.42, 0.05), paint, [0.66, 1.04, -0.22], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.035, 0.42, 0.05), paint, [-0.66, 1.04, -0.22], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(1.46, 0.07, 0.1), "#d8d4cc", [0, 0.3, 1.9], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.46, 0.07, 0.1), "#d8d4cc", [0, 0.3, -1.9], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.4, 0.14, 0.03), "#2a2e38", [0, 0.48, 1.92], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < 3; i++) add(parts, thin(0.34, 0.01, 0.016), "#8a8680", [0, 0.45 + i * 0.03, 1.94], [0, 0, 0], 1, 0, "metal");
	lamp(parts, 0.52, 0.5, 1.9, "#ffe2b0", 1.2, 1);
	lamp(parts, -0.52, 0.5, 1.9, "#ffe2b0", 1.2, 1);
	lamp(parts, 0.52, 0.5, -1.9, "#c44848", 0.55, -1);
	lamp(parts, -0.52, 0.5, -1.9, "#c44848", 0.55, -1);
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [0.7, 0.48, 1.86], [0, 0, 0], 1, 0.4, "glass");
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [-0.7, 0.48, 1.86], [0, 0, 0], 1, 0.4, "glass");
	add(parts, thin(0.012, 0.26, 0.62), mix(paint, "#1a1e24", 0.4), [0.8, 0.58, 0.12], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.012, 0.26, 0.62), mix(paint, "#1a1e24", 0.4), [-0.8, 0.58, 0.12], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.028, 0.022, 0.09), "#d8d4cc", [0.81, 0.66, 0.26], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.028, 0.022, 0.09), "#d8d4cc", [-0.81, 0.66, 0.26], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.1, 0.05, 0.07), paint, [0.82, 0.9, 0.38], [0, 0.25, 0], 1, 0, "enamel");
	add(parts, thin(0.1, 0.05, 0.07), paint, [-0.82, 0.9, 0.38], [0, -0.25, 0], 1, 0, "enamel");
	add(parts, thin(0.018, 0.01, 0.26), "#2a2e38", [0.16, 0.78, 0.58], [0.55, 0.18, 0], 1, 0, "rubber");
	add(parts, thin(0.018, 0.01, 0.26), "#2a2e38", [-0.14, 0.78, 0.58], [0.55, -0.12, 0], 1, 0, "rubber");
	add(parts, thin(0.32, 0.09, 0.016), "#e8e0c8", [0, 0.38, 1.96], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.32, 0.09, 0.016), "#e8e0c8", [0, 0.38, -1.96], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.86, 0.025, 1.05), "#8a8680", [0, 1.4, -0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.025, 0.04, 1.0), "#6a6e76", [-0.38, 1.43, -0.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.025, 0.04, 1.0), "#6a6e76", [0.38, 1.43, -0.16], [0, 0, 0], 1, 0, "metal");
	for (const z of [1.22, -1.22]) {
		wheel(parts, 0.66, z);
		wheel(parts, -0.66, z);
		arch(parts, 0.79, z, 0.37);
		arch(parts, -0.79, z, 0.37);
	}
	return parts;
});

function busBody() {
	const s = new Shape();
	s.moveTo(-2.2, 0.22);
	s.lineTo(-1.7, 0.22);
	s.absarc(-1.28, 0.22, 0.4, Math.PI, 0, true);
	s.lineTo(0.98, 0.22);
	s.absarc(1.38, 0.22, 0.4, Math.PI, 0, true);
	s.lineTo(2.12, 0.26);
	s.quadraticCurveTo(2.24, 0.36, 2.2, 0.62);
	s.lineTo(2.1, 0.98);
	s.lineTo(-2.08, 1.02);
	s.quadraticCurveTo(-2.24, 0.78, -2.2, 0.22);
	return cut(s, 1.72, 0.03, 5);
}

function busCabin() {
	const s = new Shape();
	s.moveTo(-1.98, 0.98);
	s.lineTo(1.52, 0.98);
	s.lineTo(1.22, 1.88);
	s.lineTo(-1.8, 1.94);
	s.closePath();
	return cut(s, 1.52, 0.028, 4);
}

export const microbus = mold(() => {
	const parts = [];
	const white = "#d8d2c8";
	const glass = mix("#c5dcea", "#4a6880", 0.26);
	add(parts, busBody(), white, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, busCabin(), white, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, thin(1.74, 0.07, 3.5), "#3a6aaa", [0, 0.9, 0], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(1.28, 0.5, 0.02), glass, [0, 1.46, 1.42], [0.32, 0, 0], 1, 0.24, "glass");
	add(parts, thin(1.22, 0.38, 0.02), glass, [0, 1.5, -1.9], [0, 0, 0], 1, 0.16, "glass");
	for (const x of [0.8, -0.8]) {
		add(parts, thin(0.025, 0.5, 0.7), glass, [x, 1.48, 0.78], [0, 0, 0], 1, 0.28, "glass");
		add(parts, thin(0.025, 0.5, 0.7), glass, [x, 1.48, -0.08], [0, 0, 0], 1, 0.28, "glass");
		add(parts, thin(0.025, 0.46, 0.55), glass, [x, 1.46, -0.9], [0, 0, 0], 1, 0.22, "glass");
		add(parts, thin(0.04, 0.52, 0.045), white, [x, 1.48, 0.36], [0, 0, 0], 1, 0, "enamel");
		add(parts, thin(0.04, 0.52, 0.045), white, [x, 1.48, -0.5], [0, 0, 0], 1, 0, "enamel");
	}
	add(parts, thin(0.016, 0.62, 0.46), mix(white, "#6a6e76", 0.2), [0.86, 0.72, 0.38], [0, 0, 0], 1, 0, "enamel");
	add(parts, thin(0.02, 0.02, 0.08), "#d8d4cc", [0.88, 0.78, 0.52], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.52, 0.07, 0.1), "#d8d4cc", [0, 0.34, 2.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.52, 0.07, 0.1), "#d8d4cc", [0, 0.34, -2.16], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.46, 0.16, 0.03), "#2a2e38", [0, 0.58, 2.18], [0, 0, 0], 1, 0, "metal");
	lamp(parts, 0.55, 0.64, 2.16, "#ffe2b0", 1.2, 1);
	lamp(parts, -0.55, 0.64, 2.16, "#ffe2b0", 1.2, 1);
	lamp(parts, 0.55, 0.66, -2.16, "#c44848", 0.5, -1);
	lamp(parts, -0.55, 0.66, -2.16, "#c44848", 0.5, -1);
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [0.76, 0.58, 2.1], [0, 0, 0], 1, 0.35, "glass");
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [-0.76, 0.58, 2.1], [0, 0, 0], 1, 0.35, "glass");
	add(parts, thin(0.028, 0.022, 0.09), "#d8d4cc", [0.87, 0.9, 0.66], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.12, 0.06, 0.07), white, [0.9, 1.18, 1.28], [0, 0.25, 0], 1, 0, "enamel");
	add(parts, thin(0.12, 0.06, 0.07), white, [-0.9, 1.18, 1.28], [0, -0.25, 0], 1, 0, "enamel");
	add(parts, thin(0.018, 0.01, 0.28), "#2a2e38", [0.18, 1.2, 1.72], [0.42, 0.12, 0], 1, 0, "rubber");
	add(parts, thin(0.34, 0.09, 0.016), "#e8e0c8", [0, 0.44, 2.22], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(1.0, 0.025, 1.3), "#8a8680", [0, 1.98, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.025, 0.05, 1.25), "#6a6e76", [-0.44, 2.02, -0.18], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.025, 0.05, 1.25), "#6a6e76", [0.44, 2.02, -0.18], [0, 0, 0], 1, 0, "metal");
	for (const z of [1.38, -1.28]) {
		wheel(parts, 0.7, z);
		wheel(parts, -0.7, z);
		arch(parts, 0.85, z, 0.39);
		arch(parts, -0.85, z, 0.39);
	}
	return parts;
});

function tukBody() {
	const s = new Shape();
	s.moveTo(-1.18, 0.22);
	s.lineTo(-0.78, 0.22);
	s.absarc(-0.42, 0.22, 0.32, Math.PI, 0, true);
	s.lineTo(0.62, 0.22);
	s.absarc(0.92, 0.22, 0.28, Math.PI, 0, true);
	s.lineTo(1.16, 0.36);
	s.lineTo(1.08, 0.72);
	s.lineTo(0.62, 0.92);
	s.lineTo(-0.98, 0.9);
	s.lineTo(-1.18, 0.52);
	s.closePath();
	return cut(s, 1.18, 0.028, 5);
}

export const tuktuk = mold(() => {
	const parts = [];
	const green = "#2f6a4c";
	const glass = mix("#c5dcea", "#4a6880", 0.24);
	add(parts, tukBody(), green, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, thin(1.08, 0.035, 1.2), "#1a3e30", [0, 1.5, -0.12], [0.04, 0, 0], 1, 0, "cloth");
	for (const [x, z] of [[-0.5, 0.4], [0.5, 0.4], [-0.5, -0.68], [0.5, -0.68]]) {
		add(parts, post(0.018, 0.018, 0.58, 6), "#d8d4cc", [x, 1.2, z], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(0.9, 0.42, 0.018), mix(glass, "#e8f2f6", 0.35), [0, 1.16, 0.7], [0.16, 0, 0], 1, 0.32, "glass");
	add(parts, thin(0.018, 0.34, 0.42), mix(glass, "#e8f2f6", 0.3), [0.58, 1.14, -0.08], [0, 0, 0], 1, 0.24, "glass");
	add(parts, thin(0.018, 0.34, 0.42), mix(glass, "#e8f2f6", 0.3), [-0.58, 1.14, -0.08], [0, 0, 0], 1, 0.24, "glass");
	add(parts, thin(0.68, 0.07, 0.36), "#3a2418", [0, 0.64, -0.22], [0, 0, 0], 1, 0, "leather");
	add(parts, thin(0.64, 0.26, 0.035), "#3a2418", [0, 0.82, -0.42], [0.18, 0, 0], 1, 0, "leather");
	add(parts, thin(0.26, 0.018, 0.018), "#d8d4cc", [0, 0.9, 0.58], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(1.02, 0.05, 0.07), "#d8d4cc", [0, 0.32, 1.14], [0, 0, 0], 1, 0, "metal");
	lamp(parts, 0, 0.66, 1.12, "#ffe2b0", 1.15, 1);
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [0.4, 0.58, 1.06], [0, 0, 0], 1, 0.35, "glass");
	add(parts, thin(0.07, 0.035, 0.025), "#e0a040", [-0.4, 0.58, 1.06], [0, 0, 0], 1, 0.35, "glass");
	add(parts, thin(0.26, 0.07, 0.016), "#e8e0c8", [0, 0.4, 1.18], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.09, 0.045, 0.05), green, [0.6, 0.98, 0.36], [0, 0.2, 0], 1, 0, "enamel");
	add(parts, thin(0.09, 0.045, 0.05), green, [-0.6, 0.98, 0.36], [0, -0.2, 0], 1, 0, "enamel");
	add(parts, thin(0.016, 0.01, 0.18), "#2a2e38", [0.08, 1.28, 0.78], [0.3, 0, 0], 1, 0, "rubber");
	wheel(parts, 0, 0.92, 0.22);
	wheel(parts, 0.46, -0.42, 0.22);
	wheel(parts, -0.46, -0.42, 0.22);
	arch(parts, 0.58, -0.42, 0.3);
	arch(parts, -0.58, -0.42, 0.3);
	return parts;
});

function scooterBody() {
	const s = new Shape();
	s.moveTo(-0.78, 0.16);
	s.lineTo(-0.5, 0.16);
	s.absarc(-0.28, 0.16, 0.24, Math.PI, 0, true);
	s.lineTo(0.22, 0.16);
	s.absarc(0.46, 0.16, 0.24, Math.PI, 0, true);
	s.lineTo(0.7, 0.22);
	s.lineTo(0.74, 0.48);
	s.lineTo(0.52, 0.78);
	s.lineTo(0.28, 0.7);
	s.lineTo(0.08, 0.52);
	s.lineTo(-0.22, 0.5);
	s.lineTo(-0.58, 0.58);
	s.lineTo(-0.78, 0.36);
	s.closePath();
	return cut(s, 0.46, 0.022, 5);
}

export const scooter = mold(() => {
	const parts = [];
	const paint = "#c45a42";
	const glass = mix("#c5dcea", "#4a6880", 0.3);
	add(parts, scooterBody(), paint, [0, 0, 0], SIDE, 1, 0, "enamel");
	add(parts, thin(0.26, 0.05, 0.3), "#2a2420", [0, 0.6, -0.1], [0, 0, 0], 1, 0, "leather");
	add(parts, thin(0.34, 0.016, 0.016), "#d8d4cc", [0, 0.9, 0.46], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.016, 0.26, 0.016), "#d8d4cc", [0, 0.76, 0.48], [0.25, 0, 0], 1, 0, "metal");
	add(parts, thin(0.16, 0.12, 0.012), mix(glass, "#e8f2f6", 0.3), [0, 0.78, 0.58], [-0.35, 0, 0], 1, 0.24, "glass");
	lamp(parts, 0, 0.58, 0.7, "#ffe2b0", 1.1, 1);
	add(parts, thin(0.07, 0.035, 0.016), "#c44848", [0, 0.46, -0.74], [0, 0, 0], 1, 0.35, "glass");
	add(parts, thin(0.14, 0.05, 0.016), "#e8e0c8", [0, 0.3, -0.76], [0, 0, 0], 1, 0, "paper");
	add(parts, thin(0.08, 0.035, 0.04), paint, [0.2, 0.8, 0.4], [0, 0.25, 0], 1, 0, "enamel");
	add(parts, thin(0.08, 0.035, 0.04), paint, [-0.2, 0.8, 0.4], [0, -0.25, 0], 1, 0, "enamel");
	wheel(parts, 0.12, 0.46, 0.2);
	wheel(parts, 0.12, -0.28, 0.2);
	arch(parts, 0.22, 0.46, 0.26);
	arch(parts, 0.22, -0.28, 0.26);
	return parts;
});

export const bicycle = mold(() => {
	const parts = [];
	const frame = "#3a5a78";
	for (const x of [-0.42, 0.42]) {
		add(parts, ring(0.27, 0.028, Math.PI * 2, 12, 6), "#1a1e24", [x, 0.28, 0], [0, Math.PI / 2, 0], 1, 0, "rubber");
		add(parts, ring(0.24, 0.01, Math.PI * 2, 10, 4), "#c8c4bc", [x, 0.28, 0], [0, Math.PI / 2, 0], 1, 0, "metal");
		add(parts, post(0.03, 0.03, 0.04, 6), "#8a8680", [x, 0.28, 0], [Math.PI / 2, 0, 0], 1, 0, "metal");
		for (let i = 0; i < 6; i++) add(parts, thin(0.01, 0.46, 0.01), "#c8c4bc", [x, 0.28, 0], [0, 0, (i / 6) * Math.PI], 1, 0, "metal");
	}
	add(parts, post(0.016, 0.016, 0.62, 6), frame, [-0.02, 0.52, 0], [0, 0, 1.15], 1, 0, "metal");
	add(parts, post(0.016, 0.016, 0.52, 6), frame, [-0.16, 0.52, 0], [0, 0, 0.42], 1, 0, "metal");
	add(parts, post(0.016, 0.016, 0.5, 6), frame, [0.14, 0.5, 0], [0, 0, -0.55], 1, 0, "metal");
	add(parts, post(0.015, 0.015, 0.4, 6), frame, [0.3, 0.58, 0], [0, 0, 0.12], 1, 0, "metal");
	add(parts, post(0.014, 0.014, 0.38, 6), frame, [-0.28, 0.48, 0], [0, 0, -0.7], 1, 0, "metal");
	add(parts, brick(0.2, 0.035, 0.09, 0.012), "#2a2420", [-0.1, 0.76, 0], [0, 0, 0], 1, 0, "leather");
	add(parts, thin(0.26, 0.018, 0.018), "#c8c4bc", [0.36, 0.8, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.018, 0.12, 0.018), "#c8c4bc", [0.36, 0.74, 0.1], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.018, 0.12, 0.018), "#c8c4bc", [0.36, 0.74, -0.1], [0, 0, 0], 1, 0, "metal");
	add(parts, brick(0.2, 0.12, 0.14, 0.018), "#c4a070", [0.42, 0.68, 0], [0, 0, 0], 1, 0, "wood");
	add(parts, ring(0.045, 0.01, Math.PI * 1.5, 8, 4), "#8a8680", [-0.04, 0.4, 0.04], [0.4, 0.3, 0], 1, 0, "metal");
	add(parts, thin(0.08, 0.02, 0.04), "#2a2e38", [-0.42, 0.52, 0], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.02, 0.55, 0.02), "#8a8680", [-0.18, 0.28, 0.08], [0.15, 0, 0.2], 1, 0, "metal");
	return parts;
});
