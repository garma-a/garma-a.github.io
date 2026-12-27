/* What is on the road, and which models it is made of. `corners` is how many triangles computers and phones get. */
const leaf = (x, z, turn, size) => ({ model: "plant.floor-02", only: /leaves/, x, y: 0.04, z, turn, size });
const soil = (x, turn) => ({ model: "plant.floor-02", only: /dirt/, x, y: -0.09, turn, size: 1.5 });

/* Houses come from a kit of doors, windows and walls, every piece three metres wide and high. */
const DEEP = 5.5;
const bay = (x, y, wall, ...more) => [`wall_${wall}`, ...more].map((piece) => ({ model: "modular_urban_apartments_facade", piece, x, y, z: 0 }));
/** The ground floor, and what stands on it. `up` holds one list of bays for every floor, from the bottom to the top. */
function house(ground, up) {
	const wide = ground.length * 3;
	const at = (i) => (i + 1) * 3 - wide / 2;
	const high = (up.length + 1) * 3;
	const parts = ground.flatMap((kind, i) => ({
		door: () => bay(at(i), 0, "door_centered_large_01", "door_centered_large_01", "dado_door_centered_large_01"),
		back: () => bay(at(i), 0, "door_offset_small_01", "door_offset_small_01", "dado_door_offset_small_01"),
		large: () => bay(at(i), 0, "window_centered_large_02", "window_centered_large_02", "base_standard_01"),
		double: () => bay(at(i), 0, "window_centered_double_02", "window_centered_double_02", "base_standard_01"),
	})[kind]());
	up.forEach((bays, floor) => bays.forEach((kind, i) => {
		const top = floor === up.length - 1;
		const name = `window_${kind}_0${kind.startsWith("offset") ? (top ? 5 : 3) : top ? 3 : 2}`;
		parts.push(...bay(at(i), (floor + 1) * 3, name, name));
	}));
	const line = (piece, y, list = ground) => list.forEach((_, i) => parts.push({ model: "modular_urban_apartments_facade", piece, x: at(i), y }));
	for (let floor = 1; floor <= up.length; floor++) line("cornice_standard_standard_01", floor * 3 - 0.1);
	line("crown_standard_standard_01", high);
	const wall = (x, z, right) => {
		for (let y = 0; y < high; y += 3) parts.push({ panel: [[x, y, z], right, [0, 3, 0]], sheet: "plaster" });
	};
	for (const [x, z, right] of [[wide / 2, 0, [0, 0, -DEEP / 2]], [wide / 2, -DEEP / 2, [0, 0, -DEEP / 2]], [-wide / 2, -DEEP, [0, 0, DEEP / 2]], [-wide / 2, -DEEP / 2, [0, 0, DEEP / 2]]]) wall(x, z, right);
	// A low wall around the roof.
	for (const x of [-wide / 2, wide / 2]) for (const way of [1, -1]) parts.push({ panel: [[x, high, way * x > 0 ? 0 : -DEEP], [0, 0, way * x > 0 ? -DEEP : DEEP], [0, 0.75, 0]], sheet: "plaster" });
	parts.push({ panel: [[-wide / 2, high, 0], [wide, 0, 0], [0, 0, -DEEP]], sheet: "plaster" });
	return { parts, sheets: ["objects", "plaster", "trim_01", "trim_02"], pale: ["plaster", "trim_01"], kinds: { plaster: 1, trim_01: 1, glass: 2 }, fine: 1024, size: 2048, wide, high: high + 0.75, deep: DEEP };
}

/* What stands around in a street. All of it shares one sheet of sixteen pictures, so a new thing costs only its shape. */
const STREET = [
	"rollershutter_window_01", "exterior_aircon_unit_01", "fire_hydrant", "metal_trash_can",
	"metal_trash_can_rust", "utility_box_02", "modular_electricity_poles_pieces", "modular_electricity_poles",
	"security_light", "trashbag", "cardboard_box_01", "concrete_road_barrier",
	"plastic_monobloc_chair_01", "old_tyre", "barrel_03", "wooden_crate_02",
];
const stands = (parts, corners, more) => ({ parts: [parts].flat(), sheets: STREET, strict: true, size: 2048, sheet: "shutter", corners, ...more });

