<script>
	/* Pictures and films of the project, on screens that belong to its world: a hospital monitor,
	   a phone with ears, an arcade cabinet or a server. They stand in a half circle and turn with
	   a swipe, the arrows or a click on the next one. */
	import { onMount } from "svelte";
	import Card from "../Card.svelte";
	import Icon from "../Icon.svelte";
	import { calm } from "../motion.js";
	import { distances, slideTo } from "./row.js";
	import Rich from "./Rich.svelte";
	import Title from "./Title.svelte";
	import Turns from "./Turns.svelte";

	export let world;
	export let icon;
	export let kind;
	export let words;
	/** `{src, title, caption}`. Films also have a `poster`. */
	export let items;
	/** Width divided by height of what is on the screens. */
	export let ratio = 2.07;
	/** Short films without sound play by themselves. */
	export let loops = false;
	/** Opens a picture in full size. */
	export let look = () => {};

	const film = (item) => Boolean(item.poster);

	let row;
	let at = 0;
	let onScreen = false;
	let films = [];
	let started = false;

	// The screens stand in a half circle. Only the ones that can be seen are worth turning.
	function arrange() {
		const width = row.clientWidth;
		let best = 0;
		const away = distances(row);
		away.forEach((d, i) => {
			if (Math.abs(d) < Math.abs(away[best])) best = i;
			const turn = row.children[i].firstElementChild;
			const side = Math.max(-1.6, Math.min(1.6, d));
			turn.style.transform =
				Math.abs(d) < 0.004 ? "none" : `perspective(1300px) translateZ(${(-Math.abs(side) * 190).toFixed(1)}px) rotateY(${(-side * (width < 760 ? 20 : 32)).toFixed(2)}deg)`;
			turn.style.setProperty("--away", Math.min(1, Math.abs(d)).toFixed(3));
		});
		at = best;
	}

	let waiting = 0;
	function onScroll() {
		waiting ||= requestAnimationFrame(() => {
			waiting = 0;
			arrange();
		});
	}

	$: if (started) films.forEach((video, i) => {
		if (!video) return;
		const plays = loops && onScreen && i === at && !$calm;
		if (plays) video.play().catch(() => {});
		else if (!video.paused && (loops || i !== at || !onScreen)) video.pause();
	});

	onMount(() => {
		arrange();
		started = true;
		const seen = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { threshold: 0.4 });
		seen.observe(row);
		const size = new ResizeObserver(arrange);
		size.observe(row);
		return () => {
			cancelAnimationFrame(waiting);
			seen.disconnect();
			size.disconnect();
		};
	});
</script>

