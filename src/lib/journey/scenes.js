import { base } from "$app/paths";
import { books, certificates, dogs, floors, openSource, projects, shouts, signs, solved } from "./content.js";
import { skillGroups } from "./skills.js";

const asset = (entry) => ({ ...entry, image: entry.image && `${base}${entry.image}` });
/** What each stop shows in 3D, by the stop's id. */
export const content = {
	signs,
	shouts,
	...Object.fromEntries(skillGroups.map(({ id, skills }) => [id, { skills }])),
	about: { photo: `${base}/myImage.webp` },
	quality: asset(projects.quality),
	pupzy: { ...asset(projects.pupzy), dogs },
	sahsah: asset(projects.sahsah),
	opensource: { images: openSource.images.map((image) => `${base}${image}`) },
	solving: { solved },
	experience: { floors: floors.map(asset) },
	certificates: { certificates: certificates.map(asset) },
	books: { books: books.map(asset) },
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
