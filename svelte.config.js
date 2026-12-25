import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		// Both hosts serve this file for addresses that do not exist. It shows src/routes/+error.svelte.
		adapter: adapter({ fallback: '404.html' }),
		// The styles travel inside the page, so the text shows without another round trip.
		inlineStyleThreshold: 40000,
		paths: {
			base: ''
		},
		prerender: {
			handleMissingId: 'ignore'
		}
	}
};

export default config;
