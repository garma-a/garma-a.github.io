// One entry per technology. `x`, `y`, `c` and `ab` position and color the node in the
// Tech Stack Network graph; `group` and `quip` belong to the 3D journey.
export const skills = [
	{ id: "js", name: "JavaScript", group: "languages", ab: ["JS"], x: 0.14, y: 0.82, c: "#eab308", cat: "Language", d: "Built REST APIs and full-stack apps with vanilla JS and Node.js.", d2: "Primary language for backend services and server-side logic.", quip: "Five more minutes. Or \"5\" + 1 more minutes. So, 51." },
	{ id: "ts", name: "TypeScript", group: "languages", ab: ["TS"], x: 0.28, y: 0.82, c: "#eab308", cat: "Language", d: "Used TypeScript across NestJS and Next.js projects for type safety.", d2: "Enforced strict typing in DTOs, service layers, and API contracts.", quip: "Argument of type 'poke' is not assignable to parameter of type 'sleep'." },
	{ id: "go", name: "Golang", group: "languages", ab: ["Go"], x: 0.44, y: 0.82, c: "#eab308", cat: "Language", d: "Built a full Redis clone from scratch: TCP server, RESP parser and in-memory store.", d2: "Leveraged goroutines, channels, and sync.RWMutex for concurrency.", quip: "if err != nil { let me sleep }" },
	{ id: "sql", name: "SQL", group: "languages", ab: ["SQL"], x: 0.6, y: 0.82, c: "#eab308", cat: "Language", d: "Wrote complex queries for QC reporting, analytics, and data aggregation.", d2: "Designed relational schemas with constraints, indexes, and migrations.", quip: "SELECT peace FROM quiet; 0 rows returned." },

	{ id: "node", name: "Node.js", group: "backend", ab: ["Node.js"], x: 0.2, y: 0.58, c: "#a855f7", cat: "Backend", d: "Core runtime for all backend services: Express, NestJS, and custom servers.", d2: "Built production APIs handling auth, RBAC, and real-time features.", quip: "Careful. My node_modules folder is heavier than this whole machine." },
	{ id: "express", name: "Express.js", group: "backend", ab: ["Express"], x: 0.08, y: 0.38, c: "#a855f7", cat: "Backend", d: "Built the QC System backend with middleware chains and route handlers.", d2: "Implemented JWT auth, error handling, and file upload pipelines.", quip: "Not my problem. next()" },
	{ id: "nest", name: "NestJS", group: "backend", ab: ["NestJS"], x: 0.3, y: 0.38, c: "#a855f7", cat: "Backend", d: "Enterprise-grade APIs with modules, guards, interceptors, and Swagger docs.", d2: "Used decorators and dependency injection for clean architecture.", quip: "Did you get past my guard? Did my guard fall asleep too?" },

	{ id: "pg", name: "PostgreSQL", group: "data", ab: ["Postgres"], x: 0.5, y: 0.58, c: "#3b82f6", cat: "Database", d: "Primary database for the QC system, with complex joins, views, and constraints.", d2: "Handled multi-table relations with foreign keys and indexes.", quip: "I never forget. I remember exactly when you poked me." },
	{ id: "redis", name: "Redis", group: "data", ab: ["Redis"], x: 0.4, y: 0.38, c: "#3b82f6", cat: "Database", d: "Built RedisGo clone from scratch; used Redis for caching in production APIs.", d2: "Implemented SET/GET with TTL, lists with BLPOP, and streams.", quip: "I will forget this in 10 seconds. EX 10." },
	{ id: "drizzle", name: "Drizzle ORM", group: "data", ab: ["Drizzle"], x: 0.3, y: 0.18, c: "#3b82f6", cat: "ORM", d: "Lightweight ORM for Next.js full-stack apps with edge compatibility.", d2: "Preferred for serverless deployments due to small bundle size.", quip: "I just translate. Please take complaints to Postgres." },

	{ id: "nextjs", name: "Next.js", group: "frontend", ab: ["Next.js"], x: 0.8, y: 0.38, c: "#06b6d4", cat: "Frontend", d: "Full-stack React framework for SSR, API routes, and static generation.", d2: "Built SprintSync AI dashboard with real-time Kanban boards.", quip: "Am I on the server or the client? Nobody tells me anything." },
	{ id: "tailwind", name: "Tailwind", group: "frontend", ab: ["Tailwind"], x: 0.92, y: 0.58, c: "#06b6d4", cat: "Frontend", d: "Utility-first styling for frontend UI development.", d2: "Used for responsive layouts and dark mode implementations.", quip: "text-sm font-bold text-please-stop" },

	{ id: "docker", name: "Docker", group: "shipping", ab: ["Docker"], x: 0.55, y: 0.18, c: "#f43f5e", cat: "DevOps", d: "Containerized Node.js and Go services with multi-stage builds.", d2: "Created docker-compose setups for local dev with Postgres + Redis.", quip: "It was sleeping fine on my machine." },
	{ id: "aws", name: "AWS EC2", group: "shipping", ab: ["AWS"], x: 0.7, y: 0.18, c: "#f43f5e", cat: "Cloud", d: "Deployed production APIs on EC2 with Nginx reverse proxy and SSL.", d2: "Managed security groups, SSH access, and instance scaling.", quip: "That poke has been added to your bill." },
	{ id: "supabase", name: "Supabase", group: "shipping", ab: ["Supabase"], x: 0.84, y: 0.18, c: "#f43f5e", cat: "BaaS", d: "Backend-as-a-service for auth, real-time DB, and row-level security.", d2: "Used for the AASTMT Booking System with role-based access.", quip: "Row-level security says you can't poke this row." },
	{ id: "linux", name: "Linux", group: "shipping", ab: ["Linux"], x: 0.76, y: 0.82, c: "#eab308", cat: "OS/Tool", d: "Daily driver for development: scripting, server admin, and Docker hosting.", d2: "Configured Ubuntu servers for production deployments on EC2.", quip: "Permission denied. Try sudo poke." },
	{ id: "git", name: "Git/GitHub", group: "shipping", ab: ["Git"], x: 0.9, y: 0.82, c: "#eab308", cat: "Tool", d: "Version control for all projects with branching, PRs, and CI/CD pipelines.", d2: "Maintained clean commit history and collaborative workflows.", quip: "I saw that. It's in the history forever." },
];

