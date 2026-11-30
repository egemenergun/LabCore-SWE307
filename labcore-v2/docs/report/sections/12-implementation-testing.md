# 5.12 Implementation and Testing

## 5.12.1 Screenshots of the Working Application

The screenshots below were captured by Emin İbrahimoğlu from the running application on freshly seeded demonstration data, at a viewport of 1280 x 800 px (device scale factor 2), with the automated script `e2e/screenshots.spec.ts` (`npx playwright test e2e/screenshots.spec.ts`). Each figure shows the page after loading has finished, so the images can be reproduced at any time.

![Figure 5.12-1: Login page with the six demo accounts that fill the form on click.](../../screenshots/01-login.png)

The login screen shows the e-mail and password form and, below it, the demo accounts of the four roles for the live demonstration.

![Figure 5.12-2: Staff dashboard.](../../screenshots/02-dashboard-staff.png)

The dashboard of Lab Staff shows six KPI cards, the pending requests with Approve and Reject actions, the overdue loan highlighted in red and the most fault-prone equipment.

![Figure 5.12-3: Equipment catalogue as seen by a student.](../../screenshots/03-equipment-catalogue-student.png)

The catalogue offers search, status and category filters and pagination; the Request button appears only for available items.

![Figure 5.12-4: Request dialog.](../../screenshots/04-request-dialog.png)

The dialog collects purpose and due date (default 7 days, maximum 14) and shows the number of active reservations against the limit of three.

![Figure 5.12-5: My reservations.](../../screenshots/05-my-reservations.png)

The student sees pending requests with a Cancel action, the current loan and the history including a faulty return.

![Figure 5.12-6: Reservations desk, Pending tab.](../../screenshots/06-reservations-desk-pending.png)

Staff review pending requests with borrower, student number and purpose, and approve or reject them.

![Figure 5.12-7: Return inspection dialog (faulty).](../../screenshots/07-return-dialog-faulty.png)

Choosing Faulty reveals the issue description and priority fields and the note about automatic assignment (FR-16, FR-17).

![Figure 5.12-8: Confirmation of the automatic fault ticket.](../../screenshots/08-faulty-return-toast.png)

After the faulty return a toast reports the ticket number and the technician chosen by the least-loaded strategy; the item is now under maintenance.

![Figure 5.12-9: Fault tickets of a technician.](../../screenshots/09-tickets-technician.png)

The technician sees the tickets assigned to them (default filter) and can start the new ticket.

![Figure 5.12-10: Resolve dialog.](../../screenshots/10-resolve-dialog.png)

Resolving requires a note of at least five characters; on success the equipment becomes available again (FR-21).

![Figure 5.12-11: Equipment detail with history.](../../screenshots/11-equipment-detail-history.png)

The detail page lists the reservation and fault-ticket history of one item (FR-05).

![Figure 5.12-12: Audit log.](../../screenshots/12-audit-log.png)

Every state change appears with actor, entity, event and status transition, newest first (FR-24, FR-25).

![Figure 5.12-13: User management (administrator).](../../screenshots/13-users-admin.png)

The administrator manages roles and activation; the own row is locked (FR-26).

![Figure 5.12-14: Technician dashboard.](../../screenshots/14-dashboard-technician.png)

The technician sees their own in-progress ticket under "Needs your attention" together with the KPIs.

![Figure 5.12-15: Dashboard on a 375 x 812 px phone screen.](../../screenshots/15-mobile-dashboard.png)

The layout collapses into one column with a menu button, satisfying NFR-15.

## 5.12.2 Test Strategy

**Levels.** Three levels of testing are used. Table 5.12-1 summarises them.

**Table 5.12-1:** Test levels

| Level | Scope | Tools | Location | Count |
|---|---|---|---|---|
| Unit (domain) | Pure domain rules without database: reservation and ticket state machines, eligibility policy C1–C4 | Vitest | `apps/api/tests/domain.test.ts` | 5 |
| API integration | HTTP request through middleware, services, repositories and the real PostgreSQL database; authentication, RBAC, validation, business rules, transactions, audit | Vitest 5 + Supertest | `apps/api/tests/*.test.ts` | 87 |
| End-to-end (E2E) | Complete user journeys through the real React interface, API and database for all four roles | Playwright 1.65 (Chromium) | `e2e/*.spec.ts` | 46 |

**Environment.** Tests run on a developer laptop (macOS, Node.js 22 or newer). PostgreSQL 16 runs in Docker on `localhost:5433`. API integration tests use the separate database `labcore_test`, whose schema is brought up to date by `apps/api/tests/globalSetup.ts` and whose demo data are reloaded by the test files through `resetDatabase()`. The E2E suite starts the API (`NODE_ENV=test`, which disables only the login rate limiter that a full run would exceed) and the Vite dev server through the `webServer` entries of `playwright.config.ts`; the development database is reset to the documented demo data before the run (`e2e/global-setup.ts`) and before each spec file that changes data. The E2E tests run serially with one worker because they share one database; the viewport is 1280 x 800 px. Selectors use roles and labels (`getByRole`, `getByLabel`) and web-first assertions instead of fixed waits.

**Entry criteria.** The code compiles (`npm run typecheck` without errors); the database container is running and migrated; seed data are loaded.

**Exit criteria.** All unit and API tests pass (92 of 92); all E2E tests pass (46 of 46); no open defect of severity "blocker" or "major"; every requirement with priority Must in section 5.4 is covered by at least one test case (Table 5.12-2).

**Mapping of requirements to tests.** Each test case carries the identifiers of the functional requirements it verifies (Table 5.12-3). The decision table C1–C4 of FR-09 is tested at API level by one case per rule plus the order of evaluation; atomicity of the faulty return (FR-16, NFR-16) by forcing a failure inside the transaction and checking that no partial state remains; concurrency (FR-29) by two parallel requests for one item. The E2E tests verify the same rules as they appear to the user (messages, disabled actions, status badges, KPI changes).

