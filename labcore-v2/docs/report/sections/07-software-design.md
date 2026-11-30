# 5.7 Software Design

This section presents the object-oriented design of LabCore v2 as it is implemented in the repository. All class, method and file names are taken verbatim from the source code (`apps/api/src`, `packages/shared/src`), so that every diagram can be traced to a concrete file. The back end is written in TypeScript, therefore the UML "classes" below are either real `class` declarations (services, repositories, state machines, the event bus) or, where the code uses a typed record, the Data Transfer Object (DTO) interfaces of the shared package. The design follows the layered structure explained in Section 5.8.1: *routes → services → domain objects / repositories → PostgreSQL*.

## 5.7.1 UML Class Diagram

**Table 5.7-1:** Diagrams referenced in this section

| Diagram | File | Content |
|---|---|---|
| Class diagram (domain) | `class-diagram.png` | Domain entities, enumerations and their associations |
| Class diagram (services) | `class-diagram-services.png` | Services, state machines, eligibility policy, assignment strategy and domain event bus with their dependencies |
| Class diagram (repositories) | `class-diagram-repositories.png` | Repository classes with their key methods, the `Queryable` abstraction, `Pool` and `withTransaction` |
| Class diagram (errors) | `class-diagram-errors.png` | `AppError` hierarchy |

![Figure 5.7-1: UML class diagram – domain model](../../diagrams/png/class-diagram.png)

![Figure 5.7-2: UML class diagram – services and domain collaborators](../../diagrams/png/class-diagram-services.png)

![Figure 5.7-3: UML class diagram – data-access layer (repositories and transaction helper)](../../diagrams/png/class-diagram-repositories.png)

![Figure 5.7-4: UML class diagram – error hierarchy](../../diagrams/png/class-diagram-errors.png)

### Domain model (Figure 5.7-1)

The domain model has five persistent entities, which correspond one-to-one to database tables (Section 5.8.3):

- **User** (`id`, `fullName`, `email`, `role`, `studentNo`, `isActive`). The attribute `role` is of the enumeration `Role` (`student`, `staff`, `technician`, `admin`). A user is a borrower (student), a reviewer (staff/admin) or the assignee of fault tickets (technician).
- **Equipment** (`id`, `assetCode`, `name`, `category`, `labLocation`, `status`). `status` is of the enumeration `EquipmentStatus` (`available`, `reserved`, `checked_out`, `under_maintenance`, `retired`).
- **Reservation** (`id`, `status`, `purpose`, `dueAt`, `decidedAt`, `checkedOutAt`, `returnedAt`). A reservation links one user and one equipment item. The derived attribute `isOverdue` is not stored; `toReservationDTO` in `mappers.ts` computes it as `status === 'approved' && dueAt < now`.
- **FaultTicket** (`id`, `status`, `priority`, `issueDescription`, `resolutionNote`, `startedAt`, `resolvedAt`). A ticket always belongs to one equipment item, is optionally linked to the reservation that caused it, always has a reporter and optionally an assignee.
- **AuditLog** (`id`, `entity`, `entityId`, `action`, `fromStatus`, `toStatus`, `details`). An append-only record of a domain event, optionally linked to the acting user.

The associations are: a User makes zero or more Reservations; an Equipment item appears in zero or more Reservations and has zero or more FaultTickets; a Reservation may cause zero or more FaultTickets (in practice at most one, because a reservation can be returned only once); a User reports and/or is assigned zero or more FaultTickets; a User is the actor of zero or more AuditLog rows. The enumerations (`Role`, `EquipmentStatus`, `ReservationStatus`, `TicketStatus`, `TicketPriority`) are defined once in `packages/shared/src/index.ts` and are used both by the API and by the front end, which guarantees that both sides speak the same vocabulary.

### Services, repositories and collaborators (Figure 5.7-2)

**Table 5.7-2:** Main classes of the back end and their responsibilities

