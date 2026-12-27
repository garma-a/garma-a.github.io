import {
	Color,
	DataTexture,
	GLSL3,
	InstancedMesh,
	LinearFilter,
	LinearMipmapLinearFilter,
	Matrix4,
	Mesh,
	MeshStandardMaterial,
	NoToneMapping,
	Object3D,
	OrthographicCamera,
	PlaneGeometry,
	Quaternion,
	RepeatWrapping,
	ShaderMaterial,
	Vector2,
	Vector3,
	Vector4,
	WebGLRenderTarget,
} from "three";

/* What things are made of. Every solid prop shares one material, and each corner knows whether it
   belongs to cloth, wood, brass or a leaf. So a kiosk made of eight materials is still one draw call. */

/*
 * roughness, metalness            How it shines.
 * scale, tone, bump, channel      Its grain, used until the surfaces arrive and for things with no picture.
 * layer, metres, relief, photo    Which surface, how many metres one tile covers, how strong the relief
 *                                 is, and how much of the photographed colour comes through. -1 keeps the grain.
 * clean                           1 leaves screens, logos, skin and cloth without weather.
 */
const FINISHES = {
	plastic: [0.46, 0, 0.5, 0.03, 0, 3, 11, 1.4, 0.35, 0.25, 0.35],
	cloth: [0.92, 0, 1.1, 0.13, 0.5, 0, 14, 0.45, 0.55, 0.7, 1],
	denim: [0.88, 0, 1.6, 0.22, 0.42, 1, 15, 0.4, 0.5, 0.75, 1],
	leather: [0.5, 0, 1.9, 0.12, 0.35, 2, 16, 0.5, 0.7, 0.7, 1],
	skin: [0.58, 0, 0.8, 0.05, 0.04, 0, -1, 1, 0, 0, 1],
	hair: [0.5, 0, 2.3, 0.62, 0.9, 1, -1, 1, 0, 0, 1],
	wood: [0.66, 0, 0.62, 0.34, 0.24, 1, 9, 1.6, 0.85, 0.82, 0.15],
	metal: [0.32, 0.85, 0.9, 0.14, 0.05, 0, 13, 1.2, 0.45, 0.55, 0.2],
	enamel: [0.34, 0.1, 0.55, 0.09, 0.04, 0, 11, 1.5, 0.4, 0.45, 0.25],
	stone: [0.86, 0, 0.6, 0.2, 0.55, 3, 8, 2, 1.3, 0.92, 0.04],
	hewn: [0.84, 0, 0.42, 0.24, 0.17, 0, 2, 1.6, 1.25, 0.96, 0.04],
	plaster: [0.93, 0, 0.32, 0.16, 0.3, 0, 5, 1.8, 2.1, 1, 0.04],
	bricks: [0.9, 0, 0.5, 0.16, 0.4, 3, 7, 2, 1.35, 0.96, 0.03],
	asphalt: [0.82, 0, 0.8, 0.2, 0.5, 3, 0, 2, 1.1, 0.9, 0],
	leaf: [0.72, 0, 0.95, 0.42, 1.3, 2, -1, 1, 0, 0, 0.7],
	foliage: [0.78, 0, 1.6, 0.13, 0.16, 0, -1, 1, 0, 0, 0.7],
	flag: [0.92, 0, 1.1, 0.1, 0.3, 0, 14, 0.6, 0.4, 0.55, 1],
	bark: [0.95, 0, 0.7, 0.34, 1.2, 1, 17, 1.4, 1.2, 0.85, 0.2],
	grass: [0.9, 0, 0.8, 0.3, 0.6, 1, 19, 1.6, 0.8, 0.8, 0.35],
	fur: [0.95, 0, 3.4, 0.11, 0.42, 1, -1, 1, 0, 0, 1],
	rubber: [0.8, 0, 1, 0.08, 0.1, 3, 1, 1.2, 0.35, 0.4, 0.3],
	glass: [0.08, 0.2, 0.2, 0, 0, 0, -1, 1, 0, 0, 1],
	window: [0.12, 0.15, 0.3, 0, 0, 0, -1, 1, 0, 0, 1],
	gold: [0.28, 0.9, 0.8, 0.12, 0.04, 0, 13, 1, 0.25, 0.2, 1],
	paper: [0.95, 0, 0.6, 0.05, 0.05, 3, -1, 1, 0, 0, 1],
	water: [0.06, 0.3, 0.25, 0.12, 0.5, 0, -1, 1, 0, 0, 1],
	concrete: [0.84, 0, 0.5, 0.12, 0.35, 3, 4, 2, 1.05, 0.9, 0.04],
	soil: [0.94, 0, 0.7, 0.22, 0.7, 3, 18, 2, 0.95, 0.85, 0.1],
	cobble: [0.8, 0, 0.55, 0.18, 0.7, 3, 3, 2, 1.2, 0.88, 0.02],
	paving: [0.82, 0, 0.5, 0.14, 0.55, 3, 2, 2, 0.95, 0.82, 0.04],
};
const names = Object.keys(FINISHES);
export const finishOf = (name) => Math.max(0, names.indexOf(name));
/** What the wind moves. */
export const LIGHT = new Set(["leaf", "foliage", "grass", "flag"].map(finishOf));

