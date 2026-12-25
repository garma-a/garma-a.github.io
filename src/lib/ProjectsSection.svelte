<script>
	import { base } from "$app/paths";
	import NeuralBackground from "./NeuralBackground.svelte";

	export let projects = [
		{
			slug: "qc-project",
			title: "Magdi Yacoub Foundation Quality Control System",
			description:
				"A highly secure, comprehensive Quality Control and Machine Monitoring system built to track industrial processes, manage quality alerts, and oversee user roles. Features real-time monitoring and detailed reporting within a hospital environment.",
			stack: [
				"Next.js",
				"NestJS",
				"TypeScript",
				"PostgreSQL",
				"shadcn/ui",
				"Drizzle ORM",
			],
			image: `${base}/imgs/projects/hospital.webp`,
			logo: `${base}/imgs/magdi_yacoub_logo.webp`,
			featured: true,
			icon: "bx-plus-medical",
			accent: "rgba(255, 0, 85, 1)"
		},
		{
			slug: "redisgo",
			title: "Distributed Redis Database Built in Go",
			description:
				"A Redis-compatible in-memory database server built entirely from scratch in Go. Implements core RESP protocol parsing, string/list/stream data types, and channel-based blocking operations for high-throughput caching.",
			stack: [
				"Go",
				"TCP Networking",
				"RESP Protocol",
				"Concurrency",
				"System Design",
			],
			image: `${base}/imgs/projects/redis.webp`,
			logo: null,
			featured: true,
			icon: "bx-data",
			accent: "rgba(0, 210, 255, 1)"
		},
		{
			slug: "pupzy",
			title: "Pupzy",
			description:
				"An Egypt-focused mobile app covering emergency rescue reporting, pet adoption, and an animal-related classifieds marketplace. Features GraphQL APIs and geospatial searching.",
			stack: [
				"NestJS",
				"GraphQL",
				"PostgreSQL",
				"PostGIS",
				"Flutter",
			],
			image: `${base}/imgs/projects/pupzy.webp`,
			logo: null,
			featured: true,
			icon: "bx-mobile-alt",
			accent: "rgba(34, 197, 94, 1)"
		},
		{
			slug: "sahsah",
			title: "Sahsah (صحصح)",
			description:
				"A real-time Egyptian trivia game for two teams, live in public beta. Players join a room by code while the server keeps every screen in sync, protects the answers and safely handles retries.",
			stack: [
				"NestJS",
				"Next.js",
				"PostgreSQL",
				"WebSockets",
				"Cloudflare",
				"TypeScript",
			],
			image: `${base}/imgs/projects/sahsah.webp`,
			logo: null,
			featured: true,
			icon: "bx-joystick",
			accent: "rgba(255, 209, 63, 1)"
		},
	];

	function handleProjectClick(slug) {
		window.location.href = `${base}/projects/${slug}`;
	}
</script>

