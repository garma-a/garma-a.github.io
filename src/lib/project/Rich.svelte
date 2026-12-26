<script>
	/* Text from the project data. `Words in backticks` are code. */
	export let text;
</script>

{#each text.split("`") as part, i}{#if i % 2}<code>{part}</code>{:else}{part}{/if}{/each}

<style>
	code {
		padding: 1px 6px;
		border-radius: 6px;
		background: rgba(190, 130, 255, 0.16);
		color: var(--light);
		font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
		font-size: 0.88em;
		overflow-wrap: anywhere;
	}
</style>
