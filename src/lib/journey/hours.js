import { DataTexture, FloatType, LinearFilter, PMREMGenerator, RGBAFormat, Vector3 } from "three";

/* The time of day and the weather of every place. The road leads through one long day: it starts in the
   blue hour, and every place has the light that fits it. The accents of a place belong to its cards and
   signs, and never to the air, so a white wall looks white everywhere. */

/**
 * horizon, sky   What is far away, and straight up.
 * floor          The ground next to the road.
 * sun, power     Colour and strength of the light that throws the shadows.
 * from           Where that light comes from. The road leads toward negative z.
 * above, below   What the sky and the ground give back, and `fill` is how strong.
 * lamp           The colour of the lamps that people put up there.
 * room           Which measured sky lights the scene, see static/skies, and `gloss` is how strong.
 * near, far      Where the haze begins, and where nothing is left but haze.
 * day            0 is night and 1 is day: stars go, and lamps and windows with them.
 * disc           How far left or right the moon or the sun hangs, and how high.
 */
export const hours = {
	bluehour: {
		horizon: "#5d6b85", sky: "#1c2b49", floor: "#6b6a6c", sun: "#a9bfe6", power: 1.84, from: [-5, 9, 5], above: "#93a6c8", below: "#4c4238", fill: 1.4,
		lamp: "#ffdcb0", room: "bluehour", gloss: 0.28, near: 14, far: 58, day: 0.12, moon: "#f0f5ff", disc: [0.27, 0.2], warm: "#dc9f6e",
	},
	golden: {
		horizon: "#bca794", sky: "#5d7a9b", floor: "#8a8276", sun: "#ffd6a6", power: 7.4, from: [-4.5, 6, 7], above: "#a9b4c8", below: "#6b5844", fill: 1.03,
		lamp: "#ffe0b8", room: "golden", gloss: 0.31, near: 16, far: 76, day: 0.72, moon: "#efcb95", disc: [2.8, 0.2], warm: "#efbb86",
	},
	harbour: {
		horizon: "#697882", sky: "#25364c", floor: "#6c6d6e", sun: "#bccbe4", power: 2.01, from: [-5, 9, 5], above: "#9dabbe", below: "#443f38", fill: 1.38,
		lamp: "#ffe9cc", room: "dusk", gloss: 0.28, near: 13, far: 56, day: 0.2, moon: "#eff4fc", disc: [0.27, 0.2], warm: "#ce9369",
	},
	dusk: {
		horizon: "#8c7f88", sky: "#2c3452", floor: "#74706f", sun: "#e2b49a", power: 3.0, from: [-9, 5, 4], above: "#a4a4bd", below: "#4c413a", fill: 1.4,
		lamp: "#fff0dc", room: "dusk", gloss: 0.3, near: 16, far: 70, day: 0.3, moon: "#ffe2c4", disc: [0.27, 0.12], warm: "#e59a68",
	},
	morning: {
		horizon: "#aebdc4", sky: "#4679a6", floor: "#96978f", sun: "#fff7ec", power: 4.68, from: [5.5, 8, 6], above: "#c2d6e8", below: "#8a8478", fill: 1.01,
		lamp: "#fffaf0", room: "clear", gloss: 0.31, near: 24, far: 88, day: 1, moon: "#e5dccc", disc: [2.8, 0.4], warm: "#e5d8c5",
	},
	late: {
		horizon: "#bfbbad", sky: "#608cb0", floor: "#7f8f58", sun: "#ffecce", power: 6.88, from: [-7, 7, 6], above: "#c0cbd0", below: "#7a7850", fill: 1.04,
		lamp: "#fff4e0", room: "late", gloss: 0.29, near: 22, far: 84, day: 1, moon: "#e7d3a6", disc: [2.8, 0.2], warm: "#e7c491",
	},
	fair: {
		horizon: "#5a5b70", sky: "#1d2138", floor: "#6d6a6c", sun: "#aeb9dc", power: 1.62, from: [-5, 9, 5], above: "#9a9fba", below: "#55453a", fill: 1.4,
		lamp: "#ffe2b4", room: "bluehour", gloss: 0.27, near: 13, far: 54, day: 0.1, moon: "#fcf4e4", disc: [0.27, 0.2], warm: "#d78f5b",
	},
	hall: {
		horizon: "#34373b", sky: "#111315", floor: "#65676a", sun: "#dfe8f2", power: 3.15, from: [-3, 10, 4], above: "#b9c4cf", below: "#46403c", fill: 1.47,
		lamp: "#f4f7fa", room: "hall", gloss: 0.34, near: 12, far: 50, day: 0, moon: "#ccd3d9", disc: [2.8, 0.2], warm: "#5c4c42", indoors: 1,
	},
	overcast: {
		horizon: "#9ca3a5", sky: "#79838b", floor: "#84867e", sun: "#eef2f5", power: 2.18, from: [-3, 10, 4], above: "#d3dbe0", below: "#77736a", fill: 1.43,
		lamp: "#fff6ea", room: "overcast", gloss: 0.42, near: 18, far: 76, day: 0.86, moon: "#d7dadc", disc: [2.8, 0.4], warm: "#b5b5b2",
	},
	campus: {
		horizon: "#bdb5ac", sky: "#6385a8", floor: "#918a7e", sun: "#ffe4c4", power: 6.56, from: [-6.5, 7, 6], above: "#b8c3d3", below: "#7a6a58", fill: 1.07,
		lamp: "#fff0da", room: "golden", gloss: 0.31, near: 20, far: 82, day: 0.86, moon: "#ead1a8", disc: [2.8, 0.2], warm: "#eabd8d",
	},
};

