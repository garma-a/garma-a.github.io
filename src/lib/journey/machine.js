import {
	ACESFilmicToneMapping,
	AdditiveBlending,
	BoxGeometry,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	DirectionalLight,
	DoubleSide,
	ExtrudeGeometry,
	Fog,
	Group,
	HalfFloatType,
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

const ACCENT = "#ff5a1f";
const NIGHT = "#07080a";
const FLOOR = -0.6;

// Where things stand along the rail. The camera always travels toward negative z.
const REQUEST_START = 4;
const FIRST_ROW = -9;
const ROW_GAP = 2.1;
const GROUP_GAP = 3.4;
const ROW_STEP = 1.3;
const WALL_GAP = 16;
const COLS = 7;
const ROWS = 5;
const LAYERS = 5;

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
 * @param {(id: string) => void} options.onPoke Called when a service is clicked in the scene.
 * @param {() => void} options.onSlow Called once when even the lowest quality crawls.
 */
export async function createMachine({ root, stage, canvas, bubble, tag, groups, onPoke, onSlow }) {
	const phone = stage.clientWidth <= 760;
	const renderer = createRenderer(canvas);
	renderer.toneMapping = ACESFilmicToneMapping;
	// The service names are painted into textures, so their font has to be there first.
	await document.fonts?.load('600 64px "Space Grotesk"').catch(() => {});

	const scene = new Scene();
	scene.background = new Color(NIGHT);
	scene.fog = new Fog(NIGHT, 16, 46);
	const camera = new PerspectiveCamera(38, 1, 0.1, 90);

	/* ───────── Light and materials ───────── */

	const environment = (() => {
		const studio = new Scene();
		studio.background = new Color(0.012, 0.014, 0.018);
		const strip = (w, h, x, y, z, power) => {
			const material = new MeshBasicMaterial({
				color: new Color(0.82, 0.92, 1).multiplyScalar(power),
				side: DoubleSide,
			});
			const mesh = new Mesh(new PlaneGeometry(w, h), material);
			mesh.position.set(x, y, z);
			mesh.lookAt(0, 0, 0);
			studio.add(mesh);
		};
		strip(9, 1.2, 0, 7, -5, 9);
		strip(1, 9, -8, 2, 1, 6);
		strip(0.6, 8, 8, 3, -3, 8);
		strip(6, 0.5, 3, 4, 8, 5);
		const generator = new PMREMGenerator(renderer);
		const target = generator.fromScene(studio, 0.02);
		generator.dispose();
		disposeTree(studio);
		return target;
	})();
	scene.environment = environment.texture;

	const sun = new DirectionalLight("#cfe2f5", 1.1);
	sun.position.set(-5, 9, 4);
	scene.add(sun);

	const accent = new Color(ACCENT);
	const hot = accent.clone().multiplyScalar(3.2);
	const asleep = new Color("#2b3138");
	const expired = new Color("#4a525c");

	const metal = new MeshStandardMaterial({ color: "#23272d", metalness: 0.92, roughness: 0.34 });
	const darkMetal = new MeshStandardMaterial({ color: "#101216", metalness: 0.85, roughness: 0.62 });
	const glass = new MeshPhysicalMaterial({
		color: "#b9cbdc",
		roughness: 0.06,
		clearcoat: 1,
		transparent: true,
		opacity: 0.15,
		depthWrite: false,
		envMapIntensity: 1.7,
	});
	const glow = new MeshBasicMaterial({ color: hot });
	const eyeWhite = new MeshBasicMaterial({ color: new Color(0.95, 1, 1.04) });
	const cube = new RoundedBoxGeometry(1, 1, 1, 3, 0.07);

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

	let z = FIRST_ROW;
	const clusters = groups.map((group) => {
		const rows = Math.ceil(group.skills.length / 2);
		const front = z;
		const back = z - (rows - 1) * ROW_GAP;
		z = back - ROW_GAP - GROUP_GAP;
		return { group, front, center: (front + back) / 2 };
	});
	const railEnd = z + GROUP_GAP + ROW_GAP - WALL_GAP;
	const wallZ = railEnd - 1.2;

	const bends = [new Vector3(0, 0, 13), new Vector3(0, 0, 5), new Vector3(0, 0, -5)];
	clusters.forEach((c, i) => bends.push(new Vector3(i % 2 ? -0.7 : 0.7, 0, c.center)));
	bends.push(new Vector3(0, 0, railEnd + 5), new Vector3(0, 0, railEnd));
	const rail = new CatmullRomCurve3(bends);
	const samples = rail.getSpacedPoints(400);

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

	const bed = add(new Mesh(new TubeGeometry(rail, 260, 0.2, 10), darkMetal));
	bed.scale.y = 0.5;
	bed.position.y = -0.2;

	const beam = new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		uniforms: { head: { value: 0 }, pulse: { value: -1 }, color: { value: accent } },
		vertexShader: `
			varying float along;
			void main() {
				along = uv.x;
				gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
			}`,
		fragmentShader: `
			uniform float head, pulse;
			uniform vec3 color;
			varying float along;
			float tail(float tip, float size) {
				float behind = tip - along;
				return behind < 0.0 ? 0.0 : exp(-behind / size);
			}
			void main() {
				float light = tail(head, 0.035) * 1.7 + tail(pulse, 0.015) * 0.9 + 0.05 * step(along, head);
				gl_FragColor = vec4(color * light * 2.2, light);
			}`,
	});
	add(new Mesh(new TubeGeometry(rail, 520, 0.045, 8), beam));

	const floor = add(
		new Mesh(
			new PlaneGeometry(120, 160),
			new MeshStandardMaterial({ color: "#0b0d10", metalness: 0.7, roughness: 0.38 })
		)
	);
	floor.rotation.x = -Math.PI / 2;
	floor.position.set(0, FLOOR - 0.02, -30);

	const request = add(new Mesh(new SphereGeometry(0.13, 24, 16), glow));
	const lamp = new PointLight(ACCENT, 30, 9, 1.8);
	request.add(lamp);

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

	function nameplate(text) {
		const sheet = document.createElement("canvas");
		sheet.width = 512;
		sheet.height = 112;
		const ink = sheet.getContext("2d");
		ink.textAlign = "center";
		ink.textBaseline = "middle";
		ink.fillStyle = "#e8eef4";
		let size = 84;
		do ink.font = `600 ${(size -= 4)}px "Space Grotesk", system-ui, sans-serif`;
		while (ink.measureText(text).width > 480);
		ink.fillText(text, 256, 60);
		const texture = new CanvasTexture(sheet);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 4;
		const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
		const mesh = new Mesh(new PlaneGeometry(1.18, 0.258), material);
		mesh.renderOrder = 2;
		return mesh;
	}

	function creature(id, name, x, depth, height, step = 0) {
		if (step) {
			const plinth = add(new Mesh(cube, darkMetal));
			plinth.scale.set(1.45, step, 1.45);
			plinth.position.set(x, FLOOR + step / 2, depth);
		}
		const body = add(new Group());
		body.position.set(x, FLOOR + step, depth);
		const core = new Mesh(cube, metal);
		core.scale.set(0.95, height * 0.82, 0.95);
		core.position.y = height * 0.44;
		const shell = new Mesh(cube, glass);
		shell.scale.set(1.35, height, 1.35);
		shell.position.y = height / 2;
		shell.userData.id = id;
		const label = nameplate(name);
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
			id, body, shell, bar, eyes, height,
			ground: FLOOR + step, seed: seeded(depth + x),
			open: 0, duck: 0, mood: 0, up: 0, speed: 0, squash: 0, lit: 0, awake: false,
		};
	}

	const services = clusters.flatMap(({ group, front }) =>
		group.skills.map((skill, i) => {
			const row = Math.floor(i / 2);
			const depth = front - row * ROW_GAP;
			const side = i % 2 ? 1 : -1;
			const height = 1.4 + seeded(depth * 3 + side) * 0.55;
			// Later rows stand on higher steps, like a choir, so every face can be seen.
			return creature(skill.id, skill.name, railAt(depth).x + side * (1.45 + row * 0.35), depth, height, row * ROW_STEP);
		})
	);
	const worker = creature("worker", "Worker", -2.3, railEnd + 1.8, 1.3);

	function hop(c, force) {
		if (c.up === 0) c.speed = force;
	}

	// Unnamed blocks behind the services, so the machine feels bigger than the stops.
	const extras = [];
	for (let depth = FIRST_ROW + 1; depth > railEnd + 4; depth -= 2) {
		for (const side of [-1, 1]) {
			for (const column of phone ? [0] : [0, 1]) {
				const chance = seeded(depth * 1.7 + side * 5 + column * 11);
				if (chance < 0.18) continue;
				const x = railAt(depth).x + side * (3.5 + column * 1.7);
				extras.push({ x, z: depth, h: 0.5 + chance * (column ? 2.6 : 1.3), lit: 0 });
			}
		}
	}
	const extraCores = instanced(cube, metal, extras.length);
	const extraShells = instanced(cube, glass, extras.length);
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
	const wall = instanced(cube, glass, cells.length);
	const backs = instanced(cube, metal, cells.length);
	const data = instanced(cube, new MeshBasicMaterial(), cells.length * LAYERS);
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
		const beamPart = add(new Mesh(new RoundedBoxGeometry(w, h, 1.4, 3, 0.05), metal));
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
	};
	const tall = {
		fov: 54,
		start: [4.7, 4.4, 11.4, -0.3, -2.4, 0],
		approach: [0.3, 1.6, 6.2, 0, 0.3, -4],
		inside: [0, 1.4, -1.4, 0.2, 0.3, -10],
		cluster: (x, c) => [x + 0.2, 4.4, c + 11.4, x, -2.1, c],
		redis: [0, 3.6, wallZ + 18, 0, -3.1, wallZ],
		close: (x, y, c) => [x + 0.2, y + 1.3, c + 5, x, y - 1.3, c],
	};

	let shots = [];
	let depths = [];
	let total = 1;

	function measure() {
		const width = stage.clientWidth;
		const height = stage.clientHeight;
		const ratio = Math.min(devicePixelRatio, quality > 0 ? 1 : width > 760 ? 1.75 : 1.5);
		renderer.setPixelRatio(ratio);
		renderer.setSize(width, height, false);
		composer.setPixelRatio(ratio);
		composer.setSize(width, height);
		const view = width > 760 ? wide : tall;
		camera.aspect = width / height;
		camera.fov = view.fov;
		camera.updateProjectionMatrix();

		total = Math.max(1, root.offsetHeight - height);
		const at = {};
		for (const stop of root.querySelectorAll("[data-stop]")) {
			at[stop.dataset.stop] = MathUtils.clamp((stop.offsetTop + (stop.offsetHeight - height) / 2) / total, 0, 1);
		}
		const first = at[clusters[0].group.id];
		shots = [
			[0, view.start],
			[first * 0.52, view.approach],
			[first * 0.76, view.inside],
			...clusters.map((c) => [at[c.group.id], view.cluster(railAt(c.center).x, c.center)]),
			[1, view.redis],
		];
		depths = [[0, REQUEST_START], ...clusters.map((c) => [at[c.group.id], c.center]), [1, railEnd]];
		clusters.forEach((c) => (c.at = at[c.group.id]));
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
			const m0 = i === 0 ? 0 : ((p1[k] - before[1][k]) / (t1 - before[0])) * span;
			const m1 = i === shots.length - 2 ? 0 : ((after[1][k] - p0[k]) / (after[0] - t0)) * span;
			shot[k] =
				(2 * s3 - 3 * s2 + 1) * p0[k] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * p1[k] + (s3 - s2) * m1;
		}
	}

	/* ───────── Pointer ───────── */

	const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
	const ray = new Raycaster();
	const pointer = new Vector2();
	const shells = services.map((c) => c.shell);
	function serviceUnder(event) {
		const box = canvas.getBoundingClientRect();
		pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
		ray.setFromCamera(pointer, camera);
		return ray.intersectObjects(shells, false)[0]?.object.userData.id;
	}
	function onMove(event) {
		if (event.pointerType !== "mouse") return;
		mouse.x = event.clientX / innerWidth - 0.5;
		mouse.y = event.clientY / innerHeight - 0.5;
		canvas.style.cursor = event.target === canvas && serviceUnder(event) ? "pointer" : "";
	}
	function onClick(event) {
		const id = serviceUnder(event);
		if (id) onPoke(id);
	}

	/* ───────── Rendering ───────── */

	const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: phone ? 2 : 4 });
	const composer = new EffectComposer(renderer, target);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.55, 0.55, 1);
	composer.addPass(bloom);
	composer.addPass(new OutputPass());

	// 0 is full quality. Every two seconds a slow device steps down, and at 3 the recording takes over.
	let quality = 0;
	let slowFrames = 0;
	let countedFrames = 0;
	let watched = 0;
	function watchSpeed(seconds) {
		if (quality === 3 || seconds > 1) return;
		countedFrames++;
		watched += seconds;
		if (seconds > (quality === 2 ? 1 / 12 : 1 / 40)) slowFrames++;
		if (watched < 2) return;
		const slow = slowFrames > countedFrames * 0.6;
		if (slow && quality === 2) {
			quality++;
			onSlow();
		} else if (slow) {
			quality++;
			bloom.enabled = quality < 2;
			measure();
		}
		countedFrames = slowFrames = watched = 0;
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
		const left = MathUtils.clamp(((v1.x + 1) / 2) * width, half, Math.max(half, width - half));
		const top = Math.max(((1 - v1.y) / 2) * stage.clientHeight, 80 + element.offsetHeight);
		element.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
		element.style.opacity = 1;
	}

	// The poked service talks right away; the camera leans in once its stop is on screen.
	let speaker = null;
	let focused = null;
	let reached = false;
	let focusWeight = 0;
	const focusShot = new Array(6).fill(0);

	// Calm mode: the camera holds one shot per stop and cuts to the next through black.
	let calm = false;
	let hold = 0;
	let veil = 0;
	function holdShot(dt) {
		const nearest = [0, ...clusters.map((c) => c.at), 1].reduce((a, b) =>
			Math.abs(b - smooth) < Math.abs(a - smooth) ? b : a
		);
		if (nearest === hold) veil = Math.max(0, veil - dt / 0.35);
		else if (veil < 1) veil = Math.min(1, veil + dt / 0.18);
		else hold = nearest;
	}

	let running = false;
	let handle = 0;
	let last = 0;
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
		c.open += ((c.awake ? 1 : 0) - c.open) * ease(c.awake ? 12 : 3);
		c.body.position.y = c.ground + c.up;
		c.duck += ((c.hiding ? 0.72 : 0) - c.duck) * ease(8);
		c.body.scale.set(1 + c.squash * 0.5, (1 - c.squash) * (1 - c.duck), 1 + c.squash * 0.5);

		const blinking = (clock + c.seed * 9) % (3.5 + c.seed * 2) < 0.12;
		const cross = c.mood > 0 ? 1 : 0;
		const breath = c.open < 0.1 ? Math.sin(clock * 1.6 + c.seed * 6) * 0.012 : 0;
		for (const eye of c.eyes) {
			const side = eye.userData.side;
			eye.scale.set(0.62, blinking ? 0.1 : Math.max(0.1, c.open * (cross ? 0.55 : 1.05)), 1);
			eye.rotation.z = cross * side * 0.32;
			eye.position.set(
				side * 0.2 + mouse.sx * 0.16 * c.open,
				c.height - 0.46 - mouse.sy * 0.12 * c.open + breath,
				0.69
			);
		}
	}

	function tick(now) {
		handle = requestAnimationFrame(tick);
		const real = last ? (now - last) / 1000 : 0.016;
		watchSpeed(real);
		const dt = Math.min(0.05, real);
		last = now;
		clock += dt;
		const ease = (speed) => 1 - Math.exp(-dt * speed);

		smooth += (progress() - smooth) * ease(6);
		mouse.sx += (mouse.x - mouse.sx) * ease(3);
		mouse.sy += (mouse.y - mouse.sy) * ease(3);

		// The request.
		const i = segment(depths, smooth);
		const depth = MathUtils.mapLinear(smooth, depths[i][0], depths[i + 1][0], depths[i][1], depths[i + 1][1]);
		const spot = railAt(depth);
		request.position.set(spot.x, 0, depth);
		beam.uniforms.head.value = spot.u;
		beam.uniforms.pulse.value = (clock * 0.12) % 1.2;
		lamp.intensity = 30 + Math.sin(clock * 3) * 5;
		rings.forEach((ring, n) => (ring.position.y = 1.15 + Math.sin(clock * 0.7 + n * 0.9) * 0.05));

		// Everything it wakes up.
		const near = focused !== null && isNear(stopOf(focused));
		const warmth = (x, at) => Math.max(0, 1 - Math.hypot(x - spot.x, at - depth) / 4.5);
		for (const c of services) {
			const awake = c.body.position.z > depth - 1.6 || c.mood > 0;
			if (awake && !c.awake) hop(c, 2.4 + c.seed);
			c.awake = awake;
			// Whoever stands between the camera and the poked service ducks out of the way.
			c.hiding =
				focused && near && c !== focused && c.body.position.z > focused.body.position.z && Math.abs(c.body.position.x - focused.body.position.x) < 1.2;
			const warm = warmth(c.body.position.x, c.body.position.z);
			c.lit += ((awake ? Math.max(warm, 0.16) : warm) - c.lit) * ease(7);
			c.bar.material.color.copy(asleep).lerp(hot, Math.min(1, c.lit * 1.4));
			moveCreature(c, dt, ease);
		}
		extras.forEach((b, n) => {
			b.lit += (Math.max(warmth(b.x, b.z), depth < b.z ? 0.12 : 0) - b.lit) * ease(7);
			extraBars.setColorAt(n, color.copy(asleep).lerp(hot, Math.min(1, b.lit * 1.4)));
		});
		extraBars.instanceColor.needsUpdate = true;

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
		moveCreature(worker, dt, ease);
		data.visible = depth < railEnd + 24;
		if (data.visible) drawMemory(dt, ease);

		// The camera, which leans in when somebody pokes a service.
		if (calm) holdShot(dt);
		else veil = Math.max(0, veil - dt / 0.35);
		renderer.toneMappingExposure = 1 - veil;
		frameShot(calm ? hold : smooth);
		if (near) reached = true;
		else if (reached) speaker = focused = null;
		if (focused) {
			const view = stage.clientWidth > 760 ? wide : tall;
			const { x, z: at } = focused.body.position;
			view.close(x, focused.ground + focused.height * 0.6, at).forEach((value, k) => (focusShot[k] = value));
		}
		focusWeight += ((focused && near && !calm ? 1 : 0) - focusWeight) * ease(4);
		for (let k = 0; k < 6; k++) shot[k] = MathUtils.lerp(shot[k], focusShot[k], focusWeight);
		const sway = calm ? 0 : 1;
		camera.position.set(shot[0] + mouse.sx * 1.2 * sway, shot[1] - mouse.sy * 0.7 * sway, shot[2]);
		camera.lookAt(shot[3], shot[4], shot[5]);
		camera.updateMatrixWorld();

		if (speaker) {
			const { x, y, z: at } = speaker.body.position;
			follow(bubble, x, y + speaker.height + 0.25, at, speaker.mood > 0 && at < camera.position.z - 2);
		} else follow(bubble, 0, 0, 0, false);
		if (tagged) follow(tag, tagged.pos.x, tagged.pos.y + 0.42, wallZ + 0.5, smooth > 0.94);
		else follow(tag, 0, 0, 0, false);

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
		last = 0;
		if (on) handle = requestAnimationFrame(tick);
		else cancelAnimationFrame(handle);
	}

	measure();
	smooth = progress();
	const resize = new ResizeObserver(measure);
	resize.observe(stage);
	resize.observe(root);
	const visible = new IntersectionObserver(([entry]) => play(entry.isIntersecting));
	visible.observe(root);
	addEventListener("pointermove", onMove, { passive: true });
	canvas.addEventListener("click", onClick);

	return {
		/** Wakes a service, annoys it, and moves the camera closer. */
		poke(id) {
			const service = services.find((c) => c.id === id);
			if (!service) return;
			if (speaker) speaker.mood = 0;
			speaker = focused = service;
			reached = false;
			service.mood = 1.6;
			hop(service, 3.6);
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
			play(false);
			resize.disconnect();
			visible.disconnect();
			removeEventListener("pointermove", onMove);
			canvas.removeEventListener("click", onClick);
			disposeTree(scene);
			environment.dispose();
			bloom.dispose();
			composer.dispose();
			renderer.dispose();
		},
	};
}

// Some Linux setups with two graphics cards refuse the fast one, so ask again without a wish.
function createRenderer(canvas) {
	try {
		return new WebGLRenderer({ canvas, powerPreference: "high-performance" });
	} catch {
		return new WebGLRenderer({ canvas });
	}
}

function disposeTree(tree) {
	tree.traverse((object) => {
		object.geometry?.dispose();
		object.material?.map?.dispose();
		object.material?.dispose();
		if (object.isInstancedMesh) object.dispose();
	});
}
