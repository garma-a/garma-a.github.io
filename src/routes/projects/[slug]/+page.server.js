import { error } from "@sveltejs/kit";
import hljs from "highlight.js/lib/core";
import go from "highlight.js/lib/languages/go";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";

import { base } from "$app/paths";

const qcProjectCodeSnippets = [
	{
		title: "Authentication flow with Argon2 and JWT",
		file: "apps/backend/src/auth/auth.service.ts",
		language: "typescript",
		insight:
			"The auth service validates credentials with Argon2, blocks inactive users, and issues signed JWT claims (`userId`, `role`) consumed by guards.",
		code: `async login(loginDto: LoginDto) {
  const user = await this.authRepository.findByEmail(loginDto.email);

  if (!user) throw new UnauthorizedException('Invalid credentials');

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    loginDto.password,
  );
  if (!passwordMatches)
    throw new UnauthorizedException('Invalid credentials');

  if (!user.isActive) {
    throw new UnauthorizedException('Account is deactivated');
  }

  const payload = { userId: user.id, role: user.role };
  return { accessToken: this.jwtService.sign(payload) };
}`,
	},
	{
		title: "API bootstrap: validation, versioning, Swagger",
		file: "apps/backend/src/main.ts",
		language: "typescript",
		insight:
			"The runtime enforces strict DTO validation (`whitelist`, `forbidNonWhitelisted`, `transform`), exposes versioned routes, and auto-generates interactive OpenAPI docs.",
		code: `const app = await NestFactory.create(AppModule);
app.enableCors();
app.setGlobalPrefix('api/v1');

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);

const config = new DocumentBuilder()
  .setTitle('QC-Project API')
  .setDescription('The Full documnetation to the QC-Project API')
  .setVersion('1.0')
  .addBearerAuth()
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/v1/docs', app, document);`,
	},
	{
		title: "The rule engine: one result against its history",
		file: "apps/backend/src/quality-control-results/westgard.utils.ts",
		language: "typescript",
		insight:
			"The Westgard rules that hospital labs work with, as one pure function. It needs no database, so every rule has its own unit tests.",
		code: `const z = zScores[0]; // current point

// 1₃s — single point > ±3 SD → random error, reject immediately
if (Math.abs(z) > 3) {
  return {
    status: 'FAIL',
    violatedRule: '1_3s',
    suggestedSolution: 'Stop patient testing. Rerun control. If failure persists, recalibrate and troubleshoot the analyzer.',
  };
}

if (zScores.length >= 2) {
  const zPrev = zScores[1];

  // 2₂s (Historical) — two consecutive on same side, both > ±2 SD → systematic error over time
  if ((z >= 2 && zPrev >= 2) || (z <= -2 && zPrev <= -2)) {
    return {
      status: 'FAIL',
      violatedRule: '2_2s',
      suggestedSolution: 'Systematic bias detected. Check calibration, reagent lot change, or instrument drift.',
    };
  }
}`,
	},
	{
		title: "Alert fan-out: one alert, many recipients",
		file: "apps/backend/src/alerts/alerts.repository.ts",
		language: "typescript",
		insight:
			"A single domain alert can be materialized once and linked to multiple users through `users_to_alerts`, reducing duplication while keeping per-user status tracking.",
		code: `async createForUsers(
  createAlertDto: typeof alerts.$inferInsert,
  userIds: number[],
) {
  const uniqueUserIds = [...new Set(userIds)];

  if (uniqueUserIds.length === 0) {
    return await this.create(createAlertDto);
  }

  const [alert] = await this.databaseService.db
    .insert(alerts)
    .values(createAlertDto)
    .returning();

  await this.databaseService.db.insert(usersToAlerts).values(
    uniqueUserIds.map((id) => ({
      userId: id,
      alertId: alert.id,
    })),
  );

  return alert;
}`,
	},
	{
		title: "Resilient service layer: database error mapping",
		file: "apps/backend/src/machines/machines.service.ts",
		language: "typescript",
		insight:
			"The service translates PostgreSQL error codes into business-grade API exceptions, improving client feedback and keeping persistence details out of controllers.",
		code: `private handleDbError(error: any) {
  if (error.code === '23503') {
    throw new BadRequestException(
      'Invalid Section ID: The specified section does not exist.',
    );
  }
  if (error.code === '23505') {
    throw new ConflictException(
      'A machine with these details already exists.',
    );
  }
  throw new InternalServerErrorException(
    'An unexpected database error occurred.',
  );
}`,
	},
	{
		title: "Data model boundaries with Drizzle schema",
		file: "apps/backend/src/drizzle/schema.ts",
		language: "typescript",
		insight:
			"The schema encodes enum constraints, relational links, and many-to-many mappings (`users_to_sections`, `users_to_alerts`) that drive scoped notifications and access.",
		code: `export const usersToAlerts = pgTable(
  'users_to_alerts',
  {
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    alertId: integer('alert_id')
      .references(() => alerts.id)
      .notNull(),
    status: userAlertStatusEnum('status').notNull().default('UNSEEN'),
    seenAt: timestamp('seen_at'),
    resolvedAt: timestamp('resolved_at'),
    resolutionNote: text('resolution_note'),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.alertId] }),
  }),
);

export const usersToSections = pgTable(
  'users_to_sections',
  {
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    sectionId: integer('section_id')
      .references(() => sections.id)
      .notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.sectionId] }),
  }),
);`,
	},
];

