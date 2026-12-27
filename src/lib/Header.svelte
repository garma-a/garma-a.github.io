<script>
	import { base } from "$app/paths";
	import { page } from "$app/stores";
	import { onMount } from "svelte";
	import Icon from "./Icon.svelte";
	import Footprints from "./Footprints.svelte";
	import Logo from "./Logo.svelte";

	export let resumeUrl =
		"https://drive.google.com/file/d/1hIZq9aV6i2IUEiFz1IBvanmuC_PNJzR8/view?usp=sharing";
	export let githubUrl = "https://github.com/GARMA-A";
	export let linkedinUrl =
		"https://www.linkedin.com/in/girgis-emad-garma-96943a258/";
	export let email = "girgisemad74@gmail.com";

	// Away from the front page the links lead back to it.
	$: home = $page.url.pathname.replace(/\/$/, "") === base ? "" : `${base}/`;

	let isSticky = false;
	let menuOpen = false;

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	// The header turns solid as soon as this mark at the top of the page is out of sight.
	let mark;
	onMount(() => {
		const seen = new IntersectionObserver(([entry]) => (isSticky = !entry.isIntersecting));
		seen.observe(mark);
		return () => seen.disconnect();
	});
</script>

<svelte:window on:keydown={(event) => event.key === "Escape" && closeMenu()} />

