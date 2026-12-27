import { mix } from "../../palettes.js";
import { ball, brick, cone, dome, lathe, mold, post } from "../mold.js";

/* Downtown houses. Origin is the middle of the front wall, on the ground, front toward +z.
   The visitor sees the front and one side, so the back stays a plain wall. */

const dice = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

const HOME = { wall: "#7a84b4", wall2: "#9498c4", roof: "#2a3160", wood: "#7a5a4c", accent: "#ffb870" };
const GROUND = 3.2;
const STOREY = 2.7;
const DOOR = 2.15;
const thin = (w, h, d) => brick(w, h, d, 0.011);
const mass = (w, h, d, r = 0.04) => brick(w, h, d, r);

const add = (parts, geo, color, at, turn = [0, 0, 0], scale = 1, glow = 0, finish = "plaster") => {
	parts.push([geo, color, at, turn, scale, glow, finish]);
};

function windowAt(parts, x, y, z, w, h, tones, seed, face = "front", rich = true) {
	const along = face === "front";
	const nx = along ? 0 : face === "left" ? -1 : 1;
	const yaw = along ? 0 : (nx * Math.PI) / 2;
	const put = (geo, color, dx, dy, dz, angles = [0, 0, 0], glow = 0, finish = "plaster") => {
		const px = along ? x + dx : x + nx * dz;
		const pz = along ? z + dz : z + dx;
		add(parts, geo, color, [px, y + dy, pz], [angles[0], angles[1] + yaw, angles[2]], 1, glow, finish);
	};
	const frame = mix(tones.wood, "#2a2420", 0.42);
	const lit = dice(seed) > 0.55;
	const glow = 0.9 + dice(seed + 1) * 0.4;
	const pane = lit ? mix("#ffd9a0", "#ffb870", dice(seed + 2)) : "#1a2c48";
	put(thin(w + 0.08, h + 0.08, 0.1), mix(tones.wall, "#161a24", 0.28), 0, 0, -0.06);
	put(thin(w + 0.18, 0.07, 0.06), frame, 0, h / 2 + 0.02, 0.02, [0, 0, 0], 0, "wood");
	put(thin(w + 0.18, 0.07, 0.06), frame, 0, -h / 2 - 0.02, 0.02, [0, 0, 0], 0, "wood");
	put(thin(0.07, h + 0.1, 0.06), frame, -w / 2 - 0.02, 0, 0.02, [0, 0, 0], 0, "wood");
	put(thin(0.07, h + 0.1, 0.06), frame, w / 2 + 0.02, 0, 0.02, [0, 0, 0], 0, "wood");
	if (rich) {
		put(thin(0.035, h - 0.08, 0.03), frame, 0, 0, 0.028, [0, 0, 0], 0, "wood");
		put(thin(w - 0.08, 0.03, 0.028), frame, 0, 0.06, 0.028, [0, 0, 0], 0, "wood");
	}
	put(thin(w - 0.1, h - 0.1, 0.018), pane, 0, 0, 0.006, [0, 0, 0], lit ? glow : 0, lit && rich ? "window" : "glass");
	if (lit && rich) {
		const kind = dice(seed + 7);
		if (kind < 0.28) put(thin(w * 0.42, h * 0.7, 0.012), mix("#c45a62", pane, 0.25), -w * 0.18, -0.02, 0.02, [0, 0, 0], 0.15, "cloth");
		else if (kind < 0.5) {
			put(lathe([[0.03, 0], [0.05, 0.02], [0.04, 0.08]], 6), "#8a5a40", w * 0.16, -h * 0.22, 0.02, [0, 0, 0], 0, "stone");
			put(ball(0.07, 6, 4), "#3f7f4c", w * 0.16, -h * 0.08, 0.02, [0, 0, 0], 0, "leaf");
		} else if (kind < 0.72) put(ball(0.035, 6, 4), "#ffe2b0", -w * 0.12, h * 0.18, 0.02, [0, 0, 0], 1.2, "glass");
		else put(thin(w * 0.16, h * 0.38, 0.012), "#2a2430", w * 0.1, -h * 0.12, 0.02, [0, 0, 0], 0, "cloth");
	}
	put(thin(w + 0.28, 0.07, 0.16), mix(tones.wall2, "#b8a890", 0.42), 0, -h / 2 - 0.09, 0.06, [0, 0, 0], 0, "stone");
	put(thin(w + 0.2, 0.045, 0.09), mix(tones.wall2, "#d0c4b0", 0.28), 0, h / 2 + 0.09, 0.035, [0, 0, 0], 0, "stone");
	if (rich && dice(seed + 3) > 0.58) {
		const wood = mix(tones.wood, dice(seed + 4) > 0.5 ? "#3a5c40" : "#5a3428", 0.48);
		const open = 0.62 + dice(seed + 5) * 0.4;
		const shutter = (sx, swing) => {
			put(thin(w * 0.46, h - 0.06, 0.035), wood, sx, 0, 0.07, [0, swing, 0], 0, "wood");
			put(thin(w * 0.38, 0.022, 0.016), mix(wood, "#c8b090", 0.18), sx, -h * 0.18, 0.09, [0, swing, 0], 0, "wood");
			put(thin(w * 0.38, 0.022, 0.016), mix(wood, "#c8b090", 0.18), sx, h * 0.16, 0.09, [0, swing, 0], 0, "wood");
		};
		shutter(-w * 0.52, open);
		if (dice(seed + 6) > 0.3) shutter(w * 0.52, -open * 0.82);
	}
}

