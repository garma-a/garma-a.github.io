import { CanvasTexture, DataTexture, ShaderMaterial, SRGBColorSpace, Texture } from "three";

/** Pictures for the scene: painted here, or loaded one by one without ever stopping the scroll. */
export function pictures(renderer, night) {
	// Pictures start as this one pixel. Then the shader is ready long before the picture is.
	const pixel = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
	pixel.needsUpdate = true;
	let closed = false;

	/** A sheet of paper to draw on. `redraw` draws on it again. */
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
	function load(url, across, ready, far = () => 0) {
		wishes.push({ url, across, ready, far });
		fetchNext();
	}
	async function fetchNext() {
		if (closed || fetching === 3 || !wishes.length) return;
		fetching++;
		const { url, across, ready, far } = urgent(wishes);
		const file = await fetch(url, { priority: "low" }).then((answer) => (answer.ok ? answer.blob() : null)).catch(() => null);
		fetching--;
		fetchNext();
		decoding = decoding.then(async () => {
			if (closed || !file) return; // The frame stays dark. The page text has the same information.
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
			if (closed) return;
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

	/** Holographic paper: the picture, with a rainbow that moves when the card tilts. Without a `map` it waits for one from `load`. */
	const foil = (map, shine = 1) =>
		new ShaderMaterial({
			uniforms: { map: { value: map ?? pixel }, turned: { value: map ? 0 : 1 }, tilt: { value: 0 }, light: { value: 0.9 }, shine: { value: shine }, night: { value: night } },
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

	return {
		pixel,
		sheet,
		load,
		foil,
		/** Call once per frame. */
		work() {
			if (!chores.length || ++rested < 4) return;
			rested = 0;
			urgent(chores).run();
		},
		close() {
			closed = true;
			pixel.dispose();
		},
	};
}
