<script>
	/* Previous, where we are, next. */
	import Icon from "../Icon.svelte";

	export let at;
	export let count;
	/** What one of them is called, for people who can't see the arrows. */
	export let one = "page";
	export let go;
</script>

{#if count > 1}
	<div class="turns">
		<button class="btn" type="button" disabled={at === 0} aria-label="Previous {one}" on:click={() => go(at - 1)}>
			<Icon name="chevron-left" />
		</button>
		<span aria-live="polite">{at + 1} of {count}</span>
		<button class="btn" type="button" disabled={at === count - 1} aria-label="Next {one}" on:click={() => go(at + 1)}>
			<Icon name="chevron-right" />
		</button>
	</div>
{/if}

<style>
	.turns {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.btn {
		width: 48px;
		min-height: 44px;
		padding: 0;
		border-radius: 10px;
		font-size: 24px;
	}

	span {
		min-width: 52px;
		color: var(--soft);
		font-size: 16px;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}
</style>
