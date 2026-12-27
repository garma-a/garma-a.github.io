import { Vector3 } from "three";
import { cast } from "../clay.js";
import { ball, brick, lathe, mold, post, ring } from "../mold.js";

/* Cars and bikes. The big ones were sculpted before (tools/sculpt/models/vehicles.js), only their lamps
   are made here. The front looks toward +z, so what is parked keeps its nose down the road. */

/** A lamp, a bit wider than high. */
const lamp = (x, y, z, r, color, glow) => [-1, 1].map((s) => [ball(r, 10, 7), color, [s * x, y, z], [0, 0, 0], [1, 1, 0.42], glow, "glass"]);
const RED = "#c43c3c";
const AMBER = "#e39a3a";
const WARM = "#ffe2b0";

/** A sculpted car in its colours, with its lamps. A part whose colour is null is left out. */
export const driven = (model, colours, lamps) => {
	const lights = mold(() => lamps);
	const paint = { dark: "#20232c", chrome: "#c9ccd2", rack: "#a9adb5", tyre: "#191b21", rim: "#b4b7be", white: "#e9e4d6", glass: "#27394c", ...colours };
	return {
		get matte() {
			return cast(model, paint, "vehicles").matte;
		},
		get glow() {
			return lights.glow;
		},
	};
};

export const car = driven("car", { paint: "#c9b48c", gap: "#5d4f3a" }, [...lamp(0.55, 0.59, 1.915, 0.085, WARM, 1.1), ...lamp(0.71, 0.585, 1.84, 0.035, AMBER, 0.6), ...lamp(0.58, 0.68, -1.9, 0.07, RED, 0.7)]);
const busLamps = [...lamp(0.61, 0.68, 2.165, 0.088, WARM, 1.1), ...lamp(0.75, 0.68, 2.1, 0.035, AMBER, 0.6), ...lamp(0.7, 0.86, -2.17, 0.06, RED, 0.7), ...lamp(0.7, 0.75, -2.17, 0.045, AMBER, 0.5)];
export const microbus = driven("microbus", { paint: "#dcd8cd", gap: "#6f6c69", stripe: "#3a6aaa", bag: "#8a5a3c", sack: "#b79d72" }, busLamps);
/** The same bus, but nobody travels on its roof. */
export const ambulance = driven("microbus", { paint: "#eceae4", gap: "#7b7b7c", stripe: "#cf4656", rack: null, bag: null, sack: null }, [
	...busLamps,
	[brick(0.96, 0.05, 0.2, 0.02), "#30343e", [0, 1.955, 1.05], [0, 0, 0], 1, 0.35, "plastic"],
	...[-0.36, -0.12, 0.12, 0.36].map((x) => [brick(0.2, 0.1, 0.18, 0.035), x < 0 ? "#e0485a" : "#4a8ae0", [x, 2.02, 1.05], [0, 0, 0], 1, 1.5, "glass"]),
	...[-1, 1].flatMap((s) => [[0.34, 0.11], [0.11, 0.34]].map(([w, h]) => [brick(0.012, h, w, 0.004), "#cf4656", [s * 0.853, 0.68, 0.1], [0, 0, 0], 1, 0.8, "enamel"])),
	...[[0.3, 0.1], [0.1, 0.3]].map(([w, h]) => [brick(w, h, 0.012, 0.004), "#cf4656", [0, 0.9, 2.115], [0, 0, 0], 1, 0.8, "enamel"]),
]);
export const tuktuk = driven("tuktuk", { paint: "#d9a02f", cloth: "#272a35", seat: "#8c3b3b" }, [
	[ball(0.078, 12, 8), WARM, [0, 0.7, 1.005], [-0.3, 0, 0], [1, 1, 0.42], 1.1, "glass"],
	...lamp(0.5, 0.64, -1.135, 0.045, RED, 0.7),
]);
export const scooter = driven("scooter", { paint: "#c4553c", seat: "#4a3226", chrome: "#d4d6da" }, [
	[ball(0.053, 12, 8), WARM, [0, 0.965, 0.508], [0, 0, 0], [1, 1, 0.42], 1.1, "glass"],
	[brick(0.09, 0.05, 0.03, 0.014), RED, [0, 0.56, -0.85], [0.2, 0, 0], 1, 0.7, "glass"],
]);

/** A tube from one point to another. */
function tube(a, b, r, color, finish = "enamel", sides = 8) {
	const [from, to] = [new Vector3(...a), new Vector3(...b)];
	const way = to.clone().sub(from);
	const long = way.length();
	// First lean back, then look the right way.
	const lean = Math.acos(way.y / long);
	const look = Math.atan2(way.x, way.z);
	const middle = from.add(to).multiplyScalar(0.5).toArray();
	return look === 0 || Math.abs(way.x) < 1e-6
		? [post(r, r, long, sides), color, middle, [way.z < 0 ? -lean : lean, 0, 0], 1, 0, finish]
		: [post(r, r, long, sides), color, middle, [0, look - Math.PI / 2, -lean], 1, 0, finish];
}

