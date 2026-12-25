import {
	ACESFilmicToneMapping,
	BackSide,
	BoxGeometry,
	Color,
	DirectionalLight,
	DoubleSide,
	Euler,
	Fog,
	Group,
	HalfFloatType,
	HemisphereLight,
	InstancedMesh,
	MathUtils,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	PointLight,
	Quaternion,
	Raycaster,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Vector2,
	Vector3,
	WebGLRenderer,
	WebGLRenderTarget,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { creatures } from "./creatures.js";
import { ASIDE, flightPath, projectFlight, ZONE } from "./flight.js";
import { gate } from "./gates.js";
import { pictures } from "./pictures.js";
import { framing, timeline } from "./ride.js";
import { asphalt, course, HALF, RISE } from "./road.js";
import { roadside, skyline } from "./roadside.js";
import { sets as builders } from "./sets/index.js";
import { SHEET, STOREY, TOP, trail } from "./trail.js";
import { workshop } from "./worlds/mold.js";
import { worlds } from "./worlds/index.js";

const ACCENT = "#a24bff";
const FLOOR = -0.6;
// The air along the road. Every project brings its own, close enough to belong together.
const AIR = { horizon: "#25104a", sky: "#0a0518", floor: "#120a22", key: "#e6d8ff" };
const HEIGHTS = { horizon: "#4b1b8c", sky: "#0a0420", floor: "#1a0d33", key: "#f0dcff" };

// The request rolls this far ahead of the camera, and the camera rides this high above the road.
const LEAD = 6;
const EYE = 1.75;

// Where the camera waits before it follows a request to a project page.
const DOOR = [0.2, 1.7, 9.5, 0, 1, -8, 0, 0];

// Nothing further away than this can be seen through the fog.
const SIGHT = 50;

const seeded = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

/**
 * The 3D side of the journey: one request on one road.
 *
 * @param {object} options
 * @param {HTMLElement} options.root The scrolling element. Its `[data-stop]` children are the stops.
 * @param {HTMLElement} options.stage The sticky element that holds the canvas.
 * @param {HTMLCanvasElement} options.canvas
 * @param {HTMLElement} options.bubble Speech bubble that follows whoever talks.
 * @param {HTMLElement} options.tag Label that follows the last used Redis key.
 * @param {Record<string, object>} options.content What each stop shows, by stop id.
 * @param {string} [options.only] Builds one project's world instead of the whole journey. Its sections are the `[data-zone]` elements in `root`.
 * @param {(stop: string, name: string, detail?: object) => void} options.onSet Something was clicked at a stop.
 * @param {(text: string) => void} options.onSay Fills the speech bubble.
 * @param {(id: string) => void} options.onPoke Called when a service is clicked in the scene.
 * @param {() => void} options.onLost The browser took the graphics away. Build a new machine on a new canvas.
 * @param {() => void} options.onSlow Called once when even the lowest quality crawls.
 */
export async function createMachine({ root, stage, canvas, bubble, tag, content, only, onPoke, onSet, onSay, onSlow, onLost }) {
	const phone = stage.clientWidth <= 760;
	const renderer = await createRenderer(canvas);
	renderer.toneMapping = ACESFilmicToneMapping;
	// Names are painted into textures, so their font has to be there first.
	await Promise.all([500, 600].map((w) => document.fonts?.load(`${w} 64px "Space Grotesk"`).catch(() => {})));

	const scene = new Scene();
	const home = only ? worlds[only] : AIR;
	scene.fog = new Fog(home.horizon, 12, 48);
	const camera = new PerspectiveCamera(38, 1, 0.1, 90);

	/* ───────── Light and materials ───────── */

	const environment = (() => {
		const studio = new Scene();
		studio.background = new Color(0.03, 0.014, 0.06);
		const strip = (w, h, x, y, z, power, tint = [0.9, 0.8, 1]) => {
			const material = new MeshBasicMaterial({
				color: new Color(...tint).multiplyScalar(power),
				side: DoubleSide,
			});
			const mesh = new Mesh(new PlaneGeometry(w, h), material);
			mesh.position.set(x, y, z);
			mesh.lookAt(0, 0, 0);
			studio.add(mesh);
		};
		strip(9, 1.2, 0, 7, -5, 9);
		strip(1, 9, -8, 2, 1, 6, [1, 0.35, 0.8]);
		strip(0.6, 8, 8, 3, -3, 8, [0.6, 0.4, 1]);
		strip(6, 0.5, 3, 4, 8, 5);
		const generator = new PMREMGenerator(renderer);
		const target = generator.fromScene(studio, 0.02);
		generator.dispose();
		disposeTree(studio);
		return target;
	})();
	scene.environment = environment.texture;

	const sun = new DirectionalLight("#e2d0ff", only ? 1.7 : 1.3);
	sun.position.set(-5, 9, 6);
	scene.add(sun, new HemisphereLight("#b58aff", "#4a1a6e", only ? 1.5 : 1.1));

	// The sky: a purple glow on the horizon that fades into the night, and a few stars.
	const sky = new Mesh(
		new SphereGeometry(80, 24, 16),
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { horizon: { value: scene.fog.color }, top: { value: new Color(home.sky) } },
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
				float dice(vec2 v) { vec3 q = fract(vec3(v.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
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
	sky.renderOrder = -10;
	sky.frustumCulled = false;
	scene.add(sky);

	const accent = new Color(ACCENT);
	const hot = accent.clone().multiplyScalar(2.9);
	const asleep = new Color("#3a2b55");
	const expired = new Color("#5d4d78");

	const metal = new MeshStandardMaterial({ color: "#3d2f5c", metalness: 0.88, roughness: 0.34 });
	const darkMetal = new MeshStandardMaterial({ color: "#1c1330", metalness: 0.8, roughness: 0.58 });
	// The clear coat is lovely and expensive, so phones get plain glass.
	const Glass = phone ? MeshStandardMaterial : MeshPhysicalMaterial;
	const glass = new Glass({
		color: "#cdb6ff",
		roughness: 0.06,
		...(phone ? { metalness: 0.2 } : { clearcoat: 1 }),
		transparent: true,
		opacity: 0.17,
		depthWrite: false,
		envMapIntensity: 1.7,
	});
	const shop = workshop();
	const dimLight = new MeshBasicMaterial({ vertexColors: true, color: "#8a7f99" });
	const glow = new MeshBasicMaterial({ color: hot });
	const eyeWhite = new MeshBasicMaterial({ color: new Color(1.02, 0.9, 1.35) });
	const black = new MeshBasicMaterial({ color: "#0d0718" });
	const ice = new Color("#ddcdf5");
	const cube = new RoundedBoxGeometry(1, 1, 1, 3, 0.07);
	const roughCube = new RoundedBoxGeometry(1, 1, 1, 1, 0.07);
	const flat = new PlaneGeometry(1, 1);

	const add = (object) => {
		scene.add(object);
		return object;
	};

	const matrix = new Matrix4();
	const noTurn = new Quaternion();
	const quarter = new Quaternion();
	const turned = new Euler();
	const v1 = new Vector3();
	const v2 = new Vector3();
	const color = new Color();
	const place = (mesh, i, x, y, z, w, h, d) => mesh.setMatrixAt(i, matrix.compose(v1.set(x, y, z), noTurn, v2.set(w, h, d)));
	/** The matrix of something that stands at a spot and looks back along the road. */
	const stand = (x, y, z, turn = 0, size = 1) => matrix.compose(v1.set(x, y, z), quarter.setFromEuler(turned.set(0, turn, 0)), v2.setScalar(size));

	/* ───────── Where everything stands ───────── */

	const stops = only ? [{ id: only, z: -28, x: 0, y: 0 }] : trail.map((stop) => ({ y: 0, ...stop }));
	const stopOf = (id) => stops.find((stop) => stop.id === id);

	// A project page: one thing to look at next to every section, on the side without the card.
	const sections = only ? [...root.querySelectorAll("[data-zone]")] : [];
	const firstZone = -44;
	const zones = sections.map((element, i) => ({ element, side: element.dataset.zone === "left" ? 1 : -1, z: firstZone - i * ZONE }));
	const worldEnd = firstZone - sections.length * ZONE;

	// A piece of the road is an elevator. It ends right in front of the building it serves.
	const tower = stopOf("experience");
	const lift = tower && { from: tower.z + 15.5, to: tower.z + 3, height: 0 };

	const bends = [{ z: 60, x: 0 }];
	if (only) bends.push({ z: stops[0].z - 6, x: 0 }, ...zones.map(({ side, z }) => ({ z: z + 2, x: side * 1.1 })), { z: worldEnd - 34, x: 0 });
	stops.forEach(({ id, x, y, z, long = 0 }, i) => {
		if (only) return;
		// The road runs straight toward every stop. Neighbours in the street are too close together for that.
		const [before, after] = [stops[i - 1], stops[i + 1]].map((other) => other && Math.abs(other.z - z) < 20);
		if (id === "experience") bends.push({ z: z + 17, x }, { z: lift.to + 0.002, x }, { z: lift.to, x, y: TOP }, { z: z - 5, x, y: TOP });
		else bends.push({ z: z + (before ? 7 : 15), x, y }, { z: z - long - (after ? 3.4 : 5), x, y });
	});
	const paved = course(bends);
	const start = 36;
	const end = only ? worldEnd - 34 : stops.at(-1).z + 1.9;

	/** The road at `z`, elevator included. The answer is only valid until the next call. */
	function road(z) {
		const spot = paved(z);
		if (lift && z < lift.from && z > lift.to) spot.y = lift.height;
		return spot;
	}

	const { surface, light: lines, pave } = asphalt(accent);
	const platform = new Group();
	if (lift) {
		add(pave(paved, start, lift.from)).position.y = FLOOR + RISE;
		add(pave(paved, lift.to, end)).position.y = FLOOR + RISE;
		platform.add(pave(paved, lift.from, lift.to + 0.002));
		add(platform);
	} else add(pave(paved, start, end)).position.y = FLOOR + RISE;

	const floor = add(
		new Mesh(
			new PlaneGeometry(150, 130),
			new MeshStandardMaterial({ color: home.floor, metalness: only && only !== "redis" && only !== "sahsah" ? 0.1 : 0.62, roughness: 0.42 })
		)
	);
	// The floor glows a little in the colour of the air, so it never turns black.
	floor.material.emissive = scene.fog.color;
	floor.material.emissiveIntensity = only ? 0.3 : 0.16;
	// On the main road the floor is made of small lights. Rings of light run outwards from the request.
	const ripples = { spot: { value: new Vector2() }, time: { value: 0 }, strength: { value: 0 }, tint: { value: accent } };
	if (!only)
		floor.material.onBeforeCompile = (shader) => {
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
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = FLOOR - 0.02;

	const request = add(new Mesh(new SphereGeometry(0.17, 24, 16), glow));
	const lamp = add(new PointLight(ACCENT, 60, 12, 1.7));

	// A bright light that waits at whichever stop is on screen.
	const key = add(new PointLight(home.key, 0, 28, 1.6));

	/* ───────── What everything is made of ───────── */

	const paint = pictures(renderer, scene.fog.color);
	const { sheet, foil, pixel } = paint;
	let clock = 0;
	const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
	const people = creatures({ cube, flat, metal, darkMetal, glass, eyeWhite, asleep, seeded, pointer: mouse });

	let speaker = null;
	/** Lets something in the scene talk. `who` needs a `body` in the scene and a `height`. */
	function say(text, who, seconds = 3.6) {
		speaker = { ...who, left: seconds };
		onSay(text);
	}
	let trembling = 0;

	const slabs = new Map();
	function slab(w, h, d, radius) {
		const name = [w, h, d].join();
		if (!slabs.has(name)) slabs.set(name, radius < 0.02 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, radius));
		return slabs.get(name);
	}

	// The frames of the gates are lit from within, so they are never black, not even in the shade.
	const frame = metal.clone();
	frame.emissive.set("#5a12a6");
	frame.emissiveIntensity = 0.34;

	const base = {
		phone, frame, cube, roughCube, flat, metal, darkMetal, glass, glow, black, eyeWhite,
		hot, accent, asleep, expired, ice, color, seeded, place, stand, sheet, foil,
		eyeShape: people.eyeShape,
		barShape: people.barShape,
		sign: people.sign,
		creature: people.creature,
		hop: people.hop,
		move: (creature, dt, ease) => people.move(creature, dt, ease, clock),
		pointer: mouse,
		/** Where the request is, and where the camera is. */
		ball: { x: 0, y: 0, z: 0 },
		eye: { x: 0, y: 0, z: 0 },
		road,
		shop, dimLight,
		/** Clear glass around things that are cast in one piece. */
		pane: (cast, spots) => {
			const mesh = new InstancedMesh(cast.matte, glass, spots.length);
			spots.forEach((spot, i) => mesh.setMatrixAt(i, matrix.makeTranslation(spot.x, spot.y ?? 0, spot.z ?? 0)));
			mesh.renderOrder = 3;
			return [mesh];
		},
		say,
		poke: (id) => onPoke(id),
		shake: (amount) => (trembling = amount),
		/** A rounded block. Long or thin ones get their own geometry, so their corners stay small. */
		box(parent, material, w, h, d, x, y, z) {
			const thin = Math.min(w, h, d);
			const long = Math.max(w, h, d) > thin * 3;
			const mesh = new Mesh(long ? slab(w, h, d, Math.min(0.07, thin * 0.45)) : cube, material);
			if (!long) mesh.scale.set(w, h, d);
			mesh.position.set(x, y, z);
			parent.add(mesh);
			return mesh;
		},
		spin(mesh, i, x, y, z, rx, ry, w, h) {
			mesh.setMatrixAt(i, matrix.compose(v1.set(x, y, z), quarter.setFromEuler(turned.set(rx, ry, 0)), v2.set(w, h, 1)));
		},
	};

	/* ───────── The stops ───────── */

	const nothing = { width: 2.5, height: 2.1, middle: 1.95, dock: 3.6, eye: 1.8, targets: [], update() {} };
	for (const stop of stops) {
		const group = add(new Group());
		group.position.set(stop.x, FLOOR + RISE + stop.y, stop.z);
		stop.group = group;
		stop.weight = 0;
		stop.waiting = [];
		const lazy = (job) => stop.waiting.push(job);
		const texture = (url, across, ready, rank = () => 0) => paint.load(url, across, ready, () => Math.abs(stop.z - camera.position.z) + rank());
		stop.kit = {
			...base,
			data: content[stop.id],
			lazy,
			/** `rank` puts the pictures of one stop in order. The lowest one loads first. */
			texture,
			near: () => stop.weight > 0.55,
			/** How far in front of the set the camera comes to rest. */
			away: () => stop.rest?.away ?? 6,
			tell: (name, detail) => onSet(stop.id, name, detail),
			/** A framed picture that only downloads once the visitor gets close. `whole` shows all of it, `light` is for dark ones. */
			picture(parent, url, w, h, x, y, z, { whole = false, light = 0.86 } = {}) {
				const material = new MeshBasicMaterial({ color: "#1d1233", map: pixel });
				const mesh = new Mesh(flat, material);
				mesh.scale.set(w, h, 1);
				mesh.position.set(x, y, z);
				if (!whole) {
					const back = new Mesh(cube, darkMetal);
					back.scale.set(1.05, 1.08, 0.08);
					back.position.z = -0.06;
					mesh.add(back);
				}
				parent.add(mesh);
				lazy(() =>
					texture(url, w * (phone ? 170 : 330), (texture) => {
						const { width, height } = texture.image;
						const wanted = w / h;
						const actual = width / height;
						// Turned over, and cut to fit: the middle of a wide picture, the top of a tall one.
						texture.repeat.y = -1;
						texture.offset.y = 1;
						if (whole) {
							mesh.scale.set(Math.min(w, h * actual), Math.min(h, w / actual), 1);
						} else if (actual > wanted) {
							texture.repeat.x = wanted / actual;
							texture.offset.x = (1 - texture.repeat.x) / 2;
						} else {
							texture.repeat.y = -actual / wanted;
							texture.offset.y = actual / wanted;
						}
						material.color.setScalar(light);
						material.map = texture;
					})
				);
				return mesh;
			},
		};
		stop.set = builders[stop.id]?.(stop.kit, group) ?? nothing;
		for (const [name, value] of Object.entries(nothing)) stop.set[name] ??= value;
	}
	const services = stops.flatMap((stop) => (stop.set.people ?? []).map((one) => ({ one, stop })));

	/* ───────── Along the road ───────── */

	// Parts of the scene far away from the visitor leave the scene, so nobody has to count them.
	const parts = [];
	const part = (from, to, build, y = 0) => {
		const group = add(new Group());
		group.position.y = FLOOR + y;
		parts.push({ group, from, to, update: build(group) ?? (() => {}) });
	};
	if (only) {
		const world = worlds[only];
		const { z } = stops[0];
		part(z + 14, z - 9, (group) => world.scatter(base, group, { from: z + 11, to: z - 7, clear: 4.6, dense: false }));
		const stride = ZONE * 2;
		for (let from = z - 7; from > worldEnd - 26; from -= stride) {
			part(from, from - stride, (group) => world.scatter(base, group, { from, to: from - stride, clear: 5.2, dense: !phone }));
		}
		zones.forEach((zone, i) => {
			part(zone.z + 3, zone.z - 3, (group) => {
				group.position.set(zone.side * ASIDE, FLOOR, zone.z);
				group.rotation.y = -zone.side * 0.12;
				return world.heroes[i % world.heroes.length](base, group);
			});
		});
	} else {
		// The worlds are drawn along a straight line. Here they follow the bends of the road.
		const along = {
			...base,
			middle: (z) => paved(z).x,
			shop: {
				...shop,
				plant(parent, cast, spots) {
					const shift = (spot) => ({ ...spot, x: spot.x + paved(spot.z).x });
					const planted = shop.plant(parent, cast, spots.map(shift));
					return { spots, move: (i, spot) => planted.move(i, shift(spot)), done: planted.done };
				},
			},
		};
		stops.forEach((stop, i) => {
			const { id, z, y, x, long = 0 } = stop;
			const before = stops[i - 1];
			if (stop.gate) {
				const { at = 5, gap = 1.9, count = 4 } = stop.gate;
				const from = stop.gate.from ?? z + at + (count - 1) * gap;
				part(from + 1, from - count * gap, (group) => gate(base, group, paved, { ...stop.gate, gap, count, from }));
			}
			const advice = content.signs[before?.id];
			if (advice) {
				const at = before.z - (before.long ?? 0) - (before.advice ?? 9.5);
				part(at + 1, at - 1, (group) => roadside(base, group, paved, { z: at, lines: advice }));
			}
			const world = worlds[id];
			if (world) {
				part(z + 10, z - 15, (group) => world.scatter(along, group, { from: z + 9, to: z - 14, clear: 4, dense: false }));
				const side = x > 0 ? 1 : -1;
				// Something large to pass on the way out.
				if (id !== "redis")
					part(z - 7, z - 14, (group) => {
						group.position.set(paved(z - 10.5).x + side * 4.4, FLOOR, z - 10.5);
						return world.heroes[id === "pupzy" ? 1 : 0](base, group);
					});
			} else if (y === 0) {
				const close = before && before.z - z < 20;
				part(z + (close ? 8 : 15), z - 9, (group) => skyline(base, group, paved, { from: z + (close ? 7 : 14), to: z - 8, clear: 4.6, columns: phone ? 1 : 2 }));
			} else {
				// The road is in the sky now, and the city lies below.
				part(z + 16, z - long - 12, (group) => skyline(base, group, paved, { from: z + 15, to: z - long - 11, clear: 5.4, gap: 3, low: 0, tall: TOP * 1.15, columns: 2 }));
			}
		});
	}
	const guide = only ? worlds[only].guide(base, scene) : null;
	if (guide) request.material = black;
	if (guide) request.scale.setScalar(0.001);

	// Low lamps on both sides that light up when the request comes by.
	const posts = [];
	for (let z = 9; z > end + 1; z -= 3.2) {
		if (lift && z < lift.from + 0.5 && z > lift.to - 0.5) continue;
		if (stops.some((stop) => stop.set !== nothing && Math.abs(stop.z - z) < 3.4)) continue;
		const { x, y, turn } = paved(z);
		for (const side of [-1, 1]) posts.push({ x: x + side * (HALF + 0.42) * Math.cos(turn), y, z: z - side * (HALF + 0.42) * Math.sin(turn), lit: 0 });
	}
	const stick = new BoxGeometry(1, 1, 1);
	const planted = (material) => {
		const mesh = add(new InstancedMesh(stick, material, posts.length));
		mesh.frustumCulled = false;
		return mesh;
	};
	const poles = planted(darkMetal);
	const lamps = planted(new MeshBasicMaterial());
	posts.forEach((p, i) => {
		place(poles, i, p.x, FLOOR + p.y + 0.2, p.z, 0.05, 0.4, 0.05);
		place(lamps, i, p.x, FLOOR + p.y + 0.42, p.z, 0.09, 0.05, 0.09);
		lamps.setColorAt(i, asleep);
	});

	/* ───────── The ride ───────── */

	// `fov` is for looking at a stop, `ride` for the way there. The text sits on the left on wide
	// screens and at the bottom on phones. The same rule as in journey.css.
	const wide = { tall: false, fov: 38, ride: 47 };
	const tall = { tall: true, fov: 54, ride: 62 };
	const viewNow = () => (stage.clientWidth <= 760 || stage.clientWidth / stage.clientHeight <= 0.95 ? tall : wide);
	let view = wide;

	let total = 1;
	let rests = [];
	let rideAt = () => 0; // Where the camera is, by scroll.
	let ballAt = () => 0; // Where the request is.
	let shotAt = null; // On project pages the camera has a path of its own.
	const HEADER = 68;
	const CARD = 492; // The width of a card, as in journey.css.
	let textEnd = 0;
	let arrival = only ? 0 : 1;

	let sized;
	function measure() {
		const width = stage.clientWidth;
		const height = stage.clientHeight;
		const ratio = Math.min(devicePixelRatio, levels[quality].sharp);
		// New buffers are expensive. Only a new size is worth them, not every picture that loads in the page.
		if (sized !== (sized = [width, height, ratio].join())) {
			renderer.setPixelRatio(ratio);
			renderer.setSize(width, height, false);
			composer.setPixelRatio(ratio);
			composer.setSize(width, height);
		}
		view = viewNow();
		camera.aspect = width / height;
		const lens = { ...view, aspect: camera.aspect };
		// Text covers the left side of wide screens. Everything has to fit in what is left.
		textEnd = view.tall ? 0 : Math.min(0.62, (Math.max(20, width * 0.06) + CARD + 26) / width);

		total = Math.max(1, root.offsetHeight - height);
		for (const element of root.querySelectorAll("[data-stop]")) {
			const stop = stopOf(element.dataset.stop);
			const pane = element.querySelector(".pane");
			stop.from = MathUtils.clamp(element.offsetTop / total, 0, 1);
			stop.to = MathUtils.clamp((element.offsetTop + element.offsetHeight - height) / total, 0, 1);
			stop.pages = Number(element.dataset.steps ?? 1);
			// On phones the card is at the bottom, and the scene gets whatever is left above it.
			const cut = Math.max(0, pane.offsetHeight - height);
			const card = MathUtils.clamp(pane.firstElementChild.offsetTop - cut - 10, height * 0.32, height * 0.62);
			stop.floor = view.tall ? card : height;
			stop.free = view.tall
				? { left: 0, right: 1, top: HEADER / height, bottom: card / height }
				: { left: textEnd, right: 1 - 40 / width, top: HEADER / height, bottom: 0.97 };
			stop.rest = framing(stop.set, stop.free, lens);
		}

		if (only) {
			const flight = projectFlight({
				stop: stops[0], zones, end: worldEnd, lens, free: stops[0].free, height, width, total,
				top: root.getBoundingClientRect().top, floor: FLOOR + RISE,
			});
			shotAt = flightPath(flight.shots);
			ballAt = timeline(flight.depths);
			rests = flight.rests;
			return;
		}

		const [cameraKeys, ballKeys] = [[], []];
		rests = [];
		for (const { z, from, to, pages, long, rest, set } of stops) {
			// Stops with a row of things have a resting place in front of every one of them.
			const halts = long ? pages : 1;
			const room = (to - from) / halts;
			for (let i = 0; i < halts; i++) {
				const at = z - i * SHEET;
				const [first, last] = halts > 1 ? [from + room * (i + 0.2), from + room * (i + 0.8)] : [from, Math.max(from + 1e-4, to)];
				const creep = halts > 1 ? 0.3 : 0.7;
				cameraKeys.push([first, at + rest.away + creep], [last, at + rest.away - creep]);
				ballKeys.push([first, at + set.dock + creep / 2], [last, at + set.dock - creep / 2]);
				rests.push([first, last]);
			}
		}
		rideAt = timeline(cameraKeys);
		// Between two stops the request stays right in front of the camera.
		for (let i = 2; i < cameraKeys.length; i += 2) {
			const [[t0, z0], [t1, z1]] = [cameraKeys[i - 1], cameraKeys[i]];
			if (z0 - z1 < 12) continue;
			const t = (t0 + t1) / 2;
			ballKeys.push([t, rideAt(t) - LEAD]);
		}
		ballAt = timeline(ballKeys.sort((a, b) => a[0] - b[0]));
	}

	// One storey for every page of the stop, and time to read in between.
	function liftHeight(t) {
		const { from, to, pages } = tower;
		const page = MathUtils.clamp((t - from) / Math.max(1e-6, to - from), 0, 1) * pages;
		let floors = 0;
		for (let k = 1; k < pages; k++) floors += MathUtils.smoothstep(page, k - 0.3, k + 0.3);
		return floors * STOREY;
	}

	/* ───────── Pointer ───────── */

	const ray = new Raycaster();
	const pointer = new Vector2();
	function under(event) {
		const box = canvas.getBoundingClientRect();
		pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
		ray.setFromCamera(pointer, camera);
		for (const stop of stops) {
			if (!stop.group.parent) continue;
			const hit = ray.intersectObjects(stop.set.targets, false)[0];
			if (hit) return { hit, stop };
		}
		return null;
	}
	let moved = null;
	function onMove(event) {
		if (event.pointerType !== "mouse") return;
		mouse.x = event.clientX / innerWidth - 0.5;
		mouse.y = event.clientY / innerHeight - 0.5;
		moved = event;
	}
	function onClick(event) {
		const found = under(event);
		if (found) found.stop.set.click(found.hit);
	}

	/* ───────── Rendering ───────── */

	const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: phone ? 2 : 4 });
	const composer = new EffectComposer(renderer, target);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), phone ? 0.42 : 0.5, 0.6, 0.95);
	// The glow is blurry anyway, so phones compute it at half the size.
	if (phone) {
		const { setSize } = bloom;
		bloom.setSize = (width, height) => setSize.call(bloom, width / 2, height / 2);
	}
	composer.addPass(bloom);
	composer.addPass(new OutputPass());

	// A slow device steps down one level at a time until the flight is smooth. The level is
	// remembered for the next page. Only when even the last one crawls for a while does the
	// page fall back to the recording.
	const levels = [
		{ sharp: phone ? 1.5 : 1.75, bloom: true },
		{ sharp: 1, bloom: true },
		{ sharp: 1, bloom: false },
		{ sharp: 0.75, bloom: false, samples: 0 },
		{ sharp: 0.55, bloom: false, samples: 0, plain: true },
		{ sharp: 0.4, bloom: false, samples: 0, plain: true },
	];
	const last = levels.length - 1;
	const weak = (navigator.hardwareConcurrency ?? 8) <= 4 || (navigator.deviceMemory ?? 8) <= 3;
	const known = recall("detail");
	let quality = Math.min(last - 1, Number(known ?? (weak ? 1 : 0)));
	let patience = 6;
	let slowFrames = 0;
	let countedFrames = 0;
	let watched = -1.5; // The first moments are busy with loading and say nothing about the device.
	let strikes = 0;
	let tried = [];
	function watchSpeed(seconds) {
		if (seconds > 1 || patience === 0) return;
		watched += seconds;
		if (watched < seconds) return;
		countedFrames++;
		if (seconds > (quality === last ? 1 / 7 : 1 / 40)) slowFrames++;
		if (watched < (quality === last ? 2 : 0.9)) return;
		const slow = slowFrames > countedFrames * 0.6;
		const pace = watched / countedFrames;
		countedFrames = slowFrames = watched = 0;
		if (quality === last) {
			patience = slow ? patience - 1 : 6;
			if (patience === 0) onSlow();
			return;
		}
		if (!slow) return void (strikes = 0);
		// One bad second can be anything. Two in a row, or a really bad one, cost a level.
		if (++strikes < 2 && pace < 1 / 15) return;
		strikes = 0;
		tried.push({ quality, pace });
		const before = tried.at(-3);
		if (before && pace < 1 / 26 && pace > before.pace * 0.88) {
			// Two levels down and not a bit faster: the browser itself is limited to 30 frames
			// a second, as phones do to save power. Then it may as well look good.
			quality = before.quality;
			patience = 0;
		} else quality++;
		remember("detail", quality);
		applyQuality();
		measure();
	}
	const fancy = [];
	scene.traverse((object) => object.userData.fancy && fancy.push(object));
	function applyQuality() {
		const { bloom: blooming, samples = phone ? 2 : 4, plain } = levels[quality];
		fancy.forEach((mesh) => (mesh.visible = !plain));
		bloom.enabled = blooming;
		for (const buffer of [composer.renderTarget1, composer.renderTarget2]) {
			if (buffer.samples === samples) continue;
			buffer.samples = samples;
			buffer.dispose();
		}
	}

	/** Everything that enters and leaves the scene during the flight. */
	const crew = stops.map((s) => s.group).concat(parts.map((p) => p.group));

	/** Sends every shape to the graphics card before the flight, a few at a time, so nothing stops for it later. */
	async function warmUp() {
		const small = new WebGLRenderTarget(4, 4, { type: HalfFloatType });
		const culled = [];
		scene.traverse((object) => {
			if (!object.frustumCulled) return;
			culled.push(object);
			object.frustumCulled = false;
		});
		crew.forEach((group) => (group.visible = false));
		for (let i = 0; i < crew.length; i += 5) {
			const some = crew.slice(i, i + 5);
			some.forEach((group) => (group.visible = true));
			renderer.setRenderTarget(small);
			renderer.render(scene, camera);
			renderer.setRenderTarget(null);
			some.forEach((group) => (group.visible = false));
			await new Promise((resolve) => setTimeout(resolve));
		}
		crew.forEach((group) => (group.visible = true));
		culled.forEach((object) => (object.frustumCulled = true));
		small.dispose();
	}

	/** Before anybody sees the scene: how long does this device need for a frame? Start where it is comfortable. */
	function tryOut() {
		const gl = renderer.getContext();
		const wait = new Uint8Array(4);
		const draw = () => {
			composer.render(0.016);
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, wait);
		};
		draw();
		while (quality < last - 1) {
			applyQuality();
			measure();
			draw();
			const start = performance.now();
			draw();
			draw();
			const pace = (performance.now() - start) / 2;
			if (pace < 12) return;
			quality = Math.min(last - 1, quality + (pace > 40 ? 2 : 1));
		}
	}
	/* ───────── Every frame ───────── */

	const progress = () => MathUtils.clamp(-root.getBoundingClientRect().top / total, 0, 1);

	let running = false;
	let handle = 0;
	let before = 0;
	let gone = false;
	let smooth = 0;
	let lastFrame = 0;
	let quiet = 0;
	let odd = false;
	let speed = 0;

	/** The stop whose card is on screen. */
	const hostOf = (t) => stops.find((s) => t > s.from - (0.12 * stage.clientHeight) / total && t < s.to + (0.03 * stage.clientHeight) / total);
	let host = null;

	/** Puts a label next to something in the scene, but never over the card. */
	function follow(element, x, y, depth, shown) {
		if (!shown) {
			element.style.opacity = 0;
			return;
		}
		v1.set(x, y, depth).project(camera);
		const half = element.offsetWidth / 2 + 12;
		const width = stage.clientWidth;
		const wall = half + (host ? textEnd : 0) * width;
		const left = MathUtils.clamp(((v1.x + 1) / 2) * width, wall, Math.max(wall, width - half - 18));
		const lowest = host ? host.floor : stage.clientHeight;
		const top = Math.max(Math.min(((1 - v1.y) / 2) * stage.clientHeight, lowest), HEADER + 12 + element.offsetHeight);
		element.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
		element.style.opacity = 1;
	}

	// Calm mode: the camera holds one shot per stop and cuts to the next through black.
	let calm = false;
	let hold = 0;
	let veil = 0;
	let leap = null;
	function holdShot(dt) {
		const gap = ([from, to]) => Math.max(from - smooth, smooth - to, 0);
		let nearest = 0;
		rests.forEach((rest, i) => gap(rest) < gap(rests[nearest]) && (nearest = i));
		if (nearest === hold) veil = Math.max(0, veil - dt / 0.35);
		else if (veil < 1) veil = Math.min(1, veil + dt / 0.18);
		else hold = nearest;
	}

	// How the camera looks at things: how high it rides, where the middle of the picture is on
	// screen, and how much it is with a stop (1) or on its way (0).
	const look = { eye: EYE, x: 0, y: 0.1, here: 0, set: false };
	const pose = new Array(8).fill(0);
	function onTheRoad(t, dt) {
		const next = host ? { eye: host.rest.eye, x: host.rest.x, y: host.rest.y, here: 1 } : { eye: EYE, x: 0, y: 0.1, here: 0 };
		const way = look.set && !calm ? 1 - Math.exp(-dt * 3.4) : 1;
		look.set = true;
		for (const k of ["eye", "x", "y", "here"]) look[k] += (next[k] - look[k]) * way;

		const z = rideAt(t);
		const spot = road(z);
		// It never rides exactly in the middle, so the track always runs into the picture from the side.
		const side = 0.55 * Math.cos(z * 0.05) * (1 - look.here * 0.55);
		const [x, y] = [spot.x + side * Math.cos(spot.turn), FLOOR + RISE + spot.y + look.eye];
		pose[0] = x;
		pose[1] = y;
		pose[2] = z - side * Math.sin(spot.turn);
		pose[3] = road(z - 10).x + side * 0.9;
		pose[4] = y;
		pose[5] = z - 10;
		pose[6] = look.x;
		pose[7] = look.y;
		return pose;
	}

	// A poked service talks right away, and the camera leans in once its stop is on screen.
	let focused = null;
	let reached = false;
	let lean = 0;

	/** Puts a part of the scene in or out. What is out costs nothing at all. */
	const show = (group, on) => {
		if (on === (group.parent !== null)) return;
		if (on) scene.add(group);
		else scene.remove(group);
	};
	const seen = (from, to = from) => camera.position.z > to - 3 && camera.position.z < from + SIGHT;

	const airs = { horizon: new Color(), sky: new Color(), floor: new Color(), key: new Color() };
	const airOf = (stop) => worlds[stop.id] ?? (stop.y || (lift && stop === tower && lift.height > 6) ? HEIGHTS : AIR);

	function tick(now) {
		handle = requestAnimationFrame(tick);
		watchSpeed(lastFrame ? (now - lastFrame) / 1000 : 0.016);
		lastFrame = now;
		// Nobody scrolls and nothing was touched: phones draw every other frame and stay cool.
		const wanted = progress();
		quiet = Math.abs(wanted - smooth) * total > 1.5 || speaker || arrival < 1 || stopOf("redis")?.set.busy ? 0 : quiet + 1;
		if (phone && quiet > 40 && (odd = !odd)) return;
		const real = before ? (now - before) / 1000 : 0.016;
		const dt = Math.min(0.05, real);
		before = now;
		clock += dt;
		const ease = (speed) => 1 - Math.exp(-dt * speed);

		const from = smooth;
		smooth += (wanted - smooth) * ease(phone ? 9 : 7);
		speed += (Math.min(1, (Math.abs(smooth - from) * total) / stage.clientHeight / dt / 1.6) - speed) * ease(6);
		mouse.sx += (mouse.x - mouse.sx) * ease(3);
		mouse.sy += (mouse.y - mouse.sy) * ease(3);
		if (calm) holdShot(dt);
		const t = calm ? MathUtils.clamp(smooth, ...rests[hold]) : smooth;
		host = only ? null : hostOf(t);
		if (lift) {
			lift.height = liftHeight(t);
			platform.position.y = FLOOR + RISE + lift.height;
		}

		// The request. It arrives together with a visitor who comes from another page.
		arrival = calm ? 1 : Math.min(1, arrival + dt / 2.8);
		const arrived = 1 - (1 - arrival) ** 3;
		const depth = MathUtils.lerp(4, ballAt(smooth), arrived) - speed * 0.7;
		const spot = road(depth);
		const { ball, eye } = base;
		Object.assign(ball, { x: spot.x, y: FLOOR + RISE + spot.y, z: depth });
		request.position.set(ball.x, ball.y + 0.3 + Math.abs(Math.sin(clock * 2.4)) * 0.05, depth);
		if (guide) {
			const ahead = road(depth - 0.6).x - ball.x;
			guide.spot.position.set(ball.x + 0.75, ball.y, depth);
			// It runs ahead, and turns around as soon as somebody stops to read.
			const { x, z } = guide.spot.position;
			const facing = quiet > 24 ? Math.atan2(z - camera.position.z, camera.position.x - x) : Math.atan2(0.6, ahead);
			guide.spot.rotation.y += (facing - guide.spot.rotation.y) * ease(5);
			guide.update(clock, speed);
			// Above and behind the companion, so the light is a rim on its back and not a flood in its face.
			lamp.position.set(ball.x + 0.2, FLOOR + 1.6, depth - 1.6);
		} else lamp.position.copy(request.position).setY(ball.y + 0.75);
		lines.uniforms.head.value = -depth;
		lines.uniforms.time.value = clock;
		// A small pulse runs ahead of the request, again and again.
		lines.uniforms.pulse.value = -depth + ((clock * 9) % 60) - 26;
		lamp.intensity = guide ? 13 : 34 + Math.sin(clock * 3) * 5;

		posts.forEach((p, n) => {
			if (Math.abs(p.z - depth) > 24) return;
			const near = Math.max(0, 1 - Math.hypot(p.x - ball.x, p.z - depth) / 5);
			const wish = Math.abs(p.z - depth) > 16 ? 0 : Math.max(near * 1.5, depth < p.z ? 0.3 : 0.08);
			p.lit += (wish - p.lit) * ease(8);
			lamps.setColorAt(n, color.copy(asleep).lerp(hot, Math.min(1, p.lit)));
		});
		if (posts.length) lamps.instanceColor.needsUpdate = true;

		// The stops. Each one wakes up as the request gets close.
		const reach = (0.75 * stage.clientHeight) / total;
		let brightest = null;
		for (const stop of stops) {
			const away = Math.max(stop.from - smooth, smooth - stop.to, 0);
			const weight = Math.max(0, 1 - away / reach);
			stop.weight = weight * weight * (3 - 2 * weight);
			if (away < reach * 3 && stop.waiting.length) stop.waiting.splice(0).forEach((job) => job());
			show(stop.group, seen(stop.z + 5, stop.z - (stop.long ?? 0) - 3) || stop.weight > 0);
			if (!stop.group.parent) continue;
			stop.set.update(dt, ease, clock);
			if (!brightest || stop.weight > brightest.weight) brightest = stop;
		}
		const shine = brightest?.weight ?? 0;
		key.intensity = shine ** 2 * (brightest?.set.power ?? 60);
		if (brightest) {
			const at = brightest.z - (brightest.set.along ?? 0);
			// The companion waits right in front of the toy, so there the light comes from further up.
			const [x, y, z] = guide ? [-1, 9, 3.6] : (brightest.set.lamp ?? [2.5, 6, 6]);
			key.position.set(brightest.x + x, FLOOR + brightest.y + (brightest === tower ? lift.height : 0) + y, at + z);
		}
		if (only && !shine) {
			// Further on, the light walks along with the visitor.
			key.intensity = 44;
			key.position.set(camera.position.x + 1.5, 6.5, camera.position.z - 1.5);
		}
		for (const { group, from, to, update } of parts) {
			show(group, seen(from, to));
			if (group.parent) update(clock, dt);
		}
		// The air changes with the place.
		if (!only) {
			const themed = shine > 0.02 ? airOf(brightest) : depth < lift.to ? HEIGHTS : AIR;
			const fade = ease(2.2);
			scene.fog.color.lerp(airs.horizon.set(themed.horizon), fade);
			sky.material.uniforms.top.value.lerp(airs.sky.set(themed.sky), fade);
			floor.material.color.lerp(airs.floor.set(themed.floor), fade);
			key.color.lerp(airs.key.set(themed.key), fade);
			// The worlds of the projects draw their own lines on the floor.
			ripples.time.value = clock;
			ripples.spot.value.set(ball.x, ball.z);
			ripples.strength.value += ((themed === AIR || themed === HEIGHTS ? 1 : 0) - ripples.strength.value) * ease(3);
		}

		if (!calm && leap) {
			veil = Math.min(1, veil + dt / 0.2);
			if (veil === 1) {
				leap();
				leap = null;
				smooth = progress();
			}
		} else if (!calm) veil = Math.max(0, veil - dt / 0.45);
		renderer.toneMappingExposure = 1 - veil;

		// The camera, which leans in when somebody pokes a service.
		const near = focused !== null && focused.stop === host;
		if (near) reached = true;
		else if (reached) {
			focused?.stop.set.focus(null);
			focused = null;
			reached = false;
		}
		lean += ((near && !calm ? 1 : 0) - lean) * ease(4);
		const shot = shotAt ? shotAt(t) : onTheRoad(t, dt);
		if (arrived < 1) for (let k = 0; k < 8; k++) shot[k] = MathUtils.lerp(DOOR[k], shot[k], arrived);
		const sway = calm ? 0 : 1;
		camera.position.set(shot[0] + mouse.sx * 0.5 * sway, shot[1] - mouse.sy * 0.35 * sway, shot[2] - lean * 1.5);
		v1.set(shot[3], shot[4], shot[5]);
		if (focused && lean > 0.001) v1.lerp(focused.one.body.getWorldPosition(v2).setY(shot[4]), lean * 0.18);
		camera.lookAt(v1);
		trembling = Math.max(0, trembling - dt * 0.7);
		if (!calm) camera.position.y += Math.sin(clock * 70) * trembling;
		const here = shotAt ? 1 : look.here;
		camera.fov = (view.ride + (view.fov - view.ride) * here) * (1 - lean * 0.1) + speed * 5 * sway;
		const [width, height] = [stage.clientWidth, stage.clientHeight];
		camera.setViewOffset(width, height, (-shot[6] * width) / 2, (shot[7] * height) / 2, width, height);
		camera.updateMatrixWorld();
		Object.assign(eye, { x: camera.position.x, y: camera.position.y, z: camera.position.z });
		sky.position.copy(camera.position);
		floor.position.set(camera.position.x, floor.position.y, camera.position.z - 40);

		// Looking for something to click is not cheap, so do it once per frame at most.
		if (moved) {
			canvas.style.cursor = moved.target === canvas && under(moved) ? "pointer" : "";
			moved = null;
		}

		if (speaker) {
			speaker.left -= dt;
			speaker.body.getWorldPosition(v2);
			const inView = v2.z < camera.position.z - 2 && v2.z > camera.position.z - 34;
			follow(bubble, v2.x, v2.y + speaker.height + 0.25, v2.z, speaker.left > 0 && inView);
			if (speaker.left <= 0) speaker = null;
		}
		const tagged = stopOf("redis")?.set.tagged;
		if (tagged) {
			tagged.getWorldPosition(v2);
			follow(tag, v2.x, v2.y, v2.z, stopOf("redis").weight > 0.6);
		} else follow(tag, 0, 0, 0, false);

		paint.work();
		composer.render(dt);
	}

	function play(on) {
		if (on === running) return;
		running = on;
		before = lastFrame = 0;
		if (on) handle = requestAnimationFrame(tick);
		else cancelAnimationFrame(handle);
	}

	applyQuality();
	measure();
	document.fonts?.ready.then(() => gone || measure());
	smooth = progress();
	// Prepare every material now, so nothing stutters halfway along the road.
	// The scene is drawn into the composer's buffer, and shaders for the screen itself would be different ones.
	renderer.setRenderTarget(composer.renderTarget1);
	const compiled = renderer.compileAsync(scene, camera).catch(() => {});
	renderer.setRenderTarget(null);
	await compiled;
	await warmUp();
	if (known === null) tryOut();
	const resize = new ResizeObserver(measure);
	resize.observe(stage);
	resize.observe(root);
	const visible = new IntersectionObserver(([entry]) => play(entry.isIntersecting));
	visible.observe(root);
	addEventListener("pointermove", onMove, { passive: true });
	canvas.addEventListener("click", onClick);
	const lost = () => {
		play(false);
		onLost?.();
	};
	canvas.addEventListener("webglcontextlost", lost);

	return {
		/** Wakes a service, annoys it, and moves the camera closer. */
		poke(id) {
			const found = services.find(({ one }) => one.id === id);
			if (!found) return;
			if (focused) focused.one.mood = 0;
			focused?.stop.set.focus(null);
			focused = found;
			const { one, stop } = found;
			stop.set.focus(one);
			speaker = { body: one.body, height: one.height, left: 4.6 };
			reached = false;
			one.mood = 1.6;
			people.hop(one, 3.6);
		},
		/** Plays something at one of the stops. */
		act(stop, action, detail = {}) {
			stopOf(stop)?.set.act?.(action, detail);
		},
		/** Fades to black, runs `move` (which scrolls somewhere far away) and fades back in. */
		cut(move) {
			leap = move;
		},
		/** Calm: the camera cuts between stops instead of riding. */
		setCalm(value) {
			calm = value;
		},
		/** Redis: shows memory without any animation. */
		load: (snapshot) => stopOf("redis")?.set.load(snapshot),
		/** Redis: plays the result of one command. */
		send: (command, snapshot) => stopOf("redis")?.set.send(command, snapshot),
		/** Redis: the worker's BLPOP timed out. */
		rest: () => stopOf("redis")?.set.rest(),
		destroy() {
			gone = true;
			canvas.removeEventListener("webglcontextlost", lost);
			play(false);
			resize.disconnect();
			visible.disconnect();
			removeEventListener("pointermove", onMove);
			canvas.removeEventListener("click", onClick);
			crew.forEach((group) => scene.add(group));
			disposeTree(scene);
			paint.close();
			environment.dispose();
			bloom.dispose();
			composer.dispose();
			renderer.dispose();
		},
	};
}

/**
 * Asks for a 3D context in every way that can work. Two graphics cards, a busy driver or a
 * graphics process that just restarted can all refuse the first request and accept a later one.
 */
async function createRenderer(canvas) {
	const wishes = [{ powerPreference: "high-performance" }, {}, { powerPreference: "low-power" }, { precision: "mediump", stencil: false }];
	let problem;
	for (const pause of [0, 500, 1500]) {
		if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
		for (const wish of wishes) {
			try {
				return new WebGLRenderer({ canvas, antialias: false, ...wish });
			} catch (error) {
				problem = error;
			}
		}
	}
	throw problem;
}

// Storage can be switched off, and nothing here depends on it.
function recall(name) {
	try {
		return sessionStorage.getItem(name);
	} catch {
		return null;
	}
}
function remember(name, value) {
	try {
		sessionStorage.setItem(name, value);
	} catch {}
}

function disposeTree(tree) {
	tree.traverse((object) => {
		object.geometry?.dispose();
		object.material?.map?.dispose();
		object.material?.dispose();
		if (object.isInstancedMesh) object.dispose();
	});
}
