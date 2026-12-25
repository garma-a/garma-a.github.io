import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial } from "three";

/* Glowing lines on the floor. Every world has its own pattern. */
const patterns = {
	// The floor of an arcade: a plain neon grid.
	grid: `vec2 g = abs(fract(p * 0.5) - 0.5); float line = min(g.x, g.y); light = smoothstep(0.022 + blur, 0.0, line);`,
	// Hospital tiles, with a soft shine on a few of them.
	tiles: `vec2 c = floor(p / 1.4); vec2 g = abs(fract(p / 1.4) - 0.5); float line = 0.5 - max(g.x, g.y);
		light = smoothstep(0.014 + blur, 0.0, line) * 0.6 + step(0.86, dice(c)) * smoothstep(0.02, 0.1, line) * (0.1 + 0.08 * sin(time + dice(c + 3.0) * 40.0));`,
	// Circuit traces, with bits running along them.
	traces: `vec2 q = p / 1.1; vec2 c = floor(q); vec2 f = fract(q) - 0.5; float d = dice(c);
		float line = d < 0.42 ? abs(f.x) : d < 0.84 ? abs(f.y) : min(abs(length(f) - 0.22), max(abs(f.x) - 0.02, 0.2 - abs(f.y)));
		float way = d < 0.42 ? q.y : q.x; float lane = d < 0.42 ? c.x : c.y + 50.0;
		float bit = smoothstep(0.93, 1.0, fract(way * 0.13 - time * (0.12 + dice(vec2(lane, 1.0)) * 0.25) + dice(vec2(lane, 7.0))));
		light = smoothstep(0.035 + blur, 0.0, line) * (0.4 + bit * 3.0);`,
	// Mown grass, with rings of light around nothing in particular.
	meadow: `float wave = sin(p.x * 0.55 + sin(p.y * 0.4) * 1.3) * 0.5 + 0.5; light = pow(wave, 6.0) * 0.16;`,
};

export function ground(parent, pattern, color, { width = 60, length = 80, z = 0, y = 0.02 } = {}) {
	const material = new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		uniforms: { color: { value: color }, time: { value: 0 }, reach: { value: [width / 2, length / 2] } },
		vertexShader: `
			varying vec2 p; varying float away;
			void main() {
				p = vec2(position.x, -position.y);
				vec4 place = modelViewMatrix * vec4(position, 1.0);
				away = -place.z;
				gl_Position = projectionMatrix * place;
			}`,
		fragmentShader: `
			precision highp float;
			uniform vec3 color; uniform float time; uniform vec2 reach;
			varying vec2 p; varying float away;
			float dice(vec2 v) { vec3 q = fract(vec3(v.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
			void main() {
				float blur = away * 0.0016;
				float light = 0.0;
				${patterns[pattern]}
				vec2 edge = smoothstep(vec2(1.0), vec2(0.55), abs(p) / reach);
				light *= edge.x * edge.y * smoothstep(34.0, 6.0, away);
				gl_FragColor = vec4(color * light, light);
			}`,
	});
	const mesh = new Mesh(new PlaneGeometry(width, length), material);
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.set(0, y, z);
	parent.add(mesh);
	return (clock) => (material.uniforms.time.value = clock);
}

/** A screen that draws itself: a heartbeat, or a tiny arcade game. */
export function screenMaterial(kind, color) {
	const drawing = {
		beat: `float x = fract(uv2.x * 1.6 - 0.0); float t = fract(time * 0.42);
			float trace = 0.5 + beat(fract(uv2.x * 2.0)) * 0.36;
			float d = abs(uv2.y - trace) / (1.0 + abs(beat(fract(uv2.x * 2.0) + 0.01) - beat(fract(uv2.x * 2.0) - 0.01)) * 14.0);
			float age = fract(t - uv2.x);
			light = smoothstep(0.035, 0.0, d) * pow(1.0 - age, 1.6) * 2.4;
			vec2 g = abs(fract(uv2 * vec2(12.0, 7.0)) - 0.5); light += smoothstep(0.46, 0.5, max(g.x, g.y)) * 0.09;`,
		game: `vec2 cell = floor(uv2 * vec2(26.0, 20.0)); float step_ = floor(time * 2.0);
			vec2 swarm = cell - vec2(3.0 + mod(step_, 6.0), 11.0); vec2 one = mod(swarm, vec2(5.0, 4.0));
			bool inside = swarm.x >= 0.0 && swarm.x < 15.0 && swarm.y >= 0.0 && swarm.y < 8.0;
			float body = inside && one.x < 3.0 && one.y < 2.0 && !(one.x == 1.0 && one.y == mod(step_, 2.0) * 0.0 + 1.0) ? 1.0 : 0.0;
			float ship = floor(13.0 + sin(time * 1.3) * 7.0); float me = (cell.y == 1.0 && abs(cell.x - ship) < 2.0) || (cell.y == 2.0 && cell.x == ship) ? 1.0 : 0.0;
			float shot = cell.x == ship && cell.y == 3.0 + mod(floor(time * 16.0), 14.0) ? 1.6 : 0.0;
			light = max(max(body, me), shot);`,
	}[kind];
	return new ShaderMaterial({
		uniforms: { time: { value: 0 }, color: { value: color } },
		vertexShader: `varying vec2 uv2; void main() { uv2 = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
		fragmentShader: `
			precision highp float;
			uniform float time; uniform vec3 color; varying vec2 uv2;
			float bump(float x, float at, float w) { float d = (x - at) / w; return exp(-d * d); }
			float beat(float x) { return bump(x, 0.22, 0.035) * 0.22 - bump(x, 0.36, 0.014) * 0.25 + bump(x, 0.4, 0.016) - bump(x, 0.445, 0.017) * 0.42 + bump(x, 0.64, 0.05) * 0.3; }
			void main() {
				float light = 0.0;
				${drawing}
				gl_FragColor = vec4(color * light + vec3(0.03, 0.012, 0.065), 1.0);
			}`,
	});
}
