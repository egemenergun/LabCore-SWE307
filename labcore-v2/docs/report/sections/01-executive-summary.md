# 5.1 Executive Summary

**Problem.** İstinye University's laboratories lend instruments, kits and other devices to students. In our survey of 27 students (FF-S1), 74.1 % had found a needed device unavailable and 63.0 % had received a faulty one. A lab-staff interview (INT-1) showed that the laboratory already has online booking, but faults are recorded separately, so the next borrower cannot see them. The problem is therefore *equipment that is unavailable or returned damaged without integrated follow-up*.

**Proposed solution.** LabCore is a role-based web application for students, lab staff, technicians and administrators. It covers the full cycle: reserve → approve and hand over → inspect on return → repair → available again.

- **Reservation rules.** A decision table checks every request: the device is available, the student has no overdue loan, holds at most three active loans, and the loan lasts at most seven days. The limits follow the interview.
- **Automated fault handling.** When staff mark a return as *faulty*, one database transaction locks the device as *under maintenance*, opens a fault ticket, assigns it to the least-loaded technician and writes the audit log.
- **Architecture.** A layered React 19 + Node.js/Express 5 + PostgreSQL 16 TypeScript monorepo, built in two iterations after a Flask/SQLite prototype. It uses six design patterns, bcrypt, server-side sessions, role checks and KVKK-oriented data minimisation, and runs locally with Docker Compose.

**Expected value.** The five-year analysis (Section 5.11) uses the interview's figures and credits only LabCore's *incremental* benefit, because online booking already exists.

| Initial investment | Operating cost / year | Benefit, Year 1 | NPV (5 y, 32 %) | ROI | Payback |
|---|---|---|---|---|---|
| 272,400 TRY | 54,456 TRY | 5,600 TRY | **−438,847 TRY** | **−95.8 %** | **none in 5 y** |

LabCore is **not justified as a cash-saving investment**. The result stays negative at discount rates of 25–40 % and at the 36 % policy rate. Its value is intangible: devices already known to be faulty are not lent again, repairs are visible, reservations and repairs share one record, and every step is traceable. These are the problems the survey confirmed. In the weighted decision matrix, the custom system scored highest (4.10 of 5) against SaaS, open-source tools, spreadsheets and the prototype.

**Main results.** The application works locally for all four roles. **92 API tests** on a real PostgreSQL database and **46 end-to-end browser tests** pass, and every requirement FR-01 to FR-29 is covered. The effort estimate is 136.24 function points (≈ 6.8 KLOC). The PERT schedule needs 49.8 of 50 available working days, so it had little slack. The report, diagrams, calculations, slides and video can all be regenerated from the repository.
