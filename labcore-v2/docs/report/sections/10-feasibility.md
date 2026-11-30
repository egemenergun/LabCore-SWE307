# 5.10 Feasibility Analysis

## 5.10.1 Operational Feasibility

*Will the system be used, and does it fit how the labs work?* Lab staff already follow the sequence request → approval → hand-over → return → inspection; the system keeps that sequence and enforces it (state machines), so no organisational change is required. Four user groups are affected: students (request and track loans), lab staff (approve, hand over, inspect), technicians (work the assigned tickets) and administrators (users). Role-based screens limit each group to its own tasks (e.g. technicians default to "assigned to me"), which keeps the interface small. Expected resistance is low for staff because the system removes paper logbooks and phone follow-up, and low for students because a request takes one form. A two-hour workshop (cost in section 5.11) and an in-application dashboard cover training. Remaining risks are (i) data entry discipline at the lab desk and (ii) the need to register all devices with asset codes before go-live; both are procedural and are addressed in the roll-out plan.

> **[TEAM INPUT REQUIRED]** Operational feasibility should be supported by the team's own survey and interviews with lab staff (section 5.4): willingness to use the system, current logbook practice and number of loans per week. The figures used in section 5.11 are assumptions until these results are inserted.

**Verdict: feasible.**


## 5.10.2 Technical Feasibility

*Can the system be built with available technology and skills?* The stack consists of mature, widely documented open-source components: Node.js (≥ 22) with TypeScript, Express 5, PostgreSQL 16, React 19, Vite and Docker. All run on an ordinary university VM (2 vCPU, 4 GB assumed); the expected load of tens of concurrent users and about 4,200 loans per year is trivial for this stack. The team has evidence of technical capability: iteration 1 (Flask/SQLite) implemented the reservation and fault-ticket workflows with automated unit tests before iteration 2 began, validating the business logic and the team's ability to deliver. Skills are covered by the team roles (architecture, backend, frontend, QA, UX). The principal technical risks and mitigations are listed below.

**Table 5.10-1:** Technical risks


| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Concurrent requests for the same device (race condition) | Medium | High | Partial unique index `uq_active_reservation_per_equipment`; unique violation mapped to HTTP 409 |
| Inconsistent state if the faulty-return workflow fails half-way | Medium | High | One database transaction (Unit of Work) for reservation, equipment, ticket and audit entry |
| Team unfamiliar with TypeScript/Docker | Medium | Medium | Iteration 1 in a known stack; paired work; typed shared contracts |
| Security weaknesses (injection, broken access control) | Medium | High | Parameterised SQL in repositories, Zod validation, RBAC middleware, rate limiting, bcrypt (cost 12), checklist from OWASP Top 10 [@owasp2021] |
| Schedule slip in iteration 2 | High | High | Iteration 1 prototype as fallback; Monte-Carlo schedule analysis in section 5.5.4 |


**Verdict: feasible.**


## 5.10.3 Legal Feasibility

**Personal data processed.** The system processes: full name, e-mail address, student number (students only), role, password hash, loan history (which device, purpose, dates) and the audit log (who did what and when). It does **not** process national identity numbers, photographs, health, biometric or location data, and no special-category data (KVKK Art. 6).

**Legal framework.** Law No. 6698 on the Protection of Personal Data (KVKK) [@kvkk2016] applies to the automated processing of this data. The university is the **data controller**; the project team and the IT department act as processors on its behalf. The following measures show how the design complies; the final legal assessment must be confirmed by the university's data protection officer or legal counsel.

**Table 5.10-2:** KVKK compliance measures


