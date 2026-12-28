import { BufferAttribute, BufferGeometry, DoubleSide } from "three";
import { columns, load, photographed, RELIEF } from "../../worlds/scans.js";

/* Everybody who works on the road, see tools/people. One file holds a body with its clothes, one picture
   the colours, and one the folds of the cloth and how much it shines. Phones get a lighter copy. */

function body(bytes) {
	const { count, column, index } = columns(bytes);
	const positions = column(Int16Array, 3, Float32Array).map((n) => n / 8192);
	const places = column(Int16Array, 2, Int16Array);
	const normals = column(Int8Array, 3, Int8Array, 4);
	const kinds = column(Int8Array, 1, Uint8Array);
	const shade = column(Int8Array, 1, Uint8Array);
	const joints = column(Int8Array, 3, Uint8Array, 4);
	const weights = column(Int8Array, 2, Uint8Array, 4);
	const stuff = new Uint8Array(count * 4);
	for (let i = 0; i < count; i++) {
		weights[i * 4 + 2] = Math.max(0, 255 - weights[i * 4] - weights[i * 4 + 1]);
		stuff[i * 4] = kinds[i];
		stuff[i * 4 + 1] = shade[i];
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(positions, 3));
	geometry.setAttribute("normal", new BufferAttribute(normals, 4, true));
	geometry.setAttribute("uv", new BufferAttribute(places, 2, true));
	geometry.setAttribute("stuff", new BufferAttribute(stuff, 4));
	geometry.setAttribute("skinIndex", new BufferAttribute(joints, 4));
	geometry.setAttribute("skinWeight", new BufferAttribute(weights, 4, true));
	geometry.setIndex(index());
	return geometry;
}

/** Skin, cloth, hair, eyes and leather in one material, so everybody is a single draw call. */
function dressed(rich) {
	const material = photographed({ side: DoubleSide, alphaTest: 0.45, alphaToCoverage: rich });
	material.onBeforeCompile = (shader) => {
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", "#include <common>\nattribute vec4 stuff;\nvarying vec2 vStuff;")
			.replace("#include <begin_vertex>", "#include <begin_vertex>\nvStuff = vec2(stuff.x, stuff.y / 255.0);");
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", "#include <common>\nvarying vec2 vStuff;\nfloat isSkin, isHair;")
			.replace("#include <map_fragment>", `#include <map_fragment>
				isSkin = step(0.5, vStuff.x) * step(vStuff.x, 1.5);
				isHair = step(1.5, vStuff.x) * step(vStuff.x, 2.5);`)
			.replace("#include <aomap_fragment>", `float open = 1.0 - vStuff.y;
				reflectedLight.indirectDiffuse *= open;
				reflectedLight.indirectSpecular *= open * open;
				reflectedLight.directDiffuse *= 0.55 + 0.45 * open;
				reflectedLight.directSpecular *= open * (1.0 - 0.55 * isHair);
				// Light goes a little way into skin and comes out warmer where the shade begins.
				float edge = dot(reflectedLight.directDiffuse, vec3(0.333)) / max(0.001, dot(diffuseColor.rgb, vec3(0.333)));
				reflectedLight.directDiffuse += isSkin * diffuseColor.rgb * vec3(0.10, 0.022, 0.012) * smoothstep(0.0, 0.25, edge) * (1.0 - smoothstep(0.25, 1.1, edge));
				// The fine hair of cloth and skin catches light along the outline.
				float rim = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0);
				reflectedLight.indirectDiffuse *= 1.0 + rim * (0.7 - 0.5 * isHair);`)
			.replace("#include <opaque_fragment>", "outgoingLight = min(outgoingLight, vec3(40.0));\n#include <opaque_fragment>");
		for (const [from, to] of RELIEF) shader.fragmentShader = shader.fragmentShader.replace(from, to);
	};
	material.customProgramCacheKey = () => "dressed";
	return material;
}

const closets = new WeakMap();
/** The material of somebody right away, and `fill` as soon as the body is there. Many can share one body. */
export function outfit(kit, name) {
	let closet = closets.get(kit.shop);
	if (!closet) closets.set(kit.shop, (closet = new Map()));
	if (!closet.has(name)) {
		const material = dressed(kit.rich);
		const ready = load(`/people/${kit.phone ? "small/" : ""}${name}`, material, body);
		ready.catch(() => closet.delete(name));
		closet.set(name, { material, ready });
	}
	return closet.get(name);
}
