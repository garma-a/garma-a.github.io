<script>
	import "@fontsource/space-grotesk/latin-400.css";
	import "@fontsource/space-grotesk/latin-500.css";
	import "@fontsource/space-grotesk/latin-600.css";
	import { base } from "$app/paths";
	import { onMount, tick } from "svelte";
	import { calm, calmDown, playFull, readMotion } from "../motion.js";
	import { books, certificates, dogs, floors, openSource, projects, solved } from "./content.js";
	import Film from "./Film.svelte";
	import { skillGroups } from "./skills.js";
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
	/** Not much height: the longer notes start folded. */
	let folded = false;
	$: view = !trouble ? "live" : small || $calm ? "flat" : "film";
	$: flat = view === "flat";
	$: machine?.setCalm($calm);
	let quip = "";
	let tagText = "";
	let picked = Object.fromEntries(skillGroups.map((g) => [g.id, g.skills[0].id]));
	let current = "home";

	/* The stops after Redis, in the order the request meets them. `steps` are pages inside a
	   stop that turn while the visitor scrolls through it. */
	const later = [
		{ id: "quality", label: "Quality control", part: Quality },
		{ id: "pupzy", label: "Pupzy", part: Pupzy },
		{ id: "sahsah", label: "Sahsah", part: Sahsah },
		{ id: "opensource", label: "Open source", part: OpenSource },
		{ id: "solving", label: "Problem solving", part: Solving },
		{ id: "experience", label: "Experience", part: Experience, steps: floors.length, alias: "achievements" },
		{ id: "certificates", label: "Certificates", part: Certificates, steps: certificates.length },
		{ id: "books", label: "Books", part: Books },
		{ id: "contact", label: "Contact", part: Contact },
	];
	const about = { id: "about", label: "About", part: About };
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

	const asset = (entry) => ({ ...entry, image: entry.image && `${base}${entry.image}` });
	const content = {
		about: { photo: `${base}/myImage.webp` },
		quality: asset(projects.quality),
		pupzy: { ...asset(projects.pupzy), dogs },
		sahsah: asset(projects.sahsah),
		opensource: { images: openSource.images.map((image) => `${base}${image}`) },
		solving: { solved },
		experience: { floors: floors.map(asset) },
		certificates: { certificates: certificates.map(asset) },
		books: { books: books.map(asset) },
	};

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

	function onScroll() {
		for (const { id, steps: pages } of later) {
			if (!pages) continue;
			const stop = document.getElementById(id);
			const room = Math.max(1, stop.offsetHeight - innerHeight);
			const step = Math.floor((-stop.getBoundingClientRect().top / room) * pages);
			const next = Math.min(pages - 1, Math.max(0, step));
			if (next !== steps[id]) steps = { ...steps, [id]: next };
		}
	}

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
			machine?.destroy();
			machine = null;
		});
	}

	// A dropped connection should not cost anybody the 3D, so a failed download is tried again.
	async function loadMachine() {
		for (const pause of [0, 1500, 4000]) {
			if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
			try {
				return await import("./machine.js");
			} catch (error) {
				if (pause === 4000) throw error;
			}
		}
	}

	onMount(() => {
		let gone = false;
		small = innerWidth <= 760;
		folded = small || innerHeight < 800;
		readMotion();
		choseFull = !$calm && matchMedia("(prefers-reduced-motion: reduce)").matches;

		loadMachine()
			.then(({ createMachine }) =>
				createMachine({
					root,
					stage,
					canvas,
					bubble,
					tag,
					groups: skillGroups,
					content,
					onPoke: pokeInScene,
					onSet: (stop, event, detail = {}) => parts[stop]?.on(event, detail),
					onSay: (text) => (quip = text),
					onSlow: giveUp,
				})
			)
			.then((ready) => {
				if (gone) ready.destroy();
				else machine = ready;
			})
			.catch((error) => {
				console.warn("The live 3D journey could not start.", error);
				trouble = "broken";
			});

		const seen = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) current = entry.target.id;
			},
			{ rootMargin: "-50% 0px -50% 0px" }
		);
		root.querySelectorAll("[data-stop]").forEach((stop) => seen.observe(stop));

		const interrupts = ["wheel", "touchstart", "keydown"];
		interrupts.forEach((type) => addEventListener(type, stopRide, { passive: true }));
		document.addEventListener("click", onLink);
		addEventListener("scroll", onScroll, { passive: true });
		onScroll();
		return () => {
			gone = true;
			stopRide();
			seen.disconnect();
			interrupts.forEach((type) => removeEventListener(type, stopRide));
			document.removeEventListener("click", onLink);
			removeEventListener("scroll", onScroll);
			machine?.destroy();
		};
	});
