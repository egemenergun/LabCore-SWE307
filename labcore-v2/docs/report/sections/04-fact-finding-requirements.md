# 5.4 Fact-Finding and Requirements Analysis

## 5.4.1 Fact-Finding Techniques Used

Four complementary fact-finding techniques were planned, following the classification in [@dennis2015] and [@kendall2014]: a **survey** (breadth: many respondents, quantitative), **interviews** (depth: how and why), **direct observation** (what people actually do, as opposed to what they say) and **document review** (existing records and rules). Using several techniques allows findings to be cross-checked (triangulation). All instruments are anonymous or use role labels only, in accordance with the Law on the Protection of Personal Data [@kvkk2016]; the instruments are stored in the repository folder `docs/fact-finding/` and the collected evidence in `docs/fact-finding/results/`.

**Table 5.4-1:** Fact-finding techniques, participants and instruments.

| ID | Technique | Purpose | Participants (target) | Date | Conducted by | Instrument |
|---|---|---|---|---|---|---|
| FF-S1 | Online survey (Google Forms), students | Frequency of borrowing, request channel, waiting time, unavailable/broken devices, interest in online booking, preferred features | ≥ 20 students (actual: **[TEAM INPUT REQUIRED]**) | **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | `docs/fact-finding/survey-students.md` |
| FF-S2 | Online survey, lab staff / technicians | Time per loan, fault reporting, devices out of service, repair time, history tracking | ≥ 3 staff/technicians (actual: **[TEAM INPUT REQUIRED]**) | **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | `docs/fact-finding/survey-staff-technicians.md` |
| FF-I1 | Semi-structured interviews | Detailed process, rules, fault handling, problems, expectations of the new system | 1 lab staff member, 1 technician (optional: lab coordinator) – actual: **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | `docs/fact-finding/interview-guide.md` |
| FF-O1 | Direct observation (30 min at a lab desk) | Real steps, durations, waiting, errors, workarounds | 1 observation session | **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | `docs/fact-finding/observation-checklist.md` |
| FF-D1 | Document review | Logbook, usage rules, fault reports, inventory list | All available artefacts (actual: **[TEAM INPUT REQUIRED]**) | **[TEAM INPUT REQUIRED]** | **[TEAM INPUT REQUIRED]** | `docs/fact-finding/document-review.md` |

Planned collection window: 1–3 December 2026 (deadline 3 Dec 2026); the first iteration (a Flask/SQLite prototype) was built before the fact-finding from the course brief and is therefore validated and corrected by the findings below.

### Results – student survey (FF-S1)

> **[TEAM INPUT REQUIRED]** Report the number of valid responses (n) and the response period. Do not report figures that are not in the exported CSV.

**Table 5.4-2:** Student survey results (to be completed from `students-survey-responses.csv`).

| Question (short) | Result |
|---|---|
| Q2 Borrowing frequency | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q3 Current request channel | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q4 Waiting time until receiving a device | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q5 Times device was unavailable last semester | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q6 Received broken device | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q7 Feedback after reporting a broken device | **[TEAM INPUT REQUIRED]** distribution (n, %) |
| Q8–Q12 Likert items (mean ± SD, % agree) | **[TEAM INPUT REQUIRED]** per item |
| Q13 Preferred features (top 3) | **[TEAM INPUT REQUIRED]** counts |

> **[TEAM INPUT REQUIRED]** Insert the Google Forms summary screenshot (`results/students-survey-summary.png`) and 2–3 anonymised quotes from Q14, grouped by theme.

### Results – staff/technician survey (FF-S2)

> **[TEAM INPUT REQUIRED]** Report n and, because n is small, counts rather than percentages for: loans per week (Q3), minutes per loan (Q4) and per return (Q5), recording method (Q6), fault reporting channel (Q8), devices out of service (Q9), time to repair (Q10), history lookup (Q11), assignment rule (Q12), and medians for Likert items Q13–Q15.

