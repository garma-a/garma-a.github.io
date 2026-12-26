import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, SRGBColorSpace } from "three";

const rounded = (r, c) =>
	new Shape()
		.moveTo(c - r, -r)
		.lineTo(r - c, -r)
		.quadraticCurveTo(r, -r, r, c - r)
		.lineTo(r, r - c)
		.quadraticCurveTo(r, r, r - c, r)
		.lineTo(c - r, r)
		.quadraticCurveTo(-r, r, -r, r - c)
		.lineTo(-r, c - r)
		.quadraticCurveTo(-r, -r, c - r, -r);

/** The people of the machine: glass boxes with a light on top, a name and two eyes. */
export function creatures({ cube, flat, eyeWhite, seeded, pointer }) {
	const eyeShape = new ShapeGeometry(rounded(0.15, 0.13), 6);
	const barShape = new BoxGeometry(0.5, 0.03, 0.06);

	/** A name painted on glass. */
	function sign(text, wide) {
		const sheet = document.createElement("canvas");
		sheet.width = 512;
		sheet.height = 112;
		const ink = sheet.getContext("2d");
		ink.textAlign = "center";
		ink.textBaseline = "middle";
		ink.fillStyle = "#ffffff";
		let size = 84;
		do ink.font = `600 ${(size -= 4)}px "Space Grotesk", system-ui, sans-serif`;
		while (ink.measureText(text).width > 480);
		ink.fillText(text, 256, 60);
		const texture = new CanvasTexture(sheet);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 4;
		const mesh = new Mesh(flat, new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
		mesh.scale.set(wide, (wide * 112) / 512, 1);
		mesh.renderOrder = 2;
		return mesh;
	}

	/** `step` is the height of the block it stands on. The first argument is what the place wears. */
	function creature({ metal, darkMetal, glass, asleep }, parent, name, x, z, height, base = 0, step = 0) {
		const body = new Group();
		parent.add(body);
		body.position.set(x, base + step, z);
		if (step) {
			const plinth = new Mesh(cube, darkMetal);
			plinth.scale.set(1.45, step, 1.45);
			plinth.position.set(x, base + step / 2, z);
			parent.add(plinth);
		}
		const core = new Mesh(cube, metal);
		core.scale.set(0.95, height * 0.82, 0.95);
		core.position.y = height * 0.44;
		const shell = new Mesh(cube, glass);
		shell.scale.set(1.35, height, 1.35);
		shell.position.y = height / 2;
		const label = sign(name, 1.18);
		label.position.set(0, 0.24, 0.69);
		const bar = new Mesh(barShape, new MeshBasicMaterial({ color: asleep }));
		bar.position.set(0, height * 0.86, 0);
		const eyes = [-1, 1].map((side) => {
			const eye = new Mesh(eyeShape, eyeWhite);
			eye.userData.side = side;
			body.add(eye);
			return eye;
		});
		body.add(core, shell, label, bar);
		return {
			body, shell, bar, eyes, height,
			x, ground: base + step, seed: seeded(z + x),
			open: 0, duck: 0, mood: 0, fear: 0, joy: 0, up: 0, speed: 0, squash: 0, lit: 0, awake: false,
		};
	}

	function hop(c, force) {
		if (c.up === 0) c.speed = force;
	}

	/** `clock` runs on, `ease` turns a speed into the part of the way to go in this frame. */
	function move(c, dt, ease, clock) {
		if (c.speed || c.up) {
			c.speed -= 15 * dt;
			c.up += c.speed * dt;
			if (c.up <= 0) {
				c.squash = Math.min(0.3, -c.speed * 0.06);
				c.up = c.speed = 0;
			}
		}
		c.squash *= Math.exp(-dt * 9);
		c.mood = Math.max(0, c.mood - dt / 3.5);
		c.fear = Math.max(0, c.fear - dt);
		c.joy = Math.max(0, c.joy - dt);
		c.body.position.x = c.x + (c.fear > 0 ? Math.sin(clock * 55) * Math.min(0.06, c.fear * 0.05) : 0);
		c.open += ((c.awake ? 1 : 0) - c.open) * ease(c.awake ? 12 : 3);
		c.body.position.y = c.ground + c.up;
		c.duck += ((c.hiding ? 0.88 : 0) - c.duck) * ease(8);
		c.body.scale.set(1 + c.squash * 0.5, (1 - c.squash) * (1 - c.duck), 1 + c.squash * 0.5);

		const blinking = (clock + c.seed * 9) % (3.5 + c.seed * 2) < 0.12;
		const cross = c.mood > 0 ? 1 : 0;
		const wide = c.fear > 0 ? 1.45 : 1;
		const breath = c.open < 0.1 ? Math.sin(clock * 1.6 + c.seed * 6) * 0.012 : 0;
		for (const eye of c.eyes) {
			const side = eye.userData.side;
			eye.scale.set(0.62 * wide, blinking ? 0.1 : Math.max(0.1, c.open * (cross ? 0.55 : c.joy > 0 ? 0.4 : 1.05) * wide), 1);
			eye.rotation.z = cross * side * 0.32;
			eye.position.set(side * 0.2 + (pointer.sx * 0.16 + (c.look ?? 0) * 0.12) * c.open, c.height - 0.46 - pointer.sy * 0.12 * c.open + breath, 0.69);
		}
	}

	return { creature, move, hop, sign, eyeShape, barShape };
}
