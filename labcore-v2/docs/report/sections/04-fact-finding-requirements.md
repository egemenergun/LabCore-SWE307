# 5.4 Fact-Finding and Requirements Analysis

## 5.4.1 Fact-Finding Techniques Used

Four complementary techniques were planned, following the classification in [@dennis2015] and [@kendall2014]: a **survey** (breadth), **interviews** (depth), **direct observation** and **document review**. Three of them were carried out: a student survey (FF-S1), one interview with a laboratory staff member (FF-I1) and a document review of the posted laboratory rules and photographs of the laboratory (FF-D1). The staff/technician survey (FF-S2) and the 30-minute observation (FF-O1) were **planned but not conducted** within the collection window; no result for them is reported in this document, and their instruments are kept in `docs/fact-finding/` only as prepared, unused material. Because the interview covers one respondent in one laboratory, findings from it are treated as indications, not as university-wide facts. All instruments are anonymous or use role labels only, in accordance with the Law on the Protection of Personal Data [@kvkk2016]; the instruments are stored in `docs/fact-finding/` and the collected evidence in `docs/fact-finding/results/`.

**Table 5.4-1:** Fact-finding techniques actually used.

| ID | Technique | Purpose | Participants | Date | Conducted by | Instrument / evidence |
|---|---|---|---|---|---|---|
| FF-S1 | Online survey (Google Forms), students | Borrowing frequency, request channel, waiting time, unavailable and faulty devices, interest in online booking, preferred features | 28 submissions, 27 consented; **n = 27** (1 declined and is excluded) | Responses dated 1 Dec 2026 | Kerem Albayrak (form and analysis); distribution by the whole team | `docs/fact-finding/survey-students.md`; E1, E2, E9, E10 |
| FF-I1 | Semi-structured interview, lab staff | Loan process, volumes, fault handling, rules, biggest problem, expectations | 1 respondent, "Lab Staff A" (anonymised), research laboratory | 3 Dec 2026 | Kerem Albayrak (Business Analyst, note-taker); verbal consent given | `docs/fact-finding/interview-guide.md`; E3, E4 |
| FF-D1 | Document review | Existing rules and the way equipment is stored | Posted laboratory rules (1 poster); 3 photographs of laboratory storage and workbenches | December 2026 | Project team | `docs/fact-finding/document-review.md`; E5–E8 |

The interview took place on 3 December 2026, and Kerem Albayrak took the notes. The respondent gave verbal consent before the interview and is identified only by role ("Lab Staff A"); no audio was recorded.

The collection window was 1–3 December 2026. The first iteration (a Flask/SQLite prototype) was built before the fact-finding from the course brief and is validated and corrected by the findings below. Results are self-reported; the survey does not establish actual inventory, fault rates or staff processing times.

### Results – student survey (FF-S1)

Of 28 submissions, 27 respondents consented (n = 27); the declined response is excluded. Six consenting respondents never borrow equipment that must be requested; they are retained in the descriptive results. Percentages use non-missing consenting answers (Q7 and Q8 have one missing answer each). Respondents by year: year 1 2 (7.4 %), year 2 10 (37.0 %), year 3 10 (37.0 %), year 4 2 (7.4 %), graduate/other 3 (11.1 %).

**Table 5.4-2:** Student survey, categorical questions (n = 27 unless stated).

| Question | Result, n (%) |
|---|---|
| Q2 Borrowing frequency | A few times per semester 9 (33.3 %); about once a month 6 (22.2 %); never 6 (22.2 %); about once a week 5 (18.5 %); several times a week 1 (3.7 %) |
| Q3 Current request channel | Lab desk in person 7 (25.9 %); messaging app 6 (22.2 %); e-mail 6 (22.2 %); ask lecturer/assistant 6 (22.2 %); paper form or logbook 2 (7.4 %) |
| Q4 Waiting time until receiving a device | 15–60 minutes 13 (48.1 %); 5–15 minutes 6 (22.2 %); less than 5 minutes 5 (18.5 %); several hours 3 (11.1 %) |
| Q5 Times equipment was unavailable last semester | 3–5 times 11 (40.7 %); 1–2 times 8 (29.6 %); never 7 (25.9 %); more than 5 times 1 (3.7 %) |
| Q6 Received a broken device | Two or three times 11 (40.7 %); never 10 (37.0 %); more often 3 (11.1 %); once 3 (11.1 %) |
| Q7 Feedback after a broken device (n = 26) | Yes, quickly 10 (38.5 %); yes, but slowly 8 (30.8 %); no feedback 4 (15.4 %); never reported 3 (11.5 %); not applicable 1 (3.8 %) |

**Table 5.4-3:** Student survey, Likert items (1 = strongly disagree, 5 = strongly agree).

