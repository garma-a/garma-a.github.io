import {
	BackSide,
	CanvasTexture,
	Color,
	DoubleSide,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	PMREMGenerator,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Vector2,
} from "three";
import { SURFACE } from "./surfaces.js";

/* The sky, the floor, and the light that everything shiny reflects. */

const dice = "float dice(vec2 v) { vec3 q = fract(vec3(v.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }";

/** A dark photo studio with a few bright lamps, for reflections. */
export function studio(renderer) {
	const room = new Scene();
	room.background = new Color(0.026, 0.03, 0.045);
	const strip = (w, h, x, y, z, power, tint = [1, 0.97, 0.92]) => {
		const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(...tint).multiplyScalar(power), side: DoubleSide }));
		mesh.position.set(x, y, z);
		mesh.lookAt(0, 0, 0);
		room.add(mesh);
	};
	strip(9, 1.2, 0, 7, -5, 9);
	strip(1, 9, -8, 2, 1, 6, [1, 0.72, 0.55]);
	strip(0.6, 8, 8, 3, -3, 8, [0.55, 0.78, 1]);
	strip(6, 0.5, 3, 4, 8, 5);
	const generator = new PMREMGenerator(renderer);
	const target = generator.fromScene(room, 0.02);
	generator.dispose();
	for (const { geometry, material } of room.children) {
		geometry.dispose();
		material.dispose();
	}
	return target;
}

/**
 * Everything far away: the glow on the horizon, stars, a moon or a low sun, clouds that drift, and
 * the outline of a city or of hills. One ball around the camera, so a whole landscape costs one draw call.
 *
 * @param {Color} horizon
 * @param {string} top Straight up.
 * @param {{ grain: { value: import("three").Texture }, time: { value: number } }} shared See paint.js.
 */
