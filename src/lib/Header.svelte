<script>
	import { base } from "$app/paths";
	import { page } from "$app/stores";
	import { onMount } from "svelte";
	import Icon from "./Icon.svelte";
	import Logo from "./Logo.svelte";

	export let resumeUrl =
		"https://drive.google.com/file/d/1hIZq9aV6i2IUEiFz1IBvanmuC_PNJzR8/view?usp=sharing";
	export let githubUrl = "https://github.com/GARMA-A";
	export let linkedinUrl =
		"https://www.linkedin.com/in/girgis-emad-garma-96943a258/";
	export let email = "girgisemad74@gmail.com";

	// Away from the front page the links lead back to it.
	$: home = $page.url.pathname.replace(/\/$/, "") === base ? "" : `${base}/`;
	$: onProject = $page.url.pathname.includes("/projects/");

	let menuOpen = false;
	let here = "";

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	onMount(() => {
		const ids = ["about", "experience", "stack", "projects", "quality", "pupzy", "sahsah", "redis", "more", "education", "contact"];
		const stops = ids.map((id) => document.getElementById(id)).filter(Boolean);
		if (!stops.length) return;
		const seen = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) here = entry.target.id;
			},
			{ rootMargin: "-45% 0px -45% 0px" }
		);
		stops.forEach((stop) => seen.observe(stop));
		return () => seen.disconnect();
	});
</script>

<svelte:window on:keydown={(event) => event.key === "Escape" && closeMenu()} />