| Class | File | Responsibility | Collaborators (constructor-injected) |
|---|---|---|---|
| `ReservationService` | `services/ReservationService.ts` | Use cases `list`, `create`, `cancel`, `approve`, `reject`, `returnItem`; owns the transaction boundary; opens and auto-assigns the fault ticket on a faulty return | `ReservationRepository`, `EquipmentRepository`, `FaultTicketRepository`, `UserRepository`, `ReservationStateMachine`, `ReservationEligibilityPolicy`, `AssignmentStrategy`, `DomainEventBus` |
| `FaultTicketService` | `services/FaultTicketService.ts` | Use cases `list`, `getById`, `assign`, `start`, `resolve` | `FaultTicketRepository`, `EquipmentRepository`, `UserRepository`, `TicketStateMachine`, `DomainEventBus` |
| `EquipmentService` | `services/EquipmentService.ts` | Catalogue use cases `list`, `listCategories`, `getDetail`, `create`, `update`, `retire` | `EquipmentRepository`, `ReservationRepository`, `FaultTicketRepository`, `DomainEventBus` |
| `UserService` | `services/UserService.ts` | Administrator use cases `list`, `create` (bcrypt hashing), `update` (role, activation) | `UserRepository`, `DomainEventBus` |
| `AuthService` | `services/AuthService.ts` | `login`: credential verification with a uniform error message | `UserRepository` |
| `DashboardService` | `services/DashboardService.ts` | `getStats`: aggregates KPI numbers (read-only) | `EquipmentRepository`, `ReservationRepository`, `FaultTicketRepository` |
| `AuditLogService` | `services/AuditLogService.ts` | Read side of the audit trail | `AuditLogRepository` |
| `ReservationStateMachine`, `TicketStateMachine` | `domain/*.ts` | `transition(from, action, actorRole)` returns the next status or throws `ForbiddenError` / `ConflictError` | tables from `@labcore/shared` |
| `ReservationEligibilityPolicy` | `domain/ReservationEligibilityPolicy.ts` | `assertEligible(facts)`: decision table C1–C4, a pure function of the gathered facts | `BUSINESS_RULES` from `@labcore/shared` |
| `AssignmentStrategy` (interface), `LeastLoadedAssignmentStrategy` | `assignment/*.ts` | `pickTechnician(db)`: id of the technician for a new ticket | `UserRepository` |
| `DomainEventBus`, `AuditLogSubscriber` | `domain/events.ts`, `domain/AuditLogSubscriber.ts` | In-process publish/subscribe; subscriber writes each event to `audit_logs` | `AuditLogRepository` |
| `UserRepository`, `EquipmentRepository`, `ReservationRepository`, `FaultTicketRepository`, `AuditLogRepository` | `repositories/*.ts` | All SQL of one table (plus the joins needed for the read models) | `Queryable` (pool or transaction client) |

Four design decisions are visible in the diagram:

