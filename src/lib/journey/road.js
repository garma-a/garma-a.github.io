import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshStandardMaterial, ShaderMaterial } from "three";
import { SURFACE } from "./surfaces.js";

/* The one road the whole page runs along. It always leads toward negative z. */

/** Half of its width. Nothing solid stands closer to the middle than this. */
export const HALF = 1.18;
/** How far its surface is above the floor. */
export const RISE = 0.06;

const STEP = 0.75;
// From the left kerb over the track in the middle to the right kerb, and back underneath.
const PROFILE = [
	[-1.3, -0.14], [-1.3, 0.09], [-1.2, 0.09], [-1.16, 0], [-0.25, 0], [-0.19, 0.09],
	[0.19, 0.09], [0.25, 0], [1.16, 0], [1.2, 0.09], [1.3, 0.09], [1.3, -0.14],
];
// The lights: one line on each kerb, and the track of the request between them.
const LINES = [
	[-1.25, 0.1, 0.03, -1],
	[0, 0.1, 0.055, 0],
	[1.25, 0.1, 0.03, 1],
];

/**
 * Where the road runs. Between two bends it is straight, and it changes sides and height smoothly.
 * @param {{ z: number, x: number, y?: number }[]} bends From the start to the end.
 */
export function course(bends) {
	const spot = { x: 0, y: 0, turn: 0, slope: 0 };
	/** Middle of the road at `z`, and how much it turns and climbs there. The answer is only valid until the next call. */
	return function at(z) {
		let i = 0;
		while (i < bends.length - 2 && z < bends[i + 1].z) i++;
		const a = bends[i];
		const b = bends[i + 1];
		const t = MathUtils.clamp((a.z - z) / (a.z - b.z || 1), 0, 1);
		const eased = t * t * (3 - 2 * t);
		const speed = (6 * t * (1 - t)) / (b.z - a.z || 1);
		const [ay, by] = [a.y ?? 0, b.y ?? 0];
		spot.x = a.x + (b.x - a.x) * eased;
		spot.y = ay + (by - ay) * eased;
		spot.turn = Math.atan((b.x - a.x) * speed);
		spot.slope = (by - ay) * speed;
		return spot;
	};
}

