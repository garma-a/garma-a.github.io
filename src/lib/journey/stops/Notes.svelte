<script>
	/* What a project is and how it works. Folded on phones, so the scene stays in view. */
	import { base } from "$app/paths";

	export let project;
	export let small = false;
</script>

<details class="notes" open={!small}>
	<summary>How it works</summary>
	<ul>
		{#each project.points as point}<li>{point}</li>{/each}
	</ul>
	{#if project.stack}<p class="stack">{project.stack.join(", ")}</p>{/if}
</details>
<p class="links">
	{#if project.slug}<a href="{base}/projects/{project.slug}">Full story</a>{/if}
	{#each project.links as [label, url]}
		<a href={url} target="_blank" rel="noopener noreferrer">{label}</a>
	{/each}
</p>
