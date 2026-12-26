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
		title: "QC evaluation engine: z-score classification and alerting",
		file: "apps/backend/src/qc-results/qc-results.service.ts",
		language: "typescript",
		insight:
			"Each measured value is normalized against lot statistics, converted into PASS/WARNING/FAIL, then escalated to section users for rapid incident handling.",
		code: `const zScore =
  (createQcResultDto.measuredValue - lot.mean) / lot.standardDeviation;

let status = QcStatus.PASS;
if (Math.abs(zScore) > 3) status = QcStatus.FAIL;
else if (Math.abs(zScore) > 2) status = QcStatus.WARNING;

const [result] = await this.qcResultsRepository.createQcResult(
  createQcResultDto,
  status,
  userId,
);

if (status === QcStatus.WARNING || status === QcStatus.FAIL) {
  const absZScore = Number(Math.abs(zScore).toFixed(2));
  const alertPriority =
    status === QcStatus.FAIL ? AlertPriority.HIGH : AlertPriority.MEDIUM;
  const ruleViolated =
    status === QcStatus.FAIL ? '1_3s (Violation)' : '1_2s (Warning)';

  await this.alertsService.createForUsers(
    {
      resultId: result.id,
      type: 'QC_DEVIATION',
      priority: alertPriority,
      message: \`QC result for lot \${lot.lotNumber} is \${status} (|Z|=\${absZScore}).\`,
      ruleViolated,
      suggestedSolution,
    },
    sectionUserIds,
  );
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
		title: "Quality Control (QC) Project",
		subtitle: "Enterprise Laboratory QC Monitoring and Alerting System",
		description:
			"Garma's graduation project, graded A+: a quality control platform that centralizes machine tracking, QC statistical validation, and role-scoped alert handling for laboratory teams.",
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
			"Build a reliable QC operations backbone where every test result is traceable, statistically interpreted, and escalated to the correct technical staff with minimal delay.",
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
					"QC result ingestion with server-side z-score classification (`PASS`, `WARNING`, `FAIL`).",
				],
			},
			{
				title: "Alerting and workflow closure",
				points: [
					"Automatic alert generation on statistical drift, with priority and rule metadata (`1_2s`, `1_3s`).",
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
				technologies: ["PostgreSQL", "Drizzle ORM", "Neon serverless driver"],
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
				module: "Auth module",
				responsibility:
					"Credential verification, JWT issuing, and request identity hydration via strategy guards.",
				notes:
					"`AuthService` + `JwtStrategy` + auth decorators/guards enforce authenticated request context.",
			},
			{
				module: "Users module",
				responsibility:
					"Staff lifecycle management, role filtering, section assignments, and safe profile responses.",
				notes:
					"Handles admin-only mutations and joins user-section relations for permission-aware workflows.",
			},
			{
				module: "Machines and QC tests modules",
				responsibility:
					"Machine inventory, machine-test linking, and validation that tests only bind to known devices.",
				notes:
					"Service guards against orphan QC tests by checking machine existence before creation.",
			},
			{
				module: "Control lots and QC results modules",
				responsibility:
					"Lot threshold modeling, result ingestion, statistical grading, and contextual result retrieval.",
				notes:
					"Result endpoints return enriched lot/test/machine context for faster investigation.",
			},
			{
				module: "Alerts module",
				responsibility:
					"Alert persistence, recipient fan-out, and user-level state transitions (seen/resolved).",
				notes:
					"`users_to_alerts` decouples alert creation from per-user acknowledgement lifecycle.",
			},
			{
				module: "Infrastructure and platform layer",
				responsibility:
					"Database wiring, environment config, global exception shaping, and OpenAPI exposure.",
				notes:
					"Global `ValidationPipe` and exception filter standardize response quality across modules.",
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
					"Service computes z-score and maps value into PASS/WARNING/FAIL thresholds.",
			},
			{
				step: "5. Alert generation and routing",
				description:
					"Warning/fail events produce alerts with severity, violated rule, and corrective recommendation, then assign recipients by section.",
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
					"Deployed on AWS EC2 with Docker Compose and sized for 450 users at the same time.",
				],
			},
			{
				title: "Operational impact",
				points: [
					"Faster anomaly detection by converting raw QC readings into severity-ranked actionable alerts.",
					"Cleaner technician workflow through section-aware routing and explicit alert lifecycle updates.",
					"Improved auditability with timestamps and resolution notes attached to every handled incident.",
				],
			},
			{
				title: "Engineering impact",
				points: [
					"Modular NestJS architecture that isolates controller contracts, domain logic, and data access responsibilities.",
					"Typed schema and DTO boundaries that reduce accidental contract drift between backend and frontend.",
					"Automated unit tests and CI hooks that protect critical QC and authentication logic from regressions.",
				],
			},
		],
		highlights: [
			"50% more throughput after the move from Node.js to Bun, with zero regressions",
			"JWT-secured API with role-based authorization and Argon2 password verification",
			"Statistical QC engine using z-score thresholds and automatic deviation alerting",
			"Section-aware alert fan-out with per-user seen/resolved tracking",
			"Modular NestJS + Drizzle architecture with explicit DTO and schema boundaries",
			"Swagger-documented API contracts and Jest-based service-level testing",
		],
	},
	redisgo: {
		title: "RedisGo",
		subtitle: "Redis Database Server Built from Scratch in Go",
		description:
			"A fully functional Redis-compatible in-memory database server implemented from the ground up in Go. Handles TCP connections, parses the RESP wire protocol, and supports strings with TTL expiry, linked lists with blocking pop semantics, and append-only streams with monotonic ID validation, all under concurrent access controlled by sync.RWMutex.",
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
			"Build a Redis-compatible server entirely from scratch to deeply understand TCP networking, binary protocol parsing (RESP), in-memory data structure design, and Go's concurrency primitives (goroutines, mutexes, and channels) without any external dependencies.",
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
				module: "TCP Server (cmd/main.go)",
				responsibility:
					"Process bootstrap, TCP listener binding, and connection accept loop dispatching each client to a dedicated goroutine.",
				notes:
					"A single shared *store.DB is created once in main() and passed to every connection handler, simulating Redis global keyspace semantics.",
			},
			{
				module: "Command Handler (internal/server/)",
				responsibility:
					"Per-connection request loop: read bytes, parse RESP, validate arity, route to command-specific handlers, write RESP responses.",
				notes:
					"Handlers are thin protocol adapters: they translate between wire format and store API calls, keeping business logic in the store package.",
			},
			{
				module: "RESP Parser (internal/resp/)",
				responsibility:
					"Converts raw RESP byte slices into typed command token slices with strict frame validation.",
				notes:
					"Table-driven unit tests cover valid commands, malformed frames, incomplete data, and edge cases to ensure parsing reliability.",
			},
			{
				module: "In-Memory Store (internal/store/)",
				responsibility:
					"Central keyspace managing string values (with TTL), linked lists (with BLPOP waiter queues), and append-only streams (with monotonic ID enforcement).",
				notes:
					"Co-locating list data and waiter channels enables atomic push/pop/waiter decisions under one lock, the key primitive that makes BLPOP reliable.",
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
			"About 8,000 operations a second on the default Redis port, 6379",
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
		subtitle: "Rescue. Adopt. Care. Mobile-First Pet Community Platform",
		description:
			"A mobile app for Egypt's pets, live on Google Play and the App Store since 2026. It covers emergency rescue reports, lost and found alerts, adoption and a marketplace in all 27 governorates, in Arabic and English. Garma built the backend as a freelancer for the company behind it. Built with NestJS (GraphQL Code-first), PostgreSQL with PostGIS for geospatial features, and a Flutter frontend.",
		year: "2026",
		liveLink: "https://join.pupzy.net",
		liveLabel: "Get the app",
		githubUrl: "https://github.com/GARMA-A/pupzy",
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
						"Favorites, urgent cases and pets to adopt, all sorted by how far away they are.",
				},
				{
					src: `${base}/imgs/pupzy/rescue.webp`,
					title: "Rescue calls",
					caption:
						"The closest emergencies come first. Hard photos stay blurred until somebody taps to see them.",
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
			"Redis",
			"Flutter"
		],
		mainIdea:
			"Create a social and emotional platform for pets that differentiates from traditional classifieds by integrating rescue/lost alerts, privacy-first adoptions, and engagement-driven marketplaces.",
		coreFunctionality: [
			{
				title: "Class Table Inheritance (CTI) Pattern",
				points: [
					"One base 'posts' table with four extension tables: rescue, lost, adoption, product.",
					"CTI keeps each type clean and allows type-specific CHECK constraints.",
					"Feed queries NEVER join extension tables, minimizing join costs for feed scrolling."
				]
			},
			{
				title: "Advanced Geospatial Queries",
				points: [
					"PostgreSQL with PostGIS extension (SRID=4326).",
					"Coordinates merged into the base 'posts' table for efficient proximity queries.",
					"Geospatial operations via ST_Distance and ST_DWithin."
				]
			},
			{
				title: "Engagement-Driven Ranking",
				points: [
					"No manual 'bump' mechanics. Uses effective_score with time decay.",
					"Views are buffered in Redis to handle high throughput and flushed by cron.",
					"Different decay formulas tailored for ADOPTION (saves/upvotes) vs PRODUCT (views)."
				]
			},
			{
				title: "Privacy-First Contact Flow",
				points: [
					"Exact coordinates never sent for ADOPTION/PRODUCT.",
					"Owner contact hidden until an adoption application is approved.",
					"WhatsApp deep-links generated at query time without storing unencrypted data."
				]
			}
		],
		techStackByLayer: [
			{
				layer: "API layer",
				technologies: ["NestJS", "GraphQL Code-first"],
				rationale: "Domain-Driven Design and Clean Architecture with SOLID principles enforced in resolvers and services."
			},
			{
				layer: "Persistence layer",
				technologies: ["PostgreSQL", "PostGIS", "Drizzle ORM", "AdminJS"],
				rationale: "Relational integrity, CTI modeling, and geospatial indexing for complex localized feeds."
			},
			{
				layer: "Caching & Buffering",
				technologies: ["Redis"],
				rationale: "Feed caching and view deduplication. Views are buffered and synced to the DB to save write costs."
			},
			{
				layer: "Frontend layer",
				technologies: ["Flutter", "Riverpod", "GraphQL Client"],
				rationale: "Clean Architecture on mobile, utilizing deep-links for Google Maps instead of a costly Maps SDK."
			}
		],
		systemDesign: [
			{
				module: "Class Table Inheritance (CTI)",
				responsibility: "Post management.",
				notes: "Feed queries only use the base posts table. Detail screens join specific extension tables to prevent huge sparse columns."
			},
			{
				module: "Redis View Tracker",
				responsibility: "Scale view counts.",
				notes: "Deduplicates views per-user/post/hour using Redis SET NX EX. Buffers counts and flushes to Postgres via cron every 2-3 mins."
			}
		],
		dataFlow: [
			{
				step: "1. View Tracking",
				description: "Flutter fires POST /view. Redis SET NX EX dedups. Redis INCR buffers. Cron flushes to DB."
			},
			{
				step: "2. Secure Contact",
				description: "Requester applies. Owner approves. Backend decrypts phone and returns wa.me/ link. Flutter opens URL."
			}
		],
		engineeringChallenges: [
			{
				challenge: "High write throughput for post views.",
				approach: "Buffered views in Redis and used cron jobs to apply bulk updates.",
				outcome: "Removed write bottlenecks from PostgreSQL on popular posts."
			},
			{
				challenge: "Complex feed schema with distinct fields (rescue vs market).",
				approach: "Implemented Class Table Inheritance and denormalized market_category to the base table.",
				outcome: "Feed queries remain single-table lookups, ensuring high performance."
			}
		],
	},
	sahsah: {
		title: "Sahsah (صحصح)",
		subtitle: "Real-Time Egyptian Trivia Game for Two Teams",
		description:
			"A live party trivia game in Egyptian Arabic, English and Franco. A host runs a 36-question board for two teams while everyone else follows on their own screen by entering a six-digit room code. I built the web platform: the Next.js website, the NestJS game server, the PostgreSQL design and the staff dashboard. A teammate leads the companion Flutter app, which is still in development.",
		year: "2026",
		githubUrl: "https://github.com/garma-a/Sahsah",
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
			"Bring the feel of a TV game show to a living room or a café: pick six categories, split into two teams, and let the server keep every screen in sync, protect the answers and never lose a game in progress.",
		highlights: [
			"Live in public beta at sa7sa7.cc",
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

