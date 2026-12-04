# 5.2 Problem Definition, Scope and Stakeholders

## 5.2.1 Problem Statement and Objectives

### Problem statement

LabCore is the group's **own topic**, not one of the example topics in the project brief. Its scope was set by the group and is defined in section 5.2.2.

The faculty laboratories of İstinye University (B-Block Electronics Lab, A-Block IoT Lab, C-Block Digital Design Lab and C-Block Media Studio) lend measurement instruments, microcontroller kits, AR/VR headsets, media equipment and 3D printers to students. The process is largely manual in the laboratories described by the survey: requests are made in person or through informal channels (five different channels are used, none by more than 25.9 % of the 27 respondents), loans are noted on paper or in spreadsheets, availability is known only by looking at the shelf or asking a colleague, and returned devices are inspected without a standard record. As a consequence, three connected problems appear (the effect analysed in the fishbone diagram of section 5.4.2):

1. **Unavailability.** Students cannot see in advance whether a device is available and may travel to the lab in vain; devices that are lost, overdue or broken are not visible to the next borrower.
2. **Loss and overdue loans.** Without a reliable loan record and an overdue flag, staff cannot easily determine who holds which device, and students with overdue items can borrow further devices.
3. **Damage without follow-up.** When a device is returned damaged, the fault is reported verbally or by e-mail, there is no ticket, no owner and no priority; the device may be lent again or remain broken for an unknown time, and repair history is not available for decisions (e.g. which equipment fails most often).

The problem is analysed using the fact-finding techniques of section 5.4.1 and the structured approach to problem definition described in [@dennis2015] and [@kendall2014]. The resulting system, **LabCore – Smart Lab Equipment Checkout and Automated Fault Management System**, digitises the complete cycle *browse → reserve → approve → hand over → inspect on return → fault ticket → repair → available again* and records every state change in an audit log.

**Baseline evidence (section 5.4.1).** In the student survey (n = 27, responses dated 1 December 2026), 20 students (74.1 %) found needed equipment unavailable at least once in the last semester, 17 (63.0 %) received a faulty device at least once, and 13 (48.1 %) wait 15–60 minutes for a device (16 students, 59.3 %, wait 15 minutes or longer). In an interview with one laboratory staff member (INT-1, research laboratory, respondent estimates), a loan takes about 3–5 minutes of staff time and an estimated 3–5 % of returned devices are faulty or damaged.

**Nuance from the interview.** The interviewed laboratory already offers online reservation with visible availability, so online booking alone is not a new idea and is not claimed to be missing in every laboratory. The problem that remains, according to INT-1, is the **fragmentation between reservation, return inspection and technical status**: faults, maintenance and calibration are not always connected to the reservation system, so other users cannot see a fault in advance. LabCore addresses this fragmentation: a faulty return creates a fault ticket, blocks further reservations and restores availability after repair. The three problems above are therefore stated for the laboratories as a whole, with the evidence of a small sample.

### Objectives (SMART)

**Table 5.2-1:** SMART objectives of the LabCore project.

| ID | Objective | Specific | Measurable target | Achievable / Relevant | Time-bound |
|---|---|---|---|---|---|
| O1 | Give students live availability information and online booking | Every piece of equipment shows one of five statuses (available, reserved, checked out, under maintenance, retired) in the catalogue | 100 % of the 12 seed items show a correct status after each state change; catalogue page loads in ≤ 2 s (p95, local deployment) | Uses the existing equipment list; directly addresses unavailability | Implemented and demonstrated by the final presentation (Dec 2026) |
| O2 | Enforce loan rules automatically | Reservation eligibility decision table C1–C4 is checked on every request | 100 % of the five rules of the reduced decision table (covering all 16 combinations of C1–C4) produce the specified outcome in automated tests; 0 reservations created for a student with an overdue loan | Rules are small and fully testable | Tests pass in the final build |
| O3 | Reduce staff effort per loan and return | Approval, hand-over and return are performed in one screen with at most 3 clicks per action | Staff time per loan decreases by at least 30 % compared with the baseline measured in the fact-finding (baseline: 3–5 minutes per loan, respondent estimate INT-1, midpoint 4 minutes) | Baseline is a single interview estimate; the observation and staff survey were not conducted | Measured in the usability test before submission |
| O4 | Make every faulty return traceable | A faulty return automatically creates a fault ticket, locks the equipment as `under_maintenance` and assigns the ticket to the technician with the fewest open tickets | 100 % of faulty returns create exactly one ticket within the same database transaction (0 returns that leave the equipment available); assignment time ≤ 1 s | Implemented by the transactional workflow of the prototype and the v2 service layer | Automated test passes in the final build |
| O5 | Provide management information | Dashboard shows counts of equipment by status, overdue loans, open tickets, average resolution time and the five most faulty devices | All dashboard figures match database counts in 100 % of test cases | Aggregations are simple SQL queries | Final build |
| O6 | Guarantee accountability and privacy | All state changes are written to an audit log; role-based access control; passwords hashed | 100 % of state-changing API calls create an audit entry; 0 endpoints accessible without the required role in the authorisation tests; passwords stored with bcrypt cost 12 | Standard techniques [@owasp2021], [@kvkk2016] | Final build |
| O7 | Deliver within course constraints | Complete report (§5.1–5.15), working local system, presentation | All 15 mandatory sections complete; project submitted by Sun 6 Dec 2026 23:59 | Eight-person team, 1-week sprints | 6 Dec 2026 |

