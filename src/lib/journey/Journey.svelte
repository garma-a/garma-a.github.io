<script>
	import "./journey.css";
	import { afterNavigate } from "$app/navigation";
	import { base } from "$app/paths";
	import { onMount, tick } from "svelte";
	import Card from "../Card.svelte";
	import { calm, calmDown, playFull, readMotion } from "../motion.js";
	import { education, experience, more, order, projects, records, stack } from "./content.js";
	import Film from "./Film.svelte";
	import { frameName, STILLS } from "./film.js";
	import { styleOf } from "./palettes.js";
	import { content } from "./scenes.js";
	import { keepMachine } from "./start.js";
	import Lightbox from "../project/Lightbox.svelte";
	import About from "./stops/About.svelte";
	import Contact from "./stops/Contact.svelte";
	import Education from "./stops/Education.svelte";
	import More from "./stops/More.svelte";
	import Projects from "./stops/Projects.svelte";
	import Steps from "./stops/Steps.svelte";

	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl = `${base}/Backend_CV.pdf`;
	export let linkedinUrl = "#";

	let root;
	let stage;
	let canvas;
	let bubble;
	let lightbox;
	let machine = null;

	// live: the 3D scene. film: the same flight, recorded, for desktops that cannot draw it.
	// flat: a normal page, for phones that cannot, or when the visitor also wants less motion.
	let trouble = null;
	let small = false;
	$: view = !trouble ? "live" : small || $calm ? "flat" : "film";
	$: flat = view === "flat";
	$: machine?.setCalm($calm);
	let quip = "";
	let current = "home";

	/* The stops after the first one, in the order of the road. A stop with `steps` has a page for each
	   of them, which turns while the visitor scrolls through it. */
	const project = (id) => ({ id, label: projects[id].name, part: Steps, entry: { ...projects[id], place: `Project ${order.indexOf(id) + 1} of ${order.length}` } });
	const later = [
		{ id: "about", label: "About me", part: About },
		{ id: "experience", label: "Experience", part: Steps, entry: experience, alias: "achievements" },
		{ id: "stack", label: "Tech stack", part: Steps, entry: stack, alias: "skills" },
		{ id: "projects", label: "Projects", part: Projects },
		...order.map(project),
		{ id: "more", label: "Open source", part: More, entry: more },
		{ id: "education", label: "Education", part: Education, entry: education },
		{ id: "contact", label: "Contact", part: Contact },
	];
	const worldOf = { quality: "clinic", pupzy: "park", sahsah: "arcade", redis: "memory" };
	const stops = [{ id: "home", label: "Start" }, ...later];
	let parts = {};
	let steps = Object.fromEntries(later.filter(({ entry }) => entry?.steps).map(({ id }) => [id, 0]));

	const act = (stop) => (action, detail) => machine?.act(stop, action, detail);
	const acts = Object.fromEntries(later.map(({ id }) => [id, act(id)]));

	/** Something in the scene was clicked. */
	function onSet(stop, event, detail = {}) {
		if (event === "screen") look(stop, detail.url);
		else if (event === "go") rideTo(order[detail.index]);
		else parts[stop]?.on?.(event, detail);
	}

	/** Every screen of a stop, as large as the window allows. */
	function look(id, url, button) {
		const { entry } = later.find((stop) => stop.id === id);
		const all = [...new Set((entry.steps ?? [entry]).flatMap(({ screens = [] }) => screens))];
		const items = all.map((path) => ({ src: `${base}${path}`, title: entry.name ?? entry.title, caption: "" }));
		lightbox.open(items, Math.max(0, items.findIndex(({ src }) => src === url)), button);
	}

	/* Riding: scrolls to a stop slowly enough to enjoy the trip. */
	let ride = 0;
	function stopRide() {
		cancelAnimationFrame(ride);
		ride = 0;
	}

	// Where a stop is fully on screen. Stops with steps have one such place for every step.
	function placeOf(stop, step = 0) {
		const top = stop.getBoundingClientRect().top + scrollY;
		const room = Math.max(0, stop.offsetHeight - innerHeight);
		const pages = Number(stop.dataset.steps ?? 1);
		return stop.id === "home" ? top : top + (room * (step + 0.5)) / pages;
	}

	function rideTo(id, step = 0) {
		const stop = document.getElementById(id);
		stopRide();
		const from = scrollY;
		const to = placeOf(stop, step);
		const screens = Math.abs(to - from) / innerHeight;
		const jump = () => scrollTo({ top: to, behavior: "instant" });
		if ($calm) return jump();
		// A long way off: a cut through black beats a blur of ten stops.
		if (screens > 7) return machine ? machine.cut(jump) : jump();
		const time = Math.min(5200, Math.max(700, screens * 1500));
		let start;
		const step_ = (now) => {
			start ??= now;
			const t = Math.min(1, (now - start) / time);
			const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
			scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
			ride = t < 1 ? requestAnimationFrame(step_) : 0;
		};
		ride = requestAnimationFrame(step_);
	}

	// Every link to a stop rides there, also the ones in the header.
	function onLink(event) {
		const link = event.target.closest?.('a[href*="#"]');
		if (!link || flat || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
		const url = new URL(link.href);
		if (url.pathname !== location.pathname) return;
		const stop = document.getElementById(url.hash.slice(1))?.closest(".stop");
		if (!stop || !root.contains(stop)) return;
		event.preventDefault();
		rideTo(stop.id);
		history.replaceState(history.state, "", url.hash);
	}

	/* Cards come out of the depth of the road, stand still, and pass the visitor on the way on.
	   `ahead`, `here` or `past`, and journey.css does the rest. */
	let spans = [];
	let place = null; // Which stop the visitor is at and how far through it, so turning a phone does not move them.
	let measured = "";
	function survey() {
		const size = `${innerWidth} ${root.offsetHeight}`;
		const turned = measured && measured !== size && !ride && place;
		measured = size;
		spans = [...root.querySelectorAll("[data-stop]")].map((element) => {
			const top = element.getBoundingClientRect().top + scrollY;
			const { id } = element;
			return { element, id, top, bottom: top + element.offsetHeight, pages: Number(element.dataset.steps ?? 1), first: id === "home", last: id === "contact" };
		});
		if (turned && place.through > 0) {
			const { top, bottom } = spans[place.stop];
			scrollTo({ top: top + (bottom - top) * place.through, behavior: "instant" });
		}
		onScroll();
	}

	// This runs all the time while somebody scrolls, so it only works with what the survey measured.
	function onScroll() {
		const y = scrollY;
		const screen = innerHeight;
		// While the page changes its shape the old measures say nothing, so the last good place stays.
		if (spans.length && measured.startsWith(`${innerWidth} `)) {
			const stop = Math.max(0, spans.findLastIndex(({ top }) => top <= y));
			place = { stop, through: (y - spans[stop].top) / (spans[stop].bottom - spans[stop].top) };
		}
		for (const { element, id, top, bottom, pages, first, last } of spans) {
			const leaving = first ? top + screen * 0.22 : last ? Infinity : bottom - screen * 0.93;
			const at = y < top - screen * 0.12 ? "ahead" : y > leaving ? "past" : "here";
			if (element.dataset.at !== at) element.dataset.at = at;
			if (pages < 2) continue;
			const step = Math.floor(((y - top) / Math.max(1, bottom - top - screen)) * pages);
			const next = Math.min(pages - 1, Math.max(0, step));
			if (next !== steps[id]) steps = { ...steps, [id]: next };
		}
	}

	// Somebody who moves with the keyboard can reach cards that are not on screen yet.
	function onFocus(event) {
		const stop = event.target.closest?.("[data-stop]");
		if (!stop || flat || stop.dataset.at === "here") return;
		stopRide();
		scrollTo({ top: placeOf(stop), behavior: "instant" });
	}

	// A link to a stop from another page lands where that stop is fully on screen.
	afterNavigate(({ to }) => {
		const stop = to?.url.hash && document.getElementById(to.url.hash.slice(1))?.closest(".stop");
		if (stop && !flat) scrollTo({ top: placeOf(stop), behavior: "instant" });
	});

	const still = (id) => `${base}${frameName(STILLS[id])}`;

	let choseFull = false;
	async function playEverything() {
		choseFull = true;
		playFull();
		await tick();
		rideTo("about");
	}

	// Even the lowest quality crawls, so the recording takes over. Phones have none and stay live.
	function giveUp() {
		if (small) return;
		trouble = "slow";
		// The scene is in the middle of drawing when it reports this.
		setTimeout(() => {
			stopMachine();
			machine = null;
		});
	}

	let canvases = 0;
	let stopMachine;
	onMount(() => {
		small = matchMedia("(max-width: 760px), (max-aspect-ratio: 19/20)").matches;
		readMotion();
		choseFull = !$calm && matchMedia("(prefers-reduced-motion: reduce)").matches;

		stopMachine = keepMachine({
			setup: () => ({
				root,
				stage,
				canvas,
				bubble,
				content,
				onSet,
				onSay: (text) => (quip = text),
				onSlow: giveUp,
			}),
			fresh: () => canvases++,
			ready: (next) => (machine = next),
			failed(error) {
				console.warn("The live 3D journey could not start.", error);
				trouble = "broken";
			},
		});

		const seen = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) current = entry.target.id;
			},
			{ rootMargin: "-50% 0px -50% 0px" }
		);
		root.querySelectorAll("[data-stop]").forEach((stop) => seen.observe(stop));

		// Text that is taller than the screen scrolls through first and then stays with its end in view.
		const heights = new ResizeObserver((entries) => {
			for (const { target } of entries) if (target !== root) target.style.top = `${Math.min(0, innerHeight - target.offsetHeight)}px`;
			survey();
		});
		root.querySelectorAll(".pane").forEach((pane) => heights.observe(pane));
		heights.observe(root);

		const interrupts = ["wheel", "touchstart", "keydown"];
		interrupts.forEach((type) => addEventListener(type, stopRide, { passive: true }));
		document.addEventListener("click", onLink);
		root.addEventListener("focusin", onFocus);
		addEventListener("scroll", onScroll, { passive: true });
		survey();
		return () => {
			stopRide();
			seen.disconnect();
			heights.disconnect();
			interrupts.forEach((type) => removeEventListener(type, stopRide));
			document.removeEventListener("click", onLink);
			removeEventListener("scroll", onScroll);
			stopMachine();
		};
	});