1. **Services depend on abstractions of behaviour, not on the HTTP layer.** No service imports Express; the routes (`routes/*.routes.ts`) only parse the request, call one service method and serialise the result. This keeps the business rules testable without HTTP.
2. **Repositories are stateless.** Every repository method receives a `Queryable` (`Pick<pg.PoolClient, 'query'>`, declared in `db/pool.ts`) as its first argument. The same method can therefore run on the shared pool (single statement) or on a transaction client (inside `withTransaction`). The classes hold no connection, so one instance of each is shared by the whole application.
3. **Domain rules are separate from services.** The state machines and the eligibility policy have no database access. `ReservationService` first loads the facts (equipment status, overdue count, active count), then passes them to `ReservationEligibilityPolicy.assertEligible`. This is why `tests/domain.test.ts` can test the rules as pure unit tests.
4. **Errors are a small class hierarchy.** `AppError` (carrying `status`, `code`, `message`, optional `details`) is specialised by `ValidationError` (400), `UnauthenticatedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409) and `RateLimitedError` (429) in `errors.ts`. The central `errorHandler` maps every `AppError` to the response envelope of Section 5.8.4 (Figure 5.7-4).

## 5.7.2 UML Sequence Diagrams

Two scenarios are modelled because they contain the system's most important behaviour: the approval of a reservation by staff (the normal path through the state machine) and the faulty return (the automated fault-management workflow, which is the project's central feature).

### Scenario 1: reservation request and approval

![Figure 5.7-5: UML sequence diagram – reservation request and approval](../../diagrams/png/sequence-reservation-approval.png)

The participants are the browser (React SPA), the Express middleware chain, `reservation.routes.ts`, `ReservationService`, `ReservationEligibilityPolicy`, `ReservationStateMachine`, the repositories, `DomainEventBus`/`AuditLogSubscriber` and PostgreSQL. The steps of the code in `ReservationService.create` and `ReservationService.approve` are:

*Part A – the student creates a request (`POST /api/reservations`).*

1. The request passes `helmet`, `cors`, `express.json`, the session middleware, `requireAuth` (which reloads the user from the database and rejects deactivated accounts), `requireRole('student')` and `validate(createReservationSchema, 'body')`.
2. The route calls `ReservationService.create(actor, input)`, which immediately opens a transaction through `withTransaction` (`BEGIN`).
3. Inside the transaction the service locks the student row (`UserRepository.lockById`, `SELECT … FOR UPDATE`) so that two simultaneous requests of the same student are evaluated one after the other. It then locks the equipment row (`EquipmentRepository.findByIdForUpdate`).
4. The service reads the facts (`countOverdueForUser`, `countActiveForUser`) and calls `ReservationEligibilityPolicy.assertEligible`. The first violated rule of the decision table throws `ConflictError` (C1–C3, HTTP 409) or `ValidationError` (C4, HTTP 400); the exception leaves the transaction callback and `withTransaction` issues `ROLLBACK`.
5. If the policy passes, the service inserts the reservation (`status = 'pending'`), sets the equipment to `reserved`, and publishes the event `ReservationCreated` on the `DomainEventBus` with the transaction client as argument. `AuditLogSubscriber` writes the audit row inside the same transaction.
6. `withTransaction` issues `COMMIT`; the route answers `201` with a `ReservationDTO`.
7. *Rollback on 409 caused by a race.* If two students pass the policy at the same moment for the same item, the partial unique index `uq_active_reservation_per_equipment` rejects the second `INSERT` with SQLSTATE 23505. The transaction is rolled back, and the `catch` block of `create` translates `isUniqueViolation(error, 'uq_active_reservation_per_equipment')` into `ConflictError('Equipment is not available')`, i.e. HTTP 409. The automated test "two students racing for the same item: exactly one wins, the other gets 409" (`tests/reservations.test.ts`) covers this path.

*Part B – staff approve (`POST /api/reservations/:id/approve`).*

8. After `requireRole('staff', 'admin')` the route calls `ReservationService.approve`. The service opens a transaction and locks the reservation row (`findByIdForUpdate`); an unknown id yields `NotFoundError` (404).
9. `ReservationStateMachine.transition(current.status, 'approve', actor.role)` checks the role and the transition table. A reservation that is not `pending` (for instance one that was already approved by a second clerk a moment earlier) raises `ConflictError` and the transaction is rolled back; the first approval is unaffected.
10. The service locks the equipment row, calls `ReservationRepository.markApproved` (sets `status`, `decided_by`, `decided_at` and `checked_out_at`), sets the equipment to `checked_out` and publishes `ReservationApproved`. In LabCore the approval doubles as the physical hand-over (comment in `ReservationService.approve`), so no separate check-out endpoint exists.
11. `COMMIT`; the updated `ReservationDTO` is returned with status 200.

### Scenario 2: faulty return and automatic ticket assignment

![Figure 5.7-6: UML sequence diagram – faulty return](../../diagrams/png/sequence-faulty-return.png)

The endpoint is `POST /api/reservations/:id/return` with the body `{ "condition": "faulty", "issueDescription": "...", "priority": "..." }`. The behaviour is implemented in `ReservationService.returnItem` and the private method `openFaultTicket`:

1. `requireRole('staff', 'admin')` and `validate(returnReservationSchema, 'body')` run first. The schema is a Zod discriminated union on `condition`; a faulty return without a description of at least five characters is rejected with 400 before any database work starts (test "a faulty return without a description … is rejected before anything changes").
2. `withTransaction` issues `BEGIN`. The reservation row is locked (`findByIdForUpdate`).
3. `ReservationStateMachine.transition(current.status, 'return_faulty', actor.role)` returns `returned_faulty` only if the reservation is `approved`. Otherwise `ConflictError` (409) is thrown and the whole transaction is rolled back; this is the reason why returning the same reservation twice creates no second ticket (test "returning the same reservation twice is a 409 and creates no second ticket").
4. The equipment row is locked; `markReturned` sets `status = 'returned_faulty'`, `returned_at` and `received_by`; the equipment status becomes `under_maintenance` (value taken from `EQUIPMENT_STATUS_AFTER_RESERVATION`).
5. The event `EquipmentReturnedFaulty` is published; the audit row is written in the same transaction.
6. `openFaultTicket` calls `AssignmentStrategy.pickTechnician(tx)`. The concrete `LeastLoadedAssignmentStrategy` delegates to `UserRepository.findLeastLoadedTechnicianId`, which first takes a transaction-scoped advisory lock (`pg_advisory_xact_lock(hashtext('labcore.ticket-assignment'))`) so that two concurrent faulty returns cannot both read the same workload, and then selects the active technician with the fewest tickets in status `open` or `in_progress` (ties: lowest id). If no active technician exists the method returns `null` and the ticket is created unassigned.
7. `FaultTicketRepository.insert` creates the ticket (`status = 'open'`, with `reservation_id`, `reported_by`, `assigned_to`). The events `FaultTicketCreated` and, if a technician was found, `FaultTicketAssigned` (with `automatic: true` in `details`) are published.
8. The service loads the ticket and the reservation as DTOs. `withTransaction` issues `COMMIT`; the route answers 200 with `{ reservation, ticket }`.
9. *Rollback.* An exception at any step 3–7 (illegal transition, database error, a failing subscriber) leaves the callback, `ROLLBACK` is executed and no partial state remains: the reservation stays `approved`, the equipment stays `checked_out`, no ticket and no audit row exists. The test "a failure while creating the ticket rolls the whole return back (no partial state)" verifies this, and "after a rolled-back attempt the same return can be retried successfully" verifies that the system is again consistent.

**Table 5.7-3:** Transaction boundaries and domain events of the use cases

| Use case (service method) | Transaction | Rows locked (in this order) | Domain event(s) published |
|---|---|---|---|
| `ReservationService.create` | yes | user, equipment | `ReservationCreated` |
| `ReservationService.cancel` | yes | reservation, equipment | `ReservationCancelled` |
| `ReservationService.approve` | yes | reservation, equipment | `ReservationApproved` |
| `ReservationService.reject` | yes | reservation, equipment | `ReservationRejected` |
| `ReservationService.returnItem` (ok) | yes | reservation, equipment | `EquipmentReturnedOk` |
| `ReservationService.returnItem` (faulty) | yes (single) | reservation, equipment, advisory lock | `EquipmentReturnedFaulty`, `FaultTicketCreated`, `FaultTicketAssigned` |
| `FaultTicketService.assign` | yes | ticket | `FaultTicketAssigned` |
| `FaultTicketService.start` | yes | ticket | `FaultTicketStarted` |
| `FaultTicketService.resolve` | yes | ticket, equipment | `FaultTicketResolved` |
| `EquipmentService.create / update / retire` | yes | equipment (update, retire) | `EquipmentCreated`, `EquipmentUpdated`, `EquipmentRetired` |
| `UserService.create / update` | yes | – | `UserCreated`, `UserUpdated` |

Locks are always acquired in the same order (the entity that is acted upon first, the equipment second), which reduces the risk of deadlocks between concurrent transactions.

## 5.7.3 UML State Machine Diagrams

The lifecycles of the three stateful entities are modelled as state machines. The transition tables of reservations and tickets are not duplicated in the services: they exist once, as the constants `RESERVATION_TRANSITIONS` / `TICKET_TRANSITIONS` and `RESERVATION_ACTION_ROLES` / `TICKET_ACTION_ROLES` in `packages/shared/src/index.ts`, and the diagrams below are drawn from those tables. Any pair (state, action) that is not in a table results in HTTP 409 (`ConflictError`); an action performed by a wrong role results in HTTP 403 (`ForbiddenError`). The role check is evaluated first.

### Reservation

![Figure 5.7-7: UML state machine – reservation](../../diagrams/png/state-reservation.png)

**Table 5.7-4:** Reservation transition table (`RESERVATION_TRANSITIONS`, `RESERVATION_ACTION_ROLES`) with effect on the equipment

| From | Action | To | Allowed roles | Guard / precondition in the service | Effect on equipment |
|---|---|---|---|---|---|
| (new) | create | `pending` | student (route) | decision table C1–C4 | `available` → `reserved` |
| `pending` | `cancel` | `cancelled` | student | actor must be the owner, otherwise 403 | `reserved` → `available` |
| `pending` | `approve` | `approved` | staff, admin | – | `reserved` → `checked_out` (sets `checked_out_at`, `decided_by`) |
| `pending` | `reject` | `rejected` | staff, admin | a reason of at least 3 characters (schema) | `reserved` → `available` |
| `approved` | `return_ok` | `returned_ok` | staff, admin | – | `checked_out` → `available` |
| `approved` | `return_faulty` | `returned_faulty` | staff, admin | description of at least 5 characters (schema) | `checked_out` → `under_maintenance`; a fault ticket is created |

In the user interface the status values are shown with the labels of `STATUS_LABELS` in `@labcore/shared`: `approved` is displayed as "Checked out" (approval is the hand-over), `returned_ok` as "Returned", `returned_faulty` as "Returned (faulty)", `under_maintenance` as "Under maintenance" and `in_progress` as "In progress"; the role names are Student, Lab Staff, Technician and Administrator (`ROLE_LABELS`). This report uses the code values in monospace when it refers to the data and the labels when it refers to what the user sees.

`rejected`, `cancelled`, `returned_ok` and `returned_faulty` are final states (empty rows in the table). *Overdue* is not a state: an `approved` reservation whose `due_at` has passed is reported with `isOverdue = true`, and the decision table (C2) blocks new requests of that student.

### Equipment

![Figure 5.7-8: UML state machine – equipment](../../diagrams/png/state-equipment.png)

Equipment has no state-machine class of its own. Its status is a consequence of the reservation and ticket transitions and is written by the services through `EquipmentRepository.setStatus`, using the shared map `EQUIPMENT_STATUS_AFTER_RESERVATION` (and the literal `'available'` in `FaultTicketService.resolve` and `'retired'` in `EquipmentService.retire`). Each change is performed while the equipment row is locked (`findByIdForUpdate`).

**Table 5.7-5:** Equipment status transitions

| From | To | Trigger | Guard |
|---|---|---|---|
| `available` | `reserved` | reservation created | C1: status must be `available` |
| `reserved` | `checked_out` | reservation approved | reservation `pending` |
| `reserved` | `available` | reservation rejected or cancelled | reservation `pending` |
| `checked_out` | `available` | return in good condition | reservation `approved` |
| `checked_out` | `under_maintenance` | faulty return | reservation `approved`; ticket created in the same transaction |
| `under_maintenance` | `available` | ticket resolved | ticket `in_progress` and actor is the assignee |
| `available` | `retired` | `POST /equipment/:id/retire` | only from `available`, otherwise 409 |

`retired` is a final state. While an item is `reserved`, `checked_out`, `under_maintenance` or `retired` it cannot be reserved, because rule C1 requires `available`.

### Fault ticket

![Figure 5.7-9: UML state machine – fault ticket](../../diagrams/png/state-ticket.png)

**Table 5.7-6:** Ticket transition table (`TICKET_TRANSITIONS`, `TICKET_ACTION_ROLES`)

| From | Action | To | Allowed roles | Guard in the service | Effect |
|---|---|---|---|---|---|
| (new) | automatic creation | `open` | system (inside the faulty return) | – | assigned by `LeastLoadedAssignmentStrategy` (may be unassigned) |
| `open` | `assign` | `open` | staff, admin | target must be an active user of role technician, otherwise 409 | `assigned_to` changed, event `FaultTicketAssigned` (`automatic: false`) |
| `in_progress` | `assign` | `in_progress` | staff, admin | same as above | reassignment during repair |
| `open` | `start` | `in_progress` | technician | ticket unassigned or assigned to the actor, otherwise 403 | `started_at` set; `assigned_to` set to the actor |
| `in_progress` | `resolve` | `resolved` | technician | actor must be the assignee, otherwise 403; note of at least 5 characters | `resolved_at`, `resolution_note` set; equipment `under_maintenance` → `available` |

`resolved` is a final state. `assign` is a self-transition: it is legal in `open` and `in_progress` and does not change the status.

## 5.7.4 UML Component Diagram

![Figure 5.7-10: UML component diagram](../../diagrams/png/component.png)

LabCore is organised as an npm workspaces monorepo (root `package.json`: `"workspaces": ["packages/*", "apps/*"]`) with three deployable or reusable components and the external database:

- **`@labcore/web`** (`apps/web`): the single-page application (React 19, React Router, TanStack Query, React Hook Form, Tailwind CSS v4, built with Vite). It requires the REST interface `/api` provided by the API component. During development the Vite dev server (port 5173) proxies `/api` to `http://localhost:3000` (`apps/web/vite.config.ts`), so the browser sees one origin.
- **`@labcore/api`** (`apps/api`): the Express 5 application. Internally it consists of the components *middleware* (`requireAuth`, `requireRole`, `validate`, `errorHandler`), *routes* (seven routers), *services*, *domain* (state machines, eligibility policy, event bus), *assignment* (strategy), *repositories* and *db* (`pool.ts`, `migrate.ts`, `seed.ts`). It provides the interface `/api` and requires the database interface (SQL over the `pg` driver).
- **`@labcore/shared`** (`packages/shared`): a library with enumerations, DTO types, Zod request schemas, business-rule constants and transition tables. Both applications declare it as a dependency (`"@labcore/shared": "*"`); it is consumed as TypeScript source (`"main": "src/index.ts"`), so no separate build step exists. It is the single contract between client and server: if a schema or a DTO changes, both applications fail to compile until they are consistent.
- **PostgreSQL 16** (external component): stores domain data, the audit log and the session table `user_sessions`.

