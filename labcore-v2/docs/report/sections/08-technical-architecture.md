# 5.8 Technical Architecture

This section describes the technical architecture of LabCore v2 as implemented in the repository: the layering and request lifecycle, the technology stack, the database design, the REST interface and the security and privacy measures. Version numbers are the ranges declared in the `package.json` files of the monorepo (`^` means "compatible with"); where the installed version in `node_modules` was checked it is stated explicitly.

## 5.8.1 Overall Architecture

![Figure 5.8-1: Layered architecture of LabCore v2](../../diagrams/png/architecture-layers.png)

LabCore is a three-tier web application (browser, application server, database) whose application server is internally layered. The layers and their rules of dependency are:

**Table 5.8-1:** Layers of the architecture

| Layer | Location | Responsibility | May depend on |
|---|---|---|---|
| Presentation | `apps/web` | React single-page application: pages, forms, role-dependent navigation and actions | REST API, `@labcore/shared` |
| API (interface) | `apps/api/src/app.ts`, `middleware/`, `routes/` | Middleware chain, thin controllers: parse request, call one service method, return DTO | services, shared package |
| Business | `services/`, `domain/`, `assignment/` | Use cases, transaction boundaries, state machines, eligibility policy, events, assignment strategy | repositories, shared package |
| Data access | `repositories/`, `db/pool.ts`, `mappers.ts` | All SQL, transaction helper, row-to-DTO mapping | PostgreSQL driver `pg` |
| Data | PostgreSQL 16 | Persistent storage, constraints, indexes, session store | – |
| Cross-cutting | `middleware/`, `errors.ts`, `config.ts`, `logger.ts` | Authentication, authorisation, validation, error handling, logging, configuration | – |

A layer calls only the layer directly below it; routes never execute SQL, and repositories never contain business rules. One deliberate simplification is that services and the middleware `requireAuth` import `pool` directly to run single-statement reads without opening a transaction.

### Request lifecycle

The sequence of processing for a request such as `POST /api/reservations/7/approve` is the following (file names in parentheses):

