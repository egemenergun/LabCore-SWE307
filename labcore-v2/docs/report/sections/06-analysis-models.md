# 5.6 Analysis Models

The analysis models describe *what* the system must do, independently of the implementation. Use cases and user stories (owner: Kerem Albayrak) capture functional behaviour from the user's view; activity diagrams and data flow diagrams (owner: Ertuğrul Doğan) show process flow and data movement; decision tables (owner: Berke Göçü) specify the business rules exactly. The notation follows [@dennis2015] and [@kendall2014]; requirement IDs refer to section 5.4.

## 5.6.1 Use Case Diagram and Detailed Use Case Descriptions

### Use case diagram

![Figure 5.6-1: Use case diagram of LabCore](../../diagrams/png/use-case.png)

The diagram shows the system boundary *LabCore* with four actors. The student, lab staff and technician are the primary actors of the loan-to-repair process; the administrator is a specialisation of lab staff (generalisation arrow "Administrator is a Lab Staff": an administrator inherits every staff use case and adds user management, UC-12). The diagram contains the 13 numbered use cases UC-01 to UC-13 and four supporting use cases without a number: *Check Eligibility (C1–C4)*, *Create Fault Ticket*, *Assign Technician (auto, least loaded)* and *Start Ticket*. The relationships are: UC-03 Request Reservation «include» Check Eligibility; Create Fault Ticket «extend» UC-06 Inspect Return (extension point "device is faulty"); Create Fault Ticket «include» Assign Technician; UC-08 Resolve Fault Ticket «include» Start Ticket. There is no separate "check out" use case: approving a reservation (UC-05) is the hand-over of the device and sets `checkedOutAt`.

**Table 5.6-1:** Actors.

| Actor | Description | Goals |
|---|---|---|
| Student | Borrower; authenticated user with role `student` | Find equipment, request and cancel loans, follow own requests |
| Lab Staff | Operates the lab desk; role `staff` | Approve/reject requests, hand over devices, inspect returns, maintain the equipment list, reassign tickets, see audit log |
| Technician | Repairs devices; role `technician` | See own tickets, start and resolve repairs |
| Administrator | Role `admin`; generalisation of Lab Staff | Manage user accounts in addition to staff functions |

**Table 5.6-2:** Use case catalogue.

| ID | Use case | Primary actor | Relationships | Related FR |
|---|---|---|---|---|
| UC-01 | Log in (and log out) | All actors | – | FR-01, FR-02, FR-03 |
| UC-02 | Browse equipment | Student, Lab Staff | – | FR-04, FR-05 |
| UC-03 | Request reservation | Student | «include» Check Eligibility (C1–C4) | FR-09, FR-10, FR-29 |
| UC-04 | Cancel reservation | Student | – | FR-11 |
| UC-05 | Approve / reject reservation (approval = hand-over / check-out) | Lab Staff | – | FR-13, FR-14 |
| UC-06 | Inspect return | Lab Staff | extended by Create Fault Ticket («extend», when the device is faulty); Create Fault Ticket «include» Assign Technician | FR-15, FR-16, FR-17 |
| UC-07 | Assign / reassign ticket | Lab Staff | – | FR-22 |
| UC-08 | Resolve fault ticket | Technician | «include» Start Ticket | FR-19, FR-20, FR-21 |
| UC-09 | Manage equipment | Lab Staff | – | FR-06, FR-07, FR-08 |
| UC-10 | View dashboard | All actors | – | FR-23 |
| UC-11 | View audit log | Lab Staff | – | FR-24, FR-25 |
| UC-12 | Manage users | Administrator | – | FR-26 |
| UC-13 | View reservations | Student, Lab Staff | – | FR-12, FR-18 |
| – | Check Eligibility (C1–C4) | (supporting, included by UC-03) | – | FR-09 |
| – | Create Fault Ticket | (supporting, extends UC-06) | «include» Assign Technician | FR-16 |
| – | Assign Technician (auto, least loaded) | (supporting, included by Create Fault Ticket) | – | FR-17 |
| – | Start Ticket | (supporting, included by UC-08) | – | FR-20 |

The administrator reaches UC-01, UC-02, UC-05 to UC-07, UC-09 to UC-11 and UC-13 through the generalisation of Lab Staff.

### Detailed use case descriptions

Seven key use cases are described in fully dressed form. Business-rule references (BR) point to the decision tables in section 5.6.5 and to the contract: BR-1 maximum 3 active reservations; BR-2 maximum loan 14 days, default 7; BR-3 no new loan while one is overdue; BR-4 only `available` equipment can be reserved; BR-5 illegal state transitions return 409.

**Table 5.6-3:** UC-01 Log in.

