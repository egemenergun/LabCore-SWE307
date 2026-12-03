# 5.5 Software Process Model and Project Management

## 5.5.1 Chosen SDLC / Process Model and Justification

LabCore v2 is developed with an **iterative-incremental process model that borrows the Scrum roles and events** [@schwaber2020] but keeps a plan-driven skeleton (WBS, PERT/CPM, baseline cost estimate) [@pmi2021]. The team of eight students works in **one-week sprints** (sprint planning on Monday, short stand-ups on two fixed days, sprint review and retrospective on Friday). The Project Manager (Deniz Çalışkan) acts as Scrum Master and keeps the plan; the Business Analyst (Kerem Albayrak) acts as Product Owner proxy for the lab staff, who are the real client.

The product is delivered in two iterations that correspond to two architectural stages:

* **Iteration 1 – Flask/SQLite prototype** (Thu 22 Oct 2026 to Wed 18 Nov 2026 in the baseline plan, work packages 4.1–4.3). It implements the complete reservation workflow, role-based login and the automatic fault-ticket workflow in a server-rendered monolith. Its purpose is to validate the business rules (decision table C1–C4, state machines) with the lab staff and to retire the largest functional risks early, not to be the final product.
* **Iteration 2 – React / Node.js / PostgreSQL system** (Thu 19 Nov 2026 to Fri 27 Nov 2026, work packages 5.1–5.6). It re-implements the validated rules in a layered, typed architecture with a REST API, a single-page application and automated tests.

**Comparison with other models.** The table compares the candidate process models against the project's characteristics: a fixed 10-week deadline, requirements that are well understood in outline but unconfirmed in detail, a student team with part-time availability and a single, small product.

**Table 5.5-1:** Process-model comparison


| Model | Strengths | Weaknesses for this project | Verdict |
|---|---|---|---|
| Waterfall [@sommerville2016] | Simple, document-driven, easy to grade by phase | Late feedback; the lab staff cannot see anything until implementation is complete; requirement errors found late are expensive | Rejected |
| V-model [@pressman2014] | Explicit verification at every level; good for safety-critical systems | Heavy test-planning overhead for a small system; still sequential, so the same late-feedback problem | Rejected (its test-level mapping is reused in the test plan, WP 6.1) |
| Spiral [@boehm1981] | Explicit risk analysis per cycle | Cycle management and risk-driven prototyping overhead is too high for ten weeks and eight part-time members | Rejected (risk register kept, WP 1.2) |
| Pure Scrum [@schwaber2020] | Fast feedback, adaptive backlog | Needs a stable, dedicated team, a continuously available Product Owner and open-ended scope; no up-front cost or schedule baseline, which the course requires | Partly adopted |
| **Iterative-incremental, Scrum-inspired (chosen)** | Early working prototype, risk retired in iteration 1, one-week feedback loop, plan baseline retained | Needs discipline to keep sprints short; part-time availability makes velocity uneven | **Chosen** |


The chosen model keeps the benefits of agile delivery [@beck2001] (working software every week, response to change) while retaining the estimation and scheduling artefacts that sections 5.5.2–5.5.4 present.

## 5.5.2 Work Breakdown Structure

The WBS decomposes the project into **7 phases and 28 work packages**; each work package has one accountable owner (roles per section 5.13), predecessor(s) and a three-point duration estimate in working days (Monday to Friday). Duration estimates are the optimistic (o), most likely (m) and pessimistic (p) values later used by PERT.

![Figure 5.5-1: Work Breakdown Structure of LabCore v2](../../diagrams/png/wbs.png)

**Table 5.5-2:** Work packages, owners, predecessors and three-point estimates (working days)