| KVKK requirement | Application in LabCore |
|---|---|
| Lawfulness and general principles (Art. 4): lawful, fair, accurate, specific, limited and proportionate purpose | Single purpose: administration of laboratory equipment loans and repairs. Data are not used for any other purpose, profiling or marketing |
| Processing conditions (Art. 5/2) | Processing is necessary for the university's legitimate interest in managing its property and accountability for loans (Art. 5/2(f)) and for performing the service requested by the student; no consent is relied upon for core processing. To be confirmed by the controller |
| Data minimisation (Art. 4/2(ç)) | Only name, e-mail, student number, role and loan data are stored; no identity number, no address, no phone number |
| Obligation to inform (Art. 10) | A privacy notice (purpose, legal basis, recipients (lab staff, technicians, administrators), retention and rights) is to be provided with the user guide and the account hand-over; an in-application notice is future work (section 5.8.5) |
| Data-subject rights (Art. 11) | Users can see their own reservations; access, correction and deletion requests are handled through the administrator (UserService) and the audit log shows changes |
| Data security (Art. 12) | Role-based access control, bcrypt-hashed passwords, httpOnly session cookie (`secure` flag configurable through `COOKIE_SECURE`; HTTPS terminates at a reverse proxy in a real deployment), rate-limited login (10 attempts per 15 minutes per IP), helmet security headers, parameterised queries; HTTPS and encrypted disk are required in the university deployment; backups kept on university storage |
| Storage limitation and erasure (Art. 7) | Proposed retention (Table 5.8-9): loan and ticket history for two academic years after the return, audit log two years, then anonymised or deleted (to be aligned with the university's records schedule); accounts of departed users are deactivated at once and anonymised one year after leaving; the retention job itself is not yet implemented |
| Transfer abroad (Art. 9) | None: the server is hosted by the university in Türkiye; no third-party cloud service or analytics. This is the decisive disadvantage of alternative A1 (vendor cloud) |
| Data Controllers' Registry (VERBİS, Art. 16) | Registration obligations rest with the university as data controller. The system's data inventory (categories, purposes, recipients, retention, security measures) is documented in this section so that the university can update its VERBİS entry; whether a specific exemption applies is for the university to determine |


**Intellectual property and licences.** The system uses permissively licensed open-source components: React, Express, Vite, Zod, `pg`, Tailwind CSS and Node.js (MIT-style licences), PostgreSQL (PostgreSQL Licence, similar to BSD/MIT), and Flask in the prototype (BSD-3-Clause). None requires publication of the project's source code or licence fees, and commercial or institutional use is allowed. The licences' copyright notices will be kept in the distribution. The team's own code is student work for the SWE307 course; its ownership and licence for the university will be agreed with the instructor. The seed data are fictitious.

**Verdict: feasible, subject to the university's data protection officer confirming the legal basis and the VERBİS position.**


## 5.10.4 Schedule Feasibility

The project has a fixed window of ten weeks (28 September – 6 December 2026). The PERT analysis in section 5.5.4 gives an expected duration of 49.83 working days against 50 available, with σ = 1.48 days. The analytical probability of finishing on time is Φ(0.11) = 54.5 %; the more conservative Monte-Carlo simulation of the full network gives 31.4 %. The Gantt plan finishes on Fri 04 Dec 2026 (working day 50), i.e. at the end of the tenth week, with no float beyond the weekend. The estimate nevertheless depends on part-time availability: the COCOMO comparison in section 5.5.3 shows that the full effort of the model exceeds the team's capacity, so the schedule relies on scope control (the Flask prototype as fallback, a fixed endpoint list, sprint reviews).

**Verdict: feasible only with high schedule risk; the plan has almost no slack (about 54 % analytical and 31 % simulated probability of finishing by Fri 4 Dec, with the weekend 5–6 Dec as the only buffer).**

## 5.10.5 Economic Feasibility

Section 5.11 quantifies the economics. In the base case the initial investment is 272,400 TRY, operating cost is 54,456 TRY per year and tangible benefits are 170,400 TRY in Year 1 (Year-1 prices). At a 32 % nominal discount rate, the five-year **NPV is 122,607 TRY, ROI 26.8 %**, simple payback 2.06 years and discounted payback 3.30 years. The result is sensitive: a 30 % benefit shortfall yields NPV -51,552 TRY, and the break-even level is 78.9 % of the estimated benefits. Because the development cost consists of student course work and the university has no cash outlay beyond training and operation, the cash view is strongly positive (NPV 386,607 TRY).

**Verdict: economically feasible on the stated assumptions; to be validated with the survey data.**

## Feasibility Summary

**Table 5.10-3:** Feasibility summary


| Dimension | Key evidence | Main risk | Verdict |
|---|---|---|---|
| Operational | Fits existing workflow; role-based UI; low training need | Data-entry discipline; asset-code registration | Feasible |
| Technical | Mature open-source stack; prototype and tests delivered; modest load | Concurrency and transaction correctness; team learning curve | Feasible |
| Legal (KVKK) | Minimal data, local hosting, RBAC, retention and notice defined; permissive licences | Controller's confirmation of legal basis and VERBİS position | Feasible with conditions |
| Schedule | TE = 49.8 d vs 50 d; P = 54.5 % (analytical), 31.4 % (simulated) | Part-time availability; no slack; merge bias | Feasible, high risk (little slack) |
| Economic | NPV 122,607 TRY, ROI 26.8 %, payback 2.1 y | Benefit assumptions unvalidated; −21 % benefits breaks even | Feasible on assumptions |


<!-- refs
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
@owasp2021: OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/
-->

