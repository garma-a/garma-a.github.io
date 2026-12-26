<script>
	import { base } from "$app/paths";
	import Card from "$lib/Card.svelte";
	import Header from "$lib/Header.svelte";
	import Gallery from "$lib/project/Gallery.svelte";
	import Layers from "$lib/project/Layers.svelte";
	import Lightbox from "$lib/project/Lightbox.svelte";
	import Pages from "$lib/project/Pages.svelte";
	import Rich from "$lib/project/Rich.svelte";
	import Title from "$lib/project/Title.svelte";
	import World from "$lib/project/World.svelte";
	import { nextTo, sceneOf, voices } from "$lib/project/words.js";

	export let data;

	$: project = data.project;
	$: scene = sceneOf(data.slug);
	$: voice = voices[scene];
	$: world = voice.shape;
	$: next = nextTo(scene);

	let lightbox;
	const look = (items, index, button) => lightbox.open(items, index, button);
	let part = 0; // The part of the system that explains itself.
	$: if (data.slug) part = 0;

	// For links that somebody shares. static/imgs/share has one picture per project.
	const site = "https://garmaa.me";
	$: headline = `${project.title} | Girgis Emad - Backend Software Engineer`;

	/* The rooms of this project. Cards stand left and right in turns, so there is always
	   something to see next to them. Galleries take the whole width. */
	$: rooms = [
		{ id: "about", kind: "About", icon: "info-circle" },
		project.highlights && { id: "highlights", kind: "Key features", icon: "check-shield" },
		project.imageGroups?.uiScreenshots && { id: "shots", kind: "Screenshots", icon: "image", wide: project.imageGroups.uiScreenshots },
		{ id: "design", kind: "System design", icon: "sitemap" },
		{ id: "functions", kind: "Features", icon: "grid-alt" },
		project.videos && { id: "videos", kind: project.videos.length > 1 ? "Recordings" : "Video", icon: "play-circle", wide: project.videos, loops: project.loops },
		{ id: "layers", kind: "Technology", icon: "chip" },
		{ id: "flow", kind: "Flow of data", icon: "transfer-alt" },
		project.architectureImages && { id: "diagrams", kind: "Diagrams", icon: "sitemap", wide: project.architectureImages, ratio: 1 },
		{ id: "challenges", kind: "Challenges and solutions", icon: "wrench" },
		project.imageGroups?.swaggerScreenshots && { id: "swagger", kind: "API documentation", icon: "book-open", wide: project.imageGroups.swaggerScreenshots },
		project.codeSnippets && { id: "code", kind: "Code", icon: "code-alt" },
		project.impact && { id: "impact", kind: "Results", icon: "line-chart" },
		{ id: "next", kind: "", icon: "" },
	]
		.filter(Boolean)
		.map((room, i, all) => {
			const before = all.slice(0, i).filter((r) => !r.wide).length;
			return { ...room, side: before % 2 ? "left" : "right" };
		});

	const ratioOf = (room) => room.ratio ?? (project.portrait ? 332 / 720 : scene === "sahsah" ? 16 / 9 : scene === "redis" ? 900 / 550 : 2.07);
</script>

<svelte:head>
	<title>{headline}</title>
	<meta name="description" content={project.description} />
	<link rel="canonical" href="{site}/projects/{data.slug}" />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Garma Portfolio" />
	<meta property="og:url" content="{site}/projects/{data.slug}" />
	<meta property="og:title" content={headline} />
	<meta property="og:description" content={project.description} />
	<meta property="og:image" content="{site}/imgs/share/{data.slug}.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={project.title} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<Header resumeUrl={`${base}/Backend_CV.pdf`} />

