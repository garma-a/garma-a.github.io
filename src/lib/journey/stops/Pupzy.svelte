<script>
	import { dogs, projects } from "../content.js";
	import { count } from "../trip.js";
	import Notes from "./Notes.svelte";

	export let act;
	export let small = false;
	/** On phones one sentence has to do. The rest is in the notes. */
	export let brief = false;
	/** On a project page there is only the toy. The page says the rest. */
	export let toy = false;

	let found = [];

	export function on(name, detail) {
		if (name === "pin") drop(detail.x, detail.y);
	}

	// What ST_DWithin and ST_Distance do in the real app, on a map that is 6 km wide.
	function drop(x, y) {
		found = dogs
			.map((dog) => ({ name: dog.name, away: Math.hypot(dog.x - x, dog.y - y) }))
			.sort((a, b) => a.away - b.away)
			.slice(0, 3);
		count("dogs", 3);
		act("pin", { x, y, runners: found.map((d) => d.name) });
	}
	const anywhere = () => drop(-2.7 + Math.random() * 5.4, -1.6 + Math.random() * 3.2);
	const distance = (km) => (km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`);
</script>

{#if !toy}
	<div class="part">
	<h2>{projects.pupzy.title}</h2>
	{#if brief}<p class="story">{projects.pupzy.short}</p>{/if}
	<p class="story">Then comes a request nobody can ignore. Tap the town and see who comes running.</p>
	{#if !brief}<p class="body">{projects.pupzy.text}</p>{/if}
	</div>
{/if}
<div class="part">
<div class="choices">
	<button class="btn go" type="button" on:click={anywhere}>Report an emergency</button>
</div>
<p class="result" aria-live="polite">
	{#if found.length}
		<strong>{found[0].name}</strong> was closest at {distance(found[0].away)}. {found[1].name} ({distance(found[1].away)}) and
		{found[2].name} ({distance(found[2].away)}) are coming too.
	{:else}
		Six dogs on duty. Two of them are awake.
	{/if}
</p>
</div>
{#if !toy}<Notes project={projects.pupzy} {small} {brief} />{/if}