| ID | Work package | Owner | Predecessors | o | m | p |
|---|---|---|---|---|---|---|
| **1** | **Initiation** |  |  |  |  |  |
| 1.1 | Project charter, scope statement and team organisation | Deniz Çalışkan | – | 1 | 2 | 3 |
| 1.2 | Project plan, WBS and risk register | Deniz Çalışkan | 1.1 | 1 | 2 | 3 |
| 1.3 | Stakeholder interviews and survey design | Kerem Albayrak | 1.1 | 4 | 5 | 7 |
| **2** | **Analysis** |  |  |  |  |  |
| 2.1 | Requirements specification and user stories | Kerem Albayrak | 1.3 | 4 | 5 | 7 |
| 2.2 | Use-case, activity and DFD models | Ertuğrul Doğan | 2.1 | 2 | 3 | 5 |
| 2.3 | Decision table and business rules | Berke Göçü | 2.1 | 4 | 5 | 7 |
| 2.4 | Effort estimation (FPA, COCOMO) and feasibility baseline | Berke Göçü | 2.1, 1.2 | 2 | 3 | 5 |
| **3** | **Design** |  |  |  |  |  |
| 3.1 | Architecture and technology-stack decision | Muhammet Aytaç İpekel | 2.2, 2.3 | 2 | 3 | 5 |
| 3.2 | Database design (ER model and schema) | Egemen Efe Ergün | 3.1 | 2 | 3 | 4 |
| 3.3 | API contract, class and sequence design | Muhammet Aytaç İpekel | 3.1 | 3 | 4 | 6 |
| 3.4 | UI wireframes and design system | Ertuğrul Doğan | 2.2 | 3 | 4 | 6 |
| **4** | **Implementation iteration 1 (Flask prototype)** |  |  |  |  |  |
| 4.1 | SQLite schema and seed data | Egemen Efe Ergün | 2.3 | 3 | 4 | 5 |
| 4.2 | Flask UI, RBAC login and reservation workflow | Emin İbrahimoğlu | 4.1 | 9 | 11 | 14 |
| 4.3 | Automated fault-ticket workflow, unit tests and prototype review | Egemen Efe Ergün | 4.2 | 4 | 5 | 7 |
| **5** | **Implementation iteration 2 (React/Node/PostgreSQL)** |  |  |  |  |  |
| 5.1 | Monorepo, shared Zod contracts, Docker and CI set-up | Muhammet Aytaç İpekel | 3.2, 3.3, 4.3 | 1 | 1 | 1 |
| 5.2 | PostgreSQL migrations, repositories and seed | Egemen Efe Ergün | 5.1 | 1 | 2 | 3 |
| 5.3 | Domain layer (state machines, eligibility, observer, strategy) | Muhammet Aytaç İpekel | 5.1 | 2 | 2 | 3 |
| 5.4 | Services, REST API routes, authentication and RBAC | Egemen Efe Ergün | 5.2, 5.3, 4.3 | 2 | 3 | 4 |
| 5.5 | React SPA (pages, forms, data fetching) | Emin İbrahimoğlu | 5.1, 3.4 | 3 | 4 | 6 |
| 5.6 | Front-end/back-end integration and role-based UX polish | Emin İbrahimoğlu | 5.4, 5.5 | 1 | 1 | 2 |
| **6** | **Testing** |  |  |  |  |  |
| 6.1 | Test plan and test cases | İlyas Güney | 3.3 | 1 | 2 | 3 |
| 6.2 | API integration tests (Vitest, Supertest) | İlyas Güney | 5.4, 6.1 | 1 | 2 | 3 |
| 6.3 | End-to-end / acceptance tests and defect fixing | İlyas Güney | 5.6, 6.2 | 1 | 2 | 2 |
| **7** | **Documentation and presentation** |  |  |  |  |  |
| 7.1 | Report drafting: analysis, design and architecture sections | Deniz Çalışkan | 3.3, 2.4 | 6 | 8 | 10 |
| 7.2 | Cost, feasibility, alternatives and value sections | Berke Göçü | 2.4, 3.1 | 3 | 4 | 6 |
| 7.3 | Implementation and testing chapter with screenshots | Emin İbrahimoğlu | 6.3 | 1 | 1 | 1 |
| 7.4 | Report assembly, proof-reading and submission | Deniz Çalışkan | 7.1, 7.2, 7.3 | 1 | 1 | 1 |
| 7.5 | Presentation slides, demo video and rehearsal | Ertuğrul Doğan | 6.3 | 1 | 2 | 3 |


## 5.5.3 Effort Estimation

The size of the system is estimated with **IFPUG Function Point Analysis** [@albrecht1979; @ifpug2010], converted into lines of code, and the effort is then estimated with **Basic and Intermediate COCOMO** [@boehm1981]. All numbers below are produced by `docs/calculations/calculations.py` and can be reproduced with `python3 -I calculations.py`.

### Function Point Analysis

**Counting boundary and type.** Application count of the LabCore v2 system as delivered to the user (web client, REST API and database). The functional user requirements are taken from the REST API in the engineering contract (26 endpoints, of which 24 are counted as functions; see the exclusions below) and the PostgreSQL schema. Each endpoint that maintains data is counted as an external input (EI); retrievals without derived data as external inquiries (EQ); retrievals with derived values as external outputs (EO). Complexity is assigned from the standard IFPUG matrices (DET = data element types, RET = record element types, FTR = file types referenced) [@ifpug2010].