function balcony(parts, x, y, z, wide, tones, seed, rich) {
	const slab = mix(tones.wall2, "#b8a890", 0.38);
	const iron = mix("#2a2e38", tones.wood, 0.22);
	add(parts, mass(wide, 0.09, 0.74, 0.025), slab, [x, y, z + 0.34], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(wide + 0.04, 0.04, 0.08), mix(slab, "#161a24", 0.12), [x, y - 0.05, z + 0.68], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(0.07, 0.14, 0.66), mix(slab, tones.wall, 0.2), [x - wide / 2 + 0.04, y - 0.09, z + 0.3], [0, 0, 0], 1, 0, "stone");
	add(parts, thin(0.07, 0.14, 0.66), mix(slab, tones.wall, 0.2), [x + wide / 2 - 0.04, y - 0.09, z + 0.3], [0, 0, 0], 1, 0, "stone");
	const posts = rich ? 6 + Math.floor(dice(seed) * 2) : 5;
	for (let i = 0; i < posts; i++) {
		const px = x - wide / 2 + 0.07 + (i / (posts - 1)) * (wide - 0.14);
		add(parts, post(0.01, 0.012, 0.86, 5), iron, [px, y + 0.48, z + 0.66], [0, 0, 0], 1, 0, "metal");
	}
	add(parts, thin(wide + 0.02, 0.028, 0.028), iron, [x, y + 0.92, z + 0.66], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.028, 0.028, 0.64), iron, [x - wide / 2, y + 0.92, z + 0.34], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.028, 0.028, 0.64), iron, [x + wide / 2, y + 0.92, z + 0.34], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(wide, 0.02, 0.02), iron, [x, y + 0.16, z + 0.66], [0, 0, 0], 1, 0, "metal");
	if (!rich) return;
	const kind = dice(seed + 2);
	if (kind < 0.34) {
		add(parts, lathe([[0.07, 0], [0.11, 0.02], [0.12, 0.15], [0.09, 0.17]], 8), mix(tones.wood, "#8a4a32", 0.35), [x - wide * 0.28, y + 0.09, z + 0.26], [0, 0, 0], 1, 0, "stone");
		add(parts, ball(0.14, 7, 5), "#3f7f4c", [x - wide * 0.28, y + 0.34, z + 0.26], [0, 0, 0], [1.15, 0.78, 1], 0, "leaf");
		add(parts, ball(0.08, 6, 5), "#5a9a56", [x - wide * 0.2, y + 0.4, z + 0.32], [0, 0, 0], 1, 0, "leaf");
	} else if (kind < 0.58) {
		add(parts, thin(0.38, 0.03, 0.34), mix(tones.wood, "#c4a882", 0.35), [x + wide * 0.18, y + 0.48, z + 0.22], [0.18, 0.45, 0.06], 1, 0, "wood");
		add(parts, thin(0.03, 0.46, 0.03), tones.wood, [x + wide * 0.18, y + 0.24, z + 0.18], [0.1, 0.45, 0], 1, 0, "wood");
		add(parts, thin(0.26, 0.028, 0.26), mix(tones.wood, "#c4a882", 0.2), [x + wide * 0.18, y + 0.26, z + 0.2], [0, 0.45, 0], 1, 0, "wood");
	} else if (kind < 0.82) {
		const cloth = ["#b85a62", "#d4c49a", "#4a6884", "#c8b898"];
		add(parts, thin(wide * 0.7, 0.01, 0.01), iron, [x, y + 0.8, z + 0.58], [0, 0, 0], 1, 0, "metal");
		for (let i = 0; i < 4; i++) {
			const cx = x - wide * 0.26 + i * 0.17;
			const drop = 0.36 + dice(seed + i) * 0.14;
			add(parts, thin(0.14, drop, 0.016), cloth[i], [cx, y + 0.8 - drop / 2, z + 0.58], [0.05, (dice(seed + 8 + i) - 0.5) * 0.32, (dice(seed + 9 + i) - 0.5) * 0.16], 1, 0, "cloth");
		}
	} else {
		add(parts, mass(0.48, 0.3, 0.24, 0.02), "#b8b4ac", [x + wide * 0.16, y + 0.26, z + 0.18], [0, 0.08, 0], 1, 0, "enamel");
		add(parts, thin(0.4, 0.2, 0.025), "#8a8680", [x + wide * 0.16, y + 0.26, z + 0.31], [0, 0.08, 0], 1, 0, "metal");
		add(parts, thin(0.03, 0.62, 0.03), "#8a8680", [x + wide * 0.36, y - 0.08, z + 0.05], [0, 0, 0], 1, 0, "metal");
	}
}

function roofKit(parts, wide, deep, top, tones, seed, rich, style) {
	const roof = tones.roof;
	const wall = tones.wall;
	add(parts, mass(wide + 0.16, 0.1, deep + 0.1, 0.025), mix(roof, wall, 0.2), [0, top + 0.03, -deep / 2], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(wide + 0.08, 0.42, 0.1, 0.02), mix(wall, roof, 0.16), [0, top + 0.26, 0.02], [0, 0, 0], 1, 0, "plaster");
	add(parts, mass(0.1, 0.42, deep + 0.02, 0.02), mix(wall, roof, 0.16), [-wide / 2 - 0.01, top + 0.26, -deep / 2], [0, 0, 0], 1, 0, "plaster");
	add(parts, mass(0.1, 0.42, deep + 0.02, 0.02), mix(wall, roof, 0.16), [wide / 2 + 0.01, top + 0.26, -deep / 2], [0, 0, 0], 1, 0, "plaster");
	add(parts, mass(wide + 0.08, 0.42, 0.1, 0.02), mix(wall, roof, 0.16), [0, top + 0.26, -deep - 0.01], [0, 0, 0], 1, 0, "plaster");
	add(parts, thin(wide + 0.14, 0.05, 0.14), mix(tones.wall2, "#c8bca8", 0.28), [0, top + 0.49, 0.03], [0, 0, 0], 1, 0, "stone");
	if (style === "brick") {
		for (const sx of [-wide * 0.28, wide * 0.22]) {
			add(parts, mass(0.22, 0.72, 0.22, 0.025), mix(tones.wall2, "#8a4a3a", 0.45), [sx, top + 0.4, -deep * 0.35], [0, 0, 0], 1, 0, "bricks");
			if (rich) for (const k of [-0.045, 0.045]) add(parts, post(0.008, 0.008, 0.38, 5), "#8a8680", [sx + k, top + 0.92, -deep * 0.35], [0, 0, 0], 1, 0, "metal");
		}
	}
	const kind = Math.floor(dice(seed + 2) * 4);
	if (kind === 0) {
		const tankX = -wide * 0.16 + dice(seed) * 0.2;
		const tankZ = -deep * 0.48;
		add(parts, lathe([[0.02, 0], [0.32, 0.02], [0.34, 0.08], [0.33, 0.58], [0.28, 0.64], [0.08, 0.66]], 10), mix("#8a9098", "#d0ccc4", 0.22), [tankX, top + 0.92, tankZ], [0, 0, 0], 1, 0, "metal");
		add(parts, lathe([[0.06, 0], [0.08, 0.04], [0.04, 0.07]], 8), "#6a6e76", [tankX, top + 1.58, tankZ], [0, 0, 0], 1, 0, "metal");
		for (const [lx, lz] of [[-0.18, -0.14], [0.18, -0.14], [-0.18, 0.14], [0.16, 0.13]]) {
			add(parts, post(0.018, 0.022, 0.86, 5), "#5a5e66", [tankX + lx, top + 0.48, tankZ + lz], [0, 0, 0], 1, 0, "metal");
		}
		add(parts, thin(0.48, 0.035, 0.4), "#5a5e66", [tankX, top + 0.08, tankZ], [0, 0, 0], 1, 0, "metal");
	} else if (kind === 1) {
		const dishX = wide * 0.12 + dice(seed) * 0.1;
		const dishZ = -deep * 0.36;
		const aim = 0.7 + dice(seed + 3) * 0.3;
		const dish = lathe([[0.02, 0], [0.16, 0.02], [0.3, 0.07], [0.32, 0.11], [0.26, 0.09], [0.04, 0.035]], 10);
		add(parts, post(0.022, 0.026, 0.62, 5), "#5a5e66", [dishX, top + 0.4, dishZ], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.14, 0.035, 0.14), "#4a4e56", [dishX, top + 0.1, dishZ], [0, 0, 0], 1, 0, "metal");
		add(parts, dish, "#d8d4cc", [dishX, top + 0.78, dishZ], [1.12, aim, 0.08], 1, 0, "enamel");
		add(parts, post(0.008, 0.008, 0.2, 5), "#5a5e66", [dishX + 0.05, top + 0.88, dishZ + 0.14], [1.15, aim, 0], 1, 0, "metal");
	} else if (kind === 2 && rich) {
		add(parts, mass(0.68, 0.48, 0.54, 0.025), mix(tones.wood, "#5a4034", 0.25), [-wide * 0.18, top + 0.32, -deep * 0.62], [0, 0.1, 0], 1, 0, "wood");
		add(parts, thin(0.74, 0.04, 0.58), mix(tones.roof, tones.wood, 0.3), [-wide * 0.18, top + 0.58, -deep * 0.62], [0.08, 0.1, 0], 1, 0, "wood");
		add(parts, thin(0.09, 0.12, 0.025), "#161a24", [-wide * 0.18, top + 0.34, -deep * 0.34], [0, 0.1, 0], 1, 0, "wood");
	} else if (rich) {
		add(parts, thin(0.9, 0.01, 0.01), "#5a5e66", [0.04, top + 0.82, -deep * 0.46], [0, 0.16, 0], 1, 0, "metal");
		add(parts, thin(0.15, 0.28, 0.014), "#d4c49a", [-0.18, top + 0.66, -deep * 0.44], [0.07, 0.16, 0.1], 1, 0, "cloth");
		add(parts, thin(0.12, 0.32, 0.014), "#4a6884", [0.06, top + 0.64, -deep * 0.46], [-0.05, 0.12, -0.08], 1, 0, "cloth");
		add(parts, thin(0.14, 0.24, 0.014), "#b85a62", [0.24, top + 0.68, -deep * 0.48], [0.08, 0.2, 0.07], 1, 0, "cloth");
	}
	if (rich && dice(seed + 8) > 0.55) {
		add(parts, lathe([[0.06, 0], [0.1, 0.02], [0.11, 0.13], [0.08, 0.15]], 8), mix(tones.wood, "#8a4a32", 0.3), [wide * 0.28, top + 0.14, -0.32], [0, 0, 0], 1, 0, "stone");
		add(parts, ball(0.15, 7, 5), "#3f7f4c", [wide * 0.28, top + 0.36, -0.32], [0, 0, 0], [1.15, 0.72, 1], 0, "leaf");
	}
}

