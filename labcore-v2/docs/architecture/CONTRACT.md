# LabCore v2 — Engineering Contract

This file is the **single reference** that the code, the UML diagrams and the report must agree with.
If you change a name here, change it everywhere. Domain enums, DTOs, request schemas and state-machine
tables live in code at `packages/shared/src/index.ts`; the DB schema is `apps/api/db/migrations/001_init.sql`.

## 1. Product in one paragraph

**LabCore — Smart Lab Equipment Checkout & Automated Fault Management System** (İstinye University, SWE307 Group 18).
Students browse lab equipment and request a loan with a purpose and due date. Lab staff approve/reject requests,
hand the device over, and inspect it on return. If staff mark a returned device as **faulty**, the system — in one
database transaction — marks the reservation `returned_faulty`, locks the equipment as `under_maintenance`, opens a
**fault ticket**, and **automatically assigns it to the technician with the fewest open tickets**. Technicians start
and resolve tickets; resolving puts the equipment back to `available`. Every state change is written to an audit log.
Overdue loans are flagged. Admins manage users. The system runs locally (Docker) — it is not deployed publicly.

## 2. Roles

| Role | Can do |
|---|---|
| `student` | Browse equipment, create reservation (rules in §4), cancel own pending reservation, see own reservations |
| `staff` (Lab Staff) | Everything read-only + approve/reject, check-out, return inspection (ok/faulty), add/edit/retire equipment, reassign tickets, view audit log |
| `technician` | See tickets (default filter: assigned to me), start, resolve with note |
| `admin` | Everything staff can + user management (create user, change role, deactivate) |

## 3. State machines (State pattern)

Reservation: `pending → approved → returned_ok | returned_faulty`, `pending → rejected`, `pending → cancelled`.
Equipment follows: pending→`reserved`, approved→`checked_out`, rejected/cancelled/returned_ok→`available`,
returned_faulty→`under_maintenance`. Ticket: `open → in_progress → resolved` (resolved → equipment `available`).
`assign` is allowed in `open` and `in_progress` and does not change status. Retire: only when equipment is `available`.
Any transition not in the tables → **409 CONFLICT**.

## 4. Reservation eligibility — decision table (checked in this order)

| # | Condition | If false → |
|---|---|---|
| C1 | Equipment exists and status is `available` | 409 "Equipment is not available" |
| C2 | Student has **no overdue** loans | 409 "You have overdue equipment; return it first" |
| C3 | Student has < 3 active (pending+approved) reservations | 409 "Maximum of 3 active reservations reached" |
| C4 | dueAt (if given) is in the future and ≤ 14 days from now | 400 VALIDATION_ERROR |
All true → create reservation (`pending`), equipment → `reserved`. Concurrency is guarded by the partial unique index
`uq_active_reservation_per_equipment` (a unique violation is mapped to 409).

## 5. REST API (`/api`, JSON, camelCase, session cookie `labcore.sid`)

Errors: `{ "error": { "code", "message", "details?" } }` with 400 VALIDATION_ERROR, 401 UNAUTHENTICATED,
403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 429 RATE_LIMITED, 500 INTERNAL.
List endpoints return `Paginated<T>` = `{ items, total, page, pageSize }`.

