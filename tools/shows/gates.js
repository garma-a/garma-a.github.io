import { gate } from "../../src/lib/journey/gates.js";
/* An entrance and the lamps behind it: kind=gantry, ring, arch, plus, house, pixel, temple or street. */
export default (kit, group) => gate(kit, group, () => ({ x: 0, y: 0, turn: 0 }), { kind: new URLSearchParams(location.search).get("kind") ?? "gantry", from: 0, count: 3, name: "Name of the stop" });
