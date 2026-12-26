<script>
	import { dogs } from "../content.js";

	export let act;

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
		act("pin", { x, y, runners: found.map((d) => d.name) });
	}
	const anywhere = () => drop(-2.7 + Math.random() * 5.4, -1.6 + Math.random() * 3.2);
	const distance = (km) => (km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`);
</script>

<div class="part">
<h2 class="try">Try it: who is closest?</h2>
<div class="choices">
	<button class="btn go" type="button" on:click={anywhere}>Report an emergency</button>
</div>
<p class="result" aria-live="polite">
	{#if found.length}
		<strong>{found[0].name}</strong> was closest at {distance(found[0].away)}. {found[1].name} ({distance(found[1].away)}) and
		{found[2].name} ({distance(found[2].away)}) are coming too.
	{:else}
		This is how the app finds help nearby: it sorts by real distance.
	{/if}
</p>
</div>