const links = [
	["js", "node"], ["ts", "node"], ["ts", "nextjs"], ["node", "express"], ["node", "nest"], ["ts", "nest"],
	["node", "redis"], ["go", "redis"], ["sql", "pg"], ["pg", "drizzle"], ["nest", "drizzle"], ["tailwind", "nextjs"],
	["pg", "supabase"], ["node", "docker"], ["go", "docker"], ["linux", "docker"], ["docker", "aws"], ["git", "aws"],
];
const named = Object.fromEntries(skills.map((s) => [s.id, s.name]));
for (const skill of skills) {
	skill.with = links.filter((l) => l.includes(skill.id)).map(([a, b]) => named[a === skill.id ? b : a]);
}

export const skillGroups = [
	{ id: "languages", title: "The languages", line: "These four were asleep until your request rolled in. Poke one and see how it feels about that." },
	{ id: "backend", title: "The backend crew", line: "They answer every request, day and night. They would like you to know that." },
	{ id: "data", title: "The memory keepers", line: "One remembers everything, one forgets on purpose, and one translates between them and the code." },
	{ id: "frontend", title: "The pretty ones", line: "Backend is home, but these two help ship the whole product." },
	{ id: "shipping", title: "The delivery team", line: "Code that never leaves the laptop doesn't count. These five get it out of the door." },
].map((group) => ({ ...group, skills: skills.filter((s) => s.group === group.id) }));