<div class="gallery" class:portrait={ratio < 1} data-zone="wide" data-world={world} style:--ratio={ratio}>
	<Card {world}>
		<div class="head">
			<div><Title {icon} {kind} {words} /></div>
			<Turns {at} count={items.length} one={loops || items[0].poster ? "recording" : "picture"} go={(i) => slideTo(row, i)} />
		</div>
	</Card>

	<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
	<div class="row" bind:this={row} on:scroll|passive={onScroll} tabindex={items.length > 1 ? 0 : undefined} role="group" aria-label={kind}>
		{#each items as item, i}
			<figure>
				<div class="turn">
					<div class="device">
						<div class="top" aria-hidden="true"><i></i><i></i><i></i></div>
						<div class="screen">
							{#if film(item)}
								<!-- svelte-ignore a11y-media-has-caption -->
								<video
									bind:this={films[i]}
									src={item.src}
									poster={item.poster}
									preload="none"
									playsinline
									muted={loops}
									loop={loops}
									controls={!loops || $calm}
									aria-label={item.title}
								></video>
								{#if i !== at}<button class="nearer" type="button" aria-label="Go to {item.title}" on:click={() => slideTo(row, i)}></button>{/if}
							{:else}
								<button type="button" aria-label={i === at ? `Open ${item.title} in full size` : `Go to ${item.title}`} on:click={(event) => (i === at ? look(items, i, event.currentTarget) : slideTo(row, i))}>
									<img src={item.src} alt={item.title} loading="lazy" decoding="async" />
									<span class="closer" aria-hidden="true"><Icon name="search-alt-2" /></span>
								</button>
							{/if}
						</div>
						<div class="bottom" aria-hidden="true"><i></i><i></i><i></i></div>
					</div>
					<figcaption>
						<h3>{item.title}</h3>
						<p><Rich text={item.caption} /></p>
					</figcaption>
				</div>
			</figure>
		{/each}
	</div>
</div>

<style>
	.gallery {
		--card: min(900px, 76vw);
		--wide: min(calc(47vh * var(--ratio)), 66vw, 980px);
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
	}

	.portrait {
		--wide: min(calc(56vh * var(--ratio)), 320px);
	}

	/* The title, and the arrows at its end. */
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px 40px;
		width: 100%;
	}

	/* ═══ The half circle ═══ */
	.row {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: clamp(10px, 2.4vw, 40px);
		width: 100%;
		padding: 40px calc(50% - var(--wide) / 2) 26px;
		overflow: auto hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		pointer-events: auto;
	}

	.portrait .row {
		gap: clamp(18px, 3vw, 54px);
		padding-top: 62px;
	}

	.row::-webkit-scrollbar {
		display: none;
	}

	figure {
		flex: 0 0 var(--wide);
		scroll-snap-align: center;
		scroll-snap-stop: always;
	}

	.turn {
		--away: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform-origin: 50% 40%;
		isolation: isolate;
	}

	/* ═══ The screens ═══ */
	.device {
		position: relative;
		width: 100%;
		padding: 14px;
		border-radius: 14px;
		background: var(--paper);
		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.09),
			0 18px 40px -22px rgba(0, 0, 0, 0.55);
	}

	.screen {
		position: relative;
		aspect-ratio: var(--ratio);
		overflow: hidden;
		border-radius: 12px;
		background: var(--night);
	}

	.screen button {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		background: none;
		cursor: zoom-in;
		-webkit-tap-highlight-color: transparent;
	}

	.screen .nearer {
		position: absolute;
		inset: 0;
		cursor: pointer;
	}

	img,
	video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	/* Screens at the side are dimmed. */
	.screen::after {
		content: "";
		position: absolute;
		inset: 0;
		background: var(--sunk);
		opacity: calc(var(--away) * 0.62);
		pointer-events: none;
	}

	.closer {
		position: absolute;
		right: 14px;
		bottom: 14px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 10px;
		background: var(--hot);
		color: var(--on);
		font-size: 20px;
	}

	figcaption {
		position: relative;
		width: min(560px, 100%);
		min-width: min(300px, 82vw);
		margin-top: 16px;
		padding: 14px 18px 16px;
		border-radius: 14px;
		background: color-mix(in srgb, var(--paper) 94%, transparent);
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09);
		opacity: calc(1 - var(--away) * 1.4);
	}

	figcaption h3 {
		font-size: 19px;
		line-height: 28px;
	}

	figcaption p {
		margin-top: 4px;
		color: var(--soft);
		font-size: 17px;
		line-height: 27px;
	}

	.top,
	.bottom {
		display: none;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.gallery {
			--wide: min(86vw, 620px);
		}

		.gallery > :global(.card) {
			width: calc(100% - 28px);
		}

		.portrait {
			--wide: min(62vw, 300px, calc(60svh * var(--ratio)));
		}

		.head {
			flex-direction: column;
			align-items: flex-start;
		}

		.row {
			gap: 10px;
			padding-top: 34px;
			padding-bottom: 20px;
		}

		.portrait .row {
			gap: 20px;
			padding-top: 52px;
		}

		.device {
			padding: 9px;
			border-radius: 14px;
			box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09);
		}

		.closer {
			right: 8px;
			bottom: 8px;
			width: 44px;
			height: 44px;
			font-size: 19px;
		}

		figcaption {
			margin-top: 14px;
			padding: 12px 16px 14px;
		}

		figcaption h3 {
			font-size: 17px;
			line-height: 25px;
		}

		figcaption p {
			font-size: 16px;
			line-height: 24px;
		}
	}
</style>
