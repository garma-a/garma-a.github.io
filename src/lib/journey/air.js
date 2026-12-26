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

/* The sky, the floor, and the light that everything shiny reflects. */

const dice = "float dice(vec2 v) { vec3 q = fract(vec3(v.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }";

/** A dark photo studio with a few bright lamps, for reflections. */
export function studio(renderer) {
	const room = new Scene();
	room.background = new Color(0.03, 0.014, 0.06);
	const strip = (w, h, x, y, z, power, tint = [0.9, 0.8, 1]) => {
		const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(...tint).multiplyScalar(power), side: DoubleSide }));
		mesh.position.set(x, y, z);
		mesh.lookAt(0, 0, 0);
		room.add(mesh);
	};
	strip(9, 1.2, 0, 7, -5, 9);
	strip(1, 9, -8, 2, 1, 6, [1, 0.35, 0.8]);
	strip(0.6, 8, 8, 3, -3, 8, [0.6, 0.4, 1]);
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

/** A purple glow on the horizon that fades into the night, and a few stars. */
export function sky(horizon, top) {
	const mesh = new Mesh(
		new SphereGeometry(80, 24, 16),
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { horizon: { value: horizon }, top: { value: new Color(top) } },
			vertexShader: `
				varying vec3 way;
				void main() {
					way = position;
					gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
				}`,
			fragmentShader: `
				precision highp float;
				uniform vec3 horizon, top;
				varying vec3 way;
				${dice}
				void main() {
					vec3 d = normalize(way);
					float up = max(d.y, 0.0);
					vec3 air = mix(horizon, top, smoothstep(0.0, 0.42, up));
					air += horizon * 0.85 * smoothstep(-0.05, 0.13, d.y) * exp(-up * 6.5);
					vec2 grid = vec2(atan(d.x, d.z) * 34.0, d.y * 46.0);
					vec2 cell = floor(grid);
					float star = step(0.93, dice(cell)) * smoothstep(0.09, 0.0, length(fract(grid) - 0.5 - (vec2(dice(cell + 7.0), dice(cell + 19.0)) - 0.5) * 0.7));
					air += vec3(0.8, 0.65, 1.0) * star * smoothstep(0.06, 0.3, up);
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
 * The floor. It glows a little in the colour of the air, so it never turns black.
 * With `lights` it is made of small lights, and rings of light run outwards from `spot`.
 */
export function floor(color, horizon, accent, { lights = false, metalness = 0.62, glow = 0.3 } = {}) {
	const material = new MeshStandardMaterial({ color, metalness, roughness: 0.42, emissiveIntensity: glow });
	material.emissive = horizon;
	const ripples = { spot: { value: new Vector2() }, time: { value: 0 }, strength: { value: 0 }, tint: { value: accent } };
	if (lights)
		material.onBeforeCompile = (shader) => {
			Object.assign(shader.uniforms, ripples);
			shader.vertexShader = shader.vertexShader
				.replace("#include <common>", "#include <common>\nvarying vec2 ground;")
				.replace("#include <begin_vertex>", "#include <begin_vertex>\nground = (modelMatrix * vec4(position, 1.0)).xz;");
			shader.fragmentShader = shader.fragmentShader
				.replace("#include <common>", "#include <common>\nvarying vec2 ground;\nuniform vec2 spot;\nuniform float time, strength;\nuniform vec3 tint;")
				.replace(
					"#include <emissivemap_fragment>",
					`vec2 tile = ground / 0.8;
					vec2 inTile = abs(fract(tile) - 0.5);
					float far = length(vViewPosition);
					float point = smoothstep(0.09 + far * 0.004, 0.05, max(inTile.x, inTile.y)) * smoothstep(34.0, 8.0, far);
					float reach = distance((floor(tile) + 0.5) * 0.8, spot);
					float ring = pow(0.5 + 0.5 * sin(reach * 0.9 - time * 2.2), 8.0) * exp(-reach * 0.13);
					totalEmissiveRadiance += tint * strength * point * (0.22 + ring * 2.6);`
				);
		};
	const mesh = new Mesh(new PlaneGeometry(150, 130), material);
	mesh.rotation.x = -Math.PI / 2;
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