### Results – interviews (FF-I1)

> **[TEAM INPUT REQUIRED]** For each interview (INT-1, INT-2, optional INT-3): interviewee role (anonymised), date, duration, and 3–5 key findings with anonymised quotes. Confirm which loan rules apply in practice (loan duration, number of items) and how faults are escalated.

### Results – observation (FF-O1)

> **[TEAM INPUT REQUIRED]** Report: lab, date, duration, number of interactions observed, mean time per loan and per return, mean waiting time, number of unavailable-device cases, errors and workarounds observed (from `observation-OBS-1.md`).

### Results – document review (FF-D1)

> **[TEAM INPUT REQUIRED]** Summarise the findings table (`document-review-findings.md`): which fields are recorded, share of entries without return date or condition, usage-rule differences from the LabCore business rules, quality of fault reports.

### Synthesis

> **[TEAM INPUT REQUIRED]** State in 4–6 sentences which problems were confirmed, rejected or newly discovered by the data, and which functional requirements (FR-xx) were added or changed as a result.

**Table 5.4-3:** Evidence files expected in `docs/fact-finding/results/`.

| # | Evidence file | Content | Supports | Status |
|---|---|---|---|---|
| E1 | `students-survey-responses.csv` | Anonymous raw responses, student survey | Table 5.4-2 | **[TEAM INPUT REQUIRED]** attach |
| E2 | `students-survey-summary.png` | Google Forms summary screenshot | Table 5.4-2 | **[TEAM INPUT REQUIRED]** attach |
| E3 | `staff-survey-responses.csv` | Anonymous raw responses, staff survey | Staff survey results | **[TEAM INPUT REQUIRED]** attach |
| E4 | `staff-survey-summary.png` | Form summary screenshot, staff survey | Staff survey results | **[TEAM INPUT REQUIRED]** attach |
| E5 | `interview-INT-1-notes.md`, `interview-INT-2-notes.md` | Anonymised interview notes | Interview results | **[TEAM INPUT REQUIRED]** attach |
| E6 | `observation-OBS-1.md` | Completed recording table and summary | Observation results | **[TEAM INPUT REQUIRED]** attach |
| E7 | `document-review-findings.md`, `logbook-sample-anonymised.jpg` | Findings table, logbook photo without personal data | Document review | **[TEAM INPUT REQUIRED]** attach |
| E8 | `form-links.txt` | Links to the two Google Forms | Table 5.4-1 | **[TEAM INPUT REQUIRED]** attach |

## 5.4.2 Fishbone (Cause-and-Effect) Diagram

The fishbone (Ishikawa) diagram [@ishikawa1990] structures the possible causes of one problem (the *effect*) into categories. The effect analysed is:

> **"Lab equipment is often unavailable, lost, or returned damaged without follow-up."**

![Figure 5.4-1: Fishbone diagram – lab equipment is often unavailable, lost, or returned damaged without follow-up](../../diagrams/png/fishbone.png)

The diagram has six bones. The causes below are hypotheses derived from the problem analysis and are confirmed or rejected by the fact-finding results (section 5.4.1); the last column names the requirement group through which LabCore addresses each root cause.

**Table 5.4-4:** Fishbone bones, causes and system response.

