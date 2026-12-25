<script>
	import { base } from "$app/paths";
	import Header from "./Header.svelte";
	import Journey from "./journey/Journey.svelte";

	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl = `${base}/Backend_CV.pdf`;
	export let linkedinUrl =
		"https://www.linkedin.com/in/girgis-emad-garma-96943a258/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base%3BxoJJYBM%2BTSuJAh3pxNX2AA%3D%3D";
	export let githubUrl = "https://github.com/GARMA-A";
</script>

<Header {resumeUrl} {githubUrl} {linkedinUrl} />

<main>
	<Journey {name} {title} {motto} {resumeUrl} {linkedinUrl} />
</main>

<style>
	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
		border: none;
		outline: none;
		scroll-behavior: smooth;
		font-family: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		text-decoration: none;
	}

	:global(h1, h2, h3, h4, h5, h6) {
		font-family: "Space Grotesk", sans-serif;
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
</style>
