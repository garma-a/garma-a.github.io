<script>
	import { base } from "$app/paths";
	import NeuralBackground from "./NeuralBackground.svelte";

	export let aboutImage = `${base}/imgs/myImage.webp`;
	export let title = "Backend Software Engineer";
	export let backendTitle = "Full API Design & Backend Architecture";
	export let backendExpertiseText =
		"End-to-end experience building production-ready APIs — from database schema design to authentication flows, middleware architecture, and deployment. Proficient in the complete backend lifecycle with a strong focus on SQL and PostgreSQL.";
	export let techStack = ["Node.js", "Express.js", "NestJS", "Golang", "Drizzle ORM", "PostgreSQL", "SQL", "JWT", "Docker", "AWS EC2"];
</script>

<section class="about scroll-reveal" id="about">
	<!-- Neural network background -->
	<div class="neural-bg">
		<NeuralBackground
			nodeCount={55}
			color1="rgba(150, 164, 180, 0.7)"
			color2="rgba(150, 164, 180, 0.7)"
			color3="rgba(150, 164, 180, 0.6)"
			interactive={false}
		/>
	</div>

	<div class="container">
		<h2 class="heading">About <span>Me</span></h2>
		<div class="about-wrapper">
			<div class="about-img scroll-reveal-child">
				<div class="img-container">
					<img src={aboutImage} alt="About me" loading="lazy" decoding="async" />
					<div class="img-border"></div>
					<div class="img-glow"></div>
					<!-- Floating decorative dots -->
					<div class="float-dot dot-1"></div>
					<div class="float-dot dot-2"></div>
					<div class="float-dot dot-3"></div>
				</div>
			</div>

			<div class="about-content scroll-reveal-child">
				<div class="about-badge">
					<i class="bx bx-code-alt"></i>
					<span>{title}</span>
				</div>

				<div class="api-card">
					<div class="api-glow"></div>
					<div class="api-content">
						<div class="api-badge">
							<i class="bx bx-star"></i>
							Complete Backend Expertise
						</div>
						<h3>{backendTitle}</h3>
						<p>{backendExpertiseText}</p>
						<div class="api-tech-grid">
							{#each techStack as tech, i}
								<span class="api-tech" style="--i: {i}">{tech}</span>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.about {
		display: flex;
		justify-content: center;
		align-items: center;
		background: var(--sec-bg-color);
		position: relative;
		overflow: hidden;
	}

	.neural-bg {
		position: absolute;
		inset: 0;
		z-index: 0;
		opacity: 0.4;
	}

	.about::before {
		content: "";
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse 50% 50% at 20% 20%, rgba(150, 164, 180, 0.08), transparent),
			radial-gradient(ellipse 40% 40% at 80% 80%, rgba(150, 164, 180, 0.06), transparent);
		pointer-events: none;
		z-index: 1;
	}

	.container {
		max-width: 120rem;
		width: 100%;
		margin: 0 auto;
		position: relative;
		z-index: 2;
	}

	.heading {
		font-size: 4.5rem;
		font-weight: 700;
		text-align: center;
		margin-bottom: 6rem;
		color: var(--white);
	}

	.heading span {
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.about-wrapper {
		display: grid;
		grid-template-columns: 1fr 1.5fr;
		gap: 6rem;
		align-items: center;
	}

	/* Image */
	.about-img {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.img-container {
		position: relative;
		width: 32rem;
		height: 32rem;
	}

	.img-container img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 2rem;
		position: relative;
		z-index: 2;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.img-container:hover img {
		transform: scale(1.03);
	}

	.img-border {
		position: absolute;
		top: 0;
		left: 0;
		transform: translate(1.5rem, 1.5rem);
		width: 100%;
		height: 100%;
		border: 2px solid var(--primary);
		border-radius: 2rem;
		z-index: 1;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
		box-shadow: 0 0 20px rgba(255, 90, 31, 0.2);
	}

	.img-container:hover .img-border {
		transform: translate(0.8rem, 0.8rem);
		box-shadow: 0 0 40px rgba(255, 90, 31, 0.4);
	}

	.img-glow {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 80%;
		height: 80%;
		background: var(--gradient-primary);
		filter: blur(70px);
		opacity: 0.2;
		z-index: 0;
		transition: opacity 0.5s ease;
	}

	.img-container:hover .img-glow {
		opacity: 0.35;
	}

	/* Floating decorative dots */
	.float-dot {
		position: absolute;
		border-radius: 50%;
		z-index: 3;
		animation: floatDot 4s ease-in-out infinite;
	}

	.dot-1 {
		width: 14px;
		height: 14px;
		background: var(--primary);
		box-shadow: 0 0 12px var(--primary);
		top: -10px;
		right: 20px;
		animation-delay: 0s;
	}

	.dot-2 {
		width: 10px;
		height: 10px;
		background: var(--accent-secondary);
		box-shadow: 0 0 10px var(--accent-secondary);
		bottom: 20px;
		left: -8px;
		animation-delay: -1.5s;
	}

	.dot-3 {
		width: 8px;
		height: 8px;
		background: rgba(150, 164, 180, 1);
		box-shadow: 0 0 8px rgba(150, 164, 180, 0.8);
		top: 40%;
		right: -10px;
		animation-delay: -3s;
	}

	@keyframes floatDot {
		0%, 100% { transform: translateY(0) scale(1); }
		50% { transform: translateY(-8px) scale(1.2); }
	}

	/* API Card */
	.api-card {
		position: relative;
		background: linear-gradient(
			135deg,
			rgba(150, 164, 180, 0.04) 0%,
			rgba(150, 164, 180, 0.05) 50%,
			rgba(59, 130, 246, 0.04) 100%
		);
		border: 1px solid rgba(150, 164, 180, 0.2);
		border-radius: 2rem;
		padding: 3.5rem;
		margin-bottom: 4rem;
		overflow: hidden;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), color 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
		backdrop-filter: blur(10px);
	}

	.api-card:hover {
		border-color: rgba(150, 164, 180, 0.5);
		box-shadow:
			0 0 60px rgba(150, 164, 180, 0.05),
			0 0 120px rgba(150, 164, 180, 0.07),
			0 20px 50px rgba(0, 0, 0, 0.3);
		transform: translateY(-4px);
	}

	.api-glow {
		position: absolute;
		top: -50%;
		right: -20%;
		width: 40rem;
		height: 40rem;
		background: radial-gradient(circle, rgba(150, 164, 180, 0.12) 0%, transparent 70%);
		pointer-events: none;
		animation: glowPulse 6s ease-in-out infinite;
	}

	@keyframes glowPulse {
		0%, 100% { opacity: 0.5; transform: scale(1); }
		50% { opacity: 1; transform: scale(1.15); }
	}

	.api-content {
		position: relative;
		z-index: 2;
	}

	.api-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 1.2rem;
		font-weight: 700;
		color: #e879f9;
		background: rgba(150, 164, 180, 0.15);
		padding: 0.5rem 1.4rem;
		border-radius: 5rem;
		margin-bottom: 1.5rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	.api-badge i { font-size: 1.4rem; }

	.api-content h3 {
		font-size: 2.4rem;
		font-weight: 700;
		color: var(--white);
		margin-bottom: 1.2rem;
		line-height: 1.3;
	}

	.api-content p {
		font-size: 1.5rem;
		color: var(--text-color);
		line-height: 1.8;
		margin-bottom: 2.5rem;
	}

	.api-tech-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
	}

	.api-tech {
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--white);
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		padding: 0.6rem 1.4rem;
		border-radius: 5rem;
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
		animation: techPop 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: calc(var(--i) * 0.05s);
	}

	.api-tech:hover {
		background: rgba(150, 164, 180, 0.15);
		border-color: rgba(150, 164, 180, 0.6);
		transform: translateY(-3px);
		box-shadow: 0 6px 20px rgba(150, 164, 180, 0.2);
	}

	@keyframes techPop {
		from { opacity: 0; transform: scale(0.8) translateY(10px); }
		to { opacity: 1; transform: scale(1) translateY(0); }
	}

	/* About badge */
	.about-badge {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
		padding: 1rem 2rem;
		background: rgba(150, 164, 180, 0.08);
		border: 1px solid rgba(150, 164, 180, 0.25);
		border-radius: 5rem;
		margin-bottom: 2.5rem;
		backdrop-filter: blur(5px);
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
	}

	.about-badge:hover {
		background: rgba(150, 164, 180, 0.15);
		border-color: rgba(150, 164, 180, 0.5);
	}

	.about-badge i {
		font-size: 2rem;
		color: var(--primary-light);
	}

	.about-badge span {
		font-size: 1.4rem;
		font-weight: 600;
		color: var(--primary-light);
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	.about-content {
		position: relative;
		z-index: 2;
	}

	/* Mobile */
	@media (max-width: 991px) {
		.about { padding: 8rem 4%; }
		.about-wrapper { grid-template-columns: 1fr; gap: 4rem; }
		.img-container { width: 25rem; height: 25rem; }
		.about-content { text-align: center; }
	}

	@media (max-width: 768px) {
		.heading { font-size: 3.5rem; }
	}

	@media (max-width: 520px) {
		.heading { font-size: 3rem; }
		.img-container { width: 20rem; height: 20rem; }
		.api-card { padding: 2.5rem; }
	}
</style>