function cornice(parts, wide, deep, y, tones) {
	const stone = mix(tones.wall2, "#c8bca8", 0.36);
	add(parts, mass(wide + 0.22, 0.1, 0.2, 0.02), stone, [0, y, 0.06], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(0.2, 0.1, deep + 0.1, 0.02), stone, [-wide / 2 - 0.04, y, -deep / 2], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(0.2, 0.1, deep + 0.1, 0.02), stone, [wide / 2 + 0.04, y, -deep / 2], [0, 0, 0], 1, 0, "stone");
	const n = Math.max(4, Math.round(wide / 0.7));
	for (let i = 0; i < n; i++) {
		const x = -wide / 2 + 0.24 + (i / (n - 1)) * (wide - 0.48);
		add(parts, thin(0.08, 0.16, 0.1), mix(stone, tones.wall, 0.15), [x, y - 0.12, 0.04], [0, 0, 0], 1, 0, "stone");
	}
}

function cairoDoor(parts, x, tones, rich = true) {
	if (!rich) {
		const wood = mix(tones.wood, "#3a2418", 0.28);
		add(parts, brick(0.96, DOOR - 0.06, 0.06, 0.011), wood, [x, DOOR / 2 + 0.01, 0.035], [0, 0, 0], 1, 0, "wood");
		add(parts, brick(1.2, 0.1, 0.12, 0.011), mix(tones.wall2, "#cfc3ae", 0.48), [x, DOOR + 0.12, 0.04], [0, 0, 0], 1, 0, "stone");
		add(parts, ball(0.028, 8, 6), mix(tones.accent, "#ffe2b0", 0.15), [x, DOOR + 0.28, 0.2], [0, 0, 0], 1, 1.4, "glass");
		return;
	}
	const wood = mix(tones.wood, "#3a2418", 0.28);
	const stone = mix(tones.wall2, "#cfc3ae", 0.48);
	add(parts, thin(1.18, DOOR + 0.14, 0.1), mix(tones.wall, "#161a24", 0.22), [x, DOOR / 2 + 0.08, -0.02]);
	add(parts, mass(0.96, DOOR - 0.06, 0.06, 0.02), wood, [x, DOOR / 2 + 0.01, 0.035], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.38, 0.68, 0.02), mix(wood, "#161a24", 0.16), [x - 0.22, 1.46, 0.07], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.38, 0.68, 0.02), mix(wood, "#161a24", 0.16), [x + 0.22, 1.46, 0.07], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.38, 0.54, 0.02), mix(wood, "#161a24", 0.1), [x - 0.22, 0.5, 0.07], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.38, 0.54, 0.02), mix(wood, "#161a24", 0.1), [x + 0.22, 0.5, 0.07], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.035, DOOR - 0.12, 0.018), mix(wood, "#c8b090", 0.2), [x, DOOR / 2, 0.075], [0, 0, 0], 1, 0, "wood");
	add(parts, ball(0.026, 7, 5), mix(tones.accent, "#c8a060", 0.25), [x + 0.32, 1.02, 0.09], [0, 0, 0], 1, 0, "gold");
	add(parts, mass(1.38, 0.14, 0.16, 0.025), stone, [x, DOOR + 0.18, 0.05], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(0.18, 0.24, 0.14, 0.03), stone, [x, DOOR + 0.36, 0.07], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(0.12, DOOR + 0.1, 0.14, 0.02), stone, [x - 0.62, DOOR / 2 + 0.05, 0.04], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(0.12, DOOR + 0.1, 0.14, 0.02), stone, [x + 0.62, DOOR / 2 + 0.05, 0.04], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(1.42, 0.08, 0.42, 0.018), mix(stone, "#161a24", 0.08), [x, 0.04, 0.22], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(1.26, 0.07, 0.28, 0.018), mix(stone, "#161a24", 0.14), [x, 0.11, 0.12], [0, 0, 0], 1, 0, "stone");
	add(parts, mass(1.1, 0.06, 0.18, 0.016), mix(stone, "#161a24", 0.2), [x, 0.175, 0.05], [0, 0, 0], 1, 0, "stone");
	add(parts, post(0.028, 0.032, 0.14, 6), mix("#2a2e38", tones.wood, 0.3), [x, DOOR + 0.52, 0.1], [0, 0, 0], 1, 0, "metal");
	add(parts, thin(0.14, 0.03, 0.08), mix("#2a2e38", tones.wood, 0.3), [x, DOOR + 0.46, 0.14], [0, 0, 0], 1, 0, "metal");
	add(parts, cone(0.055, 0.04, 8), mix("#2a2e38", tones.wood, 0.25), [x, DOOR + 0.5, 0.14], [0, 0, 0], 1, 0, "metal");
	add(parts, ball(0.032, 10, 8), mix(tones.accent, "#ffe2b0", 0.15), [x, DOOR + 0.38, 0.24], [0, 0, 0], 1, 1.55, "glass");
}

