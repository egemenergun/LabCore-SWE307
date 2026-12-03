# 5.9 Alternative Approaches

## 5.9.1 Alternative Solutions and Architectures

Five alternatives were considered. They span the range from buying a finished product (A1) through assembling open-source products (A2) and a low-tech process (A3) to building the system (A4, A5). A1–A3 are the realistic alternatives to custom development that the university could adopt; A5 is the team's own iteration-1 prototype and is evaluated as a genuine candidate because it is already available.

**A1 – Commercial SaaS (Cheqroom-type).** Subscribe to a commercial software-as-a-service equipment-management product (Cheqroom-type) for the labs.

*Architecture:* Multi-tenant cloud application operated by the vendor; browser and mobile clients; vendor-hosted database outside the university; integration through the vendor's public API or webhooks (e.g. to a ticketing tool); identity via vendor accounts or SSO add-on.

**A2 – Open-source Snipe-IT + osTicket.** Install an open-source asset-management tool (Snipe-IT) and a separate open-source help-desk (osTicket), customised with a small integration script.

*Architecture:* Two independent self-hosted PHP applications with their own MySQL databases on a university VM; a custom webhook/cron script copies faulty-asset events from the asset tool into the ticket system; two user directories and two UIs.

**A3 – Spreadsheet / Google Forms + e-mail.** Manage the loan with a shared spreadsheet, a Google Form for requests and e-mail for fault reports (the low-tech baseline).

*Architecture:* Cloud spreadsheet as data store, form for request intake, e-mail threads for approval and fault reporting; no database, no enforcement of rules; staff update rows by hand.

**A4 – Custom React + Node.js + PostgreSQL (chosen).** Develop a custom web application with a React single-page client, a Node.js (Express, TypeScript) REST API and a PostgreSQL database – the system specified in this report.

*Architecture:* Three-tier layered architecture: React SPA → REST/JSON API (routes, services, domain, repositories) → PostgreSQL; session cookies; Docker deployment on a university-hosted server; all rules (decision table, state machines, least-loaded assignment) implemented once in the domain layer.

**A5 – Custom Flask + SQLite monolith (prototype).** Keep the iteration-1 prototype: a Flask monolith with server-rendered templates and a SQLite file database.

*Architecture:* Single Python process serving HTML templates; SQLite file on the same host; business rules in Python service functions; no separate API, no SPA.


## 5.9.2 Advantages and Disadvantages

**Table 5.9-1:** A1 – Commercial SaaS (Cheqroom-type)

| Advantages | Disadvantages |
|---|---|
| Live within days; no development effort | Recurring subscription (USD, exchange-rate risk) makes the 5-year cost the highest |
| Polished mobile apps, barcode/QR scanning | Personal data hosted abroad: KVKK cross-border transfer obligations (Art. 9) |
| Vendor maintains security and updates | Automatic assignment of fault tickets to the least-loaded technician is not a native feature |
|  | Vendor lock-in; data export depends on the vendor |

**Table 5.9-2:** A2 – Open-source Snipe-IT + osTicket

| Advantages | Disadvantages |
|---|---|
| No licence fees; self-hosted data | Two systems, two logins and two upgrade paths |
| Mature asset tracking and ticketing features | Fault-to-ticket automation needs custom glue code that must be maintained |
| Large community | Reservation rules C1–C4 and the state machines are not configurable as specified |
|  | Heavier IT maintenance (10 h/month assumed) |

**Table 5.9-3:** A3 – Spreadsheet / Google Forms + e-mail

| Advantages | Disadvantages |
|---|---|
| Almost no cost and ready in hours | No state enforcement, double bookings and overdue loans are invisible |
| Familiar to every user | No automatic ticket creation or assignment |
|  | Personal data in a public cloud with weak access control and no audit trail |
|  | Does not scale beyond a few hundred rows |

**Table 5.9-4:** A4 – Custom React + Node.js + PostgreSQL (chosen)

