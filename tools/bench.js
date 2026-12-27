/* Workbench. bench.html?show=people&palette=garma&turn=0.6&high=1.6&far=7&at=1 shows tools/shows/people.js.
   A show is: export default (kit, scene) => (clock, dt) => {}. `turn`, `high`, `far`, `at` place the camera. phone=1 builds the light version. */
import { BoxGeometry, Color, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera, PlaneGeometry, PointLight, Scene, WebGLRenderer } from "three";
import * as air from "../src/lib/journey/air.js";
import { creatures } from "../src/lib/journey/creatures.js";
import { palettes } from "../src/lib/journey/palettes.js";
import { pictures } from "../src/lib/journey/pictures.js";
import { workshop } from "../src/lib/journey/worlds/mold.js";
import { fetchBox } from "../src/lib/journey/worlds/clay.js";
import { createScreen } from "../src/lib/journey/screen.js";

const ask = new URLSearchParams(location.search);
const number = (name, other) => Number(ask.get(name) ?? other);
const palette = palettes[ask.get("palette") ?? "garma"];
const canvas = document.querySelector("canvas");
const renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.toneMapping = NeutralToneMapping;
const scene = new Scene();
scene.fog = new Fog(palette.horizon, 12 + number("far", 7), 48 + number("far", 7));
scene.environment = air.studio(renderer).texture;
const sun = new DirectionalLight("#fff6ec", 1.5);
sun.position.set(-5, 9, 6);
const shade = new HemisphereLight(new Color(palette.horizon).lerp(new Color(palette.light), 0.55), palette.metal, 1.5);
const key = new PointLight(palette.light, 60, 28, 1.6);
key.position.set(1.5, 6.5, 7);
const phone = ask.get("phone") === "1";
const shop = workshop({ renderer, air: scene.fog.color, rich: !phone, phone });
const sky = air.sky(scene.fog.color, palette.sky, shop.shared);
sky.material.uniforms.moon.value.set(palette.moon);
sky.material.uniforms.land.value = palette.land;
sky.material.uniforms.day.value = palette.day;
scene.add(sun, shade, key, sky);
if (!phone) {
	renderer.shadowMap.enabled = true;
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.position.multiplyScalar(2.1);
	Object.assign(sun.shadow, { normalBias: 0.03, bias: -0.0004, intensity: 0.85, radius: 2.4 });
	Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 46 });
}
const { mesh: ground, ripples } = air.floor(palette.floor, scene.fog.color, new Color(palette.line), shop.shared);
ripples.wild.value = palette.land;
scene.add(ground);
const camera = new PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 160);
const [turn, high, far, at] = [number("turn", 0.5), number("high", 1.6), number("far", 7), number("at", 1)];
camera.position.set(Math.sin(turn) * far, high, Math.cos(turn) * far);
camera.lookAt(0, at, 0);
const paint = pictures(renderer, scene.fog.color);
const seeded = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
const kit = { shop, phone, rich: !phone, seeded, palette, color: new Color(), sheet: paint.sheet, foil: paint.foil, pointer: { x: 0, y: 0 }, cube: new BoxGeometry(1, 1, 1), accent: new Color(palette.line), hot: new Color(palette.line).multiplyScalar(1.35), second: new Color(palette.second), warm: new Color(palette.second), asleep: new Color(palette.metal), expired: new Color(palette.metal), ice: new Color(palette.light), flat: new PlaneGeometry(1, 1), glow: new MeshBasicMaterial({ color: palette.line }), metal: new MeshStandardMaterial({ color: palette.metal }), glass: new MeshStandardMaterial({ color: palette.glass, transparent: true, opacity: 0.2 }), dimLight: new MeshStandardMaterial({ vertexColors: true, color: "#85858f" }), ball: { x: 0, y: 0, z: 0, speed: 0 }, eye: camera.position };
kit.sign = creatures({ flat: new PlaneGeometry(1, 1), seeded }).sign;
kit.box = (parent, material, w, h, d, x, y, z) => { const mesh = new Mesh(kit.cube, material); mesh.scale.set(w, h, d); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
const dummy = new Object3D();
kit.stand = (x, y, z, turn = 0, size = 1) => { dummy.position.set(x, y, z); dummy.rotation.y = turn; dummy.scale.setScalar(size); dummy.updateMatrix(); return dummy.matrix; };
const group = new Group();
scene.add(group);
await Promise.all((ask.get("box") ?? "people,animals,things,vehicles").split(",").map((name) => fetchBox(name, `/static/models/${name}.bin?${Date.now()}`)));
const started = performance.now();
const { default: show } = await import(`./shows/${ask.get("show")}.js`);
let made = show(kit, group);
if (made?.next) for (let step = made.next(); ; step = made.next()) if (step.done) { made = step.value; break; }
const update = made ?? (() => {});
shop.settle(group);
const built = performance.now() - started;
const screen = createScreen({ renderer, scene, camera, phone, onSlow() {} });
screen.resize(innerWidth, innerHeight);
let [corners, calls] = [0, 0];
group.traverse((one) => {
	if (!one.isMesh) return;
	calls++;
	corners += (one.geometry.index?.count ?? one.geometry.attributes.position.count) * (one.isInstancedMesh ? one.count : 1);
});
console.log(`${ask.get("show")}: ${calls} draw calls, ${Math.round(corners / 3)} triangles, built in ${built.toFixed(0)} ms`);
let clock = number("clock", 2);
window.draw = (seconds = 0) => { for (let t = 0; t < seconds; t += 0.05) update((clock += 0.05), 0.05); shop.tick(clock); update((clock += 0.016), 0.016); screen.draw(0.016); };
window.draw(1);
if (!ask.get("still")) (function tick() { requestAnimationFrame(tick); window.draw(); })();
window.ready = true;