function awning(parts, wx, wide, tones, rich) {
	const wood = tones.wood;
	const stripes = rich ? 7 : 4;
	const awningW = wide * 0.52;
	add(parts, thin(awningW + 0.06, 0.055, 0.06), wood, [wx, 2.78, 0.02], [0, 0, 0], 1, 0, "wood");
	add(parts, thin(0.03, 0.03, 1.12), mix("#2a2e38", wood, 0.3), [wx - awningW / 2 + 0.02, 2.28, 0.52], [-0.92, 0, 0], 1, 0, "metal");
	add(parts, thin(0.03, 0.03, 1.12), mix("#2a2e38", wood, 0.3), [wx + awningW / 2 - 0.02, 2.28, 0.52], [-0.92, 0, 0], 1, 0, "metal");
	add(parts, thin(awningW, 0.02, 0.08), mix("#2a2e38", wood, 0.25), [wx, 1.86, 1.12], [0, 0, 0], 1, 0, "metal");
	for (let i = 0; i < stripes; i++) {
		const sx = wx - awningW / 2 + (i + 0.5) * (awningW / stripes);
		const tone = i % 2 ? mix("#e4d8c0", tones.accent, 0.1) : mix("#6a3040", tones.wall, 0.2);
		const sag = 0.07 * Math.sin((i / (stripes - 1)) * Math.PI);
		add(parts, thin(awningW / stripes - 0.008, 0.018, 1.22), tone, [sx, 2.28 - sag, 0.58], [-0.88, 0, 0], 1, 0, "cloth");
		add(parts, thin(awningW / stripes - 0.012, 0.2, 0.018), mix(tone, "#161a24", 0.08), [sx, 1.82 - sag, 1.16], [0.12, 0, 0], 1, 0, "cloth");
		if (rich) add(parts, ball(0.048, 6, 4), tone, [sx, 1.7 - sag, 1.17], [0, 0, 0], [1.15, 0.7, 0.38], 0, "cloth");
	}
}