const DICE = "float dice(vec2 v) { vec3 q = fract(vec3(v.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }";

/**
 * The grain of everything: four seamless layers of noise in one picture, drawn by the graphics card
 * itself. It takes a few milliseconds once and nobody has to download it.
 */
export function grain(renderer, size = 512) {
	const target = new WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy: 4 });
	const sheet = new Mesh(
		new PlaneGeometry(2, 2),
		new ShaderMaterial({
			glslVersion: GLSL3,
			depthTest: false,
			vertexShader: "out vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
			fragmentShader: `
				in vec2 at; out vec4 ink;
				${DICE}
				float soft(vec2 p, vec2 turns) {
					vec2 c = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
					vec2 a = mod(c, turns), b = mod(c + 1.0, turns);
					return mix(mix(dice(a), dice(vec2(b.x, a.y)), f.x), mix(dice(vec2(a.x, b.y)), dice(b), f.x), f.y);
				}
				float clouds(vec2 p, vec2 turns) {
					float sum = 0.0, part = 0.5;
					for (int i = 0; i < 5; i++) { sum += part * soft(p * turns, turns); turns *= 2.0; part *= 0.5; p += 0.37; }
					return sum / 0.97;
				}
				float cells(vec2 p, float turns) {
					vec2 c = floor(p * turns), f = fract(p * turns); float first = 9.0, second = 9.0;
					for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
						vec2 o = vec2(x, y), k = mod(c + o, turns);
						float d = length(o + vec2(dice(k), dice(k + 41.0)) - f);
						if (d < first) { second = first; first = d; } else second = min(second, d);
					}
					return clamp((second - first) * 1.3, 0.0, 1.0);
				}
				void main() {
					float bent = clouds(at, vec2(3.0)) * 0.12;
					ink.r = clouds(at, vec2(4.0));
					ink.g = mix(clouds(vec2(at.x + bent, at.y), vec2(26.0, 2.0)), clouds(at + 0.3, vec2(64.0, 5.0)), 0.4);
					ink.b = mix(cells(at, 9.0), cells(at + 0.5, 19.0), 0.35);
					ink.a = clouds(at, vec2(34.0));
				}`,
		})
	);
	const { toneMapping } = renderer;
	renderer.toneMapping = NoToneMapping;
	renderer.setRenderTarget(target);
	renderer.render(sheet, new OrthographicCamera(-1, 1, 1, -1, 0, 1));
	renderer.setRenderTarget(null);
	renderer.toneMapping = toneMapping;
	sheet.geometry.dispose();
	sheet.material.dispose();
	return target;
}

/** The shared tools of the floor, the road and the props, for the start of a fragment shader. */
export const GRAIN = `
	uniform sampler2D grain;
	${DICE}
`;

/**
 * @param {{ grain: { value: import("three").Texture }, time: { value: number }, air: { value: Color } }} shared
 * @param {boolean} rich Bumps, rooms behind windows and grain from three sides. Phones get the grain from one side.
 */
