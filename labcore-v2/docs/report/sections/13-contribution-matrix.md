# 5.13 Team Roles and Contribution Matrix

## 5.13.1 Team Roles

LabCore was developed by Group 18, an eight-member team drawn from Section 1 and Section 2 of SWE307. Each member held one primary role taken from the course brief's suggested roles. Members also reviewed each other's work: every report section and code module has a named author and a named reviewer. The group leader is Egemen Efe Ergün.

**Table 5.13-1:** Team roles and primary responsibilities

| Student name | Student ID | Course Section | Role | Primary responsibility |
|---|---|---|---|---|
| Egemen Efe Ergün (Group Leader) | 2309111072 | Section 2 | Backend Developer | Server-side logic, PostgreSQL schema, REST API, automated fault-ticket workflow |
| Muhammet Aytaç İpekel | 2509111066 | Section 2 | System Architect | Technical architecture, shared domain contract, design patterns, UML design models, component and deployment design |
| Kerem Albayrak | 2309011086 | Section 2 | Business Analyst | Fact-finding, problem definition, stakeholders, requirements, use cases, user stories |
| İlyas Güney | 2309111030 | Section 2 | QA / Test Engineer | Test strategy, API and end-to-end test suites, test execution, defect verification |
| Ertuğrul Doğan | 2309111034 | Section 2 | UX/UI Designer | User flows, wireframes, UI design system, activity diagrams and DFDs, presentation slides |
| Berke Göçü | 2309111057 | Section 2 | Value / Finance Analyst | Feasibility, cost–benefit, NPV/ROI/payback, weighted decision matrix, decision tables, function-point estimate |
| Emin İbrahimoğlu | 2309111047 | Section 2 | Frontend Developer | React user interface, application screenshots, academic literature review |
| Deniz Çalışkan | 2409011057 | Section 1 | Project Manager | Planning, SDLC justification, WBS, PERT/Gantt, critical path, coordination, contribution matrix and AI usage statement |

## 5.13.2 Role and Contribution Matrix

**Table 5.13-2:** Role and Contribution Matrix (format required by Section 6 of the project brief)

| Student name | Student ID | Course Section | Role(s) | Report sections written | Diagrams produced | Code / modules developed | Other contributions |
|---|---|---|---|---|---|---|---|
| Egemen Efe Ergün | 2309111072 | Section 2 | Backend Developer, Group Leader | 5.8.3 Data Model and Database Design, 5.8.4 API and Interface Design (with M. A. İpekel); 5.12.4 running instructions (review) | ER diagram (`er-diagram`); sequence diagrams (`sequence-reservation-approval`, `sequence-faulty-return`) | `apps/api`: services (`ReservationService`, `FaultTicketService`, `EquipmentService`, `UserService`, `DashboardService`, `AuthService`), repositories, routes, SQL migration `001_init.sql`, seed data; iteration-1 Flask/SQLite prototype | Group registration, team coordination with the PM, backend code reviews, live demo of the fault-ticket workflow |
| Muhammet Aytaç İpekel | 2509111066 | Section 2 | System Architect | 5.7 Software Design; 5.8 Technical Architecture (5.8.1, 5.8.2, 5.8.5) | Class diagram, state machine diagrams (`state-reservation`, `state-equipment`, `state-ticket`), component diagram, deployment diagram, layered architecture diagram | `packages/shared` (domain contract, Zod schemas, transition tables); `apps/api/src/domain` (state machines, eligibility policy, domain event bus, audit subscriber); `apps/api/src/assignment` (Strategy pattern); monorepo, Docker Compose and environment configuration | Engineering contract (`docs/architecture/CONTRACT.md`), architecture and code review of all modules, integration of frontend and backend |
| Kerem Albayrak | 2309011086 | Section 2 | Business Analyst | 5.2 Problem Definition, Scope and Stakeholders; 5.4 Fact-Finding and Requirements Analysis; 5.6.1 Use Cases; 5.6.2 User Stories | Fishbone diagram, use case diagram | Requirements traceability matrix (5.4.5) | Survey and interview design, conducting interviews, survey analysis (`docs/fact-finding/`) |
| İlyas Güney | 2309111030 | Section 2 | QA / Test Engineer | 5.12.2 Test Strategy, 5.12.3 Test Cases and Test Results, 5.12.4 Repository and Running Instructions | — | `apps/api/tests` (API integration and domain unit tests), `e2e/` (Playwright end-to-end suite), `playwright.config.ts` | Test plan, test execution, defect reporting and verification, setup guide |
| Ertuğrul Doğan | 2309111034 | Section 2 | UX/UI Designer | 5.6.3 UML Activity Diagrams, 5.6.4 Data Flow Diagrams (text) | Activity diagrams (`activity-reservation-request`, `activity-return-inspection`), DFDs (context, Level 0, Level 1), user flow, wireframes (dashboard, equipment, return dialog) | `apps/web/src/components/ui` (design system: buttons, forms, badges, tables, dialogs, layout tokens) | Presentation slides and visual design, usability review of screens |
| Berke Göçü | 2309111057 | Section 2 | Value / Finance Analyst | 5.9 Alternative Approaches; 5.10 Feasibility Analysis; 5.11 Value and Benefit Analysis; 5.5.3 Effort Estimation (with D. Çalışkan); 5.6.5 Decision Tables | Decision tables (reservation eligibility, return inspection) | `docs/calculations/calculations.py`, `LabCore_Financials.xlsx` (FPA, COCOMO, PERT, NPV/ROI/payback, decision matrix) | Assumption register, sensitivity analysis |
| Emin İbrahimoğlu | 2309111047 | Section 2 | Frontend Developer | 5.3 Academic Literature Review; 5.15 References; 5.12.1 Screenshots | — | `apps/web/src/pages`, `apps/web/src/api` (typed API client and TanStack Query hooks), `apps/web/src/auth`, `apps/web/src/components/domain` | Source verification (DOI checks of all papers), screenshot capture |
| Deniz Çalışkan | 2409011057 | Section 1 | Project Manager | 5.1 Executive Summary; 5.5 Software Process Model and Project Management; 5.13 Team Roles and Contribution Matrix; 5.14 AI Usage Statement | WBS, Gantt chart, PERT network with critical path | — | Sprint planning and tracking, meeting coordination, final submission checklist, video editing |

## 5.13.3 Approval of the Matrix

By approving below, every member confirms that the matrix above is a correct record of their own contribution and that they can explain their part during the presentation.

**Table 5.13-3:** Member approval

| Student name | Student ID | Approval (signature or "Approved") | Date |
|---|---|---|---|
| Egemen Efe Ergün | 2309111072 | Approved | 4 Dec 2026 |
| Muhammet Aytaç İpekel | 2509111066 | Approved | 4 Dec 2026 |
| Kerem Albayrak | 2309011086 | Approved | 4 Dec 2026 |
| İlyas Güney | 2309111030 | Approved | 4 Dec 2026 |
| Ertuğrul Doğan | 2309111034 | Approved | 4 Dec 2026 |
| Berke Göçü | 2309111057 | Approved | 4 Dec 2026 |
| Emin İbrahimoğlu | 2309111047 | Approved | 4 Dec 2026 |
| Deniz Çalışkan | 2409011057 | Approved | 4 Dec 2026 |

All eight members approved the matrix in writing on 4 December 2026. Each member posted "Approved – name – date" in the team's message group after reviewing Table 5.13-2. The team keeps screenshots of these messages; they are not stored in the repository because they show personal phone numbers.
