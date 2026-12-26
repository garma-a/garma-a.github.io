import { BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";

/* A book the way a bookbinder makes one: two boards, a round spine between them, and a block of
   pages that is a little smaller, with a hollow edge, a headband and a ribbon. The front board
   opens, and a few loose pages follow it. */

const BOARD = 0.035;
const LIP = 0.035; // How far the boards reach over the pages.

/** Fine threads of cloth, for boards and spines. */
export const cloth = (kit, color) =>
	kit.sheet(128, 128, (pen, done) => {
		pen.fillStyle = color;
		pen.fillRect(0, 0, 128, 128);
		for (let i = 0; i < 128; i += 2) {
			pen.fillStyle = `rgba(255, 255, 255, ${0.03 + kit.seeded(i) * 0.07})`;
			pen.fillRect(i, 0, 1, 128);
			pen.fillStyle = `rgba(0, 0, 0, ${0.04 + kit.seeded(i * 3.1) * 0.1})`;
			pen.fillRect(0, i, 128, 1);
		}
		done();
	});

/** Hundreds of pages, seen from the side. */
export const edges = (kit) =>
	kit.sheet(128, 128, (pen, done) => {
		pen.fillStyle = "#f3e7cf";
		pen.fillRect(0, 0, 128, 128);
		for (let i = 0; i < 128; i++) {
			const dark = kit.seeded(i * 1.7);
			pen.fillStyle = `rgba(120, 88, 50, ${dark * dark * 0.42})`;
			pen.fillRect(i, 0, 1, 128);
		}
		done();
	});

/** The back of a book: an arc from one board to the other. u runs across it, v from the bottom up. */
function arc(thick, high, bulge, steps = 12) {
	const [positions, normals, uvs, index] = [[], [], [], []];
	for (let i = 0; i <= steps; i++) {
		const a = (i / steps - 0.5) * Math.PI;
		const [x, z] = [-Math.cos(a) * bulge, Math.sin(a) * (thick / 2)];
		const [nx, nz] = [-Math.cos(a) / bulge, Math.sin(a) / (thick / 2)];
		const size = Math.hypot(nx, nz);
		for (const v of [0, 1]) {
			positions.push(x, (v - 0.5) * high, z);
			normals.push(nx / size, 0, nz / size);
			uvs.push(i / steps, v);
		}
		if (i < steps) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
	geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
	geometry.setIndex(index);
	return geometry;
}

/** A block of pages whose open edge is a little hollow, like the edge of every sewn book. */
function pages(w, h, t) {
	const geometry = new BoxGeometry(w, h, t, 1, 1, 8);
	const { array } = geometry.attributes.position;
	for (let i = 0; i < array.length; i += 3) if (array[i] > 0) array[i] -= Math.cos((array[i + 2] / t) * Math.PI) * 0.035;
	geometry.computeVertexNormals();
	return geometry;
}

const wrap = (pen, text, x, y, width, line) => {
	let row = "";
	for (const word of text.split(" ")) {
		if (row && pen.measureText(`${row} ${word}`).width > width) {
			pen.fillText(row, x, y);
			y += line;
			row = word;
		} else row = row ? `${row} ${word}` : word;
	}
	pen.fillText(row, x, y);
	return y;
};

/**
 * @param {object} kit
 * @param {{ title: string, author: string, image: string, says: string, spine: string, ink: string }} entry
 * @param {{ high?: number, wide?: number, thick?: number }} size
 */
export function book(kit, { title, author, image, says, spine, ink }, { high = 1.7, wide = 1.2, thick = 0.3 }) {
	const body = new Group();
	const weave = cloth(kit, spine);
	const cover = new MeshStandardMaterial({ map: weave, roughness: 0.78, metalness: 0 });
	const edge = new MeshStandardMaterial({ map: edges(kit), roughness: 0.95, metalness: 0 });
	const paper = new MeshStandardMaterial({ color: "#f8efdc", roughness: 0.95, metalness: 0, side: DoubleSide });
	const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
		const mesh = new Mesh(geometry, material);
		mesh.position.set(x, y, z);
		parent.add(mesh);
		return mesh;
	};
	const flat = (parent, w, h, material, x, y, z, turn = 0) => {
		const mesh = add(parent, new PlaneGeometry(w, h), material, x, y, z);
		mesh.rotation.y = turn;
		return mesh;
	};
	const board = new BoxGeometry(wide, high, BOARD);
	const back = add(body, board, cover, wide / 2, 0, -(thick - BOARD) / 2);

	/* The spine: cloth with two gold lines, and the title from top to bottom. */
	const band = kit.sheet(160, 1024, (pen, done) => {
		pen.fillStyle = spine;
		pen.fillRect(0, 0, 160, 1024);
		// Round things are darker toward their sides.
		const round = pen.createLinearGradient(0, 0, 160, 0);
		for (const [at, dark] of [[0, 0.42], [0.3, 0], [0.7, 0], [1, 0.42]]) round.addColorStop(at, `rgba(0, 0, 0, ${dark})`);
		pen.fillStyle = round;
		pen.fillRect(0, 0, 160, 1024);
		pen.fillStyle = ink;
		for (const y of [52, 66, 944, 958]) pen.fillRect(0, y, 160, 5);
		pen.translate(80, 512);
		pen.rotate(Math.PI / 2);
		pen.textAlign = "center";
		pen.textBaseline = "middle";
		let px = 78;
		do pen.font = `600 ${(px -= 2)}px "Space Grotesk", system-ui, sans-serif`;
		while (pen.measureText(title).width > 800);
		pen.fillText(title, 0, 4);
		pen.setTransform(1, 0, 0, 1, 0, 0);
		done();
	});
	add(body, arc(thick, high, thick * 0.3), new MeshStandardMaterial({ map: band, roughness: 0.62, metalness: 0, side: DoubleSide }));

	/* The pages. The top and the open edge show how many there are. */
	const [w, h, t] = [wide - LIP * 1.4, high - LIP * 2, thick - BOARD * 2];
	const block = add(body, pages(w, h, t), [edge, edge, edge, edge, paper, paper], w / 2, 0, 0);
	// The lines on the top and at the bottom run along the spine, not across it.
	const { uv } = block.geometry.attributes;
	const { normal } = block.geometry.attributes;
	for (let i = 0; i < uv.count; i++) if (Math.abs(normal.getY(i)) > 0.9) uv.setXY(i, uv.getY(i), uv.getX(i));
	const thread = new CylinderGeometry(0.02, 0.02, t * 0.95, 8);
	const silk = new MeshStandardMaterial({ color: ink, roughness: 0.6 });
	for (const y of [h / 2, -h / 2]) add(body, thread, silk, 0.012, y, 0).rotation.x = Math.PI / 2;
	flat(body, 0.045, 0.24, new MeshStandardMaterial({ color: "#c8302c", roughness: 0.6, side: DoubleSide }), wide * 0.42, -high / 2 - 0.07, 0.02).rotation.z = 0.08;

	/* What it says inside. */
	const message = kit.sheet(640, 900, (pen, done) => {
		pen.fillStyle = "#fbf3e1";
		pen.fillRect(0, 0, 640, 900);
		const fold = pen.createLinearGradient(0, 0, 150, 0);
		fold.addColorStop(0, "rgba(96, 66, 30, 0.42)");
		fold.addColorStop(1, "rgba(96, 66, 30, 0)");
		pen.fillStyle = fold;
		pen.fillRect(0, 0, 150, 900);
		pen.fillStyle = "#2c2118";
		pen.font = '600 58px "Space Grotesk", system-ui, sans-serif';
		const y = wrap(pen, title, 84, 150, 480, 66);
		pen.fillStyle = "#8a7355";
		pen.font = '500 32px "Space Grotesk", system-ui, sans-serif';
		pen.fillText(author, 84, y + 58);
		pen.fillRect(84, y + 96, 90, 4);
		pen.fillStyle = "#4a3b2b";
		pen.font = '500 40px "Space Grotesk", system-ui, sans-serif';
		wrap(pen, says, 84, y + 178, 470, 56);
		done();
	});
	flat(body, w, h, new MeshBasicMaterial({ map: message, color: "#ece6dc" }), w / 2, 0, t / 2 + 0.004);

	/* The front board and the loose pages turn around the edge of the spine. */
	const hinge = (z) => {
		const joint = new Group();
		joint.position.set(0, 0, z);
		body.add(joint);
		return joint;
	};
	const lid = hinge((thick - BOARD) / 2);
	const front = add(lid, board, cover, wide / 2, 0, 0);
	const face = new MeshStandardMaterial({ map: weave, roughness: 0.42, metalness: 0, envMapIntensity: 0.8 });
	const picture = flat(lid, wide - 0.004, high - 0.004, face, wide / 2, 0, BOARD / 2 + 0.002);
	// Where the board bends, there is a groove.
	flat(lid, 0.035, high, new MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.3, depthWrite: false }), 0.06, 0, BOARD / 2 + 0.004);
	flat(lid, w, h, paper, w / 2, 0, -BOARD / 2 - 0.002, Math.PI);
	const loose = [0, 1, 2].map((i) => {
		const joint = hinge(t / 2 + 0.006 + i * 0.002);
		flat(joint, w - 0.01, h - 0.01, paper, w / 2, 0, 0);
		return joint;
	});

	kit.lazy(() =>
		kit.texture(image, kit.phone ? 300 : 560, (texture) => {
			texture.repeat.y = -1;
			texture.offset.y = 1;
			face.map = texture;
			face.needsUpdate = true;
		})
	);

	return {
		body,
		targets: [front, back, block, picture],
		/** 0 is closed, 1 is wide open. */
		open(part) {
			lid.rotation.y = -part * 2.72;
			loose.forEach((joint, i) => (joint.rotation.y = -Math.max(0, part * 1.25 - 0.25) * (2.5 - i * 0.16)));
		},
	};
}