function shopFront(parts, wide, tones, seed, kind, rich) {
	const wood = tones.wood;
	const frame = mix(wood, "#c8b090", 0.32);
	if (kind === "cafe") {
		const wx = -wide * 0.16;
		add(parts, thin(wide * 0.5, 1.58, 0.08), mix("#c4a070", tones.accent, 0.28), [wx, 1.36, 0.01], [0, 0, 0], 1, 0.85);
		add(parts, thin(wide * 0.46, 0.04, 0.22), wood, [wx, 1.58, 0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.46, 0.04, 0.22), wood, [wx, 1.18, 0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.46, 0.04, 0.22), wood, [wx, 0.88, 0.05], [0, 0, 0], 1, 0, "wood");
		if (rich) {
			add(parts, lathe([[0.03, 0], [0.045, 0.02], [0.04, 0.1]], 7), "#c8a060", [wx - 0.32, 1.16, 0.02], [0, 0, 0], 1, 0, "gold");
			add(parts, lathe([[0.025, 0], [0.04, 0.02], [0.035, 0.09]], 7), "#8a8680", [wx - 0.14, 1.16, 0.03], [0, 0, 0], 1, 0, "metal");
			add(parts, thin(0.12, 0.16, 0.08), "#8a3040", [wx + 0.22, 1.22, 0.02], [0, 0.2, 0], 1, 0, "paper");
			add(parts, thin(0.1, 0.14, 0.07), "#3a5a78", [wx + 0.36, 1.2, 0.01], [0, -0.15, 0], 1, 0, "paper");
		}
		add(parts, thin(wide * 0.44, 1.4, 0.012), mix("#ffd9a0", "#8ab0c4", 0.45), [wx, 1.32, -0.01], [0, 0, 0], 1, 0.2, "glass");
		add(parts, thin(wide * 0.46, 0.07, 0.07), frame, [wx, 2.08, 0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.46, 0.09, 0.09), frame, [wx, 0.62, 0.05], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.07, 1.48, 0.07), frame, [wx - wide * 0.23, 1.35, 0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.07, 1.48, 0.07), frame, [wx + wide * 0.23, 1.35, 0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.04, 1.36, 0.035), frame, [wx, 1.32, 0.05], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.42, 0.035, 0.035), frame, [wx, 1.32, 0.05], [0, 0, 0], 1, 0, "wood");
		add(parts, mass(wide * 0.4, 0.07, 0.2, 0.018), mix(wood, "#3a2418", 0.2), [wx, 0.78, 0.07], [0, 0, 0], 1, 0, "wood");
		if (rich) {
			add(parts, lathe([[0.022, 0], [0.04, 0.025], [0.035, 0.08], [0.016, 0.1]], 7), "#e4dcc8", [wx - 0.26, 0.86, 0.1], [0, 0, 0], 1, 0, "enamel");
			add(parts, lathe([[0.018, 0], [0.034, 0.02], [0.028, 0.07]], 7), "#b85a42", [wx - 0.1, 0.85, 0.11], [0, 0, 0], 1, 0, "enamel");
			add(parts, lathe([[0.016, 0], [0.028, 0.018], [0.024, 0.065]], 7), "#d4c49a", [wx + 0.16, 0.84, 0.1], [0, 0, 0], 1, 0, "glass");
			add(parts, ball(0.035, 6, 5), mix(tones.accent, "#ffe2b0", 0.2), [wx + 0.08, 1.78, -0.04], [0, 0, 0], 1, 1.2, "glass");
			add(parts, thin(0.01, 0.16, 0.01), "#5a5e66", [wx + 0.08, 1.9, -0.04], [0, 0, 0], 1, 0, "metal");
		}
		cairoDoor(parts, wide * 0.3, tones, rich);
		awning(parts, wx, wide, tones, rich);
		add(parts, mass(1.16, 0.28, 0.06, 0.018), mix(wood, "#2a2018", 0.28), [wx, 2.86, 0.07], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(1.04, 0.18, 0.025), mix("#ffe2b0", tones.accent, 0.25), [wx, 2.86, 0.12], [0, 0, 0], 1, 1.35, "glass");
		add(parts, ball(0.028, 8, 6), "#ffe2b0", [wide * 0.3, 2.4, 0.24], [0, 0, 0], 1, 1.25, "glass");
	} else if (kind === "pharmacy") {
		add(parts, thin(wide * 0.52, 1.58, 0.08), mix("#d8efe4", "#ffd9a0", 0.2), [-0.18, 1.36, 0.01], [0, 0, 0], 1, 0.8);
		add(parts, thin(wide * 0.46, 0.04, 0.18), wood, [-0.18, 1.18, -0.02], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.46, 0.04, 0.18), wood, [-0.18, 1.52, -0.02], [0, 0, 0], 1, 0, "wood");
		if (rich) {
			for (let i = 0; i < 6; i++) add(parts, lathe([[0.018, 0], [0.028, 0.015], [0.024, 0.12]], 6), i % 2 ? "#e4f0e8" : "#c45a62", [-0.42 + i * 0.12, 1.2, 0.06], [0, 0, 0], 1, 0, "glass");
			for (let i = 0; i < 5; i++) add(parts, thin(0.07, 0.14, 0.05), i % 2 ? "#8ab89a" : "#e8d8b0", [-0.38 + i * 0.12, 1.62, 0.06], [0, 0, 0], 1, 0, "paper");
		}
		add(parts, thin(wide * 0.46, 1.42, 0.012), mix("#e8f4ee", "#8ab0c4", 0.3), [-0.18, 1.34, -0.01], [0, 0, 0], 1, 0.16, "glass");
		add(parts, thin(wide * 0.48, 0.07, 0.07), frame, [-0.18, 2.1, 0.06], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.48, 0.09, 0.09), frame, [-0.18, 0.62, 0.06], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.06, 1.42, 0.06), frame, [-0.18 - wide * 0.23, 1.34, 0.06], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.06, 1.42, 0.06), frame, [-0.18 + wide * 0.23, 1.34, 0.06], [0, 0, 0], 1, 0, "wood");
		cairoDoor(parts, wide * 0.3, tones, rich);
		add(parts, thin(0.44, 0.44, 0.06), "#2a6a48", [wide * 0.3, 2.58, 0.09], [0, 0, 0], 1, 0.3, "enamel");
		add(parts, thin(0.26, 0.07, 0.03), "#d8e8dc", [wide * 0.3, 2.58, 0.13], [0, 0, 0], 1, 0.95, "enamel");
		add(parts, thin(0.07, 0.26, 0.03), "#d8e8dc", [wide * 0.3, 2.58, 0.13], [0, 0, 0], 1, 0.95, "enamel");
		add(parts, thin(1.12, 0.26, 0.06), "#1a3e30", [-0.18, 2.84, 0.07], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(1.0, 0.16, 0.02), "#d8f0e4", [-0.18, 2.84, 0.11], [0, 0, 0], 1, 1.1, "glass");
	} else if (kind === "books") {
		const wx = -wide * 0.2;
		add(parts, thin(wide * 0.46, 1.68, 0.1), mix(wood, "#2a2018", 0.22), [wx, 1.38, -0.04], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.4, 1.42, 0.08), mix("#c4a070", tones.accent, 0.3), [wx, 1.36, 0.02], [0, 0, 0], 1, 0.75);
		cairoDoor(parts, wide * 0.34, tones, rich);
		if (rich) {
			const spines = ["#8a3040", "#3a5a78", "#b89450", "#4a6a48", "#6a4060"];
			add(parts, thin(wide * 0.38, 0.035, 0.14), wood, [wx, 0.92, 0.06], [0, 0, 0], 1, 0, "wood");
			add(parts, thin(wide * 0.38, 0.035, 0.14), wood, [wx, 1.28, 0.06], [0, 0, 0], 1, 0, "wood");
			add(parts, thin(wide * 0.38, 0.035, 0.14), wood, [wx, 1.64, 0.06], [0, 0, 0], 1, 0, "wood");
			for (let i = 0; i < 8; i++) add(parts, thin(0.055, 0.22 + dice(seed + i) * 0.1, 0.09), spines[i % 5], [wx - wide * 0.16 + i * 0.065, 1.06, 0.08], [0, 0, (dice(seed + 20 + i) - 0.5) * 0.12], 1, 0, "paper");
			for (let i = 0; i < 7; i++) add(parts, thin(0.05, 0.2 + dice(seed + 8 + i) * 0.08, 0.09), spines[(i + 2) % 5], [wx - wide * 0.14 + i * 0.065, 1.42, 0.08], [0, 0, (dice(seed + 30 + i) - 0.5) * 0.12], 1, 0, "paper");
			for (let i = 0; i < 6; i++) add(parts, thin(0.048, 0.18 + dice(seed + 14 + i) * 0.08, 0.08), spines[(i + 1) % 5], [wx - wide * 0.12 + i * 0.065, 1.76, 0.08], [0, 0, (dice(seed + 40 + i) - 0.5) * 0.1], 1, 0, "paper");
		}
		add(parts, thin(wide * 0.42, 1.48, 0.012), mix("#ffd9a0", "#8ab0c4", 0.45), [wx, 1.36, -0.01], [0, 0, 0], 1, 0.18, "glass");
		add(parts, thin(1.02, 0.26, 0.06), mix(wood, "#2a2018", 0.22), [wx, 2.84, 0.07], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(0.9, 0.16, 0.02), "#ffe2b0", [wx, 2.84, 0.11], [0, 0, 0], 1, 1.1, "glass");
	} else if (kind === "garage") {
		if (rich) {
			add(parts, thin(0.7, 0.035, 0.12), tones.wood, [-0.28, 1.16, 0.08], [0, 0, 0], 1, 0, "wood");
			add(parts, thin(0.7, 0.035, 0.12), tones.wood, [-0.28, 0.76, 0.08], [0, 0, 0], 1, 0, "wood");
			for (let i = 0; i < 5; i++) add(parts, lathe([[0.018, 0], [0.03, 0.012], [0.026, 0.09]], 6), i % 2 ? "#c45a42" : "#d8c48a", [-0.52 + i * 0.11, 0.82, 0.1], [0, 0, 0], 1, 0, "enamel");
			for (let i = 0; i < 4; i++) add(parts, thin(0.07, 0.13, 0.05), i % 2 ? "#3a5a78" : "#8a3040", [-0.5 + i * 0.12, 1.26, 0.1], [0, 0, 0], 1, 0, "paper");
			add(parts, ball(0.03, 8, 6), "#ffe2b0", [0.32, 1.38, 0.1], [0, 0, 0], 1, 1.25, "glass");
		}
		add(parts, thin(0.55, 0.42, 0.32), "#4a4038", [0.72, 0.24, 0.16], [0, 0.2, 0], 1, 0, "metal");
		add(parts, thin(0.42, 0.32, 0.28), "#6a4030", [1.05, 0.2, 0.22], [0, -0.15, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.72, 1.52, 0.05), mix("#2a2420", tones.wall, 0.15), [0.05, 0.8, 0.02], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(wide * 0.66, 1.42, 0.04), mix("#5a3a28", "#ffd2a0", 0.42), [0.05, 0.78, 0.05], [0, 0, 0], 1, 0.5);
		for (let i = 0; i < 4; i++) add(parts, thin(wide * 0.66, 0.1, 0.035), i % 2 ? "#c8c0b4" : "#6a6e76", [0.05, 2.28 - i * 0.12, 0.08], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(wide * 0.7, 0.07, 0.09), "#4a4e56", [0.05, 2.48, 0.03], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(wide * 0.66, 0.08, 0.04), "#8a8680", [0.05, 1.78, 0.09], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.08, 0.08, 0.04), "#c8b070", [0.05, 1.78, 0.12], [0, 0, 0], 1, 0, "gold");
	} else if (kind === "workshop") {
		add(parts, thin(wide * 0.62, 2.05, 0.06), mix("#2a3038", tones.accent, 0.16), [-0.08, 1.12, 0.02], [0, 0, 0], 1, 0.2);
		add(parts, thin(0.55, 0.7, 0.35), "#6a5a48", [-0.22, 0.42, 0.08], [0, 0.15, 0], 1, 0, "wood");
		add(parts, thin(0.7, 0.08, 0.4), "#8a8680", [0.18, 0.82, 0.1], [0, 0, 0], 1, 0, "metal");
		add(parts, mass(wide * 0.28, 2.05, 0.05, 0.018), mix("#b0b4b8", tones.roof, 0.08), [-wide * 0.32, 1.12, 0.08], [0, 0.85, 0], 1, 0, "metal");
		add(parts, mass(wide * 0.28, 2.05, 0.05, 0.018), mix("#9aa0a6", tones.roof, 0.08), [wide * 0.18, 1.12, 0.08], [0, -0.35, 0], 1, 0, "metal");
		add(parts, thin(0.08, 0.18, 0.04), "#c8b070", [-wide * 0.18, 1.08, 0.16], [0, 0.5, 0], 1, 0, "gold");
		add(parts, thin(0.08, 0.18, 0.04), "#c8b070", [wide * 0.08, 1.08, 0.14], [0, -0.2, 0], 1, 0, "gold");
		windowAt(parts, wide * 0.32, 1.7, 0, 0.68, 0.82, tones, seed + 4, "front", rich);
	} else if (kind === "modern") {
		add(parts, thin(wide * 0.4, 1.9, 0.05), mix("#3a2a20", tones.accent, 0.22), [-wide * 0.22, 1.18, -0.04], [0, 0, 0], 1, 0.22);
		add(parts, thin(0.55, 0.7, 0.08), tones.wood, [-wide * 0.28, 0.7, 0.02], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.4, 1.7, 0.04), mix("#e8c898", tones.accent, 0.18), [-wide * 0.22, 1.2, -0.02], [0, 0, 0], 1, 0.72);
		add(parts, thin(wide * 0.42, 2.05, 0.03), mix("#f0d2a4", tones.accent, 0.16), [-wide * 0.22, 1.22, 0.04], [0, 0, 0], 1, 0.55, "glass");
		if (rich) {
			add(parts, thin(wide * 0.32, 0.035, 0.12), tones.wood, [-wide * 0.22, 1.35, 0.02], [0, 0, 0], 1, 0, "wood");
			for (let i = 0; i < 4; i++) add(parts, thin(0.07, 0.16, 0.05), i % 2 ? "#8a3040" : "#3a5a78", [-wide * 0.34 + i * 0.1, 1.46, 0.05], [0, 0, 0], 1, 0, "paper");
		}
		add(parts, thin(wide * 0.44, 0.06, 0.06), tones.wood, [-wide * 0.22, 2.28, 0.05], [0, 0, 0], 1, 0, "wood");
		add(parts, thin(wide * 0.44, 0.08, 0.08), tones.wood, [-wide * 0.22, 0.22, 0.05], [0, 0, 0], 1, 0, "wood");
		cairoDoor(parts, wide * 0.28, tones, rich);
		if (rich) for (let i = 0; i < 7; i++) add(parts, thin(0.045, 2.15, 0.06), tones.wood, [wide * 0.02 + i * 0.1, 1.2, 0.08], [0, 0, 0], 1, 0, "wood");
	} else {
		cairoDoor(parts, -wide * 0.16, tones, rich);
		windowAt(parts, wide * 0.24, 1.55, 0, 0.8, 1.4, tones, seed + 9, "front", rich);
		add(parts, thin(0.7, 0.16, 0.03), "#ffe2b0", [-wide * 0.16, DOOR + 0.28, 0.08], [0, 0, 0], 1, 1.05, "glass");
	}
}

