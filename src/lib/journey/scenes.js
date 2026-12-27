import { base } from "$app/paths";
import { dogs, experience, more, order, projects, stack } from "./content.js";

const at = (path) => `${base}${path}`;
const withScreens = (entry) => ({ ...entry, screens: entry.screens?.map(at) });
const project = (entry) => ({ ...entry, image: at(entry.image), steps: entry.steps.map(withScreens) });

/** What each stop shows in 3D, by the stop's id. */
export const content = {
	about: { photo: at("/myImage.webp") },
	experience: { steps: experience.steps.map(withScreens) },
	stack,
	projects: { screens: order.map((id) => at(projects[id].image)) },
	...Object.fromEntries(order.map((id) => [id, project(projects[id])])),
	pupzy: { ...project(projects.pupzy), dogs },
	more: withScreens(more),
};

/** The 3D code. A dropped connection should not cost anybody the 3D, so a failed download is tried again. */
export async function loadMachine() {
	for (const pause of [0, 1500, 4000]) {
		if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
		try {
			return await import("./machine.js");
		} catch (error) {
			if (pause === 4000) throw error;
		}
	}
}
