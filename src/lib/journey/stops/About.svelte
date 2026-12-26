<script>
	import { profile } from "../content.js";

	export let act;
	export let small = false;

	let flipped = false;
	export function on(name) {
		if (name === "flip") flip();
	}
	function flip() {
		flipped = !flipped;
		act("flip");
	}
</script>

<div class="part">
<h2>First, security</h2>
<p class="story">Every request has to say who it is for. Yours is for Garma, so the gate prints the badge.</p>
<p class="body">{profile.about}</p>
</div>
<div class="part">
<details class="notes" open={!small}>
	<summary>On the record</summary>
	<dl>
		{#each profile.facts as [key, value]}
			<div><dt>{key}</dt><dd>{value}</dd></div>
		{/each}
	</dl>
</details>
<div class="choices">
	<button class="btn" type="button" on:click={flip}>{flipped ? "Turn it back" : "Check the back"}</button>
</div>
</div>

<style>
	dl {
		width: 100%;
		margin-top: 6px;
	}

	dl div {
		display: grid;
		grid-template-columns: 116px 1fr;
		gap: 12px;
		padding: 7px 0;
		border-top: 1px solid var(--edge);
		font-size: 16px;
		line-height: 1.4;
	}

	dt {
		color: var(--soft);
	}

	dd {
		color: var(--ink);
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		dl div {
			grid-template-columns: 104px 1fr;
			padding: 5px 0;
			font-size: 15px;
		}
	}
</style>
