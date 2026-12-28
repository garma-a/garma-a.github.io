/* Draws static/scans/shops.webp with the browser, because it knows how Arabic letters join. See README.md.
   node draw.cjs <folder with @fontsource packages> <static/scans> */
const { chromium } = require("playwright");
const sharp = require("sharp");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const [, , fonts, out] = process.argv;
const FONTS = [["Lalezar", "lalezar", 400], ["Cairo", "cairo", 800], ["Aref Ruqaa", "aref-ruqaa", 700], ["El Messiri", "el-messiri", 700], ["Rakkas", "rakkas", 400], ["Changa", "changa", 800], ["Lemonada", "lemonada", 700]];
const face = (name, file, weight) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(file).toString("base64")})}`;

(async () => {
	const browser = await chromium.launch();
	const page = await browser.newPage();
	const css = [
		...FONTS.map(([name, id, weight]) => face(name, join(fonts, id, "files", `${id}-arabic-${weight}-normal.woff2`), weight)),
		face("Barlow Condensed", join(__dirname, "../../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2"), 600),
	].join("");
	const uses = [...FONTS, ["Barlow Condensed", "", 600]].map(([name, , weight]) => `<p style="font:${weight} 20px '${name}'">ا A</p>`).join("");
	await page.setContent(`<style>${css}</style>${uses}`);
	await page.addScriptTag({ path: join(__dirname, "sheet.js") });
	const [colours, mask] = (await page.evaluate(() => window.sheet())).map((url) => Buffer.from(url.split(",")[1], "base64"));
	await browser.close();
	const [ink, shine] = await Promise.all([sharp(colours).removeAlpha().raw().toBuffer(), sharp(mask).extractChannel(0).raw().toBuffer()]);
	const all = Buffer.alloc(shine.length * 4);
	shine.forEach((a, i) => {
		ink.copy(all, i * 4, i * 3, i * 3 + 3);
		all[i * 4 + 3] = a;
	});
	const { data: whole } = await sharp(all, { raw: { width: 2048, height: 2048, channels: 4 } }).png().toBuffer({ resolveWithObject: true });
	for (const [size, quality, path] of [[2048, 66, "shops.webp"], [1024, 58, "small/shops.webp"]]) {
		const { size: bytes } = await sharp(whole).resize(size, size, { kernel: "lanczos3" }).webp({ quality, alphaQuality: 60, effort: 6, exact: true }).toFile(join(out, path));
		console.log(path, Math.round(bytes / 1024), "KB");
	}
})();