function sideWindows(parts, wide, deep, floors, tones, seed, rich, face = "left") {
	{
		const x = face === "left" ? -wide / 2 : wide / 2;
		for (let f = 0; f < floors; f++) {
			const y = f === 0 ? 1.72 : GROUND + (f - 0.5) * STOREY;
			const h = f === 0 ? 1.22 : 1.46;
			if (f === 0 && dice(seed + f + (face === "left" ? 0 : 9)) < 0.35) continue;
			windowAt(parts, x, y, -deep * 0.34, 0.54, h, tones, seed + 30 + f * 3 + (face === "right" ? 20 : 0), face, rich);
			if (rich && f > 0 && deep > 4.2 && dice(seed + f + 11) > 0.45) windowAt(parts, x, y, -deep * 0.68, 0.5, h * 0.88, tones, seed + 40 + f * 3, face, rich);
		}
	}
}

/** Parts of one house. `style` is cairo, brick, modern, workshop or nubian. */
export function house({ wide = 4.2, deep = 4.4, floors = 3, style = "cairo", tones = HOME, seed = 1, shop = "cafe", rich = true, side = "left", part = "all" } = {}) {
	const parts = [];
	const wallFinish = style === "brick" ? "bricks" : style === "workshop" ? "metal" : "plaster";
	const raw = style === "brick" ? mix(tones.wall, "#8a4038", 0.42) : style === "nubian" ? mix(tones.wall, "#c9a07e", 0.5) : style === "modern" ? mix(tones.wall, "#d8d0c4", 0.35) : tones.wall;
	const wall = mix(raw, "#f3eee6", 0.52);
	const wall2 = mix(style === "nubian" ? mix(tones.wall2, "#3a6a88", 0.42) : tones.wall2, "#f3eee6", 0.42);
	const groundTone = mix(wall, wall2, 0.32);
	const top = GROUND + (floors - 1) * STOREY;
	const block = rich ? mass : (w, h, d) => brick(w, h, d, 0.011);
	if (part === "all" || part === "walls") {
		add(parts, block(wide + 0.1, 0.35, deep + 0.1, 0.025), mix(wall2, "#8a8070", 0.4), [0, 0.175, -deep / 2], [0, 0, 0], 1, 0, "stone");
		add(parts, block(wide, GROUND - 0.32, deep, 0.04), groundTone, [0, 0.35 + (GROUND - 0.32) / 2, -deep / 2], [0, 0, 0], 1, 0, style === "brick" ? "bricks" : "stone");
		add(parts, block(wide - 0.04, top - GROUND + 0.08, deep - 0.04, 0.04), wall, [0, GROUND + (top - GROUND) / 2, -deep / 2], [0, 0, 0], 1, 0, wallFinish);
		add(parts, mass(0.16, top - 0.15, 0.16, 0.03), wall2, [-wide / 2 + 0.02, top / 2, -0.02], [0, 0, 0], 1, 0, wallFinish);
		add(parts, mass(0.16, top - 0.15, 0.16, 0.03), wall2, [wide / 2 - 0.02, top / 2, -0.02], [0, 0, 0], 1, 0, wallFinish);
		if (style === "cairo") {
			add(parts, post(0.12, 0.14, top - 0.18, 8), wall2, [-wide / 2 + 0.05, top / 2, 0.03], [0, 0, 0], 1, 0, "plaster");
			add(parts, post(0.12, 0.14, top - 0.18, 8), wall2, [wide / 2 - 0.05, top / 2, 0.03], [0, 0, 0], 1, 0, "plaster");
			add(parts, mass(0.26, 0.1, 0.26, 0.025), mix(wall2, "#c8bca8", 0.25), [-wide / 2 + 0.05, 0.42, 0.04], [0, 0, 0], 1, 0, "stone");
			add(parts, mass(0.26, 0.1, 0.26, 0.025), mix(wall2, "#c8bca8", 0.25), [wide / 2 - 0.05, 0.42, 0.04], [0, 0, 0], 1, 0, "stone");
		}
		add(parts, mass(wide + 0.12, 0.08, 0.16, 0.018), mix(wall2, "#c8bca8", 0.3), [0, GROUND, 0.04], [0, 0, 0], 1, 0, "stone");
	}
	if (part === "walls") return parts;
	if (part !== "upper") {
		shopFront(parts, wide, { ...tones, wall, wall2 }, seed, style === "modern" ? "modern" : shop, rich);
		add(parts, thin(1.45, 0.008, 1.05), mix("#c4a078", tones.accent, 0.18), [shop === "cafe" ? wide * 0.06 : -wide * 0.04, 0.02, 0.78], [0, 0, 0], 1, 0.28);
	}
	if (part === "shop") return parts;
	if (rich) cornice(parts, wide, deep, top - 0.06, { ...tones, wall2 });
	const axes = wide > 4.4 ? 3 : 2;
	const balconyMode = Math.floor(dice(seed + 40) * 4);
	for (let f = 1; f < floors; f++) {
		const y = GROUND + (f - 0.5) * STOREY;
		for (let a = 0; a < axes; a++) {
			const x = (axes === 2 ? (a ? 0.88 : -1.02) : (a - 1) * 1.08 + (a === 1 ? 0.06 : -0.04)) + (dice(seed + f * 7 + a) - 0.5) * 0.08;
			const w = style === "modern" ? 1.28 : style === "cairo" ? 0.68 : 0.74;
			const h = style === "cairo" ? 1.64 : style === "modern" ? 1.42 : 1.44;
			windowAt(parts, x, y, 0, w, h, { ...tones, wall, wall2 }, seed + f * 11 + a * 5, "front", rich);
			const wantsBalcony = balconyMode === 3 || (balconyMode === 1 && a === 0) || (balconyMode === 2 && a === axes - 1) || (balconyMode === 0 && f === floors - 1 && a === 0);
			if (rich && style !== "nubian" && style !== "workshop" && wantsBalcony) balcony(parts, x, GROUND + (f - 1) * STOREY + 0.06, 0, Math.min(1.62, wide / axes - 0.18), { ...tones, wall, wall2 }, seed + f * 17 + a, rich);
		}
	}
	if (rich) sideWindows(parts, wide, deep, floors, { ...tones, wall, wall2 }, seed, rich, side);
	if (style === "modern") {
		add(parts, thin(wide * 0.38, 1.35, 0.03), mix("#1a2438", tones.accent, 0.14), [-wide * 0.22, GROUND + STOREY * 0.5, 0.03], [0, 0, 0], 1, 0.22, "glass");
		add(parts, thin(wide * 0.38, 1.35, 0.03), mix("#1a2438", tones.accent, 0.1), [wide * 0.22, GROUND + STOREY * 0.5, 0.03], [0, 0, 0], 1, 0.18, "glass");
	}
	if (style === "nubian") {
		add(parts, post(wide * 0.22, wide * 0.24, 0.18, 10), mix(wall, "#c9a07e", 0.4), [-wide * 0.2, top + 0.18, -deep * 0.28], [0, 0, 0], 1, 0, "plaster");
		add(parts, dome(wide * 0.26), mix(wall, "#c9a07e", 0.45), [-wide * 0.2, top + 0.28, -deep * 0.28], [0, 0, 0], [1, 0.78, 1], 0, "plaster");
		add(parts, post(wide * 0.16, wide * 0.18, 0.14, 10), mix(wall2, "#3a6a88", 0.3), [wide * 0.22, top + 0.16, -deep * 0.5], [0, 0, 0], 1, 0, "plaster");
		add(parts, dome(wide * 0.2), mix(wall2, "#3a6a88", 0.38), [wide * 0.22, top + 0.24, -deep * 0.5], [0, 0, 0], [1, 0.7, 1], 0, "plaster");
		add(parts, thin(1.42, 0.1, 0.08), mix("#3a6a88", wall2, 0.25), [-wide * 0.16, 2.42, 0.06], [0, 0, 0], 1, 0, "plaster");
		add(parts, thin(0.1, 1.5, 0.08), mix("#3a6a88", wall2, 0.25), [-wide * 0.16 - 0.7, 1.55, 0.06], [0, 0, 0], 1, 0, "plaster");
		add(parts, thin(0.1, 1.5, 0.08), mix("#3a6a88", wall2, 0.25), [-wide * 0.16 + 0.7, 1.55, 0.06], [0, 0, 0], 1, 0, "plaster");
		add(parts, thin(1.1, 0.06, 0.05), mix("#c9a07e", "#e8d8b0", 0.3), [-wide * 0.16, 2.28, 0.07]);
		if (rich) for (let i = 0; i < 5; i++) add(parts, thin(0.08, 0.08, 0.03), i % 2 ? "#3a6a88" : "#c9a07e", [-wide * 0.16 - 0.4 + i * 0.2, 2.52, 0.08], [0, 0, 0.4], 1, 0, "plaster");
	}
	if (style === "workshop") {
		for (let i = 0; i < 10; i++) add(parts, thin(wide + 0.04, 0.09, 0.05), i % 2 ? mix("#9a968e", tones.wall, 0.18) : mix("#5a5854", tones.roof, 0.2), [0, 0.55 + i * 0.28, 0.04], [0, 0, 0], 1, 0, "metal");
	}
	roofKit(parts, wide, deep, top, { ...tones, wall, wall2 }, seed, rich, style);
	if (rich && dice(seed + 21) > 0.38) {
		const sx = dice(seed + 22) > 0.5 ? -wide / 2 : wide / 2;
		const nx = sx < 0 ? -1 : 1;
		add(parts, mass(0.26, 0.32, 0.46, 0.02), "#b8b4ac", [sx + nx * 0.15, GROUND + 0.7, -deep * 0.28], [0, 0, 0], 1, 0, "enamel");
		add(parts, thin(0.025, 0.2, 0.36), "#8a8680", [sx + nx * 0.28, GROUND + 0.7, -deep * 0.28], [0, 0, 0], 1, 0, "metal");
		add(parts, thin(0.035, 0.8, 0.035), "#8a8680", [sx + nx * 0.07, GROUND + 0.18, -deep * 0.28], [0, 0, 0], 1, 0, "metal");
	}
	if (rich) {
		add(parts, thin(0.04, top - 0.4, 0.04), mix("#6a6e76", tones.wall, 0.2), [wide / 2 - 0.08, top / 2, 0.04], [0, 0, 0], 1, 0, "metal");
	}
	return parts;
}

