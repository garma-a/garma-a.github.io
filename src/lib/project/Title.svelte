<script>
	/* The top of a card: what it holds in plain words, then how this world would say it. */
	import Icon from "../Icon.svelte";

	export let icon;
	export let kind;
	/** The heading and one line below it. */
	export let words;
</script>

<p class="kind"><Icon name={icon} />{kind}</p>
<h2>{words[0]}</h2>
<p class="story">{words[1]}</p>

<style>
	.kind {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 8px;
		color: var(--light);
		font-size: 16px;
		font-weight: 500;
	}

	.kind :global(svg) {
		font-size: 20px;
	}

	.story {
		color: var(--soft);
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.kind {
			margin-bottom: 5px;
			font-size: 15px;
		}
	}
</style>