| Field | Description |
|---|---|
| ID / name | UC-01 Log in |
| Primary actor | Student, Lab Staff, Technician, Administrator |
| Stakeholders and interests | All users want secure access; the KVKK officer wants only authorised access to personal data |
| Preconditions | The user has an active account created by the administrator |
| Trigger | The user opens the system and is not authenticated |
| Postconditions (success) | A session exists; the user sees the dashboard with the menu items for their role |
| Postconditions (failure) | No session is created; no information about which field was wrong is revealed |
| Main flow | 1. The user enters e-mail and password. 2. The system validates the format. 3. The system finds the active user and compares the password with the stored hash. 4. The system creates a session and returns the user. 5. The system shows the dashboard. |
| Alternative / exception flows | 2a. Invalid format: the system shows a field error. 3a. Unknown e-mail, wrong password or deactivated account: the system returns 401 with the same message in all cases. 3b. More than 10 attempts in 15 minutes from the same IP: the system returns 429 and asks the user to wait. Logout: the user selects "Log out", the system destroys the session and returns to the login page. |
| Business rules | Passwords are verified with bcrypt; rate limit 10 attempts per 15 minutes per IP |
| Frequency of use | Several times per day per user (each session) |

**Table 5.6-4:** UC-03 Request reservation.

| Field | Description |
|---|---|
| ID / name | UC-03 Request reservation |
| Primary actor | Student |
| Stakeholders and interests | Student: quick booking; Lab staff: only valid requests reach the desk; Coordinator: rules enforced |
| Preconditions | The student is logged in (UC-01) and has found the equipment (UC-02) |
| Trigger | The student selects "Request" for a piece of equipment |
| Postconditions (success) | A reservation with status `pending` exists; the equipment is `reserved`; an audit entry is written; the request appears in the staff's Pending tab |
| Postconditions (failure) | No reservation is created and equipment status is unchanged; the student sees the reason |
| Main flow | 1. The student enters the purpose and optionally a due date. 2. The system validates the input (purpose of at least 3 characters). 3. The system evaluates the eligibility rules in order C1→C4. 4. All conditions hold: the system creates the reservation as `pending` and sets the equipment to `reserved`. 5. The system writes an audit entry and shows the new reservation under "My reservations". |
| Alternative / exception flows | 2a. Purpose missing or too short: 400 validation error. 3a. C1 false (equipment missing or not available): 409 "Equipment is not available". 3b. C2 false (overdue loan): 409 "You have overdue equipment; return it first". 3c. C3 false (3 active reservations): 409 "Maximum of 3 active reservations reached". 3d. C4 false (due date in the past or more than 14 days ahead): 400 validation error. 4a. Another student reserved the same item at the same moment: the unique index rejects the second request with 409. |
| Business rules | BR-1, BR-2, BR-3, BR-4 (decision table in 5.6.5); default due date = now + 7 days |
| Frequency of use | High: several requests per day, peaks at the beginning of lab sessions |

**Table 5.6-5:** UC-05 Approve / reject reservation.

| Field | Description |
|---|---|
| ID / name | UC-05 Approve / reject reservation |
| Primary actor | Lab Staff (or Administrator) |
| Stakeholders and interests | Student: quick answer; Staff: correct hand-over record |
| Preconditions | Staff is logged in; a reservation in status `pending` exists |
| Trigger | Staff opens the Pending tab of the reservations desk |
| Postconditions (success, approve) | Reservation `approved`, equipment `checked_out`, `decidedBy` and `checkedOutAt` set, audit entry written |
| Postconditions (success, reject) | Reservation `rejected`, reason stored, equipment `available`, audit entry written |
| Main flow | 1. Staff selects a pending reservation. 2. Staff chooses "Approve". 3. The system checks that the transition `approve` is allowed from `pending` for this role. 4. The system sets the reservation to `approved` and the equipment to `checked_out`. 5. Staff hands the device to the student. |
| Alternative / exception flows | 2a. Staff chooses "Reject" and enters a reason (at least 3 characters); the system sets `rejected` and the equipment `available`. 2b. Reason missing: 400 validation error. 3a. Reservation is no longer pending (e.g. cancelled by the student in the meantime): 409 and the list is refreshed. 3b. The user is a student or technician: 403. |
| Business rules | BR-5; only staff and admin may decide |
| Frequency of use | High: once per request (about as often as UC-03) |

**Table 5.6-6:** UC-06 Inspect return (including faulty return and automatic ticket).

| Field | Description |
|---|---|
| ID / name | UC-06 Inspect return |
| Primary actor | Lab Staff (or Administrator) |
| Secondary actors | Technician (receives the ticket) |
| Stakeholders and interests | Next borrower: gets only working devices; Technician: complete fault information; Coordinator: traceability |
| Preconditions | Staff is logged in; a reservation in status `approved` exists; the student returns the device |
| Trigger | The student hands the device back at the desk |
| Postconditions (success, OK) | Reservation `returned_ok`, equipment `available`, `returnedAt` set, audit entry written |
| Postconditions (success, faulty) | In one transaction: reservation `returned_faulty`; equipment `under_maintenance`; a fault ticket with status `open`, the issue description and priority exists; the ticket is assigned to the technician with the fewest open and in-progress tickets (ties: lowest id) or left unassigned if no technician is active; audit entries written |
| Postconditions (failure) | No change to any record |
| Main flow | 1. Staff opens the return dialog for the reservation. 2. Staff inspects the device and selects the condition "OK". 3. The system records the return, sets the equipment to `available` and writes the audit entry. 4. Staff shelves the device. |
| Alternative / exception flows | 2a. Condition "faulty": staff enters an issue description (at least 5 characters) and a priority (low, medium, high; default medium). 2b. The system, in one database transaction, sets the reservation `returned_faulty`, the equipment `under_maintenance`, creates the ticket, calls the assignment strategy and writes audit entries; staff sees the ticket and the assigned technician. 2c. Description missing or too short: 400, nothing changes. 2d. No active technician: the ticket stays unassigned; staff assigns it later (UC-07). 2e. Any step of the transaction fails: complete rollback, 500 error, nothing changes. 3a. The reservation is not `approved`: 409. |
| Business rules | Decision table 2 in 5.6.5; BR-5; least-loaded assignment |
| Frequency of use | High (one per loan); faulty returns are a minority. **[TEAM INPUT REQUIRED]** share of faulty returns from the logbook/interviews, if available |