The session store `connect-pg-simple` is a third-party component inside the API that uses the same connection pool as the repositories.

## 5.7.5 UML Deployment Diagram

![Figure 5.7-11: UML deployment diagram – local Docker deployment](../../diagrams/png/deployment.png)

LabCore is intentionally not deployed publicly; it runs locally on the developer or demonstration machine (CONTRACT §1). Two run modes exist, both shown in Figure 5.7-11. In the **demonstration mode** the Docker Compose profile `full` (`docker compose --profile full up -d --build`) starts three containers on the Docker host: `web`, `api` and `db`. In the **development mode** only the `db` container runs in Docker and the API and the Vite dev server run as Node processes on the host. The nodes are:

**Table 5.7-7:** Deployment nodes

| Node | Technology | Port | Defined in |
|---|---|---|---|
| Browser | any current browser | – | – |
| `web` container (profile `full`) | `nginx:1.27-alpine` serving the Vite build (`apps/web/dist`) and proxying `/api` to `api:3000` | **8080** (published on the host) | `apps/web/Dockerfile`, `apps/web/nginx.conf`, `docker-compose.yml` |
| `api` container (profile `full`) | Node.js 22 (`node:22-alpine`), Express 5; on start it applies the migrations, seeds the demo data if the database is empty and starts the server | 3000, exposed inside the Docker network only (not published) | `apps/api/Dockerfile`, `docker-compose.yml` |
| `db` container | image `postgres:16-alpine`, volume `labcore-pgdata` | container 5432, published on host **5433** | `docker-compose.yml` |
| Web front end (development mode) | Vite 8 dev server, Node.js ≥ 22, proxies `/api` to `localhost:3000` | 5173 | `apps/web/vite.config.ts` (`server.port`) |
| API server (development mode) | Node.js ≥ 22 running `tsx src/server.ts` | 3000 (`PORT`, default 3000) | `apps/api/src/config.ts`, `apps/api/package.json` |