/** A far block: simple mass, window finish, roof clutter. */
export function farHouse({ wide = 5.2, deep = 4.2, floors = 6, tones = HOME, seed = 1 } = {}) {
	const parts = [];
	const top = 2.4 + floors * 2.2;
	add(parts, brick(wide, top, deep, 0.011), tones.wall, [0, top / 2, -deep / 2]);
	add(parts, thin(wide - 0.18, top - 0.36, 0.03), tones.wall2, [0, top / 2, 0.02], [0, 0, 0], 1, 0, "window");
	add(parts, thin(0.03, top - 0.5, deep - 0.3), tones.wall2, [wide / 2 - 0.01, top / 2, -deep / 2], [0, 0, 0], 1, 0, "window");
	add(parts, mass(wide + 0.08, 0.24, deep + 0.06, 0.025), tones.roof, [0, top + 0.08, -deep / 2], [0, 0, 0], 1, 0, "stone");
	add(parts, lathe([[0.02, 0], [0.26, 0.02], [0.27, 0.42], [0.2, 0.48]], 8), "#9aa0a6", [-wide * 0.18, top + 0.28, -deep * 0.4], [0, 0, 0], 1, 0, "metal");
	add(parts, lathe([[0.02, 0], [0.2, 0.04], [0.22, 0.08], [0.04, 0.03]], 8), "#e4e0d8", [wide * 0.2, top + 0.38, -deep * 0.3], [0.7, 0.8, 0], 1, 0, "enamel");
	if (dice(seed) > 0.5) add(parts, lathe([[0.02, 0], [0.2, 0.02], [0.21, 0.36], [0.16, 0.4]], 8), "#8a9098", [wide * 0.22, top + 0.26, -deep * 0.55], [0, 0, 0], 1, 0, "metal");
	return parts;
}