**Table 5.12-2:** Coverage of functional requirements by test cases

| Requirement | API / unit test cases | E2E test cases |
|---|---|---|
| FR-01 | TC-02, TC-03, TC-04, TC-05, TC-06 | E2E-01, E2E-02, E2E-03, E2E-04 |
| FR-02 | TC-07, TC-08, TC-09 | E2E-05, E2E-06, E2E-10 |
| FR-03 | TC-14, TC-32, TC-33, TC-34, TC-35, TC-36, TC-37, TC-38, TC-39, TC-69, TC-74, TC-75, TC-79 | E2E-01, E2E-06, E2E-07, E2E-08, E2E-09, E2E-14 |
| FR-04 | TC-18, TC-19, TC-20, TC-21, TC-22 | E2E-11, E2E-12, E2E-13 |
| FR-05 | TC-23, TC-24, TC-25 | E2E-21, E2E-27 |
| FR-06 | TC-26, TC-27, TC-28 | E2E-28 |
| FR-07 | TC-29 | E2E-29 |
| FR-08 | TC-30, TC-31 | E2E-30 |
| FR-09 | TC-16, TC-17, TC-31, TC-40, TC-41, TC-42, TC-43, TC-44, TC-45, TC-46, TC-47, TC-48 | E2E-14, E2E-15, E2E-16, E2E-18, E2E-19 |
| FR-10 | TC-44, TC-49 | E2E-15 |
| FR-11 | TC-51, TC-52, TC-53 | E2E-17 |
| FR-12 | TC-59, TC-60 | E2E-16, E2E-22 |
| FR-13 | TC-54, TC-55 | E2E-23, E2E-45 |
| FR-14 | TC-56 | E2E-24 |
| FR-15 | TC-58 | E2E-25 |
| FR-16 | TC-62, TC-65, TC-66, TC-67, TC-68 | E2E-26 |
| FR-17 | TC-62, TC-64 | E2E-26, E2E-36 |
| FR-18 | TC-59 | E2E-19, E2E-20, E2E-22, E2E-43 |
| FR-19 | TC-70, TC-71 | E2E-31, E2E-33, E2E-34 |
| FR-20 | TC-75, TC-77, TC-78, TC-83 | E2E-36 |
| FR-21 | TC-35, TC-76, TC-79, TC-80, TC-81 | E2E-35, E2E-36 |
| FR-22 | TC-72, TC-73, TC-74, TC-82 | E2E-31 |
| FR-23 | TC-85 | E2E-35, E2E-42, E2E-43, E2E-44, E2E-45, E2E-46 |
| FR-24 | TC-63, TC-84 | E2E-32, E2E-41 |
| FR-25 | TC-92 | E2E-32, E2E-41 |
| FR-26 | TC-06, TC-10, TC-39, TC-86, TC-87, TC-88, TC-89, TC-90, TC-91 | E2E-37, E2E-38, E2E-39, E2E-40 |
| FR-27 | TC-13, TC-14, TC-15, TC-53, TC-55, TC-57, TC-61, TC-68, TC-76, TC-78, TC-82 | — |
| FR-28 | TC-01 | — |
| FR-29 | TC-50 | — |
| NFR-02 | TC-32 | — |
| NFR-04 | TC-12 | — |
| NFR-07 | TC-86 | — |
| NFR-09 | TC-36 | — |
| NFR-14 | TC-11 | — |
| NFR-16 | TC-65, TC-66 | — |
| NFR-17 | TC-50 | — |
| NFR-18 | TC-63 | — |

Every requirement of section 5.4 that has a test is listed; all of FR-01 to FR-29 are covered at API level, and the user-facing functions of all four roles are covered at E2E level.

## 5.12.3 Test Cases and Test Results

All results in this section come from the runs on 2026-12-01. The test names in the table are the names of the automated tests in the repository; the column "Steps / input" gives the endpoint or the user journey that the test exercises. TC-01 to TC-92 are unit and API integration tests, TC-93 to TC-138 are the E2E tests E2E-01 to E2E-46.

**Table 5.12-3:** Test cases and results

