<script>
	import { onDestroy, tick } from "svelte";
	import { base } from "$app/paths";
	import { createRedis } from "./redis.js";
	import { count } from "./trip.js";

	/** The 3D machine, once it has loaded. The terminal works without it. */
	export let machine = null;
	/** On its own project page the links are elsewhere. */
	export let toy = false;
	/** Called with the key a command touched. */
	export let onKey = () => {};

	const lessons = [
		{
			name: "Strings",
			line: "SET stores a value and GET reads it back. Every glass cell is one key.",
			tries: ["SET city Aswan", "GET city", "TYPE city"],
		},
		{
			name: "Expiry",
			line: "Give a key 10 seconds to live and watch it drain. The dead key stays in memory until somebody asks for it, exactly like RedisGo.",
			tries: ["SET otp 4821 EX 10", "GET otp"],
		},
		{
			name: "Queues",
			line: "BLPOP makes the worker wait for a job. No polling: the next push goes straight into its hands.",
			tries: ["BLPOP jobs 0", "RPUSH jobs send-email", "LRANGE jobs 0 -1"],
		},
		{
			name: "Streams",
			line: "XADD appends events with IDs that only ever go up. XRANGE reads them back.",
			tries: ["XADD orders * item koshary", "XRANGE orders - +"],
		},
	];

	const redis = createRedis();
	for (const line of ["SET name garma", 'SET coffee "too much"', "RPUSH todo code eat sleep"]) redis.run(line);

	let lesson = lessons[0];
	let line = lesson.tries[0];
	let log = [];
	let wire = "";
	let logBox;
	let blocked = 0;
	const timers = new Set();

	$: machine?.load(redis.snapshot());

	async function write(entry) {
		log = [...log.slice(-30), entry];
		await tick();
		if (logBox) logBox.scrollTop = logBox.scrollHeight;
	}

	function run(command) {
		const result = redis.run(command);
		if (!result) return;
		count("commands");
		wire = result.wire;
		write({ command, reply: result.reply.text, error: result.reply.error });
		if (result.key) onKey(result.key);
		machine?.send(result, redis.snapshot());

		if (result.action === "wait") {
			blocked++;
			const { waiter } = result;
			if (waiter.timeout > 0) {
				const timer = setTimeout(() => {
					timers.delete(timer);
					if (!redis.cancel(waiter)) return;
					blocked--;
					if (!blocked) machine?.rest();
					write({ reply: `The worker waited ${waiter.timeout}s for ${waiter.key} and got (nil). It went back to sleep.` });
				}, waiter.timeout * 1000);
				timers.add(timer);
			}
		}
		if (result.handoff) {
			blocked--;
			write({ reply: `The worker got "${result.handoff.value}" and is very happy about it.` });
		}
	}

	function choose(next) {
		lesson = next;
		line = next.tries[0];
	}

	function tryOut(command) {
		line = command;
		run(command);
	}

	onDestroy(() => timers.forEach(clearTimeout));
</script>

