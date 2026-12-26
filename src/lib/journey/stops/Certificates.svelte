<script>
	import { base } from "$app/paths";
	import { certificates } from "../content.js";
	import { note, trip } from "../trip.js";

	export let act;
	/** Which certificate the scroll is on. */
	export let step = 0;
	/** Scrolls to a certificate. */
	export let go;
	export let flat = false;

	const last = certificates.length - 1;
	$: act("show", { index: step });

	export function on(name, { index }) {
		if (name === "pick") go(index);
		if (name === "stamped" && !$trip.stamps.includes(index)) note({ stamps: [...$trip.stamps, index] });
	}
</script>

<div class="part lead">
<h2>Paperwork</h2>
<p class="story">Twelve certificates, and a stamp that takes its job far too seriously.</p>
{#if !flat}
	<div class="choices turn">
		<button class="btn" type="button" disabled={step === 0} on:click={() => go(step - 1)}>Previous</button>
		<button class="btn" type="button" disabled={step === last} on:click={() => go(step + 1)}>Next</button>
		<span aria-live="polite">{step + 1} of {certificates.length}</span>
	</div>
{/if}
</div>
<div class="part">
<div class="deck">
	{#each certificates as entry, i}
		<div class="entry" hidden={!flat && i !== step}>
			<h3>{entry.title}</h3>
			<p class="by">{entry.by}{entry.year ? `, ${entry.year}` : ""}</p>
			<p class="body">{entry.text}</p>
			<p class="links">
				<a class="link" href="{base}{entry.image}" target="_blank" rel="noopener">Open the certificate</a>
				{#if entry.link}<a class="link" href={entry.link[1]} target="_blank" rel="noopener noreferrer">{entry.link[0]}</a>{/if}
			</p>
		</div>
	{/each}
</div>
</div>

<style>
	.entry {
		width: 100%;
		margin-top: 22px;
	}

	.by {
		margin-top: 4px;
		color: var(--ink);
	}

	.turn {
		align-items: center;
	}

	.turn span {
		margin-left: 6px;
		color: var(--soft);
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.entry {
			margin-top: 12px;
		}
	}
</style>
