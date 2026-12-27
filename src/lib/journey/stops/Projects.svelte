<script>
	/* The table of contents of the most important part. */
	import { order, projects } from "../content.js";
</script>

<div class="part">
	<h2>Now: the projects</h2>
	<p class="body">Four systems I built. For each one you see the real screens, how it is designed, and what came out of it.</p>
</div>
<div class="part">
	<ol class="list">
		{#each order as id}
			<li><a href="#{id}"><strong>{projects[id].name}</strong> <span>{projects[id].kind}</span></a></li>
		{/each}
	</ol>
</div>