<div class="mark" bind:this={mark} aria-hidden="true"></div>
<header class="header" class:sticky={isSticky}>
	<div class="header-inner">
		<a href="{base}/" class="brand" on:click={closeMenu}><Logo /></a>

		<!-- Desktop Nav (center) -->
		<nav class="nav-desktop" aria-label="Main navigation">
			<a href="{home}#about" class="nav-link">About</a>
			<a href="{home}#experience" class="nav-link">Experience</a>
			<a href="{home}#stack" class="nav-link">Tech stack</a>
			<a href="{home}#projects" class="nav-link">Projects</a>
			<a href="{home}#contact" class="nav-link">Contact</a>
		</nav>

		<!-- Right actions -->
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

			<a href={resumeUrl} target="_blank" class="btn go small resume-btn" download>
				<i><Icon name="download" /></i>
				Resume
			</a>



			<button class="hamburger" on:click={toggleMenu} aria-label="Toggle menu" aria-expanded={menuOpen}>
				<i><Icon name={menuOpen ? "x" : "menu"} /></i>
			</button>
		</div>
	</div>

	<!-- Mobile drawer -->
	{#if menuOpen}
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div class="mobile-backdrop" on:click={closeMenu}></div>
	{/if}
	<div class="mobile-drawer" class:open={menuOpen}>
		<!-- Close Button -->
		<button class="mobile-close" on:click={closeMenu} aria-label="Close menu">
			<i><Icon name="x" /></i>
		</button>

		<!-- Glowing footprints. They only walk while somebody can see them. -->
		{#if menuOpen}<Footprints />{/if}

		<nav class="mobile-nav" aria-label="Mobile navigation">
			<a href="{home}#about" class="mobile-link" on:click={closeMenu}><i><Icon name="user" /></i> About</a>
			<a href="{home}#experience" class="mobile-link" on:click={closeMenu}><i><Icon name="briefcase" /></i> Experience</a>
			<a href="{home}#stack" class="mobile-link" on:click={closeMenu}><i><Icon name="code-alt" /></i> Tech stack</a>
			<a href="{home}#projects" class="mobile-link" on:click={closeMenu}><i><Icon name="folder-open" /></i> Projects</a>
			<a href="{home}#contact" class="mobile-link" on:click={closeMenu}><i><Icon name="chat" /></i> Contact</a>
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
			<i><Icon name="download" /></i>
			Download Resume
		</a>
	</div>
</header>

<style>
	.mark {
		position: absolute;
		top: 0;
		width: 1px;
		height: 80px;
		pointer-events: none;
	}

	/* ═══ Header ═══ */
	.header {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		z-index: 1000;
		padding: 0 5%;
	}

	/* The bar behind the header fades in on its own layer. No blur: with a 3D scene
	   under it the browser would have to blur the whole width again for every frame. */
	.header::before {
		content: "";
		position: absolute;
		inset: 0;
		background:
			linear-gradient(90deg, transparent, #ff3d86 30%, #7f63ff 65%, transparent) bottom / 100% 1px no-repeat,
			rgba(11, 14, 28, 0.95);
		opacity: 0;
		transition: opacity 0.35s ease;
		will-change: opacity;
	}

	.header.sticky::before {
		opacity: 1;
	}

	/* At the top of the page only a soft shadow, so the words can be read in front of any sky. */
	.header::after {
		content: "";
		position: absolute;
		inset: 0 0 -40px;
		background: linear-gradient(rgba(6, 10, 24, 0.72), rgba(6, 10, 24, 0.45) 55%, transparent);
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
		height: 70px;
	}

	.brand {
		position: relative;
		display: block;
		flex-shrink: 0;
		padding-top: 7px;
		transition: transform 0.35s cubic-bezier(0.3, 0.7, 0.4, 1.4);
	}

	.brand::before {
		content: "";
		position: absolute;
		inset: -18px -30px;
		background: radial-gradient(closest-side, rgba(168, 70, 255, 0.55), transparent);
		opacity: 0.45;
		transition: opacity 0.35s ease;
	}

	/* ═══ Desktop nav ═══ */
	.nav-desktop {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.nav-link {
		position: relative;
		white-space: nowrap;
		isolation: isolate;
		padding: 9px 16px;
		border-radius: 999px;
		color: var(--soft);
		font-size: 15px;
		font-weight: 500;
		transition: color 0.2s ease;
	}

	.nav-link::before {
		content: "";
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: linear-gradient(180deg, rgba(180, 110, 255, 0.42), rgba(120, 40, 230, 0.28));
		box-shadow: inset 0 0 0 1px rgba(210, 170, 255, 0.4);
		opacity: 0;
		transform: scale(0.8);
		transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.3, 0.7, 0.4, 1.4);
		z-index: -1;
	}

	/* ═══ Actions ═══ */
	.header-actions,
	.social-icons {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.icon-btn,
	.hamburger,
	.mobile-close {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: none;
		color: var(--soft);
		font-size: 21px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			transform 0.35s cubic-bezier(0.3, 0.7, 0.4, 1.4),
			background-color 0.2s ease,
			color 0.2s ease;
	}

	@media (hover: hover) {
		.brand:hover {
			transform: scale(1.04);
		}

		.brand:hover::before {
			opacity: 1;
		}

		.nav-link:hover {
			color: #fff;
		}

		.nav-link:hover::before {
			opacity: 1;
			transform: none;
		}

		.icon-btn:hover,
		.hamburger:hover,
		.mobile-close:hover {
			background: rgba(180, 110, 255, 0.28);
			color: #fff;
			transform: translateY(-2px);
		}
	}

	.nav-link:active::before {
		opacity: 1;
		transform: scale(0.94);
	}

	.icon-btn:active,
	.hamburger:active,
	.mobile-close:active {
		background: rgba(180, 110, 255, 0.4);
		transform: scale(0.92);
		transition-duration: 0.05s;
	}

	.resume-btn {
		margin-left: 8px;
	}

	.hamburger {
		display: none;
		color: #fff;
		font-size: 26px;
	}

	/* ═══ Mobile ═══ */
	.mobile-backdrop,
	.mobile-drawer {
		display: none;
	}

	@media (max-width: 1000px) {
		.nav-desktop,
		.header-actions .social-icons,
		.resume-btn {
			display: none;
		}

		.hamburger {
			display: flex;
		}

		.header-inner {
			height: 60px;
		}

		.brand {
			padding-top: 6px;
		}

		.mobile-backdrop {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 998;
			background: rgba(6, 2, 14, 0.7);
		}

		.mobile-drawer {
			position: fixed;
			top: 0;
			right: 0;
			z-index: 999;
			display: flex;
			flex-direction: column;
			width: 320px;
			height: 100vh;
			height: 100dvh;
			padding: 80px 24px 28px;
			overflow: hidden auto;
			overscroll-behavior: contain;
			background: linear-gradient(170deg, #1c2650, #0a0f22 60%);
			box-shadow: inset 1px 0 0 var(--edge);
			visibility: hidden;
			transform: translateX(102%);
			transition: transform 0.4s cubic-bezier(0.3, 0.8, 0.3, 1), visibility 0s 0.4s;
		}

		.mobile-drawer.open {
			visibility: visible;
			transform: none;
			transition: transform 0.4s cubic-bezier(0.3, 0.8, 0.3, 1);
		}

		.mobile-close {
			position: absolute;
			top: 16px;
			right: 18px;
			z-index: 1;
			background: rgba(180, 110, 255, 0.2);
			color: #fff;
			font-size: 24px;
		}

		.mobile-nav {
			position: relative;
			z-index: 1;
			display: flex;
			flex-direction: column;
			gap: 6px;
			margin-bottom: 28px;
		}

		.mobile-link {
			display: flex;
			align-items: center;
			gap: 14px;
			min-height: 52px;
			padding: 0 18px;
			border-radius: 16px;
			background: rgba(255, 255, 255, 0.05);
			color: var(--ink);
			font-size: 18px;
			font-weight: 500;
			-webkit-tap-highlight-color: transparent;
			transition: transform 0.35s cubic-bezier(0.3, 0.7, 0.4, 1.4), background-color 0.2s ease;
		}

		.mobile-link:active {
			background: var(--chosen);
			transform: scale(0.97);
			transition-duration: 0.05s;
		}

		.mobile-link i {
			color: var(--light);
			font-size: 21px;
		}

		.mobile-social {
			position: relative;
			z-index: 1;
			display: flex;
			justify-content: center;
			gap: 12px;
			margin-bottom: 22px;
			padding-top: 22px;
			border-top: 1px solid var(--edge);
		}

		.mobile-social .icon-btn {
			width: 48px;
			height: 48px;
			background: rgba(255, 255, 255, 0.06);
			color: var(--ink);
		}

		.mobile-resume {
			z-index: 1;
			flex: none;
			min-height: 50px;
		}
	}

	@media (max-width: 520px) {
		.header {
			padding: 0 16px;
		}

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
