<script>
	import { onDestroy } from "svelte";
	import { openSource } from "../content.js";
	import { note } from "../trip.js";
	import Notes from "./Notes.svelte";

	export let act;
	export let small = false;
	/** On phones one sentence has to do. The rest is in the notes. */
	export let brief = false;

	let stage = "idle";
	let timer;

	function open() {
		stage = "review";
		act("open");
		timer = setTimeout(() => (stage = "approved"), 2600);
	}
	function merge() {
		stage = "merged";
		note({ merged: true });
		act("merge");
	}
	export function on(name) {
		if (name !== "next") return;
		if (stage === "idle") open();
		else if (stage === "approved") merge();
	}
	onDestroy(() => clearTimeout(timer));
</script>

<div class="part">
<h2>{openSource.title}</h2>
{#if brief}<p class="story">{openSource.short}</p>{/if}
<p class="story">Here your request turns into a commit, and has to get past a reviewer.</p>
{#if !brief}<p class="body">{openSource.text}</p>{/if}
</div>
<div class="part">
<div class="choices">
	{#if stage === "idle"}
		<button class="btn go" type="button" on:click={open}>Open a pull request</button>
	{:else if stage === "review"}
		<button class="btn go" type="button" disabled>Waiting for review</button>
	{:else if stage === "approved"}
		<button class="btn go" type="button" on:click={merge}>Merge it</button>
	{:else}
		<button class="btn" type="button" on:click={open}>Do it again</button>
	{/if}
</div>
<p class="result" aria-live="polite">
	{#if stage === "idle"}Garma's own pull request went through the same way.
	{:else if stage === "review"}One reviewer is reading every line. Slowly.
	{:else if stage === "approved"}Approved, with zero comments. This never happens.
	{:else}Merged into the main line. That is worth 99 balloons.{/if}
</p>
</div>
<Notes project={openSource} {small} {brief} />
