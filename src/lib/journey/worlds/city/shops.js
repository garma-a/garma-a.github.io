import { BufferAttribute, BufferGeometry, DataTexture, Mesh, MeshStandardMaterial, SRGBColorSpace } from "three";
import { picture } from "../scans.js";

/* Shops in the ground floors, awnings, posters, and the wires above the street. Everything takes its
   colours from one sheet, see tools/shops, so a whole part of the road is a single draw call. */

const SHEET = 2048;
const cell = (x, y, w, h) => [(x + 2) / SHEET, (y + 2) / SHEET, (x + w - 2) / SHEET, (y + h - 2) / SHEET];
export const SHOPS = ["grocery", "pharmacy", "bakery", "books", "coffee", "phones", "juice", "repair"];
const signOf = (i) => cell((i % 4) * 512, Math.floor(i / 4) * 128, 512, 128);
const roomOf = (i) => cell((i % 4) * 512, 256 + Math.floor(i / 4) * 448, 512, 448);
const posterOf = (i) => cell((i % 8) * 256, 1152, 256, 384);
const clothOf = (i) => cell((i % 4) * 512, 1536, 512, 256);
const [TILES, STEEL, WOOD, CONCRETE] = [0, 1, 2, 3].map((i) => cell(i * 256, 1792, 256, 256));
const litterOf = (i) => cell(1024 + i * 256, 1792, 256, 256);
/** Which cloth fits a sign, and which shops have none. */
const CLOTH = [1, 1, 0, null, 3, null, 0, 2];
const FRAME = [STEEL, STEEL, WOOD, WOOD, WOOD, STEEL, STEEL, STEEL];
/** How wide a shop is: as wide as one window of a house. */
export const BAY = 2.58;

/** Collects flat pieces. `into` turns a place in front of a house into a place on the road. */
function weaver() {
	const [positions, normals, places, frames, rights, index] = [[], [], [], [], [], []];
	/** Signs and rooms shine, litter does not. */
	const lit = (uv) => (uv[1] < 1152 / SHEET ? 1 : 0);
	const corner = (into, [x, y, z], [nx, ny, nz], uv, frame) => {
		const { cos, sin } = into;
		positions.push(into.x + x * cos + z * sin, into.y + y, into.z - x * sin + z * cos);
		normals.push(nx * cos + nz * sin, ny, -nx * sin + nz * cos);
		places.push(...uv);
		frames.push(...frame);
		rights.push(cos, -sin, lit(uv));
	};
	const still = [0, 0, 0, 0];
	return {
		/** Four corners: bottom left, bottom right, top left, top right. `behind` is for glass with a room behind it. */
		quad(into, a, b, c, d, [u0, v0, u1, v1], behind) {
			const [p, q] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]];
			const way = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
			const long = Math.hypot(...way) || 1;
			const normal = way.map((n) => n / long);
			const first = positions.length / 3;
			[[a, u0, v1], [b, u1, v1], [c, u0, v0], [d, u1, v0]].forEach(([at, u, v]) => corner(into, at, normal, [u, v], behind ?? still));
			index.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
		},
		/** A box without a back, from one corner to the other. */
		box(into, [x0, y0, z0], [x1, y1, z1], uv) {
			this.quad(into, [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1], uv);
			this.quad(into, [x1, y0, z1], [x1, y0, z0], [x1, y1, z1], [x1, y1, z0], uv);
			this.quad(into, [x0, y0, z0], [x0, y0, z1], [x0, y1, z0], [x0, y1, z1], uv);
			this.quad(into, [x0, y1, z1], [x1, y1, z1], [x0, y1, z0], [x1, y1, z0], uv);
			this.quad(into, [x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1], uv);
		},
		/** A wire that hangs between two places on the road. */
		wire([x0, y0, z0], [x1, y1, z1], sag, thick, steps = 9) {
			const into = { x: 0, y: 0, z: 0, cos: 1, sin: 0 };
			const long = Math.hypot(x1 - x0, z1 - z0) || 1;
			const side = [(z1 - z0) / long, 0, -(x1 - x0) / long];
			const first = positions.length / 3;
			const [u, v] = [(STEEL[0] + STEEL[2]) / 2, (STEEL[1] + STEEL[3]) / 2];
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const at = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag, z0 + (z1 - z0) * t];
				for (const [s, up] of [[-1, 0.6], [1, 0.6], [0, -1]]) {
					const way = [side[0] * s, up, side[2] * s];
					corner(into, at.map((n, k) => n + way[k] * thick), way, [u, v], still);
				}
				if (!i) continue;
				for (let k = 0; k < 3; k++) {
					const [a, b] = [first + (i - 1) * 3 + k, first + (i - 1) * 3 + ((k + 1) % 3)];
					index.push(a, a + 3, b, b, a + 3, b + 3);
				}
			}
		},
		done() {
			if (!index.length) return null;
			const geometry = new BufferGeometry();
			for (const [name, list, size] of [["position", positions, 3], ["normal", normals, 3], ["uv", places, 2], ["frame", frames, 4], ["right", rights, 3]]) geometry.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
			geometry.setIndex(index);
			return geometry;
		},
	};
}

