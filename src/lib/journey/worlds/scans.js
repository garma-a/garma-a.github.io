import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, MeshStandardMaterial, NoColorSpace, SRGBColorSpace, Texture } from "three";
import { unzip } from "./clay.js";

/* Things and people that come with their own photographs: one file holds the shape, one picture the
   colours, and one the relief and how much it shines. Phones get a lighter copy of all three. */

/** Goes up when a file in static/people or static/scans changes, so that nobody gets an old one from their browser. */
const EDITION = 6;

const pixel = (...colour) => {
	const texture = new DataTexture(new Uint8Array(colour), 1, 1);
	texture.needsUpdate = true;
	return texture;
};

async function get(url) {
	for (const pause of [0, 700, 2500]) {
		if (pause) await new Promise((done) => setTimeout(done, pause));
		try {
			const answer = await fetch(`${url}?${EDITION}`, { signal: AbortSignal.timeout?.(25000) });
			if (answer.ok) return await answer.blob();
		} catch {}
	}
	throw new Error(url);
}

export async function picture(url, space) {
	const texture = new Texture(await createImageBitmap(await get(url), { premultiplyAlpha: "none", colorSpaceConversion: "none" }));
	texture.flipY = false;
	texture.colorSpace = space;
	texture.anisotropy = 4;
	texture.needsUpdate = true;
	return texture;
}

/** Reads a file column by column. Every number was written as the step from the one before, and runs over like a clock. */
export function columns(bytes, head = 8) {
	const [count, corners] = new Uint32Array(bytes, 0, 2);
	let at = head;
	return {
		count,
		column(Type, size, Into, wide = size) {
			const from = new Type(bytes, at, count * size);
			const to = new Into(count * wide);
			const cut = 32 - Type.BYTES_PER_ELEMENT * 8;
			for (let c = 0; c < size; c++) {
				for (let i = 0, sum = 0; i < count; i++) to[i * wide + c] = sum = ((sum + from[c * count + i]) << cut) >> cut;
			}
			at += Math.ceil(from.byteLength / 4) * 4;
			return to;
		},
		/** Comes last. */
		index() {
			const steps = new Uint16Array(bytes, at, corners);
			const index = new Uint16Array(corners);
			for (let i = 0, high = 0; i < corners; i++) {
				index[i] = high - steps[i];
				if (!steps[i]) high++;
			}
			return new BufferAttribute(index, 1);
		},
	};
}

function shape(bytes) {
	const { column, index } = columns(bytes, 12);
	const [, , fine] = new Uint32Array(bytes, 0, 3);
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(column(Int16Array, 3, Float32Array).map((n) => n / fine), 3));
	geometry.setAttribute("uv", new BufferAttribute(column(Int16Array, 2, Int16Array), 2, true));
	geometry.setAttribute("normal", new BufferAttribute(column(Int8Array, 3, Int8Array, 4), 4, true));
	geometry.setAttribute("made", new BufferAttribute(column(Int8Array, 1, Uint8Array, 4), 4));
	geometry.setIndex(index());
	return geometry;
}

/** The material that everything with its own photographs starts from. The relief also holds the shine. */
export function photographed(own = {}) {
	const material = new MeshStandardMaterial({ map: pixel(120, 110, 105, 255), normalMap: pixel(128, 128, 210, 255), roughness: 1, metalness: 0, ...own });
	material.map.colorSpace = SRGBColorSpace;
	// The pictures start at the top.
	material.normalScale.set(1, -1);
	return material;
}

/** The lines of a shader that read shine and relief from one picture. */
export const RELIEF = [
	["#include <roughnessmap_fragment>", "vec4 bumps = texture2D(normalMap, vNormalMapUv);\nfloat roughnessFactor = clamp(bumps.b, 0.08, 1.0);"],
	["#include <normal_fragment_maps>", `
		vec3 mapN = vec3(bumps.xy * 2.0 - 1.0, 0.0);
		mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy)));
		mapN.xy *= normalScale;
		normal = normalize(tbn * mapN);`],
];

/** Loads the two pictures of a material. */
async function pictures(path, material) {
	const [colours, bumps] = await Promise.all([picture(`${path}-c.webp`, SRGBColorSpace), picture(`${path}-n.webp`, NoColorSpace)]);
	for (const [slot, texture] of [["map", colours], ["normalMap", bumps]]) {
		material[slot].dispose();
		material[slot] = texture;
	}
}

const form = (path, build = shape) => get(`${path}.bin`).then(unzip).then(build);

/** Loads a shape and its two pictures, and hands the pictures to the material. */
export const load = (path, material, build) => Promise.all([form(path, build), pictures(path, material)]).then(([geometry]) => geometry);