**Table 5.6-7:** UC-08 Resolve fault ticket.

| Field | Description |
|---|---|
| ID / name | UC-08 Resolve fault ticket |
| Primary actor | Technician |
| Stakeholders and interests | Technician: clear work list; Students: device back in service; Coordinator: repair times |
| Preconditions | Technician is logged in; a ticket assigned to them (or unassigned) exists in status `open` or `in_progress` |
| Trigger | Technician opens the Fault tickets page (default filter: assigned to me) |
| Postconditions (success) | Ticket `resolved` with resolution note and `resolvedAt`; equipment `available`; audit entry written |
| Postconditions (failure) | Ticket and equipment unchanged |
| Main flow | 1. The technician selects an `open` ticket and chooses "Start". 2. The system sets `in_progress` and records `startedAt` (if the ticket is unassigned, it is assigned to the technician). 3. The technician repairs the device. 4. The technician enters a resolution note (at least 5 characters) and chooses "Resolve". 5. The system sets the ticket `resolved` and the equipment `available`. |
| Alternative / exception flows | 1a. Ticket is already in progress: Start is not offered (409 if forced). 4a. Note missing or too short: 400. 4b. The technician is not the assignee: 403. 4c. Ticket is `open` (not started): resolve returns 409. 5a. The device cannot be repaired: the ticket stays `in_progress`; staff may reassign it (UC-07). |
| Business rules | BR-5; ticket transitions open → in_progress → resolved |
| Frequency of use | Medium: equal to the number of faulty returns |

**Table 5.6-8:** UC-09 Manage equipment.

| Field | Description |
|---|---|
| ID / name | UC-09 Manage equipment |
| Primary actor | Lab Staff (or Administrator) |
| Preconditions | Staff is logged in |
| Trigger | Staff opens the equipment catalogue and chooses Add, Edit or Retire |
| Postconditions (success) | Add: new equipment `available` with a unique asset code. Edit: attributes changed. Retire: status `retired`. An audit entry is written in each case. |
| Postconditions (failure) | No change; error shown |
| Main flow | 1. Staff chooses "Add equipment". 2. Staff enters asset code (`LAB-nnn`), name, category, lab location and optional description. 3. The system validates the input and checks that the asset code is unique. 4. The system creates the equipment with status `available` and shows it in the catalogue. |
| Alternative / exception flows | 3a. Invalid asset code format or too short name: 400. 3b. Duplicate asset code: 409. Edit: staff changes at least one field; no field supplied: 400. Retire: the system retires only equipment with status `available`; otherwise 409 (e.g. the device is checked out). |
| Business rules | Asset code unique; retire only when `available` |
| Frequency of use | Low: a few times per month |

**Table 5.6-9:** UC-12 Manage users (supporting use case, shown for completeness of the administrator role).

| Field | Description |
|---|---|
| ID / name | UC-12 Manage users |
| Primary actor | Administrator |
| Preconditions | Administrator is logged in |
| Trigger | Administrator opens the Users page |
| Postconditions (success) | A user is created, their role changed or their account (de)activated; audit entry written |
| Main flow | 1. Administrator chooses "Create user". 2. Enters full name, e-mail, initial password (at least 8 characters), role and, for students, a 10-digit student number. 3. The system validates, hashes the password and stores the user. |
| Alternative / exception flows | 3a. Invalid e-mail, short password or invalid student number: 400. 3b. E-mail already used: 409. Role change or deactivation of the administrator's own account: 409. |
| Business rules | Admin cannot deactivate or demote themselves |
| Frequency of use | Low (start of term, staff changes) |

## 5.6.2 User Stories

Stories are written in the form "As a *role*, I want *goal*, so that *benefit*" and grouped by epic. Each has acceptance criteria in Given/When/Then form, Fibonacci story points (1, 2, 3, 5, 8: relative effort of design, implementation and test) and a MoSCoW priority; the approach follows the agile practice of [@beck2001] and the requirements guidance of [@sommerville2016]. The story points are used for sprint planning in section 5.5.

**Table 5.6-10:** User stories.

