<script>
	export let entry;
</script>

<div class="part">
	<h2>{entry.title}</h2>
	<p class="body">Smaller work, all of it public. Open a line to read the code.</p>
</div>
<div class="part">
	<ul class="list">
		{#each entry.works as [kind, name, text, url]}
			<li>
				<a href={url} target="_blank" rel="noopener noreferrer"><strong>{name}</strong> <span><b>{kind}.</b> {text}</span></a>
			</li>
		{/each}
	</ul>
</div>