<section class="projects scroll-reveal" id="projects">
	<div class="projects-neural-bg">
		<NeuralBackground
			nodeCount={40}
			color1="rgba(255, 90, 31, 0.7)"
			color2="rgba(150, 164, 180, 0.7)"
			color3="rgba(150, 164, 180, 0.6)"
			interactive={false}
		/>
	</div>
	<div class="container">
		<h2 class="heading">My <span>Projects</span></h2>
		<p class="section-subtitle">
			Enterprise-grade backend systems and APIs built to solve real-world problems
		</p>

		<div class="projects-grid">
			{#each projects as project, index}
				<button
					class="project-card scroll-reveal-child"
					class:featured={project.featured}
					style="--delay: {index * 0.12}s; --project-accent: {project.accent};"
					on:click={() =>
						handleProjectClick(
							project.slug,
						)}
					type="button"
				>
					<div class="card-image-area">
						<div
							class="card-image-bg"
							style="background-image: url('{project.image}');"
						></div>
						
						<div class="card-image-overlay"></div>
						
						<div class="card-logo-container">
							{#if project.logo}
								<img src={project.logo} alt="{project.title} logo" class="project-brand-logo" loading="lazy" decoding="async" />
							{:else}
								<i class="bx {project.icon} project-brand-icon" style="color: {project.accent}"></i>
							{/if}
						</div>
						
						<div class="card-overlay-hover">
							<span class="view-project">
								<i class="bx bx-right-arrow-alt"></i>
								View System Architecture
							</span>
						</div>
					</div>
					<div class="card-info-area">
						<h3 class="project-title">
							{project.title}
						</h3>
						<p class="project-description">
							{project.description}
						</p>
						<div class="stack-badges">
							{#each project.stack as tech}
								<span class="stack-badge">{tech}</span>
							{/each}
						</div>
					</div>
				</button>
			{/each}
		</div>
	</div>
</section>

<style>
	.projects {
		background: var(--bg-color);
		position: relative;
		overflow: hidden;
		padding: 10rem 2rem;
	}

	.projects-neural-bg {
		position: absolute;
		inset: 0;
		z-index: 0;
		opacity: 0.25;
		pointer-events: none;
	}

	.projects::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: radial-gradient(
				ellipse 50% 40% at 70% 20%,
				rgba(255, 90, 31, 0.06),
				transparent
			),
			radial-gradient(
				ellipse 60% 50% at 30% 80%,
				rgba(150, 164, 180, 0.06),
				transparent
			);
		pointer-events: none;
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
		margin-bottom: 1.5rem;
		color: var(--white);
	}

	.heading span {
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.section-subtitle {
		text-align: center;
		font-size: 1.6rem;
		color: var(--text-muted);
		margin-bottom: 5rem;
	}

	/* Grid */
	.projects-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 4rem;
	}

	/* Card */
	.project-card {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid var(--border-color);
		border-radius: 1.5rem;
		overflow: hidden;
		cursor: pointer;
		transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), color 0.5s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1);
		display: flex;
		flex-direction: column;
		text-align: left;
		padding: 0;
		color: inherit;
		font-family: inherit;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
	}

	.project-card:hover {
		border-color: rgba(255, 255, 255, 0.2);
		transform: translateY(-8px);
		box-shadow:
			0 20px 60px rgba(0, 0, 0, 0.4),
			0 0 40px var(--project-accent);
	}

	.project-card.featured {
		/* Subtly highlight featured projects if desired */
	}

	/* Image area - Premium Design */
	.card-image-area {
		position: relative;
		width: 100%;
		padding-top: 60%;
		overflow: hidden;
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
	}

	.card-image-bg {
		position: absolute;
		inset: 0;
		background-size: cover;
		background-position: center;
		transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.project-card:hover .card-image-bg {
		transform: scale(1.08);
	}

	.card-image-overlay {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			rgba(10, 10, 15, 1) 0%,
			rgba(10, 10, 15, 0.4) 30%,
			rgba(10, 10, 15, 0) 100%
		);
		z-index: 1;
	}

	.card-logo-container {
		position: absolute;
		top: 2rem;
		left: 2rem;
		z-index: 2;
		background: rgba(10, 10, 15, 0.7);
		backdrop-filter: blur(12px);
		padding: 1.2rem;
		border-radius: 1.2rem;
		border: 1px solid rgba(255, 255, 255, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
		transition: transform 0.4s ease, border-color 0.4s ease;
	}

	.project-card:hover .card-logo-container {
		transform: translateY(-5px);
		border-color: rgba(255, 255, 255, 0.3);
	}

	.project-brand-logo {
		height: 3.5rem;
		width: auto;
		object-fit: contain;
		filter: drop-shadow(0 0 8px rgba(255,255,255,0.2));
	}

	.project-brand-icon {
		font-size: 3.5rem;
		filter: drop-shadow(0 0 10px currentColor);
	}

	.card-overlay-hover {
		position: absolute;
		inset: 0;
		background: rgba(10, 10, 15, 0.75);
		backdrop-filter: blur(6px);
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		z-index: 3;
		transition: opacity 0.4s ease;
	}

	.project-card:hover .card-overlay-hover {
		opacity: 1;
	}

	.view-project {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		padding: 1.4rem 2.8rem;
		background: var(--gradient-primary);
		color: var(--white);
		border-radius: 5rem;
		font-size: 1.4rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		transition: transform 0.3s ease, box-shadow 0.3s ease;
		box-shadow: 0 10px 20px rgba(0,0,0,0.3);
	}

	.view-project i {
		font-size: 2rem;
	}

	.project-card:hover .view-project {
		transform: scale(1.05) translateY(-5px);
		box-shadow: 0 15px 30px rgba(255, 90, 31, 0.4);
	}

	/* Info area */
	.card-info-area {
		padding: 3rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
		flex-grow: 1;
	}

	.project-title {
		font-size: 2.2rem;
		font-weight: 700;
		color: var(--white);
		line-height: 1.3;
	}

	.project-description {
		font-size: 1.4rem;
		color: var(--text-color);
		line-height: 1.7;
		margin-bottom: auto;
	}

	.stack-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-top: 1rem;
	}

	.stack-badge {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--white);
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		padding: 0.5rem 1.2rem;
		border-radius: 5rem;
		letter-spacing: 0.05em;
		transition: background 0.3s ease, border-color 0.3s ease;
	}

	.project-card:hover .stack-badge {
		border-color: rgba(255, 255, 255, 0.2);
		background: rgba(255, 255, 255, 0.1);
	}

	/* Responsive */
	@media (max-width: 991px) {
		.projects {
			padding: 8rem 4%;
		}

		.projects-grid {
			grid-template-columns: 1fr;
			max-width: 70rem;
			margin: 0 auto;
		}
	}

	@media (max-width: 768px) {
		.heading {
			font-size: 3.5rem;
		}
		
		.card-info-area {
			padding: 2rem;
		}
	}

	@media (max-width: 520px) {
		.heading {
			font-size: 3rem;
		}

		.card-image-area {
			padding-top: 55%;
		}

		.project-title {
			font-size: 1.8rem;
		}

		.project-description {
			font-size: 1.3rem;
		}

		.stack-badge {
			font-size: 1rem;
		}
	}
</style>
