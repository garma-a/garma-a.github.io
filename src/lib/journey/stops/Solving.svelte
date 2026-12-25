<script>
	import { base } from "$app/paths";
	import { solved } from "../content.js";
	import { count, trip } from "../trip.js";

	export let act;

	export function on(name, detail) {
		if (name === "squash") squash(detail);
	}
	let busy = false;
	function squash(detail = {}) {
		if (busy) return;
		busy = true;
		setTimeout(() => (busy = false), 1300);
		count("bugs");
		act("squash", detail);
	}
	const total = solved.reduce((sum, s) => sum + s.count, 0);
</script>

<h2>{total} problems, one ball each</h2>
<p class="story">Requests attract bugs. Garma learned to deal with them here. Every ball is one solved problem, so go ahead and count.</p>
<ul class="sites">
	{#each solved as site}
		<li>
			<strong>{site.count}</strong>
			<span><a href={site.link} target="_blank" rel="noopener noreferrer">{site.name}</a> <span class="where">{site.note}</span></span>
			<a class="proof" href="{base}{site.image}" target="_blank" rel="noopener">Screenshot</a>
		</li>
	{/each}
</ul>
<div class="choices">
	<button class="go" type="button" on:click={() => squash()}>Squash a bug</button>
</div>
<p class="result" aria-live="polite">
	{#if $trip.bugs}
		{$trip.bugs} squashed. {$trip.bugs > 4 ? "New ones keep coming. Welcome to software." : "Another one just crawled in."}
	{:else}Four bugs got in with your request. You can also tap them.{/if}
</p>

<style>
	.sites {
		width: 100%;
		margin-top: 18px;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 62px 1fr auto;
		gap: 12px;
		align-items: baseline;
		padding: 9px 0;
		border-top: 1px solid var(--edge);
		color: var(--soft);
		font-size: 16px;
		line-height: 1.4;
	}

	strong {
		color: var(--ink);
		font-size: 26px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	a {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: var(--hot);
		text-underline-offset: 4px;
	}

	.proof {
		color: var(--soft);
		font-size: 15px;
		text-decoration-color: var(--edge);
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		li {
			padding: 4px 0;
			font-size: 15px;
		}

		strong {
			font-size: 22px;
		}

		.where {
			display: none;
		}
	}
</style>