/** The bike of the bakery. Bread first, brakes later. */
export const bicycle = mold(() => {
	const [paint, steel, dark, wood, bread] = ["#3d6f86", "#c3c6cc", "#1d2026", "#9a6f42", "#c99552"];
	const [rear, front, crank, seat, head] = [[0, 0.34, -0.52], [0, 0.34, 0.56], [0, 0.31, -0.08], [0, 0.8, -0.24], [0, 0.82, 0.34]];
	const wheel = ([, y, z]) => [
		[ring(0.32, 0.021, Math.PI * 2, 24, 7), dark, [0, y, z], [0, Math.PI / 2, 0], 1, 0, "rubber"],
		[ring(0.296, 0.01, Math.PI * 2, 24, 5), steel, [0, y, z], [0, Math.PI / 2, 0], 1, 0, "metal"],
		[post(0.024, 0.024, 0.085, 8), steel, [0, y, z], [0, 0, Math.PI / 2], 1, 0, "metal"],
		...Array.from({ length: 9 }, (_, i) => [post(0.0035, 0.0035, 0.59, 4), steel, [i % 2 ? 0.008 : -0.008, y, z], [(i / 9) * Math.PI, 0, 0], 1, 0, "metal"]),
	];
	const guard = ([, y, z], start) => [ring(0.36, 0.014, 1.9, 14, 5), paint, [0, y, z], [start, Math.PI / 2, 0], [1, 1, 1.8], 0, "enamel"];
	const loaf = (x, y, z, tilt) => [lathe([[0, 0], [0.085, 0.004], [0.1, 0.016], [0.082, 0.032], [0, 0.036]], 12), bread, [x, y, z], [tilt, 0, tilt * 0.6], 1, 0, "leather"];
	return [
		...wheel(rear),
		...wheel(front),
		guard(rear, 0),
		guard(front, 0),
		tube(crank, seat, 0.018, paint),
		tube(crank, [0, 0.74, 0.36], 0.02, paint),
		tube([0, 0.72, -0.21], [0, 0.78, 0.35], 0.018, paint),
		tube(head, [0, 0.62, 0.42], 0.024, paint),
		...[-0.045, 0.045].flatMap((x) => [tube([x, 0.34, -0.52], [x * 0.5, 0.31, -0.08], 0.011, paint), tube([x, 0.34, -0.52], [x * 0.5, 0.72, -0.21], 0.01, paint), tube([x, 0.62, 0.42], [x, 0.34, 0.56], 0.012, steel, "metal")]),
		tube(seat, [0, 0.89, -0.27], 0.013, steel, "metal"),
		[brick(0.15, 0.06, 0.25, 0.028), "#4a2f22", [0, 0.915, -0.28], [0.06, 0, 0], 1, 0, "leather"],
		tube(head, [0, 0.95, 0.31], 0.014, steel, "metal"),
		[ring(0.23, 0.012, 2.1, 12, 6), steel, [0, 0.96, 0.09], [Math.PI / 2, 0, Math.PI / 2 - 1.05], 1, 0, "metal"],
		...[-1, 1].map((s) => tube([s * 0.2, 0.96, 0.21], [s * 0.225, 0.95, 0.09], 0.019, dark, "rubber")),
		[ring(0.085, 0.009, Math.PI * 2, 18, 5), steel, [0.045, 0.31, -0.08], [0, Math.PI / 2, 0], 1, 0, "metal"],
		tube([0.055, 0.395, -0.08], [0.055, 0.365, -0.52], 0.006, dark, "metal", 5),
		tube([0.055, 0.225, -0.08], [0.055, 0.315, -0.52], 0.006, dark, "metal", 5),
		tube([0.075, 0.31, -0.08], [0.075, 0.2, 0.04], 0.011, steel, "metal"),
		tube([-0.06, 0.31, -0.08], [-0.06, 0.42, -0.2], 0.011, steel, "metal"),
		[brick(0.09, 0.022, 0.055, 0.008), dark, [0.125, 0.2, 0.04], [0, 0, 0], 1, 0, "rubber"],
		[brick(0.09, 0.022, 0.055, 0.008), dark, [-0.11, 0.42, -0.2], [0, 0, 0], 1, 0, "rubber"],
		tube([-0.05, 0.33, -0.3], [-0.2, 0.015, -0.36], 0.01, steel, "metal"),
		// The tray on the rack, with this morning's bread.
		...[-0.07, 0.07].flatMap((x) => [tube([x, 0.76, -0.3], [x, 0.76, -0.86], 0.009, steel, "metal"), tube([x, 0.76, -0.78], [x * 0.6, 0.35, -0.54], 0.008, steel, "metal")]),
		[brick(0.52, 0.02, 0.62, 0.006), wood, [0, 0.785, -0.62], [0, 0, 0], 1, 0, "wood"],
		...[-1, 1].flatMap((s) => [[brick(0.02, 0.075, 0.62, 0.006), wood, [s * 0.26, 0.82, -0.62], [0, 0, 0], 1, 0, "wood"], [brick(0.52, 0.075, 0.02, 0.006), wood, [0, 0.82, -0.62 + s * 0.31], [0, 0, 0], 1, 0, "wood"]]),
		...[[-0.13, -0.77], [0.1, -0.79], [-0.12, -0.55], [0.12, -0.57], [0, -0.44], [-0.02, -0.68], [0.14, -0.68], [-0.14, -0.66]].map(([x, z], i) => loaf(x, 0.8 + (i > 4 ? 0.036 : 0) + (i % 3) * 0.004, z, i > 4 ? 0.12 : 0.03)),
		tube([0, 0.76, 0.37], [0, 0.78, 0.43], 0.008, steel, "metal"),
		[ball(0.042, 12, 8), steel, [0, 0.785, 0.44], [0, 0, 0], [1, 1, 0.8], 0, "metal"],
		[ball(0.034, 10, 7), "#ffe2b0", [0, 0.785, 0.468], [0, 0, 0], [1, 1, 0.7], 0.8, "glass"],
	];
});