The container maps host port 5433 to 5432 so that it does not collide with a PostgreSQL instance that may already be installed on the host. The database `labcore` and, through the mounted script `apps/api/db/init-test-db.sql`, a second database `labcore_test` (used only by the automated tests) are created on first start. The container has a health check (`pg_isready`, interval 3 s). Configuration is read once from environment variables (`DATABASE_URL`, `SESSION_SECRET`, `COOKIE_SECURE`, `PORT`, `CORS_ORIGIN`, `NODE_ENV`) with development defaults in `config.ts`; a `.env.example` file documents them. With `NODE_ENV=production` (as in the `api` container) the API refuses to start unless `SESSION_SECRET` is set to a value other than the development default, and `COOKIE_SECURE` defaults to true; because the local demonstration is served over plain HTTP, `docker-compose.yml` sets `COOKIE_SECURE=false` (and `CORS_ORIGIN=http://localhost:8080`). The API enables CORS for exactly one origin (`CORS_ORIGIN`, default `http://localhost:5173`) with credentials.

Typical start-up in demonstration mode: `docker compose --profile full up -d --build`, then open <http://localhost:8080>. Start-up in development mode: `npm run db:up` (container), `npm run db:migrate`, `npm run db:reset`, `npm run dev:api` and `npm run dev:web`. All traffic between browser, web, API and database is plain HTTP / the PostgreSQL protocol on the local machine; the browser reaches only the `web` container, which forwards `/api` requests to the `api` container. A production deployment would add TLS termination (Section 5.8.5, limitations).