export const THINGS = {
	shutter: stands({ model: "rollershutter_window_01", only: /window_01$/ }, [552, 552], { sheet: undefined, quality: [72, 58] }),
	// Behind the fan it is dark.
	cooler: stands([{ model: "exterior_aircon_unit", only: /unit$/, x: 0.5, y: 0.32, z: 0.22 }, { panel: [[-0.37, 0.44, 0.08], [0.64, 0, 0], [0, 0.48, 0]], sheet: "old_tyre" }], [1500, 700]),
	hydrant: stands({ model: "fire_hydrant", only: /^(?!.*aged)/, x: 0.3 }, [1800, 800]),
	bin: stands({ model: "metal_trash_can", only: /^(?!.*rust)/, x: -0.5 }, [1500, 420]),
	oldbin: stands({ model: "metal_trash_can", only: /rust/, x: 0.5 }, [1500, 420]),
	cabinet: stands({ model: "utility_box_02" }, [1200, 640]),
	pole: stands({ model: "modular_electricity_poles", only: /^preset_02/, whole: /pole$/, x: 4.5 }, [4200, 800], { fine: 4096 }),
	walllight: stands({ model: "security_light" }, [900, 260], { kinds: { bulb: 3, glass: 3 } }),
	rubbish: stands({ model: "trashbag" }, [900, 300]),
	box: stands({ model: "cardboard_box_01", y: 0 }, [900, 220]),
	barrier: stands({ model: "concrete_road_barrier" }, [1200, 260]),
	chair: stands({ model: "plastic_monobloc_chair_01" }, [1500, 480]),
	tyre: stands({ model: "old_tyre", y: 0.3 }, [900, 260]),
	drum: stands({ model: "barrel_03" }, [700, 420]),
	crate: stands({ model: "wooden_crate_02" }, [900, 240]),
	flats: { ...house(["large", "door"], [["centered_double", "centered_large"], ["centered_double", "centered_large"], ["centered_double", "centered_large"]]), corners: [9000], flat: true },
	corner: { ...house(["double", "back", "large"], [["centered_large", "centered_small", "centered_large"], ["centered_large", "centered_small", "centered_large"], ["centered_large", "centered_small", "centered_large"], ["centered_large", "centered_small", "centered_large"]]), corners: [12500], sheet: "flats", flat: true },
	narrow: { ...house(["door"], [["centered_double"], ["centered_large"], ["centered_large"], ["centered_double"]]), corners: [6000], sheet: "flats", flat: true },
	lantern: { parts: [{ model: "street_lamp_01" }], kinds: { glass: 3, bulb: 3 }, corners: [2600, 1200], fine: 7000 },
	covered: { parts: [{ model: "covered_car" }], corners: [4200, 2400] },
	tree: { parts: [{ model: "street_tree", keep: [1, 0.3] }], kinds: { leaves: 4 }, corners: [2600, 700], weld: true, fine: 3000 },
	bench: { parts: [{ model: "bench.painted" }], corners: [630, 200] },
	pot: { parts: [{ model: "plant.floor-02" }], corners: [3600, 900] },
	rubber: { parts: [{ model: "plant.floor-tall" }], corners: [3600, 1500], prune: true },
	cafe: { parts: [{ model: "outdoor.table-set" }], corners: [3000, 700] },
	sofa: { parts: [{ model: "sofa.two-seat" }], corners: [2400, 600] },
	planter: { parts: [{ model: "planter.box-long" }, leaf(-0.34, 0.02, 0.4, 1), leaf(0.02, -0.02, 2.3, 1.1), leaf(0.36, 0.02, 4.1, 0.95), soil(-0.33, 0), soil(0, 1), soil(0.33, 2)], corners: [5200, 1500], size: 1024 },
};
