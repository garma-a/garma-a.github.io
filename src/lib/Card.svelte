<script>
	/* A quiet board in front of the road. The words stay still. */
	import { onMount } from "svelte";

	/** Which world it belongs to: park, clinic, arcade or memory. Kept for the scene. */
	export let world = undefined;
	/** On project pages: where the card stands, so the scene knows which side is free. */
	export let zone = undefined;
	/** On the home page the journey itself decides when a card comes and goes. */
	export let ride = false;

	let card;
	let waiting = false;

	onMount(() => {
		if (ride) return;
		waiting = card.getBoundingClientRect().top > innerHeight;
		const seen = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) waiting = false;
				if (!waiting) seen.disconnect();
			},
			{ rootMargin: "0px 0px -6% 0px" }
		);
		seen.observe(card);
		return () => seen.disconnect();
	});
</script>

<div class="card" class:waiting data-world={world} data-zone={zone} bind:this={card}>
	<div class="plate" aria-hidden="true"></div>
	<div class="words"><slot /></div>
</div>

<style>
	.card {
		position: relative;
		width: min(var(--card, 1120px), 100%);
		pointer-events: auto;
		transition:
			opacity 0.32s ease,
			transform 0.32s ease;
	}

	.card.waiting {
		opacity: 0;
		transform: translateY(12px);
	}

	.plate {
		position: absolute;
		inset: 0;
		border-radius: 14px;
		background: color-mix(in srgb, var(--paper) 94%, transparent);
		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.09),
			0 18px 40px -22px rgba(0, 0, 0, 0.55);
	}

	:global(html.rich) .plate {
		backdrop-filter: blur(18px) saturate(1.1);
	}

	.words {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		padding: 20px 32px 14px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.card {
			width: 100%;
		}

		.words {
			padding: 12px 16px 10px;
		}

		.plate {
			backdrop-filter: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			transition: none;
		}

		.card.waiting {
			opacity: 1;
			transform: none;
		}
	}

	:global(html.calm) .card,
	:global(html.calm) .card.waiting {
		transition: none;
		opacity: 1;
		transform: none;
	}
</style>
