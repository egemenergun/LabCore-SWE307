# 5.11 Value and Benefit Analysis

All amounts are in Turkish lira (TRY). **Every benefit figure is an estimate based on the stated assumptions**; the team's survey and interviews with the labs (section 5.4) will later validate or replace them. All values are computed by `docs/calculations/calculations.py`; a spreadsheet with live formulas (`LabCore_Financials.xlsx`) is provided for what-if analysis.

> **[TEAM INPUT REQUIRED]** Replace the assumed values for loans per week, minutes saved per loan, fleet size and fleet value (Table 5.11-1) with the survey results and re-run the script.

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
| loans_wk | 150 | loans/week | About 4 labs x 35-40 loans/week (to be validated by the survey) |
| teach_wk | 28 | weeks/year | Two 14-week semesters |
| min_before | 8 | min/loan | Paper logbook: availability check, entry at hand-over and at return, signature |
| min_after | 3 | min/loan | System: approve and return dialogs, availability visible |
| overdue_pct | 0.12 | of loans | Share of loans returned late without a system (assumption) |
| chase_before | 12 | min/case | Looking up the logbook, e-mail or phone call |
| chase_after | 4 | min/case | Overdue tab shows the case; one reminder |
| fleet_n | 300 | devices | Fleet across four labs (assumption) |
| fleet_val | 8000 | TRY/device | Average replacement value (assumption) |
| loss_pct | 0.04 | of fleet value/year | Annual loss, theft and unrepaired damage today (assumption) |
| loss_cut | 0.35 | reduction | Accountability through audit log and named borrower |
| fault_pct | 0.03 | of loans | Share of returns found faulty |
| coord_before | 25 | min/fault | Finding a technician, phoning, following up |
| coord_after | 5 | min/fault | Auto-assigned ticket; reassign only if needed |
| dup_before | 4 | devices/year | Replacement or duplicate devices bought because broken or lost items are not tracked |
| dup_cut | 0.5 | avoided | Locked equipment plus ticket turnaround makes broken devices visible |
| inv_h | 48 | h/year | Manual stock-take: 4 labs x 12 h |
| inv_cut | 0.5 | reduction | Live status per asset |
| infl | 0.25 | per year | Wage and price escalation assumed for benefits and operating costs |
| disc | 0.32 | per year | Nominal discount rate (see rationale below) |
| fx | 45 | TRY/USD | Assumed exchange rate (only for the SaaS alternative A1 of section 5.9) |
| saas_usd | 250 | USD/month | Assumed mid-tier SaaS equipment-checkout plan for about 300 assets and 4 labs (alternative A1 of section 5.9) |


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

**Tangible benefits (TRY per year, Year-1 prices).** Loans per year = 150 loans/week × 28 teaching weeks = **4,200**.

**Table 5.11-4:** Tangible benefits


| ID | Benefit | Calculation | TRY per year |
|---|---|---|---|
| B1 | Staff time saved per loan (paper logbook vs system) | (8 − 3) min × 4,200 loans = 21,000 min = 350.0 h × 250 TRY/h | 87,500 |
| B2 | Overdue follow-up (automatic overdue flag) | 12 % × 4,200 = 504 cases × (12 − 4) min = 4,032 min = 67.2 h × 250 | 16,800 |
| B3 | Reduced equipment loss and damage | Fleet = 300 × 8,000 = 2,400,000; loss = 4 % × 2,400,000 = 96,000; saved = 35 % × 96,000 | 33,600 |
| B4 | Faster repair turnaround, avoided duplicate purchases | 4 devices × 50 % × 8,000 TRY | 16,000 |
| B5 | Reduced technician coordination time (automatic assignment) | 3 % × 4,200 = 126 faults × (25 − 5) min = 2,520 min = 42.0 h × 250 | 10,500 |
| B6 | Faster stock-take (live status per asset) | 48 h × 50 % × 250 TRY/h | 6,000 |
|  | **Total tangible benefit, Year 1** | 87,500 + 16,800 + 33,600 + 16,000 + 10,500 + 6,000 | **170,400** |


Staff-time savings (B1, B2, B5, B6) amount to 120,800 TRY (71 % of the total); they are a re-allocation of staff capacity to supervision rather than a cash saving, unless overtime or temporary staff is avoided. B3 and B4 are potential cash savings. From Year 2 the benefits are escalated by 25 % per year.

**Intangible benefits (not monetised).**