| Item | n | Mean | Distribution, n (%) | Rated 4 or 5 |
|---|---|---|---|---|
| Q8 It is easy to find out which devices exist | 26 | 3.92 | 2: 1 (3.8 %); 3: 9 (34.6 %); 4: 7 (26.9 %); 5: 9 (34.6 %) | 16 (61.5 %) |
| Q9 It is easy to find out whether a device is available | 27 | 3.89 | 1: 1 (3.7 %); 2: 1 (3.7 %); 3: 7 (25.9 %); 4: 9 (33.3 %); 5: 9 (33.3 %) | 18 (66.7 %) |
| Q10 The borrowing process is fast enough | 27 | 3.70 | 2: 3 (11.1 %); 3: 11 (40.7 %); 4: 4 (14.8 %); 5: 9 (33.3 %) | 13 (48.1 %) |
| Q11 I would use an online system to see availability and book | 27 | 4.00 | 2: 2 (7.4 %); 3: 8 (29.6 %); 4: 5 (18.5 %); 5: 12 (44.4 %) | 17 (63.0 %) |
| Q12 I want online status of my request (approved / rejected / due date) | 27 | 4.04 | 1: 1 (3.7 %); 2: 1 (3.7 %); 3: 8 (29.6 %); 4: 3 (11.1 %); 5: 14 (51.9 %) | 17 (63.0 %) |

The means and distributions are those of the survey report; the "rated 4 or 5" column is the sum of the two top categories of the same distribution. Items not shown in a distribution received no answers.

**Table 5.4-4:** Q13 most useful features (select up to 3; n = 27; percentages do not add to 100 %).

| Feature | n | % |
|---|---|---|
| See live availability of equipment | 12 | 44.4 % |
| Book equipment online with a due date | 11 | 40.7 % |
| Cancel my own booking | 11 | 40.7 % |
| See my current and past loans | 9 | 33.3 % |
| Reminder before the due date | 8 | 29.6 % |
| See whether a device is under repair and when it is expected back | 4 | 14.8 % |
| Search/filter by category or lab | 4 | 14.8 % |

![Figure 5.4-1: Student survey (n = 27): problem indicators and most useful features](../../diagrams/png/survey-results.png)

Five optional open-ended answers were given (22 blank). Three substantive ones are quoted verbatim, as submitted:

- "Not being able to see the availability of the item."
- "I haven’t borrowed any lab equipment before, but i think it would be easier if we could check and book equipment online"
- "I think an online reservation system that shows real-time equipment availability and sends reminders before return dates would make the borrowing process more efficient, organized, and convenient for students."

The other two answers were "nothing" and "Slowing". Themes: availability visibility (3 of 3 substantive answers), reminders (1) and online booking (2).

### Results – interview with lab staff (FF-I1)

Respondent: Lab Staff A (anonymised), a **research laboratory** (devices such as centrifuges, microscopes, PCR machines, spectrophotometers). The figures are the respondent's estimates or suggested policies, not audited records; applicability to the engineering laboratories must be checked. The answers were supplied in Turkish and translated into English with ChatGPT; the translation was checked by the Business Analyst (see section 5.14).

**Table 5.4-5:** Interview findings (INT-1).

| # | Topic | Respondent's answer | Use in LabCore |
|---|---|---|---|
| 1 | Time per loan | About 3–5 minutes (check device, record student, hand over); longer when busy | Baseline for objective O3 (section 5.2) |
| 2 | Loans per week | About 5–10 | Scale of the research laboratory only |
| 3 | Devices | About 30–50, excluding small equipment | Not generalised to the engineering laboratories |
| 4 | Total value | TRY 3–5 million (illustrative) | Context only |
| 5 | Faulty or damaged returns | Estimated 3–5 % (misuse, dropping, liquids, ignoring instructions) | Frequency of UC-06 faulty path |
| 6 | Devices per student | Not more than 2–3 at a time would be appropriate | Supports C3 (maximum 3 active reservations) as the upper bound |
| 7 | Maximum loan period | 3–7 days, depending on use and demand | Changed C4 from 14 to 7 days |
| 8 | Fault recording | Reported to the lab supervisor; device name, inventory number, fault date and description recorded; device out of service until repaired | Matches the fault ticket fields (FR-16) and status `under_maintenance` |
| 9 | Overdue returns | Student reminded first; supervisor informed if the delay continues; further borrowing may be restricted | Matches rule C2 and the overdue view (FR-18) |
| 10 | Biggest problem | Reservation exists, but technical condition, maintenance and calibration tracking are not always integrated with it; other users should see faults in advance | Core of the LabCore problem statement |
| 11 | Usefulness of the new system | An online reservation system with visible availability already exists; improving it with fault, maintenance and calibration tracking would be more useful than another reservation system | Value lies in integration, not in booking alone |

