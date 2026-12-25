<script>
	import { base } from "$app/paths";
	import { onMount, tick } from "svelte";
	import Header from "./Header.svelte";
	import Journey from "./journey/Journey.svelte";
	import Footer from "./Footer.svelte";

	let AboutSection;
	let LifeSection;
	let SkillsSection;
	let ProjectsSection;
	let AchievementsSection;
	let OpenSourceSection;
	let BooksSection;

	// Props for customization
	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl = `${base}/Backend_CV.pdf`;
	export let linkedinUrl =
		"https://www.linkedin.com/in/girgis-emad-garma-96943a258/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base%3BxoJJYBM%2BTSuJAh3pxNX2AA%3D%3D";
	export let githubUrl = "https://github.com/GARMA-A";
	export let instagramUrl = "https://www.instagram.com/girgisyt/?hl=ar#";
	export let whatsappUrl = "https://wa.me/qr/I5I632ZU54YCH1";
	export let aboutImage = `${base}/myImage.webp`;
	export let aboutText =
		"I'm a Backend Software Engineer 👨‍💻 with professional experience at Magdi Yacoub Heart Center and NTI/ITIDA in Egypt. I specialize in designing and building robust backend systems, APIs, and infrastructure using Node.js, NestJS, Go, PostgreSQL, and Docker. I'm passionate about clean architecture, system design, and solving complex problems 🔥 My goal is to engineer reliable, scalable backend solutions that make a real impact 🌟";

	onMount(async () => {
		const [about, life, skills, projects, achievements, openSource, books] = await Promise.all([
			import("./AboutSection.svelte"),
			import("./LifeSection.svelte"),
			import("./SkillsSection.svelte"),
			import("./ProjectsSection.svelte"),
			import("./AchievementsSection.svelte"),
			import("./OpenSourceSection.svelte"),
			import("./BooksSection.svelte")
		]);
		
		AboutSection = about.default;
		LifeSection = life.default;
		SkillsSection = skills.default;
		ProjectsSection = projects.default;
		AchievementsSection = achievements.default;
		OpenSourceSection = openSource.default;
		BooksSection = books.default;

		await tick();

		const revealElements =
			document.querySelectorAll(".scroll-reveal");

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.add(
							"revealed",
						);
						// Also reveal child elements with staggered delay
						const children =
							entry.target.querySelectorAll(
								".scroll-reveal-child",
							);
						children.forEach(
							(child, index) => {
								child.style.transitionDelay = `${index * 0.1}s`;
								child.classList.add(
									"revealed",
								);
							},
						);
						observer.unobserve(
							entry.target,
						);
					}
				});
			},
			{
				threshold: 0,
				rootMargin: "0px 0px -10% 0px",
			},
		);

		revealElements.forEach((el) => observer.observe(el));

		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<link
		href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css"
		rel="stylesheet"
	/>
	<link 
		rel="stylesheet" 
		href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
	/>
</svelte:head>

<Header {resumeUrl} {githubUrl} {linkedinUrl} />

<Journey {name} {title} {motto} {resumeUrl} {linkedinUrl} />

