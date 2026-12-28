<script>
	/* A page that does not exist. One still picture of the street instead of the scene: whoever is
	   lost wants a way back, not a download. */
	import { base } from "$app/paths";
	import { page } from "$app/stores";
	import Card from "$lib/Card.svelte";
	import Header from "$lib/Header.svelte";
	import { frameName } from "$lib/journey/film.js";

	$: lost = $page.status === 404;
</script>

<svelte:head>
	<title>{lost ? "Nothing here" : "Something broke"} | Girgis Emad</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header resumeUrl={`${base}/Backend_CV.pdf`} />

<main>
	<img src="{base}{frameName(8)}" alt="" />
	<Card>
		<h1>{$page.status}</h1>
		{#if lost}
			<p class="story">Wrong turn. There is nothing on this street.</p>
		{:else}
			<p class="story">Something broke on the way. That was not you. Trying again usually helps.</p>
		{/if}
		<p class="ways">
			<a class="btn go" href="{base}/">Back to the start</a>
			<a class="btn" href="{base}/#projects">See the projects</a>
		</p>
	</Card>
</main>

<style>
	main {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		min-height: 100vh;
		min-height: 100svh;
		padding: 90px 14px 24px;
		background: #14161d;
		color: var(--ink);
		font-size: 17px;
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	h1 {
		font-size: 72px;
		font-weight: 500;
		line-height: 1;
		letter-spacing: -0.03em;
	}

	.story {
		margin-top: 14px;
		font-size: 18px;
		line-height: 1.5;
	}

	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 22px;
	}
</style>
