/* What every project's world says above its cards: first what it is, then one line about it. The key is the project's stop on the trip.
   `shape` is the world the cards borrow their form from. */
export const voices = {
	quality: {
		slug: "qc-project",
		name: "Lab quality control",
		shape: "clinic",
		about: ["What it is", "My graduation project, built for the lab of a heart hospital."],
		highlights: ["The short version", "Six things to remember."],
		shots: ["The app", "The running dashboard, page by page. Open one to look closer."],
		videos: ["See it work", "Two short recordings of the real app."],
		functions: ["What it does", "Four jobs, done for every section of the lab."],
		layers: ["What it is made of", "Tap a layer to see why I chose it."],
		design: ["How it is built", "Six modules. Pick one to see its job."],
		flow: ["From a result to an alert", "What happens after a technician saves a number."],
		challenges: ["What was hard", "The problem, what I did, and how it went."],
		swagger: ["The API, documented", "Every endpoint has its own page in Swagger."],
		code: ["A look at the code", "Straight from the repository."],
		impact: ["What came out of it", "Measured, not guessed."],
		next: ["That was the lab", "The next project is about pets."],
	},
	pupzy: {
		slug: "pupzy",
		name: "Pupzy",
		shape: "park",
		about: ["What it is", "An app for people who love animals, and I built its backend."],
		highlights: ["The short version", "Six things to remember."],
		shots: ["The app", "Six screens. Swipe, or open one to look closer."],
		videos: ["See it work", "A walk through the whole app."],
		functions: ["What it does", "Four parts of the backend that people feel."],
		layers: ["What it is made of", "Tap a layer to see why I chose it."],
		design: ["How it is built", "Five parts. Pick one to see its job."],
		flow: ["From a report to a rescue", "What happens after somebody finds a hurt animal."],
		challenges: ["What was hard", "The problem, what I did, and how it went."],
		swagger: ["The API, documented", "Every operation, explained."],
		code: ["A look at the code", "Straight from the project."],
		impact: ["What came out of it", "Measured, not guessed."],
		next: ["End of the walk", "The next project is a game."],
	},
	sahsah: {
		slug: "sahsah",
		name: "Sahsah",
		shape: "arcade",
		about: ["What it is", "A game show for your living room, and I built its server and web app."],
		highlights: ["The short version", "Seven things to remember."],
		shots: ["The game", "Five screens, in two languages. Open one to look closer."],
		videos: ["See it work", "A short recording."],
		functions: ["What it does", "Four parts of the product."],
		layers: ["What it is made of", "Tap a layer to see why I chose it."],
		design: ["How it is built", "Four parts. Pick one to see its job."],
		flow: ["One game, step by step", "From the room code to the last question."],
		challenges: ["What was hard", "The problem, what I did, and how it went."],
		swagger: ["The API, documented", "Every endpoint, explained."],
		code: ["A look at the code", "Two pieces I like."],
		impact: ["What came out of it", "Measured, not guessed."],
		next: ["Good game", "The next project lives under all of these."],
	},
	redis: {
		slug: "redisgo",
		name: "RedisGo",
		shape: "memory",
		about: ["What it is", "I rebuilt a famous database to understand it."],
		highlights: ["The short version", "Seven things to remember."],
		shots: ["The server", "Open one to look closer."],
		videos: ["See it work", "Three real terminal sessions with the server."],
		functions: ["What it does", "Four parts of Redis, written again."],
		layers: ["What it is made of", "Tap a layer to see why I chose it."],
		design: ["How it is built", "Four packages. Pick one to see its job."],
		flow: ["The life of a command", "All of this takes a fraction of a millisecond."],
		diagrams: ["The design, drawn", "Four diagrams. Open one to look closer."],
		challenges: ["What was hard", "The problem, what I did, and how it went."],
		swagger: ["The commands", "Every one, explained."],
		code: ["A look at the code", "Straight from the repository."],
		impact: ["What I learned", "And use every day since."],
		next: ["Connection closed", "The first project is right next door."],
	},
};

const order = Object.keys(voices);
/** The project that stands next door. */
export const nextTo = (scene) => {
	const id = order[(order.indexOf(scene) + 1) % order.length];
	return { id, ...voices[id] };
};

/** The scene that belongs to a project's page. */
export const sceneOf = (slug) => order.find((id) => voices[id].slug === slug);
