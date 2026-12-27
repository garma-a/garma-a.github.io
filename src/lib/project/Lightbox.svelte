<script>
	/* One picture as large as the window allows. On a phone a tap makes it larger still. */
	import Icon from "../Icon.svelte";
	import Rich from "./Rich.svelte";

	export let world;

	let dialog;
	let items = [];
	let at = 0;
	let near = false;
	let from;

	/** Shows picture `index` of `pictures`. The focus goes back to `button` afterwards. */
	export function open(pictures, index, button) {
		items = pictures;
		at = index;
		near = false;
		from = button;
		document.documentElement.classList.add("looking");
		dialog.showModal();
	}
	function closed() {
		document.documentElement.classList.remove("looking");
		items = [];
		from?.focus({ preventScroll: true });
	}
	function turn(by) {
		near = false;
		at = (at + by + items.length) % items.length;
	}
	function onKey(event) {
		if (event.key === "ArrowLeft") turn(-1);
		else if (event.key === "ArrowRight") turn(1);
		else return;
		event.preventDefault();
	}

	let touch = null;
	function down({ touches }) {
		touch = touches.length === 1 && !near ? { x: touches[0].clientX, y: touches[0].clientY } : null;
	}
	function up({ changedTouches }) {
		if (!touch) return;
		const x = changedTouches[0].clientX - touch.x;
		const y = changedTouches[0].clientY - touch.y;
		touch = null;
		if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) turn(x < 0 ? 1 : -1);
	}
	$: item = items[at];
</script>

<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
<dialog bind:this={dialog} data-world={world} aria-label={item?.title} on:close={closed} on:keydown={onKey} on:touchstart|passive={down} on:touchend|passive={up} on:click|self={() => dialog.close()}>
	{#if item}
		<figure>
			{#key item}
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="view" class:near on:click={() => (near = !near)}><img src={item.src} alt={item.title} /></div>
			{/key}
			<figcaption>
				<h3>{item.title}</h3>
				<p><Rich text={item.caption} /></p>
			</figcaption>
		</figure>
		<button class="btn close" type="button" aria-label="Close" on:click={() => dialog.close()}><Icon name="x" /></button>
		{#if items.length > 1}
			<button class="btn before" type="button" aria-label="Previous picture" on:click={() => turn(-1)}><Icon name="chevron-left" /></button>
			<span aria-live="polite">{at + 1} of {items.length}</span>
			<button class="btn after" type="button" aria-label="Next picture" on:click={() => turn(1)}><Icon name="chevron-right" /></button>
		{/if}
	{/if}
</dialog>

<style>
	:global(html.looking) {
		overflow: hidden;
		scrollbar-gutter: stable;
	}

	dialog {
		width: 100vw;
		max-width: none;
		height: 100vh;
		height: 100dvh;
		max-height: none;
		place-items: center;
		background: none;
		color: var(--ink);
		overflow: hidden;
	}

	dialog[open] {
		display: grid;
	}

	dialog::backdrop {
		background: rgba(8, 10, 14, 0.92);
		animation: fade 0.16s ease;
	}

	figure {
		width: min(1200px, calc(100vw - 190px));
		animation: rise 0.32s ease;
	}

	.view {
		overflow: hidden;
		border-radius: 14px;
		background: var(--night);
		box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.09);
	}

	img {
		display: block;
		width: 100%;
		max-height: calc(100vh - 220px);
		object-fit: contain;
	}

	figcaption {
		padding: 18px 4px 0;
	}

	h3 {
		font-family: var(--title);
		font-size: 32px;
		font-weight: 600;
		line-height: 34px;
	}

	p,
	span {
		color: var(--soft);
		font-size: 17px;
		line-height: 27px;
	}

	.btn {
		position: absolute;
		width: 52px;
		min-height: 48px;
		padding: 0;
		font-size: 26px;
	}

	.close {
		top: 18px;
		right: 22px;
	}

	.before {
		left: 22px;
		top: calc(50% - 24px);
	}

	.after {
		right: 22px;
		top: calc(50% - 24px);
	}

	span {
		position: absolute;
		left: 26px;
		top: 28px;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		figure {
			width: 100vw;
			padding-bottom: 60px;
		}

		.view {
			border-radius: 0;
			cursor: zoom-in;
		}

		.view.near {
			overflow: auto;
			overscroll-behavior: contain;
		}

		.near img {
			width: auto;
			max-width: none;
			height: min(62vh, 640px);
			max-height: none;
		}

		img {
			max-height: 62vh;
		}

		figcaption {
			padding: 16px 18px 0;
		}

		.before,
		.after {
			top: auto;
			bottom: 24px;
		}

		.before {
			left: calc(50% - 100px);
		}

		.after {
			right: calc(50% - 100px);
		}

		span {
			left: 0;
			right: 0;
			top: auto;
			bottom: 34px;
			text-align: center;
			pointer-events: none;
		}

		.close {
			top: 14px;
			right: 14px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		figure,
		dialog::backdrop {
			animation: none;
		}
	}

	:global(html.calm) figure,
	:global(html.calm) dialog::backdrop {
		animation: none;
	}
</style>
