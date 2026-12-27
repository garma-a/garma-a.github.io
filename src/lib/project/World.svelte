<script>
	/* The 3D world of one project, behind its whole page. The visitor lands at the project's own
	   toy, and scrolling walks on through the world. Every `Card` with a `zone` gets something to
	   look at next to it. */
	import "../journey/journey.css";
	import { base } from "$app/paths";
	import { onMount } from "svelte";
	import Card from "../Card.svelte";
	import Icon from "../Icon.svelte";
	import { frameName, STILLS } from "../journey/film.js";
	import { content } from "../journey/scenes.js";
	import { styleOf } from "../journey/palettes.js";
	import { keepMachine } from "../journey/start.js";
	import Pupzy from "../journey/stops/Pupzy.svelte";
	import Quality from "../journey/stops/Quality.svelte";
	import Sahsah from "../journey/stops/Sahsah.svelte";
	import Terminal from "../journey/Terminal.svelte";
	import { calm, readMotion } from "../motion.js";
	import { voices } from "./words.js";

	export let project;
	/** The project's stop on the road: redis, quality, pupzy or sahsah. */
	export let scene;

	const toys = { quality: Quality, pupzy: Pupzy, sahsah: Sahsah };
	const { shape } = voices[scene];

	let root;
	let stage;
	let canvas;
	let bubble;
	let tag;
	let part;
	let machine = null;
	let flat = false;
	let quip = "";
	let tagText = "";

	$: machine?.setCalm($calm);
	const act = (action, detail) => machine?.act(scene, action, detail);

	let canvases = 0;
	onMount(() => {
		readMotion();
		let fallback;
		const stopMachine = keepMachine({
			setup: () => ({
				root,
				stage,
				canvas,
				bubble,
				tag,
				content,
				only: scene,
				onSet: (stop, event, detail = {}) => part?.on?.(event, detail),
				onSay: (text) => (quip = text),
				onSlow() {
					// Stop after the current frame has finished drawing.
					fallback = setTimeout(() => {
						stopMachine();
						machine = null;
						flat = true;
					});
				},
			}),
			fresh: () => canvases++,
			ready: (next) => (machine = next),
			failed(error) {
				console.warn("The live 3D world could not start.", error);
				flat = true;
			},
		});
		return () => {
			clearTimeout(fallback);
			stopMachine();
		};
	});
</script>

<div class="journey" class:flat class:ready={machine} data-world={shape} style={styleOf(scene)} bind:this={root}>
	<div class="stage" bind:this={stage}>
		{#if !machine && !flat}<div class="waking" aria-hidden="true"></div>{/if}
		{#key canvases}<canvas class="live" bind:this={canvas} aria-hidden="true"></canvas>{/key}
		<div class="bubble" bind:this={bubble} aria-live="polite">{quip}</div>
		<div class="tag" bind:this={tag} aria-hidden="true">{tagText}</div>
	</div>

	<section class="stop first" data-stop={scene}>
		<div class="pane">
			<Card world={shape}>
				{#if flat}<img class="still" src="{base}{frameName(STILLS[scene])}" alt="" />{/if}
				<div class="part">
				<a class="back link" href="{base}/#{scene}"><Icon name="arrow-back" />Back to the road</a>
				<h1>{project.title}</h1>
				<p class="story">{project.subtitle}, {project.year}</p>
				<p class="stack">{project.stack.join(", ")}</p>
				<p class="links">
					{#if project.liveLink}<a class="btn go small" href={project.liveLink} target="_blank" rel="noopener noreferrer">{project.liveLabel ?? "Open it live"}</a>{/if}
					{#if project.githubUrl}<a class="btn small" class:go={!project.liveLink} href={project.githubUrl} target="_blank" rel="noopener noreferrer">Code on GitHub</a>{/if}
				</p>
				</div>
				<div class="part">
				{#if scene === "redis"}
					<Terminal {machine} onKey={(key) => (tagText = key)} />
				{:else}
					<svelte:component this={toys[scene]} {act} bind:this={part} />
				{/if}
				</div>
			</Card>
		</div>
	</section>

	<slot />
</div>

<style>
	.stop.first {
		height: 170vh;
	}

	h1 {
		font-size: 44px;
		line-height: 46px;
	}

	.back {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
		background: none;
		color: var(--soft);
		font-size: 16px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.stop.first {
			height: 140vh;
		}

		h1 {
			font-size: 32px;
			line-height: 34px;
		}

		.back {
			margin-bottom: 2px;
			font-size: 16px;
		}

		/* These are real buttons, and buttons need air. */
		.links {
			margin-top: 12px;
		}

		/* The same names come back further down, and here the scene needs the room. */
		.stack {
			display: none;
		}
	}

	.flat .stop.first {
		height: auto;
	}
</style>
