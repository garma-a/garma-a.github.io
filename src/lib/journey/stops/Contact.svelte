<script>
	import { onMount } from "svelte";
	import { complaints, contact, certificates, quiz } from "../content.js";
	import { trip } from "../trip.js";

	export let act;
	export let resumeUrl;
	export let linkedinUrl;
	/** True while this stop is on screen. */
	export let here = false;

	let annoyed = 0;
	let says = "";
	let took = "";
	let started = 0;
	onMount(() => (started = performance.timeOrigin));

	// The clock stops when the request arrives for the first time.
	$: if (here && started && !took) {
		const seconds = Math.round((Date.now() - started) / 1000);
		took = seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
	}

	const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
	$: receipt = [
		"Woke up 17 services",
		$trip.commands && `Sent ${many($trip.commands, "Redis command")}`,
		$trip.alarms && `Set off ${many($trip.alarms, "lab alarm")}`,
		$trip.dogs && `Got ${$trip.dogs} dogs running`,
		$trip.rounds && `Won ${many($trip.points, "quiz point")}${$trip.rounds === 1 ? ` of ${quiz.length}` : ""}`,
		$trip.merged && "Merged a pull request",
		$trip.bugs && `Squashed ${many($trip.bugs, "bug")}`,
		$trip.stamps.length && `Got ${$trip.stamps.length} of ${certificates.length} papers stamped`,
		$trip.books && `Hit the cache ${many($trip.books, "time")}`,
		annoyed && `Annoyed the engineer ${many(annoyed, "time")}`,
	].filter(Boolean);

	export function on(name) {
		if (name === "annoy") annoy();
	}
	function annoy() {
		says = complaints[annoyed % complaints.length];
		annoyed++;
		act("annoy", { says });
	}
</script>

<h2>200 OK</h2>
<p class="story">
	Your request made it{took ? ` in ${took}` : ""}. The engineer is a little busy, but the answer is yes: available for work.
</p>
<div class="choices">
	<a class="go" href="mailto:{contact.email}">Send an email</a>
	<a href={resumeUrl} target="_blank" download>Resume</a>
	<button type="button" on:click={annoy}>Disturb the engineer</button>
</div>
<p class="links">
	<a href="mailto:{contact.email}">{contact.email}</a>
	<a href={contact.phone[1]}>{contact.phone[0]}</a>
	<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
	<a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
</p>
<div class="receipt">
	<p>What your request did</p>
	<ul>
		{#each receipt as line}<li>{line}</li>{/each}
	</ul>
</div>
{#if says}<p class="result" aria-live="polite">“{says}”</p>{/if}
<footer>© 2026 Girgis Emad. <a href="#home">Send another request</a></footer>

<style>
	.receipt {
		width: 100%;
		margin-top: 20px;
		padding: 14px 16px;
		border-top: 2px dashed var(--edge);
		border-bottom: 2px dashed var(--edge);
		color: var(--soft);
		font-size: 16px;
	}

	.receipt p {
		color: var(--ink);
	}

	ul {
		margin-top: 6px;
		list-style: none;
		columns: 2;
		column-gap: 20px;
	}

	li {
		padding: 2px 0;
		line-height: 1.4;
		break-inside: avoid;
	}

	footer {
		margin-top: 18px;
		color: var(--soft);
		font-size: 15px;
	}

	footer a {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: var(--hot);
		text-underline-offset: 4px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		.receipt {
			margin-top: 14px;
			padding: 10px 0;
			font-size: 14px;
		}
	}
</style>
