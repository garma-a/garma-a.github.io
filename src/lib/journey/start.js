import { tick } from "svelte";
import { loadMachine } from "./scenes.js";

/**
 * Starts the 3D machine and keeps it alive. A browser can take the graphics away at any time
 * (another heavy tab, a driver that restarts, a laptop waking up). Then a new machine takes over
 * on a fresh canvas, and the visitor sees a short blackout instead of a dead page.
 *
 * @param {object} options
 * @param {() => object} options.setup Everything the machine needs, read again for every start.
 * @param {() => void} options.fresh Puts a new canvas on the page.
 * @param {(machine: object | null) => void} options.ready
 * @param {(error: unknown) => void} options.failed
 * @returns {() => void} Stops everything.
 */
export function keepMachine({ setup, fresh, ready, failed }) {
	let machine = null;
	let gone = false;
	let losses = [];
	let attempt = 0;

	async function start() {
		const own = ++attempt;
		const current = () => !gone && own === attempt;
		try {
			const { createMachine } = await loadMachine();
			if (!current()) return;
			const next = await createMachine({ ...setup(), onLost: () => current() && lost() });
			if (!current()) return next.destroy();
			machine = next;
			ready(machine);
		} catch (error) {
			if (current()) failed(error);
		}
	}

	async function lost() {
		attempt++;
		machine?.destroy();
		machine = null;
		ready(null);
		losses = [...losses.filter((at) => Date.now() - at < 60000), Date.now()];
		if (losses.length > 4) return failed(new Error("The graphics keep getting lost."));
		fresh();
		await tick();
		setTimeout(() => gone || start(), 600);
	}

	start();
	return () => {
		gone = true;
		machine?.destroy();
		machine = null;
	};
}
