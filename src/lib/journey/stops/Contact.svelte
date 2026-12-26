<script>
	import { complaints, contact, order, projects } from "../content.js";

	export let act;
	export let resumeUrl;
	export let linkedinUrl;
	/** Without the live scene nobody hears the engineer, so the card has to say it. */
	export let live = true;

	let annoyed = 0;
	let says = "";

	export function on(name) {
		if (name !== "annoy") return;
		says = complaints[annoyed++ % complaints.length];
		act("annoy", { says });
	}
</script>

<div class="part">
	<h2>Let's talk</h2>
	<p class="body">I read every message myself. Email is the fastest way.</p>
	<div class="choices">
		<a class="btn go" href="mailto:{contact.email}">Send an email</a>
		<a class="btn" href={resumeUrl} target="_blank" download>Resume</a>
		<a class="btn" href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
	</div>
</div>
<div class="part">
	<dl class="facts">
		<div><dt>Email</dt><dd><a class="link" href="mailto:{contact.email}">{contact.email}</a></dd></div>
		<div><dt>Phone</dt><dd><a class="link" href={contact.phone[1]}>{contact.phone[0]}</a></dd></div>
		<div><dt>Code</dt><dd><a class="link" href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a></dd></div>
		<div>
			<dt>Projects</dt>
			<dd>{#each order as id, i}{#if i}{", "}{/if}<a class="link" href="#{id}">{projects[id].name}</a>{/each}</dd>
		</div>
	</dl>
	{#if says && !live}<p class="result" aria-live="polite">“{says}”</p>{/if}
</div>
