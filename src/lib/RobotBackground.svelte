<script>
	import { onMount } from "svelte";

	let canvas;
	let container;

	// A "robot" is drawn as a simple SVG-inspired canvas shape
	// They walk across the screen at different depths (parallax layers)
	onMount(() => {
		let W, H, dpr, raf;
		let isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
		let isVisible = true;
		let animating = true;

		const observer = new IntersectionObserver(([entry]) => {
			isVisible = entry.isIntersecting;
			if (isVisible && !animating) {
				animating = true;
				draw();
			}
		}, { threshold: 0.05 });
		if (container) observer.observe(container);

		const robots = Array.from({ length: 8 }, (_, i) => ({
			x: Math.random() * 1.5 - 0.25,
			y: 0.55 + Math.random() * 0.3,
			scale: 0.3 + Math.random() * 0.7,
			speed: (0.0003 + Math.random() * 0.0004) * (Math.random() > 0.5 ? 1 : -1),
			frame: Math.random() * Math.PI * 2,
			frameSpeed: 0.04 + Math.random() * 0.04,
			opacity: 0.06 + Math.random() * 0.1,
		}));

		function setup() {
			if (!canvas || !container) return;
			dpr = isMobile ? 1 : (window.devicePixelRatio || 1);
			W = container.clientWidth;
			H = container.clientHeight;
			canvas.width = W * dpr;
			canvas.height = H * dpr;
			canvas.style.width = W + "px";
			canvas.style.height = H + "px";
			canvas.getContext("2d").scale(dpr, dpr);
		}

		function drawRobot(ctx, cx, cy, scale, frame, alpha) {
			ctx.save();
			ctx.globalAlpha = alpha;
			ctx.translate(cx, cy);
			ctx.scale(scale, scale);

			const walking = Math.sin(frame);
			const walkArm = Math.sin(frame + Math.PI * 0.5) * 15;
			const walkLeg = Math.sin(frame) * 12;
			const walkY = Math.abs(Math.sin(frame)) * -3;

			// shadow
			ctx.beginPath();
			ctx.ellipse(0, 95 + walkY, 28 * scale, 6 * scale, 0, 0, Math.PI * 2);
			ctx.fillStyle = "rgba(0,0,0,0.3)";
			ctx.fill();

			// Body glow
			const bodyGrad = ctx.createLinearGradient(-20, -30, 20, 50);
			bodyGrad.addColorStop(0, "rgba(168, 85, 247, 0.9)");
			bodyGrad.addColorStop(1, "rgba(112, 0, 255, 0.6)");

			// Torso
			ctx.beginPath();
			ctx.roundRect(-20, -30 + walkY, 40, 55, 8);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			ctx.strokeStyle = "rgba(200, 130, 255, 0.5)";
			ctx.lineWidth = 1;
			ctx.stroke();

			// Chest panel
			ctx.beginPath();
			ctx.roundRect(-12, -15 + walkY, 24, 20, 4);
			ctx.fillStyle = "rgba(255, 0, 85, 0.3)";
			ctx.fill();
			ctx.strokeStyle = "rgba(255, 0, 85, 0.8)";
			ctx.lineWidth = 0.8;
			ctx.stroke();

			// Chest light
			ctx.beginPath();
			ctx.arc(0, -5 + walkY, 4, 0, Math.PI * 2);
			const lightGrad = ctx.createRadialGradient(0, -5 + walkY, 0, 0, -5 + walkY, 6);
			lightGrad.addColorStop(0, "rgba(255, 0, 85, 1)");
			lightGrad.addColorStop(1, "rgba(255, 0, 85, 0)");
			ctx.fillStyle = lightGrad;
			ctx.fill();

			// Head
			ctx.beginPath();
			ctx.roundRect(-16, -65 + walkY, 32, 32, 6);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			ctx.strokeStyle = "rgba(200, 130, 255, 0.6)";
			ctx.lineWidth = 1;
			ctx.stroke();

			// Eyes
			[-7, 7].forEach((eyeX) => {
				ctx.beginPath();
				ctx.ellipse(eyeX, -52 + walkY, 4, 3, 0, 0, Math.PI * 2);
				const eyeGrad = ctx.createRadialGradient(eyeX, -52 + walkY, 0, eyeX, -52 + walkY, 5);
				eyeGrad.addColorStop(0, "rgba(0, 210, 255, 1)");
				eyeGrad.addColorStop(1, "rgba(0, 210, 255, 0)");
				ctx.fillStyle = eyeGrad;
				ctx.fill();
			});

			// Neck
			ctx.beginPath();
			ctx.rect(-5, -35 + walkY, 10, 6);
			ctx.fillStyle = "rgba(100, 50, 150, 0.9)";
			ctx.fill();

			// Left arm
			ctx.save();
			ctx.translate(-20, -15 + walkY);
			ctx.rotate((walkArm * Math.PI) / 180);
			ctx.beginPath();
			ctx.roundRect(-6, 0, 10, 40, 5);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			// Hand
			ctx.beginPath();
			ctx.arc(-1, 42, 6, 0, Math.PI * 2);
			ctx.fillStyle = "rgba(168, 85, 247, 0.8)";
			ctx.fill();
			ctx.restore();

			// Right arm
			ctx.save();
			ctx.translate(20, -15 + walkY);
			ctx.rotate((-walkArm * Math.PI) / 180);
			ctx.beginPath();
			ctx.roundRect(-4, 0, 10, 40, 5);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			ctx.beginPath();
			ctx.arc(1, 42, 6, 0, Math.PI * 2);
			ctx.fillStyle = "rgba(168, 85, 247, 0.8)";
			ctx.fill();
			ctx.restore();

			// Legs
			ctx.save();
			ctx.translate(-10, 25 + walkY);
			ctx.rotate((walkLeg * Math.PI) / 180);
			ctx.beginPath();
			ctx.roundRect(-7, 0, 12, 40, 5);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			// Foot
			ctx.beginPath();
			ctx.roundRect(-9, 38, 18, 8, 3);
			ctx.fillStyle = "rgba(112, 0, 255, 0.9)";
			ctx.fill();
			ctx.restore();

			ctx.save();
			ctx.translate(10, 25 + walkY);
			ctx.rotate((-walkLeg * Math.PI) / 180);
			ctx.beginPath();
			ctx.roundRect(-5, 0, 12, 40, 5);
			ctx.fillStyle = bodyGrad;
			ctx.fill();
			ctx.beginPath();
			ctx.roundRect(-7, 38, 18, 8, 3);
			ctx.fillStyle = "rgba(112, 0, 255, 0.9)";
			ctx.fill();
			ctx.restore();

			ctx.restore();
		}

		function draw() {
			if (!canvas) return;
			if (!isVisible) {
				animating = false;
				return;
			}
			const ctx = canvas.getContext("2d");
			ctx.clearRect(0, 0, W, H);

			// Sort by y for depth (bigger y = in front)
			robots.sort((a, b) => a.y - b.y);

			robots.forEach((r) => {
				r.x += r.speed;
				r.frame += r.frameSpeed;
				if (r.x > 1.5) r.x = -0.5;
				if (r.x < -0.5) r.x = 1.5;

				const cx = r.x * W;
				const cy = r.y * H;
				drawRobot(ctx, cx, cy, r.scale * 0.6, r.frame, r.opacity);
			});

			raf = requestAnimationFrame(draw);
		}

		let resizeTimeout;
		function onResize() {
			clearTimeout(resizeTimeout);
			resizeTimeout = setTimeout(setup, 150);
		}

		setup();
		draw();
		window.addEventListener("resize", onResize);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", onResize);
			if (observer) observer.disconnect();
			clearTimeout(resizeTimeout);
		};
	});
</script>

<div class="robot-bg-wrapper" bind:this={container}>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.robot-bg-wrapper {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		filter: blur(1.5px);
		z-index: 1;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
