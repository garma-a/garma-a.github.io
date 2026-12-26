<script>
	export let entry;
</script>

<div class="part">
	<h2>{entry.title}</h2>
	<h3 class="under">{entry.degree}</h3>
	<p class="body">{entry.school}</p>
</div>
<div class="part">
	<dl class="facts">
		{#each entry.facts as [name, value]}<div><dt>{name}</dt><dd>{value}</dd></div>{/each}
	</dl>
</div>
