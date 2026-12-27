import { ShaderMaterial } from "three";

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
