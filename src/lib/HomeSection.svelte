<script>
	import { base } from "$app/paths";
	import { onMount } from "svelte";

	let ThreeBackground;

	onMount(async () => {
		ThreeBackground = (await import("./ThreeBackground.svelte")).default;
	});

	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl =
		"https://drive.google.com/file/d/1hIZq9aV6i2IUEiFz1IBvanmuC_PNJzR8/view?usp=sharing";
	export let linkedinUrl = "#";
	export let githubUrl = "#";
	export let instagramUrl = "#";
	export let whatsappUrl = "#";
</script>

<section class="home show-animate" id="home">
	<!-- Ultra Premium 3D Background -->
	{#if ThreeBackground}
		<svelte:component this={ThreeBackground} />
	{/if}

	<!-- Neural grid overlay -->
	<div class="hero-grid-overlay"></div>

	<!-- Ambient orbs for deep glassmorphism glows -->
	<div class="orb orb-1"></div>
	<div class="orb orb-2"></div>
	<div class="orb orb-3"></div>

	<div class="home-content">
		<div class="hero-top-stack">
			<div class="hero-badge">
				<span class="badge-dot"></span>
				<span>Available for opportunities</span>
			</div>
			<span class="greeting">Hello, I'm</span>
		</div>

		<h1><span class="name-gradient">{name}</span></h1>
		
		<div class="text-animate">
			<h3>
				{title}
				<br />
				<span class="frontend-glow">Can Do Fullstack With Next.js</span>
			</h3>
		</div>
		
		<p class="motto">{motto}</p>

		<div class="btn-box">
			<a href={resumeUrl} class="btn btn-primary" target="_blank" download>
				<i class="bx bx-download"></i> Resume
			</a>
			<a href={linkedinUrl} class="btn btn-outline" target="_blank">
				<i class="bxl-linkedin bx"></i> LinkedIn
			</a>
		</div>

		<!-- Floating tech tags with layout fix -->
		<div class="floating-tags">
			{#each ["Node.js", "NestJS", "Go", "PostgreSQL", "Docker", "AWS"] as tag, i}
				<span class="float-tag" style="--i:{i};">{tag}</span>
			{/each}
		</div>
	</div>

	<!-- Absolute positioned scroll indicator placed safely at bottom -->
	<div class="scroll-indicator">
		<span></span>
		<p>Scroll Down</p>
	</div>
</section>

<style>
	.home {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 12rem 0 8rem;
		position: relative;
		overflow: hidden;
		background: var(--bg-color);
		min-height: 100vh;
	}

	/* Grid overlay */
	.hero-grid-overlay {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px);
		background-size: 50px 50px;
		z-index: 2;
		pointer-events: none;
		mask-image: radial-gradient(ellipse 90% 90% at 50% 50%, black 20%, transparent 100%);
	}

	/* Ambient glow orbs */
	.orb {
		position: absolute;
		border-radius: 50%;
		filter: blur(100px);
		pointer-events: none;
		z-index: 1;
		animation: orbFloat 10s ease-in-out infinite;
		will-change: transform;
		contain: layout style;
	}

	.orb-1 {
		width: 600px;
		height: 600px;
		background: radial-gradient(circle, rgba(255, 0, 85, 0.15), transparent 60%);
		top: -150px;
		left: -150px;
		animation-delay: 0s;
	}

	.orb-2 {
		width: 700px;
		height: 700px;
		background: radial-gradient(circle, rgba(112, 0, 255, 0.15), transparent 60%);
		top: 10%;
		right: -200px;
		animation-delay: -3s;
	}

	.orb-3 {
		width: 500px;
		height: 500px;
		background: radial-gradient(circle, rgba(0, 210, 255, 0.1), transparent 60%);
		bottom: -100px;
		left: 20%;
		animation-delay: -5s;
	}

	@keyframes orbFloat {
		0%, 100% { transform: translate(0, 0) scale(1); }
		33% { transform: translate(30px, -30px) scale(1.1); }
		66% { transform: translate(-20px, 20px) scale(0.9); }
	}

	/* Content */
	.home-content {
		max-width: 90rem;
		width: 100%;
		z-index: 10;
		text-align: center;
		position: relative;
		/* Prevent content from overlapping scroll indicator */
		padding: 0 9% 6rem;
	}

	/* Top Stack (Badge & Greeting) */
	.hero-top-stack {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
		margin-bottom: 2rem;
	}

	/* Badge */
	.hero-badge {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.1);
		box-shadow: 0 4px 20px rgba(0,0,0,0.2), inset 0 0 10px rgba(255,255,255,0.02);
		backdrop-filter: blur(15px);
		-webkit-backdrop-filter: blur(15px);
		padding: 0.8rem 2.2rem;
		border-radius: 5rem;
		font-size: 1.25rem;
		color: var(--white);
		font-weight: 500;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		animation: fadeDown 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}

	.badge-dot {
		width: 8px;
		height: 8px;
		background: #22c55e;
		border-radius: 50%;
		box-shadow: 0 0 12px rgba(34, 197, 94, 0.9);
		animation: pulse-dot 2s ease-in-out infinite;
		will-change: box-shadow;
	}

	@keyframes pulse-dot {
		0%, 100% { box-shadow: 0 0 8px rgba(34, 197, 94, 0.8); opacity: 1; }
		50% { box-shadow: 0 0 20px rgba(34, 197, 94, 1), 0 0 40px rgba(34, 197, 94, 0.4); opacity: 0.7; }
	}

	.greeting {
		display: block;
		font-size: 2.2rem;
		font-weight: 300;
		color: var(--white);
		letter-spacing: 0.4em;
		text-transform: uppercase;
		animation: fadeDown 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s both;
		opacity: 0.9;
	}

	.home-content h1 {
		font-size: clamp(5rem, 8vw, 9rem);
		font-weight: 900;
		line-height: 1.1;
		margin-bottom: 2rem;
		color: var(--white);
		animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s both;
		letter-spacing: -0.03em;
		/* Use a sophisticated font if available globally, otherwise fallback to system UI */
		font-family: 'Outfit', 'Space Grotesk', 'Inter', sans-serif;
	}

	.name-gradient {
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		filter: drop-shadow(0 0 40px rgba(255, 0, 85, 0.25));
	}

	.home-content .text-animate h3 {
		font-size: clamp(2rem, 3vw, 3.2rem);
		font-weight: 500;
		color: rgba(255, 255, 255, 0.85);
		margin-bottom: 2.5rem;
		animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s both;
		line-height: 1.4;
	}

	.motto {
		font-size: 1.4rem;
		color: rgba(255, 255, 255, 0.5);
		margin-bottom: 5rem;
		letter-spacing: 0.5em;
		text-transform: uppercase;
		animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s both;
	}

	/* Buttons with deep premium glassmorphism */
	.btn-box {
		display: flex;
		justify-content: center;
		gap: 2.5rem;
		flex-wrap: wrap;
		animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.5s both;
		margin-bottom: 6rem;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 1.2rem;
		padding: 1.8rem 4.5rem;
		font-size: 1.6rem;
		font-weight: 600;
		border-radius: 5rem;
		cursor: pointer;
		transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), opacity 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), background-color 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), color 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), border-color 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
		text-decoration: none;
		position: relative;
		overflow: hidden;
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
	}

	.btn::before {
		content: "";
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
		transform: translateX(-100%) skewX(-15deg);
		transition: transform 0.6s ease;
	}

	.btn:hover::before {
		transform: translateX(100%) skewX(-15deg);
	}

	.btn i {
		font-size: 2.2rem;
	}

	.btn-primary {
		background: var(--gradient-primary);
		color: var(--white);
		box-shadow: 0 10px 30px rgba(255, 0, 85, 0.3), inset 0 0 0 1px rgba(255,255,255,0.2);
		border: none;
	}

	.btn-primary:hover {
		transform: translateY(-5px);
		box-shadow: 0 15px 40px rgba(255, 0, 85, 0.5), inset 0 0 0 1px rgba(255,255,255,0.4);
	}

	.btn-outline {
		background: rgba(255, 255, 255, 0.02);
		color: var(--white);
		border: 1px solid rgba(255, 255, 255, 0.15);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
	}

	.btn-outline:hover {
		border-color: rgba(255, 255, 255, 0.4);
		background: rgba(255, 255, 255, 0.08);
		transform: translateY(-5px);
		box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
	}

	/* Floating tech tags */
	.floating-tags {
		display: flex;
		width: 100%;
		margin: 0 auto;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 1.2rem;
		animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.6s both;
	}

	.float-tag {
		font-size: 1.2rem;
		font-weight: 500;
		color: rgba(255, 255, 255, 0.7);
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.1);
		padding: 0.8rem 1.8rem;
		border-radius: 5rem;
		letter-spacing: 0.05em;
		backdrop-filter: blur(5px);
		-webkit-backdrop-filter: blur(5px);
		animation: floatTag 4s ease-in-out infinite;
		animation-delay: calc(var(--i) * 0.4s);
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
	}

	.float-tag:hover {
		color: var(--white);
		border-color: var(--primary);
		background: rgba(255, 0, 85, 0.15);
		box-shadow: 0 0 20px rgba(255, 0, 85, 0.3), inset 0 0 10px rgba(255, 255, 255, 0.1);
		transform: scale(1.05);
	}

	@keyframes floatTag {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-8px); }
	}

	/* Scroll indicator placed absolutely so tags do not push it down */
	.scroll-indicator {
		position: absolute;
		bottom: 3rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.2rem;
		animation: fadeUpCenter 1s cubic-bezier(0.2, 0.8, 0.2, 1) 1s both;
		opacity: 0.5;
		transition: opacity 0.3s ease;
	}
	
	.scroll-indicator:hover {
		opacity: 1;
	}

	.scroll-indicator span {
		width: 2.8rem;
		height: 4.5rem;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 2rem;
		position: relative;
	}

	.scroll-indicator span::before {
		content: "";
		position: absolute;
		top: 0.8rem;
		left: 50%;
		transform: translateX(-50%);
		width: 0.6rem;
		height: 0.6rem;
		background: var(--white);
		border-radius: 50%;
		animation: scroll-dot 2s cubic-bezier(0.15, 0.41, 0.69, 0.94) infinite;
		box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);
	}

	.scroll-indicator p {
		font-size: 1.1rem;
		color: rgba(255, 255, 255, 0.6);
		text-transform: uppercase;
		letter-spacing: 0.3em;
		padding-left: 0.3em; /* Compensate for right-side letter spacing */
	}

	/* Keyframes */
	@keyframes fadeDown {
		from { opacity: 0; transform: translateY(-30px); }
		to { opacity: 1; transform: translateY(0); }
	}

	@keyframes fadeUp {
		from { opacity: 0; transform: translateY(40px); }
		to { opacity: 1; transform: translateY(0); }
	}

	@keyframes fadeUpCenter {
		from { opacity: 0; transform: translate(-50%, 40px); }
		to { opacity: 1; transform: translate(-50%, 0); }
	}

	@keyframes scroll-dot {
		0% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
		100% { opacity: 0; transform: translateX(-50%) translateY(1.7rem) scale(0.5); }
	}

	.frontend-glow {
		display: inline-block;
		font-size: clamp(2.2rem, 3.5vw, 3.5rem);
		margin-top: 1.5rem;
		color: var(--white);
		font-weight: 700;
		opacity: 0;
		animation:
			fadeUpGlow 1s ease-out 0.8s forwards,
			pulseGlow 3s ease-in-out infinite alternate 1.8s;
		letter-spacing: 0.02em;
		will-change: filter;
	}

	@keyframes fadeUpGlow {
		0% { opacity: 0; transform: translateY(15px); }
		100% { opacity: 1; transform: translateY(0); }
	}

	@keyframes pulseGlow {
		0% { text-shadow: 0 0 10px rgba(168, 85, 247, 0.4); }
		100% { text-shadow: 0 0 30px rgba(168, 85, 247, 0.9), 0 0 60px rgba(168, 85, 247, 0.5); }
	}

	/* Responsive */
	@media (max-width: 991px) {
		.home { padding-top: 15rem; }
		.scroll-indicator { display: none; }
	}

	@media (max-width: 768px) {
		.home-content h1 { font-size: 6rem; }
		.greeting { font-size: 1.8rem; }
		.orb { animation-duration: 20s; }
		.orb-1 { width: 300px; height: 300px; filter: blur(60px); }
		.orb-2 { width: 350px; height: 350px; filter: blur(60px); }
		.orb-3 { width: 250px; height: 250px; filter: blur(60px); }
	}

	@media (max-width: 520px) {
		.home { padding: 12rem 0 6rem; }
		.home-content { padding: 0 5% 6rem; }
		.home-content h1 { font-size: 4.5rem; }
		.btn-box { flex-direction: column; align-items: stretch; gap: 1.5rem; }
		.btn { width: 100%; max-width: none; }
	}
</style>