| Advantages | Disadvantages |
|---|---|
| Exact fit to the workflow including the transactional faulty-return process | Largest build effort and schedule risk (ten weeks) |
| Data stays on the university server (KVKK) | The university must maintain custom code after the team leaves |
| Typed, layered, tested code that can be extended | No mobile app or barcode scanning in the first release |
| Education value: the team owns the design |  |

**Table 5.9-5:** A5 – Custom Flask + SQLite monolith (prototype)

| Advantages | Disadvantages |
|---|---|
| Already built and working (iteration 1) | SQLite allows one writer at a time; weak concurrency for the reservation race condition |
| Minimal infrastructure: one process and one file | Server-rendered UI is less responsive and harder to extend |
| Cheapest custom option | No separate API for future integrations |
|  | Lower test coverage and SQLite-specific SQL |


## 5.9.3 Weighted Decision Matrix and Final Choice

**Method.** A weighted scoring model [@kendall2014; @dennis2015] is used: criteria are weighted (weights sum to 100 %), each alternative is scored from 1 (poor) to 5 (excellent) per criterion, and the weighted total is Σ (weight × score) / 100. Weights reflect the project's priorities: the workflow fit is the reason the system exists, and cost, data protection and schedule risk are the main constraints.

**Table 5.9-6:** Criteria and weight rationale


| Criterion | Weight | Rationale |
|---|---|---|
| Fit to workflow (incl. automatic fault ticket) | 25 % | Core problem: loan approval plus automatic fault-ticket routing; the highest-weighted criterion. |
| Cost (5-year TCO) | 15 % | Budget is limited; derived from the computed TCO below. |
| KVKK / data residency | 15 % | Student names, numbers and loan history are personal data under Law 6698. |
| Usability | 10 % | Students and staff must adopt it without training burden. |
| Maintainability / extensibility | 10 % | Must survive team turnover; new roles and labs will follow. |
| Implementation time / risk | 15 % | Hard 10-week deadline. |
| Scalability | 10 % | Growth from 4 labs to the whole faculty. |
| **Total** | **100 %** |  |


**Cost score from computed 5-year TCO.** The cost criterion is not a guess: TCO = initial cost + annual operating cost × Σ(1+g)^(t−1) for t = 1…5, with escalation g = 25 %, so the sum is 8.2070. Rates are those of section 5.11 (developer 300 TRY/h, IT 350 TRY/h; SaaS fee 250 USD/month at 45 TRY/USD, an assumption). Alternatives A1–A3 do not deliver the full benefits of section 5.11, so the benefit side is covered by the fit criterion rather than netted from cost. The TCO figures do not depend on the benefit inputs; the only input affected by the new fact-finding data is the SaaS plan size (about 160 assets, section 5.11), and the price of 250 USD/month was kept unchanged because it is an assumption, not a vendor quote.

**Table 5.9-7:** Five-year total cost of ownership (TRY, nominal)


| Alt. | Initial cost (Year 0) | Operating cost Year 1 | TCO = initial + operating × 8.2070 | Cost score |
|---|---|---|---|---|
| A1 | setup 40 h x 300 + training 8,400 = 20,400 | subscription 250 USD x 12 x 45 TRY/USD + IT 1 h/month x 12 x 350 + refresher 3,600 = 142,800 | 20,400 + 142,800 × 8.2070 = **1,192,364** | 1 |
| A2 | customisation 300 h x 300 x 1.10 + training 8,400 = 107,400 | VM + backup + electricity + refresher 29,256 + IT 10 h/month x 12 x 350 = 71,256 | 107,400 + 71,256 × 8.2070 = **692,200** | 3 |
| A3 | setup 24 h x 300 + half training 4,200 = 11,400 | sheet administration 4 h/month x 12 x 250 + refresher 3,600 = 15,600 | 11,400 + 15,600 × 8.2070 = **139,430** | 5 |
| A4 | development 800 h x 300 x 1.10 + training 8,400 = 272,400 | VM + backup + electricity + refresher 29,256 + IT 6 h/month x 12 x 350 = 54,456 | 272,400 + 54,456 × 8.2070 = **719,322** | 3 |
| A5 | 0.6 x development 800 h x 300 x 1.10 + training 8,400 = 166,800 | VM + backup + electricity + refresher 29,256 + IT 5 h/month x 12 x 350 = 50,256 | 166,800 + 50,256 × 8.2070 = **579,253** | 3 |


