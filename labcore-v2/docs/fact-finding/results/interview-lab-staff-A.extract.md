<!-- Plain-text extract of interview-lab-staff-A.docx (generated for traceability; the .docx is the original evidence). -->

Laboratory Staff Interview

Fact-finding supplement • Business Analyst: Kerem Albayrak • Section 2

Respondent: Lab Staff A (anonymized) | Responses received by 3 December 2026. Source: Turkish answers supplied by the Business Analyst. The figures are respondent estimates or suggested policies, not audited inventory records or confirmed university-wide rules. The laboratory type described is a research laboratory; applicability to the project’s engineering laboratories must be checked.

1. Interview questions and responses

1. How long does an equipment loan take on average?

Approximately 3–5 minutes. The device must be checked, the borrowing student’s details recorded, and the device handed over. The process may take longer during busy periods.

2. How many equipment loans are processed per week?

Approximately 5–10 equipment loans may take place each week.

3. How many devices are in the laboratory?

There may be approximately 30–50 laboratory devices, excluding small equipment. Examples include centrifuges, vortex mixers, microscopes, micropipette sets, spectrophotometers, PCR machines, precision balances, water baths and electrophoresis systems.

4. What is the approximate total value of these devices?

Depending on brands, models and specifications, TRY 3–5 million could be considered an illustrative total value for a research laboratory. Individual devices vary considerably in value; for example, a vortex mixer and a real-time PCR machine differ substantially in cost.

5. What proportion of returned devices are faulty or damaged?

An estimated 3–5%. Damage may result from incorrect use, dropping, liquid exposure or failure to follow operating instructions.

Interview responses (continued)

6. How many devices can a student borrow at once?

A policy allowing no more than 2–3 devices at a time could be appropriate, making equipment control and tracking easier.

7. What is the maximum borrowing period?

A period of 3–7 days may generally be set, depending on how frequently the device is used and other students’ needs.

8. How are faulty devices recorded and tracked?

Faults are first reported to the laboratory supervisor. The device name, inventory number, fault date and description are then recorded. The device is taken out of service until repaired.

9. How are overdue returns handled?

The student is contacted and reminded first. If the delay continues, the laboratory supervisor is informed. Further borrowing may be temporarily restricted if necessary.

10. What is the biggest problem with the current equipment management system?

Device reservations can already be made, but technical condition, maintenance and calibration tracking may not always be integrated with the reservation system. Other users should be able to see faults in advance. Technical condition therefore needs to be tracked systematically alongside reservations.

11. Would online reservations and automated fault tracking be useful? Why?

The laboratory already uses an online reservation system through which students can see device availability. Rather than introducing another reservation system, improving the existing system to track faults, maintenance and calibration dates would be more useful. Reservations, technical condition and usage processes could then be managed through a single system.

2. LabCore requirements derived from the interview

The following project-specific interpretation is separate from the respondent’s answers. It connects the evidence to LabCore’s proposed workflow without treating design decisions as university policy.

Problem definition (5.2)

LabCore addresses the fragmentation between equipment reservation, return inspection and technical status tracking. Online reservation already exists in the interviewed laboratory; the improvement opportunity is an integrated workflow in which faulty returns trigger a fault ticket, block further reservations and allow technicians to restore availability after repair. This is a proposed solution, not a claim that every campus laboratory lacks online booking.

Requirements (5.4)

Student: view availability and request equipment. Staff: approve or reject requests, inspect returns and record damage. Technician: review fault tickets and record repairs. LabCore links faulty returns to automatic fault tickets and maintenance status, then restores availability after repair. Maintenance scheduling and calibration date tracking are potential future extensions, not confirmed current features.

Business rules

The proposed LabCore limit of three active reservations is compatible with the respondent’s suggested range of two to three devices, although reservations and actual loans may differ. The proposed 14-day maximum is a project design assumption, not the respondent’s recommendation of three to seven days. Validate or revise this policy before deployment.

Scope and evidence

The respondent described research laboratory devices such as PCR equipment and microscopes. LabCore targets campus and engineering equipment, but the common reservation, return and fault workflow is transferable as a design concept. Device counts, values and loan volumes must not be generalized to engineering laboratories without verification. Retain anonymized original responses and confirm consent.

3. Financial analysis inputs (5.11)

For preliminary modelling, use the reported ranges rather than the earlier simulated values. Midpoints below are derived scenario inputs, not measured averages.

Input

Reported range

Midpoint scenario

Loan processing time

3–5 min

4 min

Weekly loans

5–10

7.5

Device count

30–50

40

Illustrative inventory value

TRY 3–5 million

TRY 4 million

Estimated faulty returns

3–5%

4%

Baseline loan-processing effort: 7.5 loans/week × 4 minutes/loan = 30 minutes/week (0.5 hours). This is an illustrative baseline, not verified savings. Existing online booking must be considered when estimating incremental benefits.

4. AI usage disclosure

ChatGPT was used for English translation, academic editing, project-specific requirements mapping and midpoint calculations. The interview responses were supplied by the Business Analyst; AI-generated scenario data are excluded. The Business Analyst must verify the translation and evidence before submission.