| ID | Epic | Story | Acceptance criteria (Given / When / Then) | Points | MoSCoW | Requirement |
|---|---|---|---|---|---|---|
| US-01 | E1 Access and roles | As a user, I want to log in with my e-mail and password, so that I can use the functions of my role. | Given an active account, when I enter correct credentials, then I am logged in and see the dashboard. Given a wrong password, when I submit, then I see "invalid credentials" and no session is created. | 3 | Must | FR-01 |
| US-02 | E1 Access and roles | As a user, I want to log out, so that nobody else can use my session on a shared lab PC. | Given I am logged in, when I choose Log out, then my session ends and protected pages redirect to login. | 1 | Must | FR-02 |
| US-03 | E1 Access and roles | As an administrator, I want to create users and assign roles, so that students, staff and technicians can access the system. | Given I am an administrator, when I create a user with valid data, then the user can log in with that role. Given an invalid e-mail, when I submit, then I see a validation error. | 3 | Must | FR-26 |
| US-04 | E1 Access and roles | As an administrator, I want to deactivate a user, so that people who left cannot log in. | Given an active user, when I deactivate them, then their next login fails. Given my own account, when I try to deactivate it, then I get a conflict message. | 2 | Should | FR-26 |
| US-05 | E2 Catalogue | As a student, I want to search and filter the equipment by name, category and status, so that I can quickly find a device that is available. | Given 12 items, when I filter by status "available", then only available items are listed. Given I type part of a name, when the list refreshes, then only matching items remain. | 3 | Must | FR-04 |
| US-06 | E2 Catalogue | As a staff member, I want to see the loan and fault history of a device, so that I can decide how to handle it. | Given a device with past reservations and tickets, when I open its detail page, then I see both histories. | 3 | Should | FR-05 |
| US-07 | E2 Catalogue | As a staff member, I want to add, edit and retire equipment, so that the catalogue matches what is in the lab. | Given a new asset code, when I add equipment, then it appears as available. Given a duplicate code, when I submit, then I get a conflict. Given equipment that is checked out, when I try to retire it, then I get a conflict. | 5 | Must | FR-06, FR-07, FR-08 |
| US-08 | E3 Reservation | As a student, I want to request a device with a purpose and due date, so that it is kept for me. | Given an available device and no overdue loans, when I submit a purpose and a due date within 14 days, then a pending reservation is created and the device shows as reserved. | 5 | Must | FR-09, FR-10 |
| US-09 | E3 Reservation | As a student, I want a clear message when my request is refused, so that I know what to do next. | Given I have an overdue loan, when I request a device, then I see "You have overdue equipment; return it first". Given I have 3 active reservations, when I request another, then I see the maximum message. | 3 | Must | FR-09, NFR-14 |
| US-10 | E3 Reservation | As a student, I want to cancel my pending request, so that others can use the device. | Given a pending reservation of mine, when I cancel it, then it becomes cancelled and the device is available. Given an approved reservation, when I try to cancel, then I get a conflict. | 2 | Should | FR-11 |
| US-11 | E3 Reservation | As a student, I want to see all my current and past reservations, so that I know due dates and statuses. | Given I have reservations, when I open My reservations, then only mine are shown, newest first, with overdue ones highlighted. | 2 | Must | FR-12, FR-18 |
| US-12 | E4 Desk operations | As a staff member, I want to approve or reject pending requests, so that the device handover is recorded. | Given a pending request, when I approve, then it becomes approved and the device checked out. When I reject with a reason, then the student sees the reason and the device is available. | 3 | Must | FR-13, FR-14 |
| US-13 | E4 Desk operations | As a staff member, I want to see overdue loans, so that I can contact the students. | Given an approved reservation with a past due date, when I open the Overdue tab, then it is listed. | 2 | Must | FR-18 |
| US-14 | E4 Desk operations | As a staff member, I want to record a return as OK, so that the device is available again at once. | Given an approved reservation, when I mark the return OK, then the reservation is returned and the device is available. | 2 | Must | FR-15 |
| US-15 | E5 Fault management | As a staff member, I want to mark a returned device as faulty with a description, so that a repair ticket is created automatically and the device cannot be lent. | Given an approved reservation, when I mark it faulty with a description of at least 5 characters, then the device is under maintenance and an assigned ticket exists, all or nothing. Given no description, when I submit, then I see a validation error and nothing changes. | 8 | Must | FR-16, FR-17 |
| US-16 | E5 Fault management | As a technician, I want to see the tickets assigned to me, ordered by priority, so that I repair the most urgent first. | Given tickets of two technicians, when I open the Tickets page, then I see only mine, open first, then high priority first. | 3 | Must | FR-19 |
| US-17 | E5 Fault management | As a technician, I want to start and resolve a ticket with a note, so that the device returns to service and the repair is documented. | Given an open ticket assigned to me, when I start it, then it is in progress. When I resolve it with a note, then the ticket is resolved and the device is available. | 3 | Must | FR-20, FR-21 |
| US-18 | E5 Fault management | As a staff member, I want to reassign a ticket to another technician, so that workload is balanced when someone is absent. | Given an open ticket, when I assign it to an active technician, then the assignee changes and the status stays the same. | 2 | Should | FR-22 |
| US-19 | E6 Oversight | As a lab coordinator, I want a dashboard with equipment status counts, overdue loans, open tickets and the most faulty devices, so that I can manage the labs and justify purchases. | Given seed data, when I open the dashboard, then the numbers equal the database counts and the five most faulty devices are listed. | 5 | Must | FR-23 |
| US-20 | E6 Oversight | As a staff member or administrator, I want an audit log of all changes, so that I can trace who did what and when. | Given any state change, when I open the audit log, then I see an entry with actor, time, entity and status change. Given a student account, when I open the log, then access is denied. | 3 | Should | FR-24, FR-25 |