const DEEP = 16;
/** Turns a measured sky into light for everything around. The brightest side of each picture is in its middle. */
export async function skyLight(renderer, name) {
	const blob = await fetch(`/skies/${name}.webp`, { signal: AbortSignal.timeout?.(20000) }).then((answer) => (answer.ok ? answer.blob() : Promise.reject(new Error(name))));
	const picture = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
	const [width, height] = [picture.width, picture.height];
	const paper = document.createElement("canvas");
	[paper.width, paper.height] = [width, height];
	const pen = paper.getContext("2d", { willReadFrequently: true });
	pen.drawImage(picture, 0, 0);
	const { data } = pen.getImageData(0, 0, width, height);
	const values = new Float32Array(width * height * 4);
	let [bright, whole] = [0, 0];
	// Rows go from the bottom to the top here, and in the picture from the top to the bottom.
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
		const [from, to] = [((height - 1 - y) * width + x) * 4, (y * width + x) * 4];
		const [r, g, b] = [0, 1, 2].map((c) => (data[from + c] / 255) ** 3 * DEEP);
		// Eyes get used to the colour of a sky, and a camera does so too.
		const grey = r * 0.21 + g * 0.72 + b * 0.07;
		[r, g, b].forEach((value, c) => (values[to + c] = value + (grey - value) * 0.5));
		values[to + 3] = 1;
		// Lines close to the top and the bottom of the picture are small in the real sky.
		const size = Math.cos(((y + 0.5) / height - 0.5) * Math.PI);
		bright += grey * size;
		whole += size;
	}
	// Every sky is equally bright on average, and the hour says how much of it arrives.
	for (let i = 0; i < values.length; i++) if (i % 4 < 3) values[i] *= whole / bright;
	const texture = new DataTexture(values, width, height, RGBAFormat, FloatType);
	texture.minFilter = texture.magFilter = LinearFilter;
	texture.needsUpdate = true;
	const generator = new PMREMGenerator(renderer);
	const target = generator.fromEquirectangular(texture);
	generator.dispose();
	texture.dispose();
	return target;
}

const way = new Vector3();
/** How far a measured sky has to turn until its brightest side is where the light comes from. */
export function turnOf(from) {
	way.set(...from);
	return Math.atan2(-way.z, way.x);
}
