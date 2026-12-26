/* Everything the later stops say. The 3D sets and the page text both read from here. */

export const profile = {
	about:
		"I design and build backend systems end to end: database schemas, authentication, middleware, APIs and deployment. I have worked at Magdi Yacoub Heart Foundation and trained with NTI and ITIDA, and I care about clean architecture, system design and hard problems.",
	facts: [
		["Role", "Backend Software Engineer"],
		["Strongest with", "SQL, PostgreSQL, Node.js, NestJS, Go"],
		["Studies", "Computing & IT, Arab Academy (AAST), Aswan"],
		["English", "C1 Advanced (EF SET)"],
	],
};

export const projects = {
	quality: {
		title: "Magdi Yacoub quality control",
		short: "Quality control for hospital lab machines.",
		text: "A quality control system for hospital lab machines. Every result is compared with its control lot, judged on the server, and sent to the right technicians when something drifts.",
		points: [
			"Scores each result by z-score: above 2 is a warning, above 3 is a failure",
			"One alert reaches every user of the section, and tracks who has seen and resolved it",
			"Admin and technician roles, JWT login and Argon2 passwords",
		],
		stack: ["NestJS", "TypeScript", "PostgreSQL", "Drizzle ORM", "Next.js", "Swagger", "Jest"],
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
		text: "A mobile app for Egypt's pets: emergency rescue reports, adoption, and a marketplace. Reports find whoever is close enough to help.",
		points: [
			"PostGIS searches by distance, so the nearest reports come first",
			"Owners stay private until they approve an adoption request",
			"Views are counted in Redis and written to PostgreSQL in batches",
		],
		stack: ["NestJS", "GraphQL", "PostgreSQL", "PostGIS", "Redis", "Flutter"],
		slug: "pupzy",
		links: [["Code", "https://github.com/GARMA-A/pupzy"]],
		image: "/imgs/projects/pupzy.webp",
	},
	sahsah: {
		title: "Sahsah (صحصح)",
		short: "A live Egyptian trivia game for two teams.",
		text: "A live Egyptian trivia game for two teams. Players join a room with a six-digit code, and the server keeps every screen in sync.",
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
		count: 443,
		note: "Where most of them happened.",
		link: "https://codeforces.com/profile/GIRGIS_EMAD_",
		image: "/imgs/Problem_solving/codeForces_solved_443_proplem.webp",
	},
	{
		name: "LeetCode",
		count: 131,
		note: "In Python, JavaScript and C++.",
		link: "https://leetcode.com/u/Hard-Work/",
		image: "/imgs/Problem_solving/leetCode_Solved_131.webp",
	},
	{
		name: "NeetCode 150",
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
		text: "Training and development work at one of Egypt's leading healthcare institutions, contributing to web applications for healthcare management. The quality control system comes from here.",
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
		text: "Accepted into the internship program of a company that builds AI systems, to work on backend architecture and scalable APIs.",
		tags: ["Backend", "AI"],
		image: "/imgs/classic-dark.webp",
	},
	{
		year: "Next",
		sign: "Your team?",
		title: "This floor is empty",
		role: "It has good light and a coffee machine",
		text: "The elevator only goes up, so the next floor has to be somewhere. It could be yours.",
		tags: ["Window seat", "Fresh coffee", "One very patient plant"],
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

export const books = [
	{
		title: "Dive Into Design Patterns",
		author: "Alexander Shvets",
		image: "/imgs/AlexanderShvets-DiveIntoDesignPatterns(2019)BookCover.webp",
		says: "Cache hit in 0.2 ms. Now every problem looks like a factory.",
	},
	{
		title: "Unit Testing",
		author: "Vladimir Khorikov",
		image: "/imgs/unitTestsBookCover.webp",
		says: "Cache hit in 0.1 ms. Expected 0.1 ms, received 0.1 ms. Test passed.",
	},
	{
		title: "The Go Programming Language",
		author: "Donovan & Kernighan",
		image: "/imgs/theGoProgrammingLanguageBook_.webp",
		says: "Cache hit in 0.1 ms. The error was checked. Twice.",
	},
	{
		title: "Understanding Distributed Systems",
		author: "Roberto Vitillo",
		image: "/imgs/understandDistributedSystemsCover.webp",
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
	quality: ["Slow down", "Dogs at work"],
	pupzy: ["Quiz zone", "No phones, no Googling"],
	sahsah: ["Code review", "Expect delays"],
	opensource: ["Caution", "Bugs crossing"],
	solving: ["Elevator: up only", "Stairs: legacy"],
	experience: ["Customs", "Have your papers ready"],
	certificates: ["Quiet, please", "Garbage collector asleep"],
	books: ["Last commit before", "the weekend"],
};

/** What everybody along the road says when the request comes by. */
export const shouts = {
	cat: "404: mouse not found.",
	hitchhiker: "Going to production? My last ride timed out.",
	elephant: "I never forget. Especially your typos.",
	penguins: "sudo make way!",
	whale: "It works on my machine. So I ship the machine.",
	patient: "Out of memory! Let me through!",
	ducks: "Quack. Now explain the bug to me, slowly.",
	phones: "Phones in the box. Yes, the smart ones too.",
	review: "Nit: you are rolling too fast.",
	bugs: "What do we want? Now! When do we want it? Fewer race conditions!",
	legacy: "I took the stairs. In 1974.",
	customs: "Anything to declare? A variable, maybe?",
	garbage: "Mark... and... sweep... zzz",
	cheers: "Ship it! Ship it! Ship it!",
};