| ID | Related FR | Description | Steps / input | Expected result | Actual result | Status |
|---|---|---|---|---|---|---|
| TC-01 | FR-28 | API: health endpoint answers ok without authentication | GET /api/health, no cookie | Health endpoint answers ok without authentication | As expected | Pass |
| TC-02 | FR-01 | API: login succeeds, returns the user DTO and sets an httpOnly labcore.sid cookie | POST /auth/login with seed student | Login succeeds, returns the user DTO and sets an httpOnly labcore.sid cookie | As expected | Pass |
| TC-03 | FR-01 | API: login with a wrong password gives the generic 401 message | POST /auth/login, wrong password | Login with a wrong password gives the generic 401 message | As expected | Pass |
| TC-04 | FR-01 | API: login with an unknown e-mail gives the same generic 401 message | POST /auth/login, unknown e-mail | Login with an unknown e-mail gives the same generic 401 message | As expected | Pass |
| TC-05 | FR-01 | API: login with a malformed e-mail is rejected by validation with field errors | POST /auth/login, malformed e-mail | Login with a malformed e-mail is rejected by validation with field errors | As expected | Pass |
| TC-06 | FR-01, FR-26 | API: inactive users cannot log in | Login of a deactivated user | Inactive users cannot log in | As expected | Pass |
| TC-07 | FR-02 | API: GET /auth/me without a session is 401 | GET /auth/me without cookie | GET /auth/me without a session is 401 | As expected | Pass |
| TC-08 | FR-02 | API: GET /auth/me returns the logged-in user | GET /auth/me with session | GET /auth/me returns the logged-in user | As expected | Pass |
| TC-09 | FR-02 | API: logout ends the session | POST /auth/logout, then GET /auth/me | Logout ends the session | As expected | Pass |
| TC-10 | FR-26 | API: a session of a user deactivated later is rejected | Deactivate user, reuse old session | A session of a user deactivated later is rejected | As expected | Pass |
| TC-11 | NFR-14 | API: unknown routes return a 404 error envelope | GET unknown route | Unknown routes return a 404 error envelope | As expected | Pass |
| TC-12 | NFR-04 | API: malformed JSON bodies return a 400 error envelope | POST malformed JSON body | Malformed JSON bodies return a 400 error envelope | As expected | Pass |
| TC-13 | FR-27 | Unit: reservation state machine follows the transition table | Transition table, all state/action pairs | Reservation state machine follows the transition table | As expected | Pass |
| TC-14 | FR-27, FR-03 | Unit: reservation state machine throws Conflict for illegal moves and Forbidden for wrong roles | Illegal moves and wrong roles | Reservation state machine throws Conflict for illegal moves and Forbidden for wrong roles | As expected | Pass |
| TC-15 | FR-27 | Unit: ticket state machine allows open -> in_progress -> resolved only | Ticket transition table | Ticket state machine allows open -> in_progress -> resolved only | As expected | Pass |
| TC-16 | FR-09 | Unit: eligibility policy accepts a valid request and reports the first failing rule | Policy with C1-C4 inputs | Eligibility policy accepts a valid request and reports the first failing rule | As expected | Pass |
| TC-17 | FR-09 | Unit: eligibility policy enforces the due-date window (future, at most 14 days) | Policy with due dates at the window edges | Eligibility policy enforces the due-date window (future, at most 14 days) | As expected | Pass |
| TC-18 | FR-04 | API: lists the 12 seeded items sorted by asset code with pagination metadata | GET /equipment | Lists the 12 seeded items sorted by asset code with pagination metadata | As expected | Pass |
| TC-19 | FR-04 | API: paginates: page 3 of size 5 holds the last 2 items | GET /equipment?page=3&pageSize=5 | Paginates: page 3 of size 5 holds the last 2 items | As expected | Pass |
| TC-20 | FR-04 | API: filters by status, category and free-text search (case-insensitive) | GET /equipment with status, category, q | Filters by status, category and free-text search (case-insensitive) | As expected | Pass |
| TC-21 | FR-04 | API: rejects invalid query parameters | GET /equipment with invalid query | Rejects invalid query parameters | As expected | Pass |
| TC-22 | FR-04 | API: lists the distinct categories | GET /equipment/categories | Lists the distinct categories | As expected | Pass |
| TC-23 | FR-05 | API: detail shows reservation and ticket history to staff | GET /equipment/:id as staff | Detail shows reservation and ticket history to staff | As expected | Pass |
| TC-24 | FR-05 | API: detail only shows a student their own reservations | GET /equipment/:id as student | Detail only shows a student their own reservations | As expected | Pass |
| TC-25 | FR-05 | API: detail of an unknown id is 404 and of a malformed id is 400 | GET /equipment/999999 and /equipment/abc | Detail of an unknown id is 404 and of a malformed id is 400 | As expected | Pass |
| TC-26 | FR-06 | API: staff can add equipment (201, status available) | POST /equipment as staff | Staff can add equipment (201, status available) | As expected | Pass |
| TC-27 | FR-06 | API: a duplicate asset code is a 409 | POST /equipment with existing asset code | A duplicate asset code is a 409 | As expected | Pass |
| TC-28 | FR-06 | API: an invalid asset code or missing fields are a 400 | POST /equipment with bad code / missing fields | An invalid asset code or missing fields are a 400 | As expected | Pass |
| TC-29 | FR-07 | API: staff can edit equipment; empty updates and duplicate codes are rejected | PATCH /equipment/:id (empty, duplicate code) | Staff can edit equipment; empty updates and duplicate codes are rejected | As expected | Pass |
| TC-30 | FR-08 | API: retire works only for available equipment | POST /equipment/:id/retire (available / not available) | Retire works only for available equipment | As expected | Pass |
| TC-31 | FR-08, FR-09 | API: retired equipment can no longer be reserved | Reserve a retired item | Retired equipment can no longer be reserved | As expected | Pass |
| TC-32 | FR-03, NFR-02 | API: protected endpoints return 401 without a session | Every protected endpoint without cookie | Protected endpoints return 401 without a session | As expected | Pass |
| TC-33 | FR-03 | API: a student cannot approve a reservation | Student POST /reservations/:id/approve | A student cannot approve a reservation | As expected | Pass |
| TC-34 | FR-03 | API: a technician cannot create equipment | Technician POST /equipment | A technician cannot create equipment | As expected | Pass |
| TC-35 | FR-03, FR-21 | API: staff cannot resolve a ticket (technicians only) | Staff POST /tickets/:id/resolve | Staff cannot resolve a ticket (technicians only) | As expected | Pass |
| TC-36 | FR-03, NFR-09 | API: students cannot see tickets, audit logs or the user list | Student GET /tickets, /audit-logs, /users | Students cannot see tickets, audit logs or the user list | As expected | Pass |
| TC-37 | FR-03 | API: only students can create reservations | Staff POST /reservations | Only students can create reservations | As expected | Pass |
| TC-38 | FR-03 | API: students cannot manage equipment | Student equipment write calls | Students cannot manage equipment | As expected | Pass |
| TC-39 | FR-03, FR-26 | API: only admins can manage users | Non-admin POST/PATCH /users | Only admins can manage users | As expected | Pass |
| TC-40 | FR-09 | API: C1: reserving equipment that is not available is 409 | C1: POST /reservations on a reserved item | C1: reserving equipment that is not available is 409 | As expected | Pass |
| TC-41 | FR-09 | API: C1: reserving a non-existent equipment id is 409 "Equipment is not available" | C1: POST /reservations with unknown id | C1: reserving a non-existent equipment id is 409 "Equipment is not available" | As expected | Pass |
| TC-42 | FR-09 | API: C1 is checked before C2 (unavailable equipment wins over overdue loan) | C1 and C2 both violated | C1 is checked before C2 (unavailable equipment wins over overdue loan) | As expected | Pass |
| TC-43 | FR-09 | API: C2: a student with an overdue loan cannot reserve | C2: student with an overdue loan | C2: a student with an overdue loan cannot reserve | As expected | Pass |
| TC-44 | FR-09, FR-10 | API: creating a reservation succeeds: pending, default due date about 7 days, equipment becomes reserved | POST /reservations without dueAt | Creating a reservation succeeds: pending, default due date about 7 days, equipment becomes reserved | As expected | Pass |
| TC-45 | FR-09 | API: C3: a student with 3 active reservations cannot create a 4th | C3: 4th active reservation | C3: a student with 3 active reservations cannot create a 4th | As expected | Pass |
| TC-46 | FR-09 | API: C4: a due date in the past is a 400 validation error | C4: dueAt in the past | C4: a due date in the past is a 400 validation error | As expected | Pass |
| TC-47 | FR-09 | API: C4: a due date more than 14 days ahead is a 400 validation error | C4: dueAt now + 15 days | C4: a due date more than 14 days ahead is a 400 validation error | As expected | Pass |
| TC-48 | FR-09 | API: C4: a due date within 14 days is accepted | C4: dueAt within 14 days | C4: a due date within 14 days is accepted | As expected | Pass |
| TC-49 | FR-10 | API: a too-short purpose is rejected by validation | POST /reservations with purpose of 2 characters | A too-short purpose is rejected by validation | As expected | Pass |
| TC-50 | FR-29, NFR-17 | API: two students racing for the same item: exactly one wins, the other gets 409 | Two parallel POST /reservations for one item | Two students racing for the same item: exactly one wins, the other gets 409 | As expected | Pass |
| TC-51 | FR-11 | API: a student can cancel their own pending reservation and the equipment is released | POST /reservations/:id/cancel as owner | A student can cancel their own pending reservation and the equipment is released | As expected | Pass |
| TC-52 | FR-11 | API: a student cannot cancel another student's reservation (403) | Cancel as another student | A student cannot cancel another student's reservation (403) | As expected | Pass |
| TC-53 | FR-11, FR-27 | API: cancelling a reservation that is already approved is an illegal transition (409) | Cancel an approved reservation | Cancelling a reservation that is already approved is an illegal transition (409) | As expected | Pass |
| TC-54 | FR-13 | API: approving a pending reservation checks the equipment out and records who decided | POST /reservations/:id/approve | Approving a pending reservation checks the equipment out and records who decided | As expected | Pass |
| TC-55 | FR-13, FR-27 | API: approving the same reservation twice is a 409 | Approve twice | Approving the same reservation twice is a 409 | As expected | Pass |
| TC-56 | FR-14 | API: rejecting requires a reason; with a reason the equipment is released | POST /reservations/:id/reject (without / with reason) | Rejecting requires a reason; with a reason the equipment is released | As expected | Pass |
| TC-57 | FR-27 | API: returning a pending reservation is an illegal transition (409) | Return a pending reservation | Returning a pending reservation is an illegal transition (409) | As expected | Pass |
| TC-58 | FR-15 | API: returning in good condition marks the loan returned and frees the equipment | POST /reservations/:id/return, condition ok | Returning in good condition marks the loan returned and frees the equipment | As expected | Pass |
| TC-59 | FR-12, FR-18 | API: students only see their own reservations; staff can filter overdue loans | GET /reservations as student / staff, view=overdue | Students only see their own reservations; staff can filter overdue loans | As expected | Pass |
| TC-60 | FR-12 | API: reservation list is paginated and newest first | GET /reservations with paging | Reservation list is paginated and newest first | As expected | Pass |
| TC-61 | FR-27 | API: acting on an unknown reservation is 404 and a bad id is 400 | Approve/reject/return unknown or malformed id | Acting on an unknown reservation is 404 and a bad id is 400 | As expected | Pass |
| TC-62 | FR-16, FR-17 | API: faulty return creates exactly one ticket, locks the equipment and auto-assigns the least-loaded technician | Return faulty with description and priority | Faulty return creates exactly one ticket, locks the equipment and auto-assigns the least-loaded technician | As expected | Pass |
| TC-63 | FR-24, NFR-18 | API: the faulty return writes audit rows for the reservation and the ticket | Faulty return, then GET /audit-logs | The faulty return writes audit rows for the reservation and the ticket | As expected | Pass |
| TC-64 | FR-17 | API: the next faulty return goes to the other technician once loads are equal (ties: lowest id) | Second faulty return with equal load | The next faulty return goes to the other technician once loads are equal (ties: lowest id) | As expected | Pass |
| TC-65 | FR-16, NFR-16 | API: a failure while creating the ticket rolls the whole return back (no partial state) | Forced failure in ticket insertion | A failure while creating the ticket rolls the whole return back (no partial state) | As expected | Pass |
| TC-66 | FR-16, NFR-16 | API: after a rolled-back attempt the same return can be retried successfully | Retry after rollback | After a rolled-back attempt the same return can be retried successfully | As expected | Pass |
| TC-67 | FR-16 | API: a faulty return without a description or with an invalid priority is rejected before anything changes | Faulty return without description / bad priority | A faulty return without a description or with an invalid priority is rejected before anything changes | As expected | Pass |
| TC-68 | FR-27, FR-16 | API: returning the same reservation twice is a 409 and creates no second ticket | Return twice | Returning the same reservation twice is a 409 and creates no second ticket | As expected | Pass |
| TC-69 | FR-03 | API: students cannot perform the return inspection | Student POST /reservations/:id/return | Students cannot perform the return inspection | As expected | Pass |
| TC-70 | FR-19 | API: lists tickets with the open one first, supports filters and pagination | GET /tickets with filters and paging | Lists tickets with the open one first, supports filters and pagination | As expected | Pass |
| TC-71 | FR-19 | API: returns a single ticket and 404 for an unknown one | GET /tickets/:id (known and unknown) | Returns a single ticket and 404 for an unknown one | As expected | Pass |
| TC-72 | FR-22 | API: staff can reassign an open ticket to another technician | POST /tickets/:id/assign | Staff can reassign an open ticket to another technician | As expected | Pass |
| TC-73 | FR-22 | API: assigning to a user who is not a technician is rejected (409) | Assign to a student | Assigning to a user who is not a technician is rejected (409) | As expected | Pass |
| TC-74 | FR-22, FR-03 | API: assigning to an unknown user is 404; a technician may not assign (403) | Assign to unknown id; assign as technician | Assigning to an unknown user is 404; a technician may not assign (403) | As expected | Pass |
| TC-75 | FR-20, FR-03 | API: a technician cannot start a ticket assigned to a colleague (403) and staff cannot start at all (403) | Start by colleague / by staff | A technician cannot start a ticket assigned to a colleague (403) and staff cannot start at all (403) | As expected | Pass |
| TC-76 | FR-21, FR-27 | API: resolving a ticket that was never started is an illegal transition (409) | Resolve an open ticket | Resolving a ticket that was never started is an illegal transition (409) | As expected | Pass |
| TC-77 | FR-20 | API: the assignee starts the ticket: status in_progress with startedAt set | POST /tickets/:id/start by assignee | The assignee starts the ticket: status in_progress with startedAt set | As expected | Pass |
| TC-78 | FR-20, FR-27 | API: starting the same ticket twice is a 409 | Start twice | Starting the same ticket twice is a 409 | As expected | Pass |
| TC-79 | FR-21, FR-03 | API: a technician who is not the assignee cannot resolve (403) | Resolve by non-assignee | A technician who is not the assignee cannot resolve (403) | As expected | Pass |
| TC-80 | FR-21 | API: resolving needs a meaningful note (400) | Resolve with a 3-character note | Resolving needs a meaningful note (400) | As expected | Pass |
| TC-81 | FR-21 | API: the assignee resolves the ticket: equipment becomes available again | POST /tickets/:id/resolve by assignee | The assignee resolves the ticket: equipment becomes available again | As expected | Pass |
| TC-82 | FR-27, FR-22 | API: a resolved ticket cannot be resolved again or reassigned (409) | Resolve / assign a resolved ticket | A resolved ticket cannot be resolved again or reassigned (409) | As expected | Pass |
| TC-83 | FR-20 | API: starting an unassigned ticket assigns it to the technician who starts it | Start an unassigned ticket | Starting an unassigned ticket assigns it to the technician who starts it | As expected | Pass |
| TC-84 | FR-24 | API: ticket actions write audit rows | Assign, start, resolve, then audit query | Ticket actions write audit rows | As expected | Pass |
| TC-85 | FR-23 | API: dashboard statistics match the seeded demo data | GET /dashboard/stats on seed data | Dashboard statistics match the seeded demo data | As expected | Pass |
| TC-86 | FR-26 | API: staff can list users and filter by role | GET /users?role=technician | Staff can list users and filter by role | As expected | Pass |
| TC-87 | FR-26 | API: admin creates a user (201) and the new user can log in | POST /users, then login | Admin creates a user (201) and the new user can log in | As expected | Pass |
| TC-88 | FR-26 | API: creating a user validates input and rejects duplicate e-mails | POST /users invalid and duplicate | Creating a user validates input and rejects duplicate e-mails | As expected | Pass |
| TC-89 | FR-26 | API: admin can change another user role and deactivate them | PATCH /users/:id role and isActive | Admin can change another user role and deactivate them | As expected | Pass |
| TC-90 | FR-26 | API: an admin cannot deactivate or demote their own account (409) | PATCH /users/:self | An admin cannot deactivate or demote their own account (409) | As expected | Pass |
| TC-91 | FR-26 | API: updating users validates the payload and the id | PATCH /users with bad payload / id | Updating users validates the payload and the id | As expected | Pass |
| TC-92 | FR-25 | API: the audit log lists seeded and new entries newest first, with filters and pagination | GET /audit-logs with filters and paging | The audit log lists seeded and new entries newest first, with filters and pagination | As expected | Pass |
| TC-93 (E2E-01) | FR-01, FR-03 | E2E: login succeeds for every role and shows the role-specific navigation | UI steps in Chromium, see `01-auth.spec.ts` | Login succeeds for every role and shows the role-specific navigation | As expected | Pass |
| TC-94 (E2E-02) | FR-01 | E2E: login fails with a wrong password and an unknown e-mail (generic message) | UI steps in Chromium, see `01-auth.spec.ts` | Login fails with a wrong password and an unknown e-mail (generic message) | As expected | Pass |
| TC-95 (E2E-03) | FR-01 | E2E: login form validates empty and malformed input | UI steps in Chromium, see `01-auth.spec.ts` | Login form validates empty and malformed input | As expected | Pass |
| TC-96 (E2E-04) | FR-01 | E2E: demo account buttons fill the form and sign in | UI steps in Chromium, see `01-auth.spec.ts` | Demo account buttons fill the form and sign in | As expected | Pass |
| TC-97 (E2E-05) | FR-02 | E2E: logout ends the session and protected pages redirect to login | UI steps in Chromium, see `01-auth.spec.ts` | Logout ends the session and protected pages redirect to login | As expected | Pass |
| TC-98 (E2E-06) | FR-02, FR-03 | E2E: unauthenticated visit is sent to login and returns to the requested page afterwards | UI steps in Chromium, see `01-auth.spec.ts` | Unauthenticated visit is sent to login and returns to the requested page afterwards | As expected | Pass |
| TC-99 (E2E-07) | FR-03 | E2E: a student cannot open the desk, users or audit pages (redirected to the dashboard) | UI steps in Chromium, see `01-auth.spec.ts` | A student cannot open the desk, users or audit pages (redirected to the dashboard) | As expected | Pass |
| TC-100 (E2E-08) | FR-03 | E2E: a technician cannot open the desk, users, audit or my-reservations pages | UI steps in Chromium, see `01-auth.spec.ts` | A technician cannot open the desk, users, audit or my-reservations pages | As expected | Pass |
| TC-101 (E2E-09) | FR-03 | E2E: staff cannot open the users page but can open the audit log; admin can open all | UI steps in Chromium, see `01-auth.spec.ts` | Staff cannot open the users page but can open the audit log; admin can open all | As expected | Pass |
| TC-102 (E2E-10) | FR-02 | E2E: an unknown route falls back to the dashboard and the session survives a reload | UI steps in Chromium, see `01-auth.spec.ts` | An unknown route falls back to the dashboard and the session survives a reload | As expected | Pass |
| TC-103 (E2E-11) | FR-04 | E2E: student browses the paginated catalogue and sees statuses | UI steps in Chromium, see `02-student.spec.ts` | Student browses the paginated catalogue and sees statuses | As expected | Pass |
| TC-104 (E2E-12) | FR-04 | E2E: student searches by name and sees an empty state that can be cleared | UI steps in Chromium, see `02-student.spec.ts` | Student searches by name and sees an empty state that can be cleared | As expected | Pass |
| TC-105 (E2E-13) | FR-04 | E2E: student filters by status and by category | UI steps in Chromium, see `02-student.spec.ts` | Student filters by status and by category | As expected | Pass |
| TC-106 (E2E-14) | FR-03, FR-09 | E2E: student sees Request only on available items and no staff actions | UI steps in Chromium, see `02-student.spec.ts` | Student sees Request only on available items and no staff actions | As expected | Pass |
| TC-107 (E2E-15) | FR-09, FR-10 | E2E: request dialog validates purpose and due date | UI steps in Chromium, see `02-student.spec.ts` | Request dialog validates purpose and due date | As expected | Pass |
| TC-108 (E2E-16) | FR-09, FR-12 | E2E: student requests an item, sees it reserved and in My reservations | UI steps in Chromium, see `02-student.spec.ts` | Student requests an item, sees it reserved and in My reservations | As expected | Pass |
| TC-109 (E2E-17) | FR-11 | E2E: student cancels a pending reservation and the item is available again | UI steps in Chromium, see `02-student.spec.ts` | Student cancels a pending reservation and the item is available again | As expected | Pass |
| TC-110 (E2E-18) | FR-09 | E2E: student hits the limit of three active reservations (business rule message) | UI steps in Chromium, see `02-student.spec.ts` | Student hits the limit of three active reservations (business rule message) | As expected | Pass |
| TC-111 (E2E-19) | FR-09, FR-18 | E2E: student with an overdue loan is blocked from requesting (eligibility message) | UI steps in Chromium, see `02-student.spec.ts` | Student with an overdue loan is blocked from requesting (eligibility message) | As expected | Pass |
| TC-112 (E2E-20) | FR-18 | E2E: overdue loans are highlighted on My reservations and on the dashboard | UI steps in Chromium, see `02-student.spec.ts` | Overdue loans are highlighted on My reservations and on the dashboard | As expected | Pass |
| TC-113 (E2E-21) | FR-05 | E2E: equipment detail shows the info and only the student own reservation history | UI steps in Chromium, see `02-student.spec.ts` | Equipment detail shows the info and only the student own reservation history | As expected | Pass |
| TC-114 (E2E-22) | FR-12, FR-18 | E2E: desk tabs show pending, checked-out, overdue and history reservations | UI steps in Chromium, see `03-staff.spec.ts` | Desk tabs show pending, checked-out, overdue and history reservations | As expected | Pass |
| TC-115 (E2E-23) | FR-13 | E2E: staff approves a pending request (confirmation dialog, then checked out) | UI steps in Chromium, see `03-staff.spec.ts` | Staff approves a pending request (confirmation dialog, then checked out) | As expected | Pass |
| TC-116 (E2E-24) | FR-14 | E2E: staff rejects a request: the reason is required, then the item is available again | UI steps in Chromium, see `03-staff.spec.ts` | Staff rejects a request: the reason is required, then the item is available again | As expected | Pass |
| TC-117 (E2E-25) | FR-15 | E2E: staff records a return in good condition | UI steps in Chromium, see `03-staff.spec.ts` | Staff records a return in good condition | As expected | Pass |
| TC-118 (E2E-26) | FR-16, FR-17 | E2E: faulty return validates the description, then opens an auto-assigned ticket | UI steps in Chromium, see `03-staff.spec.ts` | Faulty return validates the description, then opens an auto-assigned ticket | As expected | Pass |
| TC-119 (E2E-27) | FR-05 | E2E: equipment detail shows the reservation and fault-ticket history | UI steps in Chromium, see `03-staff.spec.ts` | Equipment detail shows the reservation and fault-ticket history | As expected | Pass |
| TC-120 (E2E-28) | FR-06 | E2E: staff adds equipment: field validation and duplicate asset code | UI steps in Chromium, see `03-staff.spec.ts` | Staff adds equipment: field validation and duplicate asset code | As expected | Pass |
| TC-121 (E2E-29) | FR-07 | E2E: staff edits equipment and the change shows in the catalogue | UI steps in Chromium, see `03-staff.spec.ts` | Staff edits equipment and the change shows in the catalogue | As expected | Pass |
| TC-122 (E2E-30) | FR-08 | E2E: staff retires an available item; busy items offer no Retire action | UI steps in Chromium, see `03-staff.spec.ts` | Staff retires an available item; busy items offer no Retire action | As expected | Pass |
| TC-123 (E2E-31) | FR-19, FR-22 | E2E: staff filters tickets and reassigns one to another technician | UI steps in Chromium, see `03-staff.spec.ts` | Staff filters tickets and reassigns one to another technician | As expected | Pass |
| TC-124 (E2E-32) | FR-24, FR-25 | E2E: audit log lists the events from this session and filters by entity | UI steps in Chromium, see `03-staff.spec.ts` | Audit log lists the events from this session and filters by entity | As expected | Pass |
| TC-125 (E2E-33) | FR-19 | E2E: technician dashboard shows own open tickets and no catalogue actions | UI steps in Chromium, see `04-technician.spec.ts` | Technician dashboard shows own open tickets and no catalogue actions | As expected | Pass |
| TC-126 (E2E-34) | FR-19 | E2E: tickets page defaults to "Assigned to me" and can show all tickets | UI steps in Chromium, see `04-technician.spec.ts` | Tickets page defaults to "Assigned to me" and can show all tickets | As expected | Pass |
| TC-127 (E2E-35) | FR-21, FR-23 | E2E: technician resolves a ticket with a note: validation, equipment available, KPIs change | UI steps in Chromium, see `04-technician.spec.ts` | Technician resolves a ticket with a note: validation, equipment available, KPIs change | As expected | Pass |
| TC-128 (E2E-36) | FR-17, FR-20, FR-21 | E2E: a new faulty return reaches the least-loaded technician, who starts and resolves it | UI steps in Chromium, see `04-technician.spec.ts` | A new faulty return reaches the least-loaded technician, who starts and resolves it | As expected | Pass |
| TC-129 (E2E-37) | FR-26 | E2E: admin sees all users; own row cannot be changed or deactivated | UI steps in Chromium, see `05-admin.spec.ts` | Admin sees all users; own row cannot be changed or deactivated | As expected | Pass |
| TC-130 (E2E-38) | FR-26 | E2E: create user: validation, duplicate e-mail, and switching role away from Student | UI steps in Chromium, see `05-admin.spec.ts` | Create user: validation, duplicate e-mail, and switching role away from Student | As expected | Pass |
| TC-131 (E2E-39) | FR-26 | E2E: the new user can sign in; admin changes the role and the navigation follows | UI steps in Chromium, see `05-admin.spec.ts` | The new user can sign in; admin changes the role and the navigation follows | As expected | Pass |
| TC-132 (E2E-40) | FR-26 | E2E: admin deactivates and reactivates a user; a deactivated user cannot sign in | UI steps in Chromium, see `05-admin.spec.ts` | Admin deactivates and reactivates a user; a deactivated user cannot sign in | As expected | Pass |
| TC-133 (E2E-41) | FR-24, FR-25 | E2E: user changes are written to the audit log; admin keeps staff abilities | UI steps in Chromium, see `05-admin.spec.ts` | User changes are written to the audit log; admin keeps staff abilities | As expected | Pass |
| TC-134 (E2E-42) | FR-23 | E2E: student dashboard: KPIs, own active loans with overdue highlighting, most fault-prone list | UI steps in Chromium, see `06-dashboard.spec.ts` | Student dashboard: KPIs, own active loans with overdue highlighting, most fault-prone list | As expected | Pass |
| TC-135 (E2E-43) | FR-18, FR-23 | E2E: second student dashboard highlights the overdue loan | UI steps in Chromium, see `06-dashboard.spec.ts` | Second student dashboard highlights the overdue loan | As expected | Pass |
| TC-136 (E2E-44) | FR-23 | E2E: technician dashboard: same KPIs, own ticket with actions | UI steps in Chromium, see `06-dashboard.spec.ts` | Technician dashboard: same KPIs, own ticket with actions | As expected | Pass |
| TC-137 (E2E-45) | FR-13, FR-23 | E2E: staff dashboard: pending and overdue panels; approving updates the KPIs | UI steps in Chromium, see `06-dashboard.spec.ts` | Staff dashboard: pending and overdue panels; approving updates the KPIs | As expected | Pass |
| TC-138 (E2E-46) | FR-23 | E2E: admin dashboard shows the staff panels and a KPI total that matches the catalogue | UI steps in Chromium, see `06-dashboard.spec.ts` | Admin dashboard shows the staff panels and a KPI total that matches the catalogue | As expected | Pass |