<header class="header">
	<div class="header-inner">
		<a href="{base}/" class="brand" on:click={closeMenu}><Logo /></a>

		<nav class="nav-desktop" aria-label="Main navigation">
			<a href="{home}#about" class="nav-link" aria-current={here === "about" ? "true" : undefined}>About</a>
			<a href="{home}#experience" class="nav-link" aria-current={here === "experience" ? "true" : undefined}>Experience</a>
			<a href="{home}#stack" class="nav-link" aria-current={here === "stack" ? "true" : undefined}>Tech stack</a>
			<a href="{home}#projects" class="nav-link" aria-current={onProject || ["projects", "quality", "pupzy", "sahsah", "redis", "more"].includes(here) ? "true" : undefined}>Projects</a>
			<a href="{home}#contact" class="nav-link" aria-current={here === "contact" ? "true" : undefined}>Contact</a>
		</nav>

		<div class="header-actions">
			<div class="social-icons">
				<a href={githubUrl} target="_blank" aria-label="GitHub" class="icon-btn">
					<i><Icon name="github" /></i>
				</a>
				<a href={linkedinUrl} target="_blank" aria-label="LinkedIn" class="icon-btn">
					<i><Icon name="linkedin-square" /></i>
				</a>
				<a href="mailto:{email}" aria-label="Email" class="icon-btn">
					<i><Icon name="envelope" /></i>
				</a>
			</div>

			<a href={resumeUrl} target="_blank" class="btn small resume-btn" download>
				Resume
			</a>

			<button class="hamburger" on:click={toggleMenu} aria-label="Toggle menu" aria-expanded={menuOpen}>
				<i><Icon name={menuOpen ? "x" : "menu"} /></i>
			</button>
		</div>
	</div>

	{#if menuOpen}
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div class="mobile-backdrop" on:click={closeMenu}></div>
	{/if}
	<div class="mobile-drawer" class:open={menuOpen}>
		<button class="mobile-close" on:click={closeMenu} aria-label="Close menu">
			<i><Icon name="x" /></i>
		</button>

		<nav class="mobile-nav" aria-label="Mobile navigation">
			<a href="{home}#about" class="mobile-link" on:click={closeMenu}>About</a>
			<a href="{home}#experience" class="mobile-link" on:click={closeMenu}>Experience</a>
			<a href="{home}#stack" class="mobile-link" on:click={closeMenu}>Tech stack</a>
			<a href="{home}#projects" class="mobile-link" on:click={closeMenu}>Projects</a>
			<a href="{home}#contact" class="mobile-link" on:click={closeMenu}>Contact</a>
		</nav>

		<div class="mobile-social">
			<a href={githubUrl} target="_blank" aria-label="GitHub" class="icon-btn">
				<i><Icon name="github" /></i>
			</a>
			<a href={linkedinUrl} target="_blank" aria-label="LinkedIn" class="icon-btn">
				<i><Icon name="linkedin-square" /></i>
			</a>
			<a href="mailto:{email}" aria-label="Email" class="icon-btn">
				<i><Icon name="envelope" /></i>
			</a>
		</div>

		<a href={resumeUrl} target="_blank" class="btn go mobile-resume" on:click={closeMenu} download>
			Download resume
		</a>
	</div>
</header>

<style>
	.header {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		z-index: 1000;
		padding: 0 32px;
	}

	.header::after {
		content: "";
		position: absolute;
		inset: 0 0 -48px;
		background: linear-gradient(rgba(8, 10, 14, 0.72), rgba(8, 10, 14, 0.28) 58%, transparent);
		pointer-events: none;
		z-index: -1;
	}

	.header-inner {
		position: relative;
		max-width: 1400px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 64px;
	}

	/* The letters stand in the upper part of their box. */
	.brand {
		display: block;
		translate: 0 5px;
		flex-shrink: 0;
	}

	.nav-desktop {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.nav-link {
		position: relative;
		white-space: nowrap;
		padding: 10px 12px;
		color: var(--soft);
		font-size: 16px;
		font-weight: 500;
	}

	.nav-link[aria-current="true"] {
		color: var(--ink);
		box-shadow: inset 0 -2px 0 var(--ink);
	}

	.header-actions,
	.social-icons {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.icon-btn,
	.hamburger,
	.mobile-close {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 10px;
		background: none;
		color: var(--soft);
		font-size: 20px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	@media (hover: hover) {
		.nav-link:hover,
		.icon-btn:hover,
		.hamburger:hover,
		.mobile-close:hover {
			color: #fff;
		}

		.btn.resume-btn:not(:disabled):hover {
			background: #fff;
			box-shadow: none;
			color: #101410;
		}
	}

	/* An outline only: the one filled button of a screen belongs to its card. */
	.btn.resume-btn {
		min-height: 40px;
		margin-left: 10px;
		padding-inline: 16px;
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42);
		transition: background-color 0.16s ease, color 0.16s ease;
	}

	.hamburger {
		display: none;
		color: #fff;
		font-size: 24px;
	}

	.mobile-backdrop,
	.mobile-drawer {
		display: none;
	}

	@media (max-width: 1099px) {
		.nav-desktop,
		.header-actions .social-icons,
		.resume-btn {
			display: none;
		}

		.hamburger {
			display: flex;
		}

		.header {
			padding: 0 16px;
		}

		.mobile-backdrop {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 998;
			background: rgba(8, 10, 14, 0.72);
		}

		.mobile-drawer {
			position: fixed;
			top: 0;
			right: 0;
			z-index: 999;
			display: flex;
			flex-direction: column;
			width: min(320px, 100%);
			height: 100vh;
			height: 100dvh;
			padding: 80px 24px 28px;
			overflow: hidden auto;
			overscroll-behavior: contain;
			background: #101318;
			box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.09);
			visibility: hidden;
			transform: translateX(102%);
			transition: transform 0.32s ease, visibility 0s 0.32s;
		}

		.mobile-drawer.open {
			visibility: visible;
			transform: none;
			transition: transform 0.32s ease;
		}

		.mobile-close {
			position: absolute;
			top: 10px;
			right: 12px;
			z-index: 1;
			color: #fff;
			font-size: 24px;
		}

		.mobile-nav {
			display: flex;
			flex-direction: column;
			gap: 2px;
			margin-bottom: 28px;
		}

		.mobile-link {
			display: flex;
			align-items: center;
			min-height: 48px;
			color: var(--ink);
			font-size: 20px;
			font-weight: 500;
			-webkit-tap-highlight-color: transparent;
		}

		.mobile-social {
			display: flex;
			gap: 8px;
			margin-bottom: 22px;
			padding-top: 18px;
			border-top: 1px solid rgba(255, 255, 255, 0.09);
		}

		.mobile-resume {
			flex: none;
			min-height: 46px;
		}
	}

	@media (max-width: 520px) {
		.mobile-drawer {
			width: 100%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mobile-drawer,
		.mobile-drawer.open {
			transition: none;
		}
	}
</style>