### Results – document review (FF-D1)

Reviewed were the posted laboratory rules and photographs of laboratory storage and workbenches (no persons or personal data visible). The loan logbook, fault e-mails and inventory list (DOC-1, DOC-3, DOC-4) were not available to the team, so no logbook statistics are reported.

![Figure 5.4-2: İSÜ eduLabs "Laboratory Rules" poster](../../fact-finding/results/photos/lab-rules-poster.jpeg)

The poster (Turkish and English) contains five rules: permission to enter the laboratories must be requested by phone or e-mail by the head of programme/department; basic safety equipment must be worn; eating and drinking are forbidden; the laboratory responsible must be called in an emergency; and the work area must be left clean. It governs **access and safety only**. It states **no loan period, no limit on the number of devices, no overdue rule and no rule about damaged equipment**. These loan rules are therefore a gap in the written rules, which LabCore formalises as the business rules C1–C4 (section 5.6.5); they remain a proposal that the laboratory management must confirm.

![Figure 5.4-3: Equipment cabinet with DC power supplies and boxed equipment](../../fact-finding/results/photos/lab-equipment-cabinet.jpeg)

The cabinet photograph shows glass-door cabinets holding several DC power supplies, boxed instruments and apparatus. No asset code, availability or condition label is visible on the items, so a student cannot tell from the cabinet which device is free, reserved, broken or in repair; this is consistent with the need for a status field (FR-04) and a fault status visible in advance. Two further photographs (`lab-workbench-1.jpeg`, `lab-workbench-2.jpeg`) show physics/mechanics workbenches with apparatus and are kept as evidence without further analysis.

### Synthesis

**Confirmed.** (1) *Unavailability*: 20 of 27 students (74.1 %) found equipment unavailable at least once last semester, 11 of them (40.7 % of all) three to five times. (2) *Faulty devices*: 17 of 27 (63.0 %) received a faulty device at least once; only 10 of 26 (38.5 %) of those asked got quick feedback after a fault, while 4 (15.4 %) got none and 3 (11.5 %) never reported. (3) *Waiting*: 13 of 27 (48.1 %) wait 15–60 minutes and 3 (11.1 %) several hours, together 16 (59.3 %). (4) *Fragmented request channels*: five channels are used, none above 25.9 %. (5) The interview confirms that faults and maintenance are not integrated with reservations. Interest in online booking (Q11, mean 4.00) and online request status (Q12, mean 4.04) is moderate to high: 17 of 27 (63.0 %) rated each 4 or 5.

**Nuanced or not confirmed.** Students already rate finding devices (Q8, mean 3.92), checking availability (Q9, 3.89) and the speed of borrowing (Q10, 3.70) as moderately good, so the process is not uniformly poor. Most importantly, the interviewed laboratory **already has online reservation with visible availability**. Booking alone is therefore not new; the problem statement (section 5.2.1) is reformulated as fragmentation between booking, return inspection and fault/maintenance status. LabCore's core value is the integration: a faulty return creates a ticket, blocks further reservations and restores availability after repair. Loss of equipment and the effect of overdue loans were not measured by the data and remain hypotheses of the fishbone analysis.

**Changed rules and requirements.** (a) The maximum loan period was reduced from 14 to **7 days** (default 7 days, maximum 3 active loans), within the respondent's 3–7 days; three active loans is the upper bound of the respondent's 2–3 range. This changed C4 (FR-09), the decision table, the tests TC-47/TC-48 and the interface message "Loans are limited to 7 days". (b) Maintenance and calibration date tracking, named by the respondent, is recorded as **future work** and not as a requirement of this release. (c) Technical condition visible to other users in advance is covered by the equipment status and ticket history (FR-04, FR-05, FR-16). (d) The financial inputs of section 5.11 use the interview ranges and are marked as scenarios there.

**Table 5.4-6:** Mapping of the most wanted features (Q13) to requirements.

| Q13 feature (n) | Requirement | Status in LabCore v2 |
|---|---|---|
| See live availability (12) | FR-04 (status in the catalogue), FR-29 | Implemented |
| Book equipment online with a due date (11) | FR-09, FR-10 | Implemented |
| Cancel my own booking (11) | FR-11 | Implemented |
| See my current and past loans (9) | FR-12 | Implemented |
| Reminder before the due date (8) | FR-18 shows overdue loans in the application only | Partly: e-mail/SMS reminders are out of scope (OS-3) |
| See whether a device is under repair and when it is expected back (4) | FR-04, FR-05, FR-16, FR-21 (status `under_maintenance`, ticket history) | Partly: the status is shown; an expected return date is not modelled |
| Search/filter by category or lab (4) | FR-04 | Implemented |

**Table 5.4-7:** Evidence files in `docs/fact-finding/results/`.