<main>
	{#key data.slug}
		<World {project} {scene}>
			{#each rooms as room (room.id)}
				{@const words = voice[room.id]}
				<section id={room.id} class="room {room.side}" class:wide={room.wide} class:code={room.id === "code"} aria-label={room.kind || "Next project"}>
					{#if room.wide}
						<Gallery {world} {words} kind={room.kind} icon={room.icon} items={room.wide} loops={room.loops} ratio={ratioOf(room)} {look} />
					{:else if room.id === "next"}
						<Card world={next.shape} zone={room.side}>
							<h2>{words[0]}</h2>
							<p class="story">{words[1]}</p>
							<p class="door">{next.name}</p>
							<div class="choices">
								<a class="btn go" href="{base}/projects/{next.slug}">Next project</a>
								<a class="btn" href="{base}/#{scene}">Back to the road</a>
							</div>
						</Card>
					{:else}
						<Card {world} zone={room.side}>
							<Title kind={room.kind} icon={room.icon} {words} />
							{#if room.id === "about"}
								<p class="long">{project.description}</p>
								<p class="body">{project.mainIdea}</p>
							{:else if room.id === "highlights"}
								<ul class="marks">
									{#each project.highlights as highlight}<li><Rich text={highlight} /></li>{/each}
								</ul>
							{:else if room.id === "functions"}
								<Pages items={project.coreFunctionality} let:item>
									<h3>{item.title}</h3>
									<ul class="marks">
										{#each item.points as point}<li><Rich text={point} /></li>{/each}
									</ul>
								</Pages>
							{:else if room.id === "layers"}
								<Layers layers={project.techStackByLayer} />
							{:else if room.id === "flow"}
								<ol class="flow">
									{#each project.dataFlow as { step, description }}
										<li>
											<h3>{step.replace(/^\d+\.\s*/, "")}</h3>
											<p><Rich text={description} /></p>
										</li>
									{/each}
								</ol>
							{:else if room.id === "design"}
								<div class="names" role="group" aria-label="Pick a part to read about it">
									{#each project.systemDesign as { module }, i}
										<button class="btn" type="button" aria-pressed={i === part} on:click={() => (part = i)}>{module.replace(/ (module|modules|layer)$/i, "")}</button>
									{/each}
								</div>
								<div class="deck">
									{#each project.systemDesign as { module, responsibility, notes }, i}
										<div class="fact" hidden={i !== part}>
											<h3>{module}</h3>
											<p><Rich text={responsibility} /></p>
											<p><Rich text={notes} /></p>
										</div>
									{/each}
								</div>
							{:else if room.id === "challenges"}
								<Pages items={project.engineeringChallenges} one="challenge" let:item>
									<h3><Rich text={item.challenge} /></h3>
									<dl>
										<dt>The approach</dt>
										<dd><Rich text={item.approach} /></dd>
										<dt>The outcome</dt>
										<dd><Rich text={item.outcome} /></dd>
									</dl>
								</Pages>
							{:else if room.id === "code"}
								<div class="samples">
									<Pages items={project.codeSnippets} one="sample" let:item>
										<h3>{item.title}</h3>
										<p class="file">{item.file}</p>
										<p class="insight"><Rich text={item.insight} /></p>
										<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
										<pre tabindex="0"><code>{@html item.code}</code></pre>
									</Pages>
								</div>
							{:else if room.id === "impact"}
								{#each project.impact as { title, points }}
									<h3 class="won">{title}</h3>
									<ul class="marks">
										{#each points as point}<li><Rich text={point} /></li>{/each}
									</ul>
								{/each}
							{/if}
						</Card>
					{/if}
				</section>
			{/each}
		</World>
	{/key}
</main>

<div class="journey-tail" data-world={world}><Lightbox bind:this={lightbox} {world} /></div>

<style>
	.room {
		--card: min(560px, 44vw);
		position: relative;
		scroll-margin-top: 24vh;
		display: flex;
		padding: 0 max(6%, 20px);
		margin-top: 46vh;
		pointer-events: none;
	}

	.room.right {
		justify-content: flex-end;
	}

	.room.wide {
		padding: 0;
	}

	.room.code {
		--card: min(760px, 58vw);
	}

	.room:last-child {
		padding-bottom: 22vh;
	}

	.long {
		margin-top: 14px;
		color: var(--ink);
	}

	.door {
		margin-top: 18px;
		font-size: clamp(44px, 5vw, 72px);
		font-weight: 500;
		letter-spacing: -0.03em;
		line-height: 1.05;
		background: linear-gradient(90deg, #fff, var(--hot) 60%, var(--second));
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	/* ═══ The flow: one line of light with a station for every step ═══ */
	.flow {
		position: relative;
		width: 100%;
		margin-top: 20px;
		list-style: none;
		counter-reset: step;
	}

	.flow::before {
		content: "";
		position: absolute;
		left: 17px;
		top: 12px;
		bottom: 40px;
		width: 3px;
		border-radius: 2px;
		background: linear-gradient(var(--hot), var(--second));
	}

	.flow li {
		position: relative;
		padding: 0 0 18px 54px;
		counter-increment: step;
	}

	.flow li:last-child {
		padding-bottom: 0;
	}

	.flow li::before {
		content: counter(step);
		position: absolute;
		left: 0;
		top: 0;
		display: grid;
		place-items: center;
		width: 37px;
		height: 37px;
		border-radius: min(var(--round), 50%);
		background: var(--front);
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.35),
			0 3px 0 var(--under),
			0 0 0 4px var(--key-under);
		color: #fff;
		font-size: 17px;
		font-weight: 600;
	}

	.flow h3 {
		padding-top: 4px;
		font-size: 18px;
	}

	.flow p {
		margin-top: 2px;
		color: var(--soft);
		font-size: 16px;
		line-height: 1.5;
	}

	dl {
		margin-top: 14px;
	}

	dt {
		margin-top: 12px;
		color: var(--light);
		font-size: 15px;
		font-weight: 500;
	}

	dd {
		color: var(--soft);
	}

	.won {
		margin-top: 18px;
	}

	/* ═══ Code ═══ */
	.samples {
		align-self: stretch;
		min-width: 0;
	}

	.file {
		margin-top: 2px;
		color: var(--light);
		font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
		font-size: 14px;
		overflow-wrap: anywhere;
	}

	.insight {
		margin: 8px 0 12px;
		color: var(--soft);
		font-size: 16px;
	}

	pre {
		max-height: 42vh;
		padding: 16px 18px;
		overflow: auto;
		border-radius: min(var(--curve), 14px);
		background: var(--sunk);
		box-shadow: inset 0 0 0 1px var(--edge);
		color: #dfe5ee;
		font-size: 14px;
		line-height: 1.55;
		tab-size: 2;
	}

	pre :global(*) {
		font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
	}

	/* The colours of the code, from the same purple light as everything else. */
	pre :global(.hljs-comment) {
		color: #8b97a8;
		font-style: italic;
	}

	pre :global(:is(.hljs-keyword, .hljs-literal, .hljs-built_in)) {
		color: var(--hot);
	}

	pre :global(:is(.hljs-string, .hljs-regexp, .hljs-meta)) {
		color: var(--second);
	}

	pre :global(:is(.hljs-number, .hljs-type, .hljs-attr, .hljs-symbol)) {
		color: #9cc4ff;
	}

	pre :global(.hljs-title) {
		color: #fff;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.room,
		.room.code {
			--card: 640px;
			justify-content: center;
			margin-top: 46vh;
			padding: 0 14px;
		}

		.room:last-child {
			padding-bottom: 14vh;
		}

		.flow {
			margin-top: 14px;
		}

		.flow li {
			padding: 0 0 13px 46px;
		}

		.flow li::before {
			width: 32px;
			height: 32px;
			font-size: 15px;
		}

		.flow::before {
			left: 15px;
		}

		.flow h3 {
			padding-top: 2px;
			font-size: 17px;
		}

		.flow p,
		.insight,
		dd {
			font-size: 15px;
			line-height: 1.45;
		}

		pre {
			max-height: 44vh;
			padding: 12px 14px;
			font-size: 12.5px;
		}
	}

	:global(.journey.flat) .room {
		margin-top: 60px;
	}
</style>
