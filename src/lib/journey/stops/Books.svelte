<script>
	import { books } from "../content.js";
	import { count } from "../trip.js";

	export let act;
	let open = -1;
	let missed = false;

	export function on(name, detail) {
		if (name === "pull") pull(detail.index);
		if (name === "miss") missed = true;
	}
	function pull(i) {
		missed = false;
		open = open === i ? -1 : i;
		if (open >= 0) count("books");
		act("pull", { index: open, says: books[i].says });
	}
</script>

<div class="part">
<h2>Always in cache</h2>
<p class="story">A good answer has to come from somewhere. Garma recommends these four, so they never expire.</p>
<p class="result" aria-live="polite">
	{#if missed}Cache miss. The blank ones are for the books Garma hasn't got to yet.
	{:else if open >= 0}{books[open].says}
	{:else}Pull one out for a cache hit.{/if}
</p>
</div>
<div class="part">
<ul>
	{#each books as book, i}
		<li>
			<button class="btn" type="button" aria-pressed={i === open} on:click={() => pull(i)}>
				<strong>{book.title}</strong>
				<span>{book.author}</span>
			</button>
		</li>
	{/each}
</ul>
</div>

<style>
	ul {
		display: grid;
		gap: 12px;
		width: 100%;
		margin-top: 18px;
		list-style: none;
	}

	button {
		display: block;
		width: 100%;
		padding: 11px 18px;
		text-align: left;
	}

	strong {
		display: block;
		color: var(--ink);
		font-size: 18px;
		font-weight: 500;
		line-height: 1.35;
	}

	span {
		color: var(--soft);
		font-size: 15px;
	}

	@media (min-width: 761px) and (min-aspect-ratio: 19/20) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		button {
			height: 100%;
		}
	}

	@media (min-width: 761px) and (max-height: 560px) {
		ul {
			gap: 8px;
			margin-top: 10px;
		}

		strong {
			font-size: 14px;
		}

		span {
			font-size: 13px;
		}
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		ul {
			gap: 9px;
			margin-top: 12px;
		}

		button {
			padding: 7px 14px;
		}

		strong {
			font-size: 16px;
		}

		span {
			font-size: 14px;
		}
	}
</style>
