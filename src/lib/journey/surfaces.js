import {
	DataArrayTexture,
	LinearFilter,
	LinearMipmapLinearFilter,
	NoColorSpace,
	RepeatWrapping,
	RGBAFormat,
	SRGBColorSpace,
	UnsignedByteType,
} from "three";

/* Photographed surfaces, or the baked stand-ins of the same names. Colour in one array, and
   normal x, normal y and roughness in the other. They arrive one layer a frame, so the ride never stops. */

export const LAYERS = [
	"asphalt", "asphalt-worn", "paving", "cobble", "concrete", "plaster", "plaster-old", "brick", "stone", "wood",
	"wood-painted", "metal-painted", "metal-rust", "metal-bare", "cloth", "denim", "leather", "bark", "soil", "grass",
];

const blank = (size, colour) => {
	const data = new Uint8Array(size * size * 4 * LAYERS.length);
	for (let i = 0; i < data.length; i += 4) {
		data[i] = colour[0];
		data[i + 1] = colour[1];
		data[i + 2] = colour[2];
		data[i + 3] = 255;
	}
	const texture = new DataArrayTexture(data, size, size, LAYERS.length);
	texture.format = RGBAFormat;
	texture.type = UnsignedByteType;
	texture.wrapS = texture.wrapT = RepeatWrapping;
	texture.magFilter = LinearFilter;
	texture.minFilter = LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.colorSpace = colour[3] ? SRGBColorSpace : NoColorSpace;
	texture.needsUpdate = true;
	return texture;
};

async function pixels(url, size) {
	const answer = await fetch(url);
	if (!answer.ok) throw new Error(url);
	const bitmap = await createImageBitmap(await answer.blob());
	const canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(size, size) : Object.assign(document.createElement("canvas"), { width: size, height: size });
	const pen = canvas.getContext("2d", { willReadFrequently: true });
	pen.drawImage(bitmap, 0, 0, size, size);
	bitmap.close?.();
	return pen.getImageData(0, 0, size, size).data;
}

function putLayer(texture, layer, data) {
	texture.image.data.set(data, layer * data.length);
	texture.addLayerUpdate(layer);
	texture.needsUpdate = true;
}

/** Shared GLSL for the road and the floor, which are not painted props. */
export const SURFACE = `
	uniform sampler2DArray colourMap;
	uniform sampler2DArray reliefMap;
	uniform vec3 photoMean[20];
	uniform float fade;
	vec4 surfaceAt(sampler2DArray map, vec2 uv, float layer) {
		vec2 spun = mat2(0.766, -0.643, 0.643, 0.766) * uv * 0.37;
		vec4 a = texture(map, vec3(uv, layer));
		vec4 b = texture(map, vec3(spun + 0.17, layer));
		return mix(a, b, 0.38);
	}
`;

/**
 * @param {{ colourMap: { value: DataArrayTexture }, reliefMap: { value: DataArrayTexture }, photoMean: { value: Float32Array }, fade: { value: number }, anisotropy: number }} shared
 * @param {{ renderer?: import("three").WebGLRenderer, phone?: boolean, rich?: boolean }} kit
 */
export function loadSurfaces(shared, { renderer, phone = false, rich = false } = {}) {
	const colour = blank(256, [128, 128, 128, 1]);
	const relief = blank(256, [128, 128, 255, 0]);
	colour.anisotropy = relief.anisotropy = shared.anisotropy ?? (phone ? 4 : 8);
	shared.colourMap.value = colour;
	shared.reliefMap.value = relief;
	shared.photoMean.value = new Float32Array(LAYERS.length * 3).fill(0.5);

	let gone = false;
	let fadeFrom = 0;
	const jobs = [];

	const later = (work) =>
		new Promise((done) => {
			const step = () => (gone ? done() : work().then(done, done));
			if (typeof requestAnimationFrame === "function") requestAnimationFrame(step);
			else setTimeout(step, 16);
		});

	async function fill(size, folder) {
		const means = await fetch("/surfaces/means.json").then((answer) => answer.json());
		for (let i = 0; i < LAYERS.length; i++) {
			const mean = means[LAYERS[i]] ?? [0.5, 0.5, 0.5];
			shared.photoMean.value[i * 3] = mean[0];
			shared.photoMean.value[i * 3 + 1] = mean[1];
			shared.photoMean.value[i * 3 + 2] = mean[2];
		}
		const nextColour = size === colour.image.width ? colour : blank(size, [128, 128, 128, 1]);
		const nextRelief = size === relief.image.width ? relief : blank(size, [128, 128, 255, 0]);
		nextColour.anisotropy = nextRelief.anisotropy = colour.anisotropy;
		nextColour.colorSpace = SRGBColorSpace;
		// All of them are asked for at once. Ten layers go to the graphics card together, because every trip makes all the small copies for the distance again.
		const wanted = LAYERS.map((name) => Promise.all([pixels(`${folder}${name}-c.webp`, size), pixels(`${folder}${name}-n.webp`, size)]));
		for (const pair of wanted) pair.catch(() => {});
		for (let from = 0; from < LAYERS.length && !gone; from += 10) {
			const pairs = await Promise.all(wanted.slice(from, from + 10));
			for (const [k, texture] of [nextColour, nextRelief].entries()) {
				await later(async () => {
					pairs.forEach((pair, i) => putLayer(texture, from + i, pair[k]));
					renderer?.initTexture(texture);
				});
			}
		}
		if (gone) return;
		if (nextColour !== shared.colourMap.value) {
			shared.colourMap.value.dispose();
			shared.reliefMap.value.dispose();
			shared.colourMap.value = nextColour;
			shared.reliefMap.value = nextRelief;
		}
	}

	const slow = () => {
		const link = navigator.connection;
		return Boolean(link?.saveData || /(^|-)2g$/.test(link?.effectiveType ?? ""));
	};

	const ready = (async () => {
		try {
			await fill(256, "/surfaces/small/");
			fadeFrom = performance.now();
			if (!rich || slow()) return;
			await new Promise((done) => {
				const wait = () => (gone || performance.getEntriesByName("The whole road is built").length ? done() : setTimeout(wait, 400));
				wait();
			});
			if (!gone) await fill(512, "/surfaces/");
		} catch (error) {
			console.warn("The surfaces could not be loaded.", error);
		}
	})();

	return {
		ready,
		tick() {
			if (!fadeFrom || shared.fade.value >= 1) return;
			shared.fade.value = Math.min(1, (performance.now() - fadeFrom) / 600);
		},
		dispose() {
			gone = true;
			shared.colourMap.value?.dispose();
			shared.reliefMap.value?.dispose();
		},
	};
}
