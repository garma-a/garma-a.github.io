<script>
	import { dogs, projects } from "../content.js";
	import { count } from "../trip.js";
	import Notes from "./Notes.svelte";

	export let act;
	export let small = false;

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

<h2>{projects.pupzy.title}</h2>
<p class="story">Then comes a request nobody can ignore. Tap the map and see who comes running.</p>
<p class="body">{projects.pupzy.text}</p>
<div class="choices">
	<button class="go" type="button" on:click={anywhere}>Report an emergency</button>
</div>
<p class="result" aria-live="polite">
	{#if found.length}
		<strong>{found[0].name}</strong> was closest at {distance(found[0].away)}. {found[1].name} ({distance(found[1].away)}) and
		{found[2].name} ({distance(found[2].away)}) are coming too.
	{:else}
		Six dogs on duty. Two of them are awake.
	{/if}
</p>
<Notes project={projects.pupzy} {small} />