| # | Evidence file | Content | Supports |
|---|---|---|---|
| E1 | `student-survey-results.docx` | Survey results report by the Business Analyst (n = 27, 1 Dec 2026) | Tables 5.4-2 to 5.4-4 |
| E2 | `student-survey-results.extract.md` | Plain-text extract of E1 | Tables 5.4-2 to 5.4-4 |
| E3 | `interview-lab-staff-A.docx` | Interview with Lab Staff A (anonymised) | Table 5.4-5 |
| E4 | `interview-lab-staff-A.extract.md` | Plain-text extract of E3 | Table 5.4-5 |
| E5 | `photos/lab-rules-poster.jpeg` | Laboratory rules poster | Figure 5.4-2 |
| E6 | `photos/lab-equipment-cabinet.jpeg` | Equipment cabinet | Figure 5.4-3 |
| E7 | `photos/lab-workbench-1.jpeg` | Workbench with apparatus | Document review |
| E8 | `photos/lab-workbench-2.jpeg` | Workbench with apparatus | Document review |
| E9 | `student-survey-raw.csv` | Raw Google Forms export: 28 rows (27 consented, 1 declined with no answers); no names, e-mail addresses or student numbers | Tables 5.4-2 to 5.4-4 |
| E10 | `survey-screenshots/forms-summary-01.jpeg` to `-19.jpeg` | Google Forms response-summary screenshots (charts and averages per question) | Tables 5.4-2 to 5.4-4 |

All survey figures in Tables 5.4-2 to 5.4-4 were recomputed from the raw export E9 and match the Business Analyst's results report E1.

Not collected and therefore not claimed: the staff/technician survey (FF-S2), the 30-minute observation (FF-O1), the loan logbook and a fault-report sample.

## 5.4.2 Fishbone (Cause-and-Effect) Diagram

The fishbone (Ishikawa) diagram [@ishikawa1990] structures the possible causes of one problem (the *effect*) into categories. The effect analysed is:

> **"Lab equipment is often unavailable, lost, or returned damaged without follow-up."**

![Figure 5.4-4: Fishbone diagram – lab equipment is often unavailable, lost, or returned damaged without follow-up](../../diagrams/png/fishbone.png)

The diagram has six bones. The causes below are hypotheses derived from the problem analysis and are confirmed or rejected by the fact-finding results (section 5.4.1); the last column names the requirement group through which LabCore addresses each root cause.

**Table 5.4-8:** Fishbone bones, causes and system response.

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

Priority uses MoSCoW (**M**ust, **S**hould, **C**ould, **W**on't this release). "Source" names the stakeholder (SH-x, see section 5.2.3) and the technique that motivates the requirement; the label *Brief* denotes the course brief, *Fishbone* the cause analysis and *Fact-finding* a requirement confirmed or shaped by the data of section 5.4.1 (survey Q-numbers and interview INT-1 are cited where they apply). The loan-period rule of FR-09 was changed from 14 to 7 days as a result of INT-1.

**Table 5.4-9:** Functional requirements.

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
| FR-09 | The system shall create a reservation (status `pending`) only when the eligibility rules are satisfied, evaluated in the order C1 equipment is available, C2 student has no overdue loan, C3 student has fewer than 3 active reservations, C4 due date is in the future and ≤ 7 days; and shall return the specific message of the first failed rule. | Must | SH-1, SH-4, Brief, Fishbone (Policies), INT-1 (C3, C4: 2–3 devices, 3–7 days) | Every rule of the reduced decision table in section 5.6.5 (RR1–RR5, which cover all 16 combinations of C1–C4) yields the specified outcome; on success the equipment becomes `reserved`. |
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

**Table 5.4-10:** Non-functional requirements.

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

**Table 5.4-11:** Traceability matrix (FR → use case → API endpoint → test).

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

NFRs are verified as stated in the *Verification* column of Table 5.4-10; those that are automated are covered by the test cases NFR-02 → TC-32, NFR-04 → TC-12, NFR-07 → TC-86, NFR-09 → TC-36, NFR-14 → TC-11, NFR-16 → TC-65, TC-66, NFR-17 → TC-50 and NFR-18 → TC-63 (Table 5.12-2). NFR-15 is checked by Figure 5.12-15; NFR-01, NFR-03, NFR-05, NFR-06, NFR-08, NFR-10 to NFR-13, NFR-19 to NFR-24 are verified by review, inspection or manual checks and not by an automated test case; the limitations are stated in section 5.12.3.

<!-- refs
@dennis2015: A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.
@kendall2014: K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.
@ishikawa1990: K. Ishikawa, *Introduction to Quality Control*. Tokyo, Japan: 3A Corporation, 1990.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
@owasp2021: OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/
-->
