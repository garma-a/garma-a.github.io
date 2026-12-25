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

<h2>Always in cache</h2>
<p class="story">A good answer has to come from somewhere. Garma recommends these four, so they never expire.</p>
<ul>
	{#each books as book, i}
		<li>
			<button type="button" aria-pressed={i === open} on:click={() => pull(i)}>
				<strong>{book.title}</strong>
				<span>{book.author}</span>
			</button>
		</li>
	{/each}
</ul>
<p class="result" aria-live="polite">
	{#if missed}Cache miss. The blank ones are for the books Garma hasn't got to yet.
	{:else if open >= 0}{books[open].says}
	{:else}Pull one out for a cache hit.{/if}
</p>

<style>
	ul {
		width: 100%;
		margin-top: 18px;
		list-style: none;
	}

	button {
		display: block;
		width: 100%;
		padding: 11px 0;
		border-top: 1px solid var(--edge);
		background: none;
		text-align: left;
		cursor: pointer;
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

	button:hover strong,
	button[aria-pressed="true"] strong {
		text-decoration: underline;
		text-decoration-color: var(--hot);
		text-underline-offset: 5px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		button {
			padding: 7px 0;
		}
	}
</style>
