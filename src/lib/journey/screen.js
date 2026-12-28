import { NeutralToneMapping, HalfFloatType, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

/* Everything between the scene and the glass of the visitor's screen: the 3D context, the glow, and
   a picture that gets simpler until it moves smoothly on whatever device this is. */

/**
 * Asks for a 3D context in every way that can work. Two graphics cards, a busy driver or a
 * graphics process that just restarted can all refuse the first request and accept a later one.
 */
export async function createRenderer(canvas) {
	const wishes = [{ powerPreference: "high-performance" }, {}, { powerPreference: "low-power" }, { precision: "mediump", stencil: false }];
	let problem;
	for (const pause of [0, 500, 1500]) {
		if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
		for (const wish of wishes) {
			try {
				const renderer = new WebGLRenderer({ canvas, antialias: false, ...wish });
				renderer.toneMapping = NeutralToneMapping;
				return renderer;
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

/**
 * @param {object} options
 * @param {WebGLRenderer} options.renderer
 * @param {import("three").Scene} options.scene
 * @param {import("three").PerspectiveCamera} options.camera
 * @param {boolean} options.phone
 * @param {() => void} options.onSlow Called once when even the lowest level crawls.
 */
export function createScreen({ renderer, scene, camera, phone, onSlow }) {
	const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: phone ? 2 : 4 });
	const composer = new EffectComposer(renderer, target);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), phone ? 0.22 : 0.26, 0.5, 1.3);
	// A reflection of the request can be a thousand times brighter than anything else. It must not flood the picture.
	const filter = bloom.materialHighPassFilter;
	filter.fragmentShader = filter.fragmentShader.replace("texture2D( tDiffuse, vUv )", "min( texture2D( tDiffuse, vUv ), vec4( 4.5 ) )");
	// The glow is blurry anyway, so phones compute it at half the size.
	if (phone) {
		const { setSize } = bloom;
		bloom.setSize = (width, height) => setSize.call(bloom, width / 2, height / 2);
	}
	composer.addPass(bloom);
	// The last step develops the picture like a film: a bit sharper, deeper shadows that lean to blue,
	// light that leans to yellow, corners that fall off and a trace of grain.
	const film = new OutputPass();
	film.uniforms.texel = { value: new Vector2(1, 1) };
	film.uniforms.time = { value: 0 };
	film.material.uniforms = film.uniforms;
	film.material.fragmentShader = film.material.fragmentShader
		.replace("uniform sampler2D tDiffuse;", "uniform sampler2D tDiffuse;\nuniform vec2 texel;\nuniform float time;")
		.replace(
			"gl_FragColor = texture2D( tDiffuse, vUv );",
			`gl_FragColor = texture2D( tDiffuse, vUv );
			vec3 around = texture2D( tDiffuse, vUv + texel * vec2( 1.0, 1.0 ) ).rgb + texture2D( tDiffuse, vUv + texel * vec2( -1.0, 1.0 ) ).rgb + texture2D( tDiffuse, vUv + texel * vec2( 1.0, -1.0 ) ).rgb + texture2D( tDiffuse, vUv - texel ).rgb;
			vec3 edge = clamp( gl_FragColor.rgb - around * 0.25, -0.12, 0.12 );
			gl_FragColor.rgb = max( gl_FragColor.rgb + edge * 0.45, 0.0 );`
		)
		.replace(
			/#endif\s*\}\s*$/,
			`#endif
			vec3 c = clamp( gl_FragColor.rgb, 0.0, 1.0 );
			c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.2 );
			float grey = dot( c, vec3( 0.3, 0.59, 0.11 ) );
			c *= mix( vec3( 0.955, 0.99, 1.045 ), vec3( 1.02, 1.0, 0.965 ), smoothstep( 0.08, 0.7, grey ) );
			vec2 off = vUv - 0.5;
			c *= 1.0 - dot( off, off ) * 0.34;
			c += ( fract( sin( dot( gl_FragCoord.xy + time, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5 ) * 0.014;
			gl_FragColor.rgb = c;
		}`
		);
	composer.addPass(film);

	// A slow device steps down one level at a time until the ride is smooth. The level is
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

	let sized;
	let size = [1, 1];
	function resize(width, height) {
		size = [width, height];
		const ratio = Math.min(devicePixelRatio, levels[quality].sharp);
		// New buffers are expensive. Only a new size is worth them, not every picture that loads in the page.
		if (sized === (sized = [width, height, ratio].join())) return;
		renderer.setPixelRatio(ratio);
		renderer.setSize(width, height, false);
		composer.setPixelRatio(ratio);
		composer.setSize(width, height);
		film.uniforms.texel.value.set(1 / (width * ratio), 1 / (height * ratio));
	}

	const fancy = new Set(); // Glass that costs a lot and nobody misses.
	function apply() {
		const { bloom: blooming, samples = phone ? 2 : 4, plain } = levels[quality];
		fancy.forEach((mesh) => (mesh.visible = !plain));
		bloom.enabled = blooming;
		for (const buffer of [composer.renderTarget1, composer.renderTarget2]) {
			if (buffer.samples === samples) continue;
			buffer.samples = samples;
			buffer.dispose();
		}
		resize(...size);
	}
	apply();

	let patience = 6;
	let slowFrames = 0;
	let countedFrames = 0;
	let watched = -1.5; // The first moments are busy with loading and say nothing about the device.
	let strikes = 0;
	let tried = [];

	const thumb = new WebGLRenderTarget(4, 4, { type: HalfFloatType });
	const pause = () => new Promise((done) => setTimeout(done, 10));
	let closed = false;

	return {
		resize,
		/** `day` is 1 in daylight, where a white wall is brighter than any lamp and must not glow. */
		draw(dt, day = 0) {
			bloom.threshold = 1.3 + day * 1.1;
			film.uniforms.time.value = (film.uniforms.time.value + 17.3) % 997;
			composer.render(dt);
		},

		/** Looks at how long every frame takes, and simplifies the picture when they are slow. While the road is `building`, some always are. */
		watch(seconds, building = false) {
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
			if (++strikes < (building ? 4 : 2) && (building || pace < 1 / 15)) return;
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
			apply();
		},

		/** Before anybody sees the scene: how long does this device need for a frame? Start where it is comfortable. */
		tryOut() {
			if (known !== null) return;
			const gl = renderer.getContext();
			const wait = new Uint8Array(4);
			const draw = () => {
				composer.render(0.016);
				gl.bindFramebuffer(gl.FRAMEBUFFER, null);
				gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, wait);
			};
			draw();
			while (quality < last - 1) {
				apply();
				draw();
				const start = performance.now();
				draw();
				draw();
				const pace = (performance.now() - start) / 2;
				if (pace < 12) return;
				quality = Math.min(last - 1, quality + (pace > 40 ? 2 : 1));
			}
			apply();
		},

		/**
		 * Gets a new part of the scene ready before anybody sees it, so that nothing stops for it
		 * later: its shaders in the background, and then its shapes with one tiny picture.
		 * Without a group it is about everything that is in the scene already.
		 */
		async prepare(group = scene) {
			// The scene is drawn into the composer's buffer, and shaders for the glass itself would be different ones.
			renderer.setRenderTarget(composer.renderTarget1);
			const materials = renderer.compile(group, camera, scene);
			renderer.setRenderTarget(null);
			for (const material of materials) {
				// three.js has compileAsync() for this, but that one breaks when somebody leaves the page meanwhile.
				while (!closed && !renderer.properties.get(material).currentProgram?.isReady()) await pause();
			}
			if (closed) return;

			const others = group === scene ? [] : scene.children.filter((child) => child !== group && child.visible && !child.isLight);
			const culled = [];
			group.traverse((object) => {
				if (object.userData.fancy) fancy.add(object);
				if (!object.frustumCulled) return;
				culled.push(object);
				object.frustumCulled = false;
			});
			for (const other of others) other.visible = false;
			const visiting = group !== scene && !group.parent;
			if (visiting) scene.add(group);
			renderer.setRenderTarget(thumb);
			renderer.render(scene, camera);
			renderer.setRenderTarget(null);
			if (visiting) scene.remove(group);
			for (const other of others) other.visible = true;
			for (const object of culled) object.frustumCulled = true;
			for (const mesh of fancy) mesh.visible = !levels[quality].plain;
		},

		dispose() {
			closed = true;
			thumb.dispose();
			bloom.dispose();
			composer.dispose();
			renderer.dispose();
			// Phones only keep a few of these alive, and the next page brings its own.
			if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
		},
	};
}