| Method | Path | Roles | Body / Query | Response |
|---|---|---|---|---|
| GET | `/health` | public | — | `{ status: "ok" }` |
| POST | `/auth/login` | public (rate-limited 10/15min/IP) | `loginSchema` | `{ user: UserDTO }` (sets cookie) |
| POST | `/auth/logout` | any | — | 204 |
| GET | `/auth/me` | any | — | `{ user: UserDTO }` |
| GET | `/dashboard/stats` | any | — | `DashboardStatsDTO` |
| GET | `/equipment` | any | `equipmentQuerySchema` | `Paginated<EquipmentDTO>` (sorted by assetCode) |
| GET | `/equipment/categories` | any | — | `{ categories: string[] }` |
| GET | `/equipment/:id` | any | — | `EquipmentDetailDTO` (students only see their own reservations in it) |
| POST | `/equipment` | staff, admin | `createEquipmentSchema` | 201 `EquipmentDTO` (409 on duplicate assetCode) |
| PATCH | `/equipment/:id` | staff, admin | `updateEquipmentSchema` | `EquipmentDTO` |
| POST | `/equipment/:id/retire` | staff, admin | — | `EquipmentDTO` |
| GET | `/reservations` | any (students: own only) | `reservationQuerySchema` | `Paginated<ReservationDTO>` (newest first) |
| POST | `/reservations` | student | `createReservationSchema` | 201 `ReservationDTO` |
| POST | `/reservations/:id/cancel` | student (owner only, else 403) | — | `ReservationDTO` |
| POST | `/reservations/:id/approve` | staff, admin | — | `ReservationDTO` (sets checkedOutAt, decidedBy) |
| POST | `/reservations/:id/reject` | staff, admin | `rejectReservationSchema` | `ReservationDTO` |
| POST | `/reservations/:id/return` | staff, admin | `returnReservationSchema` | `{ reservation: ReservationDTO, ticket: FaultTicketDTO \| null }` |
| GET | `/tickets` | staff, technician, admin | `ticketQuerySchema` | `Paginated<FaultTicketDTO>` (open first, then priority high→low, newest) |
| GET | `/tickets/:id` | staff, technician, admin | — | `FaultTicketDTO` |
| POST | `/tickets/:id/assign` | staff, admin | `assignTicketSchema` (must be an active technician) | `FaultTicketDTO` |
| POST | `/tickets/:id/start` | technician | — | `FaultTicketDTO` (sets startedAt; if unassigned, assigns to self) |
| POST | `/tickets/:id/resolve` | technician (must be assignee) | `resolveTicketSchema` | `FaultTicketDTO` (equipment → available) |
| GET | `/users` | staff, admin | `userQuerySchema` | `{ items: UserDTO[] }` |
| POST | `/users` | admin | `createUserSchema` | 201 `UserDTO` |
| PATCH | `/users/:id` | admin | `updateUserSchema` (admin cannot deactivate/demote self → 409) | `UserDTO` |
| GET | `/audit-logs` | staff, admin | `auditQuerySchema` | `Paginated<AuditLogDTO>` (newest first) |

## 6. Backend architecture (`apps/api`) — layered, class names are used verbatim in the UML class diagram

```
src/
  server.ts                 # starts HTTP server
  app.ts                    # createApp(): express app, middleware chain, routes, error handler
  config.ts                 # env (DATABASE_URL, SESSION_SECRET, PORT, CORS_ORIGIN, NODE_ENV)
  db/pool.ts                # pg Pool + withTransaction(fn)  (Unit of Work)
  db/migrate.ts             # runs db/migrations/*.sql once (schema_migrations table)
  db/seed.ts                # demo data (idempotent; --reset truncates first)
  middleware/               # requireAuth, requireRole(...roles), validate(schema, 'body'|'query'), errorHandler
  errors.ts                 # AppError + ValidationError, UnauthenticatedError, ForbiddenError, NotFoundError, ConflictError
  domain/
    ReservationStateMachine.ts   # State pattern: transition(from, action, actorRole) -> to | throws ConflictError/ForbiddenError
    TicketStateMachine.ts
    ReservationEligibilityPolicy.ts  # decision table C1–C4
    events.ts               # DomainEventBus (Observer pattern): publish(event), subscribe(type, handler)
    AuditLogSubscriber.ts   # writes every domain event into audit_logs (same transaction)
  assignment/
    AssignmentStrategy.ts         # Strategy pattern interface: pickTechnician(client): Promise<number|null>
    LeastLoadedAssignmentStrategy.ts  # technician with fewest open+in_progress tickets, ties → lowest id
  repositories/             # Repository pattern — ALL SQL lives here; each takes a pg client (pool or tx)
    UserRepository.ts, EquipmentRepository.ts, ReservationRepository.ts, FaultTicketRepository.ts, AuditLogRepository.ts
  services/                 # business logic, transactions, emits domain events
    AuthService.ts, EquipmentService.ts, ReservationService.ts, FaultTicketService.ts, DashboardService.ts, UserService.ts
  routes/                   # thin controllers: parse → service → DTO
    auth.routes.ts, equipment.routes.ts, reservation.routes.ts, ticket.routes.ts, dashboard.routes.ts, user.routes.ts, audit.routes.ts
  mappers.ts                # DB row -> DTO (snake_case -> camelCase, Date -> ISO)
tests/                      # Vitest + Supertest against a real PostgreSQL test DB
```

