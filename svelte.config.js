import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter(),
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
