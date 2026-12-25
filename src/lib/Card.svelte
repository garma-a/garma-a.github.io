<script>
	/* A solid card that floats in front of the scene. Its words never move: only the glass
	   behind them shifts a little, so it looks deep and still reads like paper. */
	import { onMount } from "svelte";

	/** Which world it belongs to: park, clinic, arcade or memory. It changes the shape. */
	export let world = undefined;
	/** On project pages: where the card stands, so the scene knows which side is free. */
	export let zone = undefined;
	/** On the home page the journey itself decides when a card comes and goes. */
	export let ride = false;

	let card;
	let depth;
	let waiting = false;

	onMount(() => {
		if (ride) return;
		// Cards further down fly in when they come up. Without this script they are simply there.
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

	function lean(event) {
		if (event.pointerType !== "mouse") return;
		const box = card.getBoundingClientRect();
		const x = (event.clientX - box.left) / box.width - 0.5;
		const y = (event.clientY - box.top) / box.height - 0.5;
		depth.style.transform = `translate(${(10 - x * 12).toFixed(1)}px, ${(12 - y * 10).toFixed(1)}px)`;
	}
	const rest = () => (depth.style.transform = "");
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="card" class:waiting data-world={world} data-zone={zone} bind:this={card} on:pointermove={lean} on:pointerleave={rest}>
	<div class="depth" bind:this={depth} aria-hidden="true"></div>
	{#if world}
		<div class="trim" aria-hidden="true">
			{#if world === "park"}
				<i class="ear"></i><i class="ear two"></i>
			{:else if world === "clinic"}
				<i class="clip"></i>
			{:else if world === "arcade"}
				<i class="coin"></i><i class="coin"></i><i class="coin"></i>
			{:else}
				<i class="pins"></i><i class="pins two"></i>
			{/if}
		</div>
	{/if}
	<div class="plate" aria-hidden="true"></div>
	<div class="words"><slot /></div>
</div>

<style>
	.card {
		position: relative;
		width: min(var(--card, 492px), 100%);
		pointer-events: auto;
		transition:
			opacity 0.6s ease,
			transform 0.8s cubic-bezier(0.2, 0.8, 0.3, 1);
	}

	.card.waiting {
		opacity: 0;
		transform: perspective(1200px) translateY(60px) rotateX(-7deg);
	}

	.plate,
	.depth {
		position: absolute;
		inset: 0;
		border-radius: var(--curve, 26px);
	}

	/* The glass sheet behind. */
	.depth {
		background: linear-gradient(140deg, #7d2df0, #3b1383 55%, #d0389f);
		transform: translate(10px, 12px);
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.3, 1);
	}

	.plate {
		background:
			radial-gradient(120% 90px at 30% 0, rgba(182, 120, 255, 0.22), transparent),
			linear-gradient(165deg, #22133f, #150b28 70%);
		box-shadow:
			inset 0 0 0 1px rgba(208, 170, 255, 0.3),
			inset 0 1px 0 rgba(255, 255, 255, 0.25),
			0 0 70px -10px rgba(150, 60, 255, 0.55),
			0 34px 60px -20px rgba(4, 0, 12, 0.8);
	}

	.words {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 28px;
	}

	.trim {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.trim i {
		position: absolute;
		display: block;
	}

	/* ═══ The park: round and soft, with ears ═══ */
	.ear {
		top: -30px;
		left: 44px;
		width: 62px;
		height: 70px;
		border-radius: 60% 60% 30% 30% / 75% 75% 25% 25%;
		background: radial-gradient(60% 60% at 50% 62%, #ff8fd2 40%, transparent 42%), linear-gradient(#a05cff, #6a2bc8);
		rotate: -16deg;
	}

	.ear.two {
		left: 116px;
		rotate: 12deg;
	}

	/* ═══ The clinic: a clipboard ═══ */
	.clip {
		top: -15px;
		left: 50%;
		z-index: 1;
		width: 132px;
		height: 32px;
		margin-left: -66px;
		border-radius: 12px 12px 8px 8px;
		background:
			radial-gradient(circle at 50% 11px, #150b28 5px, transparent 5.5px),
			linear-gradient(#e9dcff, #a78ad8);
		box-shadow: 0 3px 0 #6b4aa8, 0 8px 14px rgba(0, 0, 0, 0.4);
	}

	[data-world="clinic"] .trim {
		z-index: 1;
	}

	[data-world="clinic"] .words {
		padding-top: 38px;
	}

	/* ═══ The arcade: corners made of pixels, and three coins left ═══ */
	[data-world="arcade"] .plate,
	[data-world="arcade"] .depth {
		border-radius: 0;
		clip-path: polygon(
			0 16px, 8px 16px, 8px 8px, 16px 8px, 16px 0,
			calc(100% - 16px) 0, calc(100% - 16px) 8px, calc(100% - 8px) 8px, calc(100% - 8px) 16px, 100% 16px,
			100% calc(100% - 16px), calc(100% - 8px) calc(100% - 16px), calc(100% - 8px) calc(100% - 8px), calc(100% - 16px) calc(100% - 8px), calc(100% - 16px) 100%,
			16px 100%, 16px calc(100% - 8px), 8px calc(100% - 8px), 8px calc(100% - 16px), 0 calc(100% - 16px)
		);
	}

	[data-world="arcade"] .plate {
		background:
			linear-gradient(90deg, rgba(200, 140, 255, 0.5), rgba(255, 80, 200, 0.5)) 16px 0 / calc(100% - 32px) 4px no-repeat,
			radial-gradient(120% 90px at 30% 0, rgba(182, 120, 255, 0.22), transparent),
			linear-gradient(165deg, #22133f, #150b28 70%);
	}

	.coin {
		top: -30px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: radial-gradient(circle, #ffe3a8 28%, #ffbe55 30% 58%, #c97a1c 60%);
	}

	.coin:nth-child(1) {
		right: 24px;
	}

	.coin:nth-child(2) {
		right: 54px;
	}

	.coin:nth-child(3) {
		right: 84px;
	}

	/* ═══ Memory: a chip with pins ═══ */
	.pins {
		top: 22px;
		bottom: 22px;
		left: -10px;
		width: 14px;
		background: repeating-linear-gradient(#c9b2f2 0 9px, transparent 9px 26px);
	}

	.pins.two {
		right: -10px;
		left: auto;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.card {
			width: min(640px, 100%);
		}

		.words {
			padding: 18px;
		}

		.depth {
			transform: translate(5px, 6px);
		}

		.plate {
			box-shadow:
				inset 0 0 0 1px rgba(208, 170, 255, 0.3),
				0 0 34px -6px rgba(150, 60, 255, 0.5);
		}

		[data-world="clinic"] .words {
			padding-top: 28px;
		}

		.ear {
			top: -22px;
			width: 48px;
			height: 56px;
			left: 26px;
		}

		.ear.two {
			left: 82px;
		}

		.pins {
			left: -6px;
			width: 9px;
		}

		.pins.two {
			right: -6px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.depth {
			transition: none;
		}

		.card.waiting {
			opacity: 1;
			transform: none;
		}
	}
</style>
