/* Everything the road says. The 3D sets and the cards both read from here.

   A stop with `steps` keeps its card, and only the inside of the card changes on the way. A step has
   a short name for its button (`tab`), a sentence that sums it up (`head`), and whatever it needs of
   `numbers`, `points`, `flow` and `tools`. `screens` are the pictures that stand left and right.

   `kind` says in plain words what the visitor is looking at: a job, a startup's product, a personal
   project. `shows` is the one thing to remember about it. */

export const profile = {
	about:
		"I take a backend from the first table to production: schema, API, login, tests and deployment. My last three products: quality control for a hospital lab, a pet rescue app and a live quiz game.",
	facts: [
		["Now", "Backend AI Software Engineer at Marqab"],
		["Strongest with", "NestJS, PostgreSQL, TypeScript, Go"],
		["Degree", "BSc Computer Science, 2026, very good with honor"],
		["English", "C1 Advanced"],
	],
};

/** The short version, for people who read nothing else. */
export const records = [
	["3", "products live, built from the database to the deployment"],
	["107", "database tables designed and running in them"],
	["3,600+", "automated tests that guard those three products"],
];

export const experience = {
	title: "Experience",
	steps: [
		{
			tab: "Marqab",
			sign: ["Marqab", "Since September 2026"],
			kind: "My job today",
			head: "Backend AI Software Engineer",
			when: "September 2026 to today. Full time, remote.",
			points: ["I build backend services for AI products", "The company is in Saudi Arabia, and I work from Egypt"],
			logos: ["nest", "pg"],
		},
		{
			tab: "Freelance",
			sign: ["Freelance", "2026"],
			kind: "Freelance work for two startups",
			head: "Backend Engineer",
			when: "2026. Pupzy and Sahsah, both live.",
			points: [
				"Pupzy: the backend, 42 tables and 79 GraphQL operations. Mathew built the mobile app",
				"Sahsah: game server, web app and admin panel for a live quiz, 53 tables and 60 endpoints",
			],
			screens: ["/imgs/pupzy/home.webp", "/imgs/Sahsah/001_home.webp"],
		},
		{
			tab: "flyRank",
			sign: ["flyRank", "Summer 2026"],
			kind: "Internship",
			head: "Back-End AI Engineer Intern",
			when: "Summer 2026.",
			points: ["Backend services in clean architecture with PostgreSQL and Redis", "Everything packed with Docker Compose, so it starts with one command"],
			logos: ["redis", "docker"],
		},
		{
			tab: "Hospital",
			sign: ["Magdi Yacoub", "Heart Foundation, 2024"],
			kind: "My first job, at a heart hospital",
			head: "Software Developer",
			when: "Magdi Yacoub Heart Foundation, August to November 2024.",
			points: ["Web applications with Next.js for one of Egypt's leading heart centres", "My graduation project, the quality control system, was built for its lab"],
			screens: ["/imgs/Qc_project_imges/002_admin_dashboard.webp"],
			logos: ["nextjs"],
		},
	],
};

export const stack = {
	title: "Tech stack",
	steps: [
		{
			tab: "Languages",
			head: "What I write every day",
			tools: [
				["ts", "TypeScript", "Three production backends and two web apps"],
				["go", "Go", "A Redis server and a web server, from raw TCP"],
				["sql", "SQL", "107 tables in three products, with triggers"],
				["js", "JavaScript", "Admin panels and tooling for those backends"],
			],
		},
		{
			tab: "Backend",
			head: "What answers the requests",
			tools: [
				["nest", "NestJS", "Three products, more than 100 REST endpoints"],
				["graphql", "GraphQL", "79 operations behind the Pupzy app"],
				["bun", "Bun", "Moved a system to it: 600 to 900 requests a second"],
				["node", "Node.js", "Runs Pupzy and its admin panel in production"],
			],
		},
		{
			tab: "Data",
			head: "Where everything is kept",
			tools: [
				["pg", "PostgreSQL", "53 tables in one product, PostGIS in another"],
				["drizzle", "Drizzle", "More than 100 migrations shipped with it"],
				["redis", "Redis", "Rebuilt from scratch: 110,000 operations a second"],
				["supabase", "Supabase", "Login and data for a contest check-in system"],
			],
		},
		{
			tab: "Front end",
			head: "What people see",
			tools: [
				["nextjs", "Next.js", "The lab dashboard and the Sahsah web app"],
				["tailwind", "Tailwind", "The look of all my web apps"],
			],
		},
		{
			tab: "Delivery",
			head: "How it gets out of the door",
			tools: [
				["docker", "Docker", "Small images and one-command setups for my backends"],
				["aws", "AWS EC2", "Hosted the lab system, sized for 450 users"],
				["cloudflare", "Cloudflare", "Keeps the images of two products, serves one"],
				["github", "GitHub CI", "Tests on every pull request before a release"],
			],
		},
	],
};

