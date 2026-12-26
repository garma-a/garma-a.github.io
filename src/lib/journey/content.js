/* Everything the later stops say. The 3D sets and the page text both read from here. */

export const profile = {
	about:
		"I design and build backend systems end to end: database schemas, authentication, middleware, APIs and deployment. My work runs in a hospital, on two app stores and in a live quiz game, and I care about clean architecture, system design and hard problems.",
	facts: [
		["Now", "Backend AI Software Engineer at Marqab"],
		["Strongest with", "SQL, PostgreSQL, Node.js, NestJS, Go"],
		["Degree", "BSc Computer Science, AASTMT Aswan, 2026. Very good with honor"],
		["English", "C1 Advanced (EF SET)"],
	],
};

/** The short version, for people who read nothing else. */
export const records = [
	["+50%", "throughput for a hospital system after the move from Node.js to Bun"],
	["2 stores", "Pupzy is live on Google Play and the App Store"],
	["800+", "problems solved on Codeforces and LeetCode"],
];

export const projects = {
	quality: {
		title: "Magdi Yacoub quality control",
		short: "Quality control for hospital lab machines.",
		text: "Garma's graduation project, graded A+. Every result of a hospital lab machine is compared with its control lot, judged on the server, and sent to the right technicians when something drifts.",
		points: [
			"Scores each result by z-score, and alerts everybody in the section when one fails",
			"Moved from Node.js to Bun: from about 600 to 900 requests a second, with zero regressions",
			"Runs on AWS EC2 with Docker Compose, sized for 450 users at once",
		],
		stack: ["NestJS", "Bun", "PostgreSQL", "Drizzle ORM", "Next.js", "Docker", "AWS EC2"],
		slug: "qc-project",
		links: [
			["Live app", "https://qc-project-frontend.vercel.app/login"],
			["Code", "https://github.com/garma-a/QC_project"],
		],
		image: "/imgs/projects/hospital.webp",
	},
	pupzy: {
		title: "Pupzy",
		short: "Rescue, adoption and a marketplace for Egypt's pets.",
		text: "An app for Egypt's pets, live on Google Play and the App Store: rescue reports, lost and found, adoption and a marketplace. Garma built the whole backend.",
		points: [
			"PostGIS searches by distance, so the nearest reports come first",
			"Covers all 27 governorates, in Arabic and English",
			"Every push notification is stored first and checked again before it goes out",
		],
		stack: ["NestJS", "GraphQL", "PostGIS", "Redis", "Firebase", "Cloudflare R2"],
		slug: "pupzy",
		links: [
			["Get the app", "https://join.pupzy.net"],
			["Code", "https://github.com/GARMA-A/pupzy"],
		],
		image: "/imgs/projects/pupzy.webp",
	},
	sahsah: {
		title: "Sahsah (صحصح)",
		short: "A live Egyptian trivia game for two teams.",
		text: "A live Egyptian trivia game for two teams. More than 600 questions in Egyptian Arabic, 19 categories, and a server that keeps every phone in the room in sync.",
		points: [
			"The server runs the timer, the score and the answers, so nobody can cheat",
			"A lost connection gets the same seat back",
			"Retried commands never charge or score twice",
		],
		stack: ["NestJS", "Next.js", "PostgreSQL", "WebSockets", "Cloudflare", "TypeScript"],
		slug: "sahsah",
		links: [
			["Play it", "https://sa7sa7.cc"],
			["Code", "https://github.com/garma-a/Sahsah"],
		],
		image: "/imgs/projects/sahsah.webp",
	},
};

/* Pupzy: where the dogs live, in kilometres from the middle of the map. */
export const dogs = [
	{ name: "Koshary", x: -2.6, y: -1.5 },
	{ name: "Basbousa", x: 2.4, y: -1.6 },
	{ name: "Taameya", x: -0.4, y: 1.5 },
	{ name: "Feteer", x: 2.7, y: 1.2 },
	{ name: "Molokhia", x: -2.4, y: 1.3 },
	{ name: "Mango", x: 0.6, y: -0.5 },
];

export const quiz = [
	{
		ask: "What did Garma rebuild from scratch in Go?",
		options: ["Docker", "Redis", "A sleep schedule"],
		answer: 1,
		right: "Correct. TCP server, protocol and all.",
	},
	{
		ask: "How many Codeforces problems has Garma solved?",
		options: ["44", "443", "4, and then lunch"],
		answer: 1,
		right: "Correct. The jars two stops from here hold every one of them.",
	},
	{
		ask: "What is Garma's motto?",
		options: ["The only way is up", "It works on my machine", "Deploy on Friday"],
		answer: 0,
		right: "Correct. There is an elevator ahead that takes this very seriously.",
	},
];

