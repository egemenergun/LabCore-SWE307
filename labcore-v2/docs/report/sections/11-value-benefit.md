# 5.11 Value and Benefit Analysis

All amounts are in Turkish lira (TRY). **Every benefit figure is an estimate based on the stated assumptions.** Where real evidence exists it is cited: **INT-1** is the lab-staff interview (one research laboratory; the figures are respondent estimates, not audited records) and **FF-S1** is the student survey (27 consenting students, self-reported, not representative; section 5.4). Midpoints of INT-1 ranges are *scenario inputs*, not measured averages. Assumptions without any evidence are marked **ASSUMPTION** in Table 5.11-1. All values are computed by `docs/calculations/calculations.py`; a spreadsheet with live formulas (`LabCore_Financials.xlsx`) is provided for what-if analysis.

**Scaling and scope.** INT-1 describes one laboratory (7.5 loans/week, 40 devices). The model scales these values to **four labs** (the scope of section 5.2), giving 30 loans/week and 160 devices; the scaling is an assumption. A one-lab scenario (S2) shows the result without scaling.

**Incremental value only.** INT-1 states that the interviewed laboratory already has an online reservation system and that its real gap is that fault, maintenance and calibration status is not integrated with reservations. LabCore is therefore credited only for what a booking system does not already do: return inspection that automatically creates a fault ticket, assigns a technician and restores availability after repair, and fewer faulty devices handed out (FF-S1: 17/27 = 63.0 % of students received faulty equipment at least once). Availability display, borrower records and overdue flags are *not* counted as benefits, and benefits without evidence (loss and damage, overdue follow-up, stock-take) are excluded from the base case and shown only as upside scenarios (Table 5.11-7).

**Table 5.11-1:** Assumptions