const QC = "/imgs/Qc_project_imges";
const REDIS = "/videos/redisgo";

/** The four projects, in the order of the road. `lead` is the one sentence that has to be enough. */
export const projects = {
	quality: {
		kind: "Graduation project for a heart hospital",
		title: "Hospital lab quality control",
		name: "Lab quality control",
		lead: "Warns the technicians of a hospital lab as soon as one of their machines drifts.",
		shows: "I can turn strict medical rules into a fast and tested system.",
		slug: "qc-project",
		image: "/imgs/projects/hospital.webp",
		links: [
			["Live app", "https://qc-project-frontend.vercel.app/login"],
			["GitHub", "https://github.com/garma-a/QC_project"],
		],
		steps: [
			{
				tab: "Overview",
				scene: "lab",
				numbers: [["8M", "rows in the load test"], ["6.5 ms", "average answer"], ["A+", "as graduation project"]],
				screens: [`${QC}/002_admin_dashboard.webp`, `${QC}/005_Alerts.webp`],
			},
			{
				tab: "What I built",
				head: "Half of the team's commits are mine",
				points: [
					"49 endpoints and 12 tables, documented in Swagger",
					"A rule engine that judges each result together with the 11 before it",
					"Live alerts in the browser and by email, only for the section concerned",
				],
				screens: [`${QC}/004_QC_Managment.webp`, `${QC}/003_monitor_machines_Top_Part.webp`, `${QC}/006_User_Managment.webp`, `${QC}/007_swagger_overview.webp`],
			},
			{
				tab: "System design",
				head: "From one result to one alert",
				flow: [
					"The dashboard sends a result to the NestJS API",
					"The rule engine compares it with the history in PostgreSQL",
					"The alert is saved first, then pushed live to the right people",
				],
				design: {
					base: "AWS EC2, Docker Compose",
					nodes: {
						web: ["nextjs", "Dashboard", "left"],
						api: ["nest", "API and rules", "middle"],
						db: ["pg", "Results", "right"],
						run: ["bun", "Runtime", "low right"],
						bell: ["bell", "Live alerts", "low left"],
					},
					links: [["web", "api"], ["api", "db"], ["api", "bell"], ["bell", "web"], ["run", "api"]],
				},
			},
			{
				tab: "Results",
				head: "50% more requests, zero regressions",
				points: [
					"I moved the server from Node.js to Bun, guarded by 179 unit tests",
					"95% of answers within 19.4 ms, with 50 people at once on 8 million rows",
				],
				bars: { unit: "requests a second", from: ["Node.js", 600], to: ["Bun", 900] },
				screens: [`${QC}/003_monitor_machines_bottom_Part.webp`, `${QC}/005_Alerts.webp`],
			},
		],
	},
	pupzy: {
		kind: "Startup app, I built the backend",
		title: "Pupzy",
		name: "Pupzy",
		lead: "Pet rescue, adoption and a marketplace for Egypt, live in both app stores.",
		team: "Mathew built the Flutter app, I built the backend. I don't write Flutter.",
		shows: "I can own a real backend and work well with an app developer.",
		slug: "pupzy",
		image: "/imgs/projects/pupzy.webp",
		links: [["Get the app", "https://join.pupzy.net"]],
		steps: [
			{
				tab: "Overview",
				scene: "rescue",
				numbers: [["2", "app stores"], ["27", "governorates"], ["3,100+", "tests"]],
				screens: ["/imgs/pupzy/home.webp", "/imgs/pupzy/rescue.webp"],
			},
			{
				tab: "What I built",
				head: "The backend behind Mathew's app",
				points: [
					"One GraphQL API with 79 operations on 42 tables",
					"Rescue reports, adoption, lost and found, marketplace, vets nearby",
					"An admin panel for the team, in a service of its own",
				],
				screens: ["/imgs/pupzy/lost-and-found.webp", "/imgs/pupzy/adopt.webp", "/imgs/pupzy/marketplace.webp", "/imgs/pupzy/arabic.webp"],
			},
			{
				tab: "System design",
				head: "One API, one database, no spare parts",
				flow: [
					"Mathew's app asks one GraphQL API, signed in through Firebase",
					"PostGIS finds reports and vets nearby, by real distance",
					"A push is stored with the notification and checked again before it goes out",
				],
				design: {
					base: "Docker, tested before every release",
					nodes: {
						app: ["flutter", "App by Mathew", "left"],
						api: ["graphql", "NestJS API", "middle"],
						db: ["pg", "PostGIS", "right"],
						files: ["cloudflare", "Images", "low right"],
						bell: ["bell", "Push", "low left"],
					},
					links: [["app", "api"], ["api", "db"], ["api", "files"], ["api", "bell"], ["bell", "app"]],
				},
			},
			{
				tab: "Results",
				head: "Safe to change, every single week",
				points: [
					"More than 3,100 tests have to pass before a release goes out",
					"Views are counted in memory and saved every three minutes, not one write per view",
				],
				bars: { unit: "automated tests", from: ["Admin panel", 1069], to: ["Backend", 2085] },
				screens: ["/imgs/pupzy/rescue.webp", "/imgs/pupzy/adopt.webp"],
			},
		],
	},
	sahsah: {
		kind: "Game startup, I built backend and web app",
		title: "Sahsah (صحصح)",
		name: "Sahsah",
		lead: "A live quiz game for two teams, with everybody on their own phone.",
		shows: "I can build real-time systems that stay fair and fast with a full house.",
		slug: "sahsah",
		image: "/imgs/projects/sahsah.webp",
		links: [["Play it", "https://sa7sa7.cc"]],
		steps: [
			{
				tab: "Overview",
				scene: "game",
				numbers: [["600", "players at once in the load test"], ["13 ms", "from the host's tap to a player's screen"], ["600+", "questions"]],
				screens: ["/imgs/Sahsah/001_home.webp", "/imgs/Sahsah/004_join_room.webp"],
			},
			{
				tab: "What I built",
				head: "Game server, web app and admin panel",
				points: [
					"60 endpoints and 53 tables, with 327 automated tests",
					"The server owns the timer, the score and the answers, so nobody can cheat",
					"Tokens that can never be charged twice, even when a phone retries",
				],
				screens: ["/imgs/Sahsah/002_home_arabic.webp", "/imgs/Sahsah/003_how_to_play.webp", "/imgs/Sahsah/005_tokens.webp", "/imgs/Sahsah/004_join_room.webp"],
			},
			{
				tab: "System design",
				head: "Commands in, live screens out",
				flow: [
					"The host's move arrives as a command with its own receipt",
					"One transaction saves the move, the score and the message about it",
					"WebSockets push it to every phone, with one view for the host and one for players",
				],
				design: {
					base: "33 written design decisions",
					nodes: {
						web: ["nextjs", "Host and players", "left"],
						api: ["nest", "Game server", "middle"],
						db: ["pg", "Game state", "right"],
						edge: ["cloudflare", "Web and images", "low right"],
						live: ["bell", "WebSockets", "low left"],
					},
					links: [["web", "api"], ["api", "db"], ["db", "live"], ["live", "web"], ["edge", "web"]],
				},
			},
			{
				tab: "Results",
				head: "Three times faster with a full house",
				points: [
					"100 rooms and 600 players in a local load test: 700 commands, none refused",
					"I let players of a room share one prepared view instead of building it for each",
				],
				bars: { unit: "seconds to every screen", from: ["Before", 2.33], to: ["After", 0.78] },
				screens: ["/imgs/Sahsah/002_home_arabic.webp", "/imgs/Sahsah/005_tokens.webp"],
			},
		],
	},
	redis: {
		kind: "Personal project, to learn databases",
		title: "RedisGo",
		name: "RedisGo",
		lead: "My own Redis server, written from scratch in Go.",
		shows: "I understand what happens under the tools I use every day.",
		slug: "redisgo",
		image: "/imgs/projects/redis.webp",
		links: [["GitHub", "https://github.com/garma-a/redisgo"]],
		steps: [
			{
				tab: "Overview",
				scene: "servers",
				numbers: [["110K", "operations a second"], ["21", "Redis commands"], ["0", "libraries used"]],
				screens: [`${REDIS}/strings.webp`, `${REDIS}/lists.webp`],
			},
			{
				tab: "What I built",
				head: "1,700 lines of Go, from raw TCP up",
				points: [
					"Strings that expire, lists, streams, transactions and a replication handshake",
					"Any Redis client can connect, because it speaks the real protocol",
					"Workers can wait for a job without asking again and again",
				],
				screens: [`${REDIS}/streams.webp`, `${REDIS}/lists.webp`, "/imgs/RedisGo/resp_protocol.webp", "/imgs/RedisGo/concurrency.webp"],
			},
			{
				tab: "System design",
				head: "The way of one command",
				flow: [
					"Every client gets a goroutine of its own",
					"The parser turns bytes into a command, and the handler checks it",
					"One lock guards the memory: many readers, or a single writer",
				],
				design: {
					base: "One process, no dependencies",
					nodes: {
						client: ["redis", "Any client", "left"],
						tcp: ["go", "TCP server", "low left"],
						parse: ["code", "Parser", "middle"],
						run: ["gear", "Commands", "right"],
						store: ["sql", "Memory", "low right"],
					},
					links: [["client", "tcp"], ["tcp", "parse"], ["parse", "run"], ["run", "store"]],
				},
			},
			{
				tab: "Results",
				head: "Over 110,000 operations a second",
				points: ["Measured with the official redis-benchmark: 50 clients, half of the answers within 0.23 ms", "You can try it yourself: the project page runs it in a terminal"],
				bars: { unit: "operations a second", from: ["1 client", 23000], to: ["50 clients", 115000] },
				screens: ["/imgs/RedisGo/dataflow.webp", "/imgs/RedisGo/architecture.webp"],
			},
		],
	},
};
/** Their ids, in the order of the road. */
export const order = ["quality", "pupzy", "sahsah", "redis"];