## 5.2.2 Project Scope

The scope is derived from the course brief, the engineering contract (roles, state machines, API) and the first iteration (a Flask/SQLite prototype). The second iteration re-implements the system as a React / Node.js / PostgreSQL application that runs locally in Docker.

**Table 5.2-2:** In-scope items.

| # | In scope | Notes |
|---|---|---|
| IS-1 | User authentication with four roles: student, lab staff, technician, administrator; session-based login, logout, current-user query | Role-based access control on every endpoint |
| IS-2 | Equipment catalogue with search, filter by status and category, detail page with reservation and ticket history | |
| IS-3 | Equipment management by staff/admin: add, edit, retire (only when available) | |
| IS-4 | Student reservation requests with purpose and due date, validated by decision table C1–C4; cancel own pending reservation; "My reservations" | Max. 3 active reservations, loan period ≤ 7 days |
| IS-5 | Staff reservation desk: approve (check-out), reject with reason, overdue view, history | |
| IS-6 | Return inspection (OK / faulty) with issue description and priority | |
| IS-7 | Automated fault workflow: ticket creation, equipment locked as `under_maintenance`, automatic assignment to the least-loaded technician, in one transaction | Core differentiator |
| IS-8 | Technician ticket handling: view, start, resolve with note; staff reassignment | Resolving returns equipment to `available` |
| IS-9 | Overdue detection (derived from due date) | Flag shown on desk and dashboard |
| IS-10 | Dashboard with KPIs and most faulty equipment | |
| IS-11 | Audit log of all state changes, viewable by staff/admin | |
| IS-12 | User management by admin: create, change role, deactivate | |
| IS-13 | Local deployment with Docker, seed data, automated tests | |

**Table 5.2-3:** Out-of-scope items.

| # | Out of scope | Reason |
|---|---|---|
| OS-1 | Public cloud deployment and production hosting | Course project; the system runs locally |
| OS-2 | Integration with the university student information system or single sign-on | Requires IT department agreement and credentials not available to the team |
| OS-3 | Sending e-mail, SMS or push notifications | Overdue and status information is shown in the application only |
| OS-4 | Mobile native applications and barcode/RFID scanning | The web interface is responsive; scanning hardware is not available |
| OS-5 | Purchasing, procurement, depreciation and spare-part inventory | Belongs to finance/procurement systems |
| OS-6 | Fines, penalties and payment handling | Not defined in the current lab rules |
| OS-7 | Booking of rooms or time slots, and reservations for future dates other than the due date | Only equipment loans are modelled |
| OS-8 | Self-registration and password reset by e-mail | Accounts are created by the administrator |
| OS-9 | Multi-language user interface | English interface only |

**Table 5.2-4:** Assumptions and constraints.