/** One shop in front of the window of a house. */
function front(weave, into, kind, luck) {
	const frame = FRAME[kind];
	const half = BAY / 2 - 0.02;
	const [low, high, deep] = [0.44, 2.02, 0.3];
	const door = kind % 2 ? 0.42 : -0.42;
	const right = door > 0;
	// The wall below the window, two posts, and what carries the sign.
	const [from, to] = right ? [-half + 0.14, door] : [door, half - 0.14];
	weave.box(into, [from, 0, 0], [to, low, deep - 0.06], TILES);
	weave.box(into, [from - 0.02, low, 0], [to + 0.02, low + 0.05, deep], CONCRETE);
	for (const x of [-half, half - 0.14]) weave.box(into, [x, 0, 0], [x + 0.14, high, deep], frame);
	weave.box(into, [door - 0.035, 0, 0], [door + 0.035, high, deep - 0.04], frame);
	weave.box(into, [-half, high, 0], [half, high + 0.08, deep], frame);
	// The step at the door.
	const [near, far] = right ? [door + 0.035, half - 0.14] : [-half + 0.14, door - 0.035];
	weave.box(into, [near, 0, 0], [far, 0.1, deep + 0.16], CONCRETE);
	// Glass. The room is one picture behind the window and the door.
	const [u0, v0, u1, v1] = roomOf(kind);
	const wide = half * 2 - 0.28;
	const u = (x) => u0 + ((x + wide / 2) / wide) * (u1 - u0);
	const v = (y) => v1 - ((y - 0.1) / (high - 0.1)) * (v1 - v0);
	const pane = (x0, x1, y0, y1, z) => weave.quad(into, [x0, y0, z], [x1, y0, z], [x0, y1, z], [x1, y1, z], [u(x0), v(y1), u(x1), v(y0)], [u0, v0, u1, v1]);
	pane(from, to, low + 0.05, high, 0.17);
	pane(near, far, 0.1, high, 0.1);
	const mid = (from + to) / 2;
	weave.box(into, [mid - 0.018, low + 0.05, 0.15], [mid + 0.018, high, 0.2], frame);
	weave.box(into, [near, 0.98, 0.1], [far, 1.03, 0.14], frame);
	// The sign: a box of light, tilted a little toward the street.
	const [s0, s1, z0, z1] = [high + 0.1, high + 0.72, deep + 0.12, deep + 0.2];
	weave.box(into, [-half - 0.04, s0 - 0.03, 0], [half + 0.04, s1 + 0.03, z0 - 0.02], STEEL);
	weave.quad(into, [-half, s0, z0], [half, s0, z0], [-half, s1, z1], [half, s1, z1], signOf(kind));
	for (const [a, b] of [[[-half - 0.04, s0 - 0.03, z0 - 0.02], [half + 0.04, s0, z0 + 0.03]], [[-half - 0.04, s1, z1 - 0.1], [half + 0.04, s1 + 0.03, z1 + 0.03]]]) weave.box(into, a, b, STEEL);
	// Something on the glass.
	const note = Math.floor(luck * 40) % 8;
	const at = right ? from + 0.1 : to - 0.44;
	weave.quad(into, [at, 0.62, 0.176], [at + 0.34, 0.62, 0.176], [at, 1.13, 0.176], [at + 0.34, 1.13, 0.176], posterOf(note));
	if (CLOTH[kind] !== null && luck < 0.8) awning(weave, into, half, high + 0.04, deep, CLOTH[kind], 0.75 + luck * 0.35);
}