**Table 5.6-11:** Summary by epic (story points).

| Epic | Stories | Points | Must | Should |
|---|---|---|---|---|
| E1 Access and roles | US-01..US-04 | 9 | 3 stories, 7 pts | 1 story, 2 pts |
| E2 Catalogue | US-05..US-07 | 11 | 2 stories, 8 pts | 1 story, 3 pts |
| E3 Reservation | US-08..US-11 | 12 | 3 stories, 10 pts | 1 story, 2 pts |
| E4 Desk operations | US-12..US-14 | 7 | 3 stories, 7 pts | – |
| E5 Fault management | US-15..US-18 | 16 | 3 stories, 14 pts | 1 story, 2 pts |
| E6 Oversight | US-19..US-20 | 8 | 1 story, 5 pts | 1 story, 3 pts |
| **Total** | 20 stories | **63** | 15 stories, 51 pts | 5 stories, 12 pts |

Check: 9 + 11 + 12 + 7 + 16 + 8 = 63 points; 7 + 8 + 10 + 7 + 14 + 5 = 51 (Must); 2 + 3 + 2 + 0 + 2 + 3 = 12 (Should); 51 + 12 = 63.

## 5.6.3 UML Activity Diagrams

Activity diagrams show the flow of control of a use case, with decisions and the responsible actor (swimlane). Two diagrams are provided: the reservation request and the return inspection, the two processes in which the business rules and the automatic fault workflow are concentrated.

### Reservation request

![Figure 5.6-2: Activity diagram – reservation request](../../diagrams/png/activity-reservation-request.png)

The student starts by selecting a device in the catalogue and entering purpose and due date. The system authenticates the session and validates the request body (purpose, due date format). It then evaluates the four eligibility conditions in the order C1→C4 as decision nodes; the due-date validation is part of C4 (a due date in the past or more than 14 days ahead gives HTTP 400, while C1–C3 give 409). Every failing decision leads to the same activity "Error message shown (409 / 400), request not created", which ends in a single error end node without any change. If all four decisions pass, the system creates the reservation as `pending`, sets the equipment to `reserved`, publishes `ReservationCreated` and writes the audit entry. A fork then shows the confirmation (status Pending) to the student and adds the request to the staff Pending queue. Afterwards either the staff member reviews the request and approves (status `approved`, equipment `checked_out`, which is the hand-over to the student) or rejects with a reason (status `rejected`, equipment `available`), or the student cancels while the request is pending (status `cancelled`, equipment `available`). All three outcomes lead to the activity "Notified of decision (Approved / Rejected / Cancelled)" and to the second end node of the diagram.

### Return inspection

![Figure 5.6-3: Activity diagram – return inspection](../../diagrams/png/activity-return-inspection.png)

The flow starts when the staff member inspects the returned device and submits the return (condition *ok* or *faulty* with description and priority). The system validates the request body (a missing description or invalid priority gives HTTP 400 and changes nothing) and begins the database transaction. A first decision checks that the reservation status is `approved`; otherwise the flow ends in the single error end node (409 CONFLICT, rollback, nothing changed). A second decision examines the condition. On *ok*, the system sets the reservation `returned_ok` and the equipment `available`, writes the audit entry `EquipmentReturnedOk`, commits and shows the confirmation. On *faulty*, a fork performs the three updates of the unit of work in parallel (reservation `returned_faulty`, equipment `under_maintenance`, audit entry `EquipmentReturnedFaulty`); after the join the system creates the fault ticket (status `open`) and picks the technician with the fewest open tickets (`LeastLoadedAssignmentStrategy`). A decision node checks whether a technician was found: if so the ticket is assigned, otherwise it is left unassigned for manual assignment. The branches merge, the audit entries `FaultTicketCreated` and `FaultTicketAssigned` are written and the transaction is committed. A second fork then shows the confirmation with ticket and technician to the staff member, while in the technician lane the technician opens the ticket, starts the repair (`in_progress`) and resolves it with a note; the system sets the ticket `resolved`, the equipment `available` and writes the audit entry. The join of both branches leads to the final node of the diagram.

## 5.6.4 Data Flow Diagrams

The data flow diagrams model the movement of data through the system using external entities, numbered processes, data stores (D1–D5) and labelled flows, as described in [@dennis2015] and [@kendall2014]. Three levels are given: context, Level 0 and the Level 1 decomposition of process 4.0.

### Context diagram

![Figure 5.6-4: DFD context diagram](../../diagrams/png/dfd-context.png)

The single process **0 LabCore System** exchanges data with four external entities: Student, Lab Staff, Technician and Administrator.

**Table 5.6-12:** Context diagram flows.