export function sky(horizon, top, shared) {
	const mesh = new Mesh(
		new SphereGeometry(80, 24, 16),
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { ...shared, horizon: { value: horizon }, top: { value: new Color(top) }, moon: { value: new Color("#dfe6ff") }, land: { value: 0 }, day: { value: 0 } },
			vertexShader: `
				varying vec3 way;
				void main() {
					way = position;
					gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
				}`,
			fragmentShader: `
				precision highp float;
				uniform vec3 horizon, top, moon;
				uniform float time, land, day;
				uniform sampler2D grain;
				varying vec3 way;
				${dice}
				// How high the city stands at an angle. Blocks next to each other, some with a tank or a mast on the roof.
				float roofs(float a, float wide, float tall, float seed) {
					float n = floor(a / wide), f = fract(a / wide);
					float luck = dice(vec2(n, seed));
					float high = (0.25 + luck * luck * 0.75) * tall;
					float mast = step(0.7, dice(vec2(n, seed + 3.0))) * step(abs(f - 0.3), 0.035) * tall * 0.24;
					float tank = step(0.45, dice(vec2(n, seed + 5.0))) * step(abs(f - 0.66), 0.13) * tall * 0.07;
					return high + max(mast, tank);
				}
				void main() {
					vec3 d = normalize(way);
					float up = max(d.y, 0.0);
					float a = atan(d.x, -d.z);
					vec3 air = mix(horizon, top, smoothstep(0.0, 0.46, up));
					air += horizon * 0.7 * smoothstep(-0.05, 0.1, d.y) * exp(-up * 6.5);

					vec2 grid = vec2(a * 34.0, d.y * 46.0);
					vec2 cell = floor(grid);
					float luck = dice(cell);
					float star = step(0.9, luck) * smoothstep(0.075, 0.0, length(fract(grid) - 0.5 - (vec2(dice(cell + 7.0), dice(cell + 19.0)) - 0.5) * 0.7));
					star *= 0.55 + 0.45 * sin(time * (0.6 + luck * 2.0) + luck * 90.0);

					// The moon, or the sun just before it sets.
					vec2 off = vec2(a - 0.27, d.y - mix(0.18, 0.1, day)) / mix(0.03, 0.052, day);
					float ring = length(off);
					float disc = smoothstep(1.05, 0.95, ring);
					float seas = texture2D(grain, off * 0.13 + 0.2).r;
					vec3 body = moon * mix(0.72 + 0.5 * smoothstep(0.35, 0.62, seas), 1.25, day);

					// Two layers of clouds, lit from where the light is.
					vec2 field = d.xz / (up + 0.16);
					float thin = texture2D(grain, field * 0.05 + time * 0.0011).r;
					float thick = texture2D(grain, field * vec2(0.021, 0.034) + vec2(time * 0.0006, 0.4)).r;
					float cloud = smoothstep(0.5, 0.78, thick * 0.72 + thin * 0.36);
					float lit = smoothstep(0.75, 0.0, length(vec2(a - 0.27, (d.y - 0.15) * 1.6)));
					vec3 fluff = mix(air * 1.22 + horizon * 0.16, moon * 0.62 + horizon * 0.4, lit * 0.45);
					air += vec3(0.9, 0.93, 1.0) * star * smoothstep(0.05, 0.3, up) * (1.0 - day) * (1.0 - cloud);
					air += moon * (exp(-ring * 0.55) * 0.2 + exp(-ring * 0.16) * 0.075);
					air = mix(air, body, disc);
					air = mix(air, fluff, cloud * smoothstep(0.02, 0.16, up) * 0.72);

					// Land. The further away, the closer to the colour of the air.
					float soft1 = 0.0018;
					for (int i = 0; i < 2; i++) {
						float n = float(i);
						float slope = texture2D(grain, vec2(a * (0.16 + n * 0.1) + n * 0.4, 0.13 + n * 0.3)).r;
						float hills = max(0.0, slope - 0.3) * (0.34 - n * 0.1) + texture2D(grain, vec2(a * 3.0, 0.7 + n * 0.1)).r * 0.012;
						float town = roofs(a + n * 0.3, 0.058 - n * 0.016, 0.115 - n * 0.035, n * 9.0 + 1.0);
						float high = mix(town, hills, land);
						vec3 tone = mix(horizon * (1.28 - n * 0.13), top, 0.2 + n * 0.17);
						float here = smoothstep(high + soft1, high - soft1, d.y);
						vec2 pane = vec2(a * (190.0 + n * 40.0), d.y * 150.0);
						float window1 = step(0.8, dice(floor(pane) + n * 31.0)) * step(abs(fract(pane.x) - 0.5), 0.26) * step(abs(fract(pane.y) - 0.5), 0.24);
						tone += vec3(1.0, 0.7, 0.4) * window1 * 0.34 * (1.0 - land) * smoothstep(high, high - 0.02, d.y) * smoothstep(0.004, 0.02, d.y);
						air = mix(air, mix(tone, horizon * 1.6, smoothstep(0.045, -0.02, d.y) * 0.75), here);
					}
					air += (dice(gl_FragCoord.xy) - 0.5) / 160.0;
					gl_FragColor = vec4(air, 1.0);
				}`,
		})
	);
	mesh.renderOrder = -10;
	mesh.frustumCulled = false;
	return mesh;
}

/**
 * The ground everything stands on: large worn slabs in the city, and earth with grass where `wild` is 1.
 * Rings of light run outwards from `spot` along the joints.
 *
 * @param {{ grain: { value: import("three").Texture } }} shared See paint.js.
 */