**Step 1 – Internal logical files (ILF).** Each table is one ILF with one record type (no sub-groups).

**Table 5.5-3:** ILF identification and complexity


| ID | ILF | Data element types (DET) | DET | RET | Complexity | FP |
|---|---|---|---|---|---|---|
| ILF1 | Users | id, full_name, email, password_hash, role, student_no, is_active, created_at | 8 | 1 | Low | 7 |
| ILF2 | Equipment | id, asset_code, name, category, lab_location, description, status, created_at, updated_at | 9 | 1 | Low | 7 |
| ILF3 | Reservations | id, user_id, equipment_id, purpose, status, due_at, decided_by, decided_at, decision_note, checked_out_at, returned_at, received_by, created_at | 13 | 1 | Low | 7 |
| ILF4 | FaultTickets | id, equipment_id, reservation_id, reported_by, assigned_to, issue_description, priority, status, resolution_note, created_at, started_at, resolved_at | 12 | 1 | Low | 7 |
| ILF5 | AuditLog | id, actor_id, entity, entity_id, action, from_status, to_status, details, created_at | 9 | 1 | Low | 7 |


Rule applied: RET = 1 and DET ≤ 19 gives Low (7 FP). `user_sessions` (session store) and `schema_migrations` are technical tables and are not user-recognisable logical files, so they are not counted.

**Step 2 – External interface files (EIF).** **None.** Authentication is local (bcrypt hash stored in the Users ILF) and the system reads no file maintained by another application: there is no university directory, student information system or third-party API in the current scope. If the university's identity provider were integrated later, it would be counted as one EIF (Low, 5 FP).

**Step 3 – Transactions (EI, EO, EQ).** Matrices used: EI – FTR ≤ 1 / 2 / ≥ 3 against DET 1–4 / 5–15 / ≥ 16; EO and EQ – FTR ≤ 1 / 2–3 / ≥ 4 against DET 1–5 / 6–19 / ≥ 20. Weights: EI 3/4/6, EO 4/5/7, EQ 3/4/6 (Low/Average/High). For EQ the DET count combines request parameters and returned fields.

**Table 5.5-4:** Transactional functions


| ID | Type | Endpoint | Function | DET | FTR (files referenced) | Complexity | FP |
|---|---|---|---|---|---|---|---|
| EI1 | EI | `POST /auth/login` | Log in | 3 | 1 (Users) | Low | 3 |
| EI2 | EI | `POST /equipment` | Add equipment | 8 | 2 (Equipment, AuditLog) | Average | 4 |
| EI3 | EI | `PATCH /equipment/:id` | Edit equipment | 9 | 2 (Equipment, AuditLog) | Average | 4 |
| EI4 | EI | `POST /equipment/:id/retire` | Retire equipment | 2 | 2 (Equipment, AuditLog) | Low | 3 |
| EI5 | EI | `POST /reservations` | Request reservation (rules C1-C4) | 4 | 4 (Reservations, Equipment, Users, AuditLog) | Average | 4 |
| EI6 | EI | `POST /reservations/:id/cancel` | Cancel own pending reservation | 2 | 3 (Reservations, Equipment, AuditLog) | Average | 4 |
| EI7 | EI | `POST /reservations/:id/approve` | Approve and hand over | 2 | 3 (Reservations, Equipment, AuditLog) | Average | 4 |
| EI8 | EI | `POST /reservations/:id/reject` | Reject reservation | 3 | 3 (Reservations, Equipment, AuditLog) | Average | 4 |
| EI9 | EI | `POST /reservations/:id/return` | Return inspection (ok / faulty -> auto ticket + assignment) | 6 | 5 (Reservations, Equipment, FaultTickets, Users, AuditLog) | High | 6 |
| EI10 | EI | `POST /tickets/:id/assign` | Reassign ticket | 2 | 3 (FaultTickets, Users, AuditLog) | Average | 4 |
| EI11 | EI | `POST /tickets/:id/start` | Start repair | 2 | 2 (FaultTickets, AuditLog) | Low | 3 |
| EI12 | EI | `POST /tickets/:id/resolve` | Resolve ticket | 3 | 3 (FaultTickets, Equipment, AuditLog) | Average | 4 |
| EI13 | EI | `POST /users` | Create user | 6 | 2 (Users, AuditLog) | Average | 4 |
| EI14 | EI | `PATCH /users/:id` | Change role / deactivate user | 5 | 2 (Users, AuditLog) | Average | 4 |
| EO1 | EO | `GET /dashboard/stats` | Dashboard KPIs (derived counts, overdue, most-faulty equipment) | 18 | 4 (Equipment, Reservations, FaultTickets, Users) | High | 7 |
| EQ1 | EQ | `GET /auth/me` | Current user | 6 | 1 (Users) | Low | 3 |
| EQ2 | EQ | `GET /equipment` | Equipment catalogue (search/filter/page) | 12 | 1 (Equipment) | Low | 3 |
| EQ3 | EQ | `GET /equipment/categories` | Category list | 1 | 1 (Equipment) | Low | 3 |
| EQ4 | EQ | `GET /equipment/:id` | Equipment detail with history | 20 | 4 (Equipment, Reservations, FaultTickets, Users) | High | 6 |
| EQ5 | EQ | `GET /reservations` | Reservation list (role-filtered) | 15 | 3 (Reservations, Equipment, Users) | Average | 4 |
| EQ6 | EQ | `GET /tickets` | Fault-ticket list | 14 | 3 (FaultTickets, Equipment, Users) | Average | 4 |
| EQ7 | EQ | `GET /tickets/:id` | Ticket detail | 13 | 3 (FaultTickets, Equipment, Users) | Average | 4 |
| EQ8 | EQ | `GET /users` | User list | 8 | 1 (Users) | Low | 3 |
| EQ9 | EQ | `GET /audit-logs` | Audit-log viewer | 11 | 2 (AuditLog, Users) | Average | 4 |


