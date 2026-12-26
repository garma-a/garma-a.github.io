<script>
	/* What a project is and how it works. Folded on phones, so the scene stays in view. */
	import { base } from "$app/paths";

	export let project;
	export let small = false;
	export let brief = false;
</script>

<div class="part">
<details class="notes" open={!small}>
	<summary>{brief ? "What it does" : "How it works"}</summary>
	{#if brief}<p class="body">{project.text}</p>{/if}
	<ul class="marks">
		{#each project.points as point}<li>{point}</li>{/each}
	</ul>
	{#if project.stack}<p class="stack">{project.stack.join(", ")}</p>{/if}
</details>
<p class="links">
	{#if project.slug}<a class="btn small" href="{base}/projects/{project.slug}">Full story</a>{/if}
	{#each project.links as [label, url]}
		<a class="link" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
	{/each}
</p>
</div>