export function painted(shared, rich) {
	const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, envMapIntensity: 1 });
	const looks = names.map((name) => new Vector4(...FINISHES[name].slice(2, 6)));
	const shines = names.map((name) => new Vector2(...FINISHES[name]));
	const coats = names.map((name) => new Vector4(...FINISHES[name].slice(6, 10)));
	const cleans = names.map((name) => FINISHES[name][10]);
	const [bricks, glazed, leaf, foliage, grass, skin] = ["bricks", "window", "leaf", "foliage", "grass", "skin"].map(finishOf);
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, shared, { looks: { value: looks }, shines: { value: shines }, coats: { value: coats }, cleans: { value: cleans } });
		shader.vertexShader = shader.vertexShader
			.replace(
				"#include <common>",
				`#include <common>
				attribute vec4 stuff;
				uniform float time;
				varying vec3 vSpot, vFace, vWorld, vWorldFace;
				varying vec4 vStuff;
				${rich ? "varying vec3 vLook;" : ""}`
			)
			.replace(
				"#include <begin_vertex>",
				`#include <begin_vertex>
				vSpot = position;
				vFace = normal;
				#ifdef USE_INSTANCING_COLOR
					// A brown dog has a white glint in its eyes, too.
					if (mod(stuff.w, 2.0) > 0.5) vColor.rgb = color.rgb;
				#endif
				mat4 mine = modelMatrix;
				#ifdef USE_INSTANCING
					mine = modelMatrix * instanceMatrix;
				#endif
				#ifdef USE_BATCHING
					mine = modelMatrix * batchingMatrix;
				#endif
				// Kind, how much light its neighbours take away, the worn edge, and one number for every copy.
				vStuff = vec4(stuff.x, stuff.y / 255.0, step(1.5, mod(stuff.w, 4.0)), fract(sin(dot(floor(mine[3].xz * 3.0), vec2(12.9898, 78.233))) * 43758.5453));
				float wind = stuff.z / 255.0;
				transformed.x += (sin(time * 1.25 + mine[3].x * 0.7 + mine[3].z * 0.4 + position.y * 0.6) + 0.35 * sin(time * 3.1 + position.x * 3.0 + position.z * 2.0)) * 0.05 * wind;
				vec4 placed = mine * vec4(transformed, 1.0);
				vWorld = placed.xyz;
				vWorldFace = normalize(mat3(mine) * normal);
				${rich ? "vLook = position - (inverse(mine) * vec4(cameraPosition, 1.0)).xyz;" : ""}`
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <common>",
				`#include <common>
				${GRAIN}
				uniform vec4 looks[${names.length}];
				uniform vec2 shines[${names.length}];
				uniform vec4 coats[${names.length}];
				uniform float cleans[${names.length}];
				uniform vec3 air;
				uniform sampler2DArray colourMap;
				uniform sampler2DArray reliefMap;
				uniform vec3 photoMean[20];
				uniform float fade;
				uniform float ground;
				varying vec3 vSpot, vFace, vWorld, vWorldFace;
				varying vec4 vStuff;
				${rich ? "varying vec3 vLook;" : ""}
				vec2 turn40(vec2 p) { return mat2(0.766, -0.643, 0.643, 0.766) * p; }
				float fbmish(vec3 p) { return texture2D(grain, p.xz * 0.35 + p.y * 0.1).r; }
				vec3 unpackN(vec4 packed) {
					vec2 xy = packed.xy * 2.0 - 1.0;
					return vec3(xy, sqrt(max(1.0 - dot(xy, xy), 0.0)));
				}
				vec3 sideNormal(vec3 face, vec4 packed, int axis) {
					vec3 n = unpackN(packed);
					if (axis == 0) return normalize(vec3(n.z * sign(face.x + 1e-4), n.y, n.x));
					if (axis == 1) return normalize(vec3(n.x, n.z * sign(face.y + 1e-4), n.y));
					return normalize(vec3(n.x, n.y, n.z * sign(face.z + 1e-4)));
				}
				void lookUp(vec3 p, vec3 face, float layer, float scale, float shift, out vec3 colour, out float rough, out vec3 mapped) {
					vec3 q = p / max(scale, 0.05) + shift;
					vec2 spun = turn40(q.xz * 0.37);
					vec3 q2 = vec3(spun.x, q.y * 0.37 + shift, spun.y);
					float blend = fbmish(p * 0.17 + shift) * 0.55;
					${
						rich
							? `vec3 way = abs(face); way *= way; way *= way; way /= way.x + way.y + way.z;
					vec4 cX = texture(colourMap, vec3(q.zy, layer)), cY = texture(colourMap, vec3(q.xz, layer)), cZ = texture(colourMap, vec3(q.xy, layer));
					vec4 rX = texture(reliefMap, vec3(q.zy, layer)), rY = texture(reliefMap, vec3(q.xz, layer)), rZ = texture(reliefMap, vec3(q.xy, layer));
					vec4 dX = texture(colourMap, vec3(q2.zy, layer)), dY = texture(colourMap, vec3(q2.xz, layer)), dZ = texture(colourMap, vec3(q2.xy, layer));
					vec4 sX = texture(reliefMap, vec3(q2.zy, layer)), sY = texture(reliefMap, vec3(q2.xz, layer)), sZ = texture(reliefMap, vec3(q2.xy, layer));
					vec3 c1 = cX.rgb * way.x + cY.rgb * way.y + cZ.rgb * way.z;
					vec3 c2 = dX.rgb * way.x + dY.rgb * way.y + dZ.rgb * way.z;
					float u1 = rX.b * way.x + rY.b * way.y + rZ.b * way.z;
					float u2 = sX.b * way.x + sY.b * way.y + sZ.b * way.z;
					vec3 nX = unpackN(rX), nY = unpackN(rY), nZ = unpackN(rZ);
					nX = vec3(nX.xy + face.zy, abs(nX.z) * face.x);
					nY = vec3(nY.xy + face.xz, abs(nY.z) * face.y);
					nZ = vec3(nZ.xy + face.xy, abs(nZ.z) * face.z);
					vec3 mX = unpackN(sX), mY = unpackN(sY), mZ = unpackN(sZ);
					mX = vec3(mX.xy + face.zy, abs(mX.z) * face.x);
					mY = vec3(mY.xy + face.xz, abs(mY.z) * face.y);
					mZ = vec3(mZ.xy + face.xy, abs(mZ.z) * face.z);
					vec3 n1 = normalize(nX.zyx * way.x + nY.xzy * way.y + nZ.xyz * way.z);
					vec3 n2 = normalize(mX.zyx * way.x + mY.xzy * way.y + mZ.xyz * way.z);`
							: `int axis = abs(face.x) > abs(face.y) && abs(face.x) > abs(face.z) ? 0 : abs(face.y) > abs(face.z) ? 1 : 2;
					vec2 at = axis == 0 ? q.zy : axis == 1 ? q.xz : q.xy;
					vec2 at2 = axis == 0 ? q2.zy : axis == 1 ? q2.xz : q2.xy;
					vec4 c1p = texture(colourMap, vec3(at, layer)), c2p = texture(colourMap, vec3(at2, layer));
					vec4 r1p = texture(reliefMap, vec3(at, layer)), r2p = texture(reliefMap, vec3(at2, layer));
					vec3 c1 = c1p.rgb, c2 = c2p.rgb;
					float u1 = r1p.b, u2 = r2p.b;
					vec3 n1 = sideNormal(face, r1p, axis), n2 = sideNormal(face, r2p, axis);`
					}
					colour = mix(c1, c2, blend);
					rough = mix(u1, u2, blend);
					mapped = normalize(mix(n1, n2, blend));
				}
				vec3 toWorld(vec3 mapped) {
					vec3 from = normalize(vFace);
					vec3 to = normalize(vWorldFace);
					vec3 axis = cross(from, to);
					float c = dot(from, to);
					if (c < -0.999) return -mapped;
					return mapped * c + cross(axis, mapped) + axis * dot(axis, mapped) / (1.0 + c);
				}
				vec4 pick(int channel) { return vec4(channel == 0, channel == 1, channel == 2, channel == 3); }
				float grained(vec3 p, vec3 face, vec4 layer) {
					vec3 way = abs(face);
					${
						rich
							? `way = way * way * way; way /= way.x + way.y + way.z;
					return dot(texture2D(grain, p.zy), layer) * way.x + dot(texture2D(grain, p.xz), layer) * way.y + dot(texture2D(grain, p.xy), layer) * way.z;`
							: `vec2 at = way.x > way.y && way.x > way.z ? p.zy : way.y > way.z ? p.xz : p.xy;
					return dot(texture2D(grain, at), layer);`
					}
				}
				// Bricks, laid so that the joints of two rows never meet.
				vec3 wallOf(vec3 colour, vec2 at, float far, out float joint) {
					vec2 size = vec2(0.34, 0.125);
					vec2 q = at / size; q.x += mod(floor(q.y), 2.0) * 0.5;
					vec2 one = floor(q), in1 = abs(fract(q) - 0.5);
					vec2 soft1 = fwidth(at / size) * 1.2;
					joint = max(smoothstep(0.47 - soft1.x, 0.47 + 0.02, in1.x), smoothstep(0.42 - soft1.y, 0.42 + 0.03, in1.y)) * (1.0 - smoothstep(0.35, 0.9, max(soft1.x, soft1.y)));
					return mix(colour * (0.82 + 0.34 * dice(one)), colour * 0.55 + 0.12, joint * 0.8);
				}`
			)
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
				int kind = int(vStuff.x + 0.5);
				vec4 look1 = looks[kind];
				vec4 coat = coats[kind];
				float away = length(vViewPosition);
				float close = smoothstep(34.0, 9.0, away);
				float rubbed = grained(vSpot * look1.x + vStuff.w, vFace, pick(int(look1.w)));
				float broad = grained(vSpot * 0.13 + vStuff.w * 3.0, vFace, vec4(1.0, 0.0, 0.0, 0.0));
				float height = rubbed;
				float mapRough = 1.0;
				vec3 mapNormal = normalize(vFace);
				vec3 inside = vec3(0.0);
				vec2 wall = abs(vFace.x) > abs(vFace.z) ? vec2(vSpot.z, vSpot.y) : vec2(vSpot.x, vSpot.y);
				float pictured = fade * step(0.0, coat.x);
				if (pictured > 0.001) {
					vec3 photo;
					lookUp(vSpot, vFace, coat.x, coat.y, vStuff.w * 7.0, photo, mapRough, mapNormal);
					vec3 mean = photoMean[int(coat.x + 0.5)];
					diffuseColor.rgb *= mix(vec3(1.0), photo / max(mean, vec3(0.04)), coat.w * pictured);
					height = mapRough;
				} else if (kind == ${bricks}) {
					float joint;
					diffuseColor.rgb = wallOf(diffuseColor.rgb, wall, away, joint);
					height -= joint * 0.6;
				}
				// Large, soft stains keep every surface from looking like one flat colour.
				diffuseColor.rgb *= (1.0 + (rubbed - 0.5) * look1.y * 2.0 * mix(0.35, 1.0, close) * (1.0 - pictured * 0.7)) * (0.93 + broad * 0.14);
				float weather = (1.0 - cleans[kind]) * max(pictured, 0.35);
				float rise = vWorld.y - ground;
				float dirt = (1.0 - smoothstep(0.0, 0.6, rise + (broad - 0.5) * 0.18)) * weather * (0.62 + 0.38 * vStuff.y);
				float streak = smoothstep(0.55, 0.9, texture2D(grain, vec2(vWorld.x + vWorld.z, vWorld.y * 0.08) * 0.7).r) * (1.0 - abs(vWorldFace.y)) * weather;
				float dust = smoothstep(0.35, 0.9, vWorldFace.y) * weather * 0.55;
				diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.36, 0.28), dirt * 0.88);
				diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.48, streak * 0.7);
				diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(0.5, 0.46, 0.38), 0.42), dust);
				if (vStuff.z > 0.5 && weather > 0.0) {
					vec3 under = coat.x > 10.5 && coat.x < 12.5 ? vec3(0.55, 0.56, 0.54) : coat.x > 8.5 && coat.x < 10.5 ? vec3(0.62, 0.48, 0.3) : diffuseColor.rgb * 1.35 + 0.08;
					diffuseColor.rgb = mix(diffuseColor.rgb, under, 0.62);
				}
				if (kind == ${glazed}) {
					vec2 pane = vec2(0.62, 0.86);
					vec2 cell = floor(wall / pane), at = fract(wall / pane) - 0.5;
					float luck = dice(cell + floor(vStuff.w * 97.0));
					vec2 thin = fwidth(wall / pane);
					float frame1 = max(smoothstep(0.36 - thin.x, 0.36, abs(at.x)), smoothstep(0.4 - thin.y, 0.4, abs(at.y)));
					frame1 = max(frame1, smoothstep(0.022 + thin.x, 0.022, abs(at.x)) * 0.8);
					float on = step(0.66, luck);
					vec3 lamp1 = mix(vec3(1.0, 0.66, 0.34), vec3(0.98, 0.84, 0.62), dice(cell + 5.0));
					vec3 room = lamp1 * (0.55 + 0.45 * smoothstep(-0.5, 0.5, at.y));
					${
						rich
							? `// A room behind the glass: where the view meets its walls, its floor or its back.
					if (away < 26.0) {
						vec3 ray = abs(vFace.x) > abs(vFace.z) ? vec3(vLook.z, vLook.y, abs(vLook.x)) : vec3(vLook.x, vLook.y, abs(vLook.z));
						ray /= vec3(pane, 0.9);
						vec3 hits = vec3((sign(ray.x) * 0.5 - at.x) / ray.x, (sign(ray.y) * 0.5 - at.y) / ray.y, 1.0 / max(ray.z, 0.001));
						float first = min(min(hits.x, hits.y), hits.z);
						vec3 spot1 = vec3(at, 0.0) + ray * first;
						float deep = 1.0 - spot1.z * 0.55;
						room = lamp1 * deep * (first == hits.z ? 0.8 : first == hits.x ? 0.62 : ray.y > 0.0 ? 1.0 : 0.4);
						if (first == hits.z) {
							float shelf = step(dice(vec2(floor(spot1.x * 5.0), cell.x + cell.y * 7.0)) * 0.6 - 0.5, spot1.y);
							room *= mix(0.45, 1.0, shelf);
						}
						room = mix(room, vec3(0.5, 0.36, 0.3) * (0.8 + 0.2 * sin(at.x * 60.0)), step(0.8, dice(cell + 11.0)) * step(0.12, abs(at.x)));
					}`
							: ""
					}
					vec3 dark = mix(vec3(0.03, 0.045, 0.08), air * 0.35, 0.3 + at.y * 0.5);
					inside = mix(room * 0.8, vec3(0.0), frame1) * on;
					diffuseColor.rgb = mix(mix(dark, vec3(0.0), on), diffuseColor.rgb, frame1);
					height = frame1 * 0.3;
				}`
			)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(shines[kind].x * mix(1.0, mapRough * 1.15, pictured) + (rubbed - 0.5) * 0.12 * close * (1.0 - pictured) + dirt * 0.12 + dust * 0.08, 0.05, 1.0);")
			.replace("#include <metalnessmap_fragment>", "float metalnessFactor = shines[kind].y;")
			.replace(
				"#include <normal_fragment_maps>",
				`if (pictured > 0.01 && coat.z > 0.0) {
					vec3 mapped = normalize(mix(normalize(vFace), mapNormal, clamp(coat.z, 0.0, 1.4) * pictured));
					normal = normalize((viewMatrix * vec4(toWorld(mapped), 0.0)).xyz);
				} ${
					rich
						? `else if (look1.z > 0.0 && close > 0.01) {
					vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
					vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
					float det = dot(dx, r1);
					vec2 slope = vec2(dFdx(height), dFdy(height)) * look1.z * 0.045 * close / look1.x;
					normal = normalize(abs(det) * normal - sign(det) * (slope.x * r1 + slope.y * r2));
				}`
						: ""
				}`
			)
			.replace(
				"#include <emissivemap_fragment>",
				`float edge1 = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
				// The air shines around the edges of everything, which lifts it off the background.
				totalEmissiveRadiance += air * edge1 * edge1 * edge1 * (0.35 + diffuseColor.rgb) * 0.55 * (1.0 - vStuff.y) * (kind == ${foliage} ? 0.35 : 1.0);
				totalEmissiveRadiance += inside;
				if (kind == ${skin}) totalEmissiveRadiance += diffuseColor.rgb * vec3(0.13, 0.045, 0.03);
				if (kind == ${leaf} || kind == ${foliage} || kind == ${grass}) totalEmissiveRadiance += diffuseColor.rgb * air * 0.22;`
			)
			.replace(
				"#include <aomap_fragment>",
				`float open = 1.0 - vStuff.y;
				reflectedLight.indirectDiffuse *= open;
				reflectedLight.indirectSpecular *= open * open;
				reflectedLight.directDiffuse *= 0.5 + 0.5 * open;
				reflectedLight.directSpecular *= open;`
			)
			.replace(
				"#include <opaque_fragment>",
				`// One reflection that is too bright for the picture would leave a black hole in it.
				outgoingLight = min(outgoingLight, vec3(40.0));
				if (!(dot(outgoingLight, vec3(1.0)) >= 0.0)) outgoingLight = diffuseColor.rgb;
				#include <opaque_fragment>`
			);
	};
	material.customProgramCacheKey = () => (rich ? "painted, rich" : "painted");
	return material;
}

