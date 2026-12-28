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

	const built = (point) => {
		const cut = point.search(/ with | that | can |, |: /);
		if (cut > 3 && cut < 46) return [point.slice(0, cut), point.slice(cut)];
		return [null, point];
	};
	const figure = (value) => (typeof value === "number" ? value.toLocaleString("en") : value);
</script>

<div class="lead">
	{#if entry.kind}
		<p class="kind">{#if entry.place}<span class="place">{entry.place}</span>{/if}{entry.kind}</p>
	{/if}
	<h2>{entry.title}</h2>
	{#if entry.lead}
		<p class="line">{entry.lead}</p>
	{:else if !flat}
		<!-- Wide cards have room for the headline of a step here, phones show it above its text. -->
		<div class="deck who">
			{#each entry.steps as one, i}
				<div hidden={i !== step}>
					{#if one.kind}<p class="kind">{one.kind}</p>{/if}
					<h3>{one.head}</h3>
					{#if one.when}<p class="when">{one.when}</p>{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>
{#if !flat}
	<div class="tabs" role="group" aria-label={entry.title}>
		{#each entry.steps as { tab }, i}
			<button type="button" aria-pressed={i === step} on:click={() => go(i)}>{tab}</button>
		{/each}
	</div>
{/if}
<div class="page">
	<div class="deck">
		{#each entry.steps as one, i}
			<div class="step" hidden={!flat && i !== step}>
				<div class="top" class:again={!entry.lead}>
					{#if one.kind}<p class="kind">{one.kind}</p>{/if}
					{#if one.head}<h3>{one.head}</h3>{/if}
					{#if one.when}<p class="when">{one.when}</p>{/if}
				</div>
				{#if one.numbers}
					{#if !flat}<p class="body brief">{entry.lead}</p>{/if}
					<ul class="numbers">
						{#each one.numbers as [value, what]}<li><strong>{value}</strong> {what}</li>{/each}
					</ul>
					{#if entry.team}<p class="shows"><span>My part</span> {entry.team}</p>{/if}
					{#if entry.shows}<p class="shows"><span>What it shows</span> {entry.shows}</p>{/if}
				{/if}
				{#if one.points && one.bars}
					<p class="delta">
						<span><strong>{figure(one.bars.from[1])}</strong> {one.bars.from[0]}</span>
						<span class="to" aria-hidden="true">→</span>
						<span><strong>{figure(one.bars.to[1])}</strong> {one.bars.to[0]}</span>
					</p>
					<p class="unit">{one.bars.unit}</p>
					<ul class="built">
						{#each one.points as point}<li>{point}</li>{/each}
					</ul>
				{:else if one.points}
					<ul class="built">
						{#each one.points as point}
							{@const [name, rest] = one.tab === "What I built" ? built(point) : [null, point]}
							<li>{#if name}<strong>{name}</strong>{rest}{:else}{point}{/if}</li>
						{/each}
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
{#if entry.links}
	<p class="doors">
		{#each entry.links as [label, url], i}
			<a class="btn" class:go={!i} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
		{/each}
		<a class="btn" href="{base}/projects/{entry.slug}{entry.steps[step].design ? "#design" : ""}">Read more</a>
		<button class="btn screens" type="button" on:click={(event) => look(event.currentTarget)}>Screens</button>
	</p>
{/if}