Not counted as separate functions: `GET /health` – technical liveness probe, no business data (IFPUG excludes non-functional/technical functions); `POST /auth/logout` – destroys the session only; session data (user_sessions) is a technical store, not a user-recognised logical file; `Overdue flagging` – derived inside EQ5 and EO1 (not an additional elementary process).


**Table 5.5-5:** Unadjusted function points (UFP)


| Function type | Low | Average | High | FP |
|---|---|---|---|---|
| ILF | 5 × 7 | 0 × 10 | 0 × 15 | 35 |
| EIF | 0 × 5 | 0 × 7 | 0 × 10 | 0 |
| EI | 3 × 3 | 10 × 4 | 1 × 6 | 55 |
| EO | 0 × 4 | 0 × 5 | 1 × 7 | 7 |
| EQ | 4 × 3 | 4 × 4 | 1 × 6 | 34 |
| **Total UFP** |  |  |  | **131** |


**UFP** = 35 + 0 + 55 + 7 + 34 = **131**.


**Step 4 – General System Characteristics (GSC).** Each of the 14 characteristics is rated from 0 (no influence) to 5 (strong influence).

**Table 5.5-6:** GSC ratings


| # | Characteristic | Rating | Justification |
|---|---|---|---|
| 1 | Data communications | 4 | Browser-to-server HTTP/JSON API over TCP/IP; session cookie; rate limiting. |
| 2 | Distributed data processing | 1 | Single server and single database; only the SPA runs on the client. |
| 3 | Performance | 2 | Response time matters but load is low (tens of users); pagination only. |
| 4 | Heavily used configuration | 1 | Runs locally in Docker on one machine; no hardware constraints. |
| 5 | Transaction rate | 2 | About 30 loans/week across four labs (INT-1 midpoint 7.5 per lab x 4), no peak-load requirement. |
| 6 | Online data entry | 5 | All inputs are entered online through forms and dialogs. |
| 7 | End-user efficiency | 4 | Role-specific dashboard, filters, tabs and one-click approve/return dialogs. |
| 8 | Online update | 4 | All five ILFs are updated online, with transactional integrity for the faulty-return workflow. |
| 9 | Complex processing | 3 | Decision table C1-C4, two state machines, least-loaded technician assignment, audit logging. |
| 10 | Reusability | 2 | Shared Zod/DTO package and layered code reusable, but not designed as a library. |
| 11 | Installation ease | 3 | docker compose up plus a migration/seed script; no installer needed. |
| 12 | Operational ease | 3 | Health endpoint, structured logs, automatic migrations; backup is manual. |
| 13 | Multiple sites | 2 | Four labs on one campus share one instance; no multi-organisation support. |
| 14 | Facilitate change | 3 | Layered architecture, typed contracts and tests ease change; no admin-configurable rules. |


* TDI = 4 + 1 + 2 + 1 + 2 + 5 + 4 + 4 + 3 + 2 + 3 + 3 + 2 + 3 = **39**
* VAF = 0.65 + 0.01 × TDI = 0.65 + 0.01 × 39 = **1.04**
* **AFP** = UFP × VAF = 131 × 1.04 = **136.24 adjusted function points**