export const more = {
	title: "Open source and more code",
	works: [
		["Open source contribution", "99, by ThePrimeagen", "My fix is part of this popular Neovim plugin.", "https://github.com/ThePrimeagen/99/pull/81"],
		["Personal project", "httpGo", "A web server in Go, written from raw TCP.", "https://github.com/garma-a/httpGo"],
		["University tool", "Contest check-in", "QR check-in for a programming contest.", "https://github.com/garma-a/ECPC_Attendance_System"],
		["Practice", "800+ problems solved", "Algorithms on Codeforces and LeetCode.", "https://codeforces.com/profile/GIRGIS_EMAD_"],
	],
	screens: ["/imgs/openSourceContribution/repositoryHomePage.webp", "/imgs/openSourceContribution/my_name_on_top_10_contributors.webp", "/imgs/Problem_solving/codeForces_solved_443_proplem.webp", "/imgs/Problem_solving/leetCode_Solved_131.webp"],
};

export const education = {
	title: "Education",
	degree: "Bachelor of Science in Computer Science",
	school: "Arab Academy for Science, Technology and Maritime Transport, Aswan",
	facts: [
		["Graduated", "2026, very good with honor"],
		["Graduation project", "Hospital lab quality control, graded A+"],
		["Best semesters", "Two in a row, GPA above 3.5"],
		["Extra training", "120 hours of full stack, NTI and ITIDA"],
	],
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

/* Sahsah: the quiz on its project page. */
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
		right: "Correct. And 131 more on LeetCode.",
	},
	{
		ask: "What is Garma's motto?",
		options: ["The only way is up", "It works on my machine", "Deploy on Friday"],
		answer: 0,
		right: "Correct. It is on the very first card.",
	},
];

/** What the engineer says when somebody clicks them. */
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