| Assumption | Value | Unit | Rationale |
|---|---|---|---|
| rate_dev | 300 | TRY/h | Junior-developer-equivalent hourly cost: about 48,000 TRY/month fully loaded / 160 h |
| rate_staff | 250 | TRY/h | Lab staff / technician loaded cost: about 40,000 TRY/month / 160 h |
| rate_it | 350 | TRY/h | University IT administrator loaded cost: about 56,000 TRY/month / 160 h |
| students | 8 | persons | Team size |
| weeks | 10 | weeks | 28 Sep - 6 Dec 2026 |
| h_week | 10 | h/week/student | Part-time availability alongside other courses |
| contingency | 0.1 | of development cost | Reserve for estimation risk (PMBOK-style management reserve) |
| hw_sw | 0 | TRY | Open-source stack (MIT / PostgreSQL licence) and existing university PCs and server |
| train_att | 12 | persons | 6 lab staff + 4 technicians + 2 IT administrators |
| train_h | 2 | h per person | One two-hour workshop with hands-on practice |
| trainers | 2 | students | Trainers from the project team |
| train_sessions | 2 | sessions | Two workshop runs to cover shifts |
| refresh_h | 1 | h/person/year | Annual refresher and onboarding of new staff |
| vm | 1500 | TRY/month | Internal charge for a 2 vCPU / 4 GB VM share on the university server |
| it_h | 6 | h/month | IT maintenance: patches, monitoring, restore tests |
| backup | 200 | TRY/month | Backup storage and snapshot share |
| watt | 100 | W | Server share running 24 h |
| kwh_price | 6 | TRY/kWh | Assumed institutional electricity tariff |
| labs | 4 | labs | Scope assumption: four labs in the first roll-out (section 5.2). INT-1 describes ONE research laboratory, so INT-1 volumes are scaled x4 (scaling assumption, not measured) |
| loans_lab | 7.5 | loans/week/lab | Interview INT-1 Q2: 5-10 loans/week (midpoint 7.5; respondent estimate, research lab) |
| loans_wk | 30 | loans/week | = 4 labs x 7.5 loans/week/lab (INT-1 midpoint, scaled to 4 labs; scaling assumption) |
| teach_wk | 28 | weeks/year | Two 14-week semesters (assumption; conservative if the lab also loans in holidays) |
| min_before | 4 | min/loan | Interview INT-1 Q1: 3-5 min per loan (midpoint 4): check device, record borrower, hand over |
| min_after | 3 | min/loan | ASSUMPTION (no measurement): LabCore saves only about 1 min (25 %) because the existing online booking already shows availability; the saving comes from recording hand-over and return inspection in one screen |
| saved_if_no_booking | 2 | min/loan | Scenario S7 only: minutes after if a lab has NO online booking (FF-S1 Q3: no surveyed student requests equipment online). ASSUMPTION |
| overdue_pct | 0.12 | of loans | ASSUMPTION - no evidence (INT-1 Q9 describes the manual reminder process but gives no rate); not credited in the base case |
| chase_before | 12 | min/case | ASSUMPTION - no evidence: looking up the record, contacting the student |
| chase_after | 4 | min/case | ASSUMPTION - no evidence: overdue list shows the case; one reminder |
| fleet_per_lab | 40 | devices/lab | Interview INT-1 Q3: 30-50 devices (midpoint 40), excluding small equipment |
| fleet_n | 160 | devices | = 4 labs x 40 devices (INT-1 midpoint scaled to 4 labs; scaling assumption) |
| fleet_val | 30000 | TRY/device | DECISION: conservative engineering-lab value, ASSUMPTION (about 30 % of the INT-1 research-lab average of 100,000 TRY/device, because PCR machines and spectrophotometers cost more than typical engineering bench equipment). No engineering-lab inventory data exist. Used only in B3 |
| fleet_val_int | 100000 | TRY/device | Interview INT-1 Q4: TRY 3-5 million for 30-50 devices -> midpoint 4,000,000 / 40 = 100,000 TRY/device (RESEARCH lab, illustrative). Shown only as sensitivity scenario S10 |
| loss_pct | 0.04 | of fleet value/year | ASSUMPTION - no evidence of any loss/theft rate; not credited in the base case (the interviewed lab already records borrowers via online booking) |
| loss_cut | 0.35 | reduction | ASSUMPTION - no evidence; accountability through audit log and named borrower |
| fault_pct | 0.04 | of loans | Interview INT-1 Q5: 3-5 % of returned devices faulty or damaged (midpoint 4 %; respondent estimate) |
| coord_before | 15 | min/fault | ASSUMPTION - INT-1 Q8 shows the manual route (report to supervisor, record name, inventory number, date, description) but gives no duration |
| coord_after | 5 | min/fault | ASSUMPTION: auto-created and auto-assigned ticket; reassign only if needed |
| reh_share | 0.5 | of faulty returns | ASSUMPTION: share of faulty returns that would otherwise be lent out again before the fault is visible (INT-1 Q10: fault status is not integrated with reservations; FF-S1 Q6: 17/27 = 63.0 % of students received a faulty device at least once) |
| reh_min | 10 | min/case | ASSUMPTION: staff time for a wasted hand-over, the swap to another device and the second return |
| inv_h | 48 | h/year | ASSUMPTION - no evidence: manual stock-take 4 labs x 12 h; not credited in the base case |
| inv_cut | 0.5 | reduction | ASSUMPTION - no evidence: live status per asset |
| infl | 0.25 | per year | Wage and price escalation assumed for benefits and operating costs |
| disc | 0.32 | per year | Nominal discount rate (see rationale below) |
| fx | 45 | TRY/USD | Assumed exchange rate (only for the SaaS alternative's USD subscription) |
| saas_usd | 250 | USD/month | Assumed mid-tier SaaS equipment-checkout plan for about 160 assets (4 labs x 40 devices, INT-1 scaled) and 4 labs; price is an assumption, not a vendor quote |


## 5.11.1 Development and Operating Costs

**Development costs (one-off, Year 0).**

**Table 5.11-2:** Development (initial) costs


| Item | Calculation | TRY |
|---|---|---|
| Development labour | 8 students × 10 weeks × 10 h = 800 h × 300 TRY/h | 240,000 |
| Contingency | 10 % × 240,000 | 24,000 |
| Hardware and software | Open-source stack (MIT / PostgreSQL licences); existing university PCs and server | 0 |
| Training of staff | 12 persons × 2 h × 250 TRY/h | 6,000 |
| Training delivery | 2 trainers × 2 sessions × 2 h × 300 TRY/h | 2,400 |
| **Initial investment (Year 0)** | 240,000 + 24,000 + 0 + 6,000 + 2,400 | **272,400** |


The student hours are an opportunity-cost valuation (what the work would cost at a junior-developer-equivalent rate); they are not a cash payment by the university.

**Operating costs (per year, Year-1 prices).**

**Table 5.11-3:** Annual operating costs


| Item | Calculation | TRY per year |
|---|---|---|
| Server / VM share | 1500 TRY/month × 12 | 18,000 |
| IT maintenance | 6 h/month × 12 × 350 TRY/h | 25,200 |
| Backup storage | 200 TRY/month × 12 | 2,400 |
| Electricity | 100 W / 1000 × 8,760 h = 876 kWh × 6 TRY/kWh | 5,256 |
| Refresher training | 12 × 1 h × 250 + 2 × 1 h × 300 | 3,600 |
| **Total operating cost, Year 1** |  | **54,456** |


From Year 2 these costs are escalated by 25 % per year: cost in year t = 54,456 × (1 + 0.25)^(t−1).

## 5.11.2 Tangible and Intangible Benefits

**Tangible benefits (TRY per year, Year-1 prices).** Loans per year = 30 loans/week (4 labs × 7.5 loans/week/lab, INT-1 midpoint) × 28 teaching weeks = **840**. Faulty returns = 4 % (INT-1: 3–5 %) × 840 = 33.6 per year.

**Table 5.11-4:** Tangible benefits (potential value and the amount credited in the base case)


| ID | Benefit (incremental to existing booking) | Calculation | Potential TRY/year | Credited in base case |
|---|---|---|---|---|
| B1 | Integrated hand-over and return recording in one screen (INT-1: 4 min per loan today) | (4 − 3) min × 840 loans = 840 min = 14.0 h × 250 TRY/h | 3,500 | 3,500 |
| B2 | Overdue follow-up (ASSUMPTION; existing booking may already flag overdue) | 12 % × 840 = 101 cases × (12 − 4) min = 806 min = 13.4 h × 250 | 3,360 | 0 (not credited) |
| B3 | Reduced equipment loss and damage (ASSUMPTION; no loss rate known) | Fleet = 160 × 30,000 = 4,800,000; loss = 4 % × 4,800,000 = 192,000; saved = 35 % × 192,000 | 67,200 | 0 (not credited) |
| B4 | Fewer faulty devices handed out (fault status blocks reservations; FF-S1 Q6: 63.0 % received a faulty device) | 33.6 faults × 50 % (ASSUMPTION) = 16.8 cases × 10 min = 168 min = 2.8 h × 250 | 700 | 700 |
| B5 | Technician coordination time (automatic ticket and assignment) | 33.6 faults × (15 − 5) min = 336 min = 5.6 h × 250 | 1,400 | 1,400 |
| B6 | Faster stock-take (ASSUMPTION; live status per asset) | 48 h × 50 % × 250 TRY/h | 6,000 | 0 (not credited) |
|  | **Total, Year 1** | Credited: 3,500 + 700 + 1,400 | 82,160 | **5,600** |


All credited benefits are staff time (22.4 h per year across four labs); they are a re-allocation of staff capacity, not a cash saving. The total is small because INT-1 reports a low volume (7.5 loans per week per lab) and because the existing online booking already provides the largest part of what a booking system can give. The minutes after the change (B1, 3 min) and the share of faulty returns that would be re-lent (B4) are assumptions without measurement. From Year 2 the benefits are escalated by 25 % per year.

**Intangible benefits (not monetised).**

* Visibility of devices under repair: a faulty return blocks further reservations, so students do not discover the fault at the lab door (FF-S1: 63.0 % received faulty equipment; only 38.5 % of those asked received quick feedback after a breakdown; 15.4 % received none).
* Transparency and accountability: every state change is in the audit log, which reduces disputes about who held a device.
* One integrated status for reservation, return inspection and repair, which INT-1 names as the biggest problem of the current setup.
* Data for decisions: the dashboard reports the most-faulty equipment, informing purchasing and maintenance.
* KVKK-aligned access control and central, secure storage of personal data instead of scattered spreadsheets.
* Fairness through enforced rules (maximum of three active loans, maximum loan period of 7 days, overdue block).
* Learning value and portfolio for the team; a base for integration with the university's identity provider.


## 5.11.3 Cost–Benefit Table

Cash flow in year t: benefits = 5,600 × 1.25^(t−1), operating costs = 54,456 × 1.25^(t−1); Year 0 holds the initial investment. Discount factor DF = 1 / (1 + r)^t with r = 32 %.

**Table 5.11-5:** Cost–benefit table, Years 0–5 (TRY)


| Year | Benefits | Costs | Net | DF | PV benefits | PV costs | PV net | Cumulative net | Cumulative PV net |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 272,400 | -272,400 | 1.0000 | 0 | 272,400 | -272,400 | -272,400 | -272,400 |
| 1 | 5,600 | 54,456 | -48,856 | 0.7576 | 4,242 | 41,255 | -37,012 | -321,256 | -309,412 |
| 2 | 7,000 | 68,070 | -61,070 | 0.5739 | 4,017 | 39,067 | -35,049 | -382,326 | -344,461 |
| 3 | 8,750 | 85,088 | -76,338 | 0.4348 | 3,804 | 36,995 | -33,191 | -458,664 | -377,652 |
| 4 | 10,938 | 106,359 | -95,422 | 0.3294 | 3,603 | 35,033 | -31,431 | -554,085 | -409,083 |
| 5 | 13,672 | 132,949 | -119,277 | 0.2495 | 3,412 | 33,175 | -29,764 | -673,363 | -438,847 |
| **Total** | **45,959** | **719,322** | **-673,363** |  | **19,079** | **457,925** | **-438,847** |  |  |


## 5.11.4 NPV, ROI and Payback Period

**Discount rate.** A nominal rate of **32 %** is used. Rationale: cash flows are in nominal lira, and Turkish nominal interest rates are high because of high inflation. A rate in the low 30s is taken as the opportunity cost of public funds and is consistent with the 25 % escalation of wages and prices (the implied real rate is 1.32 / 1.25 − 1 = 5.6 %). The rate is an assumption, not a published figure. Sensitivity to 25 % and 40 % is shown below.

**Check against the policy rate.** The Central Bank of the Republic of Türkiye lowered its policy rate (the one-week repo auction rate) from 37 % to **36 %** at its Monetary Policy Committee meeting of 22 October 2026, and that rate was still in force on 1 December 2026 [@tcmb2026]. The 32 % used here is below today's policy rate. This is deliberate: the rate is meant to be an average over the five-year horizon, and the policy rate is falling as inflation comes down. Both 32 % and 36 % lie within the 25–40 % sensitivity range. As a direct check, discounting the same cash flows at the current policy rate of 36 % gives PV benefits = 17,516 TRY, PV costs = 442,735 TRY, **NPV = -425,218 TRY** and ROI = -425,218 / 442,735 = **-96.0 %**. The investment is therefore not profitable at today's policy rate either; the conclusion does not depend on the discount rate chosen.

**Formulas.**

* PV(year t) = cash flow(t) × DF(t), DF(t) = 1 / (1 + r)^t. DF1 = 1/1.32^1 = 0.7576; DF2 = 1/1.32^2 = 0.5739; DF3 = 1/1.32^3 = 0.4348; DF4 = 1/1.32^4 = 0.3294; DF5 = 1/1.32^5 = 0.2495.
* **NPV** = Σ (benefit_t − cost_t) / (1 + r)^t for t = 0…5.
* **ROI** = (total discounted benefits − total discounted costs) / total discounted costs.
* **Payback** (simple) = (k − 1) + |cumulative net at k − 1| / net cash flow in year k, where k is the first year with positive cumulative net.

**Example substitution (Year 1).** Benefits = 5,600; costs = 54,456; net = -48,856; PV net = -48,856 × 0.7576 = -37,012.

**NPV** = (-272,400) + (-37,012) + (-35,049) + (-33,191) + (-31,431) + (-29,764) = **-438,847 TRY**; equivalently PV of benefits − PV of costs = 19,079 − 457,925 = -438,847.

**ROI** = (19,079 − 457,925) / 457,925 = **-95.8 %** over five years.


**Payback period.**

* Simple: the cumulative net cash flow is still -673,363 TRY in Year 5 (it falls every year because the operating cost exceeds the credited benefit): there is **no payback within five years**.
* Discounted: the cumulative PV net is -438,847 TRY in Year 5: **no discounted payback within five years**.

**Table 5.11-6:** Sensitivity to the discount rate


| Discount rate | PV benefits | PV costs | NPV | ROI | Discounted payback (years) |
|---|---|---|---|---|---|
| 25 % | 22,400 | 490,224 | -467,824 | -95.4 % | > 5 y |
| 32 % | 19,079 | 457,925 | -438,847 | -95.8 % | > 5 y |
| 40 % | 16,149 | 429,441 | -413,292 | -96.2 % | > 5 y |


**Table 5.11-7:** Scenario sensitivity (r = 32 %)


| Scenario | Year-0 cost | PV benefits | PV costs | NPV | ROI | Simple payback | Discounted payback |
|---|---|---|---|---|---|---|---|
| S1 Base case (4 labs, incremental benefits B1+B4+B5) | 272,400 | 19,079 | 457,925 | -438,847 | -95.8 % | > 5 y | > 5 y |
| S2 One lab only (INT-1 volumes as measured; same operating cost) | 272,400 | 4,770 | 457,925 | -453,155 | -99.0 % | > 5 y | > 5 y |
| S3 INT-1 upper bounds (10 loans/week/lab, 5 % faulty, 5 min before) | 272,400 | 27,823 | 457,925 | -430,102 | -93.9 % | > 5 y | > 5 y |
| S4 Benefits -30 % | 272,400 | 13,355 | 457,925 | -444,570 | -97.1 % | > 5 y | > 5 y |
| S5 No escalation (g = 0) | 272,400 | 13,133 | 400,110 | -386,977 | -96.7 % | > 5 y | > 5 y |
| S6 Development charged at COCOMO-equivalent hours | 1,595,040 | 19,079 | 1,780,565 | -1,761,487 | -98.9 % | > 5 y | > 5 y |
| S7 No existing booking in the engineering labs (2 min after) | 272,400 | 31,003 | 457,925 | -426,922 | -93.2 % | > 5 y | > 5 y |
| S8 Cash view: student hours not charged | 8,400 | 19,079 | 193,925 | -174,847 | -90.2 % | > 5 y | > 5 y |
| S9 Upside: B2, B3, B6 also credited; fleet 30,000 TRY/device | 272,400 | 279,909 | 457,925 | -178,016 | -38.9 % | > 5 y | > 5 y |
| S10 Upside as S9 with INT-1 research-lab value 100,000 TRY/device | 272,400 | 814,108 | 457,925 | 356,183 | 77.8 % | 1.38 y | 2.00 y |


**Interpretation.** The base case is clearly negative: the credited benefit of 5,600 TRY in Year 1 is only 10 % of the Year-1 operating cost of 54,456 TRY, so every year adds a loss and the project never pays back. The result does not turn positive in any scenario that is based on evidence: one lab only (S2) gives NPV -453,155 TRY, the INT-1 upper bounds (S3) -430,102 TRY, and crediting the full booking benefit as if the engineering labs had no online booking (S7) -426,922 TRY. Without escalation the NPV is -386,977 TRY. If the development were charged at the COCOMO-equivalent effort of 4,808 h (S6), the NPV would be -1,761,487 TRY. Even from the university's cash perspective (student hours not charged, S8) the NPV is -174,847 TRY. Break-even (NPV = 0) requires Year-1 benefits of 134,412 TRY, 24.0 times the credited amount (cash view: 56,922 TRY, 10.2 times).

The two upside scenarios show where the value would have to come from. If the assumption-only benefits B2, B3 and B6 are also credited (potential 82,160 TRY per year) with the conservative engineering-lab device value of 30,000 TRY, the NPV is still -178,016 TRY (S9). Only if, in addition, the research-laboratory device value derived from INT-1 (100,000 TRY per device) is applied to all four labs does the NPV become positive (356,183 TRY, simple payback 1.38 years; S10) – but this rests entirely on a loss rate (4 % of fleet value per year, 35 % reduction) for which the team has **no evidence** and on a device value that INT-1 gives only for a research laboratory. These figures must not be read as an expected result.

**Decision for the report.** Fleet value: the model uses the conservative engineering-lab value of 30,000 TRY per device as its primary figure and shows the INT-1 research-lab value (100,000 TRY = TRY 4 million / 40 devices) as scenario S10, because INT-1 itself warns that its values must not be generalised to engineering laboratories; both values enter only the uncredited benefit B3. The economic case is therefore **negative on measurable, evidence-based benefits**; the project is justified, if at all, by intangible value (section 5.11.2), by its educational purpose and by the possibility of avoided asset losses that the team could not quantify. This conclusion should be confirmed with measured data from the engineering laboratories.

## 5.11.5 Value Created and for Whom

**Table 5.11-8:** Value created for each stakeholder.

| Stakeholder | Value created | Related benefit |
|---|---|---|
| Students | Check availability and request equipment online; transparent decision; fewer delays when devices are faulty (a device under repair is visible, not discovered at the lab door) | Intangible (visible repair status, request status); indirect B4 |
| Lab staff | Hand-over and return inspection in one screen; faulty returns recorded once and routed automatically | B1 3,500, B4 700 TRY/year |
| Technicians | Tickets arrive automatically with equipment, reporter and issue description; fair, least-loaded distribution of work | B5 1,400 TRY/year |
| Faculty management and university | Audit trail, one integrated status of reservations and faults, data on most-faulty equipment for purchasing decisions; possible avoided losses (not credited) | Not credited (B3 potential 67,200 TRY/year, no evidence) |
| University IT | A containerised, documented system that stays on university infrastructure; central KVKK-compliant data handling; modest maintenance load | Cost: 25,200 TRY/year IT time, accepted |
| The project team | Practical experience of the full SDLC, a portfolio system and an estimation case study | Intangible |


**Summary.** On the evidence of INT-1 and FF-S1, and crediting LabCore only for its incremental value over the existing online booking, the credited benefit is 5,600 TRY in Year 1 against an operating cost of 54,456 TRY and an initial investment of 272,400 TRY. The five-year NPV is **-438,847 TRY** (ROI -95.8 %; NPV -425,218 TRY at 36 %), and there is no simple or discounted payback within five years. The system is **not justified as a cash-saving investment**; its value is intangible (visible fault status for students, one integrated reservation-and-repair record, traceability, learning value) and depends on validating the loss-related benefits that have no evidence yet.



<!-- refs
@tcmb2026: Central Bank of the Republic of Türkiye, "Press Release on Interest Rates (2026-45)," Oct. 22, 2026. [Online]. Available: https://www.tcmb.gov.tr/wps/wcm/connect/en/tcmb+en/main+menu/announcements/press+releases/2026/ano2026-45. Accessed: Dec. 1, 2026.
@boehm1981: B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.
@pmi2021: Project Management Institute, *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 7th ed. Newtown Square, PA, USA: PMI, 2021.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
-->

