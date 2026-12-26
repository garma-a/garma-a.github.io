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
		border-radius: 24px;
		background: linear-gradient(150deg, var(--chosen), var(--key-under) 45%, var(--chosen));
		box-shadow:
			inset 0 0 0 1px rgba(220, 180, 255, 0.45),
			0 0 60px -8px rgba(150, 60, 255, 0.6),
			0 36px 50px -22px rgba(4, 0, 12, 0.9);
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
		border-radius: 50%;
		background: var(--front);
		box-shadow: 0 4px 0 var(--under);
		color: #fff;
		font-size: 22px;
		transition: transform 0.35s cubic-bezier(0.3, 0.7, 0.4, 1.4);
	}

	@media (hover: hover) {
		.screen button:hover .closer {
			transform: translateY(-3px) scale(1.1);
		}
	}

	.screen button:active .closer {
		transform: translateY(3px) scale(0.96);
	}

	figcaption {
		position: relative;
		width: min(560px, 100%);
		min-width: min(300px, 82vw);
		margin-top: 20px;
		padding: 16px 22px 18px;
		border-radius: min(var(--curve), 22px);
		background: linear-gradient(165deg, var(--key), var(--key-under));
		box-shadow:
			inset 0 0 0 1px var(--edge),
			5px 6px 0 var(--under);
		opacity: calc(1 - var(--away) * 1.4);
	}

	figcaption p {
		margin-top: 4px;
		color: var(--soft);
		font-size: 16px;
		line-height: 1.5;
	}

	.top,
	.bottom {
		position: absolute;
		pointer-events: none;
	}

	i {
		position: absolute;
		display: block;
	}

	/* The clinic: a monitor with its own pulse, on a stand. */
	[data-world="clinic"] .device {
		padding: 14px 14px 46px;
		background: linear-gradient(160deg, #ffffff, #b9c8d0);
	}

	[data-world="clinic"] .bottom {
		inset: auto 14px 0;
		height: 46px;
	}

	/* A heartbeat along the lower edge. */
	[data-world="clinic"] .bottom i:nth-child(1) {
		inset: 9px 120px 9px 6px;
		border-radius: 8px;
		background:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 28'%3E%3Cpath d='M0 14h34l5-6 5 6h8l4 10 8-22 7 18 4-6h45' fill='none' stroke='%23ff5cc0' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") 0 50% / 120px 28px repeat-x,
			#0d2f3e;
	}

	[data-world="clinic"] .bottom i:nth-child(2) {
		right: 64px;
		top: 11px;
		width: 24px;
		height: 24px;
		background: #f0455c;
		clip-path: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%);
	}

	[data-world="clinic"] .bottom i:nth-child(3) {
		right: 16px;
		top: 10px;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: radial-gradient(circle, #1f9c8c 35%, #17665c 40% 62%, #fff1dc 66%);
	}

	/* The park: ears, and a collar with a tag. */
	[data-world="park"] .device {
		padding: 13px 13px 15px;
		border-radius: 44px;
	}

	[data-world="park"] .screen {
		border-radius: 32px;
	}

	[data-world="park"] .top {
		inset: -34px 0 auto;
		height: 60px;
		z-index: -1;
	}

	[data-world="park"] .top i:nth-child(-n + 2) {
		left: 12%;
		top: 0;
		width: 25%;
		max-width: 92px;
		height: 76px;
		border-radius: 60% 60% 30% 30% / 75% 75% 25% 25%;
		background: radial-gradient(56% 56% at 50% 64%, #f2b090 40%, transparent 42%), linear-gradient(#a56a45, #6d4029);
		rotate: -14deg;
	}

	[data-world="park"] .top i:nth-child(2) {
		left: auto;
		right: 12%;
		rotate: 14deg;
	}

	/* The arcade: a lit sign on top, a stick and two buttons below. */
	[data-world="arcade"] .device {
		padding: 38px 20px 66px;
		border-radius: 10px;
		background:
			linear-gradient(90deg, #ffd23c 0 5px, transparent 5px calc(100% - 5px), #ffd23c calc(100% - 5px)),
			linear-gradient(180deg, #f2452f, #16245f 38px, #0e1746 80%, #2458c8);
	}

	[data-world="arcade"] .screen {
		border-radius: 4px;
	}

	[data-world="arcade"] .top {
		inset: 11px 26px auto;
		height: 16px;
		background: radial-gradient(circle, #fff 0 3px, rgba(255, 180, 240, 0.7) 4px, transparent 7px) 0 0 / 34px 16px round;
	}

	[data-world="arcade"] .bottom {
		inset: auto 34px 0;
		height: 66px;
	}

	[data-world="arcade"] .bottom i:nth-child(1) {
		left: 10px;
		bottom: 12px;
		width: 44px;
		height: 14px;
		border-radius: 50%;
		background: #0a1032;
		box-shadow: 0 -12px 0 -4px #0a1032;
	}

	[data-world="arcade"] .bottom i:nth-child(1)::before {
		content: "";
		position: absolute;
		left: 19px;
		bottom: 7px;
		width: 6px;
		height: 26px;
		background: #c3cde8;
		rotate: 12deg;
		transform-origin: bottom;
	}

	[data-world="arcade"] .bottom i:nth-child(1)::after {
		content: "";
		position: absolute;
		left: 16px;
		bottom: 28px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #ff9a86, #f2452f 55%);
	}

	[data-world="arcade"] .bottom i:nth-child(n + 2) {
		right: 12px;
		bottom: 18px;
		width: 30px;
		height: 24px;
		border-radius: 50%;
		background: radial-gradient(circle at 45% 30%, #a8d0ff, #2f7bff 60%);
		box-shadow: 0 6px 0 #173f96;
	}

	[data-world="arcade"] .bottom i:nth-child(3) {
		right: 56px;
		background: radial-gradient(circle at 45% 30%, #fff0b0, #ffc31f 60%);
		box-shadow: 0 6px 0 #96700c;
	}

	/* Memory: a server drawer with lights, vents and two handles. */
	[data-world="memory"] .device {
		padding: 34px 34px 18px;
		border-radius: 10px;
		background: linear-gradient(180deg, var(--chosen), var(--key) 30px, var(--key-under));
	}

	[data-world="memory"] .device::before,
	[data-world="memory"] .device::after {
		content: "";
		position: absolute;
		left: 10px;
		top: 30%;
		bottom: 30%;
		width: 12px;
		border-radius: 6px;
		background: linear-gradient(90deg, #e8d9d2, #a08078);
	}

	[data-world="memory"] .device::after {
		left: auto;
		right: 10px;
	}

	[data-world="memory"] .screen {
		border-radius: 6px;
	}

	[data-world="memory"] .top {
		inset: 13px 34px auto;
		height: 9px;
		background: repeating-linear-gradient(90deg, rgba(220, 190, 255, 0.35) 0 14px, transparent 14px 20px) 78px 0 / calc(100% - 78px) 100% no-repeat;
	}

	[data-world="memory"] .top i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #4ade80;
		box-shadow: 0 0 8px #4ade80;
	}

	[data-world="memory"] .top i:nth-child(2) {
		left: 20px;
		background: #ffb066;
		box-shadow: 0 0 8px #ffb066;
	}

	[data-world="memory"] .top i:nth-child(3) {
		left: 40px;
		background: #ff4e3d;
		box-shadow: 0 0 8px #ff4e3d;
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
			border-radius: 18px;
			box-shadow:
				inset 0 0 0 1px rgba(220, 180, 255, 0.45),
				0 0 30px -4px rgba(150, 60, 255, 0.6);
		}

		.closer {
			right: 8px;
			bottom: 8px;
			width: 38px;
			height: 38px;
			font-size: 19px;
		}

		figcaption {
			margin-top: 14px;
			padding: 12px 16px 14px;
		}

		figcaption p {
			font-size: 15px;
			line-height: 1.42;
		}

		[data-world="clinic"] .device {
			padding: 9px 9px 34px;
		}

		[data-world="clinic"] .bottom {
			inset: auto 9px 0;
			height: 34px;
		}

		[data-world="clinic"] .bottom i:nth-child(1) {
			inset: 6px 84px 6px 3px;
		}

		[data-world="clinic"] .bottom i:nth-child(2) {
			right: 46px;
			top: 7px;
			width: 20px;
			height: 20px;
		}

		[data-world="clinic"] .bottom i:nth-child(3) {
			right: 10px;
			top: 6px;
			width: 22px;
			height: 22px;
		}

		[data-world="arcade"] .device {
			padding: 26px 12px 54px;
		}

		[data-world="arcade"] .top {
			inset: 6px 16px auto;
		}

		[data-world="arcade"] .bottom {
			inset: auto 16px 0;
			height: 54px;
			transform: scale(0.8);
			transform-origin: bottom;
		}

		[data-world="memory"] .device {
			padding: 24px 10px 10px;
		}

		[data-world="memory"] .device::before,
		[data-world="memory"] .device::after {
			display: none;
		}

		[data-world="memory"] .top {
			inset: 8px 12px auto;
		}
	}
</style>
