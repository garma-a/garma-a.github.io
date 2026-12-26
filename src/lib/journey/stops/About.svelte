<script>
	import { profile } from "../content.js";

	export let act;

	export function on(name) {
		if (name === "flip") act("flip");
	}
</script>

<div class="part">
	<h2>About me</h2>
	<p class="body">{profile.about}</p>
</div>
<div class="part">
	<dl class="facts">
		{#each profile.facts as [name, value]}<div><dt>{name}</dt><dd>{value}</dd></div>{/each}
	</dl>
</div>
