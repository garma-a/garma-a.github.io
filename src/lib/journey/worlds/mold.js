import {
	BoxGeometry,
	CapsuleGeometry,
	Color,
	ConeGeometry,
	CylinderGeometry,
	Euler,
	ExtrudeGeometry,
	Float32BufferAttribute,
	Group,
	InstancedMesh,
	LatheGeometry,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Object3D,
	Quaternion,
	Shape,
	SphereGeometry,
	TorusGeometry,
	Vector2,
	Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

/* Props are cast from many small shapes into one geometry with painted corners, so a whole
   doghouse costs one draw call, and forty trees cost the same as one. */

export const ball = (r, w = 16, h = 12) => new SphereGeometry(r, w, h);
export const dome = (r) => new SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
export const brick = (w, h, d, r = Math.min(w, h, d) * 0.18) => (r < 0.012 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, r));
export const post = (top, bottom, h, sides = 16, open = false) => new CylinderGeometry(top, bottom, h, sides, 1, open);
export const cone = (r, h, sides = 16) => new ConeGeometry(r, h, sides);
export const ring = (r, tube, arc = Math.PI * 2, sides = 28, around = 8) => new TorusGeometry(r, tube, around, sides, arc);
export const pill = (r, length, sides = 12) => new CapsuleGeometry(r, length, Math.round(sides * 0.4), sides);
export const lathe = (points, sides = 22) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), sides);
export function cut(shape, depth, bevel = 0.05, steps = 10) {
	const geometry = new ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: steps, bevelEnabled: bevel > 0 });
	geometry.translate(0, 0, -depth / 2);
	return geometry;
}

/** A shape blown up like a balloon. */
export function puff(shape, depth, bevel, steps = 14) {
	const geometry = new ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 7, curveSegments: steps });
	geometry.translate(0, 0, -depth / 2);
	return toCreasedNormals(geometry, 1);
}

/** A rounded rectangle to cut out: eyes, tags, screens. */
export function plateShape(w, h, r) {
	const s = new Shape();
	const [x, y] = [w / 2, h / 2];
	s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
	s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y);
	s.quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
	return s;
}

export function crossShape(size, arm = size * 0.34) {
	const s = new Shape();
	const points = [[-arm, size], [arm, size], [arm, arm], [size, arm], [size, -arm], [arm, -arm], [arm, -size], [-arm, -size], [-arm, -arm], [-size, -arm], [-size, arm], [-arm, arm]];
	points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
	s.closePath();
	return s;
}

export function heartShape(size) {
	const k = size;
	const s = new Shape();
	s.moveTo(0, -k);
	s.bezierCurveTo(-0.35 * k, -0.62 * k, -1.1 * k, -0.2 * k, -1.02 * k, 0.38 * k);
	s.bezierCurveTo(-0.95 * k, 0.92 * k, -0.25 * k, 1.02 * k, 0, 0.5 * k);
	s.bezierCurveTo(0.25 * k, 1.02 * k, 0.95 * k, 0.92 * k, 1.02 * k, 0.38 * k);
	s.bezierCurveTo(1.1 * k, -0.2 * k, 0.35 * k, -0.62 * k, 0, -k);
	return s;
}

export function starShape(size, points = 5) {
	const s = new Shape();
	for (let i = 0; i < points * 2; i++) {
		const r = i % 2 ? size * 0.48 : size;
		const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
		if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	s.closePath();
	return s;
}

const matrix = new Matrix4();
const place = new Vector3();
const size = new Vector3();
const turn = new Euler();
const spin = new Quaternion();
const tint = new Color();

/**
 * @param {[geometry: BufferGeometry, color: string, at?: number[], turn?: number[], scale?: number | number[], glow?: number][]} parts
 *   A part with `glow` shines by itself, that many times brighter than its colour.
 */
export function mold(parts) {
	const piles = { matte: [], glow: [] };
	for (const [source, color, at = [0, 0, 0], angles = [0, 0, 0], scale = 1, glow = 0] of parts) {
		const geometry = source.index ? source.toNonIndexed() : source.clone();
		geometry.deleteAttribute("uv");
		size.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
		geometry.applyMatrix4(matrix.compose(place.set(...at), spin.setFromEuler(turn.set(...angles)), size));
		tint.set(color);
		if (glow) tint.multiplyScalar(glow);
		const count = geometry.attributes.position.count;
		const paint = new Float32Array(count * 3);
		for (let i = 0; i < count; i++) tint.toArray(paint, i * 3);
		geometry.setAttribute("color", new Float32BufferAttribute(paint, 3));
		piles[glow ? "glow" : "matte"].push(geometry);
		source.dispose();
	}
	const melt = (pile) => {
		if (!pile.length) return null;
		const whole = mergeGeometries(pile);
		pile.forEach((g) => g.dispose());
		return whole;
	};
	return { matte: melt(piles.matte), glow: melt(piles.glow) };
}

/** Materials and ways to place molds. One workshop per scene, so everything shares two materials. */
export function workshop() {
	const paint = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.08, envMapIntensity: 1.5 });
	const light = new MeshBasicMaterial({ vertexColors: true });

	const meshes = ({ matte, glow }, make) => [matte && make(matte, paint), glow && make(glow, light)].filter(Boolean);

	const dummy = new Object3D();
	return {
		paint,
		light,
		/** One prop that can move on its own. */
		put(parent, cast, x = 0, y = 0, z = 0, angle = 0, scale = 1) {
			const prop = new Group();
			prop.add(...meshes(cast, (geometry, material) => new Mesh(geometry, material)));
			prop.position.set(x, y, z);
			prop.rotation.y = angle;
			prop.scale.setScalar(scale);
			parent.add(prop);
			return prop;
		},
		/** Many copies of one prop. A spot is { x, y, z, rx, ry, rz, s, color }. */
		plant(parent, cast, spots) {
			if (!spots.length) return { move() {}, done() {} };
			const all = meshes(cast, (geometry, material) => {
				const mesh = new InstancedMesh(geometry, material, spots.length);
				parent.add(mesh);
				return mesh;
			});
			const move = (i, spot) => {
				dummy.position.set(spot.x, spot.y ?? 0, spot.z);
				dummy.rotation.set(spot.rx ?? 0, spot.ry ?? 0, spot.rz ?? 0);
				dummy.scale.setScalar(spot.s ?? 1);
				dummy.updateMatrix();
				all.forEach((mesh) => mesh.setMatrixAt(i, dummy.matrix));
			};
			spots.forEach((spot, i) => {
				move(i, spot);
				if (spot.color) all[0].setColorAt(i, tint.set(spot.color));
			});
			all.forEach((mesh) => mesh.computeBoundingSphere());
			return {
				spots,
				/** Moving copies leave the sphere they were planted in, so they are never culled one by one. */
				move(i, spot) {
					move(i, spot);
				},
				done() {
					all.forEach((mesh) => {
						mesh.frustumCulled = false;
						mesh.instanceMatrix.needsUpdate = true;
					});
				},
			};
		},
	};
}
