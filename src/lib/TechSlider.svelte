<script>
	const tools = [
		{ name: "PostgreSQL", icon: "devicon-postgresql-plain" },
		{ name: "Redis", icon: "devicon-redis-plain" },
		{ name: "TypeScript", icon: "devicon-typescript-plain" },
		{ name: "Go", icon: "devicon-go-original-wordmark" },
		{ name: "JavaScript", icon: "devicon-javascript-plain" },
		{ name: "Node.js", icon: "devicon-nodejs-plain" },
		{ name: "NestJS", icon: "devicon-nestjs-plain" },
		{ name: "Express.js", icon: "devicon-express-original" },
		{ name: "Next.js", icon: "devicon-nextjs-plain" },
		{ name: "React", icon: "devicon-react-original" },
		{ name: "Tailwind CSS", icon: "devicon-tailwindcss-original" },
		{ name: "Docker", icon: "devicon-docker-plain" },
		{ name: "AWS", icon: "devicon-amazonwebservices-plain-wordmark" },
		{ name: "MongoDB", icon: "devicon-mongodb-plain" },
		{ name: "Prisma", icon: "devicon-prisma-original" },
		{ name: "Neovim", icon: "devicon-neovim-plain" },
		{ name: "VS Code", icon: "devicon-vscode-plain" },
		{ name: "Git", icon: "devicon-git-plain" },
		{ name: "GitHub", icon: "devicon-github-original" },
		{ name: "Linux", icon: "devicon-linux-plain" },
		{ name: "Ubuntu", icon: "devicon-ubuntu-plain" },
	];
</script>

<div class="tech-slider-container">
	<div class="tech-slider">
		<div class="tech-slider-track">
			{#each tools as tool}
				<div class="tech-item">
					<i class="{tool.icon} colored"></i>
					<span>{tool.name}</span>
				</div>
			{/each}
			<!-- Duplicate for infinite scroll -->
			{#each tools as tool}
				<div class="tech-item" aria-hidden="true">
					<i class="{tool.icon} colored"></i>
					<span>{tool.name}</span>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.tech-slider-container {
		width: 100%;
		overflow: hidden;
		padding: 4rem 0;
		background: linear-gradient(
			90deg,
			rgba(3, 3, 5, 1) 0%,
			rgba(255, 255, 255, 0.02) 50%,
			rgba(3, 3, 5, 1) 100%
		);
		border-top: 1px solid rgba(255, 255, 255, 0.05);
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
		position: relative;
	}

	.tech-slider-container::before,
	.tech-slider-container::after {
		content: "";
		position: absolute;
		top: 0;
		width: 15%;
		height: 100%;
		z-index: 2;
		pointer-events: none;
	}

	.tech-slider-container::before {
		left: 0;
		background: linear-gradient(
			to right,
			rgba(3, 3, 5, 1) 0%,
			transparent 100%
		);
	}

	.tech-slider-container::after {
		right: 0;
		background: linear-gradient(
			to left,
			rgba(3, 3, 5, 1) 0%,
			transparent 100%
		);
	}

	.tech-slider {
		width: 100%;
		display: flex;
	}

	.tech-slider-track {
		display: flex;
		align-items: center;
		gap: 6rem;
		/* The track width should cover both original and duplicate items */
		width: max-content;
		animation: scroll 40s linear infinite;
	}

	.tech-slider-track:hover {
		animation-play-state: paused;
	}

	.tech-item {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		background: rgba(10, 10, 15, 0.6);
		padding: 1.2rem 2.5rem;
		border-radius: 5rem;
		border: 1px solid rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(8px);
		transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
	}

	.tech-item:hover {
		transform: translateY(-5px);
		border-color: rgba(255, 255, 255, 0.3);
		box-shadow: 0 10px 25px rgba(0, 210, 255, 0.2);
	}

	.tech-item i {
		font-size: 3.5rem;
		filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.15));
	}

	/* Fixes for black icons on dark background */
	.tech-item i.devicon-github-original,
	.tech-item i.devicon-nextjs-plain,
	.tech-item i.devicon-amazonwebservices-plain-wordmark,
	.tech-item i.devicon-express-original {
		filter: invert(1) brightness(2) drop-shadow(0 0 8px rgba(255, 255, 255, 0.15));
	}

	.tech-item span {
		font-size: 1.5rem;
		font-weight: 600;
		color: var(--text-color, #94a3b8);
		letter-spacing: 0.05em;
		white-space: nowrap;
	}

	.tech-item:hover span {
		color: var(--white, #ffffff);
	}

	@keyframes scroll {
		0% {
			transform: translateX(0);
		}
		100% {
			/* Translate by half the track width (the exact length of one set of items) */
			transform: translateX(calc(-50% - 3rem));
		}
	}

	@media (max-width: 768px) {
		.tech-slider-track {
			gap: 4rem;
		}
		.tech-item {
			padding: 1rem 2rem;
			gap: 1rem;
		}
		.tech-item i {
			font-size: 2.8rem;
		}
		.tech-item span {
			font-size: 1.3rem;
		}
	}
</style>
