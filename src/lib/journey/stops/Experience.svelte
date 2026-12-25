<script>
	import { base } from "$app/paths";
	import { floors } from "../content.js";

	export let act;
	/** Which floor the scroll is on. */
	export let step = 0;
	/** Scrolls to a floor. */
	export let go;
	export let flat = false;

	let complained = false;
	$: act("floor", { index: step });

	export function on(name) {
		if (name === "up") go(Math.min(floors.length - 1, step + 1));
	}
	function down() {
		complained = true;
		act("down");
	}
</script>

<h2>The only way is up</h2>
<p class="story">Your request takes the elevator. Garma's motto designed it, so it has one direction.</p>
<div class="choices floors" role="group" aria-label="Floors">
	{#each floors as floor, i}
		<button type="button" aria-pressed={i === step} on:click={() => go(i)}>{floor.year}</button>
	{/each}
	<button type="button" class="down" aria-label="Go down" on:click={down}>
		<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1 3h10L6 10z" fill="currentColor" /></svg>
	</button>
</div>
<div class="deck">
	{#each floors as floor, i}
		<div class="floor" hidden={!flat && i !== step}>
			<h3>{floor.title}</h3>
			<p class="post">{floor.role}{floor.year === "Next" ? "" : `, ${floor.year}`}</p>
			<p class="body">{floor.text}</p>
			{#if floor.tags.length}<p class="stack">{floor.tags.join(", ")}</p>{/if}
			<p class="links">
				{#if floor.image}
					<a href="{base}{floor.image}" target="_blank" rel="noopener">See the document</a>
				{:else}
					<a href="#contact">Put me on that floor</a>
				{/if}
			</p>
		</div>
	{/each}
</div>
{#if complained}<p class="result" aria-live="polite">The down button was never connected.</p>{/if}

<style>
	.floor {
		margin-top: 20px;
	}

	h3 {
		color: var(--ink);
		font-size: 24px;
		font-weight: 500;
		line-height: 1.25;
	}

	.post {
		margin-top: 4px;
		color: var(--ink);
	}

	.down {
		color: #5b6672;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.floor {
			margin-top: 12px;
		}

		h3 {
			font-size: 20px;
		}
	}
</style>