{#if ProjectsSection}
	<svelte:component this={ProjectsSection} />
{/if}

{#if OpenSourceSection}
	<svelte:component this={OpenSourceSection} />
{/if}

{#if AchievementsSection}
	<svelte:component this={AchievementsSection} />
{/if}

{#if AboutSection}
	<svelte:component this={AboutSection} {aboutImage} {aboutText} title="Backend Software Engineer" />
{/if}

{#if SkillsSection}
	<svelte:component this={SkillsSection} />
{/if}

{#if BooksSection}
	<svelte:component this={BooksSection} />
{/if}

{#if LifeSection}
	<svelte:component this={LifeSection} />
{/if}

<Footer />

<style>
	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
		border: none;
		outline: none;
		scroll-behavior: smooth;
		font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		text-decoration: none;
	}

	:global(h1, h2, h3, h4, h5, h6) {
		font-family: "Space Grotesk", "Outfit", sans-serif;
	}

	:global(:root) {
		--bg-color: #07080a;
		--sec-bg-color: #0a0c0f;
		--card-bg: rgba(255, 255, 255, 0.015);
		--text-color: #94a3b8;
		--text-muted: #475569;
		--white: #ffffff;
		--primary: #ff5a1f;
		--primary-light: #ff7440;
		--primary-dark: #d9430d;
		--accent: #96a4b4;
		--accent-secondary: #96a4b4;
		--gradient-primary: linear-gradient(135deg, #ff5a1f 0%, #ff7440 100%);
		--gradient-text: linear-gradient(135deg, #ffffff 0%, #96a4b4 100%);
		--gradient-card: linear-gradient(
			135deg,
			rgba(255, 255, 255, 0.03) 0%,
			rgba(255, 255, 255, 0.005) 100%
		);
		--border-color: rgba(255, 255, 255, 0.06);
		--glass-border: 1px solid var(--border-color);
		--shadow-sm: 0 4px 12px rgba(0, 0, 0, 0.5);
		--shadow-md: 0 8px 32px rgba(0, 0, 0, 0.6);
		--shadow-lg: 0 16px 64px rgba(0, 0, 0, 0.7);
		--shadow-glow: 0 0 40px rgba(150, 164, 180, 0.2);
	}

	/* Orange belongs to the request and the main buttons, so headings stay white. */
	:global(h2.heading.heading span) {
		font-family: inherit;
		background: none;
		-webkit-text-fill-color: var(--white);
	}

	:global(html) {
		font-size: 62.5%;
		overflow-x: hidden;
		background: var(--bg-color);
	}

	:global(body) {
		background-color: var(--bg-color);
		color: var(--text-color);
		line-height: 1.7;
		font-weight: 400;
	}

	:global(body::before) {
		content: "";
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: radial-gradient(
				ellipse 80% 50% at 50% -20%,
				rgba(255, 90, 31, 0.15),
				transparent
			),
			radial-gradient(
				ellipse 60% 40% at 100% 50%,
				rgba(150, 164, 180, 0.1),
				transparent
			),
			radial-gradient(
				ellipse 60% 40% at 0% 80%,
				rgba(150, 164, 180, 0.08),
				transparent
			);
		pointer-events: none;
		z-index: -1;
	}

	:global(section) {
		min-height: 100vh;
		padding: 10rem 9% 6rem;
		position: relative;
		content-visibility: auto;
		contain-intrinsic-size: 100vh;
	}

	:global(::selection) {
		background: var(--primary);
		color: var(--white);
	}

	:global(::-webkit-scrollbar) {
		width: 8px;
	}

	:global(::-webkit-scrollbar-track) {
		background: var(--bg-color);
	}

	:global(::-webkit-scrollbar-thumb) {
		background: var(--primary);
		border-radius: 4px;
	}

	:global(::-webkit-scrollbar-thumb:hover) {
		background: var(--primary-light);
	}

	/* Scroll Reveal Animation */
	:global(.scroll-reveal) {
		opacity: 0;
		transform: translateY(60px);
		transition:
			opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
			transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
	}

	:global(.scroll-reveal.revealed) {
		opacity: 1;
		transform: translateY(0);
	}

	:global(.scroll-reveal-child) {
		opacity: 0;
		transform: translateY(30px);
		transition:
			opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
			transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
	}

	:global(.scroll-reveal-child.revealed) {
		opacity: 1;
		transform: translateY(0);
	}

	/* Less motion for visitors who asked for it (see motion.js) and on small screens */
	:global(html.calm .scroll-reveal),
	:global(html.calm .scroll-reveal-child) {
		transition: none !important;
		opacity: 1 !important;
		transform: none !important;
	}

	:global(html.calm .orb) {
		animation: none !important;
	}

	@media (max-width: 768px) {
		:global(.scroll-reveal),
		:global(.scroll-reveal-child) {
			transition: none !important;
			opacity: 1 !important;
			transform: none !important;
		}
		
		:global(.orb) {
			animation: none !important;
		}
	}
</style>
