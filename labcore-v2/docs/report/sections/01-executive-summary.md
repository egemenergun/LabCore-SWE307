# 5.1 Executive Summary

**Problem.** İstinye University's engineering laboratories lend oscilloscopes, microcontroller kits, VR headsets, cameras and 3D printers to students.

- **Manual process.** Loans are recorded on paper or in spreadsheets, and students cannot check availability in advance.
- **No follow-up on damage.** A device returned damaged is reported verbally, has no repair owner, and can remain broken, or be lent again, without anyone noticing.
- **Combined effect.** As the fishbone analysis in Section 5.4 shows, these gaps make equipment *unavailable, lost or returned damaged without follow-up*.

**Proposed solution.** LabCore is a role-based web application for four user groups (students, lab staff, technicians and administrators). It covers the full cycle: browse → reserve → approve and hand over → inspect on return → repair → available again.

- **Reservation rules.** Each request is checked against an explicit decision table: the device must be available, the student must have no overdue loan, a student may hold at most three active loans, and a loan may last at most 14 days.
- **Automated fault handling.** This is the system's main feature. When lab staff mark a returned device as *faulty*, one database transaction:
  - locks the device as *under maintenance*,
  - opens a fault ticket,
  - assigns the ticket to the technician with the fewest open tickets,
  - writes every step to an audit log.
- **Repair.** Resolving the ticket makes the device available again.

**Architecture.** LabCore is built in two iterations of an iterative-incremental, Scrum-inspired process. A Flask/SQLite prototype came first. The final system is a layered **React 19 + Node.js/Express 5 + PostgreSQL 16** application in a TypeScript monorepo, and it runs locally with Docker Compose.

- **Shared contract.** One shared package holds the domain types, the validation schemas and the state-machine tables, so the user interface and the API enforce the same rules.
- **Design patterns.** Six patterns are implemented and explained in the report: State, Repository, Observer, Strategy, Chain of Responsibility and Unit of Work.
- **Security and privacy.** bcrypt password hashing, server-side sessions, role checks on every endpoint, rate limiting, parameterised SQL and an audit trail. KVKK (Law No. 6698) is addressed through data minimisation and on-premises hosting.

**Expected value.** The analysis covers five years at a 32 % discount rate, with every assumption stated in Section 5.11.

| Indicator | Result |
|---|---|
| Initial investment (Year 0) | 272,400 TRY |
| Annual operating cost (Year 1) | 54,456 TRY |
| Annual tangible benefit (Year 1) | 170,400 TRY |
| Net present value (5 years, 32 %) | **122,607 TRY** |
| Return on investment (discounted) | **26.8 %** |
| Payback period (simple / discounted) | **2.06 / 3.30 years** |

Benefits include staff time saved per loan, fewer lost or damaged devices, and faster repairs.

- **Profitability.** The investment is profitable at discount rates from 25 % to 40 %.
- **Sensitivity.** The result is sensitive to the benefit estimate: break-even is at 78.9 % of the estimated benefits. The team's survey and observation data are used to check these estimates.
- **Alternatives.** A weighted decision matrix compared the custom React/Node/PostgreSQL system with four alternatives: a commercial SaaS, an open-source tool combination, a spreadsheet workflow and the Flask prototype. The custom system scored highest (4.10 of 5), mainly because it is the only option that links return inspection directly to an automatically assigned maintenance ticket while keeping personal data on university premises.

**Main results.**

- **Working application.** The application is complete and runs locally for all four roles.
- **Tests.** **92 automated API tests** on a real PostgreSQL database and **46 end-to-end browser tests** all pass. Every functional requirement FR-01 to FR-29 is covered by at least one test.
- **Effort estimate.** The function point count is 136.24 adjusted function points (≈ 6.8 KLOC). COCOMO shows that the scope is large for an eight-student, part-time team. The plan therefore has little slack: the expected duration is 49.8 of the 50 available working days, ending Friday 4 December 2026. The team managed this risk with weekly sprints and early integration.
- **Reproducibility.** The report, diagrams, calculations, slides and video can all be regenerated from the repository (Section 5.12.4).

LabCore shows that a small, well-specified system can close the gap between equipment lending and equipment maintenance in a university laboratory.