* Transparency and accountability: every state change is in the audit log, which reduces disputes about who held a device.
* Better student experience: remote request, visible availability, no paper forms or queueing.
* Data for decisions: the dashboard reports the most-faulty equipment, informing purchasing and maintenance.
* KVKK-aligned access control and central, secure storage of personal data instead of scattered spreadsheets.
* Fairness through enforced rules (maximum of three loans, overdue block).
* Learning value and portfolio for the team; a base for integration with the university's identity provider.

## 5.11.3 Cost–Benefit Table

Cash flow in year t: benefits = 170,400 × 1.25^(t−1), operating costs = 54,456 × 1.25^(t−1); Year 0 holds the initial investment. Discount factor DF = 1 / (1 + r)^t with r = 32 %.

**Table 5.11-5:** Cost–benefit table, Years 0–5 (TRY)


| Year | Benefits | Costs | Net | DF | PV benefits | PV costs | PV net | Cumulative net | Cumulative PV net |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 272,400 | -272,400 | 1.0000 | 0 | 272,400 | -272,400 | -272,400 | -272,400 |
| 1 | 170,400 | 54,456 | 115,944 | 0.7576 | 129,091 | 41,255 | 87,836 | -156,456 | -184,564 |
| 2 | 213,000 | 68,070 | 144,930 | 0.5739 | 122,245 | 39,067 | 83,178 | -11,526 | -101,385 |
| 3 | 266,250 | 85,088 | 181,162 | 0.4348 | 115,762 | 36,995 | 78,767 | 169,636 | -22,618 |
| 4 | 332,812 | 106,359 | 226,453 | 0.3294 | 109,624 | 35,033 | 74,590 | 396,090 | 51,972 |
| 5 | 416,016 | 132,949 | 283,066 | 0.2495 | 103,810 | 33,175 | 70,635 | 679,156 | 122,607 |
| **Total** | **1,398,478** | **719,322** | **679,156** |  | **580,532** | **457,925** | **122,607** |  |  |


## 5.11.4 NPV, ROI and Payback Period

**Discount rate.** A nominal rate of **32 %** is used. Rationale: cash flows are in nominal lira, and Turkish nominal interest rates are high because of high inflation. A rate in the low 30s is taken as the opportunity cost of public funds and is consistent with the 25 % escalation of wages and prices (the implied real rate is 1.32 / 1.25 − 1 = 5.6 %). The rate is an assumption, not a published figure. Sensitivity to 25 % and 40 % is shown below.

**Check against the policy rate.** The Central Bank of the Republic of Türkiye lowered its policy rate (the one-week repo auction rate) from 37 % to **36 %** at its Monetary Policy Committee meeting of 22 October 2026, and that rate was still in force on 1 December 2026 [@tcmb2026]. The 32 % used here is below today's policy rate. This is deliberate: the rate is meant to be an average over the five-year horizon, and the policy rate is falling as inflation comes down. Both 32 % and 36 % lie within the 25–40 % sensitivity range. As a direct check, discounting the same cash flows at the current policy rate of 36 % gives PV benefits = 533,000 TRY, PV costs = 442,735 TRY, **NPV = 90,265 TRY** and ROI = 90,265 / 442,735 = **20.4 %**. The investment therefore remains clearly profitable at today's policy rate.

**Formulas.**

* PV(year t) = cash flow(t) × DF(t), DF(t) = 1 / (1 + r)^t. DF1 = 1/1.32^1 = 0.7576; DF2 = 1/1.32^2 = 0.5739; DF3 = 1/1.32^3 = 0.4348; DF4 = 1/1.32^4 = 0.3294; DF5 = 1/1.32^5 = 0.2495.
* **NPV** = Σ (benefit_t − cost_t) / (1 + r)^t for t = 0…5.
* **ROI** = (total discounted benefits − total discounted costs) / total discounted costs.
* **Payback** (simple) = (k − 1) + |cumulative net at k − 1| / net cash flow in year k, where k is the first year with positive cumulative net.

**Example substitution (Year 1).** Benefits = 170,400; costs = 54,456; net = 115,944; PV net = 115,944 × 0.7576 = 87,836.

**NPV** = (-272,400) + 87,836 + 83,178 + 78,767 + 74,590 + 70,635 = **122,607 TRY**; equivalently PV of benefits − PV of costs = 580,532 − 457,925 = 122,607.

**ROI** = (580,532 − 457,925) / 457,925 = **26.8 %** over five years.


**Payback period.**

