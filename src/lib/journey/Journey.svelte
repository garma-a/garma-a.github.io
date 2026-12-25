<script>
	import "@fontsource/space-grotesk/400.css";
	import "@fontsource/space-grotesk/500.css";
	import "@fontsource/space-grotesk/600.css";
	import { base } from "$app/paths";
	import { onMount } from "svelte";
	import Terminal from "./Terminal.svelte";
	import { skillGroups } from "./skills.js";

	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl = `${base}/Backend_CV.pdf`;
	export let linkedinUrl = "#";

	let root;
	let stage;
	let canvas;
	let bubble;
	let tag;
	let machine = null;

	// Without 3D (no WebGL, or reduced motion) the same content reads as a normal page.
	let flat = false;
	let quip = "";
	let tagText = "";
	let picked = Object.fromEntries(skillGroups.map((g) => [g.id, g.skills[0].id]));
	let current = "home";

	const stops = [
		{ id: "home", label: "You" },
		...skillGroups.map((g, i) => ({ id: i ? g.id : "skills", label: g.title.replace(/^The /, "") })),
		{ id: "redis", label: "Redis" },
	];

	function poke(id) {
		const group = skillGroups.find((g) => g.skills.some((s) => s.id === id));
		picked = { ...picked, [group.id]: id };
		quip = group.skills.find((s) => s.id === id).quip;
		machine?.poke(id);
	}

	// Services further down the rail can be clicked too: the request rides over to them.
	function pokeInScene(id) {
		poke(id);
		const group = skillGroups.find((g) => g.skills.some((s) => s.id === id));
		const stop = root.querySelector(`[data-stop="${group.id}"]`);
		if (stop.id !== current) rideTo(stop.id);
	}

	/* Riding: scrolls to a stop slowly enough to enjoy the trip. */
	let ride = 0;
	function stopRide() {
		cancelAnimationFrame(ride);
		ride = 0;
	}
	function follow(event, id) {
		if (flat) return;
		event.preventDefault();
		rideTo(id);
	}
	function rideTo(id) {
		const stop = document.getElementById(id);
		stopRide();
		const from = scrollY;
		const rest = Math.max(0, (stop.offsetHeight - innerHeight) / 2);
		const to = stop.getBoundingClientRect().top + from + (id === "home" ? 0 : rest);
		const time = Math.min(6500, Math.max(1200, (Math.abs(to - from) / innerHeight) * 1700));
		let start;
		const step = (now) => {
			start ??= now;
			const t = Math.min(1, (now - start) / time);
			const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
			scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
			ride = t < 1 ? requestAnimationFrame(step) : 0;
		};
		ride = requestAnimationFrame(step);
	}

	onMount(() => {
		let gone = false;
		const still = matchMedia("(prefers-reduced-motion: reduce)");
		flat = still.matches;

		if (!flat) {
			import("./machine.js")
				.then(({ createMachine }) =>
					createMachine({ root, stage, canvas, bubble, tag, groups: skillGroups, onPoke: pokeInScene })
				)
				.then((ready) => {
					if (gone) ready.destroy();
					else machine = ready;
				})
				.catch((error) => {
					console.warn("The 3D journey could not start, showing the plain page.", error);
					flat = true;
				});
		}

		const seen = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) current = entry.target.id;
			},
			{ rootMargin: "-50% 0px -50% 0px" }
		);
		root.querySelectorAll("[data-stop]").forEach((stop) => seen.observe(stop));

		const interrupts = ["wheel", "touchstart", "keydown"];
		interrupts.forEach((type) => addEventListener(type, stopRide, { passive: true }));
		return () => {
			gone = true;
			stopRide();
			seen.disconnect();
			interrupts.forEach((type) => removeEventListener(type, stopRide));
			machine?.destroy();
		};
	});
</script>

