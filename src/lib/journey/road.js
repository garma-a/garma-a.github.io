import { BufferGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshStandardMaterial } from "three";
import { SURFACE } from "./surfaces.js";

/* The one road the whole page runs along. It always leads toward negative z. */

/** Half of the carriageway. Wide screens take 4.2, upright ones 2.7. Set before the road is built. */
export let HALF = 4.2;
/** How far the road surface is above the floor. */
export const RISE = 0.06;
/** How far the pavement stands above the road. */
export const WALK = 0.12;
/** Width of one kerb stone. */
export const KERB = 0.3;

/** Wide screens get an 8.4 m street, upright ones 5.4 m. */
export function roadHalf(upright) {
	HALF = upright ? 2.7 : 4.2;
	return HALF;
}

const STEP = 0.75;

/** Crown of 6 cm, then kerb stones 12 cm high. */
function profile() {
	const h = HALF;
	const crown = (x) => 0.06 * (1 - (x / h) * (x / h));
	return [
		[-h - KERB, -0.05], [-h - KERB, WALK], [-h - 0.02, WALK], [-h, 0],
		[-h * 0.5, crown(-h * 0.5)], [0, crown(0)], [h * 0.5, crown(h * 0.5)], [h, 0],
		[h + 0.02, WALK], [h + KERB, WALK], [h + KERB, -0.05],
	];
}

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
	const bends = [];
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
				bends.push(turn);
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
	geometry.setAttribute("bend", new Float32BufferAttribute(bends, 1));
	geometry.setAttribute("lane", new Float32BufferAttribute(lanes, 1));
	geometry.setAttribute("first", new Float32BufferAttribute(colors, 3));
	geometry.setAttribute("second", new Float32BufferAttribute(seconds, 3));
	geometry.setIndex(index);
	return geometry;
}

/**
 * How the road looks. Markings, wear and the light of the request live in this one material.
 * `shared` holds the grain, see paint.js. `marks.gates` are the places where a crossing is painted,
 * and `marks.clinic` is the stretch where the lines are white.
 */