**Run summary (2026-12-01).**

```
$ npm test -w @labcore/api
 Test Files  8 passed (8)
      Tests  92 passed (92)
   Duration  20.52s

$ npx playwright test
  55 passed (1.9m)     # 46 E2E tests (E2E-01 ... E2E-46) + 9 screenshot scripts
```

**Table 5.12-4:** Totals

| Level | Executed | Passed | Failed | Pass rate |
|---|---|---|---|---|
| Unit (domain) | 5 | 5 | 0 | 100 % |
| API integration | 87 | 87 | 0 | 100 % |
| E2E | 46 | 46 | 0 | 100 % |
| **Total** | **138** | **138** | **0** | **100 %** |

The type check (`npm run typecheck` for `packages/shared`, `apps/api` and `apps/web`) finished without errors.

**Defects found and fixed during testing.** The first E2E runs exposed five defects in the web application; none was found by the API tests, which confirms that the E2E level adds value. All were fixed with minimal changes and all tests were re-run afterwards.

**Table 5.12-5:** Defects found by the E2E suite

| ID | Found by | Description | Fix | File |
|---|---|---|---|---|
| D-01 | E2E-09 | After signing out from a page (e.g. the audit log) and signing in as another user, the application returned to that previous page instead of the dashboard because the login redirect target was kept. | The redirect target is remembered only for visitors who have never signed in during the session. | `apps/web/src/auth/ProtectedRoute.tsx` |
| D-02 | E2E-45 | When a row left its list after an action (for example approving the last pending request on the dashboard) the success toast did not appear, because the mutation waited for the list refresh and the row was unmounted before its callbacks ran. | Cache invalidation after a mutation is now fire-and-forget. | `apps/web/src/api/keys.ts` |
| D-03 | E2E-36 | A technician saw the Start button on open tickets assigned to a colleague; the click ended in a "403 assigned to another technician" error. | The button is shown only for the assignee or for unassigned tickets (mirrors the API rule). | `apps/web/src/components/domain/TicketActions.tsx` |
| D-04 | E2E-32 | The audit log showed raw event names such as `FaultTicketAssigned`. | `humanize()` now splits camel case ("Fault ticket assigned"). | `apps/web/src/lib/format.ts` |
| D-05 | Screenshot review | The dashboard hint read "1 requests pending". | Singular and plural are handled. | `apps/web/src/pages/DashboardPage.tsx` |