const tonesOf = (wall, wall2, roof, wood, accent) => ({ wall, wall2, roof, wood, accent });
const cache = {};

const SPECS = {
	cairoCafe: { wide: 4.3, deep: 4.5, floors: 3, style: "cairo", tones: HOME, seed: 11, shop: "cafe" },
	cairoDoorHouse: { wide: 3.8, deep: 4.2, floors: 4, style: "cairo", tones: HOME, seed: 23, shop: "door" },
	cairoPharmacy: { wide: 4.1, deep: 4.3, floors: 3, style: "cairo", tones: HOME, seed: 37, shop: "pharmacy" },
	cairoBooks: { wide: 4.0, deep: 4.4, floors: 3, style: "cairo", tones: HOME, seed: 41, shop: "books" },
	brickHouse: { wide: 4.4, deep: 4.6, floors: 3, style: "brick", tones: HOME, seed: 53, shop: "garage" },
	modernHouse: { wide: 4.6, deep: 4.8, floors: 4, style: "modern", tones: tonesOf("#c98f86", "#8f6484", "#5a3a5e", "#8a5a44", "#ffc46b"), seed: 67, shop: "modern" },
	workshopHouse: { wide: 5.0, deep: 5.0, floors: 2, style: "workshop", tones: tonesOf("#4d74a4", "#345079", "#22375a", "#c9774a", "#ff6a5c"), seed: 71, shop: "workshop" },
	nubianHouse: { wide: 4.8, deep: 4.2, floors: 2, style: "nubian", tones: tonesOf("#c9a07e", "#9d7f96", "#6a5478", "#9a6a44", "#ffd98c"), seed: 83, shop: "door" },
	cairoGarage: { wide: 4.5, deep: 4.6, floors: 3, style: "cairo", tones: HOME, seed: 97, shop: "garage" },
};

/** Casts for one detail level. Phone leaves out shutters, laundry and small roof things. */
export function houseCasts(rich = true) {
	const key = rich ? "rich" : "phone";
	if (cache[key]) return cache[key];
	const made = { pairs: {} };
	const pair = (name, tall = 0) => {
		const key = `${name}:${tall}`;
		if (!made.pairs[key]) {
			const opts = SPECS[name];
			const floors = Math.max(2, opts.floors + tall);
			const seed = opts.seed + tall * 17;
			const wide = opts.wide + tall * 0.35;
			made.pairs[key] = [
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "left" })),
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "right" })),
			];
			made.pairs[`${key}:walls`] = [
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "left", part: "walls" })),
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "right", part: "walls" })),
			];
			made.pairs[`${key}:shop`] = [
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "left", part: "shop" })),
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "right", part: "shop" })),
			];
			made.pairs[`${key}:upper`] = [
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "left", part: "upper" })),
				mold(() => house({ ...opts, wide, floors, seed, rich, side: "right", part: "upper" })),
			];
		}
		return made.pairs[key];
	};
	made.pick = (name, side, tall = 0) => pair(name, rich ? tall : 0)[side < 0 ? 0 : 1];
	made.pieces = (name, side, tall = 0) => {
		const floors = rich ? tall : 0;
		const slot = side < 0 ? 0 : 1;
		pair(name, floors);
		const key = `${name}:${floors}`;
		return [made.pairs[`${key}:walls`][slot], made.pairs[`${key}:shop`][slot], made.pairs[`${key}:upper`][slot]];
	};
	Object.defineProperty(made, "farBlock", { get: () => (made._far ??= mold(() => farHouse({ seed: 5 }))) });
	Object.defineProperty(made, "farBlockB", { get: () => (made._farB ??= mold(() => farHouse({ wide: 4.6, deep: 3.8, floors: 5, seed: 9, tones: { ...HOME, wall: mix(HOME.wall, HOME.wall2, 0.35) } }))) });
	for (const name of Object.keys(SPECS)) {
		Object.defineProperty(made, name, { get: () => pair(name, 0) });
	}
	cache[key] = made;
	return made;
}

const RICH = houseCasts(true);
export const cairoCafe = RICH.pick("cairoCafe", -1);
export const cairoDoorHouse = RICH.pick("cairoDoorHouse", -1);
export const cairoPharmacy = RICH.pick("cairoPharmacy", -1);
export const cairoBooks = RICH.pick("cairoBooks", -1);
export const brickHouse = RICH.pick("brickHouse", -1);
export const modernHouse = RICH.pick("modernHouse", -1);
export const workshopHouse = RICH.pick("workshopHouse", -1);
export const nubianHouse = RICH.pick("nubianHouse", -1);
export const cairoGarage = RICH.pick("cairoGarage", -1);
export const farBlock = RICH.farBlock;
export const HOUSES = [cairoCafe, cairoDoorHouse, cairoPharmacy, cairoBooks, brickHouse, modernHouse, workshopHouse, nubianHouse, cairoGarage];
export const HOME_TONES = HOME;
