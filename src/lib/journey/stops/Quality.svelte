<script>
	import { projects } from "../content.js";
	import { count } from "../trip.js";
	import Notes from "./Notes.svelte";

	export let act;
	export let small = false;
	/** On phones one sentence has to do. The rest is in the notes. */
	export let brief = false;
	/** On a project page there is only the toy. The page says the rest. */
	export let toy = false;

	// The same limits as the real service: qc-results.service.ts in the project.
	const MEAN = 100;
	const DEVIATION = 4;
	const judge = (value) => {
		const z = (value - MEAN) / DEVIATION;
		const status = Math.abs(z) > 3 ? "FAIL" : Math.abs(z) > 2 ? "WARNING" : "PASS";
		return { z, status };
	};

	let value = 103;
	let result = null;
	$: now = judge(value);

	export function on(name) {
		if (name === "poke") {
			value = 84 + Math.round(Math.random() * 32);
			test();
		}
	}
	function test() {
		result = { value, ...judge(value) };
		if (result.status !== "PASS") count("alarms");
		act("measure", result);
	}
</script>

{#if !toy}
	<div class="part">
	<h2>{projects.quality.title}</h2>
	{#if brief}<p class="story">{projects.quality.short}</p>{/if}
	<p class="story">Before it goes any further, your request gets a blood test.</p>
	{#if !brief}<p class="body">{projects.quality.text}</p>{/if}
	</div>
{/if}
<div class="part">
<div class="lab">
	<label for="lab-value">Lab result <output>{value} mg/dL</output></label>
	<input id="lab-value" type="range" min="84" max="116" bind:value />
	<button class="btn go" type="button" on:click={test}>Test it</button>
</div>
<p class="result" aria-live="polite">
	{#if !result}
		The control lot says 100, give or take 4. Pick something worrying.
	{:else}
		<strong class={result.status.toLowerCase()}>{result.status}</strong>
		{result.value} is {Math.abs(result.z).toFixed(2)} deviations from the mean.
		{#if result.status === "FAIL"}Rule 1_3s: everyone in the section gets a high priority alert.
		{:else if result.status === "WARNING"}Rule 1_2s: the section gets a medium priority alert.
		{:else}Nobody gets woken up.{/if}
	{/if}
</p>
</div>
{#if !toy}<Notes project={projects.quality} {small} {brief} />{/if}

<style>
	.lab {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 6px 14px;
		align-items: center;
		width: 100%;
		margin-top: 18px;
	}

	label {
		grid-column: 1 / -1;
		display: flex;
		justify-content: space-between;
		color: var(--soft);
	}

	output {
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}

	input {
		width: 100%;
		height: 44px;
		accent-color: var(--hot);
		cursor: pointer;
	}
</style>
