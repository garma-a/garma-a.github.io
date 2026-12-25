<script>
	import { onMount } from "svelte";
	import { calm } from "./motion.js";

	export let color1 = "rgba(255, 90, 31, 0.8)";
	export let color2 = "rgba(150, 164, 180, 0.8)";
	export let color3 = "rgba(150, 164, 180, 0.8)";
	export let nodeCount = 70;
	export let interactive = true;
	export let className = "";

	let canvas;
	let container;

	onMount(() => {
		let W, H, dpr, raf;
		let mouse = { x: -9999, y: -9999 };

		// Mobile detection — reduce work on constrained devices
		const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
		const actualNodeCount = isMobile ? Math.min(nodeCount, 25) : nodeCount;

		// IntersectionObserver state — pause animation when off-screen
		let isVisible = true;
		let animating = true;
		let observer = null;
		let resting = false;

		// Build nodes with potentially reduced count on mobile
		const nodes = Array.from({ length: actualNodeCount }, () => ({
			x: Math.random(),
			y: Math.random(),
			vx: (Math.random() - 0.5) * 0.0002,
			vy: (Math.random() - 0.5) * 0.0002,
			r: Math.random() * 1.8 + 0.8,
			pulse: Math.random() * Math.PI * 2,
			pulseSpeed: Math.random() * 0.02 + 0.01,
		}));

		function setup() {
			if (!canvas || !container) return;
			// Cap DPR on mobile to reduce pixel count (quarter the work)
			dpr = isMobile ? 1 : (window.devicePixelRatio || 1);
			W = container.clientWidth;
			H = container.clientHeight;
			canvas.width = W * dpr;
			canvas.height = H * dpr;
			canvas.style.width = W + "px";
			canvas.style.height = H + "px";
			canvas.getContext("2d").scale(dpr, dpr);
		}

		function hexToRgb(hex) {
			// handles rgba() format directly
			return hex;
		}

		// Parse a color palette from our CSS-string inputs
		const palette = [color1, color2, color3];

		function draw() {
			if (!canvas) return;

			// If off-screen, stop the animation loop to save CPU/GPU
			if (!isVisible) {
				animating = false;
				return;
			}

			const ctx = canvas.getContext("2d");
			ctx.clearRect(0, 0, W, H);

			// Update positions
			nodes.forEach((n) => {
				n.x += n.vx;
				n.y += n.vy;
				n.pulse += n.pulseSpeed;
				if (n.x < 0 || n.x > 1) n.vx *= -1;
				if (n.y < 0 || n.y > 1) n.vy *= -1;
				n.x = Math.max(0, Math.min(1, n.x));
				n.y = Math.max(0, Math.min(1, n.y));
			});

			const mx = mouse.x / W;
			const my = mouse.y / H;
			const maxDist = 0.28;
			const maxDistSq = maxDist * maxDist;

			// Draw connections — optimized with squared-distance early bailout
			for (let i = 0; i < nodes.length; i++) {
				for (let j = i + 1; j < nodes.length; j++) {
					const dx = nodes[i].x - nodes[j].x;
					const dy = nodes[i].y - nodes[j].y;
					const distSq = dx * dx + dy * dy;
					if (distSq > maxDistSq) continue;
					const dist = Math.sqrt(distSq);

					const alpha = (1 - dist / maxDist) * 0.5;
					// Check if near mouse
					const mdx = (nodes[i].x + nodes[j].x) / 2 - mx;
					const mdy = (nodes[i].y + nodes[j].y) / 2 - my;
					const mouseDist = Math.sqrt(mdx * mdx + mdy * mdy);
					const boost = interactive
						? Math.max(0, 1 - mouseDist / 0.15)
						: 0;

					const colorIdx = (i + j) % palette.length;
					const col = palette[colorIdx];

					// Gradient line
					const grd = ctx.createLinearGradient(
						nodes[i].x * W,
						nodes[i].y * H,
						nodes[j].x * W,
						nodes[j].y * H,
					);
					grd.addColorStop(
						0,
						col.replace(/[\d.]+\)$/, `${alpha + boost * 0.5})`),
					);
					grd.addColorStop(
						1,
						palette[(colorIdx + 1) % palette.length].replace(
							/[\d.]+\)$/,
							`${alpha + boost * 0.3})`,
						),
					);

					ctx.beginPath();
					ctx.moveTo(nodes[i].x * W, nodes[i].y * H);
					ctx.lineTo(nodes[j].x * W, nodes[j].y * H);
					ctx.strokeStyle = grd;
					ctx.lineWidth = 0.6 + boost * 1.5;
					ctx.stroke();

					// Signal pulse: a bright dot traveling from i to j
					// Skip on mobile — barely visible on small screens and costs draw calls
					if (!isMobile) {
						const t = (Date.now() * 0.0005 + i * 0.17 + j * 0.13) % 1;
						const px = nodes[i].x * W + (nodes[j].x - nodes[i].x) * W * t;
						const py = nodes[i].y * H + (nodes[j].y - nodes[i].y) * H * t;
						const pAlpha = alpha * 2 + boost;

						ctx.beginPath();
						ctx.arc(px, py, 1.2 + boost, 0, Math.PI * 2);
						ctx.fillStyle = col.replace(/[\d.]+\)$/, `${Math.min(1, pAlpha)})`);
						ctx.fill();
					}
				}
			}

			// Draw nodes
			nodes.forEach((n, i) => {
				const x = n.x * W;
				const y = n.y * H;
				const mdx = n.x - mx;
				const mdy = n.y - my;
				const mouseDist = Math.sqrt(mdx * mdx + mdy * mdy);
				const boost = interactive ? Math.max(0, 1 - mouseDist / 0.12) : 0;
				const pulseFactor = 0.5 + 0.5 * Math.sin(n.pulse);
				const r = n.r + boost * 4 + pulseFactor * 1.5;

				const col = palette[i % palette.length];

				// Glow — skip on mobile (radial gradients are expensive, barely visible on small screens)
				if (!isMobile && (boost > 0.1 || pulseFactor > 0.7)) {
					const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
					grd.addColorStop(
						0,
						col.replace(/[\d.]+\)$/, `${0.3 * (boost + pulseFactor * 0.5)})`),
					);
					grd.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
					ctx.beginPath();
					ctx.arc(x, y, r * 4, 0, Math.PI * 2);
					ctx.fillStyle = grd;
					ctx.fill();
				}

				ctx.beginPath();
				ctx.arc(x, y, r, 0, Math.PI * 2);
				ctx.fillStyle = col.replace(
					/[\d.]+\)$/,
					`${0.5 + boost * 0.5 + pulseFactor * 0.3})`,
				);
				ctx.fill();
			});

			// Calm mode: this one frame stays.
			if (resting) {
				animating = false;
				return;
			}
			raf = requestAnimationFrame(draw);
		}

		function onMouseMove(e) {
			const rect = canvas.getBoundingClientRect();
			mouse.x = e.clientX - rect.left;
			mouse.y = e.clientY - rect.top;
		}

		function onMouseLeave() {
			mouse.x = -9999;
			mouse.y = -9999;
		}

		// Debounced resize handler to avoid layout thrash
		let resizeTimer;
		function onResize() {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => {
				setup();
				if (resting) draw();
			}, 150);
		}

		setup();
		draw();

		// Rest while the visitor wants less motion, move again when they press play
		const stopListening = calm.subscribe((value) => {
			resting = value;
			if (!resting && !animating) {
				animating = true;
				draw();
			}
		});

		// Set up IntersectionObserver to pause off-screen instances
		if (container) {
			observer = new IntersectionObserver(([entry]) => {
				isVisible = entry.isIntersecting;
				if (isVisible && !animating) {
					animating = true;
					draw();
				}
			}, { threshold: 0.05 });
			observer.observe(container);
		}

		if (interactive) {
			canvas.addEventListener("mousemove", onMouseMove);
			canvas.addEventListener("mouseleave", onMouseLeave);
		}
		window.addEventListener("resize", onResize);

		return () => {
			stopListening();
			cancelAnimationFrame(raf);
			clearTimeout(resizeTimer);
			if (observer) observer.disconnect();
			if (interactive) {
				canvas.removeEventListener("mousemove", onMouseMove);
				canvas.removeEventListener("mouseleave", onMouseLeave);
			}
			window.removeEventListener("resize", onResize);
		};
	});
</script>

<div class="neural-bg-wrapper {className}" bind:this={container}>
	<canvas bind:this={canvas}></canvas>
	<slot />
</div>

<style>
	.neural-bg-wrapper {
		position: relative;
		width: 100%;
		height: 100%;
	}

	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		pointer-events: auto;
	}
</style>