| Bone | Typical causes | Root cause the system addresses | Addressed by |
|---|---|---|---|
| **Process / Methods** | Requests handled ad hoc at the desk; no standard return inspection; no defined route from fault report to repair; no step that blocks a faulty device from being lent again | Missing, non-standard loan-to-repair process | FR-09, FR-13–FR-17, FR-27 (state machines, return inspection, automatic ticket) |
| **People** | Staff overloaded at peak times; students unaware of rules; technicians do not know which fault is theirs or how urgent it is; responsibility for a device is unclear | Unclear ownership of devices and faults | FR-01–FR-03 (roles), FR-17, FR-22 (assignment of tickets), FR-12 (students see their own loans) |
| **Technology / Tools** | Paper logbook or spreadsheet; e-mail and messages for faults; no barcode or status field; no search | No shared, real-time record | FR-04, FR-05 (catalogue and status), FR-12, FR-23 (dashboard) |
| **Policies / Rules** | Loan limits not enforced; students with overdue items can borrow again; no rule about damaged devices or consequences | Rules exist on paper but are not enforced | FR-09 (decision table C1–C4), FR-18 (overdue) |
| **Information / Data** | No history of loans and faults per device; unknown who holds what; no failure statistics; no audit trail | Missing information for decisions and accountability | FR-24, FR-25 (audit log), FR-23 (most-faulty equipment), FR-05 |
| **Environment / Resources** | Few staff and technicians for four labs; limited spare devices; devices dispersed over several buildings (A-Block, B-Block, C-Block) | Scarce resources are not used or scheduled efficiently | FR-04 (lab location and availability), FR-17 (least-loaded assignment), FR-23 |

Resources and environment are partly outside the control of a software system; the system therefore does not remove them but makes their effect visible (availability, workload, failure statistics).

## 5.4.3 Functional Requirements

