<script>
	/* GARMA, written by a beam of light, letter by letter. Every moving part only moves or fades,
	   so the browser animates it apart from everything else on the page: it stays smooth while
	   the 3D scene is loading or somebody scrolls as fast as they can. */

	/** The slice of the drawing (750 wide, 160 high) that belongs to each letter. */
	const letters = [
		{ at: 0, wide: 150 },
		{ at: 150, wide: 140 },
		{ at: 290, wide: 140 },
		{ at: 430, wide: 150 },
		{ at: 580, wide: 140 },
	];
</script>

<span class="logo" role="img" aria-label="Garma">
	{#each letters as { at, wide }, i}
		<span class="letter" style:--turn={i} style:--wide={wide} aria-hidden="true">
			<span class="window">
				<svg viewBox="{at} 0 {wide} 160" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round">
					{#if i === 0}
						<defs>
							<linearGradient id="logo-light" x1="0" y1="0" x2="1" y2="1">
								<stop offset="0" stop-color="#ff0055" />
								<stop offset="1" stop-color="#8a1fff" />
							</linearGradient>
						</defs>
						<g transform="translate(10 10)" stroke-linecap="square">
							<path d="M110 0H0v100h110V60" stroke="url(#logo-light)" stroke-width="14" />
							<path d="m30 40 20 20-20 20" stroke-width="8" />
						</g>
					{:else if i === 2}
						<path transform="translate(300 10)" d="M10 0v100M10 0h50q40 0 40 35 0 30-40 30H10M60 65l40 35" />
					{:else if i === 3}
						<path transform="translate(440 10)" d="M10 0v100M110 0v100M10 20l50 60 50-60" stroke-linejoin="round" />
					{:else}
						<g transform="translate({i === 1 ? 160 : 590} 10)">
							<path d="M55 0 0 100M55 0l55 100" />
							<path d="M25 70q30 0 30-15 0 15 30 15" stroke-width="6" />
						</g>
					{/if}
				</svg>
			</span>
			<i class="beam"></i>
		</span>
	{/each}
	<i class="cursor" aria-hidden="true"></i>
</span>

<style>
	.logo {
		--size: 50px;
		position: relative;
		display: flex;
		height: var(--size);
		color: #fff;
	}

	.letter {
		position: relative;
		display: block;
		width: calc(var(--size) * var(--wide) / 160);
		overflow: hidden;
		animation: write 0.55s calc(0.1s + var(--turn) * 0.24s) cubic-bezier(0.4, 0.1, 0.4, 1) both;
	}

	/* Moves against the letter's box, so the letter stands still while the box uncovers it. */
	.window {
		display: block;
		animation: stay 0.55s calc(0.1s + var(--turn) * 0.24s) cubic-bezier(0.4, 0.1, 0.4, 1) both;
	}

	svg {
		display: block;
		width: 100%;
		height: var(--size);
	}

	.beam {
		position: absolute;
		top: 0;
		right: 0;
		width: 14px;
		height: 74%;
		background: linear-gradient(90deg, transparent, #c77bff 60%, #fff);
		opacity: 0;
		animation: beam 0.55s calc(0.1s + var(--turn) * 0.24s) linear;
	}

	.cursor {
		position: absolute;
		left: calc(var(--size) * 70 / 160);
		top: calc(var(--size) * 80 / 160);
		width: calc(var(--size) * 16 / 160);
		height: calc(var(--size) * 8 / 160);
		background: #ff2a76;
		opacity: 0;
		animation: blink 1.1s 1.6s step-end infinite;
	}

	@keyframes write {
		from {
			transform: translateX(-100%);
		}
	}

	@keyframes stay {
		from {
			transform: translateX(100%);
		}
	}

	@keyframes beam {
		0%,
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}

	@keyframes blink {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0;
		}
	}

	@media (max-width: 1099px) {
		.logo {
			--size: 36px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.letter,
		.window,
		.beam {
			animation: none;
		}

		.cursor {
			animation: none;
			opacity: 1;
		}
	}
</style>