export const openSource = {
	title: "99, by ThePrimeagen",
	short: "A Neovim plugin that keeps AI on a leash.",
	text: "99 is a Neovim plugin that keeps AI on a leash. You select one function, and the model can only edit inside it, so several prompts can run without touching anything else. Garma found a problem, wrote it up, and got the fix merged.",
	points: ["About 4.5K stars on GitHub", "Written in Lua", "Garma appears among the top 10 contributors"],
	links: [
		["Merged pull request", "https://github.com/ThePrimeagen/99/pull/81"],
		["The issue", "https://github.com/ThePrimeagen/99/issues/59"],
		["Repository", "https://github.com/ThePrimeagen/99"],
	],
	images: ["/imgs/openSourceContribution/repositoryHomePage.webp", "/imgs/openSourceContribution/my_name_on_top_10_contributors.webp"],
};

export const solved = [
	{
		name: "Codeforces",
		colors: ["#1f8acb", "#ffc107", "#e8453c"],
		count: 443,
		note: "Where most of them happened.",
		link: "https://codeforces.com/profile/GIRGIS_EMAD_",
		image: "/imgs/Problem_solving/codeForces_solved_443_proplem.webp",
	},
	{
		name: "LeetCode",
		colors: ["#ffa116", "#ffbf5a", "#5b6470"],
		count: 131,
		note: "In Python, JavaScript and C++.",
		link: "https://leetcode.com/u/Hard-Work/",
		image: "/imgs/Problem_solving/leetCode_Solved_131.webp",
	},
	{
		name: "NeetCode 150",
		colors: ["#2fbf8f", "#8fe3c4", "#f0f6fc"],
		count: 106,
		note: "Several passes, until the patterns stuck.",
		link: "https://neetcode.io/practice",
		image: "/imgs/Problem_solving/neetCode150.webp",
	},
];

/* The elevator, from the ground up. */
export const floors = [
	{
		year: "2024",
		sign: "Heart Foundation",
		title: "Magdi Yacoub Heart Foundation",
		role: "Software Developer",
		text: "Four months at one of Egypt's leading healthcare institutions, building web applications with Next.js. The quality control system comes from here.",
		tags: ["Healthcare", "Real-world impact"],
		image: "/imgs/magdiYacoubCertificate.webp",
	},
	{
		year: "2025",
		sign: "NTI and ITIDA",
		title: "NTI and ITIDA",
		role: "Full Stack Web Development",
		text: "An intensive 120-hour program by the National Telecommunication Institute and the Information Technology Industry Development Agency, from React and Next.js to Node.js, NestJS and databases.",
		tags: ["120 hours", "Score 87.5%"],
		image: "/imgs/ITIDA_NTI_certificate.webp",
	},
	{
		year: "2026",
		sign: "flyRank",
		title: "flyRank",
		role: "Back-End AI Engineer Intern",
		text: "A summer internship at a company that builds AI systems, working on backend architecture and scalable APIs.",
		tags: ["Backend", "AI"],
		image: "/imgs/classic-dark.webp",
	},
	{
		year: "Now",
		sign: "Marqab",
		title: "Marqab",
		role: "Backend AI Software Engineer, full time and remote",
		text: "Since September 2026, for a company in Saudi Arabia. There is a door in the back of this office, and the road goes on behind it. The only way is up.",
		tags: ["Backend", "AI", "Window seat", "Fresh coffee"],
		image: null,
	},
];

export const certificates = [
	{
		title: "8th place, Build with AI hackathon",
		by: "Google Developer Group, Aswan",
		year: "2026",
		text: "8th across the university in six hours, with Youssef Hesham. An app in Next.js and Supabase, split into parallel tasks for AI agents so both could ship without conflicts.",
		image: "/imgs/8thPlaceAICompetion.webp",
		link: ["See the code", "https://github.com/garma-a/vibe_code"],
	},
	{
		title: "ICPC ECPC Qualifications, honorable mention",
		by: "International Collegiate Programming Contest",
		year: "2024",
		text: "Competed for the Arab Academy team from Aswan in the Egyptian qualifications.",
		image: "/imgs/ICPCCertificate.webp",
	},
	{
		title: "C1 Advanced English",
		by: "EF SET",
		year: "2026",
		text: "Advanced level in reading, listening, writing and speaking on the European framework.",
		image: "/imgs/esEnglishCertificate.webp",
		link: ["Verify it", "https://cert.efset.org/r96o53"],
	},
	{
		title: "Academic excellence, first semester",
		by: "Arab Academy (AAST)",
		year: "2025 to 2026",
		text: "GPA above 3.5 in computer science at the College of Computing and Information Technology.",
		image: "/imgs/arab_academy_gpa_above_3.5_certificate.webp",
	},
	{
		title: "Academic excellence, second semester",
		by: "Arab Academy (AAST)",
		year: "2024 to 2025",
		text: "GPA above 3.5 again. Once is luck, so here is the second one.",
		image: "/imgs/ara.webp",
	},
	{
		title: "MEAN-stack web development",
		by: "NTI and ITIDA",
		year: "2025",
		text: "A 120-hour summer program, finished with a score of 87.5%.",
		image: "/imgs/ITIDA_NTI_certificate.webp",
	},
	{
		title: "API Design in Node.js, v4",
		by: "Frontend Masters",
		year: "2025",
		text: "Scott Moss's course on designing and building APIs with Node.js.",
		image: "/imgs/ApiDesignv4Certificate.webp",
	},
	{
		title: "Claude Code 101",
		by: "Anthropic",
		year: "",
		text: "Working with an AI agent in the terminal, on purpose and with supervision.",
		image: "/imgs/2d_taier_certificates/cloudeCode101Certificate.webp",
	},
	{
		title: "Performance measurement program",
		by: "Magdi Yacoub Heart Foundation",
		year: "2024",
		text: "August to November at the heart centre in Aswan, working with JavaScript, TypeScript, React and Next.js.",
		image: "/imgs/magdiYacoubCertificate.webp",
	},
	{
		title: "Core team member",
		by: "Google Developer Student Clubs, AAST Aswan",
		year: "2023 to 2024",
		text: "A year on the core team of the student developer community in Aswan.",
		image: "/imgs/GDSGCertificate.webp",
	},
	{
		title: "Foundations of UX Design",
		by: "Google, on Coursera",
		year: "2023",
		text: "A backend engineer who learned how the other side thinks.",
		image: "/imgs/GoogleUIUXCertificate1.webp",
	},
	{
		title: "Start the UX Design Process",
		by: "Google, on Coursera",
		year: "2023",
		text: "Empathize, define and ideate. Useful for APIs too.",
		image: "/imgs/GoogleUIUXCertificate2.webp",
	},
];