const projectsData = {
	"qc-project": {
		title: "Hospital lab quality control",
		subtitle: "Graduation project for a heart hospital, graded A+",
		description:
			"A hospital lab tests its own machines every day. This system checks those control results against medical rules and warns the right technician when a machine starts to drift. I wrote about half of the team's commits, most of them on the backend.",
		year: "2025 to 2026",
		githubUrl: "https://github.com/garma-a/QC_project",
		liveLink: "https://qc-project-frontend.vercel.app/login",
		videos: [
			{
				src: `${base}/videos/qc-project/alerts_cropped.mp4`,
				poster: `${base}/videos/qc-project/alerts_cropped.webp`,
				title: "An alert, from open to resolved",
				caption:
					"Alerts are filtered by section and machine, marked as seen, resolved, and linked to the exact graph that caused them.",
			},
			{
				src: `${base}/videos/qc-project/westgard_rule_graph.mp4`,
				poster: `${base}/videos/qc-project/westgard_rule_graph.webp`,
				title: "Westgard rules on a live chart",
				caption:
					"Every point shows its value and Z-score, and whatever breaks a rule is marked as a reject.",
			},
		],
		stack: [
			"NestJS",
			"TypeScript",
			"PostgreSQL",
			"Drizzle ORM",
			"Swagger/OpenAPI",
			"JWT + Passport",
			"Argon2",
			"Jest",
			"Next.js",
			"Bun",
		],
		mainIdea:
			"49 endpoints, 12 tables and 179 unit tests. In a load test on 8 million rows with 50 people at once, the average answer took 6.5 ms.",
		coreFunctionality: [
			{
				title: "Identity and access security",
				points: [
					"JWT authentication with role claims (`ADMIN`, `TECHNICIAN`) and Passport strategy guards.",
					"Argon2 password hashing/verification and active-account checks before token issuance.",
					"Controller-level guard composition (`JwtAuthGuard`, `RolesGuard`) to enforce endpoint contracts.",
				],
			},
			{
				title: "Machine and QC domain lifecycle",
				points: [
					"Machine registry linked to sections with status modeling (`IDLE`, `RUNNING`, `MAINTENANCE`, `OFFLINE`, `ERROR`).",
					"QC test catalog per machine and control-lot lifecycle management with warning/control limits.",
					"Every result is judged on the server, together with the 11 before it (`PASS`, `WARNING`, `FAIL`).",
				],
			},
			{
				title: "Alerting and workflow closure",
				points: [
					"Automatic alert generation on statistical drift, with its priority and the rule that was broken (`1_3s`, `2_2s`, `R_4s` and more).",
					"Section-aware recipient resolution through many-to-many user/section mapping.",
					"Per-user alert state transitions (`UNSEEN`, `SEEN`, `RESOLVED`) with audit timestamps and notes.",
				],
			},
			{
				title: "Operational user administration",
				points: [
					"Admin-driven user creation/update flows with section assignments and role constraints.",
					"Soft deactivation safeguards (including self-deactivation prevention for admins).",
					"Repository-layer section joins to provide assignment-aware API responses.",
				],
			},
		],
		techStackByLayer: [
			{
				layer: "API and contract layer",
				technologies: ["NestJS", "Swagger/OpenAPI", "DTO validation"],
				rationale:
					"NestJS modules and decorators keep endpoint boundaries explicit, while Swagger and DTO metadata produce discoverable, self-documented contracts.",
			},
			{
				layer: "Application and domain layer",
				technologies: [
					"Service/Repository pattern",
					"Dependency injection",
					"Custom guards",
				],
				rationale:
					"Business rules stay inside services, persistence details stay in repositories, and cross-cutting security concerns remain reusable across modules.",
			},
			{
				layer: "Data and persistence layer",
				technologies: ["PostgreSQL", "Drizzle ORM", "SQL migrations"],
				rationale:
					"Strong relational constraints plus explicit schema typing reduce runtime drift and preserve integrity across QC, alerts, and assignments.",
			},
			{
				layer: "Security layer",
				technologies: ["JWT", "Passport-JWT", "Argon2", "RBAC"],
				rationale:
					"Token-based auth plus role checks and password hardening provide a practical baseline for production API protection.",
			},
			{
				layer: "Quality and delivery layer",
				technologies: ["Jest", "Nest testing module", "GitHub Actions", "Bun"],
				rationale:
					"Unit tests cover core services and edge cases; CI runs backend tests on pull requests for regression control.",
			},
			{
				layer: "Frontend and visualization layer",
				technologies: ["Next.js", "React", "Tailwind", "Zustand", "Recharts"],
				rationale:
					"The UI provides dashboards and operational pages that consume documented APIs and visualize QC trends and alerts.",
			},
		],
		systemDesign: [
			{
				module: "Login",
				responsibility:
					"Checks the password with Argon2 and hands out a signed token.",
				notes:
					"Every later request carries the token, and guards check the role before anything runs.",
			},
			{
				module: "Users",
				responsibility:
					"Knows who works in which section of the lab, and who is an admin.",
				notes:
					"The sections decide who gets an alert, so nobody keeps lists of recipients by hand.",
			},
			{
				module: "Machines and tests",
				responsibility:
					"Keeps every machine, its state and the tests that run on it.",
				notes:
					"A test can only be created for a machine that exists.",
			},
			{
				module: "Rule engine",
				responsibility:
					"Judges every new result together with the 11 before it.",
				notes:
					"It is a pure function without a database, which is why it is easy to test. Results come back with their machine and test.",
			},
			{
				module: "Alerts",
				responsibility:
					"Saves the alert, then pushes it to the open browsers of that section and sends an email.",
				notes:
					"There is one alert, and each person has their own state for it: unseen, seen or resolved.",
			},
			{
				module: "Platform",
				responsibility:
					"Validation, error messages, configuration and the API documentation.",
				notes:
					"One place for all of it, so every endpoint behaves the same.",
			},
		],
		dataFlow: [
			{
				step: "1. Authentication handshake",
				description:
					"User posts credentials to `/auth/login`; service validates hash and returns a signed bearer token.",
			},
			{
				step: "2. Authorized API usage",
				description:
					"Client includes `Authorization: Bearer <token>`; JWT strategy injects `userId` and `role` into request context.",
			},
			{
				step: "3. QC result submission",
				description:
					"Technician submits measured value tied to a control lot; service fetches lot statistics and validates prerequisites.",
			},
			{
				step: "4. Statistical interpretation",
				description:
					"The service computes the z-score and runs the Westgard rules over it and the 11 results before it.",
			},
			{
				step: "5. Alert generation and routing",
				description:
					"A broken rule produces an alert with its severity and a recommendation. It is saved first, then pushed to the browsers of that section and sent by email.",
			},
			{
				step: "6. User acknowledgement lifecycle",
				description:
					"Assigned users query alerts, mark them seen/resolved, and attach resolution notes for audit traceability.",
			},
		],
		engineeringChallenges: [
			{
				challenge:
					"Converting raw QC numerical deviations into actionable operational events.",
				approach:
					"Encoded statistical thresholds in the service layer and attached rule metadata plus suggested remediations to each alert.",
				outcome:
					"Technicians receive context-rich notifications instead of ambiguous out-of-range numbers.",
			},
			{
				challenge:
					"Routing alerts to the right people without hardcoded recipient lists.",
				approach:
					"Used section-to-user relationships (`users_to_sections`) and many-to-many alert mappings (`users_to_alerts`).",
				outcome:
					"Alert fan-out scales with staffing changes and supports per-user acknowledgement state.",
			},
			{
				challenge:
					"Keeping API behavior predictable during validation and DB constraint failures.",
				approach:
					"Centralized request validation and mapped PostgreSQL error codes into explicit HTTP exceptions.",
				outcome:
					"Frontend receives deterministic error contracts suitable for robust UX handling.",
			},
		],
		imageGroups: {
			uiScreenshots: [
				{
					src: `${base}/imgs/Qc_project_imges/001_login_page.webp`,
					title: "Secure Login Interface",
					caption:
						"Role-oriented entry point for Admin and Technician users, aligned with JWT-based protected API access.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/002_admin_dashboard.webp`,
					title: "Admin Dashboard",
					caption:
						"Operations overview for active systems, giving leadership-level visibility into QC throughput and risk signals.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/003_monitor_machines_Top_Part.webp`,
					title: "Machine Monitoring (Top View)",
					caption:
						"Live machine inventory section showing device states and contextual operational metadata.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/003_monitor_machines_bottom_Part.webp`,
					title: "Machine Monitoring (Detailed Grid)",
					caption:
						"Expanded machine table used by technicians to correlate equipment context with QC activity.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/004_QC_Managment.webp`,
					title: "QC Management Workspace",
					caption:
						"Main operational surface for control-lot selection, QC result entry, and test status tracking.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/005_Alerts.webp`,
					title: "Alerts and Escalation Inbox",
					caption:
						"Prioritized incident list with state transitions (unseen/seen/resolved) to support accountable closure.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/006_User_Managment.webp`,
					title: "User and Role Management",
					caption:
						"Administrative controls for lifecycle operations, role assignment, and section-scoped permissions.",
				},
			],
			swaggerScreenshots: [
				{
					src: `${base}/imgs/Qc_project_imges/007_swagger_overview.webp`,
					title: "Swagger Overview",
					caption:
						"Global API catalog generated from Nest decorators, exposing tags, schemas, and secured route contracts.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/008_swagger_machine_routes_create_machine_p1.webp`,
					title: "Machines API - Create Endpoint",
					caption:
						"Request DTO contract for machine creation, including required section linkage and validation constraints.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/008_swagger_machine_routes_create_machine_p2_status_codes_returned_in_different_senarios.webp`,
					title: "Machines API - Status Code Matrix",
					caption:
						"Demonstrates explicit success/error contracts (`201`, `400`, `409`) mapped by service-level exception handling.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/008_swagger_machine_routes_Get_ALL_machine_p1.webp`,
					title: "Machines API - List Endpoint",
					caption:
						"Collection endpoint contract used by monitoring dashboards to retrieve full machine inventory.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/008_swagger_machine_routes_Get_ALL_machine_p2.webp`,
					title: "Machines API - Response Schema",
					caption:
						"Typed response model documenting fields consumed by frontend monitoring and admin views.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/009_swagger_Login_p1.webp`,
					title: "Auth API - Login Request",
					caption:
						"Login endpoint contract with DTO validation requirements and credential payload shape.",
				},
				{
					src: `${base}/imgs/Qc_project_imges/009_swagger_Login_p2.webp`,
					title: "Auth API - Login Responses",
					caption:
						"Documents token response and failure states (`400`, `401`) for frontend auth flow handling.",
				},
			],
		},
		codeSnippets: qcProjectCodeSnippets,
		impact: [
			{
				title: "Measured impact",
				points: [
					"Moving the backend from Node.js to Bun raised throughput by 50%, from about 600 to 900 requests a second, with zero regressions.",
					"Average answer 6.5 ms and 95% within 19.4 ms, measured with k6 on 8 million rows and 50 people at once.",
					"Deployed on AWS EC2 with Docker Compose and sized for 450 users at the same time.",
				],
			},
			{
				title: "For the lab",
				points: [
					"A drifting machine raises an alert the moment its result is saved.",
					"The alert goes to the people of that section, and it stays open until somebody writes down what they did.",
				],
			},
		],
		highlights: [
			"50% more requests a second after I moved the server from Node.js to Bun",
			"6.5 ms for the average answer, with 50 people at once on 8 million rows",
			"The Westgard rules that hospital labs trust, each with its own unit tests",
			"Live alerts in the browser and by email, only for the section concerned",
			"49 endpoints, all documented in Swagger",
			"Two roles, admin and technician, checked on every request",
		],
	},
	redisgo: {
		title: "RedisGo",
		subtitle: "Personal project: my own Redis server in Go",
		description:
			"A database server that speaks the real Redis protocol, written from scratch in Go. Any Redis client can connect to it. It keeps strings that expire, lists and streams in memory, and serves many clients at once.",
		year: "2026",
		githubUrl: "https://github.com/garma-a/redisgo",
		stack: [
			"Go",
			"TCP/Networking",
			"RESP Protocol",
			"Goroutines",
			"sync.RWMutex",
			"Channels",
			"In-Memory Storage",
		],
		mainIdea:
			"I had used Redis at work and wanted to know what happens inside. 21 commands in about 1,700 lines of Go, without a single library, and over 110,000 operations a second.",
		coreFunctionality: [
			{
				title: "RESP Protocol Parser",
				points: [
					"Full RESP array-of-bulk-strings parser that tokenizes raw TCP bytes into command slices.",
					"Strict validation of array markers (*), bulk string prefixes ($), and declared vs actual payload lengths.",
					"Handles malformed and incomplete frames gracefully with typed errors.",
				],
			},
			{
				title: "String Commands with TTL",
				points: [
					"SET key value with optional EX (seconds) and PX (milliseconds) expiry options.",
					"GET with lazy TTL enforcement: expired keys are purged on read, not by background sweep.",
					"Read-then-upgrade locking pattern minimizes write-lock duration for non-expired keys.",
				],
			},
			{
				title: "List Operations with Blocking Pop",
				points: [
					"LPUSH, RPUSH, LPOP, LRANGE, LLEN with full Redis-compatible negative index semantics.",
					"BLPOP blocking pop using Go channels: waiter channels are registered atomically under the lock.",
					"Direct handoff: RPUSH/LPUSH delivers to waiting BLPOP consumers without storing to the list.",
				],
			},
			{
				title: "Stream Engine (XADD/XRANGE)",
				points: [
					"Append-only stream entries with monotonic ID validation (milliseconds-sequence pairs).",
					"Auto-generated IDs using * wildcard with clock-based millisecond and auto-incrementing sequence.",
					"XRANGE with inclusive bounds, negative/positive infinity shortcuts (- and +), and partial ID matching.",
				],
			},
		],
		techStackByLayer: [
			{
				layer: "Networking layer",
				technologies: ["Go net package", "TCP listener", "Goroutine-per-connection"],
				rationale:
					"The standard library net package provides production-grade TCP primitives. One goroutine per connection is idiomatic Go and sufficient for this workload.",
			},
			{
				layer: "Protocol layer",
				technologies: ["RESP parser", "Custom wire format", "String splitting"],
				rationale:
					"A hand-written RESP parser validates frame integrity before command dispatch, keeping protocol concerns isolated from business logic.",
			},
			{
				layer: "Command dispatch layer",
				technologies: ["Switch-based routing", "Handler functions", "Arity validation"],
				rationale:
					"Centralized switch statement routes parsed commands to specialized handlers, each validating argument counts before accessing the store.",
			},
			{
				layer: "Storage engine layer",
				technologies: ["sync.RWMutex", "Go maps", "Go slices", "Go channels"],
				rationale:
					"Separate typed maps (strings, lists, streams) avoid interface{} casting. A single RWMutex provides consistent concurrency control across all data types.",
			},
		],
		systemDesign: [
			{
				module: "TCP server",
				responsibility:
					"Listens on port 6379 and gives every client a goroutine of its own.",
				notes:
					"All clients share one store, so what one of them saves, the others can read. See `cmd/main.go`.",
			},
			{
				module: "Command handler",
				responsibility:
					"Reads a request, checks it, runs the right command and writes the answer.",
				notes:
					"Handlers only translate between the network and the store. The rules live in the store. See `internal/server`.",
			},
			{
				module: "Parser",
				responsibility:
					"Turns the bytes of the Redis protocol into a command, and refuses broken ones.",
				notes:
					"Unit tests cover valid, broken and incomplete requests. See `internal/resp`.",
			},
			{
				module: "Memory",
				responsibility:
					"Keeps strings that expire, lists and streams, behind one lock: many readers, or a single writer.",
				notes:
					"A list and the clients waiting for it live side by side, so a new job goes straight to the one who waits. See `internal/store`.",
			},
		],
		dataFlow: [
			{
				step: "1. TCP Connection",
				description:
					"Client connects to port 6379. The accept loop spawns a dedicated goroutine via go server.HandleClient(conn, db).",
			},
			{
				step: "2. Byte Reading",
				description:
					"The handler reads raw bytes into a 1024-byte buffer from the TCP socket using conn.Read(buf).",
			},
			{
				step: "3. RESP Parsing",
				description:
					"Raw bytes are passed to resp.Parse() which splits by \\r\\n, validates RESP framing (* arrays, $ bulk strings), and returns a []string of command tokens.",
			},
			{
				step: "4. Command Dispatch",
				description:
					"The command verb is uppercased and matched via switch. Arity is checked before delegation to the specific handler function.",
			},
			{
				step: "5. Store Operation",
				description:
					"The handler calls methods on *store.DB (e.g., db.Set, db.GetWithTTL, db.RPush) which acquire appropriate locks (RLock for reads, Lock for writes) and mutate/read in-memory maps.",
			},
			{
				step: "6. RESP Response",
				description:
					"The handler formats the result as a RESP response (+OK, $-1, :integer, *array) and writes it back to the client socket.",
			},
		],
		engineeringChallenges: [
			{
				challenge:
					"Implementing blocking list pops (BLPOP) without polling or busy-waiting.",
				approach:
					"Used Go channels as per-waiter mailboxes. When a list is empty, BLPOP atomically registers a chan string under the lock. RPUSH/LPUSH checks for waiters first and delivers directly to the channel instead of appending to the list.",
				outcome:
					"Zero-polling blocking semantics with clean timeout cleanup via select + time.After, and explicit waiter removal on expiration.",
			},
			{
				challenge:
					"Enforcing monotonic stream ID ordering with support for auto-generated IDs.",
				approach:
					"Implemented a three-mode ID resolver (fully explicit, explicit-ms with auto-sequence, fully auto) that validates against the last entry's parsed numeric components under the write lock.",
				outcome:
					"Stream entries are always strictly ordered, supporting both user-specified and server-generated IDs with correct sequence auto-increment.",
			},
			{
				challenge:
					"Handling lazy TTL expiration without a background sweeper thread.",
				approach:
					"GetWithTTL uses a read-then-upgrade locking pattern: acquires RLock to check expiry, releases it, then acquires full Lock only if deletion is needed.",
				outcome:
					"Non-expired key reads stay fast (read-lock only), while expired keys are cleaned up transparently on access without background goroutine overhead.",
			},
		],
		architectureImages: [
			{
				src: `${base}/imgs/RedisGo/architecture.webp`,
				title: "System Architecture",
				caption:
					"Layered architecture from TCP listener through RESP parser, command dispatcher, to the in-memory store with three typed data maps.",
			},
			{
				src: `${base}/imgs/RedisGo/dataflow.webp`,
				title: "Request Lifecycle",
				caption:
					"How a client command travels through the pipeline: TCP → buffer → RESP parse → dispatch → mutex-protected store → response.",
			},
			{
				src: `${base}/imgs/RedisGo/concurrency.webp`,
				title: "BLPOP Concurrency Model",
				caption:
					"Channel-based blocking pop pattern: waiter registration, direct push handoff, and timeout cleanup using Go's select statement.",
			},
			{
				src: `${base}/imgs/RedisGo/resp_protocol.webp`,
				title: "RESP Protocol Parsing",
				caption:
					"Step-by-step breakdown of how raw RESP wire bytes are tokenized into command slices through array markers, length prefixes, and payload extraction.",
			},
		],
		videos: [
			{
				src: `${base}/videos/redisgo/strings.mp4`,
				poster: `${base}/videos/redisgo/strings.webp`,
				title: "String commands",
				caption:
					"A PING to say hello, SET and GET, and a key with EX that expires while you watch.",
			},
			{
				src: `${base}/videos/redisgo/lists.mp4`,
				poster: `${base}/videos/redisgo/lists.webp`,
				title: "List operations",
				caption:
					"RPUSH and LPUSH build a list, LRANGE reads it from both ends, LLEN counts it and LPOP takes the first one away.",
			},
			{
				src: `${base}/videos/redisgo/streams.mp4`,
				poster: `${base}/videos/redisgo/streams.webp`,
				title: "The stream engine",
				caption:
					"XADD with IDs of its own and automatic ones, then XRANGE from the first event to the last.",
			},
		],
		/** Short recordings without sound, so they play by themselves and start over. */
		loops: true,
		codeSnippets: [
			{
				title: "RESP Protocol Parser",
				file: "internal/resp/parser.go",
				language: "go",
				insight:
					"The parser splits raw RESP bytes by \\r\\n, validates array markers (*) and bulk string prefixes ($), checks declared vs actual payload lengths, and returns a clean []string of command tokens.",
				code: `func Parse(data []byte) ([]string, error) {
  if len(data) == 0 {
    return nil, fmt.Errorf("empty input")
  }

  str := string(data)
  parts := strings.Split(str, "\\r\\n")
  if len(parts) == 0 || len(parts[0]) == 0 {
    return nil, fmt.Errorf("empty input")
  }
  if parts[0][0] == '*' {
    numElements, err := strconv.Atoi(parts[0][1:])
    if err != nil {
      return nil, fmt.Errorf("invalid array format")
    }
    result := []string{}
    idx := 1
    for range numElements {
      if parts[idx][0] != '$' {
        return nil, fmt.Errorf("expected bulk string")
      }
      bulkLen, _ := strconv.Atoi(parts[idx][1:])
      idx++
      if len(parts[idx]) != bulkLen {
        return nil, fmt.Errorf("invalid bulk string length")
      }
      result = append(result, parts[idx])
      idx++
    }
    return result, nil
  }
  return nil, fmt.Errorf("unsupported format")
}`,
			},
			{
				title: "Command Dispatch Loop",
				file: "internal/server/handler.go",
				language: "go",
				insight:
					"Each TCP connection runs in its own goroutine. The handler reads bytes, parses RESP, uppercases the command verb, and routes via switch, keeping protocol concerns centralized while delegating data operations to specialized handlers.",
				code: `func HandleClient(conn net.Conn, db *store.DB) {
  defer conn.Close()
  buf := make([]byte, 1024)
  for {
    n, err := conn.Read(buf)
    if err != nil {
      if err != io.EOF {
        fmt.Println("Read error:", err)
      }
      break
    }
    parts, err := resp.Parse(buf[:n])
    if err != nil { continue }
    if len(parts) == 0 { continue }

    command := strings.ToUpper(parts[0])
    switch command {
    case "PING":
      conn.Write([]byte("+PONG\\r\\n"))
    case "SET":
      handleSet(conn, db, parts)
    case "GET":
      handleGet(conn, db, parts)
    case "RPUSH":
      handleRPush(conn, db, parts)
    case "BLPOP":
      handleBLPOP(conn, db, parts)
    case "XADD":
      handleXAdd(conn, db, parts)
    // ... more commands
    }
  }
}`,
			},
			{
				title: "In-Memory Store with Concurrency Control",
				file: "internal/store/database.go",
				language: "go",
				insight:
					"The DB type uses separate typed maps (strings, lists, streams) to avoid interface{} casting. A single sync.RWMutex provides consistent concurrency: reads use RLock, mutations use Lock. Lazy TTL uses a read-then-upgrade pattern.",
				code: `type DB struct {
  mu      sync.RWMutex
  data    map[string]value
  lists   map[string]*list
  streams map[string]*stream
}

func (db *DB) GetWithTTL(key string) (string, bool) {
  db.mu.RLock()
  val, exists := db.data[key]
  db.mu.RUnlock()

  if exists && !val.ExpiresAt.IsZero() &&
     time.Now().After(val.ExpiresAt) {
    db.mu.Lock()
    delete(db.data, key)
    db.mu.Unlock()
    exists = false
  }

  if exists {
    return val.Data, true
  }
  return "", false
}`,
			},
			{
				title: "BLPOP: Channel-Based Blocking Pop",
				file: "internal/store/database.go",
				language: "go",
				insight:
					"BLPOP atomically checks if the list has data. If empty, it registers a waiter channel under the lock. When RPUSH/LPUSH later pushes a value, it's delivered directly to the channel, with no polling, no busy-waiting.",
				code: `func (db *DB) BLPOPWithOk(key string, ch chan string) (string, bool) {
  db.mu.Lock()
  defer db.mu.Unlock()
  lst := db.getOrCreateList(key)
  if len(lst.values) == 0 {
    lst.waiters = append(lst.waiters, ch)
    return "", false
  }
  val := lst.values[0]
  lst.values = lst.values[1:]
  return val, true
}

func (lst *list) isSendToWaiter(value string) bool {
  if len(lst.waiters) == 0 {
    return false
  }
  ch := lst.waiters[0]
  lst.waiters[0] = nil
  lst.waiters = lst.waiters[1:]
  ch <- value
  return true
}`,
			},
		],
		impact: [
			{
				title: "Learning impact",
				points: [
					"Deep understanding of how Redis handles TCP connections, protocol parsing, and in-memory data management at the implementation level.",
					"Hands-on experience with Go's concurrency primitives: goroutines for connection handling, sync.RWMutex for thread-safe state, and channels for blocking consumer patterns.",
					"Protocol-level knowledge of RESP framing that transfers directly to working with any Redis-compatible system.",
				],
			},
			{
				title: "Engineering impact",
				points: [
					"Clean layered architecture separating networking, protocol parsing, command dispatch, and storage concerns into independent packages.",
					"Zero external dependencies: the entire implementation uses only Go standard library, demonstrating self-reliance on language primitives.",
					"Table-driven tests for the RESP parser ensuring correctness across valid, malformed, and edge-case inputs.",
				],
			},
		],
		highlights: [
			"Over 110,000 operations a second with 50 clients, measured with the official redis-benchmark",
			"Full RESP protocol parser with strict frame validation and error handling",
			"String commands (SET/GET) with lazy TTL expiration using read-then-upgrade locking",
			"List operations with blocking pop (BLPOP) using Go channels for zero-polling waiter semantics",
			"Append-only stream engine with monotonic ID validation and auto-generation",
			"Goroutine-per-connection concurrency with a single shared RWMutex-protected store",
			"Zero external dependencies, built entirely on Go standard library",
		],
	},
	pupzy: {
		title: "Pupzy",
		subtitle: "Startup app, team work: I built the backend",
		description:
			"A mobile app for Egypt's pets, live on Google Play and the App Store since 2026: rescue calls, lost and found, adoption and a marketplace in all 27 governorates, in Arabic and English. It is team work. Mathew built the mobile app in Flutter, and I built the backend behind it as a freelancer. I have no Flutter experience, so none of the app's code is mine.",
		year: "2026",
		liveLink: "https://join.pupzy.net",
		liveLabel: "Get the app",
		videos: [
			{
				src: `${base}/videos/pupzy/tour.mp4`,
				poster: `${base}/imgs/pupzy/home.webp`,
				title: "A walk through the app",
				caption:
					"Rescue calls, adoption, the marketplace, and the switch from English to Arabic.",
			},
		],
		portrait: true,
		imageGroups: {
			uiScreenshots: [
				{
					src: `${base}/imgs/pupzy/home.webp`,
					title: "Home feed",
					caption:
						"Favorites, urgent cases and pets to adopt, each with its distance.",
				},
				{
					src: `${base}/imgs/pupzy/rescue.webp`,
					title: "Rescue calls",
					caption:
						"The most urgent calls come first, with their distance. Hard photos stay blurred until somebody taps to see them.",
				},
				{
					src: `${base}/imgs/pupzy/lost-and-found.webp`,
					title: "Lost and found",
					caption:
						"How far away, how long ago, what happened, and one button to say \"I can help\".",
				},
				{
					src: `${base}/imgs/pupzy/adopt.webp`,
					title: "Adoption",
					caption:
						"Every pet introduces itself: its character, its needs, and whether it is vaccinated.",
				},
				{
					src: `${base}/imgs/pupzy/marketplace.webp`,
					title: "Marketplace",
					caption:
						"Food, carriers and collars, priced in Egyptian pounds, without a middleman.",
				},
				{
					src: `${base}/imgs/pupzy/arabic.webp`,
					title: "The same app in Arabic",
					caption:
						"The whole layout turns around for people who read from right to left.",
				},
			],
		},
		stack: [
			"NestJS",
			"GraphQL",
			"PostgreSQL",
			"PostGIS",
			"Drizzle ORM",
			"Firebase Auth",
			"Docker",
		],
		mainIdea:
			"79 GraphQL operations, 42 tables, 106 indexes and more than 3,100 automated tests that have to pass before a release goes out.",
		highlights: [
			"One GraphQL API with 79 operations for the whole app",
			"42 tables, 106 indexes and 79 migrations in PostgreSQL",
			"Rescue calls and vets nearby, found with PostGIS",
			"2,085 tests for the backend and 1,069 for the admin panel",
			"Phone numbers are stored encrypted and only shown to people who may see them",
			"Push notifications that are checked again right before they go out",
		],
		coreFunctionality: [
			{
				title: "One feed for four kinds of posts",
				points: [
					"Rescue, lost, adoption and product posts share one base table, and each kind has a small table of its own.",
					"The feed only reads the base table, so scrolling never joins.",
					"Rules that belong to one kind are `CHECK` constraints in the database.",
				],
			},
			{
				title: "Search by distance",
				points: [
					"PostGIS keeps the place of every post and finds the ones nearby by real distance.",
					"Rescue calls show the most urgent ones first, each with its distance.",
					"Vets are sorted by how close they are.",
				],
			},
			{
				title: "A fair ranking",
				points: [
					"Nobody can push a post to the top by hand. A score falls with time and rises with real interest.",
					"Adoptions count saves and upvotes, products count views.",
					"Views are counted in memory and saved together every three minutes.",
				],
			},
			{
				title: "Private by default",
				points: [
					"Phone numbers are stored with AES-256-GCM encryption.",
					"For an adoption, the owner's contact stays hidden until the owner approves the request.",
					"The WhatsApp link is made when somebody asks for it, and never stored.",
				],
			},
		],
		techStackByLayer: [
			{
				layer: "API",
				technologies: ["NestJS", "GraphQL code-first", "Firebase Auth"],
				rationale:
					"One GraphQL endpoint lets every screen ask for exactly what it shows. The schema comes from the code, so the two never disagree.",
			},
			{
				layer: "Data",
				technologies: ["PostgreSQL", "PostGIS", "Drizzle ORM"],
				rationale:
					"Search by distance, constraints and transactions in one place, instead of a second system to look after.",
			},
			{
				layer: "Admin panel",
				technologies: ["AdminJS", "Node.js"],
				rationale: "The team checks posts and reports in a service of its own, so a mistake there cannot take the app down.",
			},
			{
				layer: "Images and push",
				technologies: ["Cloudflare R2", "Firebase Cloud Messaging"],
				rationale: "Photos live outside the API, and notifications reach Android and iPhone the same way.",
			},
			{
				layer: "Mobile app, built by Mathew",
				technologies: ["Flutter", "GraphQL client"],
				rationale: "Mathew's part of the project: one app for both stores, on top of my API.",
			},
		],
		systemDesign: [
			{
				module: "GraphQL API",
				responsibility: "The only door of the app: 79 operations for posts, adoptions, comments, vets and notifications.",
				notes: "Firebase signs people in, and the API checks their token on every request.",
			},
			{
				module: "Post model",
				responsibility: "Four kinds of posts with one shared base table.",
				notes: "The feed reads one table. Only the detail screen joins the table of its kind, so there are no wide rows full of empty columns.",
			},
			{
				module: "Search by distance",
				responsibility: "Finds what is close, from rescue calls to vets.",
				notes: "PostGIS does the maths inside the database, on an index.",
			},
			{
				module: "View counter",
				responsibility: "Counts views without one write per view.",
				notes: "Counts wait in memory and are saved in one statement every three minutes. If a save fails, a few views are lost, which is fine for a counter.",
			},
			{
				module: "Notifications",
				responsibility: "Stores every notification and sends it as a push.",
				notes: "The push is saved together with the notification, and checked again right before it goes out.",
			},
		],
		dataFlow: [
			{
				step: "1. Somebody reports a hurt animal",
				description: "The app sends the photos, the place and the urgency to the GraphQL API.",
			},
			{
				step: "2. The report is checked and saved",
				description: "The API checks the token and the data, then writes the post in one transaction.",
			},
			{
				step: "3. People nearby see it",
				description: "PostGIS picks the open calls within reach, and the most urgent ones come first.",
			},
			{
				step: "4. Somebody helps",
				description: "The notification is stored and pushed, and the two get in touch on WhatsApp.",
			},
		],
		engineeringChallenges: [
			{
				challenge: "Counting views without slowing the database down.",
				approach: "Views are counted in memory, and one statement saves all of them every three minutes.",
				outcome: "The number of writes depends on how many posts were seen, not on how often.",
			},
			{
				challenge: "Four kinds of posts with different fields in one fast feed.",
				approach: "One base table for what they share, one small table per kind, and the market category copied to the base table.",
				outcome: "The feed stays a query on a single table.",
			},
			{
				challenge: "Changing a live app without breaking it.",
				approach: "More than 3,100 automated tests run before every release, some of them against a real database.",
				outcome: "79 migrations went out while the product kept growing.",
			},
		],
	},
	sahsah: {
		title: "Sahsah (صحصح)",
		subtitle: "Game startup: I built the backend and the web app",
		description:
			"A live party trivia game in Egyptian Arabic, English and Franco. A host runs a 36-question board for two teams while everyone else follows on their own screen by entering a six-digit room code. I built the web platform: the Next.js website, the NestJS game server, the PostgreSQL design and the staff dashboard. Mathew builds the mobile app in Flutter, which is still in development.",
		year: "2026",
		liveLink: "https://sa7sa7.cc",
		stack: [
			"NestJS",
			"Next.js",
			"TypeScript",
			"PostgreSQL",
			"Drizzle ORM",
			"WebSockets",
			"Cloudflare Workers",
			"Cloudflare R2",
			"Railway",
			"AdminJS",
		],
		mainIdea:
			"60 endpoints, 53 tables and 327 automated tests. In a local load test, 100 rooms with 600 players sent 700 commands and not one was refused.",
		highlights: [
			"Live in public beta at sa7sa7.cc",
			"Three times faster under full load: 2.33 seconds became 0.78",
			"Server-authoritative gameplay with real-time updates on every player's screen",
			"Retry-safe game commands that never charge or score twice",
			"Token balance owned by an append-only PostgreSQL ledger",
			"Private question media served through signed links that expire in five minutes",
			"Interface in Egyptian Arabic, English and Franco, with right-to-left support",
		],
		coreFunctionality: [
			{
				title: "Rooms and live play",
				points: [
					"Players join with a six-digit code, no account needed, up to six people per game including the host.",
					"The host picks six categories, opens questions, runs the timer and awards the points.",
					"Refreshing or losing the connection restores the same seat, and the host can continue from another device.",
				],
			},
			{
				title: "Many kinds of questions",
				points: [
					"Text, image and audio questions, plus blur and zoom hints, clue cards, memory rounds and charades.",
					"Charades cards open privately on the actor's phone through a QR code.",
					"Staff can define new question formats from the dashboard as data, without a new release.",
				],
			},
			{
				title: "Tokens and shop",
				points: [
					"One token starts one complete game, and tokens never expire.",
					"Supports bundles, gifts, promo codes and free campaigns.",
					"Paymob checkout is integrated and tested in the sandbox ahead of launch.",
				],
			},
			{
				title: "Staff dashboard",
				points: [
					"AdminJS dashboard for categories, question packs, players, promotions and support messages.",
					"Editor, Admin and Super Admin roles with separate permissions.",
					"Every staff change is recorded in an audit log in the same transaction.",
				],
			},
		],
		imageGroups: {
			uiScreenshots: [
				{
					src: `${base}/imgs/Sahsah/001_home.webp`,
					title: "Home Page",
					caption:
						"Start a game or join one with a code. The beta notice shows the grand opening date.",
				},
				{
					src: `${base}/imgs/Sahsah/002_home_arabic.webp`,
					title: "Home Page in Arabic",
					caption:
						"The default Egyptian Arabic experience, with the whole layout mirrored for right-to-left reading.",
				},
				{
					src: `${base}/imgs/Sahsah/003_how_to_play.webp`,
					title: "How to Play",
					caption:
						"The rules in short cards: taking turns, question values and how teams judge answers.",
				},
				{
					src: `${base}/imgs/Sahsah/004_join_room.webp`,
					title: "Join a Room",
					caption:
						"Guests type the six-digit code from the host's screen to take a seat.",
				},
				{
					src: `${base}/imgs/Sahsah/005_tokens.webp`,
					title: "Token Shop",
					caption: "One token pays for one full game.",
				},
			],
		},
		techStackByLayer: [
			{
				layer: "Game server",
				technologies: ["NestJS", "TypeScript", "REST", "WebSockets (ws)"],
				rationale:
					"Players change the game through REST commands, and WebSockets push the resulting view. Actions stay easy to retry and updates stay instant.",
			},
			{
				layer: "Website",
				technologies: ["Next.js", "React", "Tailwind CSS", "shadcn/ui", "Zustand"],
				rationale:
					"Server components by default, with client components only where the game needs interaction.",
			},
			{
				layer: "Data",
				technologies: ["PostgreSQL", "Drizzle ORM", "SQL triggers"],
				rationale:
					"Typed schemas for everyday queries, with database triggers guarding the rules that must never break, such as token balances.",
			},
			{
				layer: "Hosting and media",
				technologies: ["Cloudflare Workers", "Cloudflare R2", "Railway"],
				rationale:
					"The website runs at the edge, the API sits beside its database, and media goes straight from R2 to players without passing through the API.",
			},
			{
				layer: "Quality and delivery",
				technologies: ["Node test runner", "GitHub Actions", "OpenAPI", "ADRs"],
				rationale:
					"Tests run against disposable PostgreSQL databases, contracts are written down first, and major decisions are kept as architecture decision records.",
			},
		],
		systemDesign: [
			{
				module: "Host command pipeline",
				responsibility:
					"One path for every host action: locking, permission checks, version checks, the change itself and a receipt.",
				notes:
					"A retried request gets its original receipt back, so a slow network cannot apply the same action twice.",
			},
			{
				module: "Real-time gateway",
				responsibility:
					"Pushes the current view of the game to each player after a change is committed.",
				notes:
					"Hosts and viewers receive different views, so answers and audio links never reach a viewer's device early.",
			},
			{
				module: "Admission control",
				responsibility:
					"Protects running games when the server is under pressure.",
				notes:
					"New rooms, joins and game starts pause at 85% of capacity, while games already running continue.",
			},
			{
				module: "Token ledger",
				responsibility:
					"Records every token earned or spent as a permanent entry.",
				notes:
					"A PostgreSQL trigger updates the balance from the ledger. Direct balance edits are rejected.",
			},
		],
		dataFlow: [
			{
				step: "1. Open a room",
				description:
					"The host creates a room and shares its six-digit code. Guests join and choose a team.",
			},
			{
				step: "2. Start the game",
				description:
					"One token is spent and the chosen questions are copied into the game, so later edits never change a game in progress.",
			},
			{
				step: "3. Send a command",
				description:
					"The host opens a question or awards points. The server checks the host and the game version, then saves the change in one transaction.",
			},
			{
				step: "4. Update every screen",
				description:
					"An outbox entry saved with the change triggers a fresh view, which is pushed to each connected player.",
			},
			{
				step: "5. Finish",
				description:
					"The game ends after all 36 questions are resolved, and the room can stay together for another round.",
			},
		],
		engineeringChallenges: [
			{
				challenge: "Keeping a game correct when phones lose signal.",
				approach:
					"Gave each action its own key and stored a receipt in the same transaction as its effect.",
				outcome:
					"A retry recovers the original result instead of scoring or charging again.",
			},
			{
				challenge: "Stopping players from finding answers in the browser.",
				approach:
					"Built separate host and viewer views on the server, and kept question media in a private bucket behind short-lived signed links.",
				outcome:
					"A viewer's device only receives what that player is allowed to see at that moment.",
			},
			{
				challenge: "Handling a rush of new players without hurting current games.",
				approach:
					"Measured CPU, memory and application load, and required sustained pressure before pausing new entries.",
				outcome:
					"Newcomers are asked to wait briefly while active games keep playing.",
			},
		],
		codeSnippets: [
			{
				title: "Token balance owned by the ledger",
				file: "docs/database/postgresql-guards.sql",
				language: "sql",
				insight:
					"The balance can only move when a ledger row is inserted. Any direct update from application code is rejected by the database.",
				code: `CREATE FUNCTION sahsah_internal.guard_bank_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.token_balance <> 0 THEN
    RAISE EXCEPTION 'new accounts must start with zero tokens; insert a sourced ledger credit'
      USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'UPDATE' AND
     ROW(NEW.token_balance, NEW.token_balance_updated_at) IS DISTINCT FROM
     ROW(OLD.token_balance, OLD.token_balance_updated_at) AND pg_trigger_depth() < 2 THEN
    RAISE EXCEPTION 'token balance is owned by the ledger projection'
      USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;`,
			},
			{
				title: "Pausing new games under sustained load",
				file: "web_app/backend/src/gameplay/platform/admission.ts",
				language: "typescript",
				insight:
					"One busy second is not an overload. Admission closes only after three high samples in a row, and reopens after 30 healthy seconds.",
				code: `const load = Math.max(sample.api, sample.database, sample.application ?? 0);
if (load >= 0.85) {
  this.healthySince = 0;
  if (++this.overSamples >= OVERLOAD_SAMPLES) {
    this.closed = true;
    this.reason = "overloaded";
  }
  return;
}
this.overSamples = 0;
if (this.closed && this.reason === "unmonitored" && this.fresh(now)) {
  // Monitoring is back and the load is not high: nothing to wait out.
  this.closed = false;
} else if (load <= 0.75 && this.fresh(now)) {
  if (!this.healthySince) this.healthySince = now;
  if (now - this.healthySince >= 30000) this.closed = false;
} else this.healthySince = 0;`,
			},
		],
	},
};

// Every page is made once, when the site is built. So the code gets its colours here, and nobody
// has to download or run anything for them.
for (const [name, language] of Object.entries({ typescript, go, sql })) hljs.registerLanguage(name, language);
const inColour = ({ code, language, ...sample }) => ({ ...sample, code: hljs.highlight(code, { language }).value });

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
	const project = projectsData[params.slug];
	if (!project) error(404, "Not found");
	return { project: { ...project, codeSnippets: project.codeSnippets?.map(inColour) }, slug: params.slug };
}

/** @type {import('./$types').EntryGenerator} */
export function entries() {
	return Object.keys(projectsData).map((slug) => ({ slug }));
}