Design patterns (report §5.7 needs ≥ 2 — we implement and explain 5):
1. **State** — `ReservationStateMachine`, `TicketStateMachine` (transition tables from `@labcore/shared`).
2. **Repository** — `*Repository` classes isolate SQL from business logic.
3. **Observer** — `DomainEventBus` + `AuditLogSubscriber` (services publish `ReservationApproved`, `EquipmentReturnedFaulty`, `TicketResolved`, …).
4. **Strategy** — `AssignmentStrategy` / `LeastLoadedAssignmentStrategy` for automatic technician assignment.
5. **Chain of Responsibility (middleware)** — helmet → cors → json → session → requireAuth → requireRole → validate → handler → errorHandler.
Plus **Unit of Work** (`withTransaction`) for the faulty-return workflow.

Domain event names: `ReservationCreated, ReservationCancelled, ReservationApproved, ReservationRejected,
EquipmentReturnedOk, EquipmentReturnedFaulty, FaultTicketCreated, FaultTicketAssigned, FaultTicketStarted,
FaultTicketResolved, EquipmentCreated, EquipmentUpdated, EquipmentRetired, UserCreated, UserUpdated`.

Tech: Node.js ≥ 22, TypeScript (strict), Express 5, `pg`, Zod, `bcryptjs` (cost 12), `express-session` +
`connect-pg-simple` (table `user_sessions`), `helmet`, `cors` (credentials, origin = CORS_ORIGIN), `express-rate-limit`,
`pino-http`. Run with `tsx`. Tests: Vitest + Supertest.

## 7. Frontend architecture (`apps/web`)

Vite + React 19 + TypeScript, React Router, TanStack Query, React Hook Form + Zod (schemas from `@labcore/shared`),
Tailwind CSS v4, lucide-react icons. Dev server proxies `/api` → `http://localhost:3000`.

| Page | Route | Roles |
|---|---|---|
| Login | `/login` | public |
| Dashboard | `/` | all (KPI cards + role-specific "needs your attention" list + most-faulty equipment) |
| Equipment catalogue | `/equipment` | all (search, filter by status/category; student "Request"; staff "Add / Edit / Retire") |
| Equipment detail | `/equipment/:id` | all (info + reservation & ticket history) |
| My reservations | `/my-reservations` | student |
| Reservations desk | `/reservations` | staff, admin (tabs: Pending, Checked out, Overdue, History; approve / reject / return dialog) |
| Fault tickets | `/tickets` | staff, technician, admin (technician default "Assigned to me") |
| Audit log | `/audit` | staff, admin |
| Users | `/users` | admin |

## 8. Seed data (demo; password for every account: `LabCore!2026`)

| Name | E-mail | Role |
|---|---|---|
| Ali Demir (student no 2309110001) | student@labcore.test | student |
| Zeynep Arslan (student no 2309110002) | student2@labcore.test | student |
| Ayşe Yılmaz | staff@labcore.test | staff |
| Mehmet Kaya | tech@labcore.test | technician |
| Can Öztürk | tech2@labcore.test | technician |
| System Admin | admin@labcore.test | admin |

12 equipment items `LAB-101`…`LAB-112` across categories Electronics, Embedded Systems, Microcontrollers, AR/VR,
Media, Measurement, Networking, 3D Printing; labs "B-Block Electronics Lab", "A-Block IoT Lab",
"C-Block Digital Design Lab", "C-Block Media Studio". Seed also creates realistic history: one pending reservation,
one checked-out (not overdue), one overdue checked-out (Zeynep), two returned ok, one returned faulty with an
in-progress ticket (assigned to Mehmet) and one resolved ticket, so every screen has data during the demo.

## 9. Team ownership (also used for the Contribution Matrix)

| Member | ID | Section | Role | Code ownership |
|---|---|---|---|---|
| Egemen Efe Ergün (leader) | 2309111072 | Section 2 | Backend Developer | `apps/api` services, repositories, migrations, seed |
| Muhammet Aytaç İpekel | 2509111066 | Section 2 | System Architect | `packages/shared`, `domain/`, `assignment/`, Docker, architecture |
| Kerem Albayrak | 2309011086 | Section 2 | Business Analyst | requirements traceability |
| İlyas Güney | 2309111030 | Section 2 | QA / Test Engineer | `apps/api/tests`, `e2e/` |
| Ertuğrul Doğan | 2309111034 | Section 2 | UX/UI Designer | UI design system (`apps/web/src/components/ui`), wireframes, slides |
| Berke Göçü | 2309111057 | Section 2 | Value / Finance Analyst | `docs/calculations` |
| Emin İbrahimoğlu | 2309111047 | Section 2 | Frontend Developer | `apps/web` pages |
| Deniz Çalışkan | 2409011057 | Section 1 | Project Manager | planning artefacts |
