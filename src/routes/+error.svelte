<script>
	/* A page that does not exist. The scene stays off: whoever is lost wants a way back, not a download. */
	import { base } from "$app/paths";
	import { page } from "$app/stores";
	import Card from "$lib/Card.svelte";
	import Header from "$lib/Header.svelte";

	$: lost = $page.status === 404;
</script>

<svelte:head>
	<title>{lost ? "Nothing here" : "Something broke"} | Girgis Emad</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header resumeUrl={`${base}/Backend_CV.pdf`} />

<main>
	<div class="service" aria-hidden="true"><i></i><i></i></div>
	<Card>
		<h1>{$page.status}</h1>
		{#if lost}
			<p class="story">Your request took a wrong turn. This service was asleep, and it would like to stay that way.</p>
		{:else}
			<p class="story">Something broke on the way. That was not you. Trying again usually helps.</p>
		{/if}
		<p class="ways">
			<a class="btn go" href="{base}/">Back to the start</a>
			<a class="btn" href="{base}/#redis">See the projects</a>
		</p>
	</Card>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 44px;
		min-height: 100vh;
		min-height: 100svh;
		padding: 90px 14px 40px;
		background:
			radial-gradient(60vmax 22vmax at 50% 72%, rgba(150, 60, 255, 0.45), transparent 70%),
			linear-gradient(#0a0518, #25104a 60%, #120a22);
		color: var(--ink);
		font-size: 17px;
	}

	/* One of the glass services from the trip, fast asleep. */
	.service {
		position: relative;
		width: 150px;
		height: 170px;
		border-radius: 26px;
		background: linear-gradient(160deg, rgba(214, 186, 255, 0.5), rgba(120, 60, 220, 0.35) 40%, rgba(50, 20, 110, 0.7));
		box-shadow:
			inset 0 0 0 2px rgba(224, 200, 255, 0.5),
			inset 0 0 40px rgba(170, 100, 255, 0.5),
			0 40px 60px -20px rgba(150, 60, 255, 0.7);
		transform-origin: bottom;
		animation: breath 3.4s ease-in-out infinite alternate;
	}

	.service i {
		position: absolute;
		top: 62px;
		left: 34px;
		width: 28px;
		height: 6px;
		border-radius: 3px;
		background: #f5e9ff;
		box-shadow: 0 0 16px #c98bff;
	}

	.service i + i {
		left: auto;
		right: 34px;
	}

	@keyframes breath {
		to {
			transform: scale(1.02, 0.965);
		}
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

	@media (prefers-reduced-motion: reduce) {
		.service {
			animation: none;
		}
	}
</style>