/** What grows has leaves with holes, and leaves have two sides. */
const LEAVES = new Set(["pot", "rubber", "planter", "tree"]);
/** Every house uses the pictures of the first one. */
const SHEETS = { corner: "flats", narrow: "flats" };
/** And everything that stands around in the street uses those of the shutter, see STREET in tools/scans/things.mjs. */
for (const name of ["cooler", "hydrant", "bin", "oldbin", "cabinet", "pole", "walllight", "rubbish", "box", "barrier", "chair", "tyre", "drum", "crate"]) SHEETS[name] = "shutter";

/**
 * Keeps one copy of every photographed thing.
 * @param {{ phone: boolean, rich: boolean, shared: { evening: { value: number } } }} kit
 */
export function scans({ phone, rich, shared }) {
	const [all, clothes] = [new Map(), new Map()];
	const folder = `/scans/${phone ? "small/" : ""}`;
	const dress = (sheet) => {
		if (clothes.has(sheet)) return clothes.get(sheet);
		const material = photographed(LEAVES.has(sheet) ? { side: DoubleSide, alphaTest: 0.4, alphaToCoverage: rich } : {});
		material.onBeforeCompile = (shader) => {
			shader.uniforms.evening = shared.evening;
			shader.vertexShader = shader.vertexShader
				.replace("#include <common>", "#include <common>\nattribute float made;\nvarying float vMade;\nvarying vec3 vPlace, vHouse;")
				.replace("#include <begin_vertex>", `#include <begin_vertex>
					vMade = made;
					vPlace = position;
					vHouse = vec3(0.0);
					#ifdef USE_INSTANCING
						vHouse = instanceMatrix[3].xyz;
					#endif
					#ifdef USE_BATCHING
						vHouse = batchingMatrix[3].xyz;
					#endif`);
			shader.fragmentShader = shader.fragmentShader
				.replace("#include <common>", "#include <common>\nvarying float vMade;\nvarying vec3 vPlace, vHouse;\nuniform float evening;")
				// The colour of the house is on its walls, not on its doors.
				.replace("#include <color_fragment>", `
					float kind = vMade;
					#ifdef FLAT_FRONT
						// Here the picture says what is wall and what is glass, see tools/scans/flatten.mjs.
						kind = diffuseColor.a > 0.85 ? 0.0 : diffuseColor.a > 0.45 ? 1.0 : 2.0;
						diffuseColor.a = 1.0;
					#endif
					float isGlass = step(1.5, kind) * step(kind, 2.5);
					#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR) || defined(USE_BATCHING_COLOR)
						diffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, step(0.5, kind) * step(kind, 1.5));
					#endif
					// Every window of every house is a room of its own.
					vec3 room = floor(vec3(vPlace.xy / vec2(1.5, 3.0), 0.0) + 0.02) + floor(vHouse * 1.7);
					float luck = fract(sin(dot(room, vec3(12.99, 78.23, 37.72))) * 43758.5);
					diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.016, 0.02, 0.026), isGlass);`)
				.replace("#include <emissivemap_fragment>", `
					totalEmissiveRadiance += isGlass * evening * step(0.58, luck) * mix(vec3(1.0, 0.56, 0.22), vec3(1.0, 0.78, 0.5), fract(luck * 7.0)) * (0.5 + 0.9 * fract(luck * 13.0));
					totalEmissiveRadiance += step(2.5, kind) * step(kind, 3.5) * evening * vec3(3.6, 2.3, 1.2);`);
			for (const [from, to] of RELIEF) shader.fragmentShader = shader.fragmentShader.replace(from, to);
			// Leaves let the light through, so both sides of one are equally bright.
			shader.fragmentShader = shader.fragmentShader
				.replace("clamp(bumps.b, 0.08, 1.0);", "mix(clamp(bumps.b, 0.08, 1.0), 0.06, isGlass);\n\tfloat isLeaf = step(3.5, kind);\n\troughnessFactor = mix(roughnessFactor, 0.92, isLeaf);")
				.replace("normal = normalize(tbn * mapN);", "normal = isLeaf > 0.5 ? normalize(vNormal) : normalize(tbn * mapN);");
		};
		if (phone && sheet === "flats") material.defines.FLAT_FRONT = "";
		material.customProgramCacheKey = () => "scan";
		const ready = pictures(`${folder}${sheet}`, material);
		ready.catch(() => clothes.delete(sheet));
		clothes.set(sheet, { material, ready });
		return clothes.get(sheet);
	};
	return (name) => {
		if (!all.has(name)) {
			const { material, ready } = dress(SHEETS[name] ?? name);
			const both = Promise.all([form(`${folder}${name}`), ready]).then(([geometry]) => geometry);
			both.catch(() => all.delete(name));
			all.set(name, { material, ready: both });
		}
		return all.get(name);
	};
}
