<script>
	import { onMount } from "svelte";
	import {
		Scene,
		FogExp2,
		PerspectiveCamera,
		WebGLRenderer,
		BufferGeometry,
		BufferAttribute,
		Color,
		CanvasTexture,
		PointsMaterial,
		Points,
		IcosahedronGeometry,
		MeshBasicMaterial,
		Mesh,
		Clock,
		AdditiveBlending
	} from "three";

	let container;

	onMount(() => {
		if (!container) return;

		// Mobile & accessibility detection
		const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Scene Setup
		const scene = new Scene();
		// Deep space/cyberpunk dark background fog
		scene.fog = new FogExp2(0x0a0520, 0.0015);

		// Camera Setup
		const camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 3000);
		camera.position.z = 1000;

		// Renderer Setup
		const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
		renderer.setSize(window.innerWidth, window.innerHeight);
		container.appendChild(renderer.domElement);

		// Particle System Setup
		const geometry = new BufferGeometry();
		const particlesCount = isMobile ? 500 : 1200;
		const posArray = new Float32Array(particlesCount * 3);
		const colorsArray = new Float32Array(particlesCount * 3);
		const scalesArray = new Float32Array(particlesCount);

		// Core theme colors (Pink, Purple, Cyan)
		const color1 = new Color(0xff0055);
		const color2 = new Color(0x7000ff);
		const color3 = new Color(0x00d2ff);

		for(let i = 0; i < particlesCount * 3; i+=3) {
			// Spread particles in a wide 3D space
			posArray[i] = (Math.random() - 0.5) * 4000;
			posArray[i+1] = (Math.random() - 0.5) * 4000;
			posArray[i+2] = (Math.random() - 0.5) * 3000;

			// Assign colors based on probability distribution
			const randColor = Math.random();
			let mixedColor;
			if(randColor > 0.66) mixedColor = color1;
			else if(randColor > 0.33) mixedColor = color2;
			else mixedColor = color3;

			colorsArray[i] = mixedColor.r;
			colorsArray[i+1] = mixedColor.g;
			colorsArray[i+2] = mixedColor.b;
            
            // Random scaling for depth variation
            scalesArray[i/3] = Math.random() * 2;
		}

		geometry.setAttribute('position', new BufferAttribute(posArray, 3));
		geometry.setAttribute('color', new BufferAttribute(colorsArray, 3));
		geometry.setAttribute('scale', new BufferAttribute(scalesArray, 1));

		// Create a soft glowing dot sprite programmatically
		const canvas = document.createElement('canvas');
		canvas.width = 32;
		canvas.height = 32;
		const context = canvas.getContext('2d');
		const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
		gradient.addColorStop(0, 'rgba(255,255,255,1)');
		gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
		gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
		gradient.addColorStop(1, 'rgba(0,0,0,0)');
		context.fillStyle = gradient;
		context.fillRect(0, 0, 32, 32);
		const texture = new CanvasTexture(canvas);

		// Material for particles
		const material = new PointsMaterial({
			size: 20,
			vertexColors: true,
			map: texture,
			transparent: true,
			opacity: 0.9,
			blending: AdditiveBlending,
			depthWrite: false
		});

		const particlesMesh = new Points(geometry, material);
		scene.add(particlesMesh);

		// Interconnecting Lines (The "Plexus" effect for a few particles)
        const coreGeometry = new IcosahedronGeometry(400, isMobile ? 1 : 2);
        const coreMaterial = new MeshBasicMaterial({
            color: 0x7000ff,
            wireframe: true,
            transparent: true,
            opacity: 0.15,
            blending: AdditiveBlending
        });
        const coreMesh = new Mesh(coreGeometry, coreMaterial);
        scene.add(coreMesh);
        
        const coreGeometry2 = new IcosahedronGeometry(450, isMobile ? 0 : 1);
        const coreMaterial2 = new MeshBasicMaterial({
            color: 0xff0055,
            wireframe: true,
            transparent: true,
            opacity: 0.08,
            blending: AdditiveBlending
        });
        const coreMesh2 = new Mesh(coreGeometry2, coreMaterial2);
        scene.add(coreMesh2);

		// Mouse Interaction State
		let mouseX = 0;
		let mouseY = 0;
		let targetX = 0;
		let targetY = 0;
		const windowHalfX = window.innerWidth / 2;
		const windowHalfY = window.innerHeight / 2;

		const onDocumentMouseMove = (event) => {
			mouseX = (event.clientX - windowHalfX);
			mouseY = (event.clientY - windowHalfY);
		};
		if (!isMobile) {
			document.addEventListener('mousemove', onDocumentMouseMove);
		}

		// Animation Loop
		const clock = new Clock();
		let reqFrame;

		// IntersectionObserver to pause off-screen animations
		let isVisible = true;
		let animating = true;
		const observer = new IntersectionObserver(([entry]) => {
			isVisible = entry.isIntersecting;
			if (isVisible && !animating) {
				animating = true;
				clock.start();
				animate();
			}
		}, { threshold: 0.05 });
		observer.observe(container);

		const animate = () => {
			if (!isVisible) {
				animating = false;
				return;
			}
			reqFrame = requestAnimationFrame(animate);
			const elapsedTime = clock.getElapsedTime();

			// Smooth mouse tracking (parallax)
			targetX = mouseX * 0.8;
			targetY = mouseY * 0.8;

			camera.position.x += (targetX - camera.position.x) * 0.05;
			camera.position.y += (-targetY - camera.position.y) * 0.05;
			camera.lookAt(scene.position);

			// Rotate particle field slowly
			particlesMesh.rotation.y = elapsedTime * 0.05;
			particlesMesh.rotation.x = elapsedTime * 0.02;

            // Rotate core elements
            coreMesh.rotation.y = elapsedTime * 0.1;
            coreMesh.rotation.x = elapsedTime * 0.08;
            coreMesh2.rotation.y = elapsedTime * -0.05;
            coreMesh2.rotation.z = elapsedTime * 0.05;

            // Pulsing effect on core
            const pulse = Math.sin(elapsedTime * 2) * 0.05 + 1;
            coreMesh.scale.set(pulse, pulse, pulse);

			renderer.render(scene, camera);
		};

		// Render a single static frame, then stop if user prefers reduced motion
		renderer.render(scene, camera);
		if (prefersReducedMotion) return;

		animate();

		// Handle Resize (debounced)
		let resizeTimeout;
		const onWindowResize = () => {
			clearTimeout(resizeTimeout);
			resizeTimeout = setTimeout(() => {
				camera.aspect = window.innerWidth / window.innerHeight;
				camera.updateProjectionMatrix();
				renderer.setSize(window.innerWidth, window.innerHeight);
			}, 150);
		};
		window.addEventListener('resize', onWindowResize);

		// Cleanup
		return () => {
			cancelAnimationFrame(reqFrame);
			clearTimeout(resizeTimeout);
			if (observer) observer.disconnect();
			document.removeEventListener('mousemove', onDocumentMouseMove);
			window.removeEventListener('resize', onWindowResize);
			if (container && renderer.domElement) {
				container.removeChild(renderer.domElement);
			}
			geometry.dispose();
			material.dispose();
            coreGeometry.dispose();
            coreMaterial.dispose();
            coreGeometry2.dispose();
            coreMaterial2.dispose();
			texture.dispose();
			renderer.dispose();
		};
	});
</script>

<div class="three-container" bind:this={container}></div>

<style>
	.three-container {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		pointer-events: none;
		overflow: hidden;
		will-change: transform;
	}
	
	/* Massive vignette to blend the edges deeply into the background */
	.three-container::after {
		content: "";
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at center, transparent 0%, var(--bg-color) 80%);
		z-index: 1;
		pointer-events: none;
	}
</style>
