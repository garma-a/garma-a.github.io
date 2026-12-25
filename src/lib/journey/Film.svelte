<script>
	/* The same flight as the live scene, filmed frame by frame. It follows the scroll in
	   browsers that cannot draw 3D. */
	import { base } from "$app/paths";
	import { onMount } from "svelte";
	import { marksOf } from "./film.js";

	/** The scrolling element whose `[data-stop]` children are the stops. */
	export let root;

	let canvas;

	onMount(() => {
		const pen = canvas.getContext("2d");
		const frames = [];
		let marks = marksOf(root, canvas.clientHeight);
		const count = marks.at(-1).frame + 1;
		let smooth = null;
		let drawn = -1;
		let handle = 0;
		let gone = false;

		function measure() {
			canvas.width = canvas.clientWidth;
			canvas.height = canvas.clientHeight;
			marks = marksOf(root, canvas.clientHeight);
			drawn = -1;
		}

		// Where the scroll is, counted in frames.
		function wanted() {
			const y = -root.getBoundingClientRect().top;
			let i = 0;
			while (i < marks.length - 2 && y > marks[i + 1].y) i++;
			const [from, to] = [marks[i], marks[i + 1]];
			const part = Math.min(1, Math.max(0, (y - from.y) / (to.y - from.y)));
			return from.frame + part * (to.frame - from.frame);
		}

		function draw() {
			handle = requestAnimationFrame(draw);
			const goal = wanted();
			smooth = smooth === null ? goal : smooth + (goal - smooth) * 0.14;
			let n = Math.round(smooth);
			// Until everything has loaded, the nearest frame that is here will do.
			for (let d = 0; d < count && !frames[n]; d++) {
				if (frames[Math.round(smooth) - d]) n = Math.round(smooth) - d;
				else if (frames[Math.round(smooth) + d]) n = Math.round(smooth) + d;
			}
			if (n === drawn || !frames[n]) return;
			drawn = n;
			const { width, height } = canvas;
			const scale = Math.max(width / frames[n].width, height / frames[n].height);
			const w = frames[n].width * scale;
			const h = frames[n].height * scale;
			pen.drawImage(frames[n], (width - w) / 2, (height - h) / 2, w, h);
		}

		// Coarse frames first, so the whole flight moves early and gets smoother as it loads.
		async function load() {
			const order = [];
			for (const step of [8, 4, 2, 1]) {
				for (let n = 0; n < count; n += step) if (!order.includes(n)) order.push(n);
			}
			const next = async () => {
				while (order.length && !gone) {
					const n = order.shift();
					const image = new Image();
					image.src = `${base}/imgs/journey/film/${String(n).padStart(3, "0")}.webp`;
					await image.decode().then(
						() => (frames[n] = image),
						() => {}
					);
				}
			};
			await Promise.all([next(), next(), next(), next(), next(), next()]);
		}

		measure();
		load();
		const resize = new ResizeObserver(measure);
		resize.observe(canvas);
		resize.observe(root);
		const visible = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(handle);
			if (entry.isIntersecting) handle = requestAnimationFrame(draw);
		});
		visible.observe(root);
		return () => {
			gone = true;
			cancelAnimationFrame(handle);
			resize.disconnect();
			visible.disconnect();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
