<script>
	/* The technology stack as a plain list. The open layer explains itself below. */
	import Rich from "./Rich.svelte";

	export let layers;
	let open = 0;
</script>

<div class="pile" role="group" aria-label="Layers">
	{#each layers as { layer }, i}
		<button type="button" aria-pressed={i === open} on:click={() => (open = i)}>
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
		width: 100%;
		margin-top: 16px;
	}

	button {
		min-height: 44px;
		padding: 8px 0;
		border-top: 1px solid rgba(255, 255, 255, 0.09);
		background: none;
		color: var(--soft);
		font-size: 17px;
		font-weight: 500;
		line-height: 27px;
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	button:first-child {
		border-top: 0;
	}

	button[aria-pressed="true"] {
		color: var(--ink);
		box-shadow: inset 2px 0 0 var(--hot);
		padding-left: 12px;
	}

	.fact p {
		margin-top: 6px;
		color: var(--soft);
		font-size: 17px;
		line-height: 27px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		button,
		.fact p {
			font-size: 16px;
			line-height: 24px;
		}
	}
</style>