<div class="journey" class:flat class:ready={machine} bind:this={root}>
	<div class="stage" bind:this={stage}>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<div class="bubble" bind:this={bubble} aria-live="polite">{quip}</div>
		<div class="tag" bind:this={tag} aria-hidden="true">{tagText}</div>
	</div>

	<section class="stop first" id="home" data-stop="home">
		{#if flat}<img class="still" src="{base}/imgs/journey/gateway.webp" alt="" />{/if}
		<div class="pane">
			<p class="open"><i></i>Available for opportunities</p>
			<h1>{name}</h1>
			<p class="role">{title}. Can do full stack with Next.js.</p>
			<p class="motto">{motto.charAt(0) + motto.slice(1).toLowerCase()}.</p>
			<div class="actions">
				<a class="go" href="#skills" on:click={(e) => follow(e, "skills")}>Send a request</a>
				<a href={resumeUrl} target="_blank" download>Resume</a>
				<a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
			</div>
		</div>
	</section>

	{#each skillGroups as group, i}
		<section class="stop" id={i ? group.id : "skills"} data-stop={group.id}>
			<div class="pane">
				<h2>{group.title}</h2>
				{#if !flat}<p>{group.line}</p>{/if}
				<div class="names" role="group" aria-label="{group.title}: pick one to read about it">
					{#each group.skills as skill}
						<button type="button" aria-pressed={picked[group.id] === skill.id} on:click={() => poke(skill.id)}>
							{skill.name}
						</button>
					{/each}
				</div>
				{#each group.skills as skill}
					<div class="fact" hidden={!flat && picked[group.id] !== skill.id}>
						<h3>{skill.name}</h3>
						<p>{skill.d}</p>
						<p>{skill.d2}</p>
					</div>
				{/each}
			</div>
		</section>
	{/each}

	<section class="stop last" id="redis" data-stop="redis">
		<div class="pane">
			<h2>Redis, built from scratch in Go</h2>
			<Terminal {machine} onKey={(key) => (tagText = key)} />
		</div>
	</section>

	<nav class="map" aria-label="Stops on the journey">
		{#each stops as stop}
			<a href="#{stop.id}" aria-current={current === stop.id ? "true" : undefined} on:click={(e) => follow(e, stop.id)}>
				<span>{stop.label}</span>
			</a>
		{/each}
	</nav>
</div>

<style>
	.journey {
		--hot: #ff5a1f;
		--on-hot: #160600;
		--ink: #eef1f4;
		--soft: #a9b1bb;
		--edge: rgba(255, 255, 255, 0.16);
		--panel: rgba(12, 14, 17, 0.86);
		position: relative;
		background: #07080a;
		color: var(--ink);
		font-size: 17px;
		line-height: 1.55;
	}

	.journey :global(*) {
		font-family: "Space Grotesk", system-ui, sans-serif;
	}

	.journey :global(:focus-visible) {
		outline: 2px solid var(--hot);
		outline-offset: 3px;
	}

	/* ═══ The 3D stage stays put while the stops scroll over it ═══ */
	.stage {
		position: sticky;
		top: 0;
		height: 100vh;
		margin-bottom: -100vh;
		overflow: hidden;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 0.9s ease;
	}

	.ready canvas {
		opacity: 1;
	}

	.bubble,
	.tag {
		position: absolute;
		left: 0;
		top: 0;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.2s ease;
	}

	.bubble {
		width: max-content;
		max-width: min(290px, 80vw);
		padding: 10px 14px;
		border-radius: 14px 14px 14px 3px;
		background: var(--ink);
		color: #0d0f12;
		font-size: 16px;
		font-weight: 500;
		line-height: 1.35;
	}

	.tag {
		max-width: 180px;
		padding: 2px 9px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		border-radius: 6px;
		background: var(--hot);
		color: var(--on-hot);
		font-size: 14px;
		font-weight: 600;
	}

	/* ═══ Stops ═══ */
	.stop {
		position: relative;
		height: 170vh;
		min-height: 0;
		padding: 0;
		content-visibility: visible;
		contain-intrinsic-size: none;
		pointer-events: none;
	}

	.first {
		height: 210vh;
	}

	.last {
		height: auto;
	}

	.pane {
		position: sticky;
		top: 0;
		min-height: 100vh;
		min-height: 100svh;
		padding: 90px 20px 50px max(9%, 20px);
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;
	}

	.stop:not(.first) .pane {
		background: linear-gradient(90deg, rgba(7, 8, 10, 0.9) 20%, rgba(7, 8, 10, 0.55) 36%, transparent 54%);
	}

	/* The first words scroll away, so nothing covers the trip through the gateway. */
	.first .pane {
		position: relative;
	}

	.pane > :global(*) {
		max-width: 440px;
		pointer-events: auto;
	}

	h1,
	h2 {
		font-weight: 500;
		line-height: 1.05;
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--ink);
	}

	h1 {
		font-size: clamp(46px, 7vw, 96px);
	}

	h2 {
		font-size: clamp(32px, 3.6vw, 50px);
	}

	h2 + p {
		margin-top: 16px;
		color: var(--soft);
	}

	.open {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 18px;
		font-size: 16px;
		color: var(--soft);
	}

	.open i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #4ade80;
	}

	.role {
		margin-top: 20px;
		font-size: 20px;
		line-height: 1.4;
	}

	.motto {
		margin-top: 6px;
		color: var(--soft);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 28px;
	}

	.actions a,
	.names button {
		display: inline-flex;
		align-items: center;
		min-height: 46px;
		padding: 0 18px;
		border: 1px solid var(--edge);
		border-radius: 8px;
		background: var(--panel);
		color: var(--ink);
		font-size: 16px;
		cursor: pointer;
		transition: border-color 0.2s ease;
	}

	.actions a:hover,
	.names button:hover {
		border-color: rgba(255, 255, 255, 0.45);
	}

	.actions .go {
		background: var(--hot);
		border-color: var(--hot);
		color: var(--on-hot);
		font-weight: 600;
	}

	.actions .go:hover {
		background: #ff7440;
	}

	.names {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px;
	}

	.names button {
		min-height: 44px;
		padding: 0 14px;
	}

	.names button[aria-pressed="true"] {
		border-color: var(--ink);
	}

	.fact {
		margin-top: 22px;
	}

	.fact h3 {
		font-size: 20px;
		font-weight: 600;
		color: var(--ink);
	}

	.fact p {
		margin-top: 6px;
		color: var(--soft);
	}

	/* ═══ Stop list on the right edge ═══ */
	.map {
		position: sticky;
		bottom: 50vh;
		z-index: 2;
		float: right;
		height: 0;
		margin-right: 14px;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: center;
	}

	.map a {
		position: relative;
		flex: none;
		width: 32px;
		height: 32px;
	}

	.map a::after {
		content: "";
		position: absolute;
		right: 6px;
		top: 15px;
		width: 10px;
		height: 2px;
		background: rgba(255, 255, 255, 0.45);
		transition: width 0.2s ease, background-color 0.2s ease;
	}

	.map a:hover::after,
	.map a[aria-current]::after {
		width: 20px;
		background: var(--ink);
	}

	.map a[aria-current]::after {
		background: var(--hot);
	}

	.map span {
		position: absolute;
		right: 36px;
		top: 2px;
		padding: 2px 9px;
		border-radius: 6px;
		background: var(--panel);
		color: var(--ink);
		font-size: 14px;
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.2s ease;
	}

	.map a:hover span,
	.map a:focus-visible span {
		opacity: 1;
	}

	/* ═══ Phones: scene on top, words at the bottom ═══ */
	@media (min-width: 761px) and (max-height: 720px) {
		.pane {
			padding-top: 76px;
			padding-bottom: 20px;
		}
	}

	@media (max-width: 760px) {
		.journey {
			font-size: 16px;
		}

		.pane,
		.stop:not(.first) .pane {
			justify-content: flex-end;
			padding: 80px 20px 26px;
			background: linear-gradient(transparent 38%, rgba(7, 8, 10, 0.9) 62%);
		}

		.pane > :global(*) {
			max-width: 100%;
		}

		h2 {
			font-size: 29px;
		}

		h2 + p {
			margin-top: 10px;
		}

		.role {
			margin-top: 12px;
			font-size: 18px;
		}

		.open {
			margin-bottom: 12px;
		}

		.actions {
			gap: 8px;
			margin-top: 20px;
		}

		.actions a {
			padding: 0 14px;
		}

		.names {
			flex-wrap: nowrap;
			width: calc(100% + 40px);
			max-width: none;
			margin: 16px -20px 0;
			padding: 0 20px;
			overflow-x: auto;
			scrollbar-width: none;
		}

		.names button {
			flex: none;
		}

		.fact {
			min-height: 150px;
			margin-top: 16px;
		}

		.map {
			display: none;
		}
	}

	/* ═══ No 3D: a normal page ═══ */
	.flat .stage,
	.flat .map {
		display: none;
	}

	.flat .stop {
		height: auto;
	}

	.flat .pane,
	.flat .stop:not(.first) .pane {
		position: static;
		min-height: 0;
		padding-top: 70px;
		padding-bottom: 70px;
		background: none;
	}

	.flat .first .pane {
		position: relative;
		z-index: 1;
		min-height: 80vh;
		min-height: 80svh;
	}

	.still {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 60% 50%;
		-webkit-mask-image: linear-gradient(#000 70%, transparent);
		mask-image: linear-gradient(#000 70%, transparent);
	}

	.flat .pane > :global(*) {
		max-width: 640px;
	}

	.flat .fact {
		min-height: 0;
	}

	.flat .names {
		display: none;
	}
</style>