### COCOMO

**Step 5 – Conversion to lines of code.** The development language is TypeScript (strict mode) for the API, the shared contracts and the React client. Backfiring tables of QSM-type give roughly 47–53 source lines per function point for JavaScript-family languages; the **mid-point, rounded to 50 LOC/FP**, is used. The assumption is that only hand-written application code is counted (`apps/api`, `apps/web`, `packages/shared`) and tests, SQL migrations, configuration and generated code are excluded. The value is an industry average and not measured on this code base, so the resulting KLOC carries an uncertainty of roughly ±15 %.

* LOC = AFP × 50 = 136.24 × 50 = 6,812 LOC
* **KLOC** = 6,812 / 1000 = **6.812**

**Step 6 – Basic COCOMO, organic mode.** An organic project is a relatively small team developing in a familiar environment with flexible requirements [@boehm1981]. E = 2.4 × KLOC^1.05, D = 2.5 × E^0.38, P = E / D.


* KLOC^1.05 = 6.812^1.05 = 7.4979
* E = 2.4 × 7.4979 = **18.00 person-months**
* E^0.38 = 18.00^0.38 = 2.9989
* D = 2.5 × 2.9989 = **7.50 months**
* P = E / D = 18.00 / 7.50 = **2.40 full-time staff**

**Step 7 – Intermediate COCOMO, organic mode.** E = a × KLOC^b × EAF with a = 3.2, b = 1.05; D = 2.5 × E^0.38. The Effort Adjustment Factor (EAF) is the product of the 15 cost-driver multipliers [@boehm1981]. Ratings reflect a student team with limited experience but modern tools and practices.

**Table 5.5-7:** Cost drivers, ratings and multipliers


| Code | Cost driver | Rating | Multiplier | Running product | Rationale |
|---|---|---|---|---|---|
| RELY | Required software reliability | Nominal | 1.00 | 1.0000 | Loss of a loan record is an inconvenience, not a safety or financial risk; audit log and backups give moderate protection. |
| DATA | Database size | Low | 0.94 | 0.9400 | A few hundred devices and a few thousand loans per year: database bytes per LOC is small. |
| CPLX | Product complexity | Nominal | 1.00 | 0.9400 | CRUD plus two state machines and a transactional workflow; no numerical or real-time processing. |
| TIME | Execution time constraint | Nominal | 1.00 | 0.9400 | Less than 50 % of CPU time used on a small web workload. |
| STOR | Main storage constraint | Nominal | 1.00 | 0.9400 | Standard VM/Docker container, no memory constraint. |
| VIRT | Virtual machine volatility | Nominal | 1.00 | 0.9400 | Node.js, PostgreSQL and React release major versions about once a year. |
| TURN | Computer turnaround time | Low | 0.87 | 0.8178 | Interactive development with hot reload and local containers; feedback in seconds. |
| ACAP | Analyst capability | Low | 1.19 | 0.9732 | Student analysts, first full analysis project (below the 35th percentile of professional analysts). |
| AEXP | Applications experience | Low | 1.13 | 1.0997 | Team knows lab loans as users, but has under one year building inventory systems. |
| PCAP | Programmer capability | Nominal | 1.00 | 1.0997 | Mixed ability; several members have prior course projects in web development. |
| VEXP | Virtual machine experience | Low | 1.10 | 1.2097 | Docker, PostgreSQL and Express are new to most members (under one year). |
| LEXP | Programming language experience | Low | 1.07 | 1.2943 | TypeScript (strict) and Python are known from courses, but less than one year of practice. |
| MODP | Modern programming practices | High | 0.91 | 1.1779 | Git branches, typed contracts, layered design, automated tests and code review are used. |
| TOOL | Use of software tools | High | 0.91 | 1.0718 | Integrated tooling: TypeScript, Vite, Vitest, Docker, GitHub, linters. |
| SCED | Required development schedule | Very low | 1.23 | 1.3184 | Ten calendar weeks against a nominal duration of several months; the model's maximum compression rating. |


* EAF = 1.00 × 0.94 × 1.00 × 1.00 × 1.00 × 1.00 × 0.87 × 1.19 × 1.13 × 1.00 × 1.10 × 1.07 × 0.91 × 0.91 × 1.23 = **1.3184**
* E_nominal = 3.2 × 7.4979 = 23.99 person-months
* E = E_nominal × EAF = 23.99 × 1.3184 = **31.63 person-months**
* E^0.38 = 31.63^0.38 = 3.7158
* D = 2.5 × 3.7158 = **9.29 months**
* P = 31.63 / 9.29 = **3.40 full-time staff**