| Type | # | Statement |
|---|---|---|
| Assumption | A1 | Each piece of equipment has a unique asset code (format `LAB-nnn`) and is lent as a single unit. |
| Assumption | A2 | Lab staff will perform check-out and return inspection in the system at the desk. |
| Assumption | A3 | At least one active technician exists whenever a faulty return is recorded; otherwise the ticket stays unassigned and staff assign it manually. |
| Assumption | A4 | Students are created as users by the administrator (no self-registration). |
| Assumption | A5 | The business rules (max. 3 active reservations, ≤ 7 days, default 7 days) are consistent with the interview INT-1: the respondent suggested no more than 2–3 devices per student (three is the upper bound of that range) and a maximum period of 3–7 days (seven is the upper bound). The poster of laboratory rules contains no loan rule (section 5.4.1), so the limits remain a proposal to be confirmed by the laboratory management before deployment; INT-1 describes a research laboratory and one respondent. |
| Constraint | K1 | Final submission on Sun 6 Dec 2026 23:59; project started 28 Sep 2026. |
| Constraint | K2 | Team of eight students; no budget for paid software or hosting. |
| Constraint | K3 | Technology: Node.js ≥ 22, TypeScript, React 19, PostgreSQL, Docker (see section 5.8). |
| Constraint | K4 | Personal data must be handled in line with KVKK [@kvkk2016]; real student data is not used (demo accounts only). |
| Constraint | K5 | Process model: iterative-incremental, one-week sprints [@schwaber2020]. |

## 5.2.3 Stakeholder List and Analysis

Stakeholders were identified by tracing the loan-to-repair process, in the manner described by [@dennis2015] and [@kendall2014]: every person or organisational unit that uses, operates, funds, regulates or is affected by the system was listed, then rated for **interest** (how much the system affects them) and **influence** (how much they can affect the project), each on a scale of Low / Medium / High.

**Table 5.2-5:** Stakeholder register.

| ID | Stakeholder | Role in the system | Interest | Influence | Main expectations | Possible concerns | Engagement / communication |
|---|---|---|---|---|---|---|---|
| SH-1 | Students (borrowers) | `student` user | High | Low | See availability, book quickly, know request status, fair rules | Extra effort, privacy of loan history | Survey (FF-S1); usability test; demo |
| SH-2 | Lab staff / lab assistants | `staff` user; operate desk | High | Medium | Fewer manual records, quick check-out and return, overdue list | Extra data entry, change of habits | Interview (FF-I1, one respondent); weekly feedback during sprints |
| SH-3 | Technicians | `technician` user | High | Medium | Clear tickets with description and priority, fair workload, repair history | Overload, unclear assignment | Demonstration of ticket workflow (no technician was interviewed or surveyed) |
| SH-4 | Lab coordinator / faculty management | Owner of lab policy; accountable for equipment | High | High | Equipment availability, accountability for losses, reports, compliance with rules | Cost, responsibility for data | Interview (optional); final presentation; summary report |
| SH-5 | IT department | Hosts and supports systems; would take over production use | Medium | High | Secure, maintainable, documented system, standard technology | Security, support burden, integration | Architecture overview (section 5.8); written Docker/setup guide |
| SH-6 | University KVKK / data protection officer | Regulator of personal data | Medium | High | Data minimisation, legal basis, retention, access control, audit trail | Student personal data and loan history | KVKK notice in surveys; privacy requirements NFR-06..NFR-09 |
| SH-7 | Procurement / finance office | Funds repair and replacement | Low | Medium | Evidence on failure rates and repair cost for purchase decisions | Budget | Dashboard "most faulty equipment"; value analysis (section 5.11) |
| SH-8 | Course instructor (SWE307) | Evaluates project; acts as sponsor | High | High | Complete, consistent report; correct use of analysis methods; working system | Missing sections, invented data | Weekly progress, submission checklist |
| SH-9 | Project team (8 students) | Develop the system | High | High | Deliver on time, learn methods | Workload balance | Sprint meetings, contribution matrix (section 5.13) |

**Table 5.2-6:** Power–interest grid (influence on the vertical axis, interest on the horizontal axis).

| | **Low–medium interest** | **High interest** |
|---|---|---|
| **High influence** | **Keep satisfied:** IT department (SH-5), KVKK officer (SH-6) – inform on security and privacy decisions, obtain approval of data handling | **Manage closely:** lab coordinator / faculty management (SH-4), course instructor (SH-8), project team (SH-9) – frequent contact, involve in decisions and reviews |
| **Low–medium influence** | **Monitor:** procurement / finance (SH-7) – provide reports on request | **Keep informed:** students (SH-1), lab staff (SH-2), technicians (SH-3) – regular demonstrations, collect feedback; staff and technicians are also key sources of requirements and are consulted actively |

Staff and technicians have medium influence because the system cannot work without their daily use, even though they do not decide the project; this is why they are consulted more intensively than the "keep informed" label suggests.

<!-- refs
@dennis2015: A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.
@kendall2014: K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
@owasp2021: OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/
@schwaber2020: K. Schwaber and J. Sutherland, *The Scrum Guide*, Nov. 2020. [Online]. Available: https://scrumguides.org/
-->