/** Cloth over two bent arms, with a border that hangs down. */
function awning(weave, into, half, top, deep, cloth, out) {
	const [u0, v0, u1, v1] = clothOf(cloth);
	const steps = 4;
	const line = Array.from({ length: steps + 1 }, (_, i) => {
		const t = i / steps;
		return [top - t * 0.26 - Math.sin(t * Math.PI) * 0.035, deep + t * out];
	});
	const v = (t) => v0 + t * (v1 - v0);
	for (let i = 0; i < steps; i++) {
		const [[y1, z1], [y0, z0]] = [line[i], line[i + 1]];
		const uv = [u0, v((i / steps) * 0.8), u1, v(((i + 1) / steps) * 0.8)];
		weave.quad(into, [-half, y0, z0], [half, y0, z0], [-half, y1, z1], [half, y1, z1], uv);
		// From below one sees the other side.
		weave.quad(into, [half, y0 - 0.012, z0], [-half, y0 - 0.012, z0], [half, y1 - 0.012, z1], [-half, y1 - 0.012, z1], uv);
	}
	const [y, z] = line[steps];
	const flaps = 8;
	for (let i = 0; i < flaps; i++) {
		const [x0, x1] = [-half + (i / flaps) * half * 2, -half + ((i + 1) / flaps) * half * 2];
		const uv = [u0 + (i / flaps) * (u1 - u0), v(0.8), u0 + ((i + 1) / flaps) * (u1 - u0), v(1)];
		const low = y - 0.17;
		weave.quad(into, [x0 + 0.03, low, z + 0.02], [x1 - 0.03, low, z + 0.02], [x0, y, z], [x1, y, z], uv);
		weave.quad(into, [x1 - 0.03, low, z + 0.015], [x0 + 0.03, low, z + 0.015], [x1, y, z - 0.005], [x0, y, z - 0.005], uv);
	}
	for (const x of [-half + 0.02, half - 0.05]) weave.quad(into, [x, top - 0.55, deep], [x + 0.03, top - 0.55, deep], [x, y, z], [x + 0.03, y, z], STEEL);
}