<div class="terminal">
	<div class="part">
	{#if !toy}<h2>Redis, from scratch in Go</h2>{/if}
	<div class="lessons" role="group" aria-label="What to try">
		{#each lessons as item}
			<button type="button" aria-pressed={item === lesson} on:click={() => choose(item)}>{item.name}</button>
		{/each}
	</div>
	<p class="line">{lesson.line}</p>

	<div class="tries">
		{#each lesson.tries as command}
			<button class="btn" type="button" on:click={() => tryOut(command)}>{command}</button>
		{/each}
	</div>

	{#if !toy}
		<p class="links">
			<a class="btn small" href="{base}/projects/redisgo">Full story</a>
			<a class="link" href="https://github.com/garma-a/redisgo" target="_blank" rel="noopener noreferrer">Code on GitHub</a>
		</p>
	{/if}
	</div>

	<div class="part">
	<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
	<div class="log" bind:this={logBox} role="log" aria-label="Redis replies" tabindex="0">
		{#if !log.length}
			<p class="hint">Memory already holds name, coffee and todo. Pick a command above or type your own.</p>
		{/if}
		{#each log as entry}
			{#if entry.command}<p class="command">{entry.command}</p>{/if}
			<p class="reply" class:error={entry.error} class:note={!entry.command}>{entry.reply}</p>
		{/each}
	</div>

	<form on:submit|preventDefault={() => run(line)}>
		<input
			id="redis-command"
			bind:value={line}
			aria-label={blocked ? "Redis command from a second client" : "Redis command"}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			maxlength="120"
		/>
		<button class="btn go" type="submit">Run</button>
	</form>
	<p class="wire" class:raw={wire && !blocked} class:idle={!wire && !blocked}>
		{#if blocked}
			The worker is blocked, so you are typing as a second client now.
		{:else if wire}
			On the wire: <code>{wire}</code>
		{:else}
			Runs in your browser. Break whatever you like.
		{/if}
	</p>
	</div>
</div>

<style>
	.terminal {
		width: 100%;
		margin-top: 16px;
	}

	.lessons,
	.tries {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	/* One long switch with four positions. */
	.lessons {
		flex-wrap: nowrap;
		width: 100%;
		margin-top: 10px;
		gap: 4px;
		padding: 4px;
		border-radius: calc(var(--round) + 4px);
		background: rgba(0, 0, 0, 0.32);
	}

	.lessons button {
		flex: 1;
		min-height: 40px;
		border-radius: var(--round);
		background: none;
		color: var(--soft);
		font-size: 16px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: background-color 0.25s ease, color 0.2s ease;
	}

	.lessons button:hover {
		color: var(--ink);
	}

	.lessons button[aria-pressed="true"] {
		background: var(--chosen);
		box-shadow: inset 0 0 0 1.5px var(--light);
		color: #fff;
	}

	.line {
		margin: 12px 0 14px;
		font-size: 16px;
		color: var(--soft);
	}

	.tries .btn {
		min-height: 40px;
		padding: 0 13px;
		font-size: 15px;
	}

	.log {
		height: 140px;
		margin-top: 16px;
		padding: 10px 14px;
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: 12px;
		background: var(--sunk);
		box-shadow: inset 0 0 0 1px var(--edge);
		font-size: 15px;
		line-height: 1.5;
	}

	.log p {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}

	.hint,
	.command {
		color: var(--soft);
	}

	.command::before {
		content: "> ";
		color: var(--hot);
	}

	.reply {
		color: var(--ink);
		margin-bottom: 6px;
	}

	.reply.error {
		color: var(--second);
	}

	.reply.note {
		color: var(--soft);
	}

	form {
		display: flex;
		gap: 10px;
		margin-top: 12px;
	}

	input {
		flex: 1;
		min-width: 0;
		height: 46px;
		padding: 0 14px;
		border-radius: var(--round);
		background: var(--sunk);
		box-shadow: inset 0 0 0 1px var(--edge);
		color: var(--ink);
		font-size: 16px;
		transition: box-shadow 0.2s ease;
	}

	input:focus {
		box-shadow: inset 0 0 0 1.5px var(--light), 0 0 22px -4px var(--aura);
		outline: none;
	}

	.wire {
		margin-top: 12px;
		font-size: 14px;
		color: var(--soft);
	}

	.wire.raw {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Short laptop screens: keep the heading below the site header. */
	@media (min-width: 761px) and (max-height: 720px) and (min-aspect-ratio: 19/20) {
		.log {
			height: 88px;
		}
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.terminal {
			display: flex;
			flex-direction: column;
			margin-top: 12px;
		}

		.lessons button {
			min-height: 38px;
			font-size: 15px;
		}

		.line {
			margin: 9px 0 10px;
			font-size: 15px;
			line-height: 1.4;
		}

		.tries {
			flex-wrap: nowrap;
			margin: 0 -18px;
			padding: 3px 18px 8px;
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}

		.tries .btn {
			flex: none;
		}

		.log {
			height: 82px;
			margin-top: 6px;
			padding: 8px 12px;
			font-size: 14px;
		}

		.links {
			order: 1;
		}

		.wire {
			margin-top: 10px;
		}

		.wire.idle {
			display: none;
		}
	}
</style>
