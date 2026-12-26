<script>
	/* The technology stack as an actual stack: slabs on top of each other, and the one that is
	   picked slides out and explains itself. */
	import Rich from "./Rich.svelte";

	export let layers;
	let open = 0;
</script>

<div class="pile">
	{#each layers as { layer }, i}
		<button type="button" aria-pressed={i === open} style:--row={i} style:z-index={layers.length - i} on:click={() => (open = i)}>
			{layer.replace(/ layer$/, "")}
		</button>
	{/each}
</div>
<div class="deck">
	{#each layers as { technologies, rationale }, i}
		<div class="fact" hidden={i !== open}>
			<h3>{technologies.join(", ")}</h3>
			<p><Rich text={rationale} /></p>
		</div>
	{/each}
</div>

<style>
	.pile {
		display: flex;
		flex-direction: column;
		width: calc(100% - 26px);
		margin-top: 20px;
	}

	button {
		position: relative;
		min-height: 48px;
		margin-bottom: 7px;
		padding: 0 20px;
		border-radius: min(var(--round), 16px);
		background: linear-gradient(90deg, #3a2168, #2b1750);
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.22),
			0 7px 0 #180c30,
			0 7px 0 1px rgba(190, 140, 255, 0.35);
		color: var(--ink);
		font-size: 16px;
		font-weight: 500;
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: transform 0.4s cubic-bezier(0.3, 0.7, 0.4, 1.4);
	}

	button::before {
		content: "";
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: linear-gradient(90deg, #9333ff, #d338b5);
		opacity: 0;
		transition: opacity 0.25s ease;
		z-index: -1;
	}

	button[aria-pressed="true"] {
		background: none;
		color: #fff;
		transform: translateX(26px);
	}

	button[aria-pressed="true"]::before {
		opacity: 1;
	}

	@media (hover: hover) {
		button:not([aria-pressed="true"]):hover {
			transform: translateX(10px);
		}
	}

	button:active {
		transform: translateX(18px) scale(0.985);
		transition-duration: 0.05s;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.pile {
			margin-top: 14px;
		}

		button {
			min-height: 44px;
		}
	}
</style>