No change to `packages/shared` and no change to the API was necessary. The API behaviour required by the contract (including the 409/403 messages and the least-loaded assignment) was confirmed by the tests unchanged.

**Limitations.** The E2E suite runs in Chromium only (NFR-22 requires a manual check in the other browsers); the login rate limit (NFR-03) is disabled under `NODE_ENV=test` and must be checked manually; performance requirements NFR-10 to NFR-12 and the usability test of NFR-13 were not measured automatically.

## 5.12.4 Source Code Repository and Running Instructions

**Repository:** <https://github.com/egemenergun/LabCore-SWE307> (folder `labcore-v2/`). The folder is an npm workspace with `packages/shared` (contract: types, Zod schemas, state tables), `apps/api` (Node.js/Express API), `apps/web` (React single-page application), `e2e/` (Playwright), and `docs/`.

**Prerequisites:** Docker (Option A); Node.js 22 or newer, npm and Docker for the database (Option B, development mode); free ports 8080 (A) or 3000, 5173 (B), and 5433 (database host port).

**Option A – complete stack in Docker (one command, demonstration mode).** The `full` profile of `docker-compose.yml` builds and starts three containers: `db` (PostgreSQL 16, host port 5433), `api` (Node.js 22; migrates the schema and seeds the demo data when the database is empty, then starts the server; port 3000 is reachable inside the Docker network only) and `web` (Nginx serving the Vite build and proxying `/api` to `api:3000`).

