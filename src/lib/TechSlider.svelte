<script>
	import { onMount } from "svelte";

	let container;
	let isVisible = true;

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

	onMount(() => {
		if (!container) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				isVisible = entry.isIntersecting;
			},
			{ rootMargin: "100px 0px" }
		);

		observer.observe(container);

		return () => {
			observer.disconnect();
		};
	});
</script>

<div class="tech-slider-container" bind:this={container}>
	<div class="tech-slider">
		<div class="tech-slider-track" class:paused={!isVisible}>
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
		padding: 3.5rem 0;
		background: linear-gradient(
			90deg,
			rgba(3, 3, 5, 1) 0%,
			rgba(255, 255, 255, 0.02) 50%,
			rgba(3, 3, 5, 1) 100%
		);
		border-top: 1px solid rgba(255, 255, 255, 0.05);
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
		position: relative;
		contain: layout paint;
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
		overflow: hidden;
	}

	.tech-slider-track {
		display: flex;
		align-items: center;
		gap: 6rem;
		width: max-content;
		will-change: transform;
		transform: translate3d(0, 0, 0);
		animation: scroll 40s linear infinite;
	}

	.tech-slider-track:hover,
	.tech-slider-track.paused {
		animation-play-state: paused;
	}

	.tech-item {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		background: rgba(14, 15, 24, 0.9);
		padding: 1.2rem 2.5rem;
		border-radius: 5rem;
		border: 1px solid rgba(255, 255, 255, 0.08);
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.35);
		transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
		transform: translateZ(0);
	}

	.tech-item:hover {
		transform: translateY(-5px);
		border-color: rgba(255, 255, 255, 0.3);
		box-shadow: 0 10px 25px rgba(0, 210, 255, 0.2);
	}

	.tech-item i {
		font-size: 3.5rem;
	}

	/* Fixes for dark icons on dark background without expensive multi-layer drop shadows */
	.tech-item i.devicon-github-original,
	.tech-item i.devicon-nextjs-plain,
	.tech-item i.devicon-amazonwebservices-plain-wordmark,
	.tech-item i.devicon-express-original {
		filter: invert(1) brightness(2);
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
			transform: translate3d(0, 0, 0);
		}
		100% {
			transform: translate3d(calc(-50% - 3rem), 0, 0);
		}
	}

	@media (max-width: 768px) {
		.tech-slider-track {
			gap: 3rem;
			animation-duration: 30s;
		}

		@keyframes scroll {
			0% {
				transform: translate3d(0, 0, 0);
			}
			100% {
				transform: translate3d(calc(-50% - 1.5rem), 0, 0);
			}
		}

		.tech-item {
			padding: 1rem 2rem;
			gap: 1rem;
		}
		.tech-item i {
			font-size: 2.6rem;
		}
		.tech-item span {
			font-size: 1.3rem;
		}
	}
</style>
