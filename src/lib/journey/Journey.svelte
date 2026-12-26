<script>
	import "./journey.css";
	import { afterNavigate } from "$app/navigation";
	import { base } from "$app/paths";
	import { onMount, tick } from "svelte";
	import Card from "../Card.svelte";
	import { calm, calmDown, playFull, readMotion } from "../motion.js";
	import { certificates, floors, records } from "./content.js";
	import Film from "./Film.svelte";
	import { frameName, STILLS } from "./film.js";
	import { styleOf } from "./palettes.js";
	import { content } from "./scenes.js";
	import { skillGroups } from "./skills.js";
	import { keepMachine } from "./start.js";
	import About from "./stops/About.svelte";
	import Books from "./stops/Books.svelte";
	import Certificates from "./stops/Certificates.svelte";
	import Contact from "./stops/Contact.svelte";
	import Experience from "./stops/Experience.svelte";
	import OpenSource from "./stops/OpenSource.svelte";
	import Pupzy from "./stops/Pupzy.svelte";
	import Quality from "./stops/Quality.svelte";
	import Sahsah from "./stops/Sahsah.svelte";
	import Solving from "./stops/Solving.svelte";
	import Terminal from "./Terminal.svelte";
	import { count } from "./trip.js";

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

	// live: the 3D scene. film: the same flight, recorded, for desktops that cannot draw it.
	// flat: a normal page, for phones that cannot, or when the visitor also wants less motion.
	let trouble = null;
	let small = false;
	/** The height of the window. Where a card would not fit, its longer notes start folded. */
	let height = 900;
	$: view = !trouble ? "live" : small || $calm ? "flat" : "film";
	$: flat = view === "flat";
	$: machine?.setCalm($calm);
	$: if (machine) catchUp();
	let quip = "";
	let tagText = "";
	let picked = Object.fromEntries(skillGroups.map((g) => [g.id, g.skills[0].id]));
	let current = "home";

	/* The stops after Redis, in the order the request meets them. `steps` are pages inside a
	   stop that turn while the visitor scrolls through it. */
	const later = [
		{ id: "quality", label: "Quality control", part: Quality, world: "clinic" },
		{ id: "pupzy", label: "Pupzy", part: Pupzy, world: "park" },
		{ id: "sahsah", label: "Sahsah", part: Sahsah, world: "arcade" },
		{ id: "opensource", label: "Open source", part: OpenSource },
		{ id: "solving", label: "Problem solving", part: Solving },
		{ id: "experience", label: "Experience", part: Experience, steps: floors.length, alias: "achievements" },
		{ id: "certificates", label: "Certificates", part: Certificates, steps: certificates.length },
		{ id: "books", label: "Books", part: Books },
		{ id: "contact", label: "Contact", part: Contact },
	];
	const about = { id: "about", label: "About", part: About };
	// On phones the longer notes start folded, unless the screen is very tall.
	const folded = (id, height) => small && height < 1000;
	const stops = [
		{ id: "home", label: "You" },
		about,
		...skillGroups.map((g, i) => ({ id: i ? g.id : "skills", label: g.title.replace(/^The /, "") })),
		{ id: "redis", label: "Redis" },
		...later,
	];
	const labels = Object.fromEntries(stops.map((stop) => [stop.id, stop.label]));
	let parts = {};
	let steps = { experience: 0, certificates: 0 };

	const act = (stop) => (action, detail) => machine?.act(stop, action, detail);
	const acts = Object.fromEntries([about, ...later].map(({ id }) => [id, act(id)]));

	function poke(id) {
		const group = skillGroups.find((g) => g.skills.some((s) => s.id === id));
		picked = { ...picked, [group.id]: id };
		quip = group.skills.find((s) => s.id === id).quip;
		count("pokes");
		machine?.poke(id);
	}

	// Services further down the rail can be clicked too: the request rides over to them.
	function pokeInScene(id) {
		poke(id);
		const group = skillGroups.find((g) => g.skills.some((s) => s.id === id));
		const stop = root.querySelector(`[data-stop="${group.id}"]`);
		if (stop.id !== current) rideTo(stop.id);
	}

	// The scroll may already be inside a stop with steps when the machine is ready.
	function catchUp() {
		acts.experience("floor", { index: steps.experience });
		acts.certificates("show", { index: steps.certificates });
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
	function survey() {
		spans = [...root.querySelectorAll("[data-stop]")].map((element) => {
			const top = element.getBoundingClientRect().top + scrollY;
			const { id } = element;
			return { element, id, top, bottom: top + element.offsetHeight, pages: Number(element.dataset.steps ?? 1), first: id === "home", last: id === "contact" };
		});
		onScroll();
	}

	// This runs all the time while somebody scrolls, so it only works with what the survey measured.
	function onScroll() {
		const y = scrollY;
		const screen = innerHeight;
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
		height = innerHeight;
		readMotion();
		choseFull = !$calm && matchMedia("(prefers-reduced-motion: reduce)").matches;

		stopMachine = keepMachine({
			setup: () => ({
				root,
				stage,
				canvas,
				bubble,
				tag,
				content,
				onPoke: pokeInScene,
				onSet: (stop, event, detail = {}) => parts[stop]?.on(event, detail),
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
		<div class="tag" bind:this={tag} aria-hidden="true">{tagText}</div>
	</div>

	<section class="stop first" id="home" data-stop="home">
		<div class="pane">
			<Card ride>
			{#if flat}<img class="still" src={still("home")} alt="" />{/if}
			<div class="part">
			<p class="open"><i></i>Available for opportunities</p>
			<h1>{name}</h1>
			<p class="role">{title}. Can do full stack with Next.js.</p>
			<p class="motto">{motto.charAt(0) + motto.slice(1).toLowerCase()}.</p>
			</div>
			<div class="part">
			<ul class="records">
				{#each records as [what, why]}<li><strong>{what}</strong> {why}</li>{/each}
			</ul>
			<div class="actions">
				{#if $calm && !(trouble && small)}
					<button class="btn go" type="button" on:click={playEverything}>Play the full ride</button>
				{:else}
					<a class="btn go" href="#about">Send a request</a>
				{/if}
				<a class="btn" href={resumeUrl} target="_blank" download>Resume</a>
				<a class="btn" href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
			</div>
			{#if $calm && !(trouble && small)}
				<p class="note">
					Your system asks for less motion, so the camera stays calm. Play the full ride to fly along with the request.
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

	<section class="stop" id="about" data-stop="about" style={styleOf("about")} aria-label={labels.about}>
		<div class="pane">
			<Card ride>
				{#if flat}<img class="still" src={still("about")} alt="" loading="lazy" />{/if}
				<About act={acts.about} small={folded("about", height)} bind:this={parts.about} />
			</Card>
		</div>
	</section>

	{#each skillGroups as group, i}
		<section class="stop" id={i ? group.id : "skills"} data-stop={group.id} style={styleOf(group.id)}>
			<div class="pane">
				<Card ride>
				{#if flat}<img class="still" src={still(group.id)} alt="" loading="lazy" />{/if}
				<div class="part">
				<h2>{group.title}</h2>
				{#if !flat}<p class="story">{group.line}</p>{/if}
				<div class="names" role="group" aria-label="{group.title}: pick one to read about it">
					{#each group.skills as skill}
						<button class="btn" type="button" aria-pressed={picked[group.id] === skill.id} on:click={() => poke(skill.id)}>
							{skill.name}
						</button>
					{/each}
				</div>
				</div>
				<div class="part">
				<div class="deck">
					{#each group.skills as skill}
						<div class="fact" hidden={!flat && picked[group.id] !== skill.id}>
							<h3>{skill.name}</h3>
							<p>{skill.d}</p>
							<p>{skill.d2}</p>
							<p>Works with {skill.with.join(", ")}.</p>
							{#if view === "film"}<p class="says">{skill.name} says: “{skill.quip}”</p>{/if}
						</div>
					{/each}
				</div>
				</div>
				</Card>
			</div>
		</section>
	{/each}

	<section class="stop" id="redis" data-stop="redis" style={styleOf("redis")} aria-label={labels.redis}>
		<!-- Older links point at #projects, and Redis is the first of them. -->
		<span id="projects"></span>
		<div class="pane">
			<Card ride world="memory">
				{#if flat}<img class="still" src={still("redis")} alt="" loading="lazy" />{/if}
				<Terminal {machine} onKey={(key) => (tagText = key)} />
			</Card>
		</div>
	</section>

	{#each later as stop}
		<section
			class="stop"
			class:last={stop.id === "contact"}
			id={stop.id}
			data-stop={stop.id}
			data-steps={stop.steps}
			style="{styleOf(stop.id)};--steps:{stop.steps ?? 1}"
			aria-label={stop.label}
		>
			{#if stop.alias}<span id={stop.alias}></span>{/if}
			<div class="pane">
				<Card ride world={stop.world}>
				{#if flat}<img class="still" src={still(stop.id)} alt="" loading="lazy" />{/if}
				{#if stop.steps}
					<svelte:component
						this={stop.part}
						act={acts[stop.id]}
						step={steps[stop.id]}
						go={(step) => rideTo(stop.id, step)}
						{flat}
						bind:this={parts[stop.id]}
					/>
				{:else if stop.id === "contact"}
					<Contact
						act={acts.contact}
						{resumeUrl}
						{linkedinUrl}
						here={current === "contact"}
						small={folded("contact", height)}
						live={view === "live"}
						bind:this={parts.contact}
					/>
				{:else if stop.id === "solving" || stop.id === "books"}
					<svelte:component this={stop.part} act={acts[stop.id]} bind:this={parts[stop.id]} />
				{:else}
					<svelte:component this={stop.part} act={acts[stop.id]} small={folded(stop.id, height)} brief={small && !flat} bind:this={parts[stop.id]} />
				{/if}
				</Card>
			</div>
		</section>
	{/each}

	<nav class="map" aria-label="Stops on the journey">
		{#each stops as stop}
			<a href="#{stop.id}" aria-current={current === stop.id ? "true" : undefined}><span>{stop.label}</span></a>
		{/each}
	</nav>
</div>
