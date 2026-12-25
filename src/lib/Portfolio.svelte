<script>
	import { base } from "$app/paths";
	import Header from "./Header.svelte";
	import Journey from "./journey/Journey.svelte";

	export let name = "Girgis Emad";
	export let title = "Backend Software Engineer";
	export let motto = "THE ONLY WAY IS UP";
	export let resumeUrl = `${base}/Backend_CV.pdf`;
	export let linkedinUrl =
		"https://www.linkedin.com/in/girgis-emad-garma-96943a258/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base%3BxoJJYBM%2BTSuJAh3pxNX2AA%3D%3D";
	export let githubUrl = "https://github.com/GARMA-A";
</script>

<Header {resumeUrl} {githubUrl} {linkedinUrl} />

<main>
	<Journey {name} {title} {motto} {resumeUrl} {linkedinUrl} />
</main>
