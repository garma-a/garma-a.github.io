import {
	AdditiveBlending,
	BoxGeometry,
	Color,
	CylinderGeometry,
	DirectionalLight,
	Euler,
	Fog,
	Group,
	HemisphereLight,
	InstancedMesh,
	MathUtils,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	PCFShadowMap,
	PerspectiveCamera,
	PlaneGeometry,
	PointLight,
	Quaternion,
	Raycaster,
	Scene,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	Vector2,
	Vector3,
} from "three";
import * as air from "./air.js";
import { creatures } from "./creatures.js";
import { ASIDE, flightPath, projectFlight, ZONE } from "./flight.js";
import { gate } from "./gates.js";
import { mix, paletteOf } from "./palettes.js";
import { pictures } from "./pictures.js";
import { framing, timeline } from "./ride.js";
import { asphalt, course, HALF, RISE } from "./road.js";
import { createRenderer, createScreen } from "./screen.js";
import { sets, toys } from "./sets/index.js";
import { PACE, trail } from "./trail.js";
import { district } from "./worlds/city/index.js";
import { fetchModels, putAway } from "./worlds/clay.js";
import { lathe, mold, post, roundBox, tidy, workshop } from "./worlds/mold.js";
import { worlds } from "./worlds/index.js";

const FLOOR = -0.6;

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