| Flow | From → To | Data |
|---|---|---|
| F1 | Student → System | Login credentials |
| F2 | Student → System | Reservation request (equipment, purpose, due date) |
| F3 | Student → System | Cancel request |
| F4 | Student → System | Catalogue query (search/filter) |
| F5 | System → Student | Equipment list and availability |
| F6 | System → Student | Reservation status and rejection messages |
| F7 | System → Student | Own reservation list |
| F8 | Lab Staff → System | Login credentials |
| F9 | Lab Staff → System | Reservation decision (approve/reject, reason) |
| F10 | Lab Staff → System | Return inspection result (ok/faulty, description, priority) |
| F11 | Lab Staff → System | Equipment data (add, edit, retire) and ticket assignment |
| F12 | System → Lab Staff | Pending/overdue lists, return outcome and ticket confirmation |
| F13 | System → Lab Staff | Dashboard figures and audit log |
| F14 | Technician → System | Login credentials, start/resolve with note |
| F15 | System → Technician | Ticket list and details |
| F16 | Administrator → System | User data (create, role, deactivate) |
| F17 | System → Administrator | User list and confirmation |
| F18 | Administrator → System | Login credentials |

### Level 0 diagram

![Figure 5.6-5: DFD Level 0](../../diagrams/png/dfd-level0.png)

Level 0 decomposes the system into six processes with five data stores. The context flows keep their F-numbers; flow F12 leaves two processes (3.0 Process Reservations: pending and overdue lists; 4.0 Handle Returns: return outcome and ticket confirmation) and flows F16 and F18 (user data, login credentials of the administrator) enter 1.0.

**Table 5.6-13:** Level 0 processes and data stores.

| Element | Name | Main inputs | Main outputs / stores used |
|---|---|---|---|
| 1.0 | Authenticate User | Credentials (F1, F8, F14, F18); user data (F16); user record from D1 | User identity and role to all other processes; session; user list (F17); writes D1 |
| 2.0 | Manage Equipment | Equipment data and retire requests (F11), catalogue queries (F4) | Equipment list (F5); reads and writes D2; audit entry to D5 |
| 3.0 | Process Reservations | Reservation request (F2), cancel (F3), decisions (F9); equipment status from D2; reservations from D3; user data from D1 | Reservation to D3; equipment status to D2; status messages (F6, F7); pending and overdue lists (F12); audit entry to D5 |
| 4.0 | Handle Returns | Inspection result (F10); reservation from D3; equipment from D2; technicians from D1 | Reservation and equipment update to D3 and D2; ticket to D4; audit entry to D5; return outcome and ticket confirmation (F12) |
| 5.0 | Manage Fault Tickets | Start/resolve (F14), assignment (F11); tickets from D4 | Ticket updates to D4; equipment to `available` in D2; ticket list (F15); audit entry to D5 |
| 6.0 | Produce Reports / Dashboard | Reads D2, D3, D4, D5 | Dashboard and audit log (F13) |
| D1 | Users | Written by 1.0 | Read by 1.0, 3.0, 4.0, 5.0 |
| D2 | Equipment | Written by 2.0, 3.0, 4.0, 5.0 | Read by 2.0, 3.0, 4.0, 6.0 |
| D3 | Reservations | Written by 3.0, 4.0 | Read by 3.0, 4.0, 6.0 |
| D4 | Fault Tickets | Written by 4.0, 5.0 | Read by 4.0, 5.0, 6.0 |
| D5 | Audit Log | Written by 2.0, 3.0, 4.0, 5.0 | Read by 6.0 |

### Level 1 diagram – process 4.0 Handle Returns

![Figure 5.6-6: DFD Level 1 – process 4.0 Handle Returns](../../diagrams/png/dfd-level1.png)

Process 4.0 is decomposed into five sub-processes.

**Table 5.6-14:** Level 1 sub-processes of 4.0.

| ID | Sub-process | Inputs | Outputs |
|---|---|---|---|
| 4.1 | Record Return Inspection | Inspection result (F10) from Lab Staff; reservation record from D3; ticket and technician info from 4.4 | Reservation status update to D3; inspection record to 4.2; issue details to 4.3 (faulty only); return outcome and ticket confirmation (F12) to Lab Staff (the only Level 1 process connected to F12); ticket and technician info from 4.4 |
| 4.2 | Update Equipment Status | Inspection record from 4.1 | Equipment status update (`available` or `under_maintenance`) to D2; status event to 4.5 |
| 4.3 | Create Fault Ticket | Issue details from 4.1 (faulty returns only) | New fault ticket to D4; ticket data to 4.4; ticket event to 4.5 |
| 4.4 | Assign Technician | Ticket data from 4.3; technician list from D1; open ticket counts from D4 | Assigned fault ticket (technician id) to D4; ticket and technician info to 4.1 (for the confirmation F12); assignment event to 4.5 |
| 4.5 | Write Audit Entry | Events from 4.2, 4.3, 4.4 (and from 4.1 for the reservation change) | Audit record to D5 |

### Balancing check

Balancing requires that the inputs and outputs of a process at one level equal the inputs and outputs of its decomposition at the next level [@dennis2015].

**Table 5.6-15:** Balancing check, context → Level 0.

| Context flows | Level 0 process | Balanced |
|---|---|---|
| F1, F8, F14, F18 (credentials), F16, F17 | 1.0 Authenticate User | Yes |
| F4, F5, F11 (equipment data) | 2.0 Manage Equipment | Yes |
| F2, F3, F6, F7, F9, F12 (pending / overdue lists) | 3.0 Process Reservations | Yes |
| F10, F12 (return outcome and ticket confirmation) | 4.0 Handle Returns | Yes |
| F11 (assignment), F14 (start/resolve), F15 | 5.0 Manage Fault Tickets | Yes |
| F13 | 6.0 Produce Reports / Dashboard | Yes |

