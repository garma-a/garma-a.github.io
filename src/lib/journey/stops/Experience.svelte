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

<div class="part">
<h2>The only way is up</h2>
<p class="story">Your request takes the elevator. Garma's motto designed it, so it has one direction.</p>
<div class="choices floors" role="group" aria-label="Floors">
	{#each floors as floor, i}
		<button class="btn" type="button" aria-pressed={i === step} on:click={() => go(i)}>{floor.year}</button>
	{/each}
	<button type="button" class="btn down" aria-label="Go down" on:click={down}>
		<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1 3h10L6 10z" fill="currentColor" /></svg>
	</button>
</div>
{#if complained}<p class="result" aria-live="polite">The down button was never connected.</p>{/if}
</div>
<div class="part">
<div class="deck">
	{#each floors as floor, i}
		<div class="floor" hidden={!flat && i !== step}>
			<h3>{floor.title}</h3>
			<p class="post">{floor.role}{floor.year === "Now" ? "" : `, ${floor.year}`}</p>
			<p class="body">{floor.text}</p>
			{#if floor.tags.length}<p class="stack">{floor.tags.join(", ")}</p>{/if}
			<p class="links">
				{#if floor.image}
					<a class="link" href="{base}{floor.image}" target="_blank" rel="noopener">See the document</a>
				{:else}
					<a class="link" href="#contact">Meet the engineer</a>
				{/if}
			</p>
		</div>
	{/each}
</div>
</div>

<style>
	/* The last line of every floor stays in the same place, however long the story is. */
	.floor {
		display: flex;
		flex-direction: column;
		margin-top: 20px;
	}

	.floor .links {
		margin-top: auto;
		padding-top: 14px;
	}

	.post {
		margin-top: 4px;
		color: var(--ink);
	}

	.down {
		color: var(--faint);
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.floor {
			margin-top: 12px;
		}

		/* All floors in one row, like the buttons in an elevator. */
		.floors {
			flex-wrap: nowrap;
			width: 100%;
		}

		.floors .btn {
			flex: 1 1 0;
			padding: 0;
		}

		.floors .down {
			flex: 0 0 44px;
		}
	}
</style>