/** One grey pixel, until the real grain is there. */
export function noGrain() {
	const texture = new DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1);
	texture.needsUpdate = true;
	return texture;
}

/* ───────── Where things touch the ground ───────── */

const soft = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const [spot, spin, size, whole, own, base] = [new Vector3(), new Quaternion(), new Vector3(), new Matrix4(), new Matrix4(), new Matrix4()];

const under = (place, [x, z, w, d], size) => {
	const reach = 0.22 + Math.min(0.5, Math.min(w, d) * 0.2);
	return place.multiply(own.makeScale(w + reach / size.x, 1, d + reach / size.z).setPosition(x, 0.07 / size.y, z));
};

/** The soft shade under everything that stands on the ground, in one draw call for a whole group.
    A part that comes and goes by itself gets its own first, and is left out here. */
export function footprints(group) {
	const spots = [];
	group.updateMatrixWorld(true);
	base.copy(group.matrixWorld).invert();
	const { position, rotation } = new Object3D();
	const collect = (one) => {
		for (const child of one.children) if (!child.userData.settled) collect(child);
		for (const [feet, places] of one.userData.feet ?? []) {
			if (!feet) continue;
			for (const place of places) {
				if ((place.y ?? 0) > 0.2) continue;
				whole.multiplyMatrices(base, one.matrixWorld);
				size.setScalar(place.s ?? 1);
				own.compose(position.set(place.x, place.y ?? 0, place.z), spin.setFromEuler(rotation.set(0, place.ry ?? 0, 0)), size);
				whole.multiply(own);
				for (const foot of feet) spots.push(under(whole.clone(), foot, size));
			}
		}
		const feet = one.geometry?.userData.feet;
		if (!feet || one.userData.free) return;
		const copies = one.isInstancedMesh ? one.count : 1;
		for (let i = 0; i < copies; i++) {
			whole.multiplyMatrices(base, one.matrixWorld);
			if (one.isInstancedMesh) {
				one.getMatrixAt(i, own);
				whole.multiply(own);
			}
			whole.decompose(spot, spin, size);
			if (spot.y > 0.2 || spot.y < -0.2) continue;
			for (const foot of feet) spots.push(under(whole.clone(), foot, size));
		}
	};
	collect(group);
	group.userData.settled = true;
	if (!spots.length) return null;
	const mesh = new InstancedMesh(
		soft,
		new ShaderMaterial({
			transparent: true,
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2,
			vertexShader: `
				varying vec2 at; varying float far;
				void main() { at = uv * 2.0 - 1.0; vec4 place = modelViewMatrix * instanceMatrix * vec4(position, 1.0); far = -place.z; gl_Position = projectionMatrix * place; }`,
			fragmentShader: `
				varying vec2 at; varying float far;
				void main() {
					vec2 away = max(abs(at) - 0.35, 0.0) / 0.65;
					float dark = 1.0 - smoothstep(0.0, 1.0, length(away));
					gl_FragColor = vec4(0.0, 0.0, 0.02, dark * dark * 0.6 * smoothstep(44.0, 16.0, far));
				}`,
		}),
		spots.length
	);
	spots.forEach((place, i) => mesh.setMatrixAt(i, place));
	mesh.computeBoundingSphere();
	mesh.renderOrder = 1;
	group.add(mesh);
	return mesh;
}