/** A strip that follows the road. Every piece of the outline is flat and has its own corners. */
function strip(at, from, to, outline, lane, tones) {
	const count = Math.max(1, Math.ceil((from - to) / STEP));
	const [positions, normals, along, lanes, colors, seconds, index] = [[], [], [], [], [], [], []];
	const across = [];
	for (let j = 0; j < outline.length - 1; j++) {
		const [[ax, ay], [bx, by]] = [outline[j], outline[j + 1]];
		const size = Math.hypot(bx - ax, by - ay);
		const [nx, ny] = [-(by - ay) / size, (bx - ax) / size];
		const first = positions.length / 3;
		for (let i = 0; i <= count; i++) {
			const z = MathUtils.lerp(from, to, i / count);
			const { x, y, turn } = at(z);
			const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
			const { line, second } = tones(z);
			for (const [px, py] of [[ax, ay], [bx, by]]) {
				positions.push(x + px * cos, y + py, z - px * sin);
				normals.push(nx * cos, ny, -nx * sin);
				along.push(-z);
				across.push(px);
				lanes.push(lane ?? 0);
				colors.push(line.r, line.g, line.b);
				seconds.push(second.r, second.g, second.b);
			}
			if (i < count) {
				const k = first + i * 2;
				index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
			}
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
	geometry.setAttribute("along", new Float32BufferAttribute(along, 1));
	geometry.setAttribute("across", new Float32BufferAttribute(across, 1));
	geometry.setAttribute("lane", new Float32BufferAttribute(lanes, 1));
	geometry.setAttribute("first", new Float32BufferAttribute(colors, 3));
	geometry.setAttribute("second", new Float32BufferAttribute(seconds, 3));
	geometry.setIndex(index);
	return geometry;
}

/**
 * How the road looks. All of its pieces share this, so the light of the request runs from one to the next.
 * `shared` holds the grain, see paint.js, and `tones` tells which colours belong to a place, so the lights change while the road runs on.
 */
export function asphalt(tones, shared) {
	const surface = new MeshStandardMaterial({ color: "#2b3040", metalness: 0, roughness: 0.8 });
	surface.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, { grain: shared.grain, colourMap: shared.colourMap, reliefMap: shared.reliefMap, photoMean: shared.photoMean, fade: shared.fade });
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", "#include <common>\nattribute float along, across;\nvarying vec2 lane2;\nvarying float high;\nvarying vec3 vRoad;")
			.replace("#include <begin_vertex>", "#include <begin_vertex>\nlane2 = vec2(across, along);\nhigh = position.y;\nvRoad = (modelMatrix * vec4(position, 1.0)).xyz;");
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", `#include <common>\nvarying vec2 lane2;\nvarying float high;\nvarying vec3 vRoad;\nuniform sampler2D grain;\n${SURFACE}`)
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
				vec2 at = lane2;
				float side = abs(at.x);
				float near1 = smoothstep(26.0, 6.0, length(vViewPosition));
				float stones = texture2D(grain, at * 1.3).a, broad = texture2D(grain, at * vec2(0.22, 0.05)).r;
				float worn = smoothstep(0.24, 0.0, abs(side - 0.7)); // Where the wheels run.
				float paint = 0.0, wet = smoothstep(0.56, 0.72, texture2D(grain, at * 0.09 + 0.15).r);
				float mapRough = 0.82;
				if (side < 1.155) {
					diffuseColor.rgb *= 0.72 + broad * 0.6 + (stones - 0.5) * 0.5 * near1 - worn * 0.12;
					// A patch where somebody opened the road, and a crack that got filled.
					float patch1 = step(0.8, fract(sin(floor(at.y / 9.0) * 7.7) * 43.7)) * step(0.32, side) * step(side, 1.0) * step(abs(fract(at.y / 9.0) - 0.4), 0.09) * step(0.0, at.x);
					diffuseColor.rgb *= 1.0 - patch1 * 0.14;
					float crack = smoothstep(0.035, 0.0, abs(at.x - 0.75 * sin(at.y * 0.21) - (texture2D(grain, vec2(at.y * 0.11, 0.3)).r - 0.5) * 0.8)) * step(0.32, side);
					diffuseColor.rgb *= 1.0 - crack * 0.5 * near1;
					paint = smoothstep(0.02, 0.0, abs(side - 1.02) - 0.022) * smoothstep(0.28, 0.5, stones + broad * 0.4);
					diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.62, 0.58), paint * 0.75);
					if (fade > 0.001) {
						float layer = worn > 0.45 ? 1.0 : 0.0;
						vec4 photo = surfaceAt(colourMap, vRoad.xz / 2.0, layer);
						vec4 packed = surfaceAt(reliefMap, vRoad.xz / 2.0, layer);
						diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * photo.rgb / max(photoMean[int(layer)], vec3(0.04)), fade * 0.92);
						mapRough = packed.b;
					}
				} else {
					// Kerb stones, every one a little different.
					float n = floor(at.y / 0.9), joint = smoothstep(0.03, 0.0, 0.5 - abs(fract(at.y / 0.9) - 0.5));
					diffuseColor.rgb = vec3(0.17, 0.175, 0.2) * (0.8 + 0.35 * fract(sin(n * 91.7) * 437.5)) * (0.7 + stones * 0.6) * (1.0 - joint * 0.6);
					if (fade > 0.001) {
						vec4 photo = surfaceAt(colourMap, vRoad.xz / 2.0, 8.0);
						diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.4, 0.36) * photo.rgb / max(photoMean[8], vec3(0.04)), fade * 0.85);
					}
					wet = 0.0;
				}`
			)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.66 + stones * 0.3, mapRough, fade), 0.2, wet * 0.75) - worn * 0.08;")
			.replace(
				"#include <normal_fragment_maps>",
				`if (fade > 0.01 && abs(lane2.x) < 1.155) {
					vec4 packed = surfaceAt(reliefMap, vRoad.xz / 2.0, 0.0);
					vec2 nxy = packed.xy * 2.0 - 1.0;
					vec3 mapped = normalize(vec3(nxy.x, sqrt(max(1.0 - dot(nxy, nxy), 0.0)), nxy.y));
					normal = normalize(mix(normal, normalize((viewMatrix * vec4(mapped, 0.0)).xyz), fade * 0.88));
				}`
			);
	};
	const light = new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		uniforms: { head: { value: 0 }, pulse: { value: -1 }, time: { value: 0 } },
		vertexShader: `
			attribute float along, lane;
			attribute vec3 first, second;
			varying float way, side, far;
			varying vec3 color, other;
			void main() {
				color = first;
				other = second;
				way = along;
				side = lane;
				vec4 place = modelViewMatrix * vec4(position, 1.0);
				far = -place.z;
				gl_Position = projectionMatrix * place;
			}`,
		fragmentShader: `
			uniform float head, pulse, time;
			varying float way, side, far;
			varying vec3 color, other;
			float tail(float tip, float size) {
				float behind = tip - way;
				return smoothstep(-0.5, 0.5, behind) * exp(-abs(behind) / size);
			}
			void main() {
				float light;
				vec3 tint = color;
				if (abs(side) < 0.5) {
					// Behind the request the track still glows. In front of it, small lights show the way.
					float dash = smoothstep(0.62, 0.72, fract(way * 0.4 - time * 0.55)) * 0.16;
					light = tail(head, 2.6) * 1.05 + tail(pulse, 1.5) * 0.6 + (way < head ? 0.14 : 0.03 + dash);
				} else {
					float run = pow(0.5 + 0.5 * sin(way * 0.42 - time * 2.6), 14.0);
					light = 0.3 + exp(-abs(way - head) / 4.5) * 0.75 + run * 0.55;
					tint = mix(color, other, 0.5 + 0.42 * sin(way * 0.09));
				}
				light *= smoothstep(74.0, 24.0, far);
				gl_FragColor = vec4(tint * light * (abs(side) < 0.5 ? 1.5 : 1.05), light);
			}`,
	});
	/** Builds the road from one place to another. */
	const pave = (at, from, to) => {
		const piece = new Group();
		const bed = new Mesh(strip(at, from, to, PROFILE, 0, tones), surface);
		const lines = LINES.map(([x, y, half, lane]) => new Mesh(strip(at, from, to, [[x - half, y], [x + half, y]], lane, tones), light));
		bed.receiveShadow = true;
		piece.add(bed, ...lines);
		return piece;
	};
	return { light, pave };
}
