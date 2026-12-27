/* Photographs. Needs the dev server of the workbench: npx vite --config tools/vite.config.js
   node tools/shoot.cjs out.jpg 1400x800 "show=people&turn=0.5&far=8" ["show=people&turn=2.6" ...]   (several views become out-0.jpg, out-1.jpg ...)
   For the website itself: npm run build && npx vite preview --port 4173, then
   node tools/shoot.cjs out.jpg 1440x810 "/#pupzy@0.125" ["/#home@0.5" ...]   (the stop, and how far through it, 0 to 1; hide=1 in front hides the cards: "hide=1/#pupzy@0.125") */
let chromium;
for (const name of ["playwright", "playwright-core", "/tmp/node_modules/playwright-core"]) try { chromium ??= require(name).chromium; } catch {}
const fs = require("fs");
const [, , out, size, ...views] = process.argv;
const [width, height] = size.split("x").map(Number);
(async () => {
	const binary = ["/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => fs.existsSync(path));
	const browser = await chromium.launch({ executablePath: process.env.CHROME ?? binary, args: process.env.SOFT ? ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] : ["--use-angle=gl", "--ignore-gpu-blocklist", "--enable-gpu"] });
	const phone = width < 760;
	const page = await (await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone })).newPage();
	page.on("console", (m) => !/GL Driver|ERR_|KHR|Clock/.test(m.text()) && console.log(m.text().slice(0, 400)));
	page.on("pageerror", (e) => console.log("ERROR", e.message));
	const nameOf = (i) => (views.length > 1 ? out.replace(/(\.\w+)$/, `-${i}$1`) : out);
	let open = false;
	for (const [i, view] of views.entries()) {
		if (!view.includes("/#")) {
			await page.goto(`http://localhost:4180/tools/bench.html?still=1&${view}${phone ? "&phone=1" : ""}`);
			await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
			// People and photographed things come a little later.
			await page.waitForLoadState("networkidle");
			await page.evaluate(() => window.draw());
		} else {
			const [hide, id, part = "0.5"] = view.split(/\/#|@/);
			if (!open) {
				await page.addInitScript(() => sessionStorage.setItem("detail", "0"));
				await page.goto("http://localhost:4173/");
				await page.waitForFunction(() => performance.getEntriesByName("The whole road is built").length, null, { timeout: 120000 });
				open = true;
			}
			if (hide) await page.addStyleTag({ content: ".pane{visibility:hidden!important}" });
			await page.evaluate(([id, part]) => {
				const stop = document.querySelector(`[data-stop=${id}]`);
				scrollTo({ top: stop.getBoundingClientRect().top + scrollY + (stop.offsetHeight - innerHeight) * part, behavior: "instant" });
			}, [id, Number(part)]);
			await page.waitForTimeout(2600);
		}
		await page.screenshot({ path: nameOf(i), type: "jpeg", quality: 88 });
		console.log("saved", nameOf(i));
	}
	await browser.close();
})();