Score rule: score = 5 − 4 × (TCO − TCO_min) / (TCO_max − TCO_min), rounded half-up, with TCO_min = 139,430 (A3) and TCO_max = 1,192,364 (A1). Example for A4: 5 − 4 × (719,322 − 139,430) / (1,192,364 − 139,430) = 2.80, which rounds to 3.

**Table 5.9-8:** Weighted decision matrix (scores 1–5; weighted contribution = weight × score)


| Criterion | Weight | A1 | A2 | A3 | A4 | A5 |
|---|---|---|---|---|---|---|
| Fit to workflow (incl. automatic fault ticket) | 25 % | 3 | 3 | 1 | 5 | 4 |
| Cost (5-year TCO) | 15 % | 1 | 3 | 5 | 3 | 3 |
| KVKK / data residency | 15 % | 2 | 4 | 2 | 5 | 5 |
| Usability | 10 % | 5 | 3 | 3 | 4 | 3 |
| Maintainability / extensibility | 10 % | 4 | 3 | 2 | 4 | 3 |
| Implementation time / risk | 15 % | 5 | 4 | 5 | 3 | 4 |
| Scalability | 10 % | 5 | 4 | 1 | 4 | 2 |
| **Weighted total (max 5.00)** | **100 %** | **3.35** | **3.40** | **2.65** | **4.10** | **3.60** |


**Table 5.9-9:** Calculation of the weighted totals


| Alt. | Σ weight × score | Total |
|---|---|---|
| A1 | 0.25×3 + 0.15×1 + 0.15×2 + 0.10×5 + 0.10×4 + 0.15×5 + 0.10×5 | **3.35** |
| A2 | 0.25×3 + 0.15×3 + 0.15×4 + 0.10×3 + 0.10×3 + 0.15×4 + 0.10×4 | **3.40** |
| A3 | 0.25×1 + 0.15×5 + 0.15×2 + 0.10×3 + 0.10×2 + 0.15×5 + 0.10×1 | **2.65** |
| A4 | 0.25×5 + 0.15×3 + 0.15×5 + 0.10×4 + 0.10×4 + 0.15×3 + 0.10×4 | **4.10** |
| A5 | 0.25×4 + 0.15×3 + 0.15×5 + 0.10×3 + 0.10×3 + 0.15×4 + 0.10×2 | **3.60** |


**Table 5.9-10:** Justification of the scores (other than cost)


| Alt. | Fit | KVKK | Usability | Maintainability | Time / risk | Scalability |
|---|---|---|---|---|---|---|
| A1 | 3 – Generic check-out; fault ticket only via integration | 2 – Vendor cloud, data outside Türkiye | 5 – Polished, mobile apps | 4 – Vendor maintained | 5 – Live within days | 5 – Multi-tenant cloud |
| A2 | 3 – Two products; auto-assign needs custom webhook | 4 – Self-hosted, local data | 3 – Two UIs, generic screens | 3 – Two PHP stacks to patch and upgrade | 4 – Customisation and glue code | 4 – Proven at thousands of assets |
| A3 | 1 – No state machine, no automatic assignment, manual follow-up | 2 – Data in a public cloud, weak access control | 3 – Familiar but error-prone | 2 – Fragile formulas, no versioning | 5 – Ready in hours | 1 – Breaks beyond a few hundred rows |
| A4 | 5 – Tailored to rules C1-C4 and the faulty-return transaction | 5 – University server, full control | 4 – Role-specific SPA | 4 – Layered, typed, tested code | 3 – Largest build effort in 10 weeks | 4 – Stateless API, PostgreSQL |
| A5 | 4 – Same workflow, server-rendered UI | 5 – Local file database | 3 – Basic server-rendered pages | 3 – Monolith, fewer tests, SQLite-specific SQL | 4 – Already built (iteration 1) | 2 – SQLite single writer, no concurrency |