## 5.7.6 Software Design Patterns

Six patterns of the catalogue of Gamma et al. [@gamma1994] and of enterprise application architecture are applied (State, Repository, Observer, Strategy, Chain of Responsibility, Unit of Work), supplemented by the composition root with dependency injection (Section 5.7.6.7). For each pattern the intent, the exact location in the code, an excerpt from the real source, the reason for its use and its consequences are given. The classification into creational, structural and behavioural follows [@gamma1994]; Repository and Unit of Work are enterprise patterns that are commonly described alongside them [@sommerville2016].

### 5.7.6.1 State

**Intent.** Allow an object's behaviour to depend on its current state, so that it appears to change class [@gamma1994]. Here the state-dependent behaviour is "which actions are legal now, by whom, and what is the next state".

**Where.** `domain/ReservationStateMachine.ts` (class `ReservationStateMachine`, method `transition`), `domain/TicketStateMachine.ts` (class `TicketStateMachine`); transition tables in `packages/shared/src/index.ts` (`RESERVATION_TRANSITIONS`, `TICKET_TRANSITIONS`, `*_ACTION_ROLES`). The services call the machines, e.g. `ReservationService.approve`.

```ts
transition(from: ReservationStatus, action: ReservationAction, actorRole: Role): ReservationStatus {
  if (!RESERVATION_ACTION_ROLES[action].includes(actorRole)) {
    throw new ForbiddenError(`Role '${actorRole}' may not ${action.replace('_', ' ')} a reservation`);
  }
  const next = RESERVATION_TRANSITIONS[from][action];
  if (next === undefined) {
    throw new ConflictError(`Cannot ${action.replace('_', ' ')} a reservation that is ${from.replace('_', ' ')}`);
  }
  return next;
}
```

**Reason.** The reservation and ticket workflows are the core of the system and are guarded by rules such as "only a pending reservation can be approved". Concentrating them in one table removes scattered `if (status === …)` checks from the services, and because the table lives in the shared package the front end uses the same data (for example `canTransitionReservation`) to decide which buttons to show. The unit tests in `tests/domain.test.ts` verify the table directly.

**Consequences.** This is a table-driven realisation of the pattern: states are enumeration values, not one class per state as in the classical structure of [@gamma1994]. It is simpler and the whole lifecycle is visible in a few lines, but state-specific *behaviour* (the database updates) stays in the services; the machine only decides legality and the next state. Adding a state requires editing the table and the matching PostgreSQL enum type (a migration), because the schema declares no `CHECK` constraint for transitions. Guards that depend on data (ownership, assignee) are therefore in the services, not in the machine.

### 5.7.6.2 Repository

**Intent.** Mediate between the domain and the data-mapping layer using a collection-like interface for accessing domain objects.

**Where.** `repositories/UserRepository.ts`, `EquipmentRepository.ts`, `ReservationRepository.ts`, `FaultTicketRepository.ts`, `AuditLogRepository.ts`. All SQL of the application is in these files (plus `db/migrate.ts` for the migration bookkeeping and the schema file). The helper class `Filters` (`repositories/Filters.ts`) builds parameterised `WHERE` clauses.

```ts
/** Repository pattern: all SQL touching the `reservations` table. */
export class ReservationRepository {
  /** SELECT ... FOR UPDATE: serialises concurrent state changes on one reservation. */
  async findByIdForUpdate(db: Queryable, id: number): Promise<ReservationRow | null> {
    const { rows } = await db.query<ReservationRow>('SELECT * FROM reservations WHERE id = $1 FOR UPDATE', [id]);
    return rows[0] ?? null;
  }
```

**Reason.** The services express use cases in business vocabulary (`markApproved`, `countOverdueForUser`) and contain no SQL strings. This keeps services short and readable, concentrates the SQL injection surface in one directory where every statement uses bound parameters, and makes it possible to review all queries in one place. Repositories return typed rows (`repositories/rows.ts`); `mappers.ts` converts rows to DTOs, so the database column naming (`snake_case`) never leaks into the API (`camelCase`).

