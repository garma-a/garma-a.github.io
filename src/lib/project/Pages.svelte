<script>
	/* A card with several pages next to each other. They turn with a swipe or with the arrows. */
	import { nearest, slideTo } from "./row.js";
	import Turns from "./Turns.svelte";

	export let items;
	export let one = "page";

	let row;
	let at = 0;
</script>

<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
<div class="row" bind:this={row} on:scroll|passive={() => (at = nearest(row))} tabindex={items.length > 1 ? 0 : undefined} role="group" aria-label="{items.length} pages, one next to the other">
	{#each items as item, i}
		<div class="page" class:there={i === at}><slot {item} {i} /></div>
	{/each}
</div>
<Turns {at} count={items.length} {one} go={(i) => slideTo(row, i)} />

<style>
	.row {
		position: relative;
		display: flex;
		gap: 28px;
		align-self: stretch;
		margin: 18px -28px 14px;
		padding: 0 28px;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}

	.row::-webkit-scrollbar {
		display: none;
	}

	.page {
		flex: 0 0 100%;
		min-width: 0;
		scroll-snap-align: center;
		scroll-snap-stop: always;
		opacity: 0.35;
		transition: opacity 0.3s ease;
	}

	.page.there {
		opacity: 1;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.row {
			gap: 18px;
			margin: 12px -18px 12px;
			padding: 0 18px;
		}
	}
</style>