**Result.** Ranking: A4 (4.10) > A5 (3.60) > A2 (3.40) > A1 (3.35) > A3 (2.65). **A4 – the custom React + Node.js + PostgreSQL system – wins with 4.10 out of 5.00.**

**Robustness.** With equal weights (simple mean of the seven scores) the result is A1 = 3.57, A2 = 3.43, A3 = 2.71, A4 = 4.00, A5 = 3.43; with the weight of workflow fit lowered from 25 % to 15 % (other weights scaled pro rata) it is A1 = 3.40, A2 = 3.45, A3 = 2.87, A4 = 3.98, A5 = 3.55. A4 remains first in both checks, with a margin of 0.50 points over A5 in the base case.

**Final choice and reasons.** A4 is selected because (i) it is the only alternative that implements the transactional faulty-return workflow with automatic assignment exactly as specified (fit score 5); (ii) personal data stays on a university-hosted server (KVKK score 5); (iii) its layered, typed architecture can be extended to more labs and integrations; and (iv) its 5-year TCO of 719,322 TRY is comparable to A2 and well below A1, while it generates the benefits quantified in section 5.11 (modest in cash terms; see the economic verdict in sections 5.10.5 and 5.11). A4's weakness is schedule risk (score 3), which is mitigated by building A5 first as iteration 1: the Flask prototype validated the rules, and its code and tests inform A4. A5 itself is rejected as the final system because SQLite's single-writer model and the server-rendered monolith limit concurrency and extensibility (scalability score 2). A1 would be the preferred fallback if the team could not complete A4.

**Evidence limitation (INT-1, FF-S1).** The lab-staff interview INT-1 reports that the interviewed research laboratory *already* has an online reservation system and that its gap is the missing integration of fault, maintenance and calibration status with reservations; the interviewee would rather see the existing system improved than a second reservation system introduced. A sixth option, **extending the existing reservation system**, was therefore not scored in Table 5.9-8: the team has no information on who owns that system, whether it can be extended or what an extension would cost, and scoring it without evidence would be invented data. If the university can extend it cheaply, that option could beat A4 on cost and schedule risk, which is consistent with the modest economic result of section 5.11. The student survey FF-S1 points the other way for the surveyed students (none of the 27 reported requesting equipment through an online system; Q3), so the existing booking system may not cover all engineering laboratories. This must be clarified with the university before deployment.

**Technology-level alternatives considered for A4.**

**Table 5.9-11:** Technology choices


| Decision | Alternatives | Choice | Reason |
|---|---|---|---|
| Back-end framework | Express vs NestJS vs Fastify | Express 5 + TypeScript | Smallest learning curve for a student team; layering and patterns are implemented explicitly in the domain layer rather than hidden in framework decorators (NestJS); Fastify's performance advantage is irrelevant at tens of users |
| Database | PostgreSQL vs MySQL vs MongoDB | PostgreSQL | Relational integrity, transactions for the faulty-return workflow, partial unique index that prevents double booking, ENUM types and JSONB for audit details; MongoDB's schema flexibility is not needed and its multi-document transactions are less natural; MySQL lacks partial indexes |
| Front-end | React vs Vue vs Angular | React 19 + Vite | Largest ecosystem, hooks and TanStack Query for server state; Angular's full framework is heavier than the scope needs |
| Authentication | Session cookies vs JWT | Server-side session cookie (`labcore.sid`, httpOnly) stored in PostgreSQL | Immediate revocation (deactivating a user), no token storage in browser JavaScript, no refresh-token logic; JWT's statelessness is unnecessary for a single server |
| Deployment | Docker Compose vs bare-metal install vs PaaS | Docker Compose on a university server | Reproducible, no external hosting, keeps data in the university (KVKK) |


<!-- refs
@kendall2014: K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.
@dennis2015: A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
-->

