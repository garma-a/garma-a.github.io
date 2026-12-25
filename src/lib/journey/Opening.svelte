<script>
	/* The top of a project page: the request flies in through the gateway and stops at the
	   project's own toy. Scrolling on walks around it. */
	import "./journey.css";
	import { base } from "$app/paths";
	import { onMount } from "svelte";
	import Icon from "../Icon.svelte";
	import { calm, readMotion } from "../motion.js";
	import { frameName, STILLS } from "./film.js";
	import { content } from "./scenes.js";
	import { keepMachine } from "./start.js";
	import Pupzy from "./stops/Pupzy.svelte";
	import Quality from "./stops/Quality.svelte";
	import Sahsah from "./stops/Sahsah.svelte";
	import Terminal from "./Terminal.svelte";

	export let project;
	/** Which scene belongs to this project: redis, quality, pupzy or sahsah. */
	export let scene;
	export let back;

	const toys = { quality: Quality, pupzy: Pupzy, sahsah: Sahsah };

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
		return keepMachine({
			setup: () => ({
				root,
				stage,
				canvas,
				bubble,
				tag,
				groups: [],
				content,
				only: scene,
				onPoke() {},
				onSet: (stop, event, detail = {}) => part?.on?.(event, detail),
				onSay: (text) => (quip = text),
				onSlow() {},
			}),
			fresh: () => canvases++,
			ready: (next) => (machine = next),
			failed(error) {
				console.warn("The live 3D opening could not start.", error);
				flat = true;
			},
		});
	});
</script>

<div class="journey opening" class:flat class:ready={machine} bind:this={root}>
	<div class="stage" bind:this={stage}>
		{#if !machine && !flat}<div class="waking" aria-hidden="true"></div>{/if}
		{#key canvases}<canvas class="live" bind:this={canvas} aria-hidden="true"></canvas>{/key}
		<div class="bubble" bind:this={bubble} aria-live="polite">{quip}</div>
		<div class="tag" bind:this={tag} aria-hidden="true">{tagText}</div>
	</div>

	<section class="stop first" data-stop={scene}>
		<div class="pane">
			{#if flat}<img class="still" src="{base}{frameName(STILLS[scene])}" alt="" />{/if}
			<a class="back" href={back}><Icon name="arrow-back" />Back to the trip</a>
			<h1>{project.title}</h1>
			<p class="story">{project.subtitle}, {project.year}</p>
			{#if scene === "redis"}
				<Terminal {machine} toy onKey={(key) => (tagText = key)} />
			{:else}
				<svelte:component this={toys[scene]} {act} toy bind:this={part} />
			{/if}
			<p class="stack">{project.stack.join(", ")}</p>
			<p class="links">
				{#if project.liveLink}<a href={project.liveLink} target="_blank" rel="noopener noreferrer">Open it live</a>{/if}
				{#if project.githubUrl}<a href={project.githubUrl} target="_blank" rel="noopener noreferrer">Code on GitHub</a>{/if}
			</p>
		</div>
	</section>
</div>

<style>
	.opening .stop.first {
		height: 190vh;
	}

	.opening.flat .stop.first {
		height: auto;
	}

	.opening h1 {
		font-size: clamp(34px, 4.4vw, 60px);
	}

	.back {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
		padding: 8px 0;
		color: var(--soft);
		font-size: 16px;
	}

	.back:hover {
		color: var(--ink);
	}
</style>
