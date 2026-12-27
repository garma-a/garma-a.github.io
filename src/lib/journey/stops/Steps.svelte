<script>
	/* A card whose left side stays and whose right side turns while the visitor scrolls. Experience,
	   the tech stack and every project use it, so there is only one thing to learn. */
	import { base } from "$app/paths";

	export let entry;
	/** Which step the scroll is on. */
	export let step = 0;
	/** Scrolls to a step. */
	export let go;
	/** Shows the screens of this entry in full size. */
	export let look;
	/** Without 3D all steps are simply there, one after the other. */
	export let flat = false;
</script>

<div class="part">
	{#if entry.kind}<p class="kind"><span class="place">{entry.place}:</span> {entry.kind}</p>{/if}
	<h2>{entry.title}</h2>
	{#if entry.lead}<p class="body" class:roomy={!flat}>{entry.lead}</p>{/if}
	{#if !flat}
		<div class="tabs" role="group" aria-label={entry.title}>
			{#each entry.steps as { tab }, i}
				<button type="button" aria-pressed={i === step} on:click={() => go(i)}>{tab}</button>
			{/each}
		</div>
	{/if}
	{#if entry.links}
		<p class="doors">
			{#each entry.links as [label, url], i}
				<a class="btn small" class:go={!i} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
			{/each}
			<a class="btn small" href="{base}/projects/{entry.slug}{entry.steps[step].design ? "#design" : ""}">Read more</a>
			<button class="btn small screens" type="button" on:click={(event) => look(event.currentTarget)}>Screens</button>
		</p>
	{/if}
</div>
<div class="part">
	<div class="deck">
		{#each entry.steps as one, i}
			<div class="step" hidden={!flat && i !== step}>
				{#if one.kind}<p class="kind">{one.kind}</p>{/if}
				{#if one.head}<h3>{one.head}</h3>{/if}
				{#if one.when}<p class="when">{one.when}</p>{/if}
				{#if one.numbers}
					{#if !flat}<p class="body brief">{entry.lead}</p>{/if}
					<ul class="numbers">
						{#each one.numbers as [value, what]}<li><strong>{value}</strong> {what}</li>{/each}
					</ul>
					{#if entry.team}<p class="shows"><span>Team work:</span> {entry.team}</p>{/if}
					<p class="shows"><span>What it shows:</span> {entry.shows}</p>
				{/if}
				{#if one.points}
					<ul class="marks">
						{#each one.points as point}<li>{point}</li>{/each}
					</ul>
				{/if}
				{#if one.flow}
					<ol class="flow">
						{#each one.flow as line}<li>{line}</li>{/each}
					</ol>
				{/if}
				{#if one.tools}
					<dl class="facts">
						{#each one.tools as [, name, proof]}<div><dt>{name}</dt><dd>{proof}</dd></div>{/each}
					</dl>
				{/if}
			</div>
		{/each}
	</div>
</div>