**Table 5.5-8:** COCOMO summary


| Model | Effort (person-months) | Duration (months) | Average staff | Effort (hours at 152 h/PM) |
|---|---|---|---|---|
| Basic, organic | 18.00 | 7.50 | 2.40 | 2,735 |
| Intermediate, organic | 31.63 | 9.29 | 3.40 | 4,808 |


**Interpretation for a part-time student team.** COCOMO's person-month is a full-time professional month (152 productive hours is used here). The team has 8 students × 10 weeks × 10 h/week = 800 h = 800 / 152 = **5.26 person-months** of capacity.

* Basic COCOMO would need 2,735 h, i.e. 3.42 times the team capacity.
* Intermediate COCOMO would need 4,808 h, i.e. 6.01 times the team capacity; at 80 team-hours per week that is 60.1 weeks instead of 10.

The model therefore **does not predict that the team can finish in ten weeks; it indicates that the scope is large for the available hours**. Three honest explanations apply, none of which can be proven from the model alone: (i) COCOMO was calibrated on 1970s–1980s industrial projects and includes requirements, management and documentation effort that the course counts separately; (ii) modern frameworks, generated scaffolding and AI-assisted coding (declared in section 5.14) raise productivity above the 1981 data; and (iii) the team delivers a demonstrable scope and may have worked more than the assumed 10 h/week. The intermediate estimate also carries the maximum schedule-compression rating (SCED = Very low, 1.23), which assumes that the ten-week schedule is shorter than 75 % of the nominal duration of 9.3 months. For the economic analysis (section 5.11) the **base case therefore values the actual 800 student hours**, and the COCOMO-equivalent effort of 4,808 h is evaluated as a sensitivity scenario.


## 5.5.4 PERT Chart, Gantt Chart and Critical Path Analysis

**PERT expected time and variance.** For each work package the expected duration is te = (o + 4m + p) / 6 and the variance is σ² = ((p − o) / 6)² [@pmi2021]. **Forward pass:** ES = max(EF of predecessors), EF = ES + te. **Backward pass:** LF = min(LS of successors), LS = LF − te. **Total slack** = LS − ES = LF − EF; activities with zero slack are critical. Durations are working days; day 0 is Monday 28 September 2026.

**Table 5.5-9:** PERT estimates, forward/backward pass and slack (working days)


