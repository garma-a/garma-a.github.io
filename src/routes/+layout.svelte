<script>
	import "@fontsource/space-grotesk/latin-400.css";
	import "@fontsource/space-grotesk/latin-500.css";
	import "@fontsource/space-grotesk/latin-600.css";
	import "@fontsource/barlow/latin-400.css";
	import "@fontsource/barlow/latin-500.css";
	import "@fontsource/barlow/latin-600.css";
	import "@fontsource/barlow-condensed/latin-600.css";
	import barlow400 from "@fontsource/barlow/files/barlow-latin-400-normal.woff2?url";
	import barlow500 from "@fontsource/barlow/files/barlow-latin-500-normal.woff2?url";
	import barlow600 from "@fontsource/barlow/files/barlow-latin-600-normal.woff2?url";
	import condensed600 from "@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2?url";
	import "$lib/site.css";
	import { onMount } from "svelte";
	import { pressable } from "$lib/press.js";

	onMount(() => {
		const rich = innerWidth >= 761 && (navigator.hardwareConcurrency ?? 8) > 4;
		document.documentElement.classList.toggle("rich", rich);
		return pressable();
	});
</script>

<svelte:head>
	<link rel="preload" href={barlow400} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={barlow500} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={barlow600} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={condensed600} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<slot />