**Table 5.6-16:** Balancing check, Level 0 process 4.0 → Level 1.

| Level 0 flow of 4.0 | Realised at Level 1 by | Balanced |
|---|---|---|
| Input: inspection result (F10) | 4.1 | Yes |
| Input: reservation record from D3 | 4.1 | Yes |
| Input: technician list from D1 | 4.4 | Yes |
| Input / output: equipment record D2 | 4.2 (update of the equipment status; the read of the current status is a lookup inside 4.1/4.2 and is not drawn separately) | Yes |
| Output: reservation update to D3 | 4.1 | Yes |
| Output: new / assigned fault ticket to D4; input: open ticket counts from D4 | 4.3 (new ticket), 4.4 (assignment, counts) | Yes |
| Output: audit entry to D5 | 4.5 | Yes |
| Output: return outcome and ticket confirmation (F12) | 4.1 (receives ticket and technician info from 4.4) | Yes |
| Internal flows (inspection record, issue details, ticket data, ticket and technician info, events) | between 4.1–4.5 only; no counterpart at Level 0 | n/a (internal) |

Additional consistency rules checked: every process has at least one input and one output; no data store is connected directly to another data store; the store names D1–D5 are identical at all levels; D5 is written by every state-changing process (2.0, 3.0, 4.0, 5.0) and only read by 6.0.

## 5.6.5 Decision Tables

Decision tables express complex rules compactly and make completeness and contradictions visible [@kendall2014]. A table with *n* binary conditions has 2ⁿ rules. Two tables are given.

### Decision table 1 – reservation eligibility

The conditions are evaluated in the order of the implementation (`ReservationEligibilityPolicy`): C1 → C2 → C3 → C4; the first false condition determines the response, so the rule order equals the implementation order.

| Condition | Meaning | If false |
|---|---|---|
| C1 | Equipment exists and is available | 409 "Equipment is not available" |
| C2 | Student has no overdue loan | 409 "You have overdue equipment; return it first" |
| C3 | Student has fewer than 3 active (pending + approved) reservations | 409 "Maximum of 3 active reservations reached" |
| C4 | Due date (if given) is in the future and at most 14 days from now | 400 VALIDATION_ERROR |

Actions: **A1** create reservation (`pending`, equipment `reserved`); **A2** reject with the C1 message; **A3** reject with the C2 message; **A4** reject with the C3 message; **A5** reject with the C4 error. If no due date is given, C4 is taken as true (default 7 days). A malformed due-date string is rejected earlier by schema validation (400) and is outside the table.

**Table 5.6-17:** Full decision table (2⁴ = 16 rules).

| Rule | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 | R13 | R14 | R15 | R16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 Equipment available | Y | Y | Y | Y | Y | Y | Y | Y | N | N | N | N | N | N | N | N |
| C2 No overdue loan | Y | Y | Y | Y | N | N | N | N | Y | Y | Y | Y | N | N | N | N |
| C3 Active reservations < 3 | Y | Y | N | N | Y | Y | N | N | Y | Y | N | N | Y | Y | N | N |
| C4 Due date valid | Y | N | Y | N | Y | N | Y | N | Y | N | Y | N | Y | N | Y | N |
| **A1** Create reservation | X | | | | | | | | | | | | | | | |
| **A2** Reject – not available (409) | | | | | | | | | X | X | X | X | X | X | X | X |
| **A3** Reject – overdue (409) | | | | | X | X | X | X | | | | | | | | |
| **A4** Reject – max. 3 (409) | | | X | X | | | | | | | | | | | | |
| **A5** Reject – invalid due date (400) | | X | | | | | | | | | | | | | | |

#### Rule reduction, step by step

Rules are merged when they lead to the same action and differ in exactly one condition; that condition then becomes a don't-care ("–"). This is valid here because the conditions are evaluated in priority order C1→C4: once an earlier condition fails, the later ones cannot change the outcome (for example, C1 = N with C4 = N yields the C1 message, not the C4 error).

**Step 1 – group the rules by action.**

| Action | Rules |
|---|---|
| A1 | R1 |
| A5 | R2 |
| A4 | R3, R4 |
| A3 | R5, R6, R7, R8 |
| A2 | R9, R10, R11, R12, R13, R14, R15, R16 |

**Step 2 – merge pairs that differ only in C4.** R3 (Y,Y,N,Y) and R4 (Y,Y,N,N) both give A4, so they merge into (Y,Y,N,–). R5+R6 give (Y,N,Y,–); R7+R8 give (Y,N,N,–); R9+R10 give (N,Y,Y,–); R11+R12 give (N,Y,N,–); R13+R14 give (N,N,Y,–); R15+R16 give (N,N,N,–). R1 and R2 cannot be merged: they differ only in C4 but have different actions (A1 versus A5).

**Step 3 – merge pairs that differ only in C3.** (Y,N,Y,–) and (Y,N,N,–) give (Y,N,–,–) for A3. (N,Y,Y,–) and (N,Y,N,–) give (N,Y,–,–); (N,N,Y,–) and (N,N,N,–) give (N,N,–,–). The rule (Y,Y,N,–) has no partner: its neighbour (Y,Y,Y,–) would be A1 or A5.