```bash
git clone https://github.com/egemenergun/LabCore-SWE307.git
cd LabCore-SWE307/labcore-v2
docker compose --profile full up -d --build
# open http://localhost:8080      (docker compose --profile full down stops the stack)
```

The API container runs with `NODE_ENV=production`, which refuses to start without a non-default `SESSION_SECRET` (the compose file supplies a local demo value, overridable through the environment) and defaults `COOKIE_SECURE` to true; because the local demonstration uses plain HTTP, the compose file sets `COOKIE_SECURE=false`.

**Option B – development mode (hot reload, used for the test runs).**

```bash
git clone https://github.com/egemenergun/LabCore-SWE307.git
cd LabCore-SWE307/labcore-v2
cp .env.example .env        # development values
npm install                 # installs all workspaces
npm run db:up               # PostgreSQL 16 in Docker on localhost:5433
npm run db:migrate          # creates the schema
npm run db:reset            # loads the demo data (can be repeated at any time)
npm run dev:api             # terminal 1: API on http://localhost:3000
npm run dev:web             # terminal 2: web application on http://localhost:5173
```

Open <http://localhost:5173> (Option A: <http://localhost:8080>) and sign in with one of the demo accounts. The password of all accounts is `LabCore!2026`; the login page also offers one-click buttons.

**Table 5.12-6:** Demo accounts

| Name | E-mail | Role |
|---|---|---|
| Ali Demir | student@labcore.test | Student |
| Zeynep Arslan | student2@labcore.test | Student (has an overdue loan) |
| Ayşe Yılmaz | staff@labcore.test | Lab Staff |
| Mehmet Kaya | tech@labcore.test | Technician |
| Can Öztürk | tech2@labcore.test | Technician |
| System Admin | admin@labcore.test | Administrator |

**Running the tests:**

```bash
npm run typecheck           # TypeScript, all workspaces
npm test                    # unit + API integration tests (92 tests, needs the database container)
npm run test:e2e            # Playwright: starts API and web server itself, resets the demo data first
npx playwright test e2e/screenshots.spec.ts   # regenerates docs/screenshots/*.png
```

`npm run test:e2e` reuses API and web servers that are already running on ports 3000 and 5173; it leaves the development database reseeded with the demo data. `npm run db:down` stops the database container.
