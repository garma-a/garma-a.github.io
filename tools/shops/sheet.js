/* Draws the one picture that every shop of the road shares: signs, what stands behind the glass, posters,
   cloth and a few surfaces. Runs in the browser, see draw.cjs. The names are invented. Alpha says how much
   something shines in the evening: 255 not at all, 128 as bright as a light box. */

const SIZE = 2048;
let seed = 7;
const luck = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const between = (a, b) => a + (b - a) * luck();
const pick = (list) => list[Math.floor(luck() * list.length)];

function board(w, h) {
	const canvas = new OffscreenCanvas(w, h);
	return [canvas, canvas.getContext("2d")];
}
const fade = (g, x0, y0, x1, y1, stops) => {
	const way = g.createLinearGradient(x0, y0, x1, y1);
	stops.forEach(([at, ink]) => way.addColorStop(at, ink));
	return way;
};
const fill = (g, ink, x, y, w, h) => {
	g.fillStyle = ink;
	g.fillRect(x, y, w, h);
};

/** Dust, runs of rain and scratches. Nothing in a street is clean. */
function wear(g, w, h, amount, rust = "90,60,40") {
	for (let i = 0; i < w * h * 0.0009 * amount; i++) {
		g.fillStyle = `rgba(${pick(["30,26,22", rust, "210,200,185"])},${between(0.04, 0.2)})`;
		g.beginPath();
		g.ellipse(luck() * w, luck() * h, between(0.5, 3.5), between(0.5, 2.5), luck() * 3, 0, 7);
		g.fill();
	}
	for (let i = 0; i < (w / 14) * amount; i++) {
		const [x, y, long] = [luck() * w, luck() < 0.6 ? 0 : luck() * h * 0.5, between(0.2, 1) * h];
		fill(g, fade(g, 0, y, 0, y + long, [[0, `rgba(${rust},${between(0.05, 0.22)})`], [1, `rgba(${rust},0)`]]), x, y, between(1, 5), long);
	}
	fill(g, fade(g, 0, h * 0.7, 0, h, [[0, "rgba(70,56,40,0)"], [1, `rgba(70,56,40,${0.3 * amount})`]]), 0, h * 0.7, w, h * 0.3);
}

const SIGNS = [
	{ ar: "بقالة الوادي", en: "WADI GROCERY", back: "#0f6b3f", ink: "#fff3c4", line: "#f2b81e", font: "Lalezar" },
	{ ar: "صيدلية الندى", en: "NADA PHARMACY", back: "#f4f6f2", ink: "#0d7d4b", line: "#0d7d4b", font: "Cairo", cross: true },
	{ ar: "مخبز السنابل", en: "SANABEL BAKERY", back: "#7a2f1d", ink: "#ffe1a8", line: "#e09a3e", font: "Aref Ruqaa" },
	{ ar: "مكتبة القلم", en: "EL QALAM BOOKS", back: "#1c3557", ink: "#f3ead6", line: "#c9a45a", font: "El Messiri" },
	{ ar: "قهوة الركن", en: "CORNER COFFEE", back: "#2b211b", ink: "#f0d9b0", line: "#b97a3c", font: "Rakkas" },
	{ ar: "موبايل زون", en: "MOBILE ZONE", back: "#c21f2e", ink: "#ffffff", line: "#ffd23c", font: "Changa" },
	{ ar: "عصير القصب", en: "FRESH JUICE", back: "#e8b21c", ink: "#1d5a2a", line: "#c8321e", font: "Lemonada" },
	{ ar: "ورشة الأمل", en: "BIKES & REPAIR", back: "#2f3a44", ink: "#f4c430", line: "#8a97a3", font: "Lalezar" },
];
function sign({ ar, en, back, ink, line, font, cross }) {
	const [canvas, g] = board(512, 128);
	fill(g, back, 0, 0, 512, 128);
	// Four tubes behind the plastic.
	for (const x of [70, 194, 318, 442]) {
		const spot = g.createRadialGradient(x, 64, 4, x, 64, 110);
		spot.addColorStop(0, "rgba(255,250,230,0.3)");
		spot.addColorStop(1, "rgba(0,0,0,0.16)");
		fill(g, spot, x - 64, 0, 128, 128);
	}
	fill(g, line, 0, 112, 512, 5);
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.fillStyle = ink;
	g.shadowColor = "rgba(0,0,0,0.35)";
	g.shadowOffsetY = 2;
	let size = 66;
	const wide = cross ? 380 : 460;
	do g.font = `${font === "Cairo" || font === "Changa" ? 800 : 700} ${--size}px "${font}"`;
	while (g.measureText(ar).width > wide);
	const x = cross ? 296 : 256;
	g.fillText(ar, x, 48);
	g.font = '600 22px "Barlow Condensed"';
	g.letterSpacing = "7px";
	g.fillText(en, x, 94);
	g.shadowColor = "transparent";
	if (cross) {
		fill(g, ink, 50, 22, 26, 78);
		fill(g, ink, 24, 48, 78, 26);
	}
	wear(g, 512, 128, 1);
	fill(g, "rgba(20,18,16,0.6)", 0, 0, 512, 2);
	return [canvas, 128];
}

