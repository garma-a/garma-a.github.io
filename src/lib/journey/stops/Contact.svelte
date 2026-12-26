<script>
	import { onMount } from "svelte";
	import { complaints, contact, certificates, quiz } from "../content.js";
	import { trip } from "../trip.js";

	export let act;
	export let resumeUrl;
	export let linkedinUrl;
	/** True while this stop is on screen. */
	export let here = false;
	/** On small screens the engineer needs the room, so the receipt starts folded. */
	export let small = false;
	/** Without the live scene nobody hears the engineer, so the card has to say it. */
	export let live = true;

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

<div class="part">
<h2>200 OK</h2>
<p class="story">
	Your request made it{took ? ` in ${took}` : ""}. The engineer is a little busy, but the answer is yes: available for work.
</p>
<div class="choices">
	<a class="btn go" href="mailto:{contact.email}">Send an email</a>
	<a class="btn" href={resumeUrl} target="_blank" download>Resume</a>
	<button class="btn" type="button" on:click={annoy}>Disturb the engineer</button>
</div>
<p class="links">
	<a class="link" href="mailto:{contact.email}">{contact.email}</a>
	<a class="link" href={contact.phone[1]}>{contact.phone[0]}</a>
	<a class="link" href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
	<a class="link" href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
</p>
</div>
<div class="part">
<details class="notes" open={!small}>
	<summary>What your request did</summary>
	<ul>
		{#each receipt as line}<li>{line}</li>{/each}
	</ul>
</details>
{#if says && !live}<p class="result" aria-live="polite">“{says}”</p>{/if}
<footer>© 2026 Girgis Emad. <a class="link" href="#home">Send another request</a></footer>
</div>

<style>
	/* A receipt, torn off at both ends. */
	ul {
		margin-top: 2px;
		padding: 12px 16px;
		border-block: 2px dashed var(--edge);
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
		margin-top: 14px;
		color: var(--soft);
		font-size: 15px;
	}

	@media (max-width: 760px), (max-aspect-ratio: 19/20) {
		ul {
			padding: 8px 0;
			font-size: 14px;
		}

		footer {
			margin-top: 6px;
			font-size: 14px;
		}
	}
</style>
