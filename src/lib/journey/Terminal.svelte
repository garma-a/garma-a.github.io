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
	<div class="lessons" role="group" aria-label="What to try">
		{#each lessons as item}
			<button type="button" aria-pressed={item === lesson} on:click={() => choose(item)}>{item.name}</button>
		{/each}
	</div>
	<p class="line">{lesson.line}</p>

	<div class="tries">
		{#each lesson.tries as command}
			<button type="button" on:click={() => tryOut(command)}>{command}</button>
		{/each}
	</div>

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
		<button type="submit">Run</button>
	</form>
	<p class="wire" class:raw={wire && !blocked}>
		{#if blocked}
			The worker is blocked, so you are typing as a second client now.
		{:else if wire}
			On the wire: <code>{wire}</code>
		{:else}
			Runs in your browser. Break whatever you like.
		{/if}
	</p>
	{#if !toy}
		<p class="links">
			<a href="{base}/projects/redisgo">How I built it</a>
			<a href="https://github.com/garma-a/redisgo" target="_blank" rel="noopener noreferrer">Code on GitHub</a>
		</p>
	{/if}
</div>

<style>
	.terminal {
		width: 100%;
		margin-top: 20px;
	}

	.lessons,
	.tries {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.lessons button {
		min-height: 40px;
		padding: 0 4px;
		margin-right: 12px;
		background: none;
		color: var(--soft);
		font-size: 16px;
		border-bottom: 2px solid transparent;
		cursor: pointer;
	}

	.lessons button:hover {
		color: var(--ink);
	}

	.lessons button[aria-pressed="true"] {
		color: var(--ink);
		border-color: var(--hot);
	}

	.line {
		margin: 12px 0 14px;
		font-size: 16px;
		color: var(--soft);
	}

	.tries button {
		min-height: 40px;
		padding: 0 12px;
		border: 1px solid var(--edge);
		border-radius: 8px;
		background: var(--panel);
		color: var(--ink);
		font-size: 15px;
		cursor: pointer;
	}

	.tries button:hover {
		border-color: rgba(255, 255, 255, 0.45);
	}

	.log {
		height: 148px;
		margin-top: 12px;
		padding: 10px 14px;
		overflow-y: auto;
		overscroll-behavior: contain;
		border: 1px solid var(--edge);
		border-radius: 8px;
		background: var(--panel);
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
		color: #ffb199;
	}

	.reply.note {
		color: var(--soft);
	}

	form {
		display: flex;
		gap: 8px;
		margin-top: 8px;
	}

	input {
		flex: 1;
		min-width: 0;
		height: 46px;
		padding: 0 14px;
		border: 1px solid var(--edge);
		border-radius: 8px;
		background: var(--panel);
		color: var(--ink);
		font-size: 16px;
	}

	form button {
		height: 46px;
		padding: 0 20px;
		border-radius: 8px;
		background: var(--hot);
		color: var(--on-hot);
		font-size: 16px;
		font-weight: 600;
		cursor: pointer;
	}

	.wire {
		margin-top: 8px;
		font-size: 14px;
		color: var(--soft);
	}

	.wire.raw {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.links {
		display: flex;
		gap: 20px;
		margin-top: 10px;
		font-size: 16px;
	}

	.links a {
		padding: 6px 0;
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-color: var(--hot);
	}

	/* Short laptop screens: keep the heading below the site header. */
	@media (min-width: 761px) and (max-height: 720px) and (min-aspect-ratio: 19/20) {
		.log {
			height: 96px;
		}
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.lessons {
			flex-wrap: nowrap;
		}

		.lessons button {
			margin-right: 8px;
		}

		.line {
			margin: 8px 0 10px;
			font-size: 15px;
			line-height: 1.4;
		}

		.tries {
			flex-wrap: nowrap;
			overflow-x: auto;
			margin: 0 -20px;
			padding: 0 20px;
			scrollbar-width: none;
		}

		.tries button {
			flex: none;
		}

		.log {
			height: 86px;
			margin-top: 10px;
			padding: 8px 12px;
			font-size: 14px;
		}

		.links {
			margin-top: 4px;
			font-size: 15px;
		}
	}
</style>
