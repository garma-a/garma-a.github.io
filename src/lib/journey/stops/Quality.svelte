<script>
	export let act;

	// The limits of a single result. The real service also looks at the 11 results before it.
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
		act("measure", result);
	}
</script>

<div class="part">
<h2 class="try">Try it: be the lab machine</h2>
<div class="lab">
	<label for="lab-value">Lab result <output>{value} mg/dL</output></label>
	<input id="lab-value" type="range" min="84" max="116" bind:value />
	<button class="btn go" type="button" on:click={test}>Test it</button>
</div>
<p class="result" aria-live="polite">
	{#if !result}
		A healthy result is 100, give or take 8. Move the slider and test one.
	{:else}
		<strong class={result.status.toLowerCase()}>{result.status}</strong>
		{result.value} is {Math.abs(result.z).toFixed(2)} deviations from the mean.
		{#if result.status === "FAIL"}Rule 1_3s: everybody in this section of the lab gets an alert.
		{:else if result.status === "WARNING"}Rule 1_2s: a warning, before it gets serious.
		{:else}All good, nobody gets an alert.{/if}
	{/if}
</p>
</div>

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
		font-size: 16px;
		line-height: 24px;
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
