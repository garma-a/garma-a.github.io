/* What every project's world says above its cards. The key is the project's stop on the trip.
   `shape` is the world the cards borrow their form from. */
export const voices = {
	quality: {
		slug: "qc-project",
		name: "Quality control",
		shape: "clinic",
		about: ["The patient file", "Who came in, and what for."],
		highlights: ["Vital signs", "Five reasons to call it healthy."],
		shots: ["The X-rays", "The running app, scanned page by page. Open one to look closer."],
		videos: ["Under observation", "Recorded on the ward, while nobody was looking."],
		functions: ["Daily rounds", "Four jobs, done for every section of the lab."],
		layers: ["The anatomy", "Tap a layer to see why it is in the body."],
		design: ["The organs", "Six modules. Each one does its own job and trusts the others."],
		flow: ["How one drop travels", "From one measurement to somebody who knows what to do."],
		challenges: ["Difficult cases", "The complaint, the treatment, and how it went."],
		swagger: ["Lab reports", "The API explains itself. Every endpoint has its own page in Swagger."],
		code: ["Under the microscope", "Real tissue, straight from the repository."],
		impact: ["After the treatment", "What got better, and stayed better."],
		next: ["Discharged", "You are perfectly healthy. The next waiting room is right here."],
	},
	pupzy: {
		slug: "pupzy",
		name: "Pupzy",
		shape: "park",
		about: ["Meet the good boy", "Friendly, house-trained, and he knows your city."],
		highlights: ["Best in show", "What the judges liked."],
		shots: ["Sniff around the app", "Six screens on one leash. Swipe, or open one to look closer."],
		videos: ["Watch him run", "A walk through the whole app."],
		functions: ["Tricks he knows", "Four of them, all learned without treats."],
		layers: ["From nose to tail", "Tap a layer to see what it is good for."],
		design: ["The pack", "They hunt together and share the food."],
		flow: ["Fetch!", "What happens after somebody throws a request."],
		challenges: ["Things he chewed on", "Some problems take a while. All of these are gone now."],
		swagger: ["The training manual", "Every command he listens to."],
		code: ["Where the bone is buried", "Dug up from the repository."],
		impact: ["Who's a good boy?", "He is, and here is why."],
		next: ["End of the leash", "Good walk. Somebody else wants to go out too."],
	},
	sahsah: {
		slug: "sahsah",
		name: "Sahsah",
		shape: "arcade",
		about: ["Insert coin", "Two teams, one quiz, and nobody wants to lose."],
		highlights: ["Power-ups", "Collected on the way."],
		shots: ["Choose your screen", "Five of them, in two languages. Open one to look closer."],
		videos: ["Demo mode", "The machine plays by itself until you touch it."],
		functions: ["The moves", "Learn these four and you know the game."],
		layers: ["Open the cabinet", "Tap a layer to see what it does in there."],
		design: ["Level design", "The rooms behind the rooms."],
		flow: ["One round, step by step", "Fifteen seconds feel much longer from the inside."],
		challenges: ["Boss fights", "Three of them. All beaten."],
		swagger: ["The rule book", "Every button, explained."],
		code: ["Cheat codes", "Not hidden at all. They are in the repository."],
		impact: ["High scores", "What was won in the end."],
		next: ["Continue?", "10… 9… 8… There is another machine right next to this one."],
	},
	redis: {
		slug: "redisgo",
		name: "RedisGo",
		shape: "memory",
		about: ["GET about", "Already in memory, so the answer is fast."],
		highlights: ["Keys that never expire", "The parts worth remembering."],
		shots: ["Stored pictures", "Open one to look closer."],
		videos: ["MONITOR", "Three real terminal sessions with the server, played back."],
		functions: ["COMMAND DOCS", "What the server understands, and how it does it."],
		layers: ["The stack, literally", "Tap a layer to see what it holds up."],
		design: ["Who lives in here", "Four packages in one small process."],
		flow: ["The life of a command", "All of this happens before your finger leaves the enter key."],
		diagrams: ["Memory maps", "Four drawings of where every byte goes. Open one to look closer."],
		challenges: ["Race conditions, won", "Everybody wanted the lock at the same time."],
		swagger: ["COMMAND INFO", "Every endpoint, documented."],
		code: ["Core dump", "The interesting part, copied straight from the repository."],
		impact: ["What survives a restart", "The data is gone when the power goes. This is not."],
		next: ["QUIT", "+OK. The connection to the next project is already open."],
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