</script>

<div class="journey" class:flat class:ready={machine} class:film={view === "film"} class:calm={$calm} bind:this={root}>
	<div class="stage" bind:this={stage}>
		{#if !machine && !trouble}<div class="waking" aria-hidden="true"></div>{/if}
		{#key canvases}<canvas class="live" bind:this={canvas} aria-hidden="true"></canvas>{/key}
		{#if view === "film"}<Film {root} />{/if}
		<div class="bubble" bind:this={bubble} aria-live="polite">{quip}</div>
	</div>

	<section class="stop first" id="home" data-stop="home">
		<div class="pane">
			<Card ride>
			{#if flat}<img class="still" src={still("home")} alt="" />{/if}
			<div class="part">
			<p class="open"><i></i>Available for opportunities</p>
			<h1>{name}</h1>
			<p class="role">{title}</p>
			<p class="motto">{motto.charAt(0) + motto.slice(1).toLowerCase()}.</p>
			<p class="body">I design, build and ship complete backends. This road shows my experience, my tech stack and my projects.</p>
			</div>
			<div class="part">
			<ul class="records">
				{#each records as [what, why]}<li><strong>{what}</strong> {why}</li>{/each}
			</ul>
			<div class="actions">
				<a class="btn go" href="#projects">See the projects</a>
				<a class="btn" href={resumeUrl} target="_blank" download>Resume</a>
				<a class="btn" href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
			</div>
			{#if $calm && !(trouble && small)}
				<p class="note">
					Your system asks for less motion, so the camera stays calm.
					<button class="link" type="button" on:click={playEverything}>Play the full ride</button>
				</p>
			{:else if trouble === "broken"}
				<p class="note">
					This browser can't draw 3D right now, so you are seeing a {small ? "still" : "recorded"} version. Turn on graphics
					acceleration in the browser settings to play with the live one.
				</p>
			{:else if trouble === "slow"}
				<p class="note">Live 3D was too slow on this device, so you are seeing a recorded version.</p>
			{/if}
			{#if choseFull && !$calm}
				<p class="note"><button class="link" type="button" on:click={calmDown}>Switch back to less motion</button></p>
			{/if}
			</div>
			</Card>
		</div>
	</section>

	{#each later as { id, label, part, entry, alias }}
		{@const pages = entry?.steps?.length ?? 1}
		<section
			class="stop"
			class:last={id === "contact"}
			{id}
			data-stop={id}
			data-steps={pages > 1 ? pages : undefined}
			style="{styleOf(id)};--steps:{pages}"
			aria-label={label}
		>
			{#if alias}<span id={alias}></span>{/if}
			<div class="pane">
				<Card ride world={worldOf[id]}>
					{#if flat}<img class="still" src={still(id)} alt="" loading="lazy" />{/if}
					{#if part === Steps}
						<Steps {entry} {flat} step={steps[id]} go={(step) => rideTo(id, step)} look={(button) => look(id, null, button)} />
					{:else if part === Contact}
						<Contact act={acts.contact} {resumeUrl} {linkedinUrl} live={view === "live"} bind:this={parts.contact} />
					{:else}
						<svelte:component this={part} {entry} act={acts[id]} bind:this={parts[id]} />
					{/if}
				</Card>
			</div>
		</section>
	{/each}

	<nav class="map" aria-label="Sections">
		{#each stops as stop}
			<a href="#{stop.id}" aria-current={current === stop.id ? "true" : undefined}><span>{stop.label}</span></a>
		{/each}
	</nav>
</div>

<Lightbox world={undefined} bind:this={lightbox} />