**Step 4 – merge pairs that differ only in C2.** (N,Y,–,–) and (N,N,–,–) give (N,–,–,–) for A2. (Y,N,–,–) has no partner because (Y,Y,–,–) is not a single action.

**Step 5 – check.** No further merge is possible. Rules covered: 1 (R1) + 1 (R2) + 2 (R3–R4) + 4 (R5–R8) + 8 (R9–R16) = 16, so the reduced table is complete and free of overlap.

**Table 5.6-18:** Reduced decision table (5 rules).

| Rule | RR1 | RR2 | RR3 | RR4 | RR5 |
|---|---|---|---|---|---|
| C1 Equipment available | N | Y | Y | Y | Y |
| C2 No overdue loan | – | N | Y | Y | Y |
| C3 Active reservations < 3 | – | – | N | Y | Y |
| C4 Due date valid | – | – | – | N | Y |
| **Action** | A2 reject "Equipment is not available" (409) | A3 reject "You have overdue equipment; return it first" (409) | A4 reject "Maximum of 3 active reservations reached" (409) | A5 reject, validation error (400) | A1 create reservation (`pending`), equipment `reserved` |
| Original rules covered | R9–R16 | R5–R8 | R3, R4 | R2 | R1 |

The reduced table maps one to one to the sequential checks of the code: RR1 is the first check, RR2 the second, RR3 the third, RR4 the fourth and RR5 the success path. The test cases of section 5.12 cover all five reduced rules, and therefore all 16 rules of the full table, which are merged into them: RR1 by TC-40 to TC-42, RR2 by TC-43, RR3 by TC-45, RR4 by TC-46 and TC-47, RR5 by TC-44 and TC-48 (NFR-20).

### Decision table 2 – return inspection

Conditions: **D1** the inspection result is *faulty* (Y) or *ok* (N); **D2** an issue description of at least 5 characters is provided; **D3** a technician is available (at least one active technician). Precondition: the reservation is `approved` (otherwise 409). The ticket priority is the value chosen by the staff (low, medium, high), default medium.

Actions: **B1** reservation `returned_ok`, equipment `available`, no ticket; **B2** reservation `returned_faulty`, equipment `under_maintenance`, create ticket (`open`, given priority), assign to the technician with the fewest open tickets; **B3** as B2 but the ticket remains unassigned (staff assigns it manually); **B4** reject with validation error 400, nothing changes.

**Table 5.6-19:** Full decision table (2³ = 8 rules).

| Rule | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|---|---|
| D1 Faulty | Y | Y | Y | Y | N | N | N | N |
| D2 Description provided | Y | Y | N | N | Y | Y | N | N |
| D3 Technician available | Y | N | Y | N | Y | N | Y | N |
| **B1** Returned ok, equipment available | | | | | X | X | X | X |
| **B2** Faulty, ticket created and assigned | X | | | | | | | |
| **B3** Faulty, ticket created, unassigned | | X | | | | | | |
| **B4** Reject, validation error (400) | | | X | X | | | | |

**Rule reduction.**

1. Group by action: B2 = {S1}; B3 = {S2}; B4 = {S3, S4}; B1 = {S5, S6, S7, S8}.
2. S3 (Y,N,Y) and S4 (Y,N,N) differ only in D3 and both give B4, so they merge into (Y,N,–): technician availability is irrelevant when the description is missing.
3. S5 (N,Y,Y) and S6 (N,Y,N) merge into (N,Y,–); S7 (N,N,Y) and S8 (N,N,N) merge into (N,N,–). These two results differ only in D2 and have the same action, so they merge into (N,–,–): when the device is OK, neither the description nor technician availability matters (a description entered for an OK return is ignored).
4. S1 and S2 differ only in D3 but have different actions (B2 versus B3), so they cannot be merged.
5. Rules covered: 1 + 1 + 2 + 4 = 8, complete and without overlap.

**Table 5.6-20:** Reduced decision table (4 rules).

| Rule | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| D1 Faulty | N | Y | Y | Y |
| D2 Description provided | – | N | Y | Y |
| D3 Technician available | – | – | Y | N |
| Reservation status | `returned_ok` | unchanged | `returned_faulty` | `returned_faulty` |
| Equipment status | `available` | unchanged | `under_maintenance` | `under_maintenance` |
| Create ticket | No | No | Yes (`open`, priority as given, default medium) | Yes (`open`, priority as given, default medium) |
| Assign technician | – | – | Yes: fewest open + in-progress tickets (ties: lowest id) | No (unassigned) |
| Response | 200 | 400 validation error | 200 with ticket | 200 with unassigned ticket |
| Original rules covered | S5–S8 | S3, S4 | S1 | S2 |

<!-- refs
@dennis2015: A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.
@kendall2014: K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.
@sommerville2016: I. Sommerville, *Software Engineering*, 10th ed. Harlow, U.K.: Pearson, 2016.
@beck2001: K. Beck et al., *Manifesto for Agile Software Development*, 2001. [Online]. Available: https://agilemanifesto.org/
-->
