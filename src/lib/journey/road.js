import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshStandardMaterial, ShaderMaterial } from "three";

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
	geometry.setAttribute("lane", new Float32BufferAttribute(lanes, 1));
	geometry.setAttribute("first", new Float32BufferAttribute(colors, 3));
	geometry.setAttribute("second", new Float32BufferAttribute(seconds, 3));
	geometry.setIndex(index);
	return geometry;
}

/**
 * How the road looks. All of its pieces share this, so the light of the request runs from one to the next.
 * `tones` tells which colours belong to a place, so the lights change while the road runs on.
 */
export function asphalt(tones) {
	const surface = new MeshStandardMaterial({ color: "#1a2030", metalness: 0.6, roughness: 0.5, envMapIntensity: 1.2 });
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
				gl_FragColor = vec4(tint * light * 2.2, light);
			}`,
	});
	/** Builds the road from one place to another. */
	const pave = (at, from, to) => {
		const piece = new Group();
		const bed = new Mesh(strip(at, from, to, PROFILE, 0, tones), surface);
		const lines = LINES.map(([x, y, half, lane]) => new Mesh(strip(at, from, to, [[x - half, y], [x + half, y]], lane, tones), light));
		piece.add(bed, ...lines);
		return piece;
	};
	return { light, pave };
}
