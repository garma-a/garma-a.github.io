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
 * open           How bright the picture is as a whole.
 */
export const hours = {
	bluehour: {
		horizon: "#5a6780", sky: "#1b2946", floor: "#6b6a6c", sun: "#a9bfe6", power: 1.7, from: [-5, 9, 5], above: "#93a6c8", below: "#4c4238", fill: 1.3,
		lamp: "#ffdcb0", room: "bluehour", gloss: 0.26, near: 14, far: 58, day: 0.12, moon: "#e8edf8", disc: [0.27, 0.2], warm: "#d59a6a", open: 1.08,
	},
	golden: {
		horizon: "#c9b39e", sky: "#6483a6", floor: "#8a8276", sun: "#ffd6a6", power: 8.6, from: [-4.5, 6, 7], above: "#a9b4c8", below: "#6b5844", fill: 1.2,
		lamp: "#ffe0b8", room: "golden", gloss: 0.36, near: 16, far: 76, day: 0.72, moon: "#ffd9a0", disc: [2.8, 0.2], warm: "#ffc890", open: 0.86,
	},
	harbour: {
		horizon: "#66757f", sky: "#24344a", floor: "#6c6d6e", sun: "#bccbe4", power: 1.9, from: [-5, 9, 5], above: "#9dabbe", below: "#443f38", fill: 1.3,
		lamp: "#ffe9cc", room: "dusk", gloss: 0.26, near: 13, far: 56, day: 0.2, moon: "#e9eef6", disc: [0.27, 0.2], warm: "#c98f66", open: 1.06,
	},
	dusk: {
		horizon: "#8c7f88", sky: "#2c3452", floor: "#74706f", sun: "#e2b49a", power: 3.0, from: [-9, 5, 4], above: "#a4a4bd", below: "#4c413a", fill: 1.4,
		lamp: "#fff0dc", room: "dusk", gloss: 0.3, near: 16, far: 70, day: 0.3, moon: "#ffe2c4", disc: [0.27, 0.12], warm: "#e59a68", open: 1.0,
	},
	morning: {
		horizon: "#c3d3db", sky: "#4f88ba", floor: "#96978f", sun: "#fff7ec", power: 6, from: [5.5, 8, 6], above: "#c2d6e8", below: "#8a8478", fill: 1.3,
		lamp: "#fffaf0", room: "clear", gloss: 0.4, near: 24, far: 88, day: 1, moon: "#fff6e4", disc: [2.8, 0.4], warm: "#fff1dc", open: 0.78,
	},
	late: {
		horizon: "#d3cfbf", sky: "#6b9bc2", floor: "#7f8f58", sun: "#ffecce", power: 8.6, from: [-7, 7, 6], above: "#c0cbd0", below: "#7a7850", fill: 1.3,
		lamp: "#fff4e0", room: "late", gloss: 0.36, near: 22, far: 84, day: 1, moon: "#ffe9b8", disc: [2.8, 0.2], warm: "#ffd9a0", open: 0.8,
	},
	fair: {
		horizon: "#57586c", sky: "#1c2036", floor: "#6d6a6c", sun: "#aeb9dc", power: 1.5, from: [-5, 9, 5], above: "#9a9fba", below: "#55453a", fill: 1.3,
		lamp: "#ffe2b4", room: "bluehour", gloss: 0.25, near: 13, far: 54, day: 0.1, moon: "#f4ecdc", disc: [0.27, 0.2], warm: "#d08a58", open: 1.08,
	},
	hall: {
		horizon: "#33363a", sky: "#101214", floor: "#65676a", sun: "#dfe8f2", power: 3.0, from: [-3, 10, 4], above: "#b9c4cf", below: "#46403c", fill: 1.4,
		lamp: "#f4f7fa", room: "hall", gloss: 0.32, near: 12, far: 50, day: 0, moon: "#c8ced4", disc: [2.8, 0.2], warm: "#5a4a40", open: 1.05, indoors: 1,
	},
	overcast: {
		horizon: "#a9b0b3", sky: "#838e97", floor: "#84867e", sun: "#eef2f5", power: 2.6, from: [-3, 10, 4], above: "#d3dbe0", below: "#77736a", fill: 1.7,
		lamp: "#fff6ea", room: "overcast", gloss: 0.5, near: 18, far: 76, day: 0.86, moon: "#e8ecee", disc: [2.8, 0.4], warm: "#c4c4c0", open: 0.84,
	},
	campus: {
		horizon: "#cfc6bc", sky: "#6d92b8", floor: "#918a7e", sun: "#ffe4c4", power: 8, from: [-6.5, 7, 6], above: "#b8c3d3", below: "#7a6a58", fill: 1.3,
		lamp: "#fff0da", room: "golden", gloss: 0.38, near: 20, far: 82, day: 0.86, moon: "#ffe4b8", disc: [2.8, 0.2], warm: "#ffcf9a", open: 0.82,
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
