<script>
	import { base } from "$app/paths";
	import VoxelScene from "./VoxelScene.svelte";

	let showSpeechBubble = false;
	let speechText = "";
	let currentMessage = "";
	let isTyping = false;
	let timeoutId;
	let interacted = false;
	let drawable = true;

	const messages = [
		"Don't disturb me! I have a deadline!",
		"Please let me finish the work!",
		"I'm in the zone! Leave me alone!",
		"Can't you see I'm debugging?!",
		"One more bug and I'm done... GO AWAY!",
		"My code was compiling, now I have to start over!",
		"Shhh... I'm listening to the servers...",
		"I'm trying to center a div here!",
		"If I lose my train of thought, it's on you."
	];

	function handlePush() {
		interacted = true;
		
		if (isTyping) return;
		
		// Clear any existing timeout
		if (timeoutId) clearTimeout(timeoutId);
		
		// Select random message
		currentMessage = messages[Math.floor(Math.random() * messages.length)];
		
		showSpeechBubble = true;
		speechText = "";
		isTyping = true;
		
		let i = 0;
		function typeWriter() {
			if (i < currentMessage.length) {
				speechText += currentMessage.charAt(i);
				i++;
				setTimeout(typeWriter, 40); // typing speed
			} else {
				isTyping = false;
				// Hide bubble after 3 seconds
				timeoutId = setTimeout(() => {
					showSpeechBubble = false;
				}, 3000);
			}
		}
		
		typeWriter();
	}
</script>

{#if drawable}
<section class="life scroll-reveal" id="lifestyle">
	<div class="life-wrapper">
		<div class="scene-container">
			<!-- Core 3D Voxel Scene -->
			<VoxelScene on:push={handlePush} on:unavailable={() => (drawable = false)} />

			<!-- HTML Overlay for Speech Bubble -->
			<div class="speech-overlay" class:visible={showSpeechBubble}>
				<div class="speech-bubble">
					{speechText}
				</div>
			</div>

			<!-- Hint overlay before first interaction -->
			<div class="hint-overlay" class:hidden={interacted}>
				<i class="bx bx-pointer"></i>
				<span>Click the engineer to disturb him</span>
			</div>
		</div>
	</div>

	<div class="container">
		<h2 class="heading">What I'm Doing <span>Most of the Time</span></h2>
	</div>
</section>
{/if}

<style>
	.life {
		background: var(--sec-bg-color);
		position: relative;
		min-height: 100vh;
		height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.container {
		position: absolute;
		top: 4%;
		left: 0;
		right: 0;
		width: 100%;
		z-index: 20;
		pointer-events: none;
	}

	.heading {
		font-size: 4.5rem;
		font-weight: 700;
		text-align: center;
		margin-bottom: 1.5rem;
		color: var(--white);
	}

	.heading span {
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.section-subtitle {
		text-align: center;
		font-size: 1.6rem;
		color: var(--text-muted);
	}

	.life-wrapper {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* 3D Scene Container */
	.scene-container {
		width: 100%;
		height: 100%;
		position: absolute;
		inset: 0;
		background: #08080c;
		user-select: none;
		pointer-events: auto; /* Re-enable pointer events for canvas */
	}

	/* Speech Bubble Overlay */
	.speech-overlay {
		position: absolute;
		top: 15%;
		left: 50%;
		transform: translateX(-50%) translateY(-20px);
		z-index: 10;
		opacity: 0;
		visibility: hidden;
		transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), color 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
		pointer-events: none;
	}

	.speech-overlay.visible {
		opacity: 1;
		visibility: visible;
		transform: translateX(-50%) translateY(0);
	}

	.speech-bubble {
		position: relative;
		background: var(--white);
		color: #111;
		padding: 1.5rem 2.5rem;
		border-radius: 2rem;
		font-size: 1.8rem;
		font-weight: 600;
		font-family: 'Outfit', sans-serif;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
		text-align: center;
		min-width: 280px;
		max-width: 90%;
	}

	.speech-bubble::after {
		content: '';
		position: absolute;
		bottom: -15px;
		left: 50%;
		transform: translateX(-50%);
		border-width: 15px 15px 0;
		border-style: solid;
		border-color: var(--white) transparent transparent transparent;
		display: block;
		width: 0;
	}

	/* Hint Overlay */
	.hint-overlay {
		position: absolute;
		bottom: 3rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 0.8rem;
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(5px);
		-webkit-backdrop-filter: blur(5px);
		padding: 1rem 2rem;
		border-radius: 5rem;
		border: 1px solid rgba(255, 255, 255, 0.2);
		color: var(--white);
		font-size: 1.4rem;
		font-weight: 500;
		pointer-events: none;
		transition: opacity 0.5s ease;
		animation: pulse-hint 2s infinite;
		z-index: 5;
	}

	.hint-overlay.hidden {
		opacity: 0;
		animation: none;
	}

	.hint-overlay i {
		font-size: 1.8rem;
		color: var(--primary);
	}

	@keyframes pulse-hint {
		0%, 100% { transform: translate(-50%, 0); }
		50% { transform: translate(-50%, -5px); }
	}

	@media (max-width: 768px) {
		.heading { font-size: 3rem; }
		.speech-overlay { top: 18%; }
		.speech-bubble {
			font-size: 1.5rem;
			padding: 1.2rem 2rem;
			min-width: 220px;
		}
		.hint-overlay {
			font-size: 1.2rem;
			padding: 0.8rem 1.6rem;
		}
	}

	@media (max-width: 520px) {
		.heading { font-size: 2.2rem; }
		.speech-overlay { top: 22%; }
	}
</style>