export function asphalt(tones, shared, marks = {}) {
	const gates = new Float32Array(12).fill(9999);
	(marks.gates ?? []).forEach((z, i) => {
		if (i < 12) gates[i] = z;
	});
	const clinic = marks.clinic ?? [1, 0];
	const surface = new MeshStandardMaterial({ color: "#686763", metalness: 0.02, roughness: 0.86 });
	const head = { value: 0 };
	surface.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, {
			grain: shared.grain,
			colourMap: shared.colourMap,
			reliefMap: shared.reliefMap,
			photoMean: shared.photoMean,
			fade: shared.fade,
			head,
			evening: shared.evening,
			gates: { value: gates },
			clinic: { value: clinic },
			wide: { value: HALF },
		});
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", "#include <common>\nattribute float along, across, bend;\nvarying vec2 lane2;\nvarying float high, turn;\nvarying vec3 vRoad;")
			.replace("#include <begin_vertex>", "#include <begin_vertex>\nlane2 = vec2(across, along);\nhigh = position.y;\nturn = bend;\nvRoad = (modelMatrix * vec4(position, 1.0)).xyz;");
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", `#include <common>\nvarying vec2 lane2;\nvarying float high, turn;\nvarying vec3 vRoad;\nuniform sampler2D grain;\nuniform float head, wide, evening;\nuniform float gates[12];\nuniform vec2 clinic;\n${SURFACE}`)
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
				vec2 at = lane2;
				float side = abs(at.x);
				float near1 = 1.0 - smoothstep(5.0, 28.0, length(vViewPosition));
				// The same noise twice, turned and at another size, so that nobody sees it repeat.
				vec2 aslant = vec2(at.x * 0.81 - at.y * 0.59, at.x * 0.59 + at.y * 0.81);
				float stones = mix(texture2D(grain, at * 1.3).a, texture2D(grain, aslant * 0.71).a, 0.5);
				float broad = texture2D(grain, at * vec2(0.22, 0.05)).r;
				float grit = texture2D(grain, aslant * 0.83).r;
				// Two wheel tracks in each lane, broken so they do not read as painted bands.
				float lane = wide * 0.5;
				float worn = max(1.0 - smoothstep(0.02, 0.34, abs(side - lane * 0.55)), 1.0 - smoothstep(0.02, 0.34, abs(side - lane * 1.35)));
				worn *= smoothstep(0.25, 0.7, texture2D(grain, at * vec2(0.05, 0.22)).g);
				float paint = 0.0;
				float hole = smoothstep(0.62, 0.95, grit) * smoothstep(0.46, 0.72, texture2D(grain, at * 0.19 + 0.3).r) * near1;
				float wet = 0.0;
				float cover = 0.0;
				float rim = 0.0;
				float mapRough = 0.84;
				float crack = 0.0;
				if (side < wide - 0.01) {
					diffuseColor.rgb *= 0.66 + broad * 0.08 + (stones - 0.5) * 0.16 * near1 - worn * 0.05;
					// Newer asphalt where the road was opened, and oil under where cars stand.
					float patch1 = step(0.78, fract(sin(floor(at.y / 13.0) * 7.7) * 43.7)) * step(0.55, side) * (1.0 - smoothstep(0.045, 0.08, abs(fract(at.y / 13.0) - 0.42)));
					diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.1 + 0.02, patch1 * 0.65);
					float oil = smoothstep(0.74, 0.9, texture2D(grain, at * vec2(0.15, 0.07) + 0.4).g) * smoothstep(0.4, 1.2, side);
					diffuseColor.rgb *= 1.0 - oil * 0.34;
					crack = 1.0 - smoothstep(0.0, 0.026, abs(at.x - 0.55 * sin(at.y * 0.17) - (texture2D(grain, vec2(at.y * 0.09, 0.2)).r - 0.5) * 1.1));
					crack += smoothstep(0.4984, 0.4997, abs(fract(at.y * 0.07 + at.x * 0.03 + (texture2D(grain, vec2(at.x * 0.11, 0.6)).r - 0.5) * 0.04) - 0.5)) * smoothstep(0.42, 0.6, broad);
					diffuseColor.rgb *= 1.0 - crack * 0.38 * near1;
					diffuseColor.rgb *= 1.0 - hole * 0.2;
					// Tyre marks where the road bends.
					float scrub = smoothstep(0.04, 0.12, abs(turn)) * (1.0 - smoothstep(0.0, 0.07, abs(fract(at.y * 0.35 + at.x * 0.8) - 0.5) - 0.43));
					diffuseColor.rgb *= 1.0 - scrub * 0.16;
					// Iron covers sit in the lane, with a worn rim. Colour comes after the photograph.
					vec2 lid = vec2(at.x - wide * 0.28, fract(at.y / 19.0) * 19.0 - 9.5);
					float d = length(lid);
					cover = 1.0 - smoothstep(0.33, 0.365, d);
					rim = smoothstep(0.325, 0.36, d) * (1.0 - smoothstep(0.40, 0.445, d));
					// Leaves and dust packed against the kerb.
					float kerbDust = smoothstep(wide - 0.72, wide - 0.04, side);
					float leaves = kerbDust * smoothstep(0.58, 0.84, texture2D(grain, at * vec2(1.7, 0.65)).b);
					diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.175, 0.135), kerbDust * (0.2 + grit * 0.2) + leaves * 0.4);
					// Worn paint: a double line, a crossing at every gate, and an arrow now and then.
					float chip = smoothstep(0.34, 0.6, stones * 0.6 + broad * 0.45) * (1.0 - hole) * step(0.18, texture2D(grain, at * vec2(0.9, 0.15)).r);
					float midline = (1.0 - smoothstep(0.004, 0.016, abs(side - 0.095) - 0.04)) * chip;
					float clinicHere = step(clinic.y, -at.y) * step(-at.y, clinic.x);
					vec3 ink = mix(vec3(0.46, 0.35, 0.11), vec3(0.46, 0.46, 0.43), clinicHere);
					paint = midline;
					for (int i = 0; i < 12; i++) {
						float dz = abs(-at.y - gates[i]);
						float zebra = step(dz, 0.92) * step(0.5, fract((at.x + wide) / 0.74)) * step(side, wide - 0.28);
						float stopLine = step(1.4, dz) * step(dz, 1.68) * step(side, wide - 0.18);
						float cross1 = max(zebra, stopLine);
						ink = mix(ink, vec3(0.46, 0.46, 0.43), cross1);
						paint = max(paint * (1.0 - cross1), cross1 * chip * 0.85);
					}
					float arrowAt = fract(at.y / 31.0) * 31.0;
					float ax = abs(side - lane);
					float shaft = step(0.4, arrowAt) * step(arrowAt, 1.7) * step(ax, 0.06);
					float tip = step(1.55, arrowAt) * step(arrowAt, 2.25) * step(ax, (2.25 - arrowAt) * 0.32);
					paint = max(paint, max(shaft, tip) * chip * step(10.0, at.y));
					diffuseColor.rgb = mix(diffuseColor.rgb, ink, paint * 0.86);
					// Water sits where the crown falls toward the kerb.
					float low = smoothstep(wide * 0.28, wide * 0.78, side);
					wet = smoothstep(0.52, 0.68, texture2D(grain, at * vec2(0.11, 0.045) + 0.17).r) * low * (1.0 - paint) * (1.0 - cover) * (1.0 - rim);
					wet *= smoothstep(0.35, 0.7, texture2D(grain, at * vec2(0.28, 0.16)).g);
					diffuseColor.rgb *= 1.0 - wet * 0.55;
					if (fade > 0.001) {
						vec4 photo = surfaceAt(colourMap, vRoad.xz / 2.0, 0.0);
						vec4 wornPhoto = surfaceAt(colourMap, vRoad.xz / 2.0, 1.0);
						photo = mix(photo, wornPhoto, worn * 0.55);
						diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * photo.rgb / max(photoMean[0], vec3(0.04)), fade * 0.92);
						mapRough = mix(surfaceAt(reliefMap, vRoad.xz / 2.0, 0.0).b, surfaceAt(reliefMap, vRoad.xz / 2.0, 1.0).b, worn * 0.55);
					}
					float groove = cover * (1.0 - smoothstep(0.01, 0.028, abs(fract(d * 12.0) - 0.5) - 0.36));
					vec3 iron = vec3(0.075, 0.071, 0.066) * (0.8 + grit * 0.3) * (1.0 - groove * 0.5);
					diffuseColor.rgb = mix(diffuseColor.rgb, iron, cover);
					diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.117, 0.11), rim);
					// The request leaves a soft pool of light that dies after six metres.
					float behind = head - at.y;
					float trail = smoothstep(-0.4, 0.3, behind) * exp(-max(behind, 0.0) / 2.2) * (1.0 - smoothstep(1.2, 6.0, behind));
					diffuseColor.rgb += vec3(1.0, 0.86, 0.62) * trail * 0.12 * evening * (1.0 - cover);
				} else {
					// Single kerb stones, joints, a chipped corner, a drain every 11 m.
					float n = floor(at.y / 0.72);
					float joint = 1.0 - smoothstep(0.0, 0.038, 0.5 - abs(fract(at.y / 0.72) - 0.5));
					float chip = step(0.84, fract(sin(n * 12.7) * 43.1)) * (1.0 - smoothstep(0.0, 0.16, abs(fract(at.y / 0.72) - 0.08)));
					float tone = 0.76 + 0.28 * fract(sin(n * 91.7) * 437.5);
					diffuseColor.rgb = vec3(0.34, 0.32, 0.28) * tone * (0.8 + stones * 0.3) * (1.0 - joint * 0.66) * (1.0 - chip * 0.32);
					float drain = step(abs(fract(at.y / 11.0) - 0.5), 0.02) * step(wide + 0.04, side);
					diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.06, 0.055), drain);
					float gutter = 1.0 - smoothstep(wide + 0.01, wide + 0.14, side);
					diffuseColor.rgb *= 1.0 - gutter * 0.22;
					if (fade > 0.001) {
						vec4 photo = surfaceAt(colourMap, vRoad.xz / 2.0, 8.0);
						diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.4, 0.38, 0.34) * photo.rgb / max(photoMean[8], vec3(0.04)), fade * 0.9);
					}
					mapRough = 0.8;
				}`
			)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.8 + stones * 0.14, mapRough, fade), 0.12, wet); roughnessFactor = mix(roughnessFactor, 0.62, cover); roughnessFactor = mix(roughnessFactor, 0.52, rim); roughnessFactor -= worn * 0.025;")
			.replace(
				"#include <normal_fragment_maps>",
				`if (abs(lane2.x) < wide) {
					if (fade > 0.01) {
						vec4 packed = surfaceAt(reliefMap, vRoad.xz / 2.0, 0.0);
						vec2 nxy = packed.xy * 2.0 - 1.0;
						vec3 mapped = normalize(vec3(nxy.x, sqrt(max(1.0 - dot(nxy, nxy), 0.0)), nxy.y));
						normal = normalize(mix(normal, normalize((viewMatrix * vec4(mapped, 0.0)).xyz), fade * 0.9));
					}
					// Cracks are cuts in the surface, not only a darker line.
					float cut = smoothstep(0.03, 0.0, abs(lane2.x - 0.55 * sin(lane2.y * 0.17) - (texture2D(grain, vec2(lane2.y * 0.09, 0.2)).r - 0.5) * 1.1));
					normal = normalize(normal + vec3(cut * 0.35, 0.0, cut * 0.15));
				}`
			)
			.replace(
				"#include <metalnessmap_fragment>",
				`#include <metalnessmap_fragment>
				metalnessFactor = mix(metalnessFactor, 0.38, wet * 0.65);
				metalnessFactor = mix(metalnessFactor, 0.12, cover);`
			);
	};
	/** Builds the road from one place to another. */
	const pave = (at, from, to) => {
		const piece = new Group();
		const bed = new Mesh(strip(at, from, to, profile(), 0, tones), surface);
		bed.receiveShadow = true;
		bed.castShadow = false;
		piece.add(bed);
		return piece;
	};
	return { light: { uniforms: { head } }, pave };
}