Priority uses MoSCoW (**M**ust, **S**hould, **C**ould, **W**on't this release). "Source" names the stakeholder (SH-x, see section 5.2.3) and the technique that motivates the requirement; the label *Brief* denotes the course brief, *Fishbone* the cause analysis and *Fact-finding* an expected confirmation by the data of section 5.4.1. Requirements marked "Fact-finding" must be re-checked once the results are available.

**Table 5.4-5:** Functional requirements.

| ID | Requirement | Priority | Source | Acceptance criterion |
|---|---|---|---|---|
| FR-01 | The system shall authenticate users by e-mail and password and start a session. | Must | SH-1..SH-3, Brief | Valid credentials return the user and set a session cookie; invalid credentials return 401 with a generic message. |
| FR-02 | The system shall allow a user to log out and to query the current user. | Must | Brief | After logout the session is invalid (401 on `/auth/me`); `/auth/me` returns the user for a valid session. |
| FR-03 | The system shall enforce role-based access (student, staff, technician, admin) on every protected function. | Must | SH-5, SH-6, Brief | Each endpoint rejects unauthenticated calls with 401 and calls by a wrong role with 403 (authorisation matrix tests). |
| FR-04 | The system shall list equipment with status, category and lab location, with free-text search and filters by status and category, paginated and sorted by asset code. | Must | SH-1, Survey Q8–Q9 | Searching "oscilloscope" returns only matching items; filter by status returns only items in that status; list is sorted by asset code. |
| FR-05 | The system shall show an equipment detail page with its reservation and ticket history; students shall see only their own reservations in it. | Should | SH-2, SH-3, Fishbone (Information) | Staff see all history; a student sees only own reservations for the same item. |
| FR-06 | The system shall let staff and admin add equipment with a unique asset code (`LAB-nnn`), name, category, lab and description. | Must | SH-2, Doc review | Creation returns 201; duplicate asset code returns 409; invalid code format returns 400. |
| FR-07 | The system shall let staff and admin edit equipment attributes. | Should | SH-2 | At least one field must be supplied; the changed values are shown in the catalogue and written to the audit log. |
| FR-08 | The system shall let staff and admin retire equipment only while its status is `available`. | Should | SH-2, SH-7 | Retiring an `available` item sets `retired`; retiring any other status returns 409. |
| FR-09 | The system shall create a reservation (status `pending`) only when the eligibility rules are satisfied, evaluated in the order C1 equipment is available, C2 student has no overdue loan, C3 student has fewer than 3 active reservations, C4 due date is in the future and ≤ 14 days; and shall return the specific message of the first failed rule. | Must | SH-1, SH-4, Brief, Fishbone (Policies) | Every rule of the reduced decision table in section 5.6.5 (RR1–RR5, which cover all 16 combinations of C1–C4) yields the specified outcome; on success the equipment becomes `reserved`. |
| FR-10 | The system shall assign a default due date of 7 days when the student gives none and shall require a purpose of at least 3 characters. | Must | SH-2 | A request without `dueAt` has due date now + 7 days; a purpose shorter than 3 characters returns 400. |
| FR-11 | The system shall let a student cancel their own pending reservation, setting the equipment to `available`. | Should | SH-1, Survey Q13 | Owner cancels `pending` → `cancelled`, equipment `available`; another user receives 403; a non-pending reservation returns 409. |
| FR-12 | The system shall list reservations (newest first) with views all/active/overdue/history; students shall see only their own. | Must | SH-1, SH-2 | A student never sees another student's reservation; staff can filter overdue and history. |
| FR-13 | The system shall let staff and admin approve a pending reservation (check-out), setting equipment to `checked_out` and recording the decider and check-out time. | Must | SH-2, Brief | `pending` → `approved`; `decidedBy` and `checkedOutAt` are set; approving a non-pending reservation returns 409. |
| FR-14 | The system shall let staff and admin reject a pending reservation with a reason (≥ 3 characters), setting equipment to `available`. | Must | SH-2 | `pending` → `rejected`; the reason is stored and visible to the student; empty reason returns 400. |
| FR-15 | The system shall let staff and admin record a return as OK, setting the reservation to `returned_ok` and the equipment to `available`. | Must | SH-2, Brief | `approved` → `returned_ok`; equipment `available`; `returnedAt` set. |
| FR-16 | The system shall let staff and admin record a return as faulty with an issue description (≥ 5 characters) and priority (default medium) and shall, in one transaction, set the reservation to `returned_faulty`, the equipment to `under_maintenance` and create a fault ticket (status `open`). | Must | SH-2, SH-3, Brief, Fishbone (Process) | After a faulty return exactly one ticket exists; if any step fails, no state changes; a missing description returns 400. |
| FR-17 | The system shall automatically assign a new ticket to the active technician with the fewest open and in-progress tickets (ties → lowest id) and leave it unassigned if no technician is active. | Must | SH-3, Brief | With technician A holding 2 tickets and B holding 1, a new ticket is assigned to B; with equal load the lower id is chosen. |
| FR-18 | The system shall flag an approved reservation as overdue when its due date has passed and show overdue loans to staff and on the dashboard. | Must | SH-2, SH-4, Fishbone (Policies) | A reservation with `approved` status and past `dueAt` has `isOverdue = true`; the Overdue tab lists it. |
| FR-19 | The system shall list fault tickets (open first, then priority high → low, newest first) with filters for status, priority and assignee (`me`); technicians see "assigned to me" by default. | Must | SH-3 | Ordering matches the rule; `assignedTo=me` returns only the technician's tickets. |
| FR-20 | The system shall let a technician start a ticket (status `in_progress`, start time recorded); an unassigned ticket is assigned to the technician. | Must | SH-3 | `open` → `in_progress`; `startedAt` set; starting a resolved ticket returns 409. |
| FR-21 | The system shall let the assigned technician resolve a ticket with a resolution note (≥ 5 characters), setting the ticket to `resolved` and the equipment to `available`. | Must | SH-3, Brief | `in_progress` → `resolved`; equipment `available`; non-assignee receives 403; empty note returns 400. |
| FR-22 | The system shall let staff and admin assign or reassign an open or in-progress ticket to an active technician without changing its status. | Should | SH-2, SH-3 | Assigning to a non-technician or inactive user returns 400/409; status stays unchanged; assignment is audited. |
| FR-23 | The system shall show a dashboard with equipment counts by status, pending/active/overdue reservations, open/in-progress tickets, tickets resolved in the last 30 days, average resolution time and the five most faulty devices. | Must | SH-4, SH-7, Brief | Each figure equals the corresponding database count for the seed data. |
| FR-24 | The system shall write an audit entry (entity, action, from/to status, actor, time) for every state change in the same transaction as the change. | Must | SH-6, SH-4, Fishbone (Information) | After any state-changing call an audit entry exists; if the transaction rolls back no entry remains. |
| FR-25 | The system shall let staff and admin view and filter the audit log by entity and entity id, newest first. | Should | SH-4, SH-6 | Filtering by entity returns only matching entries; students and technicians receive 403. |
| FR-26 | The system shall let an admin create users, change their role and deactivate them, and shall prevent an admin from deactivating or demoting themselves. | Must | SH-5, Brief | A new user can log in; deactivated user cannot log in; self-deactivation returns 409. |
| FR-27 | The system shall reject any reservation or ticket transition that is not allowed by the state-machine tables with a 409 conflict. | Must | Brief | Approving an already approved reservation, or resolving an `open` ticket, returns 409 and changes nothing. |
| FR-28 | The system shall offer a health-check endpoint for monitoring the running service. | Could | SH-5 | `GET /api/health` returns `{ status: "ok" }` without authentication. |
| FR-29 | The system shall prevent two active reservations for the same equipment at the same time, also under concurrent requests. | Must | SH-1, SH-2 | Two simultaneous requests for one item: exactly one succeeds, the other receives 409. |

Out of the release (**Won't**): e-mail/SMS notifications, SSO integration, barcode scanning, fines (see section 5.2.2).

## 5.4.4 Non-Functional Requirements

**Table 5.4-6:** Non-functional requirements.

| ID | Category | Requirement | Measurable criterion | Verification |
|---|---|---|---|---|
| NFR-01 | Security | The system shall store passwords only as salted bcrypt hashes. | Cost factor 12; no plain-text password in database or logs. | Code review, DB inspection |
| NFR-02 | Security | The system shall protect all non-public endpoints by session authentication and role checks. | 0 endpoints return data without the required role in the authorisation test matrix (401/403). | Automated tests |
| NFR-03 | Security | The system shall limit login attempts. | After 10 attempts in 15 minutes from one IP, the 11th returns 429. | Manual check (the limiter is skipped when `NODE_ENV=test`, so the automated suite does not exercise it) |
| NFR-04 | Security | The system shall validate all input on the server and use parameterised SQL. | 100 % of request bodies/queries pass a schema; no SQL built by string concatenation; mitigates injection (A03) of [@owasp2021]. | Code review, tests |
| NFR-05 | Security | The system shall set secure HTTP headers and restrict cross-origin access; session cookie is `HttpOnly`. | Security headers present on responses; only the configured origin is allowed. | Manual check, tests |
| NFR-06 | Privacy / KVKK | The system shall process only the personal data needed for the loan process (full name, e-mail, role, student number). | No additional personal attributes in the schema; data inventory documented. | Schema review |
| NFR-07 | Privacy / KVKK | Password hashes and session identifiers shall never be returned by the API. | 0 API responses contain hash fields. | Automated test |
| NFR-08 | Privacy / KVKK | Only demonstration data shall be used in the delivered system; fact-finding data shall be anonymous. | Seed contains only fictitious users; surveys collect no names or e-mails [@kvkk2016]. | Review |
| NFR-09 | Privacy / KVKK | Access to other students' loan data shall be limited to staff and admin. | A student request for another student's reservation returns 403/404. | Automated test |
| NFR-10 | Performance | List endpoints shall respond quickly for the expected data size. | p95 ≤ 500 ms for ≤ 1,000 equipment items and ≤ 10,000 reservations on a developer laptop. | Load script |
| NFR-11 | Performance | Pages shall load fast on the local network. | Largest content render ≤ 2 s on the local deployment. | Browser measurement |
| NFR-12 | Performance | The faulty-return workflow (status change, ticket, assignment, audit) shall complete within one second. | p95 ≤ 1 s. | Automated test timing |
| NFR-13 | Usability | A student shall be able to request equipment within a few steps. | At most 3 clicks from the catalogue and ≤ 60 s for a first-time user in the usability test. | Usability test |
| NFR-14 | Usability | Error messages shall state the cause in plain language (e.g. "You have overdue equipment; return it first"). | 100 % of business-rule rejections return a specific message. | Automated tests |
| NFR-15 | Usability | The interface shall be usable on desktop and phone. | Layout works from 360 px width without horizontal scrolling. | Manual check |
| NFR-16 | Reliability / integrity | Multi-step workflows shall be atomic. | On a forced failure in any step of the faulty return, 0 partial changes remain. | Automated test |
| NFR-17 | Reliability / integrity | The database shall enforce integrity (foreign keys, unique asset code, one active reservation per item). | Violations return 409; verified with concurrent requests. | Automated test |
| NFR-18 | Reliability / integrity | Every state change shall be recorded in the audit log. | 100 % of state-changing calls produce an audit entry. | Automated test |
| NFR-19 | Maintainability | The code shall use a layered architecture (routes, services, repositories) and shared types between front end and back end. | SQL only in repositories; at least 2 design patterns documented (5 implemented). | Code review |
| NFR-20 | Maintainability | Business logic shall be covered by automated tests. | ≥ 70 % line coverage of services and domain classes; all five reduced decision-table rules (covering the 16 combinations) tested. | Coverage report |
| NFR-21 | Portability | The complete system shall start with one command on any machine with Docker. | `docker compose --profile full up -d --build` brings up database, API and web (http://localhost:8080) within 5 minutes on a clean machine. | Manual test |
| NFR-22 | Portability | The web interface shall work in current versions of Chrome, Firefox, Edge and Safari. | All main flows pass on the four browsers. | Manual test |
| NFR-23 | Accessibility | The interface shall be operable by keyboard and have sufficient contrast. | All interactive elements reachable by Tab; text contrast ≥ 4.5:1 (WCAG 2.1 AA). | Manual check, tool |
| NFR-24 | Accessibility | Form fields shall have visible labels and error text. | 100 % of form inputs have an associated label. | Manual check |

## 5.4.5 Requirements Traceability Matrix

The matrix links each requirement to the use case (section 5.6.1, IDs UC-xx), the API endpoint (CONTRACT, §5) and the test cases. Test identifiers (TC-xx for unit and API tests, E2E-xx for end-to-end tests) are defined in Table 5.12-3; the coverage in both directions is given in Table 5.12-2.

**Table 5.4-7:** Traceability matrix (FR → use case → API endpoint → test).

| FR | Use case | API endpoint(s) | Test |
|---|---|---|---|
| FR-01 | UC-01 Log in | `POST /auth/login` | TC-02..06; E2E-01..04 |
| FR-02 | UC-01 Log in | `POST /auth/logout`, `GET /auth/me` | TC-07..09; E2E-05, E2E-06, E2E-10 |
| FR-03 | all | all protected endpoints (middleware) | TC-14, TC-32..39, TC-69, TC-74, TC-75, TC-79; E2E-01, E2E-06..09, E2E-14 |
| FR-04 | UC-02 Browse equipment | `GET /equipment`, `GET /equipment/categories` | TC-18..22; E2E-11..13 |
| FR-05 | UC-02 Browse equipment | `GET /equipment/:id` | TC-23..25; E2E-21, E2E-27 |
| FR-06 | UC-09 Manage equipment | `POST /equipment` | TC-26..28; E2E-28 |
| FR-07 | UC-09 Manage equipment | `PATCH /equipment/:id` | TC-29; E2E-29 |
| FR-08 | UC-09 Manage equipment | `POST /equipment/:id/retire` | TC-30, TC-31; E2E-30 |
| FR-09 | UC-03 Request reservation | `POST /reservations` | TC-16, TC-17, TC-31, TC-40..48; E2E-14..16, E2E-18, E2E-19 |
| FR-10 | UC-03 Request reservation | `POST /reservations` | TC-44, TC-49; E2E-15 |
| FR-11 | UC-04 Cancel reservation | `POST /reservations/:id/cancel` | TC-51..53; E2E-17 |
| FR-12 | UC-13 View reservations | `GET /reservations` | TC-59, TC-60; E2E-16, E2E-22 |
| FR-13 | UC-05 Approve/reject reservation | `POST /reservations/:id/approve` | TC-54, TC-55; E2E-23, E2E-45 |
| FR-14 | UC-05 Approve/reject reservation | `POST /reservations/:id/reject` | TC-56; E2E-24 |
| FR-15 | UC-06 Inspect return | `POST /reservations/:id/return` (condition ok) | TC-58; E2E-25 |
| FR-16 | UC-06 Inspect return | `POST /reservations/:id/return` (condition faulty) | TC-62, TC-65..68; E2E-26 |
| FR-17 | UC-06 Inspect return | `POST /reservations/:id/return` (internal assignment) | TC-62, TC-64; E2E-26, E2E-36 |
| FR-18 | UC-13 View reservations | `GET /reservations?view=overdue`, `GET /dashboard/stats` | TC-59; E2E-19, E2E-20, E2E-22, E2E-43 |
| FR-19 | UC-08 Resolve fault ticket | `GET /tickets`, `GET /tickets/:id` | TC-70, TC-71; E2E-31, E2E-33, E2E-34 |
| FR-20 | UC-08 Resolve fault ticket | `POST /tickets/:id/start` | TC-75, TC-77, TC-78, TC-83; E2E-36 |
| FR-21 | UC-08 Resolve fault ticket | `POST /tickets/:id/resolve` | TC-35, TC-76, TC-79..81; E2E-35, E2E-36 |
| FR-22 | UC-07 Assign ticket | `POST /tickets/:id/assign` | TC-72..74, TC-82; E2E-31 |
| FR-23 | UC-10 View dashboard | `GET /dashboard/stats` | TC-85; E2E-35, E2E-42..46 |
| FR-24 | UC-05, UC-06, UC-08, UC-09, UC-12 | internal (audit subscriber) | TC-63, TC-84; E2E-32, E2E-41 |
| FR-25 | UC-11 View audit log | `GET /audit-logs` | TC-92; E2E-32, E2E-41 |
| FR-26 | UC-12 Manage users | `GET /users`, `POST /users`, `PATCH /users/:id` | TC-06, TC-10, TC-39, TC-86..91; E2E-37..40 |
| FR-27 | UC-03..UC-08 | all state-changing endpoints (409) | TC-13..15, TC-53, TC-55, TC-57, TC-61, TC-68, TC-76, TC-78, TC-82 |
| FR-28 | – (operations) | `GET /health` | TC-01 |
| FR-29 | UC-03 Request reservation | `POST /reservations` (unique index) | TC-50 |

NFRs are verified as stated in the *Verification* column of Table 5.4-6; those that are automated are covered by the test cases NFR-02 → TC-32, NFR-04 → TC-12, NFR-07 → TC-86, NFR-09 → TC-36, NFR-14 → TC-11, NFR-16 → TC-65, TC-66, NFR-17 → TC-50 and NFR-18 → TC-63 (Table 5.12-2). NFR-15 is checked by Figure 5.12-15; NFR-01, NFR-03, NFR-05, NFR-06, NFR-08, NFR-10 to NFR-13, NFR-19 to NFR-24 are verified by review, inspection or manual checks and not by an automated test case; the limitations are stated in section 5.12.3.

<!-- refs
@dennis2015: A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.
@kendall2014: K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.
@ishikawa1990: K. Ishikawa, *Introduction to Quality Control*. Tokyo, Japan: 3A Corporation, 1990.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
@owasp2021: OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/
-->