| ID | Activity | o | m | p | te | Variance | ES | EF | LS | LF | Slack | Critical |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.1 | Charter & scope | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 0.00 | 2.00 | -0.00 | 2.00 | -0.00 | **yes** |
| 1.2 | Plan, WBS, risks | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 2.00 | 4.00 | 35.67 | 37.67 | 33.67 |  |
| 1.3 | Interviews & survey | 4 | 5 | 7 | (4+4×5+7)/6 = 5.17 | ((7−4)/6)² = 0.250 | 2.00 | 7.17 | 2.00 | 7.17 | -0.00 | **yes** |
| 2.1 | Requirements | 4 | 5 | 7 | (4+4×5+7)/6 = 5.17 | ((7−4)/6)² = 0.250 | 7.17 | 12.33 | 7.17 | 12.33 | -0.00 | **yes** |
| 2.2 | Use case, activity, DFD | 2 | 3 | 5 | (2+4×3+5)/6 = 3.17 | ((5−2)/6)² = 0.250 | 12.33 | 15.50 | 27.33 | 30.50 | 15.00 |  |
| 2.3 | Decision table | 4 | 5 | 7 | (4+4×5+7)/6 = 5.17 | ((7−4)/6)² = 0.250 | 12.33 | 17.50 | 12.33 | 17.50 | -0.00 | **yes** |
| 2.4 | FPA, COCOMO | 2 | 3 | 5 | (2+4×3+5)/6 = 3.17 | ((5−2)/6)² = 0.250 | 12.33 | 15.50 | 37.67 | 40.83 | 25.33 |  |
| 3.1 | Architecture decision | 2 | 3 | 5 | (2+4×3+5)/6 = 3.17 | ((5−2)/6)² = 0.250 | 17.50 | 20.67 | 30.50 | 33.67 | 13.00 |  |
| 3.2 | Database design | 2 | 3 | 4 | (2+4×3+4)/6 = 3.00 | ((4−2)/6)² = 0.111 | 20.67 | 23.67 | 34.83 | 37.83 | 14.17 |  |
| 3.3 | API, class, sequence | 3 | 4 | 6 | (3+4×4+6)/6 = 4.17 | ((6−3)/6)² = 0.250 | 20.67 | 24.83 | 33.67 | 37.83 | 13.00 |  |
| 3.4 | Wireframes & UI kit | 3 | 4 | 6 | (3+4×4+6)/6 = 4.17 | ((6−3)/6)² = 0.250 | 15.50 | 19.67 | 36.50 | 40.67 | 21.00 |  |
| 4.1 | SQLite schema, seed | 3 | 4 | 5 | (3+4×4+5)/6 = 4.00 | ((5−3)/6)² = 0.111 | 17.50 | 21.50 | 17.50 | 21.50 | 0.00 | **yes** |
| 4.2 | Flask UI, RBAC, reservations | 9 | 11 | 14 | (9+4×11+14)/6 = 11.17 | ((14−9)/6)² = 0.694 | 21.50 | 32.67 | 21.50 | 32.67 | 0.00 | **yes** |
| 4.3 | Fault workflow, tests | 4 | 5 | 7 | (4+4×5+7)/6 = 5.17 | ((7−4)/6)² = 0.250 | 32.67 | 37.83 | 32.67 | 37.83 | 0.00 | **yes** |
| 5.1 | Monorepo, Docker, CI | 1 | 1 | 1 | (1+4×1+1)/6 = 1.00 | ((1−1)/6)² = 0.000 | 37.83 | 38.83 | 37.83 | 38.83 | 0.00 | **yes** |
| 5.2 | Postgres, repositories | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 38.83 | 40.83 | 39.00 | 41.00 | 0.17 |  |
| 5.3 | Domain layer | 2 | 2 | 3 | (2+4×2+3)/6 = 2.17 | ((3−2)/6)² = 0.028 | 38.83 | 41.00 | 38.83 | 41.00 | 0.00 | **yes** |
| 5.4 | Services & REST API | 2 | 3 | 4 | (2+4×3+4)/6 = 3.00 | ((4−2)/6)² = 0.111 | 41.00 | 44.00 | 41.00 | 44.00 | 0.00 | **yes** |
| 5.5 | React SPA | 3 | 4 | 6 | (3+4×4+6)/6 = 4.17 | ((6−3)/6)² = 0.250 | 38.83 | 43.00 | 40.67 | 44.83 | 1.83 |  |
| 5.6 | Integration & UX | 1 | 1 | 2 | (1+4×1+2)/6 = 1.17 | ((2−1)/6)² = 0.028 | 44.00 | 45.17 | 44.83 | 46.00 | 0.83 |  |
| 6.1 | Test plan | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 24.83 | 26.83 | 42.00 | 44.00 | 17.17 |  |
| 6.2 | API integration tests | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 44.00 | 46.00 | 44.00 | 46.00 | 0.00 | **yes** |
| 6.3 | E2E, UAT, fixes | 1 | 2 | 2 | (1+4×2+2)/6 = 1.83 | ((2−1)/6)² = 0.028 | 46.00 | 47.83 | 46.00 | 47.83 | 0.00 | **yes** |
| 7.1 | Report - analysis & design | 6 | 8 | 10 | (6+4×8+10)/6 = 8.00 | ((10−6)/6)² = 0.444 | 24.83 | 32.83 | 40.83 | 48.83 | 16.00 |  |
| 7.2 | Report - cost & value | 3 | 4 | 6 | (3+4×4+6)/6 = 4.17 | ((6−3)/6)² = 0.250 | 20.67 | 24.83 | 44.67 | 48.83 | 24.00 |  |
| 7.3 | Report - implementation | 1 | 1 | 1 | (1+4×1+1)/6 = 1.00 | ((1−1)/6)² = 0.000 | 47.83 | 48.83 | 47.83 | 48.83 | 0.00 | **yes** |
| 7.4 | Assembly & submission | 1 | 1 | 1 | (1+4×1+1)/6 = 1.00 | ((1−1)/6)² = 0.000 | 48.83 | 49.83 | 48.83 | 49.83 | 0.00 | **yes** |
| 7.5 | Slides & demo | 1 | 2 | 3 | (1+4×2+3)/6 = 2.00 | ((3−1)/6)² = 0.111 | 47.83 | 49.83 | 47.83 | 49.83 | 0.00 | **yes** |


![Figure 5.5-2: PERT network (activity-on-node) with ES, EF, LS, LF and slack; the critical path is highlighted](../../diagrams/png/pert-network.png)

**Critical path:** 1.1 → 1.3 → 2.1 → 2.3 → 4.1 → 4.2 → 4.3 → 5.1 → 5.3 → 5.4 → 6.2 → 6.3 → 7.3 → 7.4.

