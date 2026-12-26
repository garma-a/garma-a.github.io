<script>
	import "@fontsource/space-grotesk/latin-400.css";
	import "@fontsource/space-grotesk/latin-500.css";
	import "@fontsource/space-grotesk/latin-600.css";
	import "$lib/site.css";
	import { onMount } from "svelte";
	import { pressable } from "$lib/press.js";

	onMount(pressable);
</script>

<slot />