</script>

<div class="journey" class:flat class:ready={machine} class:film={view === "film"} bind:this={root}>
	<div class="stage" bind:this={stage}>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		{#if view === "film"}<Film {root} />{/if}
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
				{#if $calm && !(trouble && small)}
					<button class="go" type="button" on:click={playEverything}>Play the full ride</button>
				{:else}
					<a class="go" href="#about">Send a request</a>
				{/if}
				<a href={resumeUrl} target="_blank" download>Resume</a>
				<a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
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
				<p class="note"><button type="button" on:click={calmDown}>Switch back to less motion</button></p>
			{/if}
		</div>
	</section>

	<section class="stop" id="about" data-stop="about" aria-label={labels.about}>
		<div class="pane"><About act={acts.about} small={folded} bind:this={parts.about} /></div>
	</section>

	{#each skillGroups as group, i}
		<section class="stop" id={i ? group.id : "skills"} data-stop={group.id}>
			<div class="pane">
				<h2>{group.title}</h2>
				{#if !flat}<p class="story">{group.line}</p>{/if}
				<div class="names" role="group" aria-label="{group.title}: pick one to read about it">
					{#each group.skills as skill}
						<button type="button" aria-pressed={picked[group.id] === skill.id} on:click={() => poke(skill.id)}>
							{skill.name}
						</button>
					{/each}
				</div>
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
		</section>
	{/each}

	<section class="stop" id="redis" data-stop="redis" aria-label={labels.redis}>
		<!-- Older links point at #projects, and Redis is the first of them. -->
		<span id="projects"></span>
		<div class="pane">
			<h2>Redis, built from scratch in Go</h2>
			<Terminal {machine} onKey={(key) => (tagText = key)} />
		</div>
	</section>

	{#each later as stop}
		<section
			class="stop"
			class:last={stop.id === "contact"}
			id={stop.id}
			data-stop={stop.id}
			data-steps={stop.steps}
			style:--steps={stop.steps}
			aria-label={stop.label}
		>
			{#if stop.alias}<span id={stop.alias}></span>{/if}
			<div class="pane">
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
					<Contact act={acts.contact} {resumeUrl} {linkedinUrl} here={current === "contact"} bind:this={parts.contact} />
				{:else if stop.id === "solving" || stop.id === "books"}
					<svelte:component this={stop.part} act={acts[stop.id]} bind:this={parts[stop.id]} />
				{:else}
					<svelte:component this={stop.part} act={acts[stop.id]} small={folded} bind:this={parts[stop.id]} />
				{/if}
			</div>
		</section>
	{/each}

	<nav class="map" aria-label="Stops on the journey">
		{#each stops as stop}
			<a href="#{stop.id}" aria-current={current === stop.id ? "true" : undefined}><span>{stop.label}</span></a>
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
		/* Stops with steps get a bit of scroll for every step. */
		height: calc(170vh + (var(--steps, 1) - 1) * 48vh);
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
		height: 130vh;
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
	.pane :global(h2) {
		font-weight: 500;
		line-height: 1.05;
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--ink);
	}

	h1 {
		font-size: clamp(46px, 7vw, 96px);
	}

	.pane :global(h2) {
		font-size: clamp(32px, 3.6vw, 50px);
	}

	/* What happens to the request here, then what the stop is about. */
	.pane :global(.story) {
		margin-top: 16px;
		color: var(--ink);
		font-size: 18px;
		text-wrap: pretty;
	}

	.pane :global(.body) {
		margin-top: 12px;
		color: var(--soft);
		text-wrap: pretty;
	}

	.pane :global(.choices) {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 18px;
	}

	/* One of these shows at a time, and they all take the space of the tallest. */
	.pane :global(.deck) {
		display: grid;
		width: 100%;
	}

	.pane :global(.deck > *) {
		grid-area: 1 / 1;
	}

	.pane :global(.deck > [hidden]) {
		display: block;
		visibility: hidden;
	}

	.flat .pane :global(.deck) {
		display: block;
	}

	.pane :global(.result) {
		margin-top: 12px;
		color: var(--soft);
		font-size: 16px;
	}

	.pane :global(.result strong) {
		color: var(--ink);
		font-weight: 600;
	}

	.pane :global(.result .fail),
	.pane :global(.result .warning) {
		color: #ff8a5c;
	}

	.pane :global(.notes) {
		margin-top: 16px;
		color: var(--soft);
		font-size: 16px;
	}

	.pane :global(.notes summary) {
		width: fit-content;
		padding: 6px 0;
		color: var(--ink);
		cursor: pointer;
	}

	.pane :global(.notes ul) {
		padding-left: 18px;
	}

	.pane :global(.notes li) {
		padding: 3px 0;
		line-height: 1.45;
	}

	.pane :global(.notes li::marker) {
		color: var(--hot);
	}

	.pane :global(.stack) {
		margin-top: 8px;
		color: #7f8b98;
		font-size: 15px;
	}

	.pane :global(.links) {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		margin-top: 12px;
		font-size: 16px;
	}

	.pane :global(.links a) {
		padding: 6px 0;
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-color: var(--hot);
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
	.actions button,
	.pane :global(.choices a),
	.pane :global(.choices button),
	.pane :global(button.go),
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
	.actions button:hover,
	.pane :global(.choices a:hover),
	.pane :global(.choices button:hover:not(:disabled)),
	.names button:hover {
		border-color: rgba(255, 255, 255, 0.45);
	}

	.pane :global(.go.go) {
		background: var(--hot);
		border-color: var(--hot);
		color: var(--on-hot);
		font-weight: 600;
	}

	.pane :global(.go.go:hover:not(:disabled)) {
		background: #ff7440;
	}

	.note {
		width: fit-content;
		max-width: 440px;
		margin-top: 16px;
		padding: 10px 14px;
		border-radius: 8px;
		background: var(--panel);
		color: var(--soft);
		font-size: 15px;
	}

	.note button {
		padding: 4px 0;
		border: 0;
		border-bottom: 1px solid var(--hot);
		background: none;
		color: var(--ink);
		font-size: 15px;
		cursor: pointer;
	}

	.fact .says {
		color: var(--ink);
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

	.pane :global(.choices button:disabled),
	.pane :global(.go:disabled) {
		opacity: 0.55;
		cursor: default;
	}

	.pane :global(.choices button[aria-pressed="true"]),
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
		height: clamp(22px, 4.4vh, 32px);
	}

	.map a::after {
		content: "";
		position: absolute;
		right: 6px;
		top: calc(50% - 1px);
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
		top: 50%;
		translate: 0 -50%;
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
	@media (min-width: 761px) and (max-height: 820px) {
		.pane {
			padding-top: 76px;
			padding-bottom: 20px;
		}

		.stop:not(.first) .pane {
			font-size: 16px;
		}

		.pane :global(h2) {
			font-size: 32px;
		}

		.pane :global(.story) {
			margin-top: 10px;
			font-size: 17px;
		}

		.pane :global(.body),
		.pane :global(.choices),
		.pane :global(.notes) {
			margin-top: 10px;
		}

		.pane :global(.notes),
		.pane :global(.stack) {
			font-size: 15px;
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
			background: linear-gradient(transparent calc(var(--free, 45%) - 60px), rgba(7, 8, 10, 0.94) var(--free, 60%));
		}

		.pane > :global(*) {
			max-width: 100%;
		}

		.pane :global(h2) {
			font-size: 29px;
		}

		.pane :global(.story) {
			margin-top: 8px;
			font-size: 16px;
			line-height: 1.4;
		}

		.pane :global(.body),
		.pane :global(.result) {
			margin-top: 8px;
			font-size: 15px;
			line-height: 1.42;
		}

		.pane :global(.choices) {
			gap: 6px;
			margin-top: 12px;
		}

		.pane :global(.choices a),
		.pane :global(.choices button) {
			min-height: 44px;
			padding: 0 13px;
			font-size: 15px;
		}

		.pane :global(.notes) {
			margin-top: 6px;
			font-size: 15px;
		}

		.pane :global(.notes summary) {
			padding: 9px 0;
		}

		.pane :global(.links) {
			margin-top: 2px;
			gap: 0 20px;
		}

		.pane :global(.links a) {
			padding: 9px 0;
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

		.actions a,
		.actions button {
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
			margin-top: 14px;
			font-size: 15px;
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

	.flat .names {
		display: none;
	}
</style>