/** A low lamp next to the road, cast in iron. */
const bollard = mold(() => [
	[lathe([[0.001, 0], [0.1, 0], [0.1, 0.035], [0.07, 0.06], [0.06, 0.1], [0.05, 0.14], [0.046, 0.4], [0.062, 0.42], [0.062, 0.45], [0.05, 0.47], [0.05, 0.49], [0.001, 0.49]], 16), "#ffffff", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	[lathe([[0.001, 0.56], [0.068, 0.56], [0.072, 0.575], [0.05, 0.61], [0.018, 0.63], [0.016, 0.65], [0.001, 0.655]], 16), "#ffffff", [0, 0, 0], [0, 0, 0], 1, 0, "enamel"],
	...[0, 1, 2, 3].map((i) => [post(0.005, 0.005, 0.08, 5), "#dddddd", [Math.cos(i * 1.571 + 0.785) * 0.058, 0.525, Math.sin(i * 1.571 + 0.785) * 0.058], [0, 0, 0], 1, 0, "metal"]),
]);

/**
 * The 3D side of the journey: one request on one road.
 *
 * @param {object} options
 * @param {HTMLElement} options.root The scrolling element. Its `[data-stop]` children are the stops.
 * @param {HTMLElement} options.stage The sticky element that holds the canvas.
 * @param {HTMLCanvasElement} options.canvas
 * @param {HTMLElement} options.bubble Speech bubble that follows whoever talks.
 * @param {HTMLElement} [options.tag] Label that follows the last used Redis key.
 * @param {Record<string, object>} options.content What each stop shows, by stop id.
 * @param {string} [options.only] Builds one project's world instead of the whole journey. Its sections are the `[data-zone]` elements in `root`.
 * @param {(stop: string, name: string, detail?: object) => void} options.onSet Something was clicked at a stop.
 * @param {(text: string) => void} options.onSay Fills the speech bubble.
 * @param {AbortSignal} options.signal Aborted when this scene is left or its context is lost.
 * @param {() => void} options.onTurn The screen was turned, and everything beside the road has to move.
 * @param {() => void} options.onLost The browser took the graphics away. Build a new machine on a new canvas.
 * @param {() => void} options.onSlow Called once when even the lowest quality crawls.
 */
export async function createMachine({ root, stage, canvas, bubble, tag, content, only, onSet, onSay, onSlow, onLost, onTurn, signal }) {
	const phone = stage.clientWidth <= 760;
	// Upright screens, tablets too, have less room next to the road.
	const isUpright = () => stage.clientWidth <= 760 || stage.clientWidth / stage.clientHeight <= 0.95;
	const upright = isUpright();
	// Bumps, shadows and rooms behind windows, for devices that can take it.
	const rich = !phone && (navigator.hardwareConcurrency ?? 8) > 4;
	// People, animals and furniture come in files of their own. They travel while the first piece is built.
	let sculpted = false;
	const models = fetchModels().then(() => (sculpted = true));
	const renderer = await createRenderer(canvas);
	let dispose = () => {
		renderer.dispose();
		if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
	};
	function destroy() {
		canvas.removeEventListener("webglcontextlost", onLost);
		dispose();
	}
	if (signal.aborted) {
		destroy();
		signal.throwIfAborted();
	}
	signal.addEventListener("abort", destroy, { once: true });
	canvas.addEventListener("webglcontextlost", onLost);
	if (renderer.getContext().isContextLost()) onLost();
	// Names are painted into textures, so their font has to be there first.
	await Promise.all([500, 600].map((w) => document.fonts?.load(`${w} 64px "Space Grotesk"`).catch(() => {})));
	signal.throwIfAborted();

	const scene = new Scene();
	const home = paletteOf(only ?? "home");
	scene.fog = new Fog(home.horizon, 12, 48);
	const camera = new PerspectiveCamera(38, 1, 0.1, 90);

	/* ───────── Light and materials ───────── */

	const environment = air.studio(renderer);
	scene.environment = environment.texture;

	const sun = new DirectionalLight("#fff6ec", only ? 1.9 : 2);
	sun.position.set(-5, 9, 6);
	const shade = new HemisphereLight("#ffffff", "#000000", 1.5);
	scene.add(sun, shade);

	const shop = workshop({ renderer, air: scene.fog.color, rich });
	const sky = air.sky(scene.fog.color, home.sky, shop.shared);
	scene.add(sky);

	// The sun walks along with the camera, and only what is close to it throws a shadow.
	if (rich) {
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = PCFShadowMap;
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		sun.shadow.radius = 2.4;
		sun.shadow.normalBias = 0.03;
		sun.shadow.bias = -0.0004;
		sun.shadow.intensity = 0.85;
		Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 46 });
		scene.add(sun.target);
	}

	// Everything solid, clear or shining, in the colours of one place. Two stops with the same palette share it.
	// The clear coat is lovely and expensive, so phones get plain glass.
	const Glass = phone ? MeshStandardMaterial : MeshPhysicalMaterial;
	const outfits = new Map();
	function outfitOf(palette) {
		if (outfits.has(palette)) return outfits.get(palette);
		const { line, second, metal, dark, frame, glass, sky, light } = palette;
		const accent = new Color(line);
		const outfit = {
			palette,
			accent,
			hot: accent.clone().multiplyScalar(1.35),
			second: new Color(second),
			/** The other light of a place, as bright as `hot`. */
			warm: new Color(second).multiplyScalar(1.35),
			asleep: new Color(mix(metal, sky, 0.45)),
			expired: new Color(mix(metal, "#8a8a8a", 0.3)),
			ice: new Color(mix(light, line, 0.12)),
			metal: new MeshStandardMaterial({ color: metal, metalness: 0.72, roughness: 0.36 }),
			darkMetal: new MeshStandardMaterial({ color: dark, metalness: 0.7, roughness: 0.55 }),
			glass: new Glass({
				color: glass,
				roughness: 0.06,
				...(phone ? { metalness: 0.2 } : { clearcoat: 1 }),
				transparent: true,
				opacity: 0.17,
				depthWrite: false,
				envMapIntensity: 1.7,
			}),
			// The frames of the gates are lit from within, so they are never black, not even in the shade.
			frame: new MeshStandardMaterial({ color: frame, metalness: 0.6, roughness: 0.36, emissive: frame, emissiveIntensity: 0.12 }),
		};
		outfit.glow = air.gentle(new MeshBasicMaterial({ color: outfit.hot }));
		outfits.set(palette, outfit);
		return outfit;
	}
	const dimLight = new MeshBasicMaterial({ vertexColors: true, color: "#85858f" });
	const eyeWhite = air.gentle(new MeshBasicMaterial({ color: new Color(1.15, 1.15, 1.2) }));
	const black = new MeshBasicMaterial({ color: "#0b0d14" });
	const cube = roundBox(1, 1, 1, 0.07, 3);
	const roughCube = roundBox(1, 1, 1, 0.07, 1);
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
	const builders = only ? toys : sets;
	const stopOf = (id) => stops.find((stop) => stop.id === id);

	// A project page: one thing to look at next to every section, on the side without the card.
	const sections = only ? [...root.querySelectorAll("[data-zone]")] : [];
	const firstZone = -44;
	const zones = sections.map((element, i) => ({ element, side: element.dataset.zone === "left" ? 1 : -1, z: firstZone - i * ZONE }));
	const worldEnd = firstZone - sections.length * ZONE;

	const bends = [{ z: 60, x: 0 }];
	if (only) bends.push({ z: stops[0].z - 6, x: 0 }, ...zones.map(({ side, z }) => ({ z: z + 2, x: side * 1.1 })), { z: worldEnd - 34, x: 0 });
	stops.forEach(({ x, y, z, long = 0 }, i) => {
		if (only) return;
		// The road runs straight toward every stop. Neighbours in the street are too close together for that.
		const [before, after] = [stops[i - 1], stops[i + 1]].map((other) => other && Math.abs(other.z - z) < 20);
		bends.push({ z: z + (before ? 7 : 15), x, y }, { z: z - long - (after ? 3.4 : 5), x, y });
	});
	const paved = course(bends);
	const start = 36;

	/* Which colours belong to a place. Every stop keeps its own for a while, and between two of them they blend. */
	const plain = ["day", "land", "indoors"];
	const tone = { horizon: new Color(), moon: new Color(), sky: new Color(), floor: new Color(), light: new Color(), line: new Color(), second: new Color(), metal: new Color(), dark: new Color() };
	const airs = { day: 0, land: 0, indoors: 0 };
	const inks = stops.map(({ id }) => Object.fromEntries(Object.keys(tone).map((name) => [name, new Color(paletteOf(id)[name])])));
	/** The colours at `z`. The answer is only valid until the next call. */
	function tones(z) {
		let i = 0;
		while (i < stops.length - 2 && z < stops[i + 1].z) i++;
		const [a, b] = [stops[i], stops[i + 1]];
		const from = a.z - (a.long ?? 0);
		const part = b ? MathUtils.smoothstep((from - z) / (from - b.z), 0.24, 0.62) : 0;
		for (const name in tone) tone[name].copy(inks[i][name]).lerp(inks[b ? i + 1 : i][name], part);
		for (const name of plain) airs[name] = MathUtils.lerp(paletteOf(a.id)[name] ?? 0, paletteOf((b ?? a).id)[name] ?? 0, part);
		return tone;
	}
	const end = only ? worldEnd - 34 : stops.at(-1).z + 1.9;

	const { light: lines, pave } = asphalt(tones, shop.shared);
	add(pave(paved, start, end)).position.y = FLOOR + RISE;

	const { mesh: floor, ripples } = air.floor(home.floor, scene.fog.color, new Color(home.line), shop.shared, { glow: only ? 0.3 : 0.2 });
	floor.position.y = FLOOR - 0.02;
	add(floor);

	// The request: a small sun, so bright that it is almost white, in the colours of wherever it is.
	const request = add(new Mesh(new SphereGeometry(0.13, 24, 16), new MeshBasicMaterial({ color: new Color(3, 3, 3) })));
	const halo = new Sprite(new SpriteMaterial({ map: air.halo(), color: home.line, blending: AdditiveBlending, depthWrite: false, fog: false }));
	halo.scale.setScalar(1.7);
	request.add(halo);
	const lamp = add(new PointLight(home.line, 60, 12, 1.7));

	// A bright light that waits at whichever stop is on screen.
	const key = add(new PointLight(home.light, 0, 28, 1.6));

	/* ───────── What everything is made of ───────── */

	const paint = pictures(renderer, scene.fog.color);
	const { sheet, foil, pixel } = paint;
	let clock = 0;
	const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
	const people = creatures({ cube, flat, eyeWhite, seeded, pointer: mouse });

	let speaker = null;
	/** Lets something in the scene talk. `who` needs a `body` in the scene and a `height`, and may want its words `aside`. */
	function say(text, who, seconds = 3.6) {
		speaker = { ...who, left: seconds };
		onSay(text);
	}
	let trembling = 0;

	const slabs = new Map();
	function slab(w, h, d, radius) {
		const name = [w, h, d].join();
		if (!slabs.has(name)) slabs.set(name, radius < 0.02 ? new BoxGeometry(w, h, d) : roundBox(w, h, d, radius));
		return slabs.get(name);
	}

	const base = {
		phone: upright, rich, cube, roughCube, flat, black, eyeWhite, color, seeded, place, stand, sheet, foil,
		eyeShape: people.eyeShape,
		barShape: people.barShape,
		sign: people.sign,
		hop: people.hop,
		move: (creature, dt, ease) => people.move(creature, dt, ease, clock),
		pointer: mouse,
		/** Where the request is and how fast the visitor scrolls (0 to 1), and where the camera is. */
		ball: { x: 0, y: 0, z: 0, speed: 0 },
		eye: { x: 0, y: 0, z: 0 },
		road: paved,
		shop, dimLight,
		say,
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

	const kits = new Map();
	/** The same tools for everybody, in the colours of one place. */
	function kitOf(id) {
		const palette = paletteOf(id);
		if (!kits.has(palette)) {
			const outfit = outfitOf(palette);
			kits.set(palette, {
				...base,
				...outfit,
				creature: (...details) => people.creature(outfit, ...details),
				/** Clear glass around things that are cast in one piece. */
				pane: (cast, spots) => {
					const mesh = new InstancedMesh(cast.matte, outfit.glass, spots.length);
					spots.forEach((spot, i) => mesh.setMatrixAt(i, matrix.makeTranslation(spot.x, spot.y ?? 0, spot.z ?? 0)));
					mesh.renderOrder = 3;
					return [mesh];
				},
			});
		}
		return kits.get(palette);
	}

	/* ───────── The stops ───────── */

	// Everything in the scene is a piece that covers a part of the road. What the visitor can see is
	// built first, and the rest while they look around. What is out of sight is not in the scene, so
	// it costs nothing.
	const pieces = [];
	const piece = (group, from, to, build) => pieces.push({ group, from, to, build, ready: false, update() {} });

	const nothing = { width: 2.5, height: 2.1, middle: 1.95, eye: 1.8, dock: 3.6, power: 60, lamp: [2.5, 6, 6] };
	for (const stop of stops) {
		const group = new Group();
		group.position.set(stop.x, FLOOR + RISE + stop.y, stop.z);
		stop.group = group;
		stop.framed = { ...nothing, ...builders[stop.id]?.view };
		stop.view = { ...stop.framed };
		stop.set = { targets: [], update() {} };
		stop.calls = [];
		stop.weight = 0;
		stop.waiting = [];
		const lazy = (job) => stop.waiting.push(job);
		const texture = (url, across, ready, rank = () => 0) => paint.load(url, across, ready, () => Math.abs(stop.z - camera.position.z) + rank());
		const own = kitOf(stop.id);
		stop.kit = {
			...own,
			data: content[stop.id],
			pace: PACE,
			lazy,
			/** `rank` puts the pictures of one stop in order. The lowest one loads first. */
			texture,
			near: () => stop.weight > 0.55,
			/** How far in front of the set the camera comes to rest, and where the request waits. */
			away: () => stop.rest?.away ?? 6,
			dock: () => stop.view.dock,
			tell: (name, detail) => onSet(stop.id, name, detail),
			/** A framed picture that only downloads once the visitor gets close. `whole` shows all of it, `light` is for dark ones. */
			picture(parent, url, w, h, x, y, z, { whole = false, light = 0.86 } = {}) {
				const material = new MeshBasicMaterial({ color: own.palette.dark, map: pixel });
				const mesh = new Mesh(flat, material);
				mesh.scale.set(w, h, 1);
				mesh.position.set(x, y, z);
				if (!whole) {
					const back = new Mesh(cube, own.darkMetal);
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
		const build = builders[stop.id];
		if (!build) continue;
		piece(group, stop.z + 5, stop.z - (stop.long ?? 0) - 3, function* () {
			const made = build(stop.kit, group);
			stop.set = made.next ? yield* made : made;
			stop.built = true;
			stop.calls.splice(0).forEach(([name, ...details]) => stop.set[name]?.(...details));
		});
	}
	/** Passes something on to a stop, right away or as soon as it is built. */
	function call(id, name, ...details) {
		const stop = stopOf(id);
		if (!stop) return;
		if (stop.built) stop.set[name]?.(...details);
		else stop.calls.push([name, ...details]);
	}

	/* ───────── Along the road ───────── */

	const part = (from, to, build) => {
		const group = new Group();
		group.position.y = FLOOR;
		piece(group, from, to, () => build(group));
	};
	// The worlds are drawn along a straight line. Here they follow the bends of the road.
	const along = (own) => ({
		...own,
		middle: (z) => paved(z).x,
		road: paved,
		shop: {
			...shop,
			plant(parent, cast, spots, paint) {
				const shift = (spot) => ({ ...spot, x: spot.x + paved(spot.z).x });
				const planted = shop.plant(parent, cast, spots.map(shift), paint);
				return { spots, move: (i, spot) => planted.move(i, shift(spot)), done: planted.done };
			},
		},
	});
	if (only) {
		const world = worlds[only];
		const own = along(kitOf(only));
		const { z } = stops[0];
		// As long as the pavements of the worlds are.
		const stride = PACE * 2;
		part(z + 18, z - 9, (group) => world.scatter(own, group, { from: z - 7 + stride, to: z - 7, clear: 4.6, dense: false }));
		for (let from = z - 7; from > worldEnd - 26; from -= stride) {
			part(from, from - stride, (group) => world.scatter(own, group, { from, to: from - stride, clear: 5.2, dense: !phone }));
		}
		zones.forEach((zone, i) => {
			part(zone.z + 3, zone.z - 3, (group) => {
				group.position.set(zone.side * ASIDE, FLOOR, zone.z);
				group.rotation.y = -zone.side * 0.12;
				return world.heroes[i % world.heroes.length](kitOf(only), group);
			});
		});
	} else {
		stops.forEach((stop, i) => {
			const { id, z, long = 0 } = stop;
			const before = stops[i - 1];
			const own = kitOf(id);
			if (stop.gate) {
				const { at = 7, gap = 1.9, count = 4 } = stop.gate;
				const from = stop.gate.from ?? z + at + (count - 1) * gap;
				part(from + 1, from - count * gap, (group) => gate(own, group, paved, { ...stop.gate, gap, count, from }));
			}
			const world = worlds[id];
			if (world) {
				// One part per step, so only what can be seen is drawn.
				for (let from = z + 12; from > z - long - 12; from -= PACE * 2) {
					const to = Math.max(z - long - 12, from - PACE * 2);
					part(from, to, (group) => world.scatter(along(own), group, { from, to, clear: upright ? 4 : 6.4, dense: false, plain: true }));
				}
			} else {
				const close = before && before.z - z < 20;
				for (let from = z + (close ? 7 : 14); from > z - long - 8; from -= PACE * 2) {
					const to = Math.max(z - long - 8, from - PACE * 2);
					part(from + 1, to, (group) => district(own, group, paved, { id, from, to, clear: !upright && stop.framed.wide?.width > 4 ? 7 : 4.6 }));
				}
			}
		});
	}
	const guide = only ? worlds[only].guide(kitOf(only), scene) : null;
	if (guide) request.visible = false;

	// Low lamps on both sides that light up when the request comes by.
	const posts = [];
	for (let z = 9; z > end + 1; z -= 3.2) {
		if (stops.some((stop) => builders[stop.id] && z < stop.z + 3.4 && z > stop.z - (stop.long ?? 0) - 3.4)) continue;
		const { x, y, turn } = paved(z);
		for (const side of [-1, 1]) {
			const at = z - side * (HALF + 0.42) * Math.sin(turn);
			const { line, second, metal, light } = tones(at);
			posts.push({ x: x + side * (HALF + 0.42) * Math.cos(turn), y, z: at, lit: 0, pole: metal.clone().lerp(light, 0.25), asleep: light.clone().lerp(side < 0 ? line : second, 0.4).multiplyScalar(0.55), hot: (side < 0 ? line : second).clone().lerp(light, 0.35).multiplyScalar(1.7) });
		}
	}
	shop.plant(scene, bollard, posts.map((p) => ({ x: p.x, y: FLOOR + p.y, z: p.z, color: p.pole }))).done();
	const lamps = add(new InstancedMesh(new CylinderGeometry(0.052, 0.052, 0.07, 14, 1, true), new MeshBasicMaterial(), posts.length));
	lamps.frustumCulled = false;
	posts.forEach((p, i) => {
		lamps.setMatrixAt(i, matrix.makeTranslation(p.x, FLOOR + p.y + 0.525, p.z));
		lamps.setColorAt(i, p.asleep);
	});

	/* ───────── The ride ───────── */

	// `fov` is for looking at a stop, `ride` for the way there. The text is always at the bottom, and
	// the scene gets whatever is left above it. The same rule as in journey.css.
	const wide = { tall: false, fov: 38, ride: 47 };
	const tall = { tall: true, fov: 54, ride: 62 };
	const viewNow = () => (isUpright() ? tall : wide);
	let view = wide;

	let total = 1;
	let smooth = 0; // How far down the page the visitor is, from 0 to 1. It follows the scroll softly.
	let rests = [];
	let rideAt = () => 0; // Where the camera is, by scroll.
	let ballAt = () => 0; // Where the request is.
	let shotAt = null; // On project pages the camera has a path of its own.
	const HEADER = 68;
	let textEnd = 0; // How much of the width a card on the left takes.
	let arrival = only ? 0 : 1;

	function measure() {
		const width = stage.clientWidth;
		const height = stage.clientHeight;
		screen.resize(width, height);
		view = viewNow();
		if (!only && view.tall !== upright) return onTurn();
		camera.aspect = width / height;
		const lens = { ...view, aspect: camera.aspect };

		total = Math.max(1, root.offsetHeight - height);
		for (const element of root.querySelectorAll("[data-stop]")) {
			const stop = stopOf(element.dataset.stop);
			const pane = element.querySelector(".pane");
			stop.from = MathUtils.clamp(element.offsetTop / total, 0, 1);
			stop.to = MathUtils.clamp((element.offsetTop + element.offsetHeight - height) / total, 0, 1);
			stop.pages = Number(element.dataset.steps ?? 1);
			const cut = Math.max(0, pane.offsetHeight - height);
			const { offsetTop, offsetLeft, offsetWidth } = pane.firstElementChild;
			const card = MathUtils.clamp(offsetTop - cut - 10, height * 0.32, height * 0.62);
			// Phones on their side are too low for that. There the card stands on the left.
			const beside = !view.tall && height <= 560;
			textEnd = beside ? Math.min(0.62, (offsetLeft + offsetWidth + 16) / width) : 0;
			stop.floor = beside ? height : card;
			stop.free = beside ? { left: textEnd, right: 1, top: HEADER / height, bottom: 0.97 } : { left: 0, right: 1, top: HEADER / height, bottom: card / height };
			Object.assign(stop.view, stop.framed, !view.tall && stop.framed.wide);
			stop.rest = framing(stop.view, stop.free, lens);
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
		for (const { z, from, to, pages, long, rest, view: { dock } } of stops) {
			// Stops with a row of things have a resting place in front of every one of them.
			const halts = long ? pages : 1;
			const room = (to - from) / halts;
			for (let i = 0; i < halts; i++) {
				const at = z - i * PACE;
				const [first, last] = halts > 1 ? [from + room * (i + 0.2), from + room * (i + 0.8)] : [from, Math.max(from + 1e-4, to)];
				const creep = halts > 1 ? 0.3 : 0.7;
				cameraKeys.push([first, at + rest.away + creep], [last, at + rest.away - creep]);
				ballKeys.push([first, at + dock + creep / 2], [last, at + dock - creep / 2]);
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

	/* ───────── Building ───────── */

	const screen = createScreen({ renderer, scene, camera, phone, onSlow });
	let gone = false;

	/** The missing piece that is closest to the visitor, and how far away it is. What lies behind them can wait. */
	function missing() {
		const z = shotAt ? shotAt(smooth)[2] : rideAt(smooth);
		let closest = null;
		let way = Infinity;
		for (const one of pieces) {
			if (one.ready) continue;
			const far = z < one.to ? (one.to - z) * 3 : Math.max(0, z - one.from);
			if (far < way) [closest, way] = [one, far];
		}
		return { closest, way };
	}

	const breath = () => new Promise((resolve) => setTimeout(resolve));
	const quietMoment = () => new Promise((resolve) => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 900 }) : setTimeout(resolve, 60)));

	/** Some pieces are large. They stop now and then, so that the page can breathe. */
	async function finished(made) {
		if (typeof made?.next !== "function") return made;
		let since = performance.now();
		for (;;) {
			const { done, value } = made.next();
			if (done) return value;
			if (performance.now() - since < 6) continue;
			await breath();
			if (gone) return made.return().value;
			since = performance.now();
		}
	}

	/** Builds one piece after the other, up to `reach` away from the visitor. */
	async function construct(reach) {
		for (let next = missing(); !gone && next.way < reach; next = missing()) {
			const { closest, way } = next;
			// Close by, nobody wants to wait. Further away there is no hurry.
			await (way < SIGHT + 10 ? breath() : quietMoment());
			// The first piece needs none of the models, and nobody stares at an empty page because of them.
			if (!sculpted && (only || way > 9)) await Promise.race([models, new Promise((done) => setTimeout(done, reach === SIGHT ? 6000 : 60000))]);
			if (gone) return;
			try {
				closest.update = (await finished(closest.build())) ?? closest.update;
				if (gone) return;
				shop.settle(closest.group);
				await breath();
				await screen.prepare(closest.group);
			} catch (error) {
				console.warn("One piece of the road could not be built.", error);
			}
			closest.ready = true;
		}
	}

	/* ───────── Every frame ───────── */

	const progress = () => MathUtils.clamp(-root.getBoundingClientRect().top / total, 0, 1);

	let running = false;
	let handle = 0;
	let before = 0;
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

	// Calm mode cuts directly to the closest stop.
	let calm = false;
	let veil = 0;
	let leap = null;
	function holdShot() {
		const gap = ([from, to]) => Math.max(from - smooth, smooth - to, 0);
		let nearest = rests[0];
		for (const rest of rests) if (gap(rest) < gap(nearest)) nearest = rest;
		return MathUtils.clamp(smooth, ...nearest);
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
		const spot = paved(z);
		// It never rides exactly in the middle, so the track always runs into the picture from the side.
		const side = 0.55 * Math.cos(z * 0.05) * (1 - look.here * 0.55);
		const [x, y] = [spot.x + side * Math.cos(spot.turn), FLOOR + RISE + spot.y + look.eye];
		pose[0] = x;
		pose[1] = y;
		pose[2] = z - side * Math.sin(spot.turn);
		pose[3] = paved(z - 10).x + side * 0.9;
		pose[4] = y;
		pose[5] = z - 10;
		pose[6] = look.x;
		pose[7] = look.y;
		return pose;
	}

	/** Puts a part of the scene in or out. What is out costs nothing at all. */
	const show = (group, on) => {
		if (on === (group.parent !== null)) return;
		if (on) scene.add(group);
		else scene.remove(group);
	};
	const seen = (from, to = from) => camera.position.z > to - 3 && camera.position.z < from + SIGHT;

	let settled = false;
	let building = true;

	function tick(now) {
		handle = requestAnimationFrame(tick);
		screen.watch(lastFrame ? (now - lastFrame) / 1000 : 0.016, building);
		lastFrame = now;
		// Nobody scrolls and nothing was touched: phones draw every other frame and stay cool.
		const wanted = progress();
		quiet = Math.abs(wanted - smooth) * total > 1.5 || speaker || arrival < 1 || stopOf("redis")?.set.busy ? 0 : quiet + 1;
		if (phone && quiet > 40 && (odd = !odd)) return;
		const real = before ? (now - before) / 1000 : 0.016;
		// Some desktops report the same time for two frames, or even an earlier one. Without a time
		// that moves on, everything that divides by it breaks, and the scene stays black for good.
		const dt = MathUtils.clamp(real, 0.001, 0.05);
		before = now;
		clock += dt;
		shop.tick(clock);
		const ease = (speed) => 1 - Math.exp(-dt * speed);

		if (calm) {
			smooth = wanted;
			speed = 0;
		} else {
			const from = smooth;
			smooth += (wanted - smooth) * ease(phone ? 9 : 7);
			const screensPerSecond = (Math.abs(smooth - from) * total) / (stage.clientHeight * dt);
			speed += (Math.min(1, screensPerSecond / 1.6) - speed) * ease(6);
		}
		mouse.sx += (mouse.x - mouse.sx) * ease(3);
		mouse.sy += (mouse.y - mouse.sy) * ease(3);
		const t = calm ? holdShot() : smooth;
		host = only ? null : hostOf(t);

		// The request. It arrives together with a visitor who comes from another page.
		arrival = calm ? 1 : Math.min(1, arrival + dt / 2.8);
		const arrived = 1 - (1 - arrival) ** 3;
		const depth = MathUtils.lerp(4, ballAt(smooth), arrived) - speed * 0.7;
		const spot = paved(depth);
		const { ball, eye } = base;
		Object.assign(ball, { x: spot.x, y: FLOOR + RISE + spot.y, z: depth, speed });
		request.position.set(ball.x, ball.y + 0.3 + Math.abs(Math.sin(clock * 2.4)) * 0.05, depth);
		if (guide) {
			const ahead = paved(depth - 0.6).x - ball.x;
			guide.spot.position.set(ball.x + 0.75, ball.y, depth);
			// It runs ahead, and turns around as soon as somebody stops to read.
			const { x, z } = guide.spot.position;
			const facing = quiet > 24 ? Math.atan2(z - camera.position.z, camera.position.x - x) : Math.atan2(0.6, ahead);
			guide.spot.rotation.y += (facing - guide.spot.rotation.y) * ease(5);
			guide.update(clock, speed);
			// Above and behind the companion, so the light is a rim on its back and not a flood in its face.
			lamp.position.set(ball.x + 0.2, FLOOR + 1.6, depth - 1.6);
		} else {
			lamp.position.copy(request.position).setY(ball.y + 0.5);
			halo.material.opacity = 0.4 + Math.sin(clock * 3) * 0.05;
		}
		lines.uniforms.head.value = -depth;
		lines.uniforms.time.value = clock;
		// A small pulse runs ahead of the request, again and again.
		lines.uniforms.pulse.value = -depth + ((clock * 9) % 60) - 26;
		lamp.intensity = guide ? 11 : 10 + Math.sin(clock * 3) * 2;

		posts.forEach((p, n) => {
			if (Math.abs(p.z - depth) > 24) return;
			const near = Math.max(0, 1 - Math.hypot(p.x - ball.x, p.z - depth) / 5);
			const wish = Math.abs(p.z - depth) > 16 ? 0 : Math.max(near * 1.5, depth < p.z ? 0.3 : 0.08);
			p.lit += (wish - p.lit) * ease(8);
			lamps.setColorAt(n, color.copy(p.asleep).lerp(p.hot, Math.min(1, p.lit)));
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
			if (stop.group.parent) stop.set.update(dt, ease, clock);
			if (!brightest || stop.weight > brightest.weight) brightest = stop;
		}
		const shine = brightest?.weight ?? 0;
		key.intensity = shine ** 2 * brightest.view.power * 0.72;
		if (brightest) {
			const at = brightest.z - (brightest.set.along ?? 0);
			// The companion waits right in front of the toy, so there the light comes from further up.
			const [x, y, z] = guide ? [-1, 9, 3.6] : brightest.view.lamp;
			key.position.set(brightest.x + x, FLOOR + brightest.y + y, at + z);
		}
		if (only && !shine) {
			// Further on, the light walks along with the visitor.
			key.intensity = 44;
			key.position.set(camera.position.x + 1.5, 6.5, camera.position.z - 1.5);
		}
		for (const { group, from, to, ready, update } of pieces) {
			show(group, ready && seen(from, to));
			if (group.parent) update(clock, dt);
		}
		// The air and the light change with the place.
		const local = tones(depth);
		const fade = settled ? ease(3.2) : 1;
		settled = true;
		scene.fog.color.lerp(local.horizon, fade);
		const far = sky.material.uniforms;
		far.top.value.lerp(local.sky, fade);
		far.moon.value.lerp(local.moon, fade);
		far.land.value += (airs.land - far.land.value) * fade;
		far.day.value += (airs.day - far.day.value) * fade;
		ripples.wild.value += (Math.min(1, airs.land * 1.2) - ripples.wild.value) * fade;
		floor.material.color.lerp(local.floor, fade);
		key.color.lerp(local.light, fade);
		// Hardly tinted: whatever it shines on keeps its own colour.
		lamp.color.lerp(color.copy(local.line).lerp(local.light, 0.6), fade);
		halo.material.color.lerp(local.line, fade);
		ripples.tint.value.lerp(local.line, fade);
		shade.color.lerp(color.copy(local.horizon).lerp(local.light, 0.55), fade);
		shade.groundColor.lerp(local.metal, fade);
		// Between dark machines somebody has to switch on the ceiling lamps.
		shade.intensity += (1.5 + airs.indoors * 1.3 - shade.intensity) * fade;
		if (!only) {
			// The worlds of the projects draw their own lines on the floor.
			const plain = shine < 0.02 || !worlds[brightest.id];
			ripples.time.value = clock;
			ripples.spot.value.set(ball.x, ball.z);
			ripples.strength.value += ((plain ? 1 : 0) - ripples.strength.value) * ease(3);
		}

		if (!calm && leap) {
			veil = Math.min(1, veil + dt / 0.2);
			if (veil === 1) {
				leap();
				leap = null;
				smooth = progress();
			}
		} else if (!calm && (veil < 1 || missing().way > 30)) veil = Math.max(0, veil - dt / 0.45);
		renderer.toneMappingExposure = 1 - veil;

		// The camera.
		const shot = shotAt ? shotAt(t) : onTheRoad(t, dt);
		if (arrived < 1) for (let k = 0; k < 8; k++) shot[k] = MathUtils.lerp(DOOR[k], shot[k], arrived);
		const sway = calm ? 0 : 1;
		camera.position.set(shot[0] + mouse.sx * 0.5 * sway, shot[1] - mouse.sy * 0.35 * sway, shot[2]);
		v1.set(shot[3], shot[4], shot[5]);
		camera.lookAt(v1);
		trembling = Math.max(0, trembling - dt * 0.7);
		if (!calm) camera.position.y += Math.sin(clock * 70) * trembling;
		const here = shotAt ? 1 : look.here;
		camera.fov = (view.ride + (view.fov - view.ride) * here) + speed * 5 * sway;
		const [width, height] = [stage.clientWidth, stage.clientHeight];
		camera.setViewOffset(width, height, (-shot[6] * width) / 2, (shot[7] * height) / 2, width, height);
		camera.updateMatrixWorld();
		Object.assign(eye, { x: camera.position.x, y: camera.position.y, z: camera.position.z });
		sky.position.copy(camera.position);
		if (rich) {
			// In steps as large as one dot of the shadow, or its edges would crawl.
			const dot = 26 / 2048;
			sun.target.position.set(Math.round(camera.position.x / dot) * dot, FLOOR, Math.round((camera.position.z - 10.5) / dot) * dot);
			sun.position.set(-5, 9, 6).multiplyScalar(2.1).add(sun.target.position);
		}
		floor.position.set(camera.position.x, floor.position.y, camera.position.z - 40);

		// Looking for something to click is not cheap, so do it once per frame at most.
		if (moved) {
			canvas.style.cursor = moved.target === canvas && under(moved) ? "pointer" : "";
			moved = null;
		}

		if (speaker) {
			const dark = veil > 0.4;
			if (!dark) speaker.left -= dt;
			speaker.body.getWorldPosition(v2);
			const [x, y, z] = [v2.x + (speaker.aside ?? 0), v2.y + speaker.height + 0.25, v2.z];
			// Nobody hears somebody who is out of the picture.
			v1.set(x, y, z).project(camera);
			const inView = z < camera.position.z - 2 && z > camera.position.z - 34 && Math.abs(v1.x) < 1.2 && Math.abs(v1.y) < 1.5;
			follow(bubble, x, y, z, speaker.left > 0 && inView && !dark);
			if (speaker.left <= 0) speaker = null;
		}
		const tagged = stopOf("redis")?.set.tagged;
		if (!tag) {
			// Only the page of RedisGo has one.
		} else if (tagged) {
			tagged.getWorldPosition(v2);
			follow(tag, v2.x, v2.y, v2.z, stopOf("redis").weight > 0.6);
		} else follow(tag, 0, 0, 0, false);

		paint.work();
		screen.draw(dt);
	}

	function play(on) {
		if (on === running) return;
		running = on;
		before = lastFrame = 0;
		if (on) handle = requestAnimationFrame(tick);
		else cancelAnimationFrame(handle);
	}

	let resize;
	let visible;
	dispose = () => {
		gone = true;
		play(false);
		resize?.disconnect();
		visible?.disconnect();
		removeEventListener("pointermove", onMove);
		canvas.removeEventListener("click", onClick);
		pieces.forEach(({ group }) => scene.add(group));
		disposeTree(scene);
		paint.close();
		shop.dispose();
		environment.dispose();
		screen.dispose();
	};

	measure();
	document.fonts?.ready.then(() => gone || measure());
	smooth = progress();
	await construct(SIGHT);
	signal.throwIfAborted();
	await screen.prepare();
	signal.throwIfAborted();
	screen.tryOut();
	resize = new ResizeObserver(measure);
	resize.observe(stage);
	resize.observe(root);
	visible = new IntersectionObserver(([entry]) => play(entry.isIntersecting));
	visible.observe(root);
	addEventListener("pointermove", onMove, { passive: true });
	canvas.addEventListener("click", onClick);
	quietMoment()
		.then(() => construct(Infinity))
		.then(() => {
			if (gone) return;
			building = false;
			tidy();
			putAway();
			performance.mark?.("The whole road is built");
		});

	return {
		/** Plays something at one of the stops. */
		act: (stop, action, detail = {}) => call(stop, "act", action, detail),
		/** Fades to black, runs `move` (which scrolls somewhere far away) and fades back in. */
		cut(move) {
			leap = move;
		},
		/** Calm: the camera cuts between stops instead of riding. */
		setCalm(value) {
			calm = value;
			if (calm) {
				leap = null;
				veil = 0;
			}
		},
		/** Redis: shows memory without any animation. */
		load: (snapshot) => call("redis", "load", snapshot),
		/** Redis: plays the result of one command. */
		send: (command, snapshot) => call("redis", "send", command, snapshot),
		/** Redis: the worker's BLPOP timed out. */
		rest: () => call("redis", "rest"),
	};
}

function disposeTree(tree) {
	tree.traverse((object) => {
		object.geometry?.dispose();
		// The pages of a book are made of more than one material.
		for (const material of [object.material ?? []].flat()) {
			material.map?.dispose();
			material.dispose();
		}
		if (object.isInstancedMesh) object.dispose();
	});
}
