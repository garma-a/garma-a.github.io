<script>
	import { onDestroy } from "svelte";
	import { projects, quiz } from "../content.js";
	import { count } from "../trip.js";
	import Notes from "./Notes.svelte";

	export let act;
	export let small = false;
	/** On phones one sentence has to do. The rest is in the notes. */
	export let brief = false;
	/** On a project page there is only the toy. The page says the rest. */
	export let toy = false;

	const SECONDS = 15;
	let turn = -1;
	let chosen = null;
	let score = [0, 0];
	let left = SECONDS;
	let timer;

	$: question = quiz[turn];
	$: over = turn === quiz.length - 1 && chosen !== null;

	export function on(name) {
		if (name === "buzz" && (turn < 0 || chosen !== null)) next();
	}

	function next() {
		clearInterval(timer);
		if (turn < 0 || over) {
			score = [0, 0];
			act("reset", { score });
			turn = 0;
			count("rounds");
		} else turn++;
		chosen = null;
		left = SECONDS;
		act("ask");
		const start = performance.now();
		timer = setInterval(() => {
			left = Math.max(0, SECONDS - (performance.now() - start) / 1000);
			act("clock", { value: left / SECONDS });
			if (left === 0) answer(-1);
		}, 200);
	}

	function answer(i) {
		if (chosen !== null) return;
		clearInterval(timer);
		chosen = i;
		const right = i === question.answer;
		score = [score[0] + right, score[1] + !right];
		if (right) count("points");
		act(right ? "right" : "wrong", { score });
	}

	onDestroy(() => clearInterval(timer));
</script>

{#if !toy}
	<div class="part">
	<h2>{projects.sahsah.title}</h2>
	{#if brief}<p class="story">{projects.sahsah.short}</p>{/if}
	<p class="story">Nobody gets past this one without playing a round.</p>
	{#if !brief && !question}<p class="body">{projects.sahsah.text}</p>{/if}
	</div>
{/if}
<div class="part">
{#if question}
	<div class="game">
		<p class="ask">{question.ask}</p>
		<div class="choices">
			{#each question.options as option, i}
				<button
					type="button"
					class="btn"
					disabled={chosen !== null}
					class:right={chosen !== null && i === question.answer}
					class:wrong={chosen === i && i !== question.answer}
					on:click={() => answer(i)}>{option}</button
				>
			{/each}
		</div>
		<p class="result" aria-live="polite">
			{#if chosen === null}
				{Math.ceil(left)} seconds on the server's clock.
			{:else}
				{chosen === question.answer ? question.right : chosen < 0 ? "Too slow. The rivals say thanks." : "Not quite. The rivals are celebrating."}
				You {score[0]}, rivals {score[1]}.
			{/if}
		</p>
		{#if chosen !== null}
			<button class="btn go next" type="button" on:click={next}>{over ? "Play again" : "Next question"}</button>
		{/if}
	</div>
{:else}
	<div class="choices"><button class="btn go" type="button" on:click={next}>Hit the buzzer</button></div>
{/if}
</div>
{#if !toy}<Notes project={projects.sahsah} {small} {brief} />{/if}

<style>
	.game {
		width: 100%;
		margin-top: 16px;
	}

	.ask {
		color: var(--ink);
		font-size: 19px;
		font-weight: 500;
	}

	.next {
		margin-top: 14px;
	}

	.right:disabled {
		background: #17603a;
		box-shadow: inset 0 0 0 1.5px #4ade80, 0 var(--deep) 0 #0a3a20;
		opacity: 1;
	}

	.wrong:disabled {
		text-decoration: line-through;
		text-decoration-color: var(--second);
	}
</style>