**Consequences.** A project-specific variant is used: instead of a repository object bound to a connection, each method takes a `Queryable` argument. This costs one extra parameter per call but makes the repositories reusable inside and outside transactions (see Unit of Work). No object-relational mapper is used; the repositories are thin hand-written SQL, so complex joins stay explicit and efficient, but changes to the schema must be reflected manually. The services are not independent of PostgreSQL features (`FOR UPDATE`, advisory locks); swapping the database would require changing the repository layer *and* parts of the concurrency design.

### 5.7.6.3 Observer

**Intent.** Define a one-to-many dependency so that when one object changes state, all dependents are notified automatically [@gamma1994].

**Where.** Subject: `DomainEventBus` in `domain/events.ts` (methods `subscribe`, `publish`). Concrete observer: `AuditLogSubscriber` in `domain/AuditLogSubscriber.ts`. Publishers: all services. Wiring: `container.ts` (`new AuditLogSubscriber(auditLogs).register(bus)`).

```ts
export class DomainEventBus {
  private readonly handlers = new Map<DomainEventType, DomainEventHandler[]>();

  subscribe(type: DomainEventType, handler: DomainEventHandler): void {
    this.handlers.set(type, [...(this.handlers.get(type) ?? []), handler]);
  }

  async publish(event: DomainEvent, db: Queryable): Promise<void> {
    for (const handler of this.handlers.get(event.type) ?? []) {
      await handler(event, db);
    }
  }
}
```

**Reason.** Auditing is a cross-cutting requirement ("every state change is written to an audit log"). With the Observer pattern a service only announces *what happened* (for example `ReservationApproved`) and does not know that an audit row will be written. A new reaction, such as an e-mail notification to a technician, could be added as another subscriber without editing any service. The 15 event types are enumerated in `DOMAIN_EVENT_TYPES`.

**Consequences.** The bus is synchronous and in-process, and handlers receive the publisher's transaction client (`db`). This is deliberate: the audit row commits or rolls back together with the business change, so the audit log can never describe a change that did not happen, nor miss one that did. The price is that a slow or failing handler delays or aborts the business transaction, and the pattern is not suitable, without change, for external notifications that must not roll back a transaction (a transactional outbox would be needed). Handler order is subscription order, and there is no unsubscribe operation because none is needed.

### 5.7.6.4 Strategy

**Intent.** Define a family of algorithms, encapsulate each one and make them interchangeable [@gamma1994].

**Where.** Interface `AssignmentStrategy` (`assignment/AssignmentStrategy.ts`), concrete strategy `LeastLoadedAssignmentStrategy` (`assignment/LeastLoadedAssignmentStrategy.ts`), context `ReservationService.openFaultTicket`, selection in `container.ts`.

```ts
export interface AssignmentStrategy {
  /** Returns the chosen technician's user id, or null when no active technician exists. */
  pickTechnician(db: Queryable): Promise<number | null>;
}

export class LeastLoadedAssignmentStrategy implements AssignmentStrategy {
  constructor(private readonly users: UserRepository) {}
  pickTechnician(db: Queryable): Promise<number | null> {
    return this.users.findLeastLoadedTechnicianId(db);
  }
}
```

**Reason.** The rule "fewest open tickets" is a policy that may change (round robin, specialisation by equipment category, availability calendar). The literature on help-desk ticket assignment treats assignment as an interchangeable decision component, with manual assignment being slow at scale [@moreno2022]. `ReservationService` depends only on the interface, so the algorithm can be replaced by changing one line in `container.ts`; because the service receives the strategy through its constructor, a test could pass a different implementation without touching the service. (The rollback test in `tests/returns.test.ts` instead forces a failure by replacing `FaultTicketRepository.prototype.insert` with a Vitest spy; it exercises the Unit of Work, not the Strategy.)

**Consequences.** Only one concrete strategy exists, so the pattern is a prepared extension point rather than a current need; its cost is one interface and one small class. The strategy receives the transaction client so that its query runs inside the same transaction and the advisory lock is held until commit. The algorithm itself is a SQL query in the repository, which keeps it efficient but means the strategy class is only a thin adapter.

### 5.7.6.5 Chain of Responsibility (middleware)

**Intent.** Avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle it; the request is passed along a chain until an object handles it [@gamma1994].

**Where.** `app.ts` (`createApp`) builds the chain; the links are `helmet()`, `cors(...)`, `express.json(...)`, `createSessionMiddleware()` (`session.ts`), `createRequireAuth(...)` (`middleware/requireAuth.ts`), `requireRole(...)` (`middleware/requireRole.ts`), `validate(...)` (`middleware/validate.ts`), the route handler and, as terminal link, `errorHandler` (`middleware/errorHandler.ts`).

```ts
app.disable('x-powered-by');
app.use(pinoHttp({ logger, autoLogging: !config.isTest }));
app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(createSessionMiddleware());
// ...
api.use('/reservations', requireAuth, createReservationRouter(services.reservations));
// in reservation.routes.ts:
router.post('/:id/return', desk, validate(returnReservationSchema, 'body'), async (req, res) => { /* ... */ });
```