1. The browser sends the request with the session cookie `labcore.sid` to `/api`. In development mode the Vite dev server forwards it to the API on port 3000 (`apps/web/vite.config.ts`); in the Docker demonstration (`docker compose --profile full`) the browser talks to the `web` container (nginx, http://localhost:8080), which proxies `/api` to `api:3000` (`apps/web/nginx.conf`), so the browser always sees one origin.
2. Express passes the request through the global middleware: request logging (`pino-http`), `helmet()` security headers, `cors()` with the single allowed origin and credentials, `express.json({ limit: '100kb' })` and the session middleware, which loads the session from the table `user_sessions` (`app.ts`, `session.ts`).
3. The router `/api/reservations` is mounted behind `requireAuth`, which reads `req.session.userId`, loads the user from the database and rejects missing, unknown or deactivated users with 401 (`middleware/requireAuth.ts`).
4. In the route declaration `requireRole('staff', 'admin')` checks the role (403 otherwise) and, where applicable, `validate(schema, 'body' | 'query')` parses the input with the Zod schema from `@labcore/shared` and stores the parsed value in `res.locals` (400 otherwise).
5. The route handler calls the service method (`ReservationService.approve`), which opens a transaction, locks rows, asks the state machine for the transition, writes through the repositories, publishes domain events (audit rows) and commits.
6. The handler serialises the DTO as JSON. Any exception thrown anywhere in steps 3–5 (including rejected promises of async handlers, which Express 5 forwards automatically) reaches `errorHandler`, which produces the uniform error envelope. A request that matches no route is answered with 404 `NOT_FOUND` by `notFoundHandler`.

### Monorepo and the shared package

The repository is an npm-workspaces monorepo with three packages: `packages/shared` (`@labcore/shared`), `apps/api` (`@labcore/api`) and `apps/web` (`@labcore/web`). The shared package contains: the enumerations (`ROLES`, `EQUIPMENT_STATUSES`, `RESERVATION_STATUSES`, `TICKET_STATUSES`, `TICKET_PRIORITIES`), `BUSINESS_RULES` (maximum 3 active reservations, default loan 7 days, maximum loan 14 days), the transition tables, the DTO interfaces, the Zod request schemas and the label maps. Using one package for client and server has three consequences: (1) request validation is written once and runs on both sides (the browser for immediate feedback, the server as the authority); (2) a change of a DTO or an enumeration value is detected by the TypeScript compiler in both applications (`npm run typecheck` runs in all workspaces); (3) the report, the code and the diagrams share one vocabulary. The server never trusts the client-side validation; `validate` re-parses every body and query.

## 5.8.2 Technology Stack and Rationale

**Table 5.8-2:** Technology stack

| Layer | Technology (version from `package.json`) | Reason for choice | Alternative considered |
|---|---|---|---|
| Runtime | Node.js ≥ 22 (`engines` in root `package.json`) | One language (TypeScript) for client, server and shared code; long-term-support release; native ES modules | Java/Spring Boot (heavier toolchain, two languages with a JS front end); Python/Flask, used in the v1 prototype (no shared types with the front end) |
| Language | TypeScript ^5.9.3 (strict) | Static types for DTOs and enumerations catch contract mismatches at compile time | Plain JavaScript (no compile-time contract) |
| Web framework | Express ^5.3.0 (installed 5.3.0) | Minimal, widely taught, middleware model maps directly to the Chain of Responsibility; version 5 handles rejected promises in async handlers | Fastify, NestJS (more structure than a one-term student project needs) |
| Database | PostgreSQL 16 (`postgres:16-alpine`) | ACID transactions, row-level locks, partial unique indexes, JSONB, native enum types: all used by the design | SQLite (v1 prototype; file-based, single-writer database that is not suited to concurrent multi-user access with row locks), MySQL (no partial indexes) |
| DB driver | `pg` ^8.23.1 | Direct, parameterised SQL; transaction control through a pooled client | ORM (Prisma, TypeORM): hides locking and partial-index behaviour that the project wants to demonstrate |
| Validation | Zod ^3.25.76 | One schema yields runtime validation and the TypeScript type (`z.infer`); shared by both apps | Joi, Yup (no first-class TypeScript inference) |
| Password hashing | `bcryptjs` ^3.0.3, cost 12 | Adaptive, salted hash; pure JavaScript, no native build step on student machines | `bcrypt` (native), Argon2 (stronger but needs native module) |
| Sessions | `express-session` ^1.19.0 + `connect-pg-simple` ^10.0.0 | Server-side sessions can be revoked immediately; the store reuses the existing PostgreSQL database | JWT in local storage (not revocable, exposed to XSS), Redis (an additional service) |
| HTTP hardening | `helmet` ^8.3.0, `cors` ^2.8.6, `express-rate-limit` ^8.7.5 | Standard, maintained middleware for headers, origin policy and brute-force protection | Hand-written headers |
| Logging | `pino` ^10.4.0, `pino-http` ^11.0.0 | Structured JSON logs with low overhead | `console.log`, Winston |
| Dev runner | `tsx` ^4.23.15 | Runs TypeScript directly; no build step for the API | `ts-node`, compile with `tsc` |
| Front end | React ^19.3.1, React Router ^7.18.7, TanStack Query ^5.108.4, React Hook Form ^7.92.0 with `@hookform/resolvers` ^5.9.2, Tailwind CSS ^4.3.5, `lucide-react`, `sonner`, `date-fns` | Component model suits role-dependent UIs; TanStack Query handles caching and invalidation after mutations; React Hook Form with the shared Zod schemas avoids duplicate validation code | Vue, Angular; server-rendered templates as in v1 (less interactive) |
| Build tool | Vite ^8.4.0 with `@vitejs/plugin-react` | Fast dev server with a proxy to `/api` | Webpack, Create React App (deprecated) |
| Testing | Vitest ^5.1.2, Supertest ^7.3.2 against a real PostgreSQL test database (`labcore_test`); Playwright ^1.65.1 for end-to-end tests | Tests exercise the real SQL, locks and constraints rather than mocks | Jest with in-memory database (would not reproduce the concurrency behaviour) |
| Containerisation and serving | Docker Compose with a `full` profile (`db`, `api`, `web`), images `postgres:16-alpine`, `node:22-alpine`, `nginx:1.27-alpine` | Reproducible database in development; the whole system starts with one command for the demonstration (nginx serves the Vite build and proxies `/api`) | Native PostgreSQL / Node installs; Kubernetes (out of scope) |

The choice of React for the client and a typed REST API is consistent with browser/server (B/S) architectures of laboratory reservation systems described in the literature [@wang2019].

## 5.8.3 Data Model and Database Design

![Figure 5.8-2: Entity-relationship diagram](../../diagrams/png/er-diagram.png)

The schema is defined in one migration, `apps/api/db/migrations/001_init.sql` (PostgreSQL 16). Migrations are applied by `db/migrate.ts`: it creates the bookkeeping table `schema_migrations (filename, applied_at)`, reads `db/migrations/*.sql` in file-name order, skips files already recorded and runs each remaining file together with its bookkeeping insert in one transaction (`withTransaction`). Running `npm run db:migrate` twice is therefore harmless. Demo data is loaded by `db/seed.ts` (`npm run db:seed`), which is idempotent (it does nothing if users already exist; `npm run db:reset` truncates first) and creates six demo users, twelve equipment items and a history of reservations and tickets with matching audit rows.

### Enumerated types

PostgreSQL native enum types restrict the permitted values in the database itself, in addition to the Zod validation in the application: `user_role` (student, staff, technician, admin), `equipment_status` (available, reserved, checked_out, under_maintenance, retired), `reservation_status` (pending, approved, rejected, cancelled, returned_ok, returned_faulty), `ticket_status` (open, in_progress, resolved) and `ticket_priority` (low, medium, high). They mirror the arrays in `packages/shared/src/index.ts` one-to-one.

### Tables

**Table 5.8-3:** Tables of the schema

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `users` | Accounts of all roles | `id SERIAL PK`; `email TEXT NOT NULL UNIQUE`; `password_hash TEXT NOT NULL`; `role user_role NOT NULL`; `student_no TEXT UNIQUE` (nullable, only students); `is_active BOOLEAN NOT NULL DEFAULT TRUE`; `created_at TIMESTAMPTZ DEFAULT now()` |
| `equipment` | Lab equipment items | `id SERIAL PK`; `asset_code TEXT NOT NULL UNIQUE`; `name`, `category`, `lab_location` `NOT NULL`; `description` nullable; `status equipment_status NOT NULL DEFAULT 'available'`; `created_at`, `updated_at` |
| `reservations` | Loan requests and their lifecycle | `id SERIAL PK`; `user_id → users NOT NULL`; `equipment_id → equipment NOT NULL`; `purpose NOT NULL`; `status reservation_status NOT NULL DEFAULT 'pending'`; `due_at TIMESTAMPTZ NOT NULL`; `decided_by → users`, `decided_at`, `decision_note`; `checked_out_at`, `returned_at`; `received_by → users`; `created_at` |
| `fault_tickets` | Fault tickets created by faulty returns | `id SERIAL PK`; `equipment_id → equipment NOT NULL`; `reservation_id → reservations` (nullable); `reported_by → users NOT NULL`; `assigned_to → users` (nullable); `issue_description NOT NULL`; `priority ticket_priority NOT NULL DEFAULT 'medium'`; `status ticket_status NOT NULL DEFAULT 'open'`; `resolution_note`; `created_at`, `started_at`, `resolved_at` |
| `audit_logs` | Append-only audit trail | `id BIGSERIAL PK`; `actor_id → users` (nullable); `entity TEXT NOT NULL`; `entity_id INT NOT NULL`; `action TEXT NOT NULL`; `from_status`, `to_status` (TEXT); `details JSONB`; `created_at` |
| `user_sessions` | Server-side sessions (library table) | `sid VARCHAR PK`; `sess JSON NOT NULL`; `expire TIMESTAMP(6) NOT NULL` |
| `schema_migrations` | Applied migration files (created by `migrate.ts`, not by the migration) | `filename TEXT PK`; `applied_at TIMESTAMPTZ` |

Relationships (all foreign keys are declared with `REFERENCES`, no `ON DELETE` action, i.e. the default `NO ACTION`): a user has many reservations (`user_id`), decides reservations (`decided_by`) and receives returns (`received_by`); an equipment item has many reservations and many tickets; a reservation has zero or more tickets (`fault_tickets.reservation_id`); a user reports (`reported_by`) and is assigned (`assigned_to`) tickets; a user is the actor (`actor_id`) of audit rows. The `audit_logs` table deliberately has no foreign key on `(entity, entity_id)` because that pair points to one of four different tables; the integrity of this reference is guaranteed by the application, which writes it only through `AuditLogSubscriber`. Because the foreign keys use `NO ACTION`, a user or equipment row that is referenced cannot be deleted; the application never deletes rows (users are deactivated, equipment is retired).

### Concurrency control: the partial unique index

```sql
CREATE UNIQUE INDEX uq_active_reservation_per_equipment
    ON reservations(equipment_id)
    WHERE status IN ('pending', 'approved');
```

This index states the invariant "an equipment item has at most one active reservation" and lets the database enforce it. Rows in terminal statuses (rejected, cancelled, returned_*) are not part of the index, so the same item can be reserved again after a return. The application checks availability first (rule C1) for a friendly error message, but the index is the last line of defence against a race condition between two concurrent transactions: the loser receives SQLSTATE 23505, which `isUniqueViolation` in `db/pgErrors.ts` recognises and `ReservationService.create` translates to HTTP 409. Additional protection against races comes from `SELECT … FOR UPDATE` row locks on users, equipment, reservations and tickets, and from a transaction-scoped advisory lock for technician selection (Section 5.7.2).

### Other indexes

**Table 5.8-4:** Indexes

| Index | Table (columns) | Purpose |
|---|---|---|
| primary keys, `UNIQUE` constraints (`email`, `student_no`, `asset_code`) | users, equipment | Implicit unique indexes: login lookup by e-mail, duplicate prevention |
| `uq_active_reservation_per_equipment` (partial, unique) | reservations (`equipment_id`) where status in (pending, approved) | Concurrency invariant, see above |
| `idx_reservations_user` | reservations (`user_id`) | "My reservations", per-student counts of active and overdue loans |
| `idx_reservations_status` | reservations (`status`) | Desk tabs (pending, checked out, overdue), dashboard counts |
| `idx_tickets_status` | fault_tickets (`status`) | Ticket list filters, workload count of the assignment query |
| `idx_tickets_assigned_to` | fault_tickets (`assigned_to`) | "Assigned to me" filter, least-loaded technician query |
| `idx_audit_entity` | audit_logs (`entity`, `entity_id`) | History of one entity |
| `idx_user_sessions_expire` | user_sessions (`expire`) | Pruning of expired sessions |

No index exists on `fault_tickets.equipment_id` or `reservations.equipment_id` (apart from the partial index); at the expected data volume of one laboratory (hundreds of rows) a sequential scan is adequate. This should be revisited if the system were scaled.

### Normalisation

First normal form: every column holds an atomic value; there are no repeating groups (the several reservations of a user are rows of `reservations`, not columns of `users`). The only structured column, `audit_logs.details JSONB`, is not a domain attribute that is queried relationally; it is a deliberate document-style payload (see below).

Second normal form: all tables have a single-column surrogate primary key, so no partial dependency on part of a composite key is possible.

Third normal form: in every table each non-key attribute depends on the key, the whole key and nothing but the key. User attributes (`full_name`, `email`, `role`) are stored only in `users`; reservations and tickets reference users by `id` and obtain names by join (`DETAIL_SELECT` in the repositories) instead of copying them. Equipment attributes are stored once in `equipment`. The schema therefore has no transitive dependency such as "reservation → user → e-mail". Derived data is not stored: `isOverdue` is computed from `status` and `due_at`; the dashboard counters are computed by `COUNT(*) FILTER (…)` queries.

Two conscious deviations are documented for transparency. (1) `equipment.status` is functionally determined by the active reservation and ticket of the item, so it is redundant. It is kept because it allows constant-time availability queries, it is changed only together with the reservation or ticket in the same transaction, and it is the quantity rule C1 locks and checks. (2) `equipment.category` and `lab_location` are free-text columns repeated across rows; they do not violate 3NF (no non-key attribute determines another), but a lookup table would avoid inconsistent spellings. This was rejected for the project scope (12 items, four laboratories).

### `audit_logs` and JSONB

Each domain event produces one row: who (`actor_id`), which entity (`entity`, `entity_id`), what happened (`action`, equal to the event type such as `ReservationApproved`), the status change (`from_status`, `to_status`) and event-specific facts in `details`. The payload differs by event (for example `{ "reason": "…" }` for a rejection, `{ "technicianId": 4, "automatic": true }` for an automatic assignment, `{ "role": { "from": …, "to": … } }` for a user update), which would otherwise need many sparse columns. JSONB stores this variable part without schema changes and remains queryable. The statuses are plain `TEXT` because the table records transitions of four different entities with different enumerations. Rows are only inserted (`AuditLogRepository.insert`) and read (`list`); no code path updates or deletes them. The database itself does not enforce immutability (no trigger or revoked privilege), which is listed as a limitation in Section 5.8.5.

### `user_sessions`

The session table has the exact structure expected by `connect-pg-simple` and is created by the migration (`createTableIfMissing: false` in `session.ts`) so that the schema is entirely under version control. The `sess` column holds the session data `{ cookie, userId, role }`; no password or personal profile is stored in it. Expired sessions are deleted every 15 minutes by the store (`pruneSessionInterval: 15 * 60` seconds, disabled in test mode).

## 5.8.4 API and Interface Design

### Principles

The interface is a resource-oriented REST API under the prefix `/api`, using JSON in camelCase and ISO-8601 timestamps in DTOs. Collections and entities are nouns (`/equipment`, `/reservations`, `/tickets`, `/users`, `/audit-logs`), the HTTP method expresses the operation (GET reads, POST creates, PATCH partially updates), and the status codes carry the outcome (200, 201, 204, 400, 401, 403, 404, 409, 429, 500). State-transition commands that are not plain CRUD are modelled as sub-resource actions with POST (`/reservations/:id/approve`, `/tickets/:id/resolve`), because each corresponds to one state-machine transition with its own authorisation and side effects. The API is stateless apart from the session cookie `labcore.sid`. No API versioning prefix is used (a single client in the same repository).

Every request is validated in the middleware `validate(schema, 'body' | 'query')` with the Zod schemas of `@labcore/shared` (for example `createReservationSchema`, `returnReservationSchema`); numeric path parameters are parsed by `idParam` (positive integer, otherwise 400). Coercion and defaults are applied by the schema (`z.coerce.number()`, `page` default 1, `pageSize` default 20).

### Pagination

List endpoints for equipment, reservations, tickets and audit logs accept `page` (integer ≥ 1, default 1) and `pageSize` (1–100, default 20) and return `{ "items": [...], "total": n, "page": p, "pageSize": s }` (`Paginated<T>`). The repositories run a `COUNT(*)` with the same filters and then `LIMIT/OFFSET`; `total` is the count of all matching rows. The sort orders are fixed in SQL: equipment by `asset_code`; reservations by newest first; tickets by status (open, in progress, resolved), then priority (high to low), then newest; audit logs newest first. `GET /users` returns `{ items }` without pagination because the user base is small.

### Error envelope

Every non-successful response has the form `{ "error": { "code": "...", "message": "...", "details": ... } }` (`ApiErrorBody`). `details` is present for validation errors (Zod's `flatten()` result with `fieldErrors` and `formErrors`) and absent otherwise. For unexpected exceptions the response is the generic `{ "error": { "code": "INTERNAL", "message": "Internal server error" } }`; the cause is written to the server log only. Malformed JSON bodies and bodies larger than 100 kB produce 400 `VALIDATION_ERROR`.

**Table 5.8-5:** Error codes

| HTTP | `code` | Typical cause |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Schema violation, bad path id, due date outside the allowed window (rule C4), malformed JSON |
| 401 | `UNAUTHENTICATED` | No session, deactivated account, wrong credentials |
| 403 | `FORBIDDEN` | Role not permitted; student cancelling someone else's reservation; technician acting on another technician's ticket |
| 404 | `NOT_FOUND` | Unknown id or unknown route |
| 409 | `CONFLICT` | Rules C1–C3, illegal state transition, duplicate asset code or e-mail, retiring non-available equipment, race lost on the partial unique index |
| 429 | `RATE_LIMITED` | More than 10 login attempts in 15 minutes per IP |
| 500 | `INTERNAL` | Unhandled exception |

### Resource table

All paths are relative to `/api`. Unless stated, every endpoint other than `/health`, `/auth/login` and `/auth/logout` requires a valid session (401 otherwise); endpoints with a role restriction answer 403 for other roles; endpoints with a body or query answer 400 for invalid input. These common codes are not repeated in the last column.

**Table 5.8-6:** REST endpoints (verified against `apps/api/src/routes/*.ts`)

| Method | Path | Roles | Request | Success response | Further status codes |
|---|---|---|---|---|---|
| GET | `/health` | public | – | 200 `{ status: "ok" }` | – |
| POST | `/auth/login` | public, rate-limited | body `loginSchema` (`email`, `password`) | 200 `{ user: UserDTO }`, sets cookie | 401 invalid credentials, 429 |
| POST | `/auth/logout` | any (no session required) | – | 204, session destroyed, cookie cleared | – |
| GET | `/auth/me` | any authenticated | – | 200 `{ user: UserDTO }` | – |
| GET | `/dashboard/stats` | any authenticated | – | 200 `DashboardStatsDTO` | – |
| GET | `/equipment` | any authenticated | query `equipmentQuerySchema`: `q`, `status`, `category`, `page`, `pageSize` | 200 `Paginated<EquipmentDTO>` | – |
| GET | `/equipment/categories` | any authenticated | – | 200 `{ categories: string[] }` | – |
| GET | `/equipment/:id` | any authenticated | – | 200 `EquipmentDetailDTO` (students see only their own reservations in it) | 404 |
| POST | `/equipment` | staff, admin | body `createEquipmentSchema` | 201 `EquipmentDTO` | 409 duplicate `assetCode` |
| PATCH | `/equipment/:id` | staff, admin | body `updateEquipmentSchema` (at least one field) | 200 `EquipmentDTO` | 404, 409 duplicate code |
| POST | `/equipment/:id/retire` | staff, admin | – | 200 `EquipmentDTO` | 404, 409 not `available` |
| GET | `/reservations` | any authenticated (students: own only) | query `reservationQuerySchema`: `status`, `view` (all, active, overdue, history), `page`, `pageSize` | 200 `Paginated<ReservationDTO>` | – |
| POST | `/reservations` | student | body `createReservationSchema`: `equipmentId`, `purpose`, optional `dueAt` | 201 `ReservationDTO` | 400 (C4), 409 (C1, C2, C3, race) |
| POST | `/reservations/:id/cancel` | student (owner only) | – | 200 `ReservationDTO` | 403 not owner, 404, 409 not pending |
| POST | `/reservations/:id/approve` | staff, admin | – | 200 `ReservationDTO` | 404, 409 not pending |
| POST | `/reservations/:id/reject` | staff, admin | body `rejectReservationSchema` (`reason`) | 200 `ReservationDTO` | 404, 409 not pending |
| POST | `/reservations/:id/return` | staff, admin | body `returnReservationSchema`: `{condition:"ok"}` or `{condition:"faulty", issueDescription, priority?}` | 200 `{ reservation, ticket }` (`ticket` is `null` for `ok`) | 404, 409 not approved |
| GET | `/tickets` | staff, technician, admin | query `ticketQuerySchema`: `status`, `priority`, `assignedTo` (`me` or id), `page`, `pageSize` | 200 `Paginated<FaultTicketDTO>` | – |
| GET | `/tickets/:id` | staff, technician, admin | – | 200 `FaultTicketDTO` | 404 |
| POST | `/tickets/:id/assign` | staff, admin | body `assignTicketSchema` (`technicianId`) | 200 `FaultTicketDTO` | 404 ticket or technician, 409 target not an active technician or ticket resolved |
| POST | `/tickets/:id/start` | technician | – | 200 `FaultTicketDTO` | 403 assigned to another technician, 404, 409 not open |
| POST | `/tickets/:id/resolve` | technician (assignee) | body `resolveTicketSchema` (`resolutionNote`) | 200 `FaultTicketDTO` | 403 not assignee, 404, 409 not in progress |
| GET | `/users` | staff, admin | query `userQuerySchema` (`role`) | 200 `{ items: UserDTO[] }` | – |
| POST | `/users` | admin | body `createUserSchema` | 201 `UserDTO` | 409 duplicate e-mail or student number |
| PATCH | `/users/:id` | admin | body `updateUserSchema` (`role`, `isActive`) | 200 `UserDTO` | 404, 409 own account |
| GET | `/audit-logs` | staff, admin | query `auditQuerySchema`: `entity`, `entityId`, `page`, `pageSize` | 200 `Paginated<AuditLogDTO>` | – |

### Example: faulty return

The following request and response are illustrative (the identifiers and timestamps are examples; the structure is the real `ReservationDTO` / `FaultTicketDTO` of `@labcore/shared`).

Request: `POST /api/reservations/6/return` with the session cookie of a staff member.

```json
{
  "condition": "faulty",
  "issueDescription": "Fan makes a grinding noise and the nozzle does not heat up.",
  "priority": "high"
}
```

Response: `200 OK`.

```json
{
  "reservation": {
    "id": 6,
    "status": "returned_faulty",
    "purpose": "Printing enclosure parts for the capstone project",
    "dueAt": "2026-11-26T09:00:00.000Z",
    "createdAt": "2026-11-19T08:12:44.000Z",
    "decidedAt": "2026-11-19T09:01:10.000Z",
    "decisionNote": null,
    "checkedOutAt": "2026-11-19T09:01:10.000Z",
    "returnedAt": "2026-11-27T10:30:02.000Z",
    "isOverdue": false,
    "user": { "id": 2, "fullName": "Zeynep Arslan", "email": "student2@labcore.test", "studentNo": "2309110002" },
    "equipment": { "id": 8, "assetCode": "LAB-108", "name": "Prusa MK4S 3D Printer", "labLocation": "C-Block Digital Design Lab" },
    "decidedBy": { "id": 3, "fullName": "Ayşe Yılmaz" }
  },
  "ticket": {
    "id": 3,
    "status": "open",
    "priority": "high",
    "issueDescription": "Fan makes a grinding noise and the nozzle does not heat up.",
    "resolutionNote": null,
    "createdAt": "2026-11-27T10:30:02.000Z",
    "startedAt": null,
    "resolvedAt": null,
    "reservationId": 6,
    "equipment": { "id": 8, "assetCode": "LAB-108", "name": "Prusa MK4S 3D Printer", "labLocation": "C-Block Digital Design Lab" },
    "reportedBy": { "id": 3, "fullName": "Ayşe Yılmaz" },
    "assignedTo": { "id": 5, "fullName": "Can Öztürk" }
  }
}
```

The same request repeated for the already returned reservation yields:

```json
{ "error": { "code": "CONFLICT", "message": "Cannot return faulty a reservation that is returned faulty" } }
```

(The message text is produced by `ReservationStateMachine.transition` and is the literal output of its template.) A request with `{ "condition": "faulty" }` and no description yields 400 `VALIDATION_ERROR` with `details.fieldErrors.issueDescription`.

## 5.8.5 Security and Data Privacy (KVKK)

### Security controls

**Authentication.** Passwords are hashed with bcrypt at cost factor 12 (`bcryptjs`; constant `BCRYPT_COST = 12` in `services/UserService.ts`, used for new users and for the seed data). `AuthService.login` always performs a bcrypt comparison, using a pre-computed dummy hash when the e-mail is unknown, and answers every failure (unknown e-mail, wrong password, deactivated account) with the same message "Invalid e-mail or password"; neither the content nor the response time reveals which e-mails exist. The password policy enforced when an administrator creates a user is a minimum length of 8 characters (`createUserSchema`).

**Sessions.** After a successful login the route calls `req.session.regenerate` (a new session identifier, which prevents session fixation) and stores `userId` and `role`. Sessions are kept server-side in `user_sessions`; the cookie `labcore.sid` contains only the signed identifier. Cookie attributes (`session.ts`): `httpOnly: true` (not readable by JavaScript), `sameSite: 'lax'`, `secure: config.cookieSecure` (the environment variable `COOKIE_SECURE`; it defaults to true when `NODE_ENV=production`, and the local HTTP demonstration in `docker-compose.yml` sets it to false), `maxAge` of 8 hours. `saveUninitialized: false` avoids creating sessions for anonymous visitors. Logout destroys the server-side session and clears the cookie. Because `requireAuth` reloads the user from the database on every request, deactivating a user or changing a role takes effect with the very next request even if the session is still valid.

**Authorisation (RBAC).** Role-based access control [@sandhu1996; @ferraiolo2001] is implemented in two steps. First, the middleware `requireRole(...)` restricts each route to a set of roles (Table 5.8-6). Second, per-object rules are enforced in the services where the role alone is not sufficient: students see only their own reservations (`ReservationService.list` adds `userId` for students, `EquipmentService.getDetail` filters the history); a student can cancel only his or her own reservation (403 otherwise); a technician can start only an unassigned ticket or one assigned to him or her, and resolve only a ticket assigned to him or her; an administrator cannot demote or deactivate his or her own account. The state machines additionally check the role for each action (`RESERVATION_ACTION_ROLES`, `TICKET_ACTION_ROLES`). The front end hides actions that the role may not perform, but this is a convenience only; the server enforces every rule. Note that `GET /tickets/:id` is readable for every ticket by any staff, technician or admin account.

**Brute-force protection.** `POST /auth/login` is limited by `express-rate-limit` to 10 requests per 15-minute window per client IP (`routes/auth.routes.ts`); further attempts are answered with 429 `RATE_LIMITED`. The limiter is disabled when `NODE_ENV=test`. No other route is rate-limited.

**HTTP hardening.** `helmet()` with its default configuration sets the standard security headers (for example `X-Content-Type-Options`, `Strict-Transport-Security`, `X-Frame-Options`, a default `Content-Security-Policy`); the `X-Powered-By` header is disabled; JSON bodies are limited to 100 kB. CORS allows exactly one origin (`CORS_ORIGIN`, default `http://localhost:5173`) with credentials; there is no wildcard origin.

**Injection and input validation.** All SQL statements use bound parameters (`$1`, `$2`, …). Dynamic filters are assembled with the helper `Filters`, which inserts only placeholders; the `LIKE` search term is escaped with `escapeLike` so that `%` and `_` are matched literally; `LIMIT` and `OFFSET` are also bound parameters. No SQL string contains user input. Inputs are validated by Zod schemas with length limits (for example purpose ≤ 300 characters, issue description ≤ 1000) and enumerations. React escapes rendered text by default, which mitigates stored cross-site scripting.

**Cross-site request forgery.** There is no anti-CSRF token. The mitigation is the combination of `SameSite=Lax` on the session cookie (the browser does not send it on cross-site POST requests), the restrictive CORS policy and the fact that state-changing endpoints accept only JSON bodies parsed by `express.json`. This is adequate for the local scope; a token or `SameSite=Strict` is listed under future work.

**Audit trail.** Every state change of reservations, equipment, tickets and users is recorded in `audit_logs` in the same transaction as the change, together with the actor. The log can be read by staff and administrators (`GET /audit-logs`). Request logs (method, path, status) are written by `pino-http`. Failed logins are visible in the request log as 401 responses, but they are not written to `audit_logs`.

**Error messages.** The error handler returns controlled messages for expected errors and a generic message for unexpected ones, never a stack trace or SQL text; the stack is logged on the server. The login message does not distinguish between unknown user and wrong password. A student requesting a non-existent equipment id for a reservation receives the same message as for unavailable equipment ("Equipment is not available").

**Table 5.8-7:** Mapping to OWASP Top 10:2021 [@owasp2021]

| OWASP category | Relevant measure in LabCore | Residual risk / note |
|---|---|---|
| A01 Broken Access Control | `requireAuth` on all routers except health and login; `requireRole` per route; per-object checks (own reservations, assignee, self-demotion); role check inside state machines; server-side enforcement independent of the UI | `GET /tickets/:id` is open to all staff-side roles by design |
| A02 Cryptographic Failures | bcrypt cost 12; password hashes never returned in DTOs (`toUserDTO` omits them); `secure` session cookie (`COOKIE_SECURE`, default true when `NODE_ENV=production`) | No TLS in the local deployment, so the demonstration sets `COOKIE_SECURE=false`; transport encryption to be provided by a reverse proxy (see limitations) |
| A03 Injection | Parameterised SQL everywhere; `escapeLike`; Zod validation; no dynamic SQL from user input | – |
| A04 Insecure Design | Rules in a decision table and state machines; transactions and locking for the critical workflow; partial unique index as a safety net; threat consideration of enumeration and fixation | No formal threat model document |
| A05 Security Misconfiguration | `helmet` defaults, `X-Powered-By` off, CORS whitelist, secrets from environment variables, `.env` excluded by `.gitignore`; with `NODE_ENV=production` the API refuses to start without a non-default `SESSION_SECRET` (`config.ts`) | The compose file ships a local demo secret as default (overridable through the environment); it must be replaced in any real deployment |
| A06 Vulnerable and Outdated Components | Current major versions of all dependencies, locked by `package-lock.json` | No automated dependency scanning (`npm audit` or similar) in the project pipeline |
| A07 Identification and Authentication Failures | Rate-limited login, uniform error message, bcrypt comparison against a dummy hash for unknown e-mails, session regeneration, server-side revocable sessions, 8-hour lifetime | No multi-factor authentication; no account lockout beyond the IP-based limiter; no password-complexity rules beyond length 8 |
| A08 Software and Data Integrity Failures | Version-controlled migrations applied once; shared schemas guarantee identical validation; lock file | No signed builds or CI integrity checks |
| A09 Security Logging and Monitoring Failures | Audit trail of all state changes, structured request logs | No alerting or log shipping; audit rows are not tamper-proof at database level |
| A10 Server-Side Request Forgery | The server performs no outbound HTTP requests on behalf of users | Not applicable |

### Data privacy and KVKK

LabCore processes personal data of students and staff of the university. In Turkey this processing is governed by the Law on the Protection of Personal Data No. 6698 (KVKK) [@kvkk2016]. The following analysis states how the implemented system relates to the Law. It is a technical self-assessment by the project team, not a legal opinion.

**Personal data inventory.**

**Table 5.8-8:** Personal data processed by LabCore

| Data | Table / column | Data subject | Purpose | Visible to |
|---|---|---|---|---|
| Full name | `users.full_name` | all users | Identification of borrower, reviewer, technician in the workflow | all authenticated roles (as part of reservation and ticket DTOs); user list: staff, admin |
| E-mail address | `users.email` | all users | Login identifier, contact | staff and admin (user list); all non-student roles (reservation DTO of a borrower) |
| Student number | `users.student_no` | students | Identification of the borrower at the equipment desk | all non-student roles (reservation DTOs returned by `GET /reservations`); the student themself |
| Password hash | `users.password_hash` | all users | Authentication | nobody (never exposed by the API) |
| Role, active flag | `users.role`, `users.is_active` | all users | Authorisation | staff, admin |
| Loan history and stated purpose | `reservations` (`purpose` is free text) | students | Operating the loan process, overdue enforcement | the student (own), staff, admin |
| Actor of each change | `audit_logs.actor_id`, `details` | all users | Accountability | staff, admin |
| Session data | `user_sessions.sess` (`userId`, `role`) | authenticated users | Keeping the login | server only |
| Request logs | server log (`pino-http`): method, URL, status, response time | all users | Operation and error diagnosis | operator of the server |

No special categories of personal data (such as health data or biometric data) and no data of minors or of persons outside the university are collected. The free-text field `purpose` could contain personal data if a student enters it; the system does not inspect its content.

**Principles of the Law applied to the design.** KVKK Article 4 requires that personal data be processed lawfully, accurately, for specified and legitimate purposes, in connection with those purposes and for no longer than necessary [@kvkk2016]. The implementation supports this as follows:

- *Purpose limitation.* Each data item in Table 5.8-8 is used only for the lending and fault-management process; there is no analytics, marketing use or export to third parties. The dashboard shows aggregated numbers, and the "most faulty equipment" report concerns devices, not persons.
- *Data minimisation.* Only name, e-mail, student number and role are stored; there are no phone numbers, addresses or national identity numbers. Password hashes, not passwords, are stored.
- *Accuracy.* Role and activation status can be corrected by an administrator (`PATCH /users/:id`).
- *Access by role (need to know).* The DTOs and routes limit what each role sees (Table 5.8-6, Section 5.8.5 authorisation). Students see only their own reservations and, in an equipment's history, only their own entries. The audit log and the user list are restricted to staff and administrators.
- *Data security (Article 12).* Technical measures are those listed above: password hashing, server-side sessions, RBAC, parameterised queries, audit trail, rate limiting. Organisational measures (staff training, written procedures, a registered data controller and the VERBIS registration obligation of the university) are outside the system and must be provided by the university.
- *Data residency.* Data are stored in a PostgreSQL database on the local machine or university server where the Docker container runs; the system uses no cloud service and makes no cross-border transfer. A deployment in a university data centre in Türkiye would keep this property.

**Retention proposal.** The current implementation does not delete data automatically (users are deactivated, not deleted; audit rows are kept). The following retention periods are proposed for adoption by the university and would be implemented as a scheduled job in a future increment:

**Table 5.8-9:** Proposed retention periods (not yet implemented)

| Data | Proposed retention | Action at the end |
|---|---|---|
| Account of a graduated or departed user | Deactivate immediately; delete or anonymise 1 year after leaving | Replace name, e-mail and student number by placeholders; keep the row so that foreign keys stay valid |
| Reservations and tickets | 2 academic years after the return date | Anonymise the borrower reference or delete |
| Audit log | 2 years | Delete or archive |
| Sessions | 8 hours (implemented: expiry and pruning every 15 minutes) | Automatic deletion |
| Request logs | 30 days | Log rotation |

**Rights of the data subject.** Article 11 of the Law gives data subjects, among others, the rights to learn whether their data are processed, to request information, to request correction, and to request deletion or destruction under the conditions of the Law [@kvkk2016]. The system supports these requests technically in the following way: a student can see his or her own profile (`GET /auth/me`) and all own reservations (`GET /reservations`); an administrator can correct role and status. Export of all data of one person and the anonymisation or deletion of an account are *not* implemented as functions; they would currently require a manual database operation by the administrator. This is stated as a limitation below.

### Known limitations and future work

1. **Transport security.** The local deployment uses plain HTTP. In a university deployment TLS would be terminated by a reverse proxy (for example nginx or the university's gateway); the application would then run with `NODE_ENV=production` and `COOKIE_SECURE=true` (the default in production; the local HTTP demonstration sets it to false), and the proxy should be declared trusted so that rate limiting sees the client address (`app.set('trust proxy', …)` is not set in the current code).
2. **Single sign-on.** Authentication is local (e-mail and password). Integration with the university's identity provider (SAML 2.0 or OpenID Connect) would remove local password storage and provide automatic deactivation of departed users.
3. **Secret management.** The API already refuses to start in production without a non-default `SESSION_SECRET`; what remains is storing the secret in a proper secret store instead of an environment file and rotating it, and replacing the demo secret in `docker-compose.yml`.
4. **Audit-log integrity.** Immutability is by convention; a database trigger or restricted privileges for the application role could forbid `UPDATE` and `DELETE` on `audit_logs`.
5. **Privacy functions.** Implement the retention job, data export and account anonymisation described above; add an in-application privacy notice.
6. **Further authentication hardening.** Account lockout, password-complexity rules, multi-factor authentication for staff and administrators, CSRF tokens or `SameSite=Strict`.
7. **Database least privilege.** The application connects as the database owner in the local setup (`labcore`); a production deployment should use a role limited to DML on the application tables.
8. **Notifications.** Overdue loans are only flagged in the interface; e-mail notification could be added as a new subscriber of the event bus (Section 5.7.6.3).

<!-- refs
@wang2019: Y. Wang, Z. Wei, J. Cao, and Z. Liu, "Research and implementation of big data technology laboratory equipment reservation management system," *IOP Conf. Ser.: Earth Environ. Sci.*, vol. 252, Art. no. 042072, Jul. 2019, doi: 10.1088/1755-1315/252/4/042072.
@sandhu1996: R. S. Sandhu, E. J. Coyne, H. L. Feinstein, and C. E. Youman, "Role-based access control models," *Computer*, vol. 29, no. 2, pp. 38–47, Feb. 1996, doi: 10.1109/2.485845.
@ferraiolo2001: D. F. Ferraiolo, R. Sandhu, S. Gavrila, D. R. Kuhn, and R. Chandramouli, "Proposed NIST standard for role-based access control," *ACM Trans. Inf. Syst. Secur.*, vol. 4, no. 3, pp. 224–274, Aug. 2001, doi: 10.1145/501978.501980.
@owasp2021: OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
-->
