/* How smooth is the ride on this computer? Needs the built site: npm run build && npx vite preview --port 4173, then
   node tools/speed.cjs [1440x810] [/]   (the site picks its quality level by itself, detail=0 in front keeps the best one: node tools/speed.cjs 1440x810 / 0) */
let chromium;
for (const name of ["playwright", "playwright-core", "/tmp/node_modules/playwright-core"]) try { chromium ??= require(name).chromium; } catch {}
const fs = require("fs");
const [, , size = "1440x810", path = "/", detail] = process.argv;
const [width, height] = size.split("x").map(Number);
(async () => {
	const binary = process.env.CHROME ?? ["/usr/bin/google-chrome", "/usr/bin/chromium"].find((one) => fs.existsSync(one));
	const browser = await chromium.launch({ executablePath: binary, headless: !process.env.SHOW, args: ["--use-angle=gl", "--ignore-gpu-blocklist", "--enable-gpu"] });
	const phone = width < 760;
	const page = await (await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2.6 : 1.25 })).newPage();
	page.on("pageerror", (e) => console.log("ERROR", e.message));
	if (detail) await page.addInitScript((level) => sessionStorage.setItem("detail", level), detail);
	await page.goto("http://localhost:4173" + path);
	await page.waitForSelector(".journey.ready", { state: "attached", timeout: 60000 });
	console.log("drawn by", await page.evaluate(() => {
		const gl = document.createElement("canvas").getContext("webgl2");
		return gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
	}));
	for (const pass of ["while it is still being built", "second ride", "third ride"]) {
		const answer = await page.evaluate(async () => {
			const total = document.documentElement.scrollHeight - innerHeight;
			const frames = [];
			const slow = [];
			await new Promise((done) => {
				const start = performance.now();
				let last = start;
				const frame = (now) => {
					const t = Math.min(1, (now - start) / 12000);
					frames.push(now - last);
					if (now - last > 34) slow.push(`${Math.round(now - last)}ms at ${(t * 100).toFixed(0)}%`);
					last = now;
					scrollTo({ top: total * t, behavior: "instant" });
					t < 1 ? requestAnimationFrame(frame) : done();
				};
				requestAnimationFrame(frame);
			});
			frames.shift();
			const sorted = [...frames].sort((a, b) => a - b);
			const at = (part) => sorted[Math.floor(sorted.length * part)].toFixed(1);
			return { frames: frames.length, middle: at(0.5), "9 of 10 below": at(0.9), "99 of 100 below": at(0.99), worst: sorted.at(-1).toFixed(0), slow: slow.slice(0, 12).join(", "), level: sessionStorage.getItem("detail") };
		});
		console.log(pass, JSON.stringify(answer));
	}
	await browser.close();
})();
