<script>
	/* The top of a card: the kind of room, then the title and one sentence. */
	export let icon;
	export let kind;
	/** The heading and one line below it. */
	export let words;
</script>

{#if kind}<p class="kind">{kind}</p>{/if}
<h2>{words[0]}</h2>
<p class="story">{words[1]}</p>

<style>
	.kind {
		margin-bottom: 6px;
		color: var(--hot);
		font-size: 13px;
		font-weight: 500;
		line-height: 18px;
		letter-spacing: 0.04em;
	}

	.story {
		color: var(--ink);
		font-size: 19px;
		line-height: 28px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.kind {
			margin-bottom: 4px;
		}

		.story {
			font-size: 17px;
			line-height: 25px;
		}
	}
</style>