const INKS = ["#c8372d", "#e0a21f", "#2c6fb0", "#2f8a4e", "#f1ede2", "#7a3b86", "#e27a2c", "#1d2f5a", "#d9d2bf", "#8c1f2b"];
/** One thing on a shelf, standing on `y`. */
const GOODS = {
	box(g, x, y, h) {
		const w = between(0.5, 0.9) * h;
		const ink = pick(INKS);
		fill(g, ink, x, y - h, w, h);
		fill(g, pick(INKS), x + w * 0.14, y - h * between(0.6, 0.85), w * 0.72, h * between(0.16, 0.34));
		fill(g, "rgba(255,255,255,0.7)", x + w * 0.2, y - h * 0.25, w * 0.5, 2);
		fill(g, fade(g, x, 0, x + w, 0, [[0, "rgba(255,255,255,0.16)"], [1, "rgba(0,0,0,0.32)"]]), x, y - h, w, h);
		return w;
	},
	bottle(g, x, y, h) {
		const w = h * 0.32;
		g.fillStyle = pick(["#2c5a2a", "#7a1c1c", "#c9882a", "#3a2a1c", "#9fc3cf", "#d9551f"]);
		g.beginPath();
		g.roundRect(x, y - h * 0.68, w, h * 0.68, w * 0.2);
		g.roundRect(x + w * 0.32, y - h * 0.94, w * 0.36, h * 0.4, 2);
		g.fill();
		fill(g, pick(INKS), x + w * 0.3, y - h, w * 0.4, h * 0.08);
		fill(g, pick(["#f3eddc", "#e8c43a", "#d43a2c", "#2d63a8"]), x, y - h * 0.46, w, h * 0.24);
		fill(g, "rgba(255,255,255,0.4)", x + w * 0.16, y - h * 0.62, w * 0.12, h * 0.56);
		return w;
	},
	can(g, x, y, h) {
		const [w, high] = [h * 0.42, h * 0.62];
		fill(g, pick(INKS), x, y - high, w, high);
		fill(g, "rgba(240,236,224,0.8)", x, y - high * 0.6, w, high * 0.24);
		fill(g, "#c9ccd0", x, y - high, w, 2);
		fill(g, fade(g, x, 0, x + w, 0, [[0, "rgba(0,0,0,0.4)"], [0.35, "rgba(255,255,255,0.32)"], [1, "rgba(0,0,0,0.45)"]]), x, y - high, w, high);
		return w;
	},
	bag(g, x, y, h) {
		const w = h * 0.74;
		g.fillStyle = pick(["#d8312a", "#f0b71c", "#1f7a42", "#275fae", "#e6712a", "#8c2f7a"]);
		g.beginPath();
		g.moveTo(x + 2, y);
		g.lineTo(x + w - 2, y);
		g.quadraticCurveTo(x + w + 2, y - h * 0.5, x + w - 2, y - h);
		g.lineTo(x + 2, y - h);
		g.quadraticCurveTo(x - 2, y - h * 0.5, x + 2, y);
		g.fill();
		g.fillStyle = "rgba(255,246,220,0.9)";
		g.beginPath();
		g.ellipse(x + w / 2, y - h * 0.55, w * 0.32, h * 0.16, -0.15, 0, 7);
		g.fill();
		fill(g, fade(g, x, 0, x + w, 0, [[0, "rgba(255,255,255,0.3)"], [0.5, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.3)"]]), x, y - h, w, h);
		return w;
	},
	book(g, x, y, h) {
		const [w, high] = [between(6, 15), h * between(0.72, 1)];
		fill(g, pick(["#7a2a24", "#24405e", "#3e5a3a", "#b08a4a", "#e4dac4", "#4a2c4c", "#1d1d22", "#a4552c", "#c9b27a"]), x, y - high, w, high);
		fill(g, "rgba(240,214,140,0.75)", x + 1.5, y - high * 0.84, w - 3, 2);
		fill(g, "rgba(240,214,140,0.5)", x + w * 0.3, y - high * 0.68, w * 0.36, high * 0.36);
		fill(g, fade(g, x, 0, x + w, 0, [[0, "rgba(255,255,255,0.2)"], [1, "rgba(0,0,0,0.4)"]]), x, y - high, w, high);
		return w - 0.6;
	},
	phone(g, x, y, h) {
		const [w, high] = [h * 0.44, h * 0.82];
		g.fillStyle = "#0c0d10";
		g.beginPath();
		g.roundRect(x, y - high, w, high, 4);
		g.fill();
		fill(g, fade(g, x, y - high, x + w, y, [[0, pick(["#3d7be0", "#e05a8a", "#35b08c", "#f0a03a"])], [1, "#10152c"]]), x + 2, y - high + 3, w - 4, high - 6);
		return w + between(8, 18);
	},
	loaf(g, x, y, h) {
		const w = h * between(0.9, 1.5);
		const round = g.createRadialGradient(x + w * 0.45, y - h * 0.44, 2, x + w * 0.5, y - h * 0.2, w * 0.62);
		round.addColorStop(0, "#f0c27a");
		round.addColorStop(0.6, "#b8742e");
		round.addColorStop(1, "#6b3a14");
		g.fillStyle = round;
		g.beginPath();
		g.ellipse(x + w / 2, y - h * 0.24, w / 2, h * 0.26, 0, 0, 7);
		g.fill();
		g.strokeStyle = "rgba(255,228,170,0.6)";
		g.lineWidth = 2;
		for (const at of [0.32, 0.5, 0.68]) {
			g.beginPath();
			g.moveTo(x + w * at - 4, y - h * 0.36);
			g.lineTo(x + w * at + 4, y - h * 0.2);
			g.stroke();
		}
		return w + 2;
	},
	fruit(g, x, y, h) {
		const ink = pick([["#f7a13a", "#c25c10"], ["#e04a3a", "#8c1a18"], ["#b9d052", "#5f7d1c"], ["#ffd54a", "#c08a10"]]);
		const w = h * between(1.4, 2.4);
		for (let row = 0; row < 3; row++) for (let at = row * 6; at < w - row * 6 - 8; at += 12) {
			const [cx, cy] = [x + at + 7, y - 7 - row * 10];
			const round = g.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, 8);
			round.addColorStop(0, ink[0]);
			round.addColorStop(1, ink[1]);
			g.fillStyle = round;
			g.beginPath();
			g.arc(cx, cy, 7, 0, 7);
			g.fill();
		}
		return w + 6;
	},
	tyre(g, x, y, h) {
		const r = h * 0.5;
		g.lineWidth = r * 0.2;
		g.strokeStyle = "#17181a";
		g.beginPath();
		g.arc(x + r, y - r, r * 0.86, 0, 7);
		g.stroke();
		g.lineWidth = 1;
		g.strokeStyle = "#a9adb2";
		for (let i = 0; i < 18; i++) {
			g.beginPath();
			g.moveTo(x + r, y - r);
			g.lineTo(x + r + Math.cos(i / 2.86) * r * 0.76, y - r + Math.sin(i / 2.86) * r * 0.76);
			g.stroke();
		}
		return h * 0.8;
	},
};

/** What one sees through a shop window. `rows` says what is on every shelf, from the top to the counter. */
const ROOMS = [
	{ back: "#8a7a5c", shelf: "#d9cdb0", light: "255,236,196", rows: ["bag", "can box", "bottle can", "box bag", "fruit"] },
	{ back: "#cfe0da", shelf: "#f4f8f5", light: "232,250,255", rows: ["box", "box bottle", "box", "bottle box", "box"] },
	{ back: "#6a4426", shelf: "#a87844", light: "255,212,146", rows: ["loaf", "loaf", "loaf", "loaf"] },
	{ back: "#4a3526", shelf: "#8a6238", light: "255,222,170", rows: ["book", "book", "book", "book", "box book"] },
	{ back: "#3c2a20", shelf: "#7a5230", light: "255,204,138", rows: ["bottle", "can bottle", "can", "loaf"] },
	{ back: "#28303c", shelf: "#dfe6ec", light: "214,232,255", rows: ["phone", "box", "phone", "phone box"] },
	{ back: "#5c7a34", shelf: "#e4e0c8", light: "255,244,190", rows: ["bottle", "fruit", "bottle fruit", "fruit"] },
	{ back: "#353a40", shelf: "#6d747c", light: "255,226,180", rows: ["box can", "tyre", "box", "tyre"] },
];
function room({ back, shelf, light, rows }) {
	const [w, h] = [512, 448];
	const [canvas, g] = board(w, h);
	fill(g, back, 0, 0, w, h);
	fill(g, fade(g, 0, 0, 0, h, [[0, `rgba(${light},0.34)`], [0.4, "rgba(0,0,0,0.05)"], [1, "rgba(0,0,0,0.5)"]]), 0, 0, w, h);
	const step = (h - 44) / rows.length;
	rows.forEach((kinds, row) => {
		const y = 40 + (row + 1) * step - 6;
		fill(g, fade(g, 0, y - step, 0, y, [[0, "rgba(0,0,0,0.44)"], [0.4, "rgba(0,0,0,0.1)"], [1, "rgba(0,0,0,0)"]]), 0, y - step, w, step);
		for (let x = between(2, 10); x < w - 14; ) {
			const kind = pick(kinds.split(" "));
			// Shops put the same things next to each other.
			const [start, many] = [seed, kind === "book" ? 1 : Math.ceil(between(1, 5))];
			for (let i = 0; i < many && x < w - 14; i++) {
				if (kind !== "loaf") seed = start;
				x += GOODS[kind](g, x, y, step * (kind === "loaf" ? 0.86 : 0.76)) + 1;
			}
			if (many > 1) for (let i = 0; i < 9; i++) luck();
			if (luck() < 0.16) x += between(6, 26);
		}
		fill(g, shelf, 0, y, w, 6);
		fill(g, "rgba(0,0,0,0.5)", 0, y + 6, w, 4);
		// Little cards with prices.
		for (let x = between(10, 40); x < w; x += between(38, 90)) fill(g, pick(["#fff6d8", "#ffe14a", "#fff"]), x, y - 1, 15, 8);
	});
	// Lamps under the ceiling, and what they do to the room.
	for (const x of [130, 382]) {
		fill(g, `rgb(${light})`, x - 66, 14, 132, 7);
		const spot = g.createRadialGradient(x, 18, 4, x, 90, 260);
		spot.addColorStop(0, `rgba(${light},0.5)`);
		spot.addColorStop(1, `rgba(${light},0)`);
		g.globalCompositeOperation = "soft-light";
		fill(g, spot, 0, 0, w, h);
		g.globalCompositeOperation = "source-over";
	}
	fill(g, fade(g, 0, 0, w, 0, [[0, "rgba(0,0,0,0.55)"], [0.14, "rgba(0,0,0,0)"], [0.86, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.55)"]]), 0, 0, w, h);
	// It stands a few metres behind the glass, so it is not perfectly sharp.
	const [soft, s] = board(w, h);
	s.filter = "blur(0.7px)";
	s.drawImage(canvas, 0, 0);
	return [soft, 150];
}

const POSTERS = [
	{ back: "#e23a2e", ink: "#fff7d6", big: "خصم", small: "50%", foot: "SALE" },
	{ back: "#f3e3bd", ink: "#3b2415", big: "شاي", small: "كشري", foot: "TEA" },
	{ back: "#12405c", ink: "#ffd76a", big: "حفلة", small: "الجمعة", foot: "LIVE MUSIC" },
	{ back: "#f0eee6", ink: "#b3261c", big: "مطلوب", small: "عامل", foot: "JOB" },
	{ back: "#1f6e4c", ink: "#f8f3df", big: "مانجو", small: "طازة", foot: "MANGO" },
	{ back: "#eac435", ink: "#23252a", big: "للإيجار", small: "شقة", foot: "FOR RENT" },
	{ back: "#efe7d6", ink: "#1b3a6b", big: "دروس", small: "برمجة", foot: "LEARN TO CODE" },
	{ back: "#2a2c33", ink: "#ff9f43", big: "سينما", small: "الليلة", foot: "CINEMA" },
];
function poster({ back, ink, big, small, foot }) {
	const [w, h] = [256, 384];
	const [canvas, g] = board(w, h);
	fill(g, back, 0, 0, w, h);
	g.strokeStyle = ink;
	g.lineWidth = 5;
	g.strokeRect(14, 14, w - 28, h - 28);
	g.fillStyle = ink;
	g.textAlign = "center";
	g.textBaseline = "middle";
	let size = 110;
	do g.font = `400 ${--size}px Lalezar`;
	while (g.measureText(big).width > w - 56);
	g.fillText(big, w / 2, 122);
	g.font = "800 58px Cairo";
	g.fillText(small, w / 2, 222);
	fill(g, ink, 40, 280, w - 80, 4);
	g.font = '600 30px "Barlow Condensed"';
	g.letterSpacing = "3px";
	g.fillText(foot, w / 2, 322);
	// Folds, torn corners and rain.
	for (const y of [h / 3, (h * 2) / 3]) fill(g, fade(g, 0, y - 6, 0, y + 6, [[0, "rgba(0,0,0,0)"], [0.5, "rgba(0,0,0,0.2)"], [0.55, "rgba(255,255,255,0.2)"], [1, "rgba(255,255,255,0)"]]), 0, y - 6, w, 12);
	wear(g, w, h, 1.4, "60,50,40");
	g.fillStyle = "#8f8576";
	for (const [x, y] of [[0, 0], [w, 0], [w, h]]) {
		if (luck() < 0.35) continue;
		g.beginPath();
		g.moveTo(x, y);
		g.lineTo(x + (x ? -1 : 1) * between(16, 58), y);
		g.lineTo(x, y + (y ? -1 : 1) * between(16, 58));
		g.fill();
	}
	return [canvas, 255];
}

const CLOTHS = [["#b3372c", "#e9dfca"], ["#27603f", "#e6ddc6"], ["#264a77", "#e4dccb"], ["#b98a2e", "#6d2f1f"]];
function cloth([one, other]) {
	const [w, h] = [512, 256];
	const [canvas, g] = board(w, h);
	for (let i = 0; i < 8; i++) fill(g, i % 2 ? one : other, (i * w) / 8, 0, w / 8 + 1, h);
	for (let y = 0; y < h; y += 2) fill(g, `rgba(0,0,0,${between(0, 0.07)})`, 0, y, w, 1);
	for (let x = 0; x < w; x += 2) fill(g, `rgba(255,255,255,${between(0, 0.05)})`, x, 0, 1, h);
	// Years of sun and dust, most of it at the seams.
	fill(g, fade(g, 0, 0, 0, h, [[0, "rgba(60,50,38,0.4)"], [0.3, "rgba(90,78,60,0.12)"], [0.8, "rgba(90,78,60,0.2)"], [1, "rgba(50,40,30,0.5)"]]), 0, 0, w, h);
	for (let i = 0; i < 9; i++) fill(g, "rgba(30,24,18,0.3)", (i * w) / 8 - 1, 0, 2, h);
	wear(g, w, h, 1.6, "60,48,34");
	return [canvas, 255];
}

/** Plain surfaces: what the frames of the shops are made of. */
const PLAIN = [
	(g, w, h) => {
		// Tiles below a window.
		fill(g, "#6f6a60", 0, 0, w, h);
		for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) {
			const tone = between(-14, 14);
			fill(g, `rgb(${188 + tone},${178 + tone},${158 + tone})`, x + 1, y + 1, 30, 30);
			fill(g, "rgba(255,255,255,0.2)", x + 2, y + 2, 28, 2);
		}
	},
	(g, w, h) => {
		// Dark painted steel.
		fill(g, "#2d3136", 0, 0, w, h);
		for (let i = 0; i < 240; i++) fill(g, `rgba(${pick(["150,96,58", "180,184,188", "10,10,12"])},${between(0.05, 0.3)})`, luck() * w, luck() * h, between(1, 14), between(1, 3));
	},
	(g, w, h) => {
		// Wood with old varnish.
		fill(g, "#6b4426", 0, 0, w, h);
		for (let x = 0; x < w; x += 1) fill(g, `rgba(${luck() < 0.5 ? "30,16,8" : "190,132,80"},${between(0, 0.2)})`, x, 0, between(1, 3), h);
		for (let x = 0; x < w; x += 64) fill(g, "rgba(15,8,4,0.7)", x, 0, 3, h);
	},
	(g, w, h) => {
		// Concrete with stains.
		fill(g, "#9a9184", 0, 0, w, h);
		for (let i = 0; i < 900; i++) {
			g.fillStyle = `rgba(${pick(["60,54,46", "200,192,178"])},${between(0.02, 0.1)})`;
			g.beginPath();
			g.arc(luck() * w, luck() * h, between(1, 16), 0, 7);
			g.fill();
		}
	},
];
function plain(draw) {
	const [canvas, g] = board(256, 256);
	draw(g, 256, 256);
	wear(g, 256, 256, 1);
	return [canvas, 255];
}

/** What lies on the ground. Around it there is nothing, so these keep their own holes. */
const LITTER = [
	(g) => {
		// Dry leaves.
		for (let i = 0; i < 46; i++) {
			const [far, way] = [Math.sqrt(luck()) * 104, luck() * 7];
			g.save();
			g.translate(128 + Math.cos(way) * far, 128 + Math.sin(way) * far * 0.8);
			g.rotate(luck() * 7);
			const long = between(9, 19);
			g.fillStyle = pick(["#8a5a26", "#a8752f", "#6e4a22", "#b98d44", "#5c4a28", "#7d7434"]);
			g.beginPath();
			g.moveTo(-long, 0);
			g.quadraticCurveTo(0, -long * 0.62, long, 0);
			g.quadraticCurveTo(0, long * 0.62, -long, 0);
			g.fill();
			g.fillStyle = "rgba(40,24,10,0.6)";
			g.fillRect(-long, -0.6, long * 2.2, 1.2);
			g.restore();
		}
	},
	(g) => {
		// A page of a newspaper, a bill and a flat cup.
		const page = (x, y, w, h, turn, ink) => {
			g.save();
			g.translate(x, y);
			g.rotate(turn);
			g.fillStyle = "#d8d0bc";
			g.beginPath();
			g.moveTo(-w / 2, -h / 2);
			g.lineTo(w / 2 - 12, -h / 2 + 5);
			g.lineTo(w / 2, h / 2 - 9);
			g.lineTo(-w / 2 + 7, h / 2);
			g.fill();
			g.fillStyle = ink;
			g.fillRect(-w / 2 + 14, -h / 2 + 14, w * 0.6, 9);
			for (let line = 32; line < h - 14; line += 6) for (const col of [0, 1, 2]) g.fillRect(-w / 2 + 14 + (col * (w - 30)) / 3, -h / 2 + line, (w - 48) / 3, 2.4);
			g.fillStyle = "rgba(90,84,70,0.45)";
			g.fillRect(-w / 2 + 14, 0, w * 0.32, h * 0.26);
			g.restore();
		};
		page(96, 104, 128, 158, 0.5, "#2b2a28");
		page(186, 176, 76, 98, -0.7, "#7c2a22");
		g.fillStyle = "#b8432f";
		g.beginPath();
		g.ellipse(196, 62, 22, 14, 0.6, 0, 7);
		g.fill();
		g.fillStyle = "#efe8d6";
		g.beginPath();
		g.ellipse(208, 70, 9, 13, 0.6, 0, 7);
		g.fill();
	},
	(g) => {
		// Grass that found a crack. It stands upright.
		for (let i = 0; i < 90; i++) {
			const x = 128 + (luck() + luck() - 1) * 84;
			const [high, lean] = [between(50, 224) * (1 - Math.abs(x - 128) / 170), (x - 128) * 0.7 + between(-34, 34)];
			g.strokeStyle = pick(["#5f7434", "#77893d", "#4b5e2a", "#94964a", "#a8a05c"]);
			g.lineWidth = between(2.4, 5);
			g.lineCap = "round";
			g.beginPath();
			g.moveTo(x, 256);
			g.quadraticCurveTo(x + lean * 0.2, 256 - high * 0.6, x + lean, 256 - high);
			g.stroke();
		}
	},
	(g) => {
		// Crumbs of stone and plaster.
		for (let i = 0; i < 130; i++) {
			const [far, way, size] = [Math.sqrt(luck()) * 118, luck() * 7, between(1.5, 9) * between(0.5, 1.3)];
			const [x, y] = [128 + Math.cos(way) * far, 128 + Math.sin(way) * far];
			const dark = between(90, 172);
			for (const [dx, tone] of [[1.6, 40], [0, dark]]) {
				g.fillStyle = `rgb(${tone},${tone * 0.95},${tone * 0.87})`;
				g.beginPath();
				for (let k = 0; k < 5; k++) g.lineTo(x + dx + Math.cos(k * 1.26 + i) * size, y + dx + Math.sin(k * 1.26 + i) * size * 0.8);
				g.fill();
			}
		}
	},
];

/** Everything on one sheet. The places are the ones in src/lib/journey/worlds/city/shops.js. */
window.sheet = async () => {
	await document.fonts.ready;
	const [canvas, g] = board(SIZE, SIZE);
	const alpha = new Uint8Array(SIZE * SIZE).fill(255);
	const lay = ([picture, shine], x, y) => {
		g.drawImage(picture, x, y);
		for (let row = y; row < y + picture.height; row++) alpha.fill(shine, row * SIZE + x, row * SIZE + x + picture.width);
	};
	SIGNS.forEach((one, i) => lay(sign(one), (i % 4) * 512, Math.floor(i / 4) * 128));
	ROOMS.forEach((one, i) => lay(room(one), (i % 4) * 512, 256 + Math.floor(i / 4) * 448));
	POSTERS.forEach((one, i) => lay(poster(one), i * 256, 1152));
	CLOTHS.forEach((one, i) => lay(cloth(one), i * 512, 1536));
	PLAIN.forEach((one, i) => lay(plain(one), i * 256, 1792));
	LITTER.forEach((draw, i) => {
		const [picture, p] = board(256, 256);
		draw(p);
		const [x, y] = [1024 + i * 256, 1792];
		const { data } = p.getImageData(0, 0, 256, 256);
		// The colour goes on under the holes, so that no dark edge shows from afar.
		const [ground, u] = board(256, 256);
		fill(u, ["#7a5a2c", "#cfc7b3", "#6b7a38", "#8a857a"][i], 0, 0, 256, 256);
		u.drawImage(picture, 0, 0);
		g.drawImage(ground, x, y);
		for (let k = 0; k < 256 * 256; k++) alpha[(y + (k >> 8)) * SIZE + x + (k & 255)] = data[k * 4 + 3];
	});
	const url = (blob) => new Promise((done) => Object.assign(new FileReader(), { onload: (e) => done(e.target.result) }).readAsDataURL(blob));
	const [mask, m] = board(SIZE, SIZE);
	const grey = m.createImageData(SIZE, SIZE);
	alpha.forEach((a, i) => grey.data.set([a, a, a, 255], i * 4));
	m.putImageData(grey, 0, 0);
	return Promise.all([canvas, mask].map(async (one) => url(await one.convertToBlob({ type: "image/png" }))));
};
