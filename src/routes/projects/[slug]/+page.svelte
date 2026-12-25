<script>
	import { onMount } from "svelte";
	import Header from "$lib/Header.svelte";
	import Icon from "$lib/Icon.svelte";
	import Opening from "$lib/journey/Opening.svelte";
	import "highlight.js/styles/atom-one-dark.min.css";
	import { base } from "$app/paths";

	export let data;

	$: project = data.project;
	$: activeImage = activeImages[activeImageIndex];

	let travelled = 0;
	let article;
	let lightboxOpen = false;
	let activeImages = [];
	let activeImageIndex = 0;
	let revealObserver;

	// The scene that belongs to each project, in the order of the trip.
	const scenes = { redisgo: "redis", "qc-project": "quality", pupzy: "pupzy", sahsah: "sahsah" };
	const names = { redisgo: "RedisGo", "qc-project": "Quality control", pupzy: "Pupzy", sahsah: "Sahsah" };
	const order = Object.keys(scenes);
	$: next = order[(order.indexOf(data.slug) + 1) % order.length];

	// Colours for the code samples. Not needed to read the page, so they arrive later.
	const highlight = async () => {
		const [{ default: hljs }, ...languages] = await Promise.all([
			import("highlight.js/lib/core"),
			import("highlight.js/lib/languages/typescript"),
			import("highlight.js/lib/languages/go"),
			import("highlight.js/lib/languages/sql"),
		]);
		["typescript", "go", "sql"].forEach((name, i) => hljs.registerLanguage(name, languages[i].default));
		document.querySelectorAll(".snippet-card pre code:not([data-highlighted])").forEach((block) => hljs.highlightElement(block));
	};

	/* Pictures lean toward the pointer, like cards on a table. */
	const tilt = (node) => {
		const move = (event) => {
			if (event.pointerType !== "mouse") return;
			const box = node.getBoundingClientRect();
			const x = (event.clientX - box.left) / box.width - 0.5;
			const y = (event.clientY - box.top) / box.height - 0.5;
			node.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(8px)`;
		};
		const rest = () => (node.style.transform = "");
		node.addEventListener("pointermove", move);
		node.addEventListener("pointerleave", rest);
	};

	// How far the request got between the opening and the end of the page.
	const updateScrollProgress = () => {
		const top = article.offsetTop - innerHeight * 0.4;
		const room = document.documentElement.scrollHeight - innerHeight - top;
		travelled = Math.min(1, Math.max(0, (scrollY - top) / Math.max(1, room)));
	};

	const openLightbox = (images, index) => {
		activeImages = images;
		activeImageIndex = index;
		lightboxOpen = true;
		document.body.classList.add("lightbox-open");
	};

	const closeLightbox = () => {
		lightboxOpen = false;
		document.body.classList.remove("lightbox-open");
	};

	const showPrevImage = () => {
		if (activeImages.length === 0) return;
		activeImageIndex =
			(activeImageIndex - 1 + activeImages.length) %
			activeImages.length;
	};

	const showNextImage = () => {
		if (activeImages.length === 0) return;
		activeImageIndex = (activeImageIndex + 1) % activeImages.length;
	};

	const handleGlobalKeydown = (event) => {
		if (!lightboxOpen) return;

		if (event.key === "Escape") {
			closeLightbox();
		}

		if (event.key === "ArrowLeft") {
			event.preventDefault();
			showPrevImage();
		}

		if (event.key === "ArrowRight") {
			event.preventDefault();
			showNextImage();
		}
	};

	onMount(() => {
		highlight().catch(() => {});

		revealObserver = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.add(
							"is-visible",
						);
						revealObserver.unobserve(
							entry.target,
						);
					}
				});
			},
			{ threshold: 0.01, rootMargin: "0px 0px -10% 0px" },
		);

		document.querySelectorAll(".reveal").forEach((element) => {
			revealObserver.observe(element);
		});

		updateScrollProgress();
		window.addEventListener("scroll", updateScrollProgress, {
			passive: true,
		});
		window.addEventListener("resize", updateScrollProgress);
		window.addEventListener("keydown", handleGlobalKeydown);

		return () => {
			revealObserver?.disconnect();
			window.removeEventListener(
				"scroll",
				updateScrollProgress,
			);
			window.removeEventListener(
				"resize",
				updateScrollProgress,
			);
			window.removeEventListener(
				"keydown",
				handleGlobalKeydown,
			);
			document.body.classList.remove("lightbox-open");
		};
	});
</script>

<svelte:head>
	<title>{project.title} | Girgis Emad - Backend Software Engineer</title>
	<meta name="description" content={project.description} />
</svelte:head>

<Header resumeUrl={`${base}/Backend_CV.pdf`} />

<div class="project-page">
	<div class="track" class:on={travelled > 0.001} aria-hidden="true">
		<span style:transform="scaleY({travelled})"></span>
		<i style:transform="translateY({travelled * 100}vh)"></i>
	</div>

	{#key data.slug}
		<Opening {project} scene={scenes[data.slug]} back={`${base}/#${scenes[data.slug]}`} />
	{/key}

	<div class="article" bind:this={article}>

	{#if project.videoUrl}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="play-circle" /></i>
					Demo Video
				</h2>
				<div class="video-container">
					<iframe
						src={project.videoUrl}
						title={`${project.title} Demo`}
						frameborder="0"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				</div>
			</div>
		</section>
	{/if}

	{#if project.localVideos && project.localVideos.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="video" /></i>
					Project Demos
				</h2>
				<div class="local-videos-grid">
					{#each project.localVideos as videoUrl}
						<div class="local-video-container">
							<video controls preload="none">
								<source src={videoUrl} type="video/mp4" />
								Your browser does not support the video tag.
							</video>
						</div>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	<section class="project-section reveal">
		<div class="section-inner">
			<h2>
				<i><Icon name="info-circle" /></i>
				About This Project
			</h2>
			<p class="description-text">{project.description}</p>
		</div>
	</section>

	{#if project.mainIdea}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="bulb" /></i>
					Main Idea
				</h2>
				<div class="main-idea-card">
					<p>{project.mainIdea}</p>
				</div>
			</div>
		</section>
	{/if}

	{#if project.imageGroups?.uiScreenshots && project.imageGroups.uiScreenshots.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="image" /></i>
					UI Product Walkthrough
				</h2>
				<p class="gallery-helper">
					Click any screenshot to open full-screen
					view and use arrow keys to navigate.
				</p>
				<div class="gallery-grid">
					{#each project.imageGroups.uiScreenshots as image, index}
						<figure class="gallery-item" use:tilt>
							<button
								type="button"
								class="gallery-trigger"
								on:click={() =>
									openLightbox(
										project
											.imageGroups
											.uiScreenshots,
										index,
									)}
								aria-label={`Open ${image.title}`}
							>
								<div
									class="gallery-image-wrap"
								>
									<img
										src={image.src}
										alt={image.title}
										loading="lazy"
									/>
									<span
										class="expand-hint"
									>
										<i><Icon name="search-alt-2" /></i>
										Click
										to
										expand
									</span>
								</div>
							</button>
							<figcaption>
								<h3>
									{image.title}
								</h3>
								<p>
									{image.caption}
								</p>
							</figcaption>
						</figure>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.imageGroups?.swaggerScreenshots && project.imageGroups.swaggerScreenshots.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="book-open" /></i>
					Swagger/API Walkthrough
				</h2>
				<p class="gallery-helper">
					Open images in full screen to inspect
					request/response schema details clearly.
				</p>
				<div class="gallery-grid">
					{#each project.imageGroups.swaggerScreenshots as image, index}
						<figure class="gallery-item" use:tilt>
							<button
								type="button"
								class="gallery-trigger"
								on:click={() =>
									openLightbox(
										project
											.imageGroups
											.swaggerScreenshots,
										index,
									)}
								aria-label={`Open ${image.title}`}
							>
								<div
									class="gallery-image-wrap"
								>
									<img
										src={image.src}
										alt={image.title}
										loading="lazy"
									/>
									<span
										class="expand-hint"
									>
										<i><Icon name="search-alt-2" /></i>
										Click
										to
										expand
									</span>
								</div>
							</button>
							<figcaption>
								<h3>
									{image.title}
								</h3>
								<p>
									{image.caption}
								</p>
							</figcaption>
						</figure>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.architectureImages && project.architectureImages.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="sitemap" /></i>
					Architecture Visuals
				</h2>
				<p class="gallery-helper">
					Click any diagram to expand the full view.
				</p>
				<div class="gallery-grid">
					{#each project.architectureImages as image, index}
						<figure class="gallery-item" use:tilt>
							<button
								type="button"
								class="gallery-trigger"
								on:click={() =>
									openLightbox(
										project.architectureImages,
										index,
									)}
								aria-label={`Open ${image.title}`}
							>
								<div class="gallery-image-wrap">
									<img
										src={image.src}
										alt={image.title}
										loading="lazy"
									/>
									<span class="expand-hint">
										<i><Icon name="search-alt-2" /></i>
										Click to expand
									</span>
								</div>
							</button>
							<figcaption>
								<h3>{image.title}</h3>
								<p>{image.caption}</p>
							</figcaption>
						</figure>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.demoGifs && project.demoGifs.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="terminal" /></i>
					Live Terminal Demos
				</h2>
				<p class="gallery-helper">
					Recorded with VHS — deterministic terminal recordings rendered as GIFs.
				</p>
				<div class="demo-gifs-grid">
					{#each project.demoGifs as demo}
						<article class="demo-gif-card">
							<header>
								<h3>
									<i><Icon name="terminal" /></i>
									{demo.title}
								</h3>
								<p class="demo-description">{demo.description}</p>
							</header>
							<div class="demo-gif-wrap">
								<img
									src={demo.src}
									alt={demo.title}
									loading="lazy"
								/>
							</div>
							{#if demo.commands && demo.commands.length > 0}
								<footer class="demo-commands">
									<span class="commands-label">Commands shown:</span>
									{#each demo.commands as cmd}
										<code>{cmd}</code>
									{/each}
								</footer>
							{/if}
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.highlights && project.highlights.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="check-shield" /></i>
					Key Features
				</h2>
				<ul class="highlights-list">
					{#each project.highlights as highlight}
						<li>
							<i><Icon name="check-circle" /></i>
							{highlight}
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/if}

	{#if project.coreFunctionality && project.coreFunctionality.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="grid-alt" /></i>
					Core Functionality
				</h2>
				<div class="functional-grid">
					{#each project.coreFunctionality as capability}
						<article
							class="functional-card"
						>
							<h3>
								{capability.title}
							</h3>
							<ul>
								{#each capability.points as point}
									<li>
										{point}
									</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.techStackByLayer && project.techStackByLayer.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="chip" /></i>
					Technology Stack by Layer
				</h2>
				<div class="layer-grid">
					{#each project.techStackByLayer as layer}
						<article class="layer-card">
							<header>
								<h3>
									{layer.layer}
								</h3>
							</header>
							<div
								class="layer-badges"
							>
								{#each layer.technologies as technology}
									<span
										>{technology}</span
									>
								{/each}
							</div>
							<p>{layer.rationale}</p>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.systemDesign && project.systemDesign.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="sitemap" /></i>
					System Design
				</h2>
				<div class="system-grid">
					{#each project.systemDesign as module}
						<article class="system-card">
							<h3>{module.module}</h3>
							<p
								class="system-purpose"
							>
								{module.responsibility}
							</p>
							<p class="system-note">
								{module.notes}
							</p>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.dataFlow && project.dataFlow.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="transfer-alt" /></i>
					Flow of Data
				</h2>
				<ol class="flow-list">
					{#each project.dataFlow as flowStep}
						<li>
							<h3>{flowStep.step}</h3>
							<p>
								{flowStep.description}
							</p>
						</li>
					{/each}
				</ol>
			</div>
		</section>
	{/if}

	{#if project.engineeringChallenges && project.engineeringChallenges.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="wrench" /></i>
					Engineering Challenges and Solutions
				</h2>
				<div class="challenge-grid">
					{#each project.engineeringChallenges as item}
						<article class="challenge-card">
							<h3>
								{item.challenge}
							</h3>
							<p>
								<span
									>Approach:</span
								>
								{item.approach}
							</p>
							<p>
								<span
									>Outcome:</span
								>
								{item.outcome}
							</p>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.codeSnippets && project.codeSnippets.length > 0}
		<section class="project-section reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="code-alt" /></i>
					Code Snippets from Repository
				</h2>
				<div class="snippet-grid">
					{#each project.codeSnippets as snippet}
						<article class="snippet-card">
							<header>
								<h3>
									{snippet.title}
								</h3>
								<p
									class="snippet-file"
								>
									{snippet.file}
								</p>
							</header>
							<p
								class="snippet-insight"
							>
								{snippet.insight}
							</p>
							<pre><code
									class={`language-${snippet.language || "plaintext"}`}
									>{snippet.code}</code
								></pre>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if project.impact && project.impact.length > 0}
		<section class="project-section alt-bg reveal">
			<div class="section-inner">
				<h2>
					<i><Icon name="line-chart" /></i>
					Impact
				</h2>
				<div class="impact-grid">
					{#each project.impact as item}
						<article class="impact-card">
							<h3>{item.title}</h3>
							<ul>
								{#each item.points as point}
									<li>
										{point}
									</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	{#if lightboxOpen && activeImage}
		<div
			class="lightbox-backdrop"
			role="dialog"
			aria-modal="true"
			aria-label={`Expanded image: ${activeImage.title}`}
			tabindex="-1"
			on:click|self={closeLightbox}
			on:keydown={(event) => {
				if (event.key === "Escape") closeLightbox();
			}}
		>
			<button
				type="button"
				class="lightbox-control close"
				on:click={closeLightbox}
				aria-label="Close expanded image"
			>
				<i><Icon name="x" /></i>
			</button>

			{#if activeImages.length > 1}
				<button
					type="button"
					class="lightbox-control prev"
					on:click={showPrevImage}
					aria-label="Show previous image"
				>
					<i><Icon name="chevron-left" /></i>
				</button>
			{/if}

			<figure class="lightbox-content">
				<img
					src={activeImage.src}
					alt={activeImage.title}
				/>
				<figcaption>
					<h3>{activeImage.title}</h3>
					<p>{activeImage.caption}</p>
					{#if activeImages.length > 1}
						<span class="lightbox-counter"
							>{activeImageIndex + 1} /
							{activeImages.length}</span
						>
					{/if}
				</figcaption>
			</figure>

			{#if activeImages.length > 1}
				<button
					type="button"
					class="lightbox-control next"
					on:click={showNextImage}
					aria-label="Show next image"
				>
					<i><Icon name="chevron-right" /></i>
				</button>
			{/if}
		</div>
	{/if}

	<footer class="project-footer reveal">
		<p>Next door</p>
		<a href={`${base}/projects/${next}`} class="next">{names[next]}</a>
		<a href={`${base}/#${scenes[data.slug]}`} class="back-link">
			<i><Icon name="left-arrow-alt" /></i>
			Back to the trip
		</a>
	</footer>
	</div>
</div>

<style>
	:global(body.lightbox-open) {
		overflow: hidden;
	}

	.project-page {
		min-height: 100vh;
		position: relative;
	}

	/* The request keeps travelling next to the text. */
	.track {
		position: fixed;
		z-index: 5;
		top: 0;
		bottom: 0;
		left: 2.2%;
		width: 3px;
		background: rgba(255, 255, 255, 0.07);
		opacity: 0;
		transition: opacity 0.4s ease;
	}

	.track.on {
		opacity: 1;
	}

	.track span {
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent 60%, #ff5a1f);
		transform-origin: top;
	}

	.track i {
		position: absolute;
		left: -5px;
		top: -6px;
		width: 13px;
		height: 13px;
		border-radius: 50%;
		background: #ffd9b8;
		box-shadow: 0 0 22px 6px rgba(255, 90, 31, 0.75);
	}

	@media (max-width: 760px) {
		.track {
			left: 5px;
		}

		.track i {
			width: 9px;
			height: 9px;
			left: -3px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}

	.project-section {
		min-height: 0;
		padding: clamp(5rem, 8vw, 9rem) 5%;
		z-index: 1;
		contain-intrinsic-size: auto 80rem;
	}

	.reveal {
		opacity: 0;
		transform: perspective(1400px) rotateX(9deg) translateY(50px);
		transform-origin: 50% 100%;
		transition:
			opacity 0.7s ease,
			transform 0.9s cubic-bezier(0.2, 0.8, 0.3, 1);
	}

	.reveal.is-visible {
		opacity: 1;
		transform: none;
	}

	.project-section.alt-bg {
		background: #0b0d10;
	}

	.section-inner {
		max-width: 110rem;
		margin: 0 auto;
	}

	.section-inner h2 {
		display: flex;
		align-items: center;
		gap: 1.2rem;
		font-size: clamp(2.6rem, 3vw, 3.6rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.15;
		color: #eef1f4;
		margin-bottom: 3rem;
	}

	.section-inner h2 i {
		font-size: 2.8rem;
		color: #ff7440;
	}

	.description-text {
		font-size: 1.7rem;
		color: #94a3b8;
		line-height: 1.9;
	}

	.main-idea-card {
		padding: 2.4rem;
		border-radius: 1.4rem;
		border: 1px solid rgba(255, 255, 255, 0.08);
		background: linear-gradient(
			135deg,
			rgba(150, 164, 180, 0.08),
			rgba(255, 90, 31, 0.06)
		);
	}

	.main-idea-card p {
		margin: 0;
		font-size: 1.7rem;
		line-height: 1.8;
		color: #dbe5f2;
	}

	.highlights-list {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.highlights-list li {
		display: flex;
		align-items: flex-start;
		gap: 1.2rem;
		font-size: 1.5rem;
		color: #94a3b8;
		line-height: 1.7;
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid rgba(255, 255, 255, 0.06);
		border-radius: 1rem;
		padding: 1.5rem 2rem;
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
	}

	.highlights-list li:hover {
		border-color: rgba(255, 90, 31, 0.2);
		background: rgba(255, 90, 31, 0.03);
	}

	.highlights-list li i {
		font-size: 2rem;
		color: #96a4b4;
		flex-shrink: 0;
		margin-top: 0.2rem;
	}

	.functional-grid,
	.layer-grid,
	.system-grid,
	.challenge-grid,
	.impact-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(27rem, 1fr));
		gap: 1.8rem;
	}

	.functional-card,
	.layer-card,
	.system-card,
	.challenge-card,
	.impact-card {
		padding: 2rem;
		border-radius: 1.2rem;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		transition:
			transform 0.25s ease,
			border-color 0.25s ease,
			background-color 0.25s ease;
	}

	.functional-card:hover,
	.layer-card:hover,
	.system-card:hover,
	.challenge-card:hover,
	.impact-card:hover {
		transform: translateY(-3px);
		border-color: rgba(150, 164, 180, 0.35);
		background: rgba(150, 164, 180, 0.06);
	}

	.functional-card h3,
	.layer-card h3,
	.system-card h3,
	.challenge-card h3,
	.impact-card h3,
	.flow-list h3,
	.gallery-item h3,
	.snippet-card h3 {
		margin: 0 0 1rem;
		font-size: 1.8rem;
		color: #f8fafc;
	}

	.functional-card ul,
	.impact-card ul {
		margin: 0;
		padding-left: 1.8rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.functional-card li,
	.impact-card li,
	.layer-card p,
	.system-purpose,
	.system-note,
	.challenge-card p {
		font-size: 1.6rem;
		line-height: 1.6;
		color: #a9b9cb;
	}

	.layer-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-bottom: 1.2rem;
	}

	.layer-badges span {
		padding: 0.5rem 1.1rem;
		border-radius: 999px;
		font-size: 1.5rem;
		font-weight: 600;
		background: rgba(255, 255, 255, 0.07);
		border: 1px solid rgba(255, 255, 255, 0.14);
		color: #dce8f7;
	}

	.system-purpose {
		margin: 0 0 0.9rem;
	}

	.system-note {
		margin: 0;
		color: #8da4bc;
	}

	.challenge-card p {
		margin: 0 0 1rem;
	}

	.challenge-card p span {
		color: #d5e4f4;
		font-weight: 600;
	}

	.flow-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1.3rem;
	}

	.flow-list li {
		padding: 1.7rem 2rem;
		border-radius: 1.2rem;
		border: 1px solid rgba(255, 255, 255, 0.08);
		background: rgba(255, 255, 255, 0.03);
	}

	.flow-list p {
		margin: 0;
		font-size: 1.5rem;
		color: #a4b5c8;
		line-height: 1.75;
	}

	.gallery-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(28rem, 1fr));
		gap: 2rem;
	}

	.gallery-helper {
		margin: -1.2rem 0 2rem;
		font-size: 1.5rem;
		color: #9eb4cb;
	}

	.gallery-item {
		margin: 0;
		overflow: hidden;
		border-radius: 1.2rem;
		border: 1px solid rgba(255, 255, 255, 0.08);
		background: rgba(255, 255, 255, 0.02);
		transition:
			transform 0.25s ease,
			border-color 0.25s ease,
			box-shadow 0.25s ease;
	}

	.gallery-trigger {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: zoom-in;
		text-align: left;
	}

	.gallery-trigger:focus-visible {
		outline: 0;
	}

	.gallery-item:focus-within {
		border-color: rgba(150, 164, 180, 0.65);
		box-shadow: 0 0 0 3px rgba(150, 164, 180, 0.28);
	}

	.gallery-item:hover {
		transform: translateY(-4px);
		border-color: rgba(255, 90, 31, 0.5);
		box-shadow: 0 16px 34px rgba(0, 0, 0, 0.35);
	}

	.gallery-image-wrap {
		position: relative;
		overflow: hidden;
	}

	.gallery-item img {
		display: block;
		width: 100%;
		height: auto;
		max-height: 34rem;
		object-fit: cover;
		transition: transform 0.35s ease;
	}

	.gallery-item:hover img,
	.gallery-item:focus-within img {
		transform: scale(1.035);
	}

	.expand-hint {
		position: absolute;
		right: 1.1rem;
		bottom: 1.1rem;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.45rem 0.75rem;
		font-size: 1.5rem;
		font-weight: 600;
		color: #e5f3ff;
		border-radius: 999px;
		background: rgba(0, 0, 0, 0.62);
		border: 1px solid rgba(255, 255, 255, 0.26);
		opacity: 0;
		transform: translateY(8px);
		transition:
			opacity 0.22s ease,
			transform 0.22s ease;
	}

	.gallery-item:hover .expand-hint,
	.gallery-item:focus-within .expand-hint {
		opacity: 1;
		transform: translateY(0);
	}

	.gallery-item figcaption {
		padding: 1.4rem 1.5rem 1.6rem;
	}

	.gallery-item h3 {
		font-size: 1.55rem;
		margin-bottom: 0.8rem;
	}

	.gallery-item p {
		margin: 0;
		font-size: 1.35rem;
		line-height: 1.7;
		color: #9fb2c7;
	}

	.snippet-grid {
		display: grid;
		gap: 2rem;
	}

	.snippet-card {
		border-radius: 1.2rem;
		overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.08);
		background: #1e1e24;
		transition:
			transform 0.3s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}

	.snippet-card:hover {
		transform: translateY(-2px);
		border-color: rgba(255, 90, 31, 0.35);
		box-shadow: 0 14px 30px rgba(0, 0, 0, 0.28);
	}

	.snippet-card header {
		padding: 1.4rem 1.6rem 1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		background: rgba(0, 0, 0, 0.2);
	}

	.snippet-card h3 {
		font-size: 1.6rem;
		margin: 0;
	}

	.snippet-file {
		overflow-wrap: anywhere;
		margin: 0.7rem 0 0;
		font-family: monospace;
		font-size: 1.5rem;
		color: #84a9c8;
	}

	.snippet-insight {
		margin: 0;
		padding: 1.2rem 1.6rem;
		font-size: 1.5rem;
		line-height: 1.75;
		color: #c9d7e6;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
		background: rgba(255, 255, 255, 0.02);
	}

	.snippet-card pre {
		margin: 0;
		padding: 1.8rem;
		overflow-x: auto;
		font-size: 1.5rem;
		font-family: "Fira Code", Consolas, Monaco, "Andale Mono",
			"Ubuntu Mono", monospace;
	}

	.snippet-card :global(code) {
		font-family: inherit;
	}

	.video-container {
		position: relative;
		padding-top: 56.25%;
		border-radius: 1.2rem;
		overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.08);
	}

	.video-container iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.lightbox-backdrop {
		position: fixed;
		inset: 0;
		display: grid;
		align-items: center;
		justify-items: center;
		padding: 3rem;
		background: rgba(7, 8, 14, 0.9);
		backdrop-filter: blur(9px);
		z-index: 350;
		animation: fadeIn 0.25s ease;
	}

	.lightbox-content {
		margin: 0;
		width: min(110rem, 100%);
		max-height: calc(100vh - 10rem);
		border-radius: 1.4rem;
		overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.18);
		background: rgba(13, 16, 26, 0.95);
		box-shadow: 0 28px 62px rgba(0, 0, 0, 0.5);
		animation: lightboxRise 0.28s ease;
	}

	.lightbox-content img {
		display: block;
		width: 100%;
		max-height: calc(100vh - 22rem);
		object-fit: contain;
		background: #0d111d;
	}

	.lightbox-content figcaption {
		padding: 1.5rem 1.8rem 1.7rem;
	}

	.lightbox-content h3 {
		margin: 0 0 0.6rem;
		font-size: 1.7rem;
		color: #f4f8fd;
	}

	.lightbox-content p {
		margin: 0;
		font-size: 1.5rem;
		line-height: 1.65;
		color: #b4c7db;
	}

	.lightbox-counter {
		display: inline-block;
		margin-top: 0.9rem;
		font-size: 1.5rem;
		color: #89a4bf;
	}

	.lightbox-control {
		position: fixed;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 4.8rem;
		height: 4.8rem;
		border: 1px solid rgba(255, 255, 255, 0.28);
		border-radius: 50%;
		background: rgba(10, 12, 20, 0.86);
		color: #f2f8ff;
		cursor: pointer;
		transition:
			transform 0.2s ease,
			background-color 0.2s ease,
			border-color 0.2s ease;
		z-index: 360;
	}

	.lightbox-control:hover {
		transform: scale(1.06);
		background: rgba(255, 90, 31, 0.32);
		border-color: rgba(255, 255, 255, 0.55);
	}

	.lightbox-control i {
		font-size: 2.4rem;
	}

	.lightbox-control.close {
		top: 2rem;
		right: 2rem;
	}

	.lightbox-control.prev {
		left: 2rem;
		top: 50%;
		transform: translateY(-50%);
	}

	.lightbox-control.next {
		right: 2rem;
		top: 50%;
		transform: translateY(-50%);
	}

	.lightbox-control.prev:hover,
	.lightbox-control.next:hover {
		transform: translateY(-50%) scale(1.06);
	}

	.article {
		position: relative;
		overflow-x: clip;
		background: #07080a;
	}

	.project-footer p {
		color: #a9b1bb;
		font-size: 1.7rem;
	}

	.next {
		display: block;
		width: fit-content;
		margin: 0.4rem auto 3rem;
		color: #eef1f4;
		font-size: clamp(4rem, 8vw, 9rem);
		font-weight: 500;
		letter-spacing: -0.03em;
		line-height: 1.1;
		transition: transform 0.4s ease, color 0.3s ease;
	}

	.next:hover {
		color: #ff5a1f;
		transform: perspective(900px) rotateY(-12deg) translateX(14px);
	}

	.project-footer {
		padding: 4rem 5%;
		text-align: center;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		gap: 0.8rem;
		font-size: 1.5rem;
		font-weight: 600;
		color: #ff7440;
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
		text-decoration: none;
	}

	.back-link:hover {
		gap: 1.2rem;
	}

	.back-link i {
		font-size: 2rem;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes lightboxRise {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.985);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@media (max-width: 768px) {
		.description-text,
		.main-idea-card p {
			font-size: 1.55rem;
		}

		.functional-grid,
		.layer-grid,
		.system-grid,
		.challenge-grid,
		.impact-grid,
		.gallery-grid {
			grid-template-columns: 1fr;
		}

		.lightbox-backdrop {
			padding: 1.4rem;
		}

		.lightbox-content {
			max-height: calc(100vh - 7rem);
		}

		.lightbox-content img {
			max-height: calc(100vh - 18rem);
		}

		.lightbox-control {
			width: 4.1rem;
			height: 4.1rem;
		}

		.lightbox-control.close {
			top: 1rem;
			right: 1rem;
		}

		.lightbox-control.prev {
			left: 0.8rem;
		}

		.lightbox-control.next {
			right: 0.8rem;
		}

		.flow-list li,
		.functional-card,
		.layer-card,
		.system-card,
		.challenge-card,
		.impact-card {
			padding: 1.6rem;
		}

		.snippet-card pre {
			font-size: 1.5rem;
			padding: 1.4rem;
		}
	}

	@media (max-width: 520px) {
		.gallery-helper {
			font-size: 1.5rem;
		}

		.lightbox-content figcaption {
			padding: 1.2rem 1.3rem 1.35rem;
		}

		.lightbox-content h3 {
			font-size: 1.5rem;
		}

		.lightbox-content p {
			font-size: 1.5rem;
		}
	}

	/* Demo GIF Section */
	.demo-gifs-grid {
		display: grid;
		gap: 2.5rem;
	}

	.demo-gif-card {
		border-radius: 1.4rem;
		overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.08);
		background: #15151d;
		transition:
			transform 0.3s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}

	.demo-gif-card:hover {
		transform: translateY(-3px);
		border-color: rgba(150, 164, 180, 0.4);
		box-shadow: 0 18px 38px rgba(0, 0, 0, 0.32),
			0 0 24px rgba(150, 164, 180, 0.06);
	}

	.demo-gif-card header {
		padding: 1.6rem 2rem 1.2rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
		background: rgba(0, 0, 0, 0.25);
	}

	.demo-gif-card header h3 {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin: 0 0 0.6rem;
		font-size: 1.7rem;
		color: #f8fafc;
	}

	.demo-gif-card header h3 i {
		font-size: 2rem;
		color: #96a4b4;
	}

	.demo-description {
		margin: 0;
		font-size: 1.6rem;
		line-height: 1.6;
		color: #a9b9cb;
	}

	.demo-gif-wrap {
		position: relative;
		background: #0d0d15;
	}

	.demo-gif-wrap img {
		display: block;
		width: 100%;
		height: auto;
	}

	.demo-commands {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem;
		padding: 1.2rem 1.8rem;
		border-top: 1px solid rgba(255, 255, 255, 0.06);
		background: rgba(0, 0, 0, 0.2);
	}

	.commands-label {
		font-size: 1.5rem;
		font-weight: 600;
		color: #6b7b8d;
		margin-right: 0.4rem;
	}

	.demo-commands code {
		font-family: "Fira Code", Consolas, monospace;
		font-size: 1.5rem;
		padding: 0.35rem 0.9rem;
		border-radius: 0.6rem;
		background: rgba(150, 164, 180, 0.1);
		border: 1px solid rgba(150, 164, 180, 0.2);
		color: #96a4b4;
		font-weight: 600;
	}

	.local-videos-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
		gap: 2rem;
		margin-top: 2rem;
	}

	.local-video-container {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid rgba(255, 255, 255, 0.06);
		border-radius: 1.2rem;
		padding: 1rem;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.local-video-container video {
		width: 100%;
		border-radius: 0.8rem;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
	}

	@media (max-width: 600px) {
		.local-videos-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