Activity 7.5 also has zero slack and runs in parallel with a critical-path activity (a tie: it finishes at the same time as the last critical activity); it is not added to the path variance because the two activities are in parallel, not in series.

* Expected project duration TE = sum of te on the critical path = 2.00 + 5.17 + 5.17 + 5.17 + 4.00 + 11.17 + 5.17 + 1.00 + 2.17 + 3.00 + 2.00 + 1.83 + 1.00 + 1.00 = **49.83 working days** (about 10.0 weeks).
* Path variance = 0.111 + 0.250 + 0.250 + 0.250 + 0.111 + 0.694 + 0.250 + 0.000 + 0.028 + 0.111 + 0.111 + 0.028 + 0.000 + 0.000 = 2.194; **σ = √2.194 = 1.48 days**.
* Near-critical activities (slack below 3 days): 5.2 (0.17 d), 5.6 (0.83 d), 5.5 (1.83 d); delays there can shift the critical path.

**Probability of meeting the deadline.** The plan starts on Monday 28 September 2026 and must be submitted by Sunday 6 December 2026. Ten full working weeks end on Friday 4 December, i.e. working day 50; the weekend of 5–6 December is an unplanned buffer and is not counted.

* Z = (D − TE) / σ = (50 − 49.83) / 1.48 = **0.11**
* P(T ≤ 50) = Φ(0.11) = **54.5 %**

The analytical value is optimistic because it considers only one path and ignores the merge bias at nodes with several predecessors (5.1, 5.4, 6.3 and 7.4). As a cross-check, a Monte-Carlo simulation of the whole network with triangular distributions (o, m, p; 20,000 runs, seed 307) gives a mean duration of 50.9 working days and **P(T ≤ 50) = 31.4 %**. **The honest conclusion is that the plan has almost no slack**: the expected finish (working day 49.8) coincides with Friday 4 December, so the probability of finishing by that date is only about 54 % analytically and 31 % in the simulation. The remaining protection is the weekend buffer of 5–6 December (until Sunday 23:59) and scope control; the iteration-2 build (React/Node/PostgreSQL, work packages 5.1–5.6) is deliberately scheduled in late November, after the prototype has validated the rules, and is therefore the highest schedule risk.

**Gantt chart.** The Gantt chart uses te rounded to the nearest whole working day, starts on Mon 28 Sep 2026 and ends on Fri 04 Dec 2026 (working day 50), leaving only the weekend of 5–6 December as buffer before the submission deadline. Critical tasks are drawn in red; M1–M5 are milestones.

![Figure 5.5-3: Gantt chart of the LabCore v2 project](../../diagrams/png/gantt.png)

**Table 5.5-10:** Milestones


| Milestone | Planned date | Exit criterion |
|---|---|---|
| M1 Requirements baseline | Tue 13 Oct 2026 | Requirements specification and user stories agreed with lab staff representatives |
| M2 Prototype review | Wed 18 Nov 2026 | Flask prototype demonstrated; decision table and fault workflow validated |
| M3 v2 feature-complete | Fri 27 Nov 2026 | All nine pages and the 26 API endpoints integrated |
| M4 Testing complete | Wed 02 Dec 2026 | API integration and end-to-end tests pass; critical defects fixed |
| M5 Report ready | Fri 04 Dec 2026 | Report assembled and proof-read |
| Submission deadline | Sun 06 Dec 2026, 23:59 | Final submission |


<!-- refs
@boehm1981: B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.
@albrecht1979: A. J. Albrecht, "Measuring application development productivity," in *Proc. Joint SHARE/GUIDE/IBM Application Development Symposium*, 1979, pp. 83–92.
@ifpug2010: IFPUG, *Function Point Counting Practices Manual*, Release 4.3.1, International Function Point Users Group, 2010.
@pmi2021: Project Management Institute, *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 7th ed. Newtown Square, PA, USA: PMI, 2021.
@schwaber2020: K. Schwaber and J. Sutherland, *The Scrum Guide*, Nov. 2020. [Online]. Available: https://scrumguides.org/
@beck2001: K. Beck et al., *Manifesto for Agile Software Development*, 2001. [Online]. Available: https://agilemanifesto.org/
@sommerville2016: I. Sommerville, *Software Engineering*, 10th ed. Harlow, U.K.: Pearson, 2016.
@pressman2014: R. S. Pressman and B. R. Maxim, *Software Engineering: A Practitioner's Approach*, 8th ed. New York, NY, USA: McGraw-Hill, 2014.
-->