/* `shape` is the width of a cover for every 1 of its height. The spine and the ink on it go with the cover. */
export const books = [
	{
		title: "Dive Into Design Patterns",
		author: "Alexander Shvets",
		image: "/imgs/AlexanderShvets-DiveIntoDesignPatterns(2019)BookCover.webp",
		shape: 0.667,
		thick: 0.3,
		spine: "#101a44",
		ink: "#ff7fa6",
		says: "Cache hit in 0.2 ms. Now every problem looks like a factory.",
	},
	{
		title: "Unit Testing",
		author: "Vladimir Khorikov",
		image: "/imgs/unitTestsBookCover.webp",
		shape: 0.797,
		thick: 0.24,
		spine: "#1f1f1c",
		ink: "#e8b34a",
		says: "Cache hit in 0.1 ms. Expected 0.1 ms, received 0.1 ms. Test passed.",
	},
	{
		title: "The Go Programming Language",
		author: "Donovan & Kernighan",
		image: "/imgs/theGoProgrammingLanguageBook_.webp",
		shape: 0.8,
		thick: 0.28,
		spine: "#0b7cc4",
		ink: "#ffffff",
		says: "Cache hit in 0.1 ms. The error was checked. Twice.",
	},
	{
		title: "Understanding Distributed Systems",
		author: "Roberto Vitillo",
		image: "/imgs/understandDistributedSystemsCover.webp",
		shape: 0.711,
		thick: 0.25,
		spine: "#f0a92a",
		ink: "#1a1f2b",
		says: "Cache hit in 0.3 ms. Probably. Two of three replicas agree.",
	},
];

export const complaints = [
	"Don't disturb me! I have a deadline!",
	"Please let me finish the work!",
	"I'm in the zone! Leave me alone!",
	"Can't you see I'm debugging?!",
	"One more bug and I'm done... GO AWAY!",
	"My code was compiling, now I have to start over!",
	"Shhh... I'm listening to the servers...",
	"I'm trying to center a div here!",
	"If I lose my train of thought, it's on you.",
];

export const contact = {
	email: "girgisemad74@gmail.com",
	phone: ["+20 127 820 3355", "tel:+201278203355"],
	github: "https://github.com/GARMA-A",
};

/** Road signs between the stops, by the stop the request has just left. Two lines at most. */
export const signs = {
	about: ["Localhost: 0 km", "Production: good luck"],
	redis: ["Lab ahead", "Breathe normally"],
	quality: ["App stores ahead", "Both of them"],
	pupzy: ["Quiz zone", "No phones, no Googling"],
	sahsah: ["Code review", "Expect delays"],
	opensource: ["Contest zone", "Penalty: 20 minutes"],
	solving: ["Elevator: up only", "Stairs: legacy"],
	experience: ["Paperwork ahead", "Twelve stamps"],
	certificates: ["Library ahead", "Quiet, please"],
	books: ["Last commit before", "the weekend"],
};

/** What the logos along the road say when the request comes by. */
export const shouts = {
	runtime: "git push. And don't look back.",
	go: "Redis, rebuilt from scratch. In me.",
	clinic: "We moved from Node.js to Bun. Half as many requests again, zero regressions.",
	park: "One GraphQL API, and a lot of wagging tails.",
	stores: "Pupzy is live. Go on, download it.",
	review: "A pull request? In front of everybody?",
	contest: "More than 800 problems, and counting.",
	cheers: "Ship it! Ship it! Ship it!",
};