* Simple: the cumulative net turns positive in Year 3 (from -11,526 to 169,636). Payback = 2 + 11,526 / 181,162 = **2.06 years** (about 25 months).
* Discounted: the cumulative PV net turns positive in Year 4 (from -22,618 to 51,972). Payback = 3 + 22,618 / 74,590 = **3.30 years**.

**Table 5.11-6:** Sensitivity to the discount rate


| Discount rate | PV benefits | PV costs | NPV | ROI | Discounted payback (years) |
|---|---|---|---|---|---|
| 25 % | 681,600 | 490,224 | 191,376 | 39.0 % | 2.94 |
| 32 % | 580,532 | 457,925 | 122,607 | 26.8 % | 3.30 |
| 40 % | 491,403 | 429,441 | 61,962 | 14.4 % | 3.84 |


**Table 5.11-7:** Scenario sensitivity (r = 32 %)


| Scenario | Year-0 cost | PV benefits | PV costs | NPV | ROI | Simple payback | Discounted payback |
|---|---|---|---|---|---|---|---|
| Base case | 272,400 | 580,532 | 457,925 | 122,607 | 26.8 % | 2.06 y | 3.30 y |
| Benefits -30 % | 272,400 | 406,373 | 457,925 | -51,552 | -11.3 % | 3.20 y | > 5 y |
| No escalation (g = 0) | 272,400 | 399,623 | 400,110 | -488 | -0.1 % | 2.35 y | > 5 y |
| Development charged at COCOMO-equivalent hours | 1,595,040 | 580,532 | 1,780,565 | -1,200,033 | -67.4 % | > 5 y | > 5 y |
| Student hours not charged (cash view) | 8,400 | 580,532 | 193,925 | 386,607 | 199.4 % | 0.07 y | 0.10 y |


**Interpretation.** With benefits reduced by 30 % (Year-1 benefits 119,280 TRY) the NPV becomes -51,552 TRY: the project does not pay back within five years in discounted terms, and the break-even level is **78.9 %** of the estimated benefits (a shortfall of 21.1 % is tolerable). Without wage and price escalation the project only just breaks even (NPV -488 TRY). If the development were charged at the COCOMO-equivalent effort of 4,808 h, the project would not be economically justified (NPV -1,200,033 TRY) – this shows that the economic case rests on the low cost of student labour and reuse of existing infrastructure; an external contractor could not deliver it at this price. From the university's cash perspective (student hours not charged) the NPV is 386,607 TRY. The economic case is therefore **positive but not robust**, and should be confirmed with the survey data, particularly the loans per week (B1, B2, B5) and the loss rate (B3).

## 5.11.5 Value Created and for Whom

**Table 5.11-8:** Value created for each stakeholder.

| Stakeholder | Value created | Related benefit |
|---|---|---|
| Students | Check availability and request equipment online; transparent decision; fewer delays when devices are faulty (a device under repair is visible, not discovered at the lab door) | Intangible; indirect B4 |
| Lab staff | Less paperwork and phone follow-up; automatic overdue list; one-click approve and inspection; live stock status | B1 87,500, B2 16,800, B6 6,000 TRY/year |
| Technicians | Tickets arrive automatically with equipment, reporter and issue description; fair, least-loaded distribution of work | B5 10,500 TRY/year |
| Faculty management and university | Fewer lost or broken devices, avoided duplicate purchases, audit trail, data on most-faulty equipment for purchasing decisions | B3 33,600, B4 16,000 TRY/year |
| University IT | A containerised, documented system that stays on university infrastructure; central KVKK-compliant data handling; modest maintenance load | Cost: 25,200 TRY/year IT time, accepted |
| The project team | Practical experience of the full SDLC, a portfolio system and an estimation case study | Intangible |


**Summary.** On the stated assumptions the system returns about 27 % more discounted benefit than discounted cost over five years (ROI 26.8 %, NPV 122,607 TRY, payback 2.1 years simple / 3.3 years discounted). The main value is operational control of equipment and faster fault handling; the main uncertainty is the validation of the loan volume and loss assumptions.



<!-- refs
@tcmb2026: Central Bank of the Republic of Türkiye, "Press Release on Interest Rates (2026-45)," Oct. 22, 2026. [Online]. Available: https://www.tcmb.gov.tr/wps/wcm/connect/en/tcmb+en/main+menu/announcements/press+releases/2026/ano2026-45. Accessed: Dec. 1, 2026.
@boehm1981: B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.
@pmi2021: Project Management Institute, *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 7th ed. Newtown Square, PA, USA: PMI, 2021.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
-->