**Reason.** Each concern (security headers, origin policy, parsing, authentication, authorisation, validation, error formatting) is a separate, small function with one reason to change. A request is stopped at the first link that rejects it: an unauthenticated call never reaches validation, and an invalid body never reaches a service. Authentication and authorisation therefore cannot be forgotten inside individual handlers; the order of links is visible at the route declaration (for example `desk, validate(...)`). The error handler turns any exception thrown by a link or a service into the uniform JSON error envelope.

**Consequences.** Order matters and is a source of error: `requireRole` assumes that `requireAuth` ran before it (it throws `UnauthenticatedError` otherwise). The chain is Express's own mechanism, so the pattern is realised by convention rather than by explicit handler objects. Because Express 5 forwards rejected promises of async handlers to the error handler, links can simply `throw`. Cost: every request pays for the whole chain, including one `SELECT` for the user in `requireAuth` (accepted for the benefit that deactivation and role changes take effect immediately).

### 5.7.6.6 Unit of Work

**Intent.** Maintain a list of objects affected by a business transaction and coordinate the writing out of changes as one unit, so that all succeed or none does.

**Where.** `db/pool.ts`, function `withTransaction`; used by every state-changing service method and by `db/migrate.ts` (each migration file runs in its own transaction).

```ts
export async function withTransaction<T>(work: (tx: pg.PoolClient) => Promise<T>, source: pg.Pool = pool): Promise<T> {
  const client = await source.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

**Reason.** The faulty-return workflow changes three tables (`reservations`, `equipment`, `fault_tickets`) plus `audit_logs`. The requirement "the system, in one database transaction, locks the equipment and opens a ticket" is satisfied by passing one transaction client to all repositories. Because the callback may throw at any point, atomicity does not depend on each repository remembering to clean up. The function also releases the connection in `finally`, preventing pool exhaustion.

**Consequences.** This is a pragmatic form of the pattern: it does not track dirty objects (there is no identity map); it only delimits the transaction. Transactions use PostgreSQL's default isolation level (READ COMMITTED) and therefore rely on explicit row locks (`SELECT … FOR UPDATE`), the advisory lock and the partial unique index for correctness under concurrency, instead of SERIALIZABLE isolation. Long-running work must never be done inside the callback because it holds locks.

### 5.7.6.7 Composition root and dependency injection

**Where.** `container.ts`, function `buildContainer`, with the type `Container = ReturnType<typeof buildContainer>`; consumed by `createApp(container = buildContainer())` in `app.ts`.

```ts
const bus = new DomainEventBus();
new AuditLogSubscriber(auditLogs).register(bus);
// ...
reservations: new ReservationService(
  reservations, equipment, tickets, users,
  new ReservationStateMachine(),
  new ReservationEligibilityPolicy(),
  new LeastLoadedAssignmentStrategy(users),
  bus,
),
```

Every collaborator is passed through the constructor (constructor injection). All object creation of the application is in this one function, and no class instantiates its own collaborators or uses a service locator. The practical benefits are that the object graph can be read in 40 lines, that `createApp` accepts an alternative container as an optional argument, and that the Strategy and Observer wiring is visible in one place. The limitation is that the container is built by hand (no DI framework), which is adequate for seven services but would need to be revisited for a much larger code base. The repositories and `pool` are module-level singletons (`pool` is imported directly by services for read-only calls), so the injection is not complete for the database connection.

**Table 5.7-8:** Summary of the patterns

| Pattern | Category [@gamma1994] | Main files | Problem solved in LabCore |
|---|---|---|---|
| State | Behavioural | `ReservationStateMachine.ts`, `TicketStateMachine.ts`, shared transition tables | Legal lifecycle transitions, same rules on client and server |
| Repository | Enterprise (data access) | `repositories/*` | SQL isolated from business logic |
| Observer | Behavioural | `events.ts`, `AuditLogSubscriber.ts` | Audit trail without coupling services to auditing |
| Strategy | Behavioural | `AssignmentStrategy.ts`, `LeastLoadedAssignmentStrategy.ts` | Replaceable technician assignment algorithm |
| Chain of Responsibility | Behavioural | `app.ts`, `middleware/*` | Security, validation and error handling pipeline |
| Unit of Work | Enterprise (data access) | `db/pool.ts` | Atomic faulty-return workflow |
| Composition root / DI | Architectural | `container.ts` | Explicit, testable object graph |

<!-- refs
@gamma1994: E. Gamma, R. Helm, R. Johnson, and J. Vlissides, *Design Patterns: Elements of Reusable Object-Oriented Software*. Reading, MA, USA: Addison-Wesley, 1994.
@sommerville2016: I. Sommerville, *Software Engineering*, 10th ed. Harlow, U.K.: Pearson, 2016.
@moreno2022: S. Moreno, W. Yushimito, and S. Hughes, "A stacked generalization ensemble model for help desk ticket assignment," in *Proc. 41st Int. Conf. Chilean Comput. Sci. Soc. (SCCC)*, Nov. 2022, pp. 1–8, doi: 10.1109/SCCC57464.2022.10000332.
-->
