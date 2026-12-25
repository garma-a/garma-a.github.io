import {
	ACESFilmicToneMapping,
	AdditiveBlending,
	BackSide,
	BoxGeometry,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	Euler,
	DataTexture,
	DirectionalLight,
	DoubleSide,
	ExtrudeGeometry,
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
	Path,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	PointLight,
	Quaternion,
	Raycaster,
	Scene,
	ShaderMaterial,
	Shape,
	ShapeGeometry,
	SphereGeometry,
	SRGBColorSpace,
	Texture,
	TubeGeometry,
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
import { sets as builders } from "./sets/index.js";
import { workshop } from "./worlds/mold.js";
import { worlds } from "./worlds/index.js";

const ACCENT = "#a24bff";
const FLOOR = -0.6;
// The air of the machine. Every project brings its own, close enough to belong together.
const AIR = { horizon: "#25104a", sky: "#0a0518", floor: "#120a22", key: "#e6d8ff" };

// Where things stand along the rail. The camera always travels toward negative z.
const REQUEST_START = 4;
const ROW_GAP = 2.1;
const GROUP_GAP = 3.4;
const ROW_STEP = 1.3;
const WALL_GAP = 16;
const COLS = 7;
const ROWS = 5;
const LAYERS = 5;

// The larger stops. `about` comes right after the gateway, the others follow Redis.
const SET_SPACE = 30;
const PLATFORM = 0.18;
const SIDE_TRACK = 5.6;

// Where the camera waits before it follows a request to a project page.
const DOOR = [0.2, 1.7, 9.5, 0, 1, -8];

// On a project page: how far apart the things next to the cards stand, and how far from the middle.
const ZONE = 14;
const ASIDE = 3.5;

// Nothing further away than this can be seen through the fog.
const SIGHT = 48;

const seeded = (n) => {
	const v = Math.sin(n * 12.9898) * 43758.5453;
	return v - Math.floor(v);
};

/**
 * The 3D side of the journey: one request travelling through the machine.
 *
 * @param {object} options
 * @param {HTMLElement} options.root The scrolling element. Its `[data-stop]` children are the stops.
 * @param {HTMLElement} options.stage The sticky element that holds the canvas.
 * @param {HTMLCanvasElement} options.canvas
 * @param {HTMLElement} options.bubble Speech bubble that follows the poked service.
 * @param {HTMLElement} options.tag Label that follows the last used Redis key.
 * @param {{id: string, skills: {id: string, name: string}[]}[]} options.groups
 * @param {Record<string, object>} options.content What each larger stop shows, by stop id.
 * @param {string} [options.only] Builds one project's world instead of the whole journey. Its sections are the `[data-zone]` elements in `root`.
 * @param {(stop: string, name: string, detail?: object) => void} options.onSet Something was clicked in a larger stop.
 * @param {(text: string) => void} options.onSay Fills the speech bubble.
 * @param {(id: string) => void} options.onPoke Called when a service is clicked in the scene.
 * @param {() => void} options.onLost The browser took the graphics away. Build a new machine on a new canvas.
 * @param {() => void} options.onSlow Called once when even the lowest quality crawls.
 */
export async function createMachine({ root, stage, canvas, bubble, tag, groups, content, only, onPoke, onSet, onSay, onSlow, onLost }) {
	const phone = stage.clientWidth <= 760;
	const renderer = await createRenderer(canvas);
	renderer.toneMapping = ACESFilmicToneMapping;
	// The service names are painted into textures, so their font has to be there first.
	await Promise.all([500, 600].map((w) => document.fonts?.load(`${w} 64px "Space Grotesk"`).catch(() => {})));

	const scene = new Scene();
	const home = only ? worlds[only] : AIR;
	scene.fog = new Fog(home.horizon, 12, 46);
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
	// Pictures start as this one pixel. Then the shader is ready long before the picture is.
	const pixel = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
	pixel.needsUpdate = true;
	const cube = new RoundedBoxGeometry(1, 1, 1, 3, 0.07);
	const roughCube = new RoundedBoxGeometry(1, 1, 1, 1, 0.07);
	const flat = new PlaneGeometry(1, 1);

	const add = (object) => {
		scene.add(object);
		return object;
	};

	const matrix = new Matrix4();
	const noTurn = new Quaternion();
	const v1 = new Vector3();
	const v2 = new Vector3();
	const color = new Color();
	const place = (mesh, i, x, y, z, w, h, d) =>
		mesh.setMatrixAt(i, matrix.compose(v1.set(x, y, z), noTurn, v2.set(w, h, d)));
	const instanced = (geometry, material, count) => {
		const mesh = new InstancedMesh(geometry, material, count);
		mesh.frustumCulled = false;
		return add(mesh);
	};

	/* ───────── The rail ───────── */

	const ids = Object.keys(builders).filter((id) => !only || id === only);
	const stages = ids.map((id, i) => ({ id, side: i % 2 ? -1 : 1, z: only ? -28 : -15 }));
	const [entrance, ...later] = stages;

	const firstRow = only === "redis" ? -14 : entrance.z - 15;
	let z = firstRow;
	const clusters = groups.map((group) => {
		const rows = Math.ceil(group.skills.length / 2);
		const front = z;
		const back = z - (rows - 1) * ROW_GAP;
		z = back - ROW_GAP - GROUP_GAP;
		return { group, front, center: (front + back) / 2 };
	});
	const railEnd = z + GROUP_GAP + ROW_GAP - WALL_GAP;
	const wallZ = railEnd - 1.2;

	// A project page: one thing to look at next to every section, on the side without the card.
	const sections = only ? [...root.querySelectorAll("[data-zone]")] : [];
	const firstZone = (only === "redis" ? wallZ : -28) - 16;
	const zones = sections.map((element, i) => ({ element, side: element.dataset.zone === "left" ? 1 : -1, z: firstZone - i * ZONE }));
	const worldEnd = firstZone - sections.length * ZONE;

	later.forEach((stop, i) => (stop.z = wallZ - 6 - (i + 1) * SET_SPACE));

	// Around every platform the rail takes the outside track.
	const around = ({ side, z }) => [
		new Vector3(0, 0, z + 4.4),
		new Vector3(side * SIDE_TRACK * 0.72, 0, z + 2.9),
		new Vector3(side * SIDE_TRACK, 0, z - 0.4),
		new Vector3(side * SIDE_TRACK * 0.6, 0, z - 4.2),
		new Vector3(0, 0, z - 7.5),
	];
	const bends = [new Vector3(0, 0, 13), new Vector3(0, 0, 5), new Vector3(0, 0, -5), ...(entrance ? around(entrance) : [])];
	clusters.forEach((c, i) => bends.push(new Vector3(i % 2 ? -0.7 : 0.7, 0, c.center)));
	if (!only || only === "redis") bends.push(new Vector3(0, 0, railEnd + 5), new Vector3(0, 0, railEnd), new Vector3(0, 0, wallZ - 8));
	zones.forEach(({ side, z }) => bends.push(new Vector3(side * 1.1, 0, z + 2)));
	if (only) bends.push(new Vector3(0, 0, worldEnd - 14));
	later.forEach((stop, i) => bends.push(...(i < later.length - 1 ? around(stop) : around(stop).slice(0, 1))));
	const rail = new CatmullRomCurve3(bends);
	rail.arcLengthDivisions = 600;
	const samples = rail.getSpacedPoints(1600);
	const railLength = rail.getLength();

	/** Position along the rail (0 to 1) and x offset for a given z. */
	function railAt(depth) {
		let low = 0;
		let high = samples.length - 1;
		while (high - low > 1) {
			const middle = (low + high) >> 1;
			if (samples[middle].z > depth) low = middle;
			else high = middle;
		}
		const a = samples[low];
		const b = samples[high];
		const t = MathUtils.clamp((depth - a.z) / (b.z - a.z), 0, 1);
		return { u: (low + t) / (samples.length - 1), x: MathUtils.lerp(a.x, b.x, t) };
	}

	const bed = add(new Mesh(new TubeGeometry(rail, Math.round(railLength * 1.6), 0.2, 8), darkMetal));
	bed.scale.y = 0.5;
	bed.position.y = -0.2;

	const beam = new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		uniforms: { head: { value: 0 }, pulse: { value: -1 }, length: { value: railLength }, color: { value: accent } },
		vertexShader: `
			varying float along;
			void main() {
				along = uv.x;
				gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
			}`,
		fragmentShader: `
			uniform float head, pulse, length;
			uniform vec3 color;
			varying float along;
			float tail(float tip, float size) {
				float behind = (tip - along) * length;
				return behind < 0.0 ? 0.0 : exp(-behind / size);
			}
			void main() {
				float light = tail(head, 3.2) * 1.7 + tail(pulse, 1.4) * 0.9 + 0.05 * step(along, head);
				gl_FragColor = vec4(color * light * 2.2, light);
			}`,
	});
	add(new Mesh(new TubeGeometry(rail, Math.round(railLength * 2.5), 0.045, 6), beam));

	const floor = add(
		new Mesh(
			new PlaneGeometry(130, 130),
			new MeshStandardMaterial({ color: home.floor, metalness: only && only !== "redis" && only !== "sahsah" ? 0.1 : 0.62, roughness: 0.42 })
		)
	);
	// The floor glows a little in the colour of the air, so it never turns black.
	floor.material.emissive = scene.fog.color;
	floor.material.emissiveIntensity = only ? 0.3 : 0.16;
	// On the main trip the floor is made of small lights. Rings of light run outwards from the request.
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

	const request = add(new Mesh(new SphereGeometry(0.13, 24, 16), glow));
	const lamp = add(new PointLight(ACCENT, 60, 11, 1.7));

	// A bright light that waits at whichever large stop is on screen.
	const key = add(new PointLight(home.key, 0, 28, 1.6));

	/* ───────── Stop: the gateway ───────── */

	const square = (path, r, c) =>
		path
			.moveTo(c - r, -r)
			.lineTo(r - c, -r)
			.quadraticCurveTo(r, -r, r, c - r)
			.lineTo(r, r - c)
			.quadraticCurveTo(r, r, r - c, r)
			.lineTo(c - r, r)
			.quadraticCurveTo(-r, r, -r, r - c)
			.lineTo(-r, c - r)
			.quadraticCurveTo(-r, -r, c - r, -r);
	const frame = (outer, inner, depth, material, at) => {
		const shape = square(new Shape(), outer, 0.3);
		shape.holes.push(square(new Path(), inner, 0.22));
		const geometry = new ExtrudeGeometry(shape, {
			depth,
			bevelSize: 0.03,
			bevelThickness: 0.03,
			bevelSegments: 3,
			curveSegments: 10,
		});
		const mesh = add(new Mesh(geometry, material));
		mesh.position.set(0, 1.15, at);
		return mesh;
	};
	frame(1.75, 1.3, 0.5, metal, 1.4);
	const rings = [
		frame(2.05, 1.4, 0.1, glass, 2.4),
		frame(1.9, 1.3, 0.1, glass, 0.7),
		frame(1.75, 1.2, 0.1, glass, 0.1),
		frame(1.6, 1.1, 0.1, glass, -0.5),
	];

	/* ───────── Stop: the services, asleep until the request passes ───────── */

	const eyeShape = new ShapeGeometry(square(new Shape(), 0.15, 0.13), 6);
	const barShape = new BoxGeometry(0.5, 0.03, 0.06);

	function sign(text, wide) {
		const sheet = document.createElement("canvas");
		sheet.width = 512;
		sheet.height = 112;
		const ink = sheet.getContext("2d");
		ink.textAlign = "center";
		ink.textBaseline = "middle";
		ink.fillStyle = "#f3ecff";
		let size = 84;
		do ink.font = `600 ${(size -= 4)}px "Space Grotesk", system-ui, sans-serif`;
		while (ink.measureText(text).width > 480);
		ink.fillText(text, 256, 60);
		const texture = new CanvasTexture(sheet);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 4;
		const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
		const mesh = new Mesh(flat, material);
		mesh.scale.set(wide, (wide * 112) / 512, 1);
		mesh.renderOrder = 2;
		return mesh;
	}

	function creature(parent, name, x, depth, height, base = 0, step = 0) {
		if (step) {
			const plinth = add(new Mesh(cube, darkMetal));
			plinth.scale.set(1.45, step, 1.45);
			plinth.position.set(x, base + step / 2, depth);
		}
		const body = new Group();
		parent.add(body);
		body.position.set(x, base + step, depth);
		const core = new Mesh(cube, metal);
		core.scale.set(0.95, height * 0.82, 0.95);
		core.position.y = height * 0.44;
		const shell = new Mesh(cube, glass);
		shell.scale.set(1.35, height, 1.35);
		shell.position.y = height / 2;
		const label = sign(name, 1.18);
		label.position.set(0, 0.24, 0.69);
		const bar = new Mesh(barShape, new MeshBasicMaterial({ color: asleep }));
		bar.position.set(0, height * 0.86, 0);
		const eyes = [-1, 1].map((side) => {
			const eye = new Mesh(eyeShape, eyeWhite);
			eye.userData.side = side;
			body.add(eye);
			return eye;
		});
		body.add(core, shell, label, bar);
		return {
			body, shell, bar, eyes, height,
			x, ground: base + step, seed: seeded(depth + x),
			open: 0, duck: 0, mood: 0, fear: 0, joy: 0, up: 0, speed: 0, squash: 0, lit: 0, awake: false,
		};
	}

	const services = clusters.flatMap(({ group, front }) =>
		group.skills.map((skill, i) => {
			const row = Math.floor(i / 2);
			const depth = front - row * ROW_GAP;
			const side = i % 2 ? 1 : -1;
			const height = 1.4 + seeded(depth * 3 + side) * 0.55;
			// Later rows stand on higher steps, like a choir, so every face can be seen.
			const service = creature(scene, skill.name, railAt(depth).x + side * (1.45 + row * 0.35), depth, height, FLOOR, row * ROW_STEP);
			service.id = service.shell.userData.id = skill.id;
			return service;
		})
	);
	const worker = creature(scene, "Worker", -2.3, railEnd + 1.8, 1.3, FLOOR);

	function hop(c, force) {
		if (c.up === 0) c.speed = force;
	}

	// Unnamed blocks behind the services, so the machine feels bigger than the stops.
	const extras = [];
	for (let depth = firstRow + 1; !only && depth > railEnd + 4; depth -= 2) {
		for (const side of [-1, 1]) {
			for (const column of phone ? [0] : [0, 1]) {
				const chance = seeded(depth * 1.7 + side * 5 + column * 11);
				if (chance < 0.18) continue;
				const x = railAt(depth).x + side * (3.5 + column * 1.7);
				extras.push({ x, z: depth, h: 0.5 + chance * (column ? 2.6 : 1.3), lit: 0 });
			}
		}
	}
	// A thinner skyline behind the large stops.
	for (const stop of stages) {
		if (worlds[stop.id]) continue;
		for (let depth = stop.z + 9; depth > stop.z - 18; depth -= phone ? 4.5 : 3) {
			for (const side of [-1, 1]) {
				const chance = seeded(depth * 2.3 + side * 3);
				if (chance < 0.25) continue;
				extras.push({ x: side * (8.6 + chance * 4), z: depth, h: 0.8 + chance * chance * 5.5, lit: 0 });
			}
		}
	}
	const extraCores = instanced(roughCube, metal, extras.length);
	const extraShells = instanced(roughCube, glass, extras.length);
	const extraBars = instanced(barShape, new MeshBasicMaterial(), extras.length);
	extras.forEach((b, i) => {
		place(extraCores, i, b.x, FLOOR + b.h * 0.42, b.z, 0.82, b.h * 0.8, 0.82);
		place(extraShells, i, b.x, FLOOR + b.h / 2, b.z, 1.16, b.h, 1.16);
		place(extraBars, i, b.x, FLOOR + b.h * 0.84, b.z, 1, 1, 1);
	});

	/* ───────── Stop: Redis, a wall of memory cells ───────── */

	const cells = Array.from({ length: COLS * ROWS }, (_, i) => ({
		pos: new Vector3(((i % COLS) - 3) * 1.02, 0.15 + Math.floor(i / COLS) * 0.84, wallZ),
		key: null,
		entry: null,
		kick: 0,
		layers: new Array(LAYERS).fill(0),
	}));
	const hasWall = !only || only === "redis";
	const frames = add(new Group());
	const wall = instanced(cube, glass, cells.length);
	const backs = instanced(roughCube, metal, cells.length);
	const data = instanced(roughCube, new MeshBasicMaterial(), cells.length * LAYERS);
	cells.forEach((c, i) => {
		place(wall, i, c.pos.x, c.pos.y, c.pos.z, 0.94, 0.76, 0.9);
		place(backs, i, c.pos.x, c.pos.y, c.pos.z - 0.56, 0.96, 0.78, 0.2);
	});
	for (const [w, h, x, y] of [
		[7.7, 0.16, 0, -0.38],
		[7.7, 0.16, 0, 4],
		[0.16, 4.5, -3.82, 1.81],
		[0.16, 4.5, 3.82, 1.81],
	]) {
		const beamPart = new Mesh(new RoundedBoxGeometry(w, h, 1.4, 3, 0.05), metal);
		frames.add(beamPart);
		beamPart.position.set(x, y, wallZ - 0.1);
	}

	const door = new Vector3(0, 0.05, railEnd + 1);
	const motes = Array.from({ length: 6 }, () => {
		const mote = add(new Mesh(new SphereGeometry(0.1, 16, 12), glow));
		mote.visible = false;
		return mote;
	});
	const trips = [];
	let memory = [];
	let tagged = null;

	function cellFor(key) {
		const known = cells.find((c) => c.key === key);
		if (known) return known;
		let hash = 7;
		for (const ch of key) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
		for (let i = 0; i < cells.length; i++) {
			const cell = cells[(hash + i) % cells.length];
			if (cell.key === null) {
				cell.key = key;
				return cell;
			}
		}
		return null;
	}

	// Shows the newest memory, except for keys whose request is still on its way.
	function showMemory() {
		for (const cell of cells) {
			if (cell.key === null || trips.some((t) => t.key === cell.key)) continue;
			cell.entry = memory.find((e) => e.key === cell.key) ?? null;
			if (!cell.entry) {
				cell.key = null;
				if (tagged === cell) tagged = null;
			}
		}
	}

	function travel(from, to, key, land) {
		// Every mote is in use: land the oldest trip early instead of dropping this one.
		if (trips.length === motes.length) finish(trips[0]);
		trips.push({ from: from.clone(), to: to.clone(), key, land, t: 0, mote: motes.find((m) => !trips.some((t) => t.mote === m)) });
	}
	function finish(trip) {
		trips.splice(trips.indexOf(trip), 1);
		trip.mote.visible = false;
		trip.land?.();
	}

	/* ───────── The large stops ───────── */

	let speaker = null;
	/** Lets something in the scene talk. `who` needs a `body` in the scene and a `height`. */
	function say(text, who, seconds = 3.6) {
		speaker = { ...who, left: seconds };
		onSay(text);
	}

	let trembling = 0;
	const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
	const turn = new Euler();
	const quarter = new Quaternion();

	function sheet(width, height, draw) {
		const paper = document.createElement("canvas");
		paper.width = width;
		paper.height = height;
		const texture = new CanvasTexture(paper);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 4;
		texture.redraw = (how) => how(paper.getContext("2d"), () => (texture.needsUpdate = true));
		texture.redraw(draw);
		return texture;
	}

	// Work for the graphics card that can wait. Every piece gets a frame of its own, so scrolling never stops for it.
	const chores = [];
	let rested = 0;

	// Pictures wait here until it is their turn. Whatever is closest to the visitor always goes first,
	// so a jump to the end of the page does not have to wait for everything in between.
	const wishes = [];
	let fetching = 0;
	let decoding = Promise.resolve(); // One picture after the other. A phone has more to do than this.
	const urgent = (list) => {
		const ways = list.map((entry) => entry.far());
		return list.splice(ways.indexOf(Math.min(...ways)), 1)[0];
	};

	/**
	 * Decodes a picture off the main thread, `across` pixels wide, and hands over a texture that is
	 * already on the graphics card. Its first line is the top one, so it has to be turned over to be
	 * shown. The option to do that while decoding is one that older browsers ignore without a word.
	 * `far` tells how far away from the visitor the picture hangs.
	 */
	function loadTexture(url, across, ready, far = () => 0) {
		wishes.push({ url, across, ready, far });
		fetchNext();
	}
	async function fetchNext() {
		if (gone || fetching === 3 || !wishes.length) return;
		fetching++;
		const { url, across, ready, far } = urgent(wishes);
		const file = await fetch(url, { priority: "low" }).then((answer) => (answer.ok ? answer.blob() : null)).catch(() => null);
		fetching--;
		fetchNext();
		decoding = decoding.then(async () => {
			if (gone || !file) return; // The frame stays dark. The page text has the same information.
			let image;
			try {
				image = await createImageBitmap(file, { resizeWidth: Math.max(256, Math.round(across)), resizeQuality: "medium", premultiplyAlpha: "none" });
			} catch {
				image = new Image();
				image.src = url;
				try {
					await image.decode();
				} catch {
					return;
				}
			}
			if (gone) return;
			const texture = new Texture(image);
			texture.flipY = false;
			texture.colorSpace = SRGBColorSpace;
			texture.anisotropy = 4;
			texture.needsUpdate = true;
			const run = () => {
				renderer.initTexture(texture);
				ready(texture);
			};
			chores.push({ far, run });
		});
	}

	/** Holographic paper: the picture, with a rainbow that moves when the card tilts. Without a `map` it waits for one from `loadTexture`. */
	const foil = (map, shine = 1) =>
		new ShaderMaterial({
			uniforms: { map: { value: map ?? pixel }, turned: { value: map ? 0 : 1 }, tilt: { value: 0 }, light: { value: 0.9 }, shine: { value: shine }, night: { value: scene.fog.color } },
			vertexShader: `
				varying vec2 spot;
				varying float away;
				void main() {
					spot = uv;
					vec4 place = modelViewMatrix * vec4(position, 1.0);
					away = -place.z;
					gl_Position = projectionMatrix * place;
				}`,
			fragmentShader: `
				uniform sampler2D map;
				uniform float turned, tilt, light, shine;
				uniform vec3 night;
				varying vec2 spot;
				varying float away;
				void main() {
					vec3 paper = texture2D(map, vec2(spot.x, mix(spot.y, 1.0 - spot.y, turned))).rgb;
					float along = spot.x * 0.9 + spot.y * 0.55 + tilt * 1.6;
					vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (along * 1.5 + vec3(0.0, 0.33, 0.67)));
					float sheen = pow(0.5 + 0.5 * sin(along * 7.0), 6.0);
					float glint = pow(max(0.0, 1.0 - abs(fract(along * 0.42) - 0.5) * 9.0), 2.0);
					vec3 foil = (rainbow * (0.03 + sheen * 0.11) + glint * 0.14) * shine;
					vec3 lit = min((paper * 0.86 + foil) * light, vec3(0.98));
					gl_FragColor = vec4(mix(lit, night, smoothstep(12.0, 46.0, away)), 1.0);
				}`,
		});

	const slabs = new Map();
	function slab(w, h, d, radius) {
		const name = [w, h, d].join();
		if (!slabs.has(name)) slabs.set(name, radius < 0.02 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, radius));
		return slabs.get(name);
	}

	const base = {
		phone, cube, flat, metal, darkMetal, glass, glow, black, eyeWhite, eyeShape,
		hot, accent, asleep, ice, color, seeded, place, sign, sheet, foil, hop,
		pointer: mouse,
		shop, dimLight,
		/** Clear glass around things that are cast in one piece. */
		pane: (cast, spots) => {
			const mesh = new InstancedMesh(cast.matte, glass, spots.length);
			spots.forEach((spot, i) => mesh.setMatrixAt(i, matrix.makeTranslation(spot.x, spot.y ?? 0, spot.z ?? 0)));
			mesh.renderOrder = 3;
			return [mesh];
		},
		creature,
		move: moveCreature,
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
			mesh.setMatrixAt(i, matrix.compose(v1.set(x, y, z), quarter.setFromEuler(turn.set(rx, ry, 0)), v2.set(w, h, 1)));
		},
	};

	for (const stop of stages) {
		const group = add(new Group());
		group.position.set(0, FLOOR + PLATFORM, stop.z);
		const deck = new Mesh(new RoundedBoxGeometry(8.2, PLATFORM + 0.06, 5.6, 3, 0.08), darkMetal);
		deck.position.y = -PLATFORM / 2;
		group.add(deck);
		stop.group = group;
		stop.weight = 0;
		stop.waiting = [];
		const lazy = (job) => stop.waiting.push(job);
		const texture = (url, across, ready, rank = () => 0) => loadTexture(url, across, ready, () => Math.abs(stop.z - camera.position.z) + rank());
		stop.kit = {
			...base,
			data: content[stop.id],
			lazy,
			/** `rank` puts the pictures of one stop in order. The lowest one loads first. */
			texture,
			near: () => stop.weight > 0.55,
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
		stop.set = builders[stop.id](stop.kit, group);
	}

	/* ───────── The worlds of the projects ───────── */

	// Parts of the scene far away from the visitor leave the scene, so nobody has to count them.
	const parts = [];
	const part = (from, to, build) => {
		const group = add(new Group());
		group.position.y = FLOOR;
		const entry = { group, from, to, update: build(group) };
		parts.push(entry);
		return entry;
	};
	const worldKit = { ...base, data: null };
	if (only) {
		const world = worlds[only];
		const start = only === "redis" ? wallZ : stages[0].z;
		part(start + 14, start - 9, (group) => world.scatter(worldKit, group, { from: start + 11, to: start - 7, clear: 6.6, dense: false }));
		const stride = ZONE * 2;
		for (let from = start - 7; from > worldEnd - 26; from -= stride) {
			part(from, from - stride, (group) => world.scatter(worldKit, group, { from, to: from - stride, clear: 5.2, dense: !phone }));
		}
		zones.forEach((zone, i) => {
			part(zone.z + 3, zone.z - 3, (group) => {
				group.position.set(zone.side * ASIDE, FLOOR, zone.z);
				group.rotation.y = -zone.side * 0.12;
				return world.heroes[i % world.heroes.length](worldKit, group);
			});
		});
	} else {
		const spread = { redis: wallZ, ...Object.fromEntries(stages.map((stop) => [stop.id, stop.z])) };
		Object.entries(worlds).forEach(([id, world]) => {
			const at = spread[id];
			part(at + 8, at - 15, (group) => world.scatter(worldKit, group, { from: at + 7, to: at - 14, clear: id === "redis" ? 6.4 : 7.2, dense: false }));
			const side = -(stages.find((stop) => stop.id === id)?.side ?? 0);
			if (!side) return;
			// Something large to pass on the way out.
			part(at - 6, at - 12, (group) => {
				group.position.set(side * 5, FLOOR, at - 9.5);
				return world.heroes[id === "pupzy" ? 1 : 0](worldKit, group);
			});
		});
	}
	const guide = only ? worlds[only].guide(worldKit, scene) : null;
	if (guide) request.material = black;
	if (guide) request.scale.setScalar(0.001);

	/* ───────── The road between the large stops ───────── */

	// Low lamps along the rail that light up when the request comes by.
	const posts = [];
	for (let at = 0; at < samples.length; at += Math.max(1, Math.round((2.6 / railLength) * samples.length))) {
		const { x, z: depth } = samples[at];
		if (depth > 2 || (depth < firstRow + 3 && depth > wallZ - 3)) continue;
		for (const side of [-1, 1]) {
			const spotX = x + side * 1.1;
			if (Math.abs(spotX) < 4.4 && stages.some((stop) => Math.abs(stop.z - depth) < 3.2)) continue;
			posts.push({ x: spotX, z: depth, lit: 0 });
		}
	}
	const poles = instanced(new BoxGeometry(1, 1, 1), darkMetal, posts.length);
	const lamps = instanced(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), posts.length);
	posts.forEach((p, i) => {
		place(poles, i, p.x, FLOOR + 0.2, p.z, 0.05, 0.4, 0.05);
		place(lamps, i, p.x, FLOOR + 0.42, p.z, 0.09, 0.05, 0.09);
	});

	// Road signs with bad advice. They stand up when the request leaves a stop and bow before the next one.
	const roadSigns = (only ? [] : stages).flatMap((stop, i) => {
		const lines = content.signs[stop.id === "about" ? "about" : stages[i - 1]?.id === "about" ? "redis" : stages[i - 1]?.id];
		if (!lines) return [];
		// The first sign stands behind the badge, every other one in front of its stop.
		const first = i === 0;
		const next = first ? null : stop;
		const past = first ? stop : i > 1 ? stages[i - 1] : null;
		const texture = sheet(768, 288, (pen, done) => {
			pen.fillStyle = "#160c2b";
			pen.fillRect(0, 0, 768, 288);
			pen.strokeStyle = ACCENT;
			pen.lineWidth = 10;
			pen.beginPath();
			pen.roundRect(16, 16, 736, 256, 26);
			pen.stroke();
			pen.textAlign = "center";
			lines.forEach((line, n) => {
				let size = n ? 60 : 76;
				do pen.font = `${n ? 500 : 600} ${(size -= 2)}px "Space Grotesk", system-ui, sans-serif`;
				while (pen.measureText(line).width > 650);
				pen.fillStyle = n ? "#c3b3df" : "#f6f0ff";
				pen.fillText(line, 384, n ? 216 : 130);
			});
			done();
		});
		const board = new Group();
		const depth = first ? stop.z - 8.4 : stop.z + SET_SPACE - 15.5;
		const side = first ? -1 : -stages[i - 1].side || -1;
		board.position.set(side * (phone ? 1 : first ? 2.4 : 2.9), FLOOR, i === 1 ? wallZ - 15.5 : depth);
		board.rotation.order = "YXZ";
		board.rotation.y = -side * 0.22;
		board.scale.setScalar(phone ? 0.86 : 1.35);
		const face = new Mesh(new PlaneGeometry(3.2, 1.2), new MeshBasicMaterial({ map: texture }));
		// Phones see less of the roadside, so there the signs hang higher and closer to the rail.
		const up = phone ? 3.3 : 2.05;
		face.position.set(0, up, 0.07);
		board.add(face);
		base.box(board, metal, 3.34, 1.34, 0.1, 0, up, 0);
		for (const x of [-1.1, 1.1]) base.box(board, darkMetal, 0.09, up - 0.55, 0.09, x, (up - 0.55) / 2, -0.02);
		add(board);
		return [{ board, next, past }];
	});

	/* ───────── Camera ───────── */

	// Each shot is [camera x, y, z, look at x, y, z]. The text sits on the left on wide
	// screens and at the bottom on phones, so the shots leave that side empty.
	const wide = {
		fov: 38,
		start: [8.5, 4.6, 13.5, -3.1, 0.6, -1],
		approach: [0.3, 1.5, 6.4, 0, 0.95, -4],
		inside: [0, 1.4, -1.4, 0.2, 0.7, -10],
		cluster: (x, c) => [x + 0.5, 4, c + 10.6, x - 2.7, 0.85, c],
		redis: [-2.8, 3.3, wallZ + 13.6, -3.2, 1.75, wallZ],
		close: (x, y, c) => [x + 0.3, y + 1.3, c + 6.4, x - 2.1, y + 0.1, c],
		leave: (side, z) => [side * 7, 3.1, z + 5, side * 4.4, 0.5, z - 6],
		follow: (side, z, ahead) => [side * 4.4, 3.5, z - 6 * ahead, side, 0.9, z - 19 * ahead],
	};
	const tall = {
		fov: 54,
		start: [4.7, 4.4, 11.4, -0.3, -2.4, 0],
		approach: [0.3, 1.6, 6.2, 0, 0.3, -4],
		inside: [0, 1.4, -1.4, 0.2, 0.3, -10],
		cluster: (x, c) => [x + 0.2, 4.4, c + 11.4, x, -2.1, c],
		redis: [0, 3.6, wallZ + 18, 0, -3.1, wallZ],
		// Before the card is there.
		wholeCluster: (x, c) => [x + 0.2, 3.7, c + 10.8, x, 0.2, c],
		wholeRedis: [0, 3.4, wallZ + 15.5, 0, 0.8, wallZ],
		close: (x, y, c) => [x + 0.2, y + 1.3, c + 5, x, y - 1.3, c],
		leave: (side, z) => [side * 6.8, 4.4, z + 5, side * 3.2, 0.2, z - 5],
		follow: (side, z, ahead) => [side * 3.4, 4.6, z - 5 * ahead, side * 0.2, 0.7, z - 16 * ahead],
	};

	// The same rule as in journey.css.
	const viewNow = () => (stage.clientWidth <= 760 || stage.clientWidth / stage.clientHeight <= 0.95 ? tall : wide);

	let shots = [];
	let depths = [];
	let rests = [];
	let total = 1;

	const HEADER = 68;
	const CARD = 492; // The width of a card, as in journey.css.
	let textEnd = 0;
	let arrival = only ? 0 : 1;

	/** The shot that fits a large stop into the part of the screen without text. */
	function framed(stop, view, free) {
		const height = stage.clientHeight;
		const { width: w, height: h, middle: y, lift = 0.17 } = stop.set;
		const half = Math.tan(MathUtils.degToRad(view.fov / 2));
		const rise = Math.asin(Math.min(0.8, lift));
		let look;
		let eye;
		if (view === wide) {
			const d = Math.max(w / ((1 - textEnd) * 0.83 * half * camera.aspect), h / (0.78 * half), 9) + 1.4;
			look = [-textEnd * d * half * camera.aspect, y + 0.03 * d * half, 0];
			eye = [0.05 * d, look[1] + d * Math.sin(rise), d * Math.cos(rise)];
		} else {
			const across = w / (0.95 * half * camera.aspect);
			const d = Math.max(across, Math.min(across * 1.25, h / (((free - HEADER) / height) * 0.94 * half)), 9) + 1.2;
			eye = [0.05 * d, y + d * Math.sin(rise), d * Math.cos(rise)];
			// Tilt down until the scene sits in the middle of the free part.
			const up = 1 - (free + HEADER) / height;
			look = [0, eye[1] - eye[2] * Math.tan(Math.atan2(eye[1] - y, eye[2]) + Math.atan(up * half)), 0];
		}
		const floorY = FLOOR + PLATFORM;
		return [eye[0], eye[1] + floorY, eye[2] + stop.z, look[0], look[1] + floorY, stop.z];
	}

	/* A project page: the request brings the visitor to the project's toy, and then through its world,
	   with something new to look at next to every card. */
	function measureOnly(view, { from, to, free }) {
		const stop = stages[0];
		const [z, y] = stop ? [stop.z, stop.set.middle + FLOOR + PLATFORM] : [wallZ, 1.8];
		const start = stop ? framed(stop, view, free) : view.redis;
		shots = [[from, start, true], [MathUtils.lerp(from, to, 0.5), start, true]];
		depths = stop ? [[from, z + 4.2], [to, z + 2.6]] : [[from, railEnd], [to, railEnd]];
		rests = [[from, to]];
		if (stop) Object.assign(stop, { from, rest: from, to, floor: view === tall ? free : stage.clientHeight });

		const height = stage.clientHeight;
		const top = root.getBoundingClientRect().top;
		const half = Math.tan(MathUtils.degToRad(view.fov / 2));
		const boxes = zones.map(({ element }) => element.getBoundingClientRect());
		const at = (pixels) => MathUtils.clamp((pixels - top) / total, 0, 1);
		zones.forEach((zone, i) => {
			const x = zone.side * ASIDE;
			const box = boxes[i];
			const above = i ? boxes[i - 1].bottom : box.top - height * 0.5;
			if (view === wide) {
				const free = Math.max(0, 1 - box.width / stage.clientWidth);
				const d = 9.8;
				// The thing stands in the middle of whatever the card leaves free.
				const shift = zone.element.dataset.zone === "wide" ? 0 : (1 - free * 0.9) * d * half * camera.aspect;
				const look = x - zone.side * Math.min(ASIDE + 1.6, shift);
				const pose = (near, sway) => [look + zone.side * sway, 2.5, zone.z + near, look, 1.35, zone.z];
				const first = at(box.top - height * 0.42);
				const last = Math.max(first + 0.0004, at(box.bottom - height * 0.7));
				shots.push([first, pose(d + 0.6, 0.6)], [last, pose(d - 1, -0.5)]);
				depths.push([first, zone.z + 4], [last, zone.z + 1.5]);
				rests.push([first, last]);
			} else {
				const d = Math.max(7.6, 1.75 / (half * camera.aspect));
				const middle = at((above + box.top) / 2 - height * 0.52);
				const last = Math.max(middle + 0.0004, at(box.bottom - height * 0.9));
				shots.push(
					[middle, [x * 0.55, 2.7, zone.z + d, x, 1.5, zone.z], true],
					[last, [x * 0.1, 3, zone.z + d - 2.6, x * 0.35, 1, zone.z - 3]]
				);
				depths.push([middle, zone.z + 2.6], [last, zone.z + 0.5]);
				rests.push([middle, last]);
			}
		});
		if (zones.length) {
			// Around the toy, never through it.
			const away = shots.find(([t]) => t > to)?.[0] ?? 1;
			const side = stop?.side ?? 1;
			shots.push([MathUtils.lerp(to, away, 0.45), stop ? [side * 6.6, 3.4, z - 0.5, side * 2.2, 0.8, z - 13] : [0.4, 6.4, wallZ + 3.5, 0, 1.2, wallZ - 13]]);
			depths.push([MathUtils.lerp(to, away, 0.45), z - 6]);
		}
		shots.push([1.0001, [0, 3.4, worldEnd + 5, 0, 1.6, worldEnd - 10]]);
		depths.push([1.0001, worldEnd]);
		for (const list of [shots, depths, rests]) list.sort((a, b) => a[0] - b[0]);
		// Short sections can end up on the same spot of the page. The road needs them one after the other.
		for (const list of [shots, depths]) list.forEach((entry, i) => i && (entry[0] = Math.max(entry[0], list[i - 1][0] + 1e-5)));
	}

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
		const view = viewNow();
		camera.aspect = width / height;
		camera.fov = view.fov;
		camera.updateProjectionMatrix();

		total = Math.max(1, root.offsetHeight - height);
		const at = {};
		for (const stop of root.querySelectorAll("[data-stop]")) {
			const from = MathUtils.clamp(stop.offsetTop / total, 0, 1);
			const to = MathUtils.clamp((stop.offsetTop + stop.offsetHeight - height) / total, 0, 1);
			// On phones the words sit at the bottom, and the scene gets whatever is left above them.
			const pane = stop.querySelector(".pane");
			const free = MathUtils.clamp(pane.firstElementChild.offsetTop - 14, height * 0.32, height * 0.6);
			// Before that, there is a stretch where the scene has the screen for itself.
			const alone = view === tall ? parseFloat(getComputedStyle(stop).marginTop) || 0 : 0;
			const early = Math.max(0, from - (alone * 0.94) / total);
			at[stop.dataset.stop] = { from, to, early, middle: (from + to) / 2, free, whole: Math.min(free + alone, height * 0.8) };
		}

		// Text covers the left side of wide screens. Everything has to fit in what is left.
		textEnd = view === wide ? Math.min(0.62, (Math.max(20, width * 0.06) + CARD + 26) / width) : 0;
		if (only) return measureOnly(view, at[only]);

		const alone = (id) => at[id].early < at[id].from;
		clusters.forEach((c) => (c.at = at[c.group.id].middle));
		const wallAt = at.redis.middle;
		const door = at.about.early;

		shots = [
			[0, view.start, true],
			[door * 0.52, view.approach],
			[door * 0.76, view.inside],
			...clusters.map((c) => [c.at, view.cluster(railAt(c.center).x, c.center)]),
			[wallAt, view.redis],
		];
		depths = [[0, REQUEST_START], ...clusters.map((c) => [c.at, c.center]), [wallAt, railEnd]];
		for (const c of clusters) {
			const { early } = at[c.group.id];
			if (!alone(c.group.id)) continue;
			shots.push([early, view.wholeCluster(railAt(c.center).x, c.center)]);
			depths.push([early, c.center + 1.4]);
		}
		if (alone("redis")) {
			shots.push([at.redis.early, view.wholeRedis]);
			depths.push([at.redis.early, railEnd + 1.5]);
		}
		rests = [[0, 0], ...clusters.map((c) => [c.at, c.at]), [wallAt, wallAt]];

		stages.forEach((stop, i) => {
			const { from, to, early, free, whole } = at[stop.id];
			const shot = framed(stop, view, free);
			if (alone(stop.id)) shots.push([early, framed(stop, view, whole), true]);
			shots.push([from, shot, true], [to, shot, true]);
			depths.push([early, stop.z + 4.2], [to, stop.z + 4.2]);
			rests.push([from, to]);
			stop.from = early;
			stop.rest = from;
			stop.to = to;
			stop.floor = view === tall ? free : height;
			// On the way out the camera leaves with the request, on the outside of the platform.
			const next = i === 0 ? at[clusters[0].group.id][view === tall ? "early" : "middle"] : i < stages.length - 1 ? at[stages[i + 1].id].early : null;
			if (next !== null) {
				const side = stop.side;
				const ahead = i === 0 ? 0.62 : 1;
				shots.push(
					[MathUtils.lerp(to, next, 0.34), view.leave(side, stop.z)],
					[MathUtils.lerp(to, next, 0.66), view.follow(side, stop.z, ahead)]
				);
			}
		});
		const beyond = at[later[0].id].early;
		shots.push([MathUtils.lerp(wallAt, beyond, 0.45), [0.4, 6.6, wallZ + 4.5, 0, 1.4, wallZ - 13]]);
		for (const list of [shots, depths, rests]) list.sort((a, b) => a[0] - b[0]);
	}

	const segment = (list, t) => {
		let i = 0;
		while (i < list.length - 2 && t > list[i + 1][0]) i++;
		return i;
	};

	// Cubic curve through the shots, so the camera never stops dead at one of them.
	const shot = new Array(6);
	function frameShot(t) {
		const i = segment(shots, t);
		const [t0, p0] = shots[i];
		const [t1, p1] = shots[i + 1];
		const before = shots[Math.max(0, i - 1)];
		const after = shots[Math.min(shots.length - 1, i + 2)];
		const span = t1 - t0;
		const s = MathUtils.clamp((t - t0) / span, 0, 1);
		const s2 = s * s;
		const s3 = s2 * s;
		for (let k = 0; k < 6; k++) {
			const m0 = shots[i][2] ? 0 : ((p1[k] - before[1][k]) / (t1 - before[0])) * span;
			const m1 = shots[i + 1][2] ? 0 : ((after[1][k] - p0[k]) / (after[0] - t0)) * span;
			shot[k] =
				(2 * s3 - 3 * s2 + 1) * p0[k] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * p1[k] + (s3 - s2) * m1;
		}
	}

	/* ───────── Pointer ───────── */

	const ray = new Raycaster();
	const pointer = new Vector2();
	const shells = services.map((c) => c.shell);
	function under(event) {
		const box = canvas.getBoundingClientRect();
		pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
		ray.setFromCamera(pointer, camera);
		const stop = stages.find((s) => s.weight > 0.55);
		const hit = ray.intersectObjects(stop ? stop.set.targets : shells.filter((s) => s.parent.parent), false)[0];
		return hit && { hit, stop };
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
		if (!found) return;
		if (found.stop) found.stop.set.click(found.hit);
		else onPoke(found.hit.object.userData.id);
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
	function applyQuality() {
		const { bloom: blooming, samples = phone ? 2 : 4, plain } = levels[quality];
		extraShells.visible = !plain;
		bloom.enabled = blooming;
		for (const buffer of [composer.renderTarget1, composer.renderTarget2]) {
			if (buffer.samples === samples) continue;
			buffer.samples = samples;
			buffer.dispose();
		}
	}

	/** Everything that enters and leaves the scene during the flight. */
	const crew = [...services, worker].map((c) => c.body).concat(stages.map((s) => s.group), roadSigns.map((s) => s.board), parts.map((p) => p.group));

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
		for (let i = 0; i < crew.length; i += 6) {
			const some = crew.slice(i, i + 6);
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

	const progress = () => MathUtils.clamp(-root.getBoundingClientRect().top / total, 0, 1);

	function follow(element, x, y, depth, shown) {
		if (!shown) {
			element.style.opacity = 0;
			return;
		}
		v1.set(x, y, depth).project(camera);
		const half = element.offsetWidth / 2 + 12;
		const width = stage.clientWidth;
		// Never over the text, which covers the left side of wide screens.
		const wall = half + textEnd * width;
		const left = MathUtils.clamp(((v1.x + 1) / 2) * width, wall, Math.max(wall, width - half - 18));
		// The card of a phone moves up from below, and the words stay above it.
		const here = stages.find((s) => s.weight > 0.5);
		const lowest = here ? here.floor + Math.max(0, here.rest - smooth) * total : stage.clientHeight;
		const top = Math.max(Math.min(((1 - v1.y) / 2) * stage.clientHeight, lowest), HEADER + 12 + element.offsetHeight);
		element.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
		element.style.opacity = 1;
	}

	// A poked service talks right away; the camera leans in once its stop is on screen.
	let focused = null;
	let reached = false;
	let focusWeight = 0;
	const focusShot = new Array(6).fill(0);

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

	let running = false;
	let handle = 0;
	let before = 0;
	let gone = false;
	let clock = 0;
	let smooth = 0;

	const stopOf = (service) => clusters.find((c) => c.group.skills.some((s) => s.id === service.id));
	const isNear = (cluster) => Math.abs(smooth - cluster.at) < (0.62 * stage.clientHeight) / total;

	function moveCreature(c, dt, ease) {
		if (c.speed || c.up) {
			c.speed -= 15 * dt;
			c.up += c.speed * dt;
			if (c.up <= 0) {
				c.squash = Math.min(0.3, -c.speed * 0.06);
				c.up = c.speed = 0;
			}
		}
		c.squash *= Math.exp(-dt * 9);
		c.mood = Math.max(0, c.mood - dt / 3.5);
		c.fear = Math.max(0, c.fear - dt);
		c.joy = Math.max(0, c.joy - dt);
		c.body.position.x = c.x + (c.fear > 0 ? Math.sin(clock * 55) * Math.min(0.06, c.fear * 0.05) : 0);
		c.open += ((c.awake ? 1 : 0) - c.open) * ease(c.awake ? 12 : 3);
		c.body.position.y = c.ground + c.up;
		c.duck += ((c.hiding ? 0.88 : 0) - c.duck) * ease(8);
		c.body.scale.set(1 + c.squash * 0.5, (1 - c.squash) * (1 - c.duck), 1 + c.squash * 0.5);

		const blinking = (clock + c.seed * 9) % (3.5 + c.seed * 2) < 0.12;
		const cross = c.mood > 0 ? 1 : 0;
		const wide = c.fear > 0 ? 1.45 : 1;
		const breath = c.open < 0.1 ? Math.sin(clock * 1.6 + c.seed * 6) * 0.012 : 0;
		for (const eye of c.eyes) {
			const side = eye.userData.side;
			eye.scale.set(0.62 * wide, blinking ? 0.1 : Math.max(0.1, c.open * (cross ? 0.55 : c.joy > 0 ? 0.4 : 1.05) * wide), 1);
			eye.rotation.z = cross * side * 0.32;
			eye.position.set(
				side * 0.2 + mouse.sx * 0.16 * c.open,
				c.height - 0.46 - mouse.sy * 0.12 * c.open + breath,
				0.69
			);
		}
	}

	/** Puts a part of the scene in or out. What is out costs nothing at all. */
	const show = (group, on) => {
		if (on === (group.parent !== null)) return;
		if (on) scene.add(group);
		else scene.remove(group);
	};

	let lastFrame = 0;
	let quiet = 0;
	let odd = false;
	let speed = 0;
	const airs = { horizon: new Color(), sky: new Color(), floor: new Color(), key: new Color() };
	const airOf = (stop) => worlds[stop.id] ?? AIR;
	function tick(now) {
		handle = requestAnimationFrame(tick);
		watchSpeed(lastFrame ? (now - lastFrame) / 1000 : 0.016);
		lastFrame = now;
		// Nobody scrolls and nothing was touched: phones draw every other frame and stay cool.
		quiet = Math.abs(progress() - smooth) * total > 1.5 || speaker || arrival < 1 || trips.length ? 0 : quiet + 1;
		if (phone && quiet > 40 && (odd = !odd)) return;
		const real = before ? (now - before) / 1000 : 0.016;
		const dt = Math.min(0.05, real);
		before = now;
		clock += dt;
		const ease = (speed) => 1 - Math.exp(-dt * speed);

		const from = smooth;
		smooth += (progress() - smooth) * ease(phone ? 9 : 7);
		speed += (Math.min(1, (Math.abs(smooth - from) * total) / stage.clientHeight / dt) - speed) * ease(6);
		mouse.sx += (mouse.x - mouse.sx) * ease(3);
		mouse.sy += (mouse.y - mouse.sy) * ease(3);

		// The request.
		const i = segment(depths, smooth);
		arrival = calm ? 1 : Math.min(1, arrival + dt / 2.8);
		const arrived = 1 - (1 - arrival) ** 3;
		const goal = MathUtils.mapLinear(smooth, depths[i][0], depths[i + 1][0], depths[i][1], depths[i + 1][1]);
		const depth = MathUtils.lerp(REQUEST_START, goal, arrived);
		const spot = railAt(depth);
		request.position.set(spot.x, 0, depth);
		if (guide) {
			const ahead = railAt(depth - 0.6);
			guide.spot.position.set(spot.x + 0.75, FLOOR + 0.02, depth);
			// It runs ahead, and turns around as soon as somebody stops to read.
			const { x, z } = guide.spot.position;
			const wanted = quiet > 24 ? Math.atan2(z - camera.position.z, camera.position.x - x) : Math.atan2(0.6, ahead.x - spot.x);
			guide.spot.rotation.y += (wanted - guide.spot.rotation.y) * ease(5);
			guide.update(clock, speed);
			request.position.set(spot.x + 0.75, 0.5, depth);
			// Above and behind the companion, so the light is a rim on its back and not a flood in its face.
			lamp.position.set(spot.x + 0.2, FLOOR + 1.6, depth - 1.6);
		} else lamp.position.copy(request.position);
		beam.uniforms.head.value = spot.u;
		// A small pulse runs ahead of the request, again and again.
		beam.uniforms.pulse.value = spot.u + (((clock * 9) % 60) - 26) / railLength;
		lamp.intensity = guide ? 13 : 58 + Math.sin(clock * 3) * 8;
		rings.forEach((ring, n) => (ring.position.y = 1.15 + Math.sin(clock * 0.7 + n * 0.9) * 0.05));

		// Everything it wakes up.
		const near = focused !== null && isNear(stopOf(focused));
		const warmth = (x, at) => Math.max(0, 1 - Math.hypot(x - spot.x, at - depth) / 4.5);
		const seen = (at) => at < camera.position.z + 2 && at > camera.position.z - SIGHT;
		for (const c of services) {
			show(c.body, seen(c.body.position.z));
			if (!c.body.parent) continue;
			const awake = c.body.position.z > depth - 1.6 || c.mood > 0;
			if (awake && !c.awake) hop(c, 2.4 + c.seed);
			c.awake = awake;
			// Whoever stands between the camera and the poked service ducks out of the way.
			const ahead = camera.position.z - c.body.position.z;
			c.hiding =
				(ahead > -1 && ahead < (phone ? 8 : 6.8)) ||
				(focused && near && c !== focused && c.body.position.z > focused.body.position.z && Math.abs(c.body.position.x - focused.body.position.x) < 1.2);
			const warm = warmth(c.body.position.x, c.body.position.z);
			c.lit += ((awake ? Math.max(warm, 0.16) : warm) - c.lit) * ease(7);
			c.bar.material.color.copy(asleep).lerp(hot, Math.min(1, c.lit * 1.4));
			moveCreature(c, dt, ease);
		}
		extras.forEach((b, n) => {
			b.lit += (Math.max(warmth(b.x, b.z), depth < b.z ? 0.12 : 0) - b.lit) * ease(7);
			extraBars.setColorAt(n, color.copy(asleep).lerp(hot, Math.min(1, b.lit * 1.4)));
		});
		if (extras.length) extraBars.instanceColor.needsUpdate = true;
		posts.forEach((p, n) => {
			const wanted = Math.abs(p.z - depth) > 14 ? 0 : Math.max(warmth(p.x, p.z) * 1.5, depth < p.z ? 0.3 : 0.05);
			p.lit += (wanted - p.lit) * ease(8);
			lamps.setColorAt(n, color.copy(asleep).lerp(hot, Math.min(1, p.lit)));
		});
		lamps.instanceColor.needsUpdate = true;
		for (const { board, next, past } of roadSigns) {
			const early = past !== null && smooth < past.to;
			const bow = early ? 1 : MathUtils.clamp(Math.max((next?.weight ?? 0) * 2 - 0.9, (past?.weight ?? 0) * 2 - 0.8), 0, 1);
			// Close to the camera a sign would only be in the way.
			const near = camera.position.z - board.position.z;
			show(board, seen(board.position.z) && near > 5.5 && (!past || board.rotation.x > -1.5));
			board.rotation.x += (-1.52 * bow * bow - board.rotation.x) * ease(9);
		}

		// Redis.
		for (const trip of [...trips]) {
			trip.t = Math.min(1, trip.t + dt / 0.75);
			const t = trip.t * trip.t * (3 - 2 * trip.t);
			trip.mote.visible = true;
			trip.mote.position.lerpVectors(trip.from, trip.to, t);
			trip.mote.position.z += Math.sin(t * Math.PI) * 1.5;
			trip.mote.position.y += Math.sin(t * Math.PI) * 0.5;
			if (trip.t === 1) finish(trip);
		}
		if (worker.waiting && worker.up === 0 && (clock + 1) % 1.6 < dt) hop(worker, 1.5);
		worker.cheer = Math.max(0, (worker.cheer ?? 0) - dt);
		worker.awake = worker.waiting || worker.cheer > 0;
		if (worker.cheer > 0) hop(worker, 3.4);
		worker.bar.material.color.copy(asleep).lerp(hot, worker.cheer > 0 ? 1 : worker.waiting ? 0.3 : 0);
		const wallSeen = hasWall && seen(wallZ);
		show(worker.body, wallSeen);
		data.visible = wall.visible = backs.visible = frames.visible = wallSeen;
		if (wallSeen) {
			moveCreature(worker, dt, ease);
			drawMemory(dt, ease);
		}

		// The large stops. Each one wakes up as the request gets close.
		const reach = (0.75 * stage.clientHeight) / total;
		let brightest = null;
		for (const stop of stages) {
			const away = Math.max(stop.from - smooth, smooth - stop.to, 0);
			const weight = Math.max(0, 1 - away / reach);
			stop.weight = weight * weight * (3 - 2 * weight);
			if (away < reach * 3 && stop.waiting.length) stop.waiting.splice(0).forEach((job) => job());
			show(stop.group, seen(stop.z - 3) || stop.weight > 0);
			if (!stop.group.parent) continue;
			stop.set.update(dt, ease, clock);
			if (!brightest || stop.weight > brightest.weight) brightest = stop;
		}
		key.intensity = (brightest?.weight ?? 0) ** 2 * (brightest?.set.power ?? 60);
		// The companion waits right in front of the toy, so there the light comes from further up.
		if (brightest) key.position.set(guide ? -1 : 2.5, (guide ? 8.5 : 5.5) + (brightest.set.rise ?? 0), brightest.z + (guide ? 3.6 : 6));
		if (only && !brightest?.weight) {
			// Further on, the light walks along with the visitor.
			key.intensity = 44;
			key.position.set(camera.position.x + 1.5, 6.5, camera.position.z - 1.5);
		}
		for (const { group, from, to, update } of parts) {
			show(group, camera.position.z > to - 1 && camera.position.z < from + SIGHT);
			if (group.parent) update(clock, dt);
		}
		// The air changes with the place.
		if (!only) {
			const themed = brightest && brightest.weight > 0.02 ? airOf(brightest) : Math.abs(depth - railEnd) < 9 ? worlds.redis : AIR;
			const fade = ease(2.2);
			scene.fog.color.lerp(airs.horizon.set(themed.horizon), fade);
			sky.material.uniforms.top.value.lerp(airs.sky.set(themed.sky), fade);
			floor.material.color.lerp(airs.floor.set(themed.floor), fade);
			key.color.lerp(airs.key.set(themed.key), fade);
			// The worlds of the projects draw their own lines on the floor.
			ripples.time.value = clock;
			ripples.spot.value.set(request.position.x, request.position.z);
			ripples.strength.value += ((themed === AIR ? 1 : 0) - ripples.strength.value) * ease(3);
		}
		sky.position.copy(camera.position);

		// The camera, which leans in when somebody pokes a service.
		if (calm) holdShot(dt);
		else if (leap) {
			veil = Math.min(1, veil + dt / 0.2);
			if (veil === 1) {
				leap();
				leap = null;
				smooth = progress();
			}
		} else veil = Math.max(0, veil - dt / 0.45);
		renderer.toneMappingExposure = 1 - veil;
		frameShot(calm ? MathUtils.clamp(smooth, ...rests[hold]) : smooth);
		for (const stop of stages) {
			if (!stop.set.rise || !stop.weight) continue;
			shot[1] += stop.set.rise * stop.weight;
			shot[4] += stop.set.rise * stop.weight;
		}
		if (near) reached = true;
		else if (reached) focused = null;
		if (focused) {
			const view = viewNow();
			const { x, z: at } = focused.body.position;
			view.close(x, focused.ground + focused.height * 0.6, at).forEach((value, k) => (focusShot[k] = value));
		}
		focusWeight += ((focused && near && !calm ? 1 : 0) - focusWeight) * ease(4);
		for (let k = 0; k < 6; k++) {
			shot[k] = MathUtils.lerp(shot[k], focusShot[k], focusWeight);
			if (arrived < 1) shot[k] = MathUtils.lerp(DOOR[k], shot[k], arrived);
		}
		const sway = calm ? 0 : 1;
		camera.position.set(shot[0] + mouse.sx * 1.2 * sway, shot[1] - mouse.sy * 0.7 * sway, shot[2]);
		camera.lookAt(shot[3], shot[4], shot[5]);
		trembling = Math.max(0, trembling - dt * 0.7);
		if (!calm) camera.position.y += Math.sin(clock * 70) * trembling;
		camera.updateMatrixWorld();
		floor.position.z = camera.position.z - 40;

		// Looking for something to click is not cheap, so do it once per frame at most.
		if (moved) {
			canvas.style.cursor = moved.target === canvas && under(moved) ? "pointer" : "";
			moved = null;
		}

		if (speaker) {
			speaker.left -= dt;
			speaker.body.getWorldPosition(v2);
			const inView = v2.z < camera.position.z - 2 && v2.z > camera.position.z - 30;
			follow(bubble, v2.x, v2.y + speaker.height + 0.25, v2.z, speaker.left > 0 && inView);
			if (speaker.left <= 0) speaker = null;
		}
		if (tagged) follow(tag, tagged.pos.x, tagged.pos.y + 0.42, wallZ + 0.5, Math.abs(depth - railEnd) < 1.5);
		else follow(tag, 0, 0, 0, false);

		if (chores.length && ++rested > 3) {
			rested = 0;
			urgent(chores).run();
		}
		composer.render(dt);
	}

	function drawMemory(dt, ease) {
		const time = Date.now();
		cells.forEach((cell, n) => {
			cell.kick *= Math.exp(-dt * 2.2);
			const { entry } = cell;
			const left = entry?.expiresAt ? MathUtils.clamp((entry.expiresAt - time) / entry.ttl, 0, 1) : 1;
			color.copy(left > 0 ? accent : expired).multiplyScalar(0.5 + cell.kick * 2.6);
			for (let layer = 0; layer < LAYERS; layer++) {
				const wanted = entry && layer < Math.min(LAYERS, entry.count) ? 1 : 0;
				cell.layers[layer] += (wanted - cell.layers[layer]) * ease(9);
				const size = Math.max(0.001, cell.layers[layer]);
				if (entry) cell.type = entry.type;
				let [dx, dy, w, h] = [0, 0, 0.56, 0.4];
				if (cell.type === "list") [dx, w] = [(layer - 2) * 0.15, 0.1];
				if (cell.type === "stream") [dy, w, h] = [(layer - 2) * 0.11, 0.62, 0.06];
				if (cell.type === "string" && left < 1) {
					h = 0.05 + 0.35 * left;
					dy = (h - 0.4) / 2;
				}
				const id = n * LAYERS + layer;
				place(data, id, cell.pos.x + dx, cell.pos.y + dy, cell.pos.z, w * size, h * size, 0.42 * size);
				data.setColorAt(id, color);
			}
		});
		data.instanceMatrix.needsUpdate = true;
		data.instanceColor.needsUpdate = true;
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
	// Prepare every material now, so nothing stutters halfway through the flight.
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
			const service = services.find((c) => c.id === id);
			if (!service) return;
			if (focused) focused.mood = 0;
			focused = service;
			speaker = { body: service.body, height: service.height, left: 4.6 };
			reached = false;
			service.mood = 1.6;
			hop(service, 3.6);
		},
		/** Plays something in one of the large stops. */
		act(stop, action, detail = {}) {
			stages.find((s) => s.id === stop)?.set.act(action, detail);
		},
		/** Fades to black, runs `move` (which scrolls somewhere far away) and fades back in. */
		cut(move) {
			leap = move;
		},
		/** Calm: the camera cuts between stops instead of flying. */
		setCalm(value) {
			calm = value;
		},
		/** Shows memory without any animation. */
		load(snapshot) {
			memory = snapshot;
			snapshot.forEach((e) => cellFor(e.key));
			showMemory();
		},
		/** Plays the result of one Redis command. */
		send({ key, action, handoff }, snapshot) {
			memory = snapshot;
			if (action === "wait") worker.waiting = true;
			if (action === "handoff") {
				const hands = worker.body.position.clone().setY(FLOOR + 0.9);
				travel(door, hands, null, () => {
					worker.waiting = false;
					worker.cheer = 1.8;
				});
			}
			const cell = key && ["write", "read", "purge"].includes(action) ? cellFor(key) : null;
			if (cell) {
				const arrive = () => {
					cell.kick = 1;
					tagged = cell;
					showMemory();
				};
				if (action === "write") travel(door, cell.pos, key, arrive);
				else {
					arrive();
					if (action === "read") travel(cell.pos, door, null);
				}
			}
			showMemory();
		},
		/** The worker's BLPOP timed out. */
		rest() {
			worker.waiting = false;
		},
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
			pixel.dispose();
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
