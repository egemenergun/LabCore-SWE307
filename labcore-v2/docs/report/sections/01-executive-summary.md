# 5.1 Executive Summary

**Problem.** İstinye University's laboratories lend measurement instruments, microcontroller kits, VR headsets, cameras and other devices to students. The team's fact-finding confirmed two problems from the student side:

- **Unavailability.** In a survey of 27 students (FF-S1, December 2026), 74.1 % had found a needed device unavailable at least once in the last semester, and 59.3 % waited 15 minutes or longer to receive a device.
- **Damaged devices without follow-up.** 63.0 % of the students had received a broken or faulty device at least once.

A lab-staff interview (INT-1) refined the picture. The interviewed laboratory already uses an online reservation system. Its weakness is that reservations are not linked to the technical condition of the devices: faults are reported to the supervisor and recorded separately, so the next borrower cannot see them in advance. The fishbone analysis in Section 5.4 therefore states the problem as *equipment that is unavailable or returned damaged without integrated follow-up*.

**Proposed solution.** LabCore is a role-based web application for students, lab staff, technicians and administrators. It covers the full cycle: browse → reserve → approve and hand over → inspect on return → repair → available again.

- **Reservation rules.** Each request is checked against an explicit decision table. The device must be available, the student must have no overdue loan, a student may hold at most three active loans, and a loan may last at most seven days. The last two limits follow the interviewee's suggested ranges of 2–3 devices and 3–7 days.
- **Automated fault handling.** This is the system's main feature. When lab staff mark a returned device as *faulty*, one database transaction:
  - locks the device as *under maintenance*,
  - opens a fault ticket,
  - assigns the ticket to the technician with the fewest open tickets,
  - writes every step to an audit log.
- **Repair.** Resolving the ticket makes the device available again, and every user can see which devices are under repair.

**Architecture.** LabCore was built in two iterations of an iterative-incremental, Scrum-inspired process. A Flask/SQLite prototype came first. The final system is a layered **React 19 + Node.js/Express 5 + PostgreSQL 16** application in a TypeScript monorepo, and it runs locally with Docker Compose.

- **Shared contract.** One shared package holds the domain types, the validation schemas and the state-machine tables, so the user interface and the API enforce the same rules.
- **Design patterns.** Six patterns are implemented and explained: State, Repository, Observer, Strategy, Chain of Responsibility and Unit of Work.
- **Security and privacy.** bcrypt password hashing, server-side sessions, role checks on every endpoint, rate limiting, parameterised SQL and an audit trail. KVKK (Law No. 6698) is addressed through data minimisation and on-premises hosting.

**Value.** The five-year cost–benefit analysis (Section 5.11) uses the interview's figures: about 7.5 loans per week per laboratory, 3–5 minutes per loan, 40 devices per laboratory and 3–5 % faulty returns. Because online booking already exists, only LabCore's *incremental* benefits are credited.

| Indicator | Result |
|---|---|
| Initial investment (Year 0) | 272,400 TRY |
| Annual operating cost (Year 1) | 54,456 TRY |
| Annual tangible benefit credited (Year 1) | 5,600 TRY |
| Net present value (5 years, 32 %) | **−438,847 TRY** |
| Return on investment (discounted) | **−95.8 %** |
| Payback period | **none within five years** |

- **Economic verdict.** On the available evidence, LabCore is **not justified as a cash-saving investment**. The loan volume is small and the staff-time saving per loan is about one minute. The result stays negative at discount rates from 25 % to 40 %, at the central bank's current policy rate of 36 %, and when student development hours are not charged.
- **Where the value lies.** The value of LabCore is mainly intangible: students no longer receive devices already known to be faulty, everyone can see which devices are under repair, reservations and repairs share one record, and every loan and fault is traceable for KVKK-compliant accountability. These are the problems the survey confirmed.
- **What would change the verdict.** The result becomes positive only if loss and damage reduction can be credited at research-laboratory device values. That benefit has no evidence yet, so it appears only as a scenario.
- **Alternatives.** A weighted decision matrix compared the custom React/Node/PostgreSQL system with four alternatives: a commercial SaaS, an open-source tool combination, a spreadsheet workflow and the Flask prototype. The custom system scored highest (4.10 of 5). It is the only option that links return inspection directly to an automatically assigned maintenance ticket while keeping personal data on university premises.

**Main results.**

- **Working application.** The application is complete and runs locally for all four roles.
- **Tests.** **92 automated API tests** on a real PostgreSQL database and **46 end-to-end browser tests** all pass. Every functional requirement FR-01 to FR-29 is covered by at least one test.
- **Effort estimate.** The function point count is 136.24 adjusted function points (≈ 6.8 KLOC). COCOMO shows that the scope is large for an eight-student, part-time team, so the plan had little slack: an expected 49.8 of 50 available working days, ending Friday 4 December 2026.
- **Reproducibility.** The report, diagrams, calculations, slides and video can all be regenerated from the repository (Section 5.12.4).

LabCore shows that a small, well-specified system can close the gap between equipment lending and equipment maintenance. The evidence also shows that its justification is service quality and accountability rather than cost savings.