export function floor(color, horizon, accent, shared, { glow = 0.2 } = {}) {
	const material = new MeshStandardMaterial({ color, metalness: 0, roughness: 0.8, emissiveIntensity: glow });
	material.emissive = horizon;
	const ripples = { spot: { value: new Vector2() }, time: { value: 0 }, strength: { value: 0 }, tint: { value: accent }, wild: { value: 0 } };
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, ripples, { grain: shared.grain, colourMap: shared.colourMap, reliefMap: shared.reliefMap, photoMean: shared.photoMean, fade: shared.fade });
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", "#include <common>\nvarying vec2 ground;")
			.replace("#include <begin_vertex>", "#include <begin_vertex>\nground = (modelMatrix * vec4(position, 1.0)).xz;");
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", `#include <common>\nvarying vec2 ground;\nuniform vec2 spot;\nuniform float time, strength, wild;\nuniform vec3 tint;\nuniform sampler2D grain;\n${dice}\n${SURFACE}`)
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
				float far = length(vViewPosition);
				float broad = texture2D(grain, ground * 0.045).r;
				float dust = texture2D(grain, ground * 0.4).a;
				// Rows of slabs, each row shifted by a different length.
				vec2 size = vec2(1.7, 1.15);
				float row = floor(ground.y / size.y);
				vec2 tile = vec2(ground.x / size.x + dice(vec2(row, 3.0)), ground.y / size.y);
				vec2 inTile = 0.5 - abs(fract(tile) - 0.5);
				vec2 thin = fwidth(tile);
				float joint = max(smoothstep(0.012 + thin.x, 0.0, inTile.x), smoothstep(0.018 + thin.y, 0.0, inTile.y)) * smoothstep(0.7, 0.2, max(thin.x, thin.y));
				float slab = dice(floor(tile));
				vec3 stone = diffuseColor.rgb * (0.9 + slab * 0.16) * (0.78 + broad * 0.34 + (dust - 0.5) * 0.28) * (1.0 - joint * 0.28);
				float blades = texture2D(grain, ground * vec2(0.9, 0.55)).g;
				vec3 lawn = diffuseColor.rgb * (0.55 + broad * 0.75) * (0.8 + blades * 0.42);
				diffuseColor.rgb = mix(stone, lawn, wild);
				float mapRough = 0.84;
				if (fade > 0.001) {
					float layer = mix(4.0, 19.0, wild);
					vec4 photo = surfaceAt(colourMap, ground / 2.0, layer);
					vec4 packed = surfaceAt(reliefMap, ground / 2.0, layer);
					diffuseColor.rgb *= mix(vec3(1.0), photo.rgb / max(photoMean[int(layer + 0.5)], vec3(0.04)), fade * 0.88);
					mapRough = packed.b;
				}
				// Rain stays in the hollows.
				float puddle = smoothstep(0.6, 0.72, texture2D(grain, ground * 0.031 + 0.3).r) * (1.0 - wild);`
			)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(clamp(0.72 + dust * 0.3 - slab * 0.12 * (1.0 - wild), 0.0, 1.0), mapRough, fade), 0.16, puddle * 0.85);")
			.replace(
				"#include <normal_fragment_maps>",
				`if (fade > 0.01) {
					float layer = mix(4.0, 19.0, wild);
					vec4 packed = surfaceAt(reliefMap, ground / 2.0, layer);
					vec2 nxy = packed.xy * 2.0 - 1.0;
					vec3 mapped = normalize(vec3(nxy.x, sqrt(max(1.0 - dot(nxy, nxy), 0.0)), nxy.y));
					normal = normalize(mix(normal, normalize((viewMatrix * vec4(mapped, 0.0)).xyz), fade * 0.8));
				}`
			)
			.replace(
				"#include <emissivemap_fragment>",
				`float reach = distance(ground, spot);
				float ring = pow(0.5 + 0.5 * sin(reach * 0.9 - time * 2.2), 8.0) * exp(-reach * 0.13);
				totalEmissiveRadiance *= 0.7 + broad * 0.6;
				totalEmissiveRadiance += tint * strength * joint * ring * 0.08 * smoothstep(20.0, 5.0, far) * (1.0 - wild);`
			);
	};
	const mesh = new Mesh(new PlaneGeometry(150, 130), material);
	mesh.rotation.x = -Math.PI / 2;
	mesh.receiveShadow = true;
	return { mesh, ripples };
}

/** The light in the air around something bright. */
export function halo() {
	const paper = document.createElement("canvas");
	paper.width = paper.height = 128;
	const pen = paper.getContext("2d");
	const light = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [at, power] of [[0, 1], [0.12, 0.75], [0.25, 0.34], [0.5, 0.1], [0.75, 0.025], [1, 0]]) light.addColorStop(at, `rgba(255, 255, 255, ${power})`);
	pen.fillStyle = light;
	pen.fillRect(0, 0, 128, 128);
	return new CanvasTexture(paper);
}

/** For things that shine: whatever comes very close to the camera gets dimmer, so it never blinds anybody. */
export function gentle(material) {
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"#include <fog_fragment>",
			`#include <fog_fragment>
			#ifdef USE_FOG
				gl_FragColor.rgb *= mix(0.28, 1.0, smoothstep(1.2, 4.2, vFogDepth));
			#endif`
		);
	};
	return material;
}