const materials = new WeakMap();
/** One material per road. The rooms lie a little behind the glass, so they move when somebody walks past. */
function material(kit) {
	const known = materials.get(kit.shop);
	if (known) return known;
	const blank = new DataTexture(new Uint8Array([92, 86, 80, 255]), 1, 1);
	blank.colorSpace = SRGBColorSpace;
	blank.needsUpdate = true;
	const own = new MeshStandardMaterial({ map: blank, roughness: 0.82, metalness: 0 });
	own.onBeforeCompile = (shader) => {
		shader.uniforms.evening = kit.shop.shared.evening;
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", "#include <common>\nattribute vec4 frame;\nattribute vec3 right;\nvarying vec4 vFrame;\nvarying vec3 vLook;\nvarying float vLit;")
			.replace("#include <fog_vertex>", `#include <fog_vertex>
				vFrame = frame;
				vLit = right.z;
				vec3 look = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
				vLook = vec3(dot(look.xz, right.xy), look.y, dot(look.xz, vec2(right.y, -right.x)));`);
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", "#include <common>\nvarying vec4 vFrame;\nvarying vec3 vLook;\nvarying float vLit;\nuniform float evening;")
			.replace("#include <map_fragment>", `
				float isGlass = step(0.001, vFrame.z);
				// How far the look travels sideways and down until it meets the shelves, 0.45 m behind the glass.
				vec2 slip = vLook.xy / max(0.25, abs(vLook.z)) * 0.45;
				vec2 at = vMapUv + isGlass * vec2(slip.x / 2.26, -slip.y / 1.92) * (vFrame.zw - vFrame.xy);
				// Past the end of the shelves there is a wall.
				vec2 over = max(vFrame.xy - at, at - vFrame.zw) / max(vec2(1e-4), vFrame.zw - vFrame.xy);
				float past = isGlass * smoothstep(0.0, 0.03, max(over.x, over.y));
				if (isGlass > 0.5) at = clamp(at, vFrame.xy, vFrame.zw);
				vec4 paper = textureGrad(map, at, dFdx(vMapUv), dFdy(vMapUv));
				if (paper.a < 0.3) discard;
				paper.rgb *= 1.0 - past * 0.75;
				diffuseColor.rgb = paper.rgb * (1.0 - 0.72 * isGlass);`)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.07, isGlass);")
			.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += paper.rgb * paper.rgb * (1.0 - smoothstep(0.62, 0.98, paper.a)) * vLit * (0.12 + evening * mix(1.5, 1.15, isGlass));");
	};
	own.customProgramCacheKey = () => "shops";
	picture(`/scans/${kit.phone ? "small/" : ""}shops.webp`, SRGBColorSpace).then((sheet) => {
		sheet.anisotropy = kit.phone ? 2 : 8;
		own.map = sheet;
		blank.dispose();
	}, () => {});
	materials.set(kit.shop, own);
	return own;
}

const placed = ({ x, y = 0, z, ry = 0 }) => ({ x, y, z, cos: Math.cos(ry), sin: Math.sin(ry) });

/**
 * Builds the shops of one part of the road.
 * @param {{ spot: object, at: number, kind: number, luck: number }[]} shops `at` is how far left or right of the middle of the house.
 * @param {[number[], number[], number, number][]} wires From, to, how far they hang down, and how thick they are.
 * @param {{ spot: object, i: number, size: number }[]} litter Leaves, paper, grass and crumbs of stone, 0 to 3.
 */
export function dress(kit, group, { shops, wires, litter }) {
	const weave = weaver();
	for (const { spot, at, kind, luck } of shops) {
		const cos = Math.cos(spot.ry);
		const sin = Math.sin(spot.ry);
		front(weave, placed({ ...spot, x: spot.x + at * cos, z: spot.z - at * sin }), kind, luck);
	}
	for (const [a, b, sag, thick] of wires) weave.wire(a, b, sag, thick, kit.phone ? 6 : 9);
	for (const { spot, i, size } of litter) {
		const into = placed(spot);
		const half = size / 2;
		// Grass stands upright, twice across. Everything else lies flat.
		if (i === 2) for (const turn of [0, Math.PI / 2]) {
			const [cos, sin] = [Math.cos(spot.ry + turn), Math.sin(spot.ry + turn)];
			for (const way of [1, -1]) weave.quad({ ...into, cos: cos * way, sin: sin * way }, [-half, 0, 0], [half, 0, 0], [-half, size * 0.7, 0.02], [half, size * 0.7, 0.02], litterOf(2));
		}
		else weave.quad(into, [-half, 0, half], [half, 0, half], [-half, 0, -half], [half, 0, -half], litterOf(i));
	}
	const geometry = weave.done();
	if (!geometry) return;
	const mesh = new Mesh(geometry, material(kit));
	mesh.castShadow = mesh.receiveShadow = true;
	group.add(mesh);
}
