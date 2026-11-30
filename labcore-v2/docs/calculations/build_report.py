#!/usr/bin/env python3
"""Renders report sections 5.5, 5.9, 5.10, 5.11 from results.json (produced by calculations.py).
Run:  python3 -I calculations.py && python3 -I build_report.py
Owners: 5.5 = Deniz Caliskan (FPA/COCOMO with Berke Gocu); 5.9-5.11 = Berke Gocu."""
import json, os, datetime as dt

H = os.path.dirname(os.path.abspath(__file__))
SEC = os.path.normpath(os.path.join(H, "..", "report", "sections"))
R = json.load(open(os.path.join(H, "results.json"), encoding="utf-8"))
F, C, P, M, CB = R["fpa"], R["cocomo"], R["pert"], R["matrix"], R["cba"]
AS = CB["assumptions"]


def v(k):
    return AS[k]["value"]


def n0(x):
    return f"{x:,.0f}"


def pc(x, d=1):
    return f"{x * 100:.{d}f} %"


def tab(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "|".join("---" for _ in head) + "|"]
    for r in rows:
        out.append("| " + " | ".join(str(c) for c in r) + " |")
    return "\n".join(out)


def d8(s):
    return dt.date.fromisoformat(s).strftime("%a %d %b %Y")


def refs(keys):
    full = {
        "boehm1981": "B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.",
        "albrecht1979": "A. J. Albrecht, \"Measuring application development productivity,\" in *Proc. Joint SHARE/GUIDE/IBM Application Development Symposium*, 1979, pp. 83–92.",
        "ifpug2010": "IFPUG, *Function Point Counting Practices Manual*, Release 4.3.1, International Function Point Users Group, 2010.",
        "pmi2021": "Project Management Institute, *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 7th ed. Newtown Square, PA, USA: PMI, 2021.",
        "schwaber2020": "K. Schwaber and J. Sutherland, *The Scrum Guide*, Nov. 2020. [Online]. Available: https://scrumguides.org/",
        "beck2001": "K. Beck et al., *Manifesto for Agile Software Development*, 2001. [Online]. Available: https://agilemanifesto.org/",
        "sommerville2016": "I. Sommerville, *Software Engineering*, 10th ed. Harlow, U.K.: Pearson, 2016.",
        "pressman2014": "R. S. Pressman and B. R. Maxim, *Software Engineering: A Practitioner's Approach*, 8th ed. New York, NY, USA: McGraw-Hill, 2014.",
        "dennis2015": "A. Dennis, B. H. Wixom, and R. M. Roth, *Systems Analysis and Design*, 6th ed. Hoboken, NJ, USA: Wiley, 2015.",
        "kendall2014": "K. E. Kendall and J. E. Kendall, *Systems Analysis and Design*, 9th ed. Boston, MA, USA: Pearson, 2014.",
        "boehm2000": "B. W. Boehm et al., *Software Cost Estimation with COCOMO II*. Upper Saddle River, NJ, USA: Prentice Hall, 2000.",
        "kvkk2016": "Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, 7 Apr. 2016.",
        "owasp2021": "OWASP Foundation, *OWASP Top 10:2021*, 2021. [Online]. Available: https://owasp.org/Top10/",
    }
    return "\n<!-- refs\n" + "\n".join(f"@{k}: {full[k]}" for k in keys) + "\n-->\n"


# =========================================================================== 5.5
def sec05():
    pl = P["plan"]
    it1 = (d8(pl["4.1"]["start"]), d8(pl["4.3"]["end"]))
    it2 = (d8(pl["5.1"]["start"]), d8(pl["5.6"]["end"]))
    acts = {a["id"]: a for a in P["activities"]}
    s = []
    s.append("# 5.5 Software Process Model and Project Management\n")
    s.append("## 5.5.1 Chosen SDLC / Process Model and Justification\n")
    s.append(f"""LabCore v2 is developed with an **iterative-incremental process model that borrows the Scrum roles and events** [@schwaber2020] but keeps a plan-driven skeleton (WBS, PERT/CPM, baseline cost estimate) [@pmi2021]. The team of eight students works in **one-week sprints** (sprint planning on Monday, short stand-ups on two fixed days, sprint review and retrospective on Friday). The Project Manager (Deniz Çalışkan) acts as Scrum Master and keeps the plan; the Business Analyst (Kerem Albayrak) acts as Product Owner proxy for the lab staff, who are the real client.

The product is delivered in two iterations that correspond to two architectural stages:

* **Iteration 1 – Flask/SQLite prototype** ({it1[0]} to {it1[1]} in the baseline plan, work packages 4.1–4.3). It implements the complete reservation workflow, role-based login and the automatic fault-ticket workflow in a server-rendered monolith. Its purpose is to validate the business rules (decision table C1–C4, state machines) with the lab staff and to retire the largest functional risks early, not to be the final product.
* **Iteration 2 – React / Node.js / PostgreSQL system** ({it2[0]} to {it2[1]}, work packages 5.1–5.6). It re-implements the validated rules in a layered, typed architecture with a REST API, a single-page application and automated tests.

**Comparison with other models.** The table compares the candidate process models against the project's characteristics: a fixed 10-week deadline, requirements that are well understood in outline but unconfirmed in detail, a student team with part-time availability and a single, small product.

**Table 5.5-1:** Process-model comparison

""")
    s.append(tab(["Model", "Strengths", "Weaknesses for this project", "Verdict"], [
        ["Waterfall [@sommerville2016]", "Simple, document-driven, easy to grade by phase", "Late feedback; the lab staff cannot see anything until implementation is complete; requirement errors found late are expensive", "Rejected"],
        ["V-model [@pressman2014]", "Explicit verification at every level; good for safety-critical systems", "Heavy test-planning overhead for a small system; still sequential, so the same late-feedback problem", "Rejected (its test-level mapping is reused in the test plan, WP 6.1)"],
        ["Spiral [@boehm1981]", "Explicit risk analysis per cycle", "Cycle management and risk-driven prototyping overhead is too high for ten weeks and eight part-time members", "Rejected (risk register kept, WP 1.2)"],
        ["Pure Scrum [@schwaber2020]", "Fast feedback, adaptive backlog", "Needs a stable, dedicated team, a continuously available Product Owner and open-ended scope; no up-front cost or schedule baseline, which the course requires", "Partly adopted"],
        ["**Iterative-incremental, Scrum-inspired (chosen)**", "Early working prototype, risk retired in iteration 1, one-week feedback loop, plan baseline retained", "Needs discipline to keep sprints short; part-time availability makes velocity uneven", "**Chosen**"],
    ]))
    s.append("\n\nThe chosen model keeps the benefits of agile delivery [@beck2001] (working software every week, response to change) while retaining the estimation and scheduling artefacts that sections 5.5.2–5.5.4 present.\n")
    # WBS
    s.append("## 5.5.2 Work Breakdown Structure\n")
    s.append("""The WBS decomposes the project into **7 phases and 28 work packages**; each work package has one accountable owner (roles per section 5.13), predecessor(s) and a three-point duration estimate in working days (Monday to Friday). Duration estimates are the optimistic (o), most likely (m) and pessimistic (p) values later used by PERT.

![Figure 5.5-1: Work Breakdown Structure of LabCore v2](../../diagrams/png/wbs.png)

**Table 5.5-2:** Work packages, owners, predecessors and three-point estimates (working days)

""")
    rows = []
    for ph, nm in [(1, "Initiation"), (2, "Analysis"), (3, "Design"), (4, "Implementation iteration 1 (Flask prototype)"),
                   (5, "Implementation iteration 2 (React/Node/PostgreSQL)"), (6, "Testing"), (7, "Documentation and presentation")]:
        rows.append([f"**{ph}**", f"**{nm}**", "", "", "", "", ""])
        for a in P["activities"]:
            if a["id"].startswith(f"{ph}."):
                rows.append([a["id"], a["name"], a["owner"], ", ".join(a["preds"]) or "–", a["o"], a["m"], a["p"]])
    s.append(tab(["ID", "Work package", "Owner", "Predecessors", "o", "m", "p"], rows))
    # effort
    s.append("\n\n## 5.5.3 Effort Estimation\n")
    s.append("""The size of the system is estimated with **IFPUG Function Point Analysis** [@albrecht1979; @ifpug2010], converted into lines of code, and the effort is then estimated with **Basic and Intermediate COCOMO** [@boehm1981]. All numbers below are produced by `docs/calculations/calculations.py` and can be reproduced with `python3 -I calculations.py`.

### Function Point Analysis

**Counting boundary and type.** Application count of the LabCore v2 system as delivered to the user (web client, REST API and database). The functional user requirements are taken from the REST API in the engineering contract (26 endpoints, of which 24 are counted as functions; see the exclusions below) and the PostgreSQL schema. Each endpoint that maintains data is counted as an external input (EI); retrievals without derived data as external inquiries (EQ); retrievals with derived values as external outputs (EO). Complexity is assigned from the standard IFPUG matrices (DET = data element types, RET = record element types, FTR = file types referenced) [@ifpug2010].

**Step 1 – Internal logical files (ILF).** Each table is one ILF with one record type (no sub-groups).

**Table 5.5-3:** ILF identification and complexity

""")
    s.append(tab(["ID", "ILF", "Data element types (DET)", "DET", "RET", "Complexity", "FP"],
                 [[x["id"], x["name"], x["dets"], x["det"], x["ret"], {"L": "Low", "A": "Average", "H": "High"}[x["cx"]], x["w"]] for x in F["ilf"]]))
    s.append("""

Rule applied: RET = 1 and DET ≤ 19 gives Low (7 FP). `user_sessions` (session store) and `schema_migrations` are technical tables and are not user-recognisable logical files, so they are not counted.

**Step 2 – External interface files (EIF).** **None.** Authentication is local (bcrypt hash stored in the Users ILF) and the system reads no file maintained by another application: there is no university directory, student information system or third-party API in the current scope. If the university's identity provider were integrated later, it would be counted as one EIF (Low, 5 FP).

**Step 3 – Transactions (EI, EO, EQ).** Matrices used: EI – FTR ≤ 1 / 2 / ≥ 3 against DET 1–4 / 5–15 / ≥ 16; EO and EQ – FTR ≤ 1 / 2–3 / ≥ 4 against DET 1–5 / 6–19 / ≥ 20. Weights: EI 3/4/6, EO 4/5/7, EQ 3/4/6 (Low/Average/High). For EQ the DET count combines request parameters and returned fields.

**Table 5.5-4:** Transactional functions

""")
    s.append(tab(["ID", "Type", "Endpoint", "Function", "DET", "FTR (files referenced)", "Complexity", "FP"],
                 [[x["id"], x["type"], f"`{x['endpoint']}`", x["function"], x["det"], f"{x['ftr']} ({x['ftrs']})", {"L": "Low", "A": "Average", "H": "High"}[x["cx"]], x["w"]] for x in F["tx"]]))
    nc = F["not_counted"]
    s.append("\n\nNot counted as separate functions: " + "; ".join(f"`{a}` – {b}" for a, b in nc) + ".\n")
    s.append("\n**Table 5.5-5:** Unadjusted function points (UFP)\n\n")
    w = {"ILF": (7, 10, 15), "EIF": (5, 7, 10), "EI": (3, 4, 6), "EO": (4, 5, 7), "EQ": (3, 4, 6)}
    srows = []
    for x in F["summary"]:
        ww = w[x["type"]]
        srows.append([x["type"], f"{x['L']} × {ww[0]}", f"{x['A']} × {ww[1]}", f"{x['H']} × {ww[2]}", x["fp"]])
    srows.append(["**Total UFP**", "", "", "", f"**{F['ufp']}**"])
    s.append(tab(["Function type", "Low", "Average", "High", "FP"], srows))
    t = F["totals"]
    s.append(f"\n\n**UFP** = {t['ILF']} + {t['EIF']} + {t['EI']} + {t['EO']} + {t['EQ']} = **{F['ufp']}**.\n")
    s.append("\n**Step 4 – General System Characteristics (GSC).** Each of the 14 characteristics is rated from 0 (no influence) to 5 (strong influence).\n\n**Table 5.5-6:** GSC ratings\n\n")
    s.append(tab(["#", "Characteristic", "Rating", "Justification"], [[i, g["n"], g["score"], g["why"]] for i, g in enumerate(F["gsc"], 1)]))
    s.append(f"""

* TDI = {' + '.join(str(g['score']) for g in F['gsc'])} = **{F['tdi']}**
* VAF = 0.65 + 0.01 × TDI = 0.65 + 0.01 × {F['tdi']} = **{F['vaf']:.2f}**
* **AFP** = UFP × VAF = {F['ufp']} × {F['vaf']:.2f} = **{F['afp']:.2f} adjusted function points**

### COCOMO

**Step 5 – Conversion to lines of code.** The development language is TypeScript (strict mode) for the API, the shared contracts and the React client. Backfiring tables of QSM-type give roughly 47–53 source lines per function point for JavaScript-family languages; the **mid-point, rounded to {C['loc_per_fp']} LOC/FP**, is used. The assumption is that only hand-written application code is counted (`apps/api`, `apps/web`, `packages/shared`) and tests, SQL migrations, configuration and generated code are excluded. The value is an industry average and not measured on this code base, so the resulting KLOC carries an uncertainty of roughly ±15 %.

* LOC = AFP × {C['loc_per_fp']} = {F['afp']:.2f} × {C['loc_per_fp']} = {n0(C['loc'])} LOC
* **KLOC** = {n0(C['loc'])} / 1000 = **{C['kloc']:.3f}**

**Step 6 – Basic COCOMO, organic mode.** An organic project is a relatively small team developing in a familiar environment with flexible requirements [@boehm1981]. E = 2.4 × KLOC^1.05, D = 2.5 × E^0.38, P = E / D.

""")
    b = C["basic"]
    s.append(f"""* KLOC^1.05 = {C['kloc']:.3f}^1.05 = {C['kloc_pow']:.4f}
* E = 2.4 × {C['kloc_pow']:.4f} = **{b['E']:.2f} person-months**
* E^0.38 = {b['E']:.2f}^0.38 = {b['E_pow']:.4f}
* D = 2.5 × {b['E_pow']:.4f} = **{b['D']:.2f} months**
* P = E / D = {b['E']:.2f} / {b['D']:.2f} = **{b['P']:.2f} full-time staff**

**Step 7 – Intermediate COCOMO, organic mode.** E = a × KLOC^b × EAF with a = 3.2, b = 1.05; D = 2.5 × E^0.38. The Effort Adjustment Factor (EAF) is the product of the 15 cost-driver multipliers [@boehm1981]. Ratings reflect a student team with limited experience but modern tools and practices.

**Table 5.5-7:** Cost drivers, ratings and multipliers

""")
    s.append(tab(["Code", "Cost driver", "Rating", "Multiplier", "Running product", "Rationale"],
                 [[d["code"], d["name"], d["rating"], f"{d['mult']:.2f}", f"{d['running']:.4f}", d["why"]] for d in C["drivers"]]))
    i = C["inter"]
    s.append(f"""

* EAF = {' × '.join(f"{d['mult']:.2f}" for d in C['drivers'])} = **{i['EAF']:.4f}**
* E_nominal = 3.2 × {C['kloc_pow']:.4f} = {i['E_nom']:.2f} person-months
* E = E_nominal × EAF = {i['E_nom']:.2f} × {i['EAF']:.4f} = **{i['E']:.2f} person-months**
* E^0.38 = {i['E']:.2f}^0.38 = {i['E_pow']:.4f}
* D = 2.5 × {i['E_pow']:.4f} = **{i['D']:.2f} months**
* P = {i['E']:.2f} / {i['D']:.2f} = **{i['P']:.2f} full-time staff**

**Table 5.5-8:** COCOMO summary

""")
    s.append(tab(["Model", "Effort (person-months)", "Duration (months)", "Average staff", "Effort (hours at 152 h/PM)"],
                 [["Basic, organic", f"{b['E']:.2f}", f"{b['D']:.2f}", f"{b['P']:.2f}", n0(b["hours"])],
                  ["Intermediate, organic", f"{i['E']:.2f}", f"{i['D']:.2f}", f"{i['P']:.2f}", n0(i["hours"])]]))
    s.append(f"""

**Interpretation for a part-time student team.** COCOMO's person-month is a full-time professional month (152 productive hours is used here). The team has {v('students')} students × {v('weeks')} weeks × {v('h_week')} h/week = {C['capacity_h']} h = {C['capacity_h']} / {C['hours_per_pm']} = **{C['capacity_pm']:.2f} person-months** of capacity.

* Basic COCOMO would need {n0(b['hours'])} h, i.e. {C['ratio_basic']:.2f} times the team capacity.
* Intermediate COCOMO would need {n0(i['hours'])} h, i.e. {C['ratio_inter']:.2f} times the team capacity; at {v('students') * v('h_week')} team-hours per week that is {C['weeks_needed']:.1f} weeks instead of {v('weeks')}.

The model therefore **does not predict that the team can finish in ten weeks; it indicates that the scope is large for the available hours**. Three honest explanations apply, none of which can be proven from the model alone: (i) COCOMO was calibrated on 1970s–1980s industrial projects and includes requirements, management and documentation effort that the course counts separately; (ii) modern frameworks, generated scaffolding and AI-assisted coding (declared in section 5.14) raise productivity above the 1981 data; and (iii) the team delivers a demonstrable scope and may have worked more than the assumed 10 h/week. The intermediate estimate also carries the maximum schedule-compression rating (SCED = Very low, 1.23), which assumes that the ten-week schedule is shorter than 75 % of the nominal duration of {i['D']:.1f} months. For the economic analysis (section 5.11) the **base case therefore values the actual {C['capacity_h']} student hours**, and the COCOMO-equivalent effort of {n0(i['hours'])} h is evaluated as a sensitivity scenario.
""")
    # PERT
    s.append("\n## 5.5.4 PERT Chart, Gantt Chart and Critical Path Analysis\n")
    s.append("""**PERT expected time and variance.** For each work package the expected duration is te = (o + 4m + p) / 6 and the variance is σ² = ((p − o) / 6)² [@pmi2021]. **Forward pass:** ES = max(EF of predecessors), EF = ES + te. **Backward pass:** LF = min(LS of successors), LS = LF − te. **Total slack** = LS − ES = LF − EF; activities with zero slack are critical. Durations are working days; day 0 is Monday 28 September 2026.

**Table 5.5-9:** PERT estimates, forward/backward pass and slack (working days)

""")
    rows = []
    for a in P["activities"]:
        rows.append([a["id"], a["short"], a["o"], a["m"], a["p"], f"({a['o']}+4×{a['m']}+{a['p']})/6 = {a['te']:.2f}",
                     f"(({a['p']}−{a['o']})/6)² = {a['var']:.3f}", f"{a['ES']:.2f}", f"{a['EF']:.2f}", f"{a['LS']:.2f}", f"{a['LF']:.2f}",
                     f"{a['slack']:.2f}", "**yes**" if a["crit"] else ""])
    s.append(tab(["ID", "Activity", "o", "m", "p", "te", "Variance", "ES", "EF", "LS", "LF", "Slack", "Critical"], rows))
    cp = P["critical_path"]
    ts = " + ".join(f"{acts[x]['te']:.2f}" for x in cp)
    vs = " + ".join(f"{acts[x]['var']:.3f}" for x in cp)
    s.append(f"""

![Figure 5.5-2: PERT network (activity-on-node) with ES, EF, LS, LF and slack; the critical path is highlighted](../../diagrams/png/pert-network.png)

**Critical path:** {' → '.join(cp)}.

Activity {', '.join(P['parallel_critical']) or '(none)'} also has zero slack and runs in parallel with a critical-path activity (a tie: it finishes at the same time as the last critical activity); it is not added to the path variance because the two activities are in parallel, not in series.

* Expected project duration TE = sum of te on the critical path = {ts} = **{P['TE']:.2f} working days** (about {P['TE'] / 5:.1f} weeks).
* Path variance = {vs} = {P['variance']:.3f}; **σ = √{P['variance']:.3f} = {P['sigma']:.2f} days**.
* Near-critical activities (slack below 3 days): {', '.join(f"{x} ({acts[x]['slack']:.2f} d)" for x in P['near_critical'])}; delays there can shift the critical path.

**Probability of meeting the deadline.** The plan starts on Monday 28 September 2026 and must be submitted by Sunday 6 December 2026. Ten full working weeks end on Friday 4 December, i.e. working day {P['deadline_day']}; the weekend of 5–6 December is an unplanned buffer and is not counted.

* Z = (D − TE) / σ = ({P['deadline_day']} − {P['TE']:.2f}) / {P['sigma']:.2f} = **{P['z']:.2f}**
* P(T ≤ {P['deadline_day']}) = Φ({P['z']:.2f}) = **{P['prob'] * 100:.1f} %**

The analytical value is optimistic because it considers only one path and ignores the merge bias at nodes with several predecessors (5.1, 5.4, 6.3 and 7.4). As a cross-check, a Monte-Carlo simulation of the whole network with triangular distributions (o, m, p; 20,000 runs, seed 307) gives a mean duration of {P['mc_mean']:.1f} working days and **P(T ≤ {P['deadline_day']}) = {P['mc_prob'] * 100:.1f} %**. **The honest conclusion is that the plan has almost no slack**: the expected finish (working day {P['TE']:.1f}) coincides with Friday 4 December, so the probability of finishing by that date is only about {P['prob'] * 100:.0f} % analytically and {P['mc_prob'] * 100:.0f} % in the simulation. The remaining protection is the weekend buffer of 5–6 December (until Sunday 23:59) and scope control; the iteration-2 build (React/Node/PostgreSQL, work packages 5.1–5.6) is deliberately scheduled in late November, after the prototype has validated the rules, and is therefore the highest schedule risk.

**Gantt chart.** The Gantt chart uses te rounded to the nearest whole working day, starts on {d8(pl['1.1']['start'])} and ends on {d8(P['plan_finish'])} (working day {P['plan_T']}), leaving only the weekend of 5–6 December as buffer before the submission deadline. Critical tasks are drawn in red; M1–M5 are milestones.

![Figure 5.5-3: Gantt chart of the LabCore v2 project](../../diagrams/png/gantt.png)

**Table 5.5-10:** Milestones

""")
    s.append(tab(["Milestone", "Planned date", "Exit criterion"], [
        ["M1 Requirements baseline", d8(pl["2.1"]["end"]), "Requirements specification and user stories agreed with lab staff representatives"],
        ["M2 Prototype review", d8(pl["4.3"]["end"]), "Flask prototype demonstrated; decision table and fault workflow validated"],
        ["M3 v2 feature-complete", d8(pl["5.6"]["end"]), "All nine pages and the 26 API endpoints integrated"],
        ["M4 Testing complete", d8(pl["6.3"]["end"]), "API integration and end-to-end tests pass; critical defects fixed"],
        ["M5 Report ready", d8(pl["7.4"]["end"]), "Report assembled and proof-read"],
        ["Submission deadline", "Sun 06 Dec 2026, 23:59", "Final submission"]]))
    s.append("\n" + refs(["boehm1981", "albrecht1979", "ifpug2010", "pmi2021", "schwaber2020", "beck2001", "sommerville2016", "pressman2014"]))
    return "".join(s) if False else "\n".join(x if isinstance(x, str) else "" for x in s)


# =========================================================================== 5.9
ALT_DESC = {
    "A1": ("Subscribe to a commercial software-as-a-service equipment-management product (Cheqroom-type) for the labs.",
           "Multi-tenant cloud application operated by the vendor; browser and mobile clients; vendor-hosted database outside the university; integration through the vendor's public API or webhooks (e.g. to a ticketing tool); identity via vendor accounts or SSO add-on."),
    "A2": ("Install an open-source asset-management tool (Snipe-IT) and a separate open-source help-desk (osTicket), customised with a small integration script.",
           "Two independent self-hosted PHP applications with their own MySQL databases on a university VM; a custom webhook/cron script copies faulty-asset events from the asset tool into the ticket system; two user directories and two UIs."),
    "A3": ("Manage the loan with a shared spreadsheet, a Google Form for requests and e-mail for fault reports (the low-tech baseline).",
           "Cloud spreadsheet as data store, form for request intake, e-mail threads for approval and fault reporting; no database, no enforcement of rules; staff update rows by hand."),
    "A4": ("Develop a custom web application with a React single-page client, a Node.js (Express, TypeScript) REST API and a PostgreSQL database – the system specified in this report.",
           "Three-tier layered architecture: React SPA → REST/JSON API (routes, services, domain, repositories) → PostgreSQL; session cookies; Docker deployment on a university-hosted server; all rules (decision table, state machines, least-loaded assignment) implemented once in the domain layer."),
    "A5": ("Keep the iteration-1 prototype: a Flask monolith with server-rendered templates and a SQLite file database.",
           "Single Python process serving HTML templates; SQLite file on the same host; business rules in Python service functions; no separate API, no SPA."),
}
PROS = {
    "A1": (["Live within days; no development effort", "Polished mobile apps, barcode/QR scanning", "Vendor maintains security and updates"],
           ["Recurring subscription (USD, exchange-rate risk) makes the 5-year cost the highest", "Personal data hosted abroad: KVKK cross-border transfer obligations (Art. 9)", "Automatic assignment of fault tickets to the least-loaded technician is not a native feature", "Vendor lock-in; data export depends on the vendor"]),
    "A2": (["No licence fees; self-hosted data", "Mature asset tracking and ticketing features", "Large community"],
           ["Two systems, two logins and two upgrade paths", "Fault-to-ticket automation needs custom glue code that must be maintained", "Reservation rules C1–C4 and the state machines are not configurable as specified", "Heavier IT maintenance (10 h/month assumed)"]),
    "A3": (["Almost no cost and ready in hours", "Familiar to every user"],
           ["No state enforcement, double bookings and overdue loans are invisible", "No automatic ticket creation or assignment", "Personal data in a public cloud with weak access control and no audit trail", "Does not scale beyond a few hundred rows"]),
    "A4": (["Exact fit to the workflow including the transactional faulty-return process", "Data stays on the university server (KVKK)", "Typed, layered, tested code that can be extended", "Education value: the team owns the design"],
           ["Largest build effort and schedule risk (ten weeks)", "The university must maintain custom code after the team leaves", "No mobile app or barcode scanning in the first release"]),
    "A5": (["Already built and working (iteration 1)", "Minimal infrastructure: one process and one file", "Cheapest custom option"],
           ["SQLite allows one writer at a time; weak concurrency for the reservation race condition", "Server-rendered UI is less responsive and harder to extend", "No separate API for future integrations", "Lower test coverage and SQLite-specific SQL"]),
}


def sec09():
    s = ["# 5.9 Alternative Approaches\n", "## 5.9.1 Alternative Solutions and Architectures\n"]
    s.append("Five alternatives were considered. They span the range from buying a finished product (A1) through assembling open-source products (A2) and a low-tech process (A3) to building the system (A4, A5). A1–A3 are the realistic alternatives to custom development that the university could adopt; A5 is the team's own iteration-1 prototype and is evaluated as a genuine candidate because it is already available.\n")
    names = dict(zip(["A1", "A2", "A3", "A4", "A5"], ["Commercial SaaS (Cheqroom-type)", "Open-source Snipe-IT + osTicket", "Spreadsheet / Google Forms + e-mail", "Custom React + Node.js + PostgreSQL (chosen)", "Custom Flask + SQLite monolith (prototype)"]))
    for k in ["A1", "A2", "A3", "A4", "A5"]:
        w, a = ALT_DESC[k]
        s.append(f"**{k} – {names[k]}.** {w}\n\n*Architecture:* {a}\n")
    s.append("\n## 5.9.2 Advantages and Disadvantages\n")
    for n, k in enumerate(["A1", "A2", "A3", "A4", "A5"], 1):
        s.append(f"**Table 5.9-{n}:** {k} – {names[k]}\n\n" + tab(["Advantages", "Disadvantages"], [[" ".join([]) or (PROS[k][0][j] if j < len(PROS[k][0]) else ""), PROS[k][1][j] if j < len(PROS[k][1]) else ""] for j in range(max(len(PROS[k][0]), len(PROS[k][1])))]) + "\n")
    s.append("\n## 5.9.3 Weighted Decision Matrix and Final Choice\n")
    s.append("""**Method.** A weighted scoring model [@kendall2014; @dennis2015] is used: criteria are weighted (weights sum to 100 %), each alternative is scored from 1 (poor) to 5 (excellent) per criterion, and the weighted total is Σ (weight × score) / 100. Weights reflect the project's priorities: the workflow fit is the reason the system exists, and cost, data protection and schedule risk are the main constraints.

**Table 5.9-6:** Criteria and weight rationale

""")
    s.append(tab(["Criterion", "Weight", "Rationale"], [[c["name"], f"{c['w']} %", c["why"]] for c in M["criteria"]] + [["**Total**", "**100 %**", ""]]))
    es = M["esc5"]
    s.append(f"""

**Cost score from computed 5-year TCO.** The cost criterion is not a guess: TCO = initial cost + annual operating cost × Σ(1+g)^(t−1) for t = 1…5, with escalation g = {pc(v('infl'), 0)}, so the sum is {es:.4f}. Rates are those of section 5.11 (developer {v('rate_dev')} TRY/h, IT {v('rate_it')} TRY/h; SaaS fee {v('saas_usd')} USD/month at {v('fx')} TRY/USD, an assumption). Alternatives A1–A3 do not deliver the full benefits of section 5.11, so the benefit side is covered by the fit criterion rather than netted from cost.

**Table 5.9-7:** Five-year total cost of ownership (TRY, nominal)

""")
    s.append(tab(["Alt.", "Initial cost (Year 0)", "Operating cost Year 1", f"TCO = initial + operating × {es:.4f}", "Cost score"],
                 [[r["alt"], f"{r['initial_text']} = {n0(r['initial'])}", f"{r['ops_text']} = {n0(r['ops'])}", f"{n0(r['initial'])} + {n0(r['ops'])} × {es:.4f} = **{n0(r['tco'])}**", M["cost_score"][r["alt"]]] for r in M["tco_rows"]]))
    tr = {r["alt"]: r["tco"] for r in M["tco_rows"]}
    mn, mx = min(tr.values()), max(tr.values())
    s.append(f"""

Score rule: score = 5 − 4 × (TCO − TCO_min) / (TCO_max − TCO_min), rounded half-up, with TCO_min = {n0(mn)} (A3) and TCO_max = {n0(mx)} (A1). Example for A4: 5 − 4 × ({n0(tr['A4'])} − {n0(mn)}) / ({n0(mx)} − {n0(mn)}) = {5 - 4 * (tr['A4'] - mn) / (mx - mn):.2f}, which rounds to {M['cost_score']['A4']}.

**Table 5.9-8:** Weighted decision matrix (scores 1–5; weighted contribution = weight × score)

""")
    keys = ["A1", "A2", "A3", "A4", "A5"]
    rows = [[c["name"], f"{c['w']} %"] + [M["scores"][k][c["key"]] for k in keys] for c in M["criteria"]]
    rows.append(["**Weighted total (max 5.00)**", "**100 %**"] + [f"**{M['totals'][k]:.2f}**" for k in keys])
    s.append(tab(["Criterion", "Weight"] + keys, rows))
    s.append("\n\n**Table 5.9-9:** Calculation of the weighted totals\n\n")
    crit = M["criteria"]
    s.append(tab(["Alt.", "Σ weight × score", "Total"], [[k, " + ".join(f"{c['w'] / 100:.2f}×{M['scores'][k][c['key']]}" for c in crit), f"**{M['totals'][k]:.2f}**"] for k in keys]))
    s.append("\n\n**Table 5.9-10:** Justification of the scores (other than cost)\n\n")
    from_calc = json.load(open(os.path.join(H, "score_why.json"), encoding="utf-8"))
    s.append(tab(["Alt.", "Fit", "KVKK", "Usability", "Maintainability", "Time / risk", "Scalability"],
                 [[k] + [f"{M['scores'][k][c]} – {from_calc[k][c]}" for c in ("fit", "kvkk", "use", "maint", "risk", "scal")] for k in keys]))
    rk = M["rank"]
    s.append(f"""

**Result.** Ranking: {' > '.join(f"{k} ({M['totals'][k]:.2f})" for k in rk)}. **A4 – the custom React + Node.js + PostgreSQL system – wins with {M['totals']['A4']:.2f} out of 5.00.**

**Robustness.** With equal weights (simple mean of the seven scores) the result is {', '.join(f"{k} = {M['equal'][k]:.2f}" for k in keys)}; with the weight of workflow fit lowered from 25 % to 15 % (other weights scaled pro rata) it is {', '.join(f"{k} = {M['fit15'][k]:.2f}" for k in keys)}. A4 remains first in both checks, with a margin of {M['totals']['A4'] - M['totals']['A5']:.2f} points over A5 in the base case.

**Final choice and reasons.** A4 is selected because (i) it is the only alternative that implements the transactional faulty-return workflow with automatic assignment exactly as specified (fit score 5); (ii) personal data stays on a university-hosted server (KVKK score 5); (iii) its layered, typed architecture can be extended to more labs and integrations; and (iv) its 5-year TCO of {n0(tr['A4'])} TRY is comparable to A2 and well below A1, while it generates the benefits quantified in section 5.11. A4's weakness is schedule risk (score 3), which is mitigated by building A5 first as iteration 1: the Flask prototype validated the rules, and its code and tests inform A4. A5 itself is rejected as the final system because SQLite's single-writer model and the server-rendered monolith limit concurrency and extensibility (scalability score 2). A1 would be the preferred fallback if the team could not complete A4.

**Technology-level alternatives considered for A4.**

**Table 5.9-11:** Technology choices

""")
    s.append(tab(["Decision", "Alternatives", "Choice", "Reason"], [
        ["Back-end framework", "Express vs NestJS vs Fastify", "Express 5 + TypeScript", "Smallest learning curve for a student team; layering and patterns are implemented explicitly in the domain layer rather than hidden in framework decorators (NestJS); Fastify's performance advantage is irrelevant at tens of users"],
        ["Database", "PostgreSQL vs MySQL vs MongoDB", "PostgreSQL", "Relational integrity, transactions for the faulty-return workflow, partial unique index that prevents double booking, ENUM types and JSONB for audit details; MongoDB's schema flexibility is not needed and its multi-document transactions are less natural; MySQL lacks partial indexes"],
        ["Front-end", "React vs Vue vs Angular", "React 19 + Vite", "Largest ecosystem, hooks and TanStack Query for server state; Angular's full framework is heavier than the scope needs"],
        ["Authentication", "Session cookies vs JWT", "Server-side session cookie (`labcore.sid`, httpOnly) stored in PostgreSQL", "Immediate revocation (deactivating a user), no token storage in browser JavaScript, no refresh-token logic; JWT's statelessness is unnecessary for a single server"],
        ["Deployment", "Docker Compose vs bare-metal install vs PaaS", "Docker Compose on a university server", "Reproducible, no external hosting, keeps data in the university (KVKK)"],
    ]))
    s.append("\n" + refs(["kendall2014", "dennis2015", "kvkk2016"]))
    return "\n".join(s)


# =========================================================================== 5.10
def sec10():
    cba = CB
    pr = P
    s = ["# 5.10 Feasibility Analysis\n"]
    s.append("""## 5.10.1 Operational Feasibility

*Will the system be used, and does it fit how the labs work?* Lab staff already follow the sequence request → approval → hand-over → return → inspection; the system keeps that sequence and enforces it (state machines), so no organisational change is required. Four user groups are affected: students (request and track loans), lab staff (approve, hand over, inspect), technicians (work the assigned tickets) and administrators (users). Role-based screens limit each group to its own tasks (e.g. technicians default to "assigned to me"), which keeps the interface small. Expected resistance is low for staff because the system removes paper logbooks and phone follow-up, and low for students because a request takes one form. A two-hour workshop (cost in section 5.11) and an in-application dashboard cover training. Remaining risks are (i) data entry discipline at the lab desk and (ii) the need to register all devices with asset codes before go-live; both are procedural and are addressed in the roll-out plan.

> **[TEAM INPUT REQUIRED]** Operational feasibility should be supported by the team's own survey and interviews with lab staff (section 5.4): willingness to use the system, current logbook practice and number of loans per week. The figures used in section 5.11 are assumptions until these results are inserted.

**Verdict: feasible.**
""")
    s.append("""
## 5.10.2 Technical Feasibility

*Can the system be built with available technology and skills?* The stack consists of mature, widely documented open-source components: Node.js (≥ 22) with TypeScript, Express 5, PostgreSQL 16, React 19, Vite and Docker. All run on an ordinary university VM (2 vCPU, 4 GB assumed); the expected load of tens of concurrent users and about 4,200 loans per year is trivial for this stack. The team has evidence of technical capability: iteration 1 (Flask/SQLite) implemented the reservation and fault-ticket workflows with automated unit tests before iteration 2 began, validating the business logic and the team's ability to deliver. Skills are covered by the team roles (architecture, backend, frontend, QA, UX). The principal technical risks and mitigations are listed below.

**Table 5.10-1:** Technical risks

""")
    s.append(tab(["Risk", "Likelihood", "Impact", "Mitigation"], [
        ["Concurrent requests for the same device (race condition)", "Medium", "High", "Partial unique index `uq_active_reservation_per_equipment`; unique violation mapped to HTTP 409"],
        ["Inconsistent state if the faulty-return workflow fails half-way", "Medium", "High", "One database transaction (Unit of Work) for reservation, equipment, ticket and audit entry"],
        ["Team unfamiliar with TypeScript/Docker", "Medium", "Medium", "Iteration 1 in a known stack; paired work; typed shared contracts"],
        ["Security weaknesses (injection, broken access control)", "Medium", "High", "Parameterised SQL in repositories, Zod validation, RBAC middleware, rate limiting, bcrypt (cost 12), checklist from OWASP Top 10 [@owasp2021]"],
        ["Schedule slip in iteration 2", "High", "High", "Iteration 1 prototype as fallback; Monte-Carlo schedule analysis in section 5.5.4"],
    ]))
    s.append("\n\n**Verdict: feasible.**\n")
    s.append("""
## 5.10.3 Legal Feasibility

**Personal data processed.** The system processes: full name, e-mail address, student number (students only), role, password hash, loan history (which device, purpose, dates) and the audit log (who did what and when). It does **not** process national identity numbers, photographs, health, biometric or location data, and no special-category data (KVKK Art. 6).

**Legal framework.** Law No. 6698 on the Protection of Personal Data (KVKK) [@kvkk2016] applies to the automated processing of this data. The university is the **data controller**; the project team and the IT department act as processors on its behalf. The following measures show how the design complies; the final legal assessment must be confirmed by the university's data protection officer or legal counsel.

**Table 5.10-2:** KVKK compliance measures

""")
    s.append(tab(["KVKK requirement", "Application in LabCore"], [
        ["Lawfulness and general principles (Art. 4): lawful, fair, accurate, specific, limited and proportionate purpose", "Single purpose: administration of laboratory equipment loans and repairs. Data are not used for any other purpose, profiling or marketing"],
        ["Processing conditions (Art. 5/2)", "Processing is necessary for the university's legitimate interest in managing its property and accountability for loans (Art. 5/2(f)) and for performing the service requested by the student; no consent is relied upon for core processing. To be confirmed by the controller"],
        ["Data minimisation (Art. 4/2(ç))", "Only name, e-mail, student number, role and loan data are stored; no identity number, no address, no phone number"],
        ["Obligation to inform (Art. 10)", "A privacy notice is shown at first login and in the user guide: purpose, legal basis, recipients (lab staff, technicians, administrators), retention and rights"],
        ["Data-subject rights (Art. 11)", "Users can see their own reservations; access, correction and deletion requests are handled through the administrator (UserService) and the audit log shows changes"],
        ["Data security (Art. 12)", "Role-based access control, bcrypt-hashed passwords, httpOnly session cookie, rate-limited login (10 attempts per 15 minutes per IP), helmet security headers, parameterised queries; HTTPS and encrypted disk are required in the university deployment; backups kept on university storage"],
        ["Storage limitation and erasure (Art. 7)", "Proposed retention: loan and ticket history for five years after the loan (equipment accountability, to be aligned with the university's records schedule), then anonymised; accounts of graduated students are deactivated and personal fields anonymised on request"],
        ["Transfer abroad (Art. 9)", "None: the server is hosted by the university in Türkiye; no third-party cloud service or analytics. This is the decisive disadvantage of alternative A1 (vendor cloud)"],
        ["Data Controllers' Registry (VERBİS, Art. 16)", "Registration obligations rest with the university as data controller. The system's data inventory (categories, purposes, recipients, retention, security measures) is documented in this section so that the university can update its VERBİS entry; whether a specific exemption applies is for the university to determine"],
    ]))
    s.append("""

**Intellectual property and licences.** The system uses permissively licensed open-source components: React, Express, Vite, Zod, `pg`, Tailwind CSS and Node.js (MIT-style licences), PostgreSQL (PostgreSQL Licence, similar to BSD/MIT), and Flask in the prototype (BSD-3-Clause). None requires publication of the project's source code or licence fees, and commercial or institutional use is allowed. The licences' copyright notices will be kept in the distribution. The team's own code is student work for the SWE307 course; its ownership and licence for the university will be agreed with the instructor. The seed data are fictitious.

**Verdict: feasible, subject to the university's data protection officer confirming the legal basis and the VERBİS position.**
""")
    s.append(f"""
## 5.10.4 Schedule Feasibility

The project has a fixed window of ten weeks (28 September – 6 December 2026). The PERT analysis in section 5.5.4 gives an expected duration of {pr['TE']:.2f} working days against {pr['deadline_day']} available, with σ = {pr['sigma']:.2f} days. The analytical probability of finishing on time is Φ({pr['z']:.2f}) = {pr['prob'] * 100:.1f} %; the more conservative Monte-Carlo simulation of the full network gives {pr['mc_prob'] * 100:.1f} %. The Gantt plan finishes on {d8(pr['plan_finish'])} (working day {pr['plan_T']}), i.e. at the end of the tenth week, with no float beyond the weekend. The estimate nevertheless depends on part-time availability: the COCOMO comparison in section 5.5.3 shows that the full effort of the model exceeds the team's capacity, so the schedule relies on scope control (the Flask prototype as fallback, a fixed endpoint list, sprint reviews).

**Verdict: feasible only with high schedule risk; the plan has almost no slack (about {pr['prob'] * 100:.0f} % analytical and {pr['mc_prob'] * 100:.0f} % simulated probability of finishing by Fri 4 Dec, with the weekend 5–6 Dec as the only buffer).**

## 5.10.5 Economic Feasibility

Section 5.11 quantifies the economics. In the base case the initial investment is {n0(cba['y0'])} TRY, operating cost is {n0(cba['ops']['total'])} TRY per year and tangible benefits are {n0(cba['ben']['total'])} TRY in Year 1 (Year-1 prices). At a {pc(v('disc'), 0)} nominal discount rate, the five-year **NPV is {n0(cba['npv'])} TRY, ROI {pc(cba['roi'])}**, simple payback {cba['pb']:.2f} years and discounted payback {cba['dpb']:.2f} years. The result is sensitive: a 30 % benefit shortfall yields NPV {n0(cba['scenarios'][1]['npv'])} TRY, and the break-even level is {pc(cba['breakeven_ben'])} of the estimated benefits. Because the development cost consists of student course work and the university has no cash outlay beyond training and operation, the cash view is strongly positive (NPV {n0(cba['scenarios'][4]['npv'])} TRY).

**Verdict: economically feasible on the stated assumptions; to be validated with the survey data.**

## Feasibility Summary

**Table 5.10-3:** Feasibility summary

""")
    s.append(tab(["Dimension", "Key evidence", "Main risk", "Verdict"], [
        ["Operational", "Fits existing workflow; role-based UI; low training need", "Data-entry discipline; asset-code registration", "Feasible"],
        ["Technical", "Mature open-source stack; prototype and tests delivered; modest load", "Concurrency and transaction correctness; team learning curve", "Feasible"],
        ["Legal (KVKK)", "Minimal data, local hosting, RBAC, retention and notice defined; permissive licences", "Controller's confirmation of legal basis and VERBİS position", "Feasible with conditions"],
        ["Schedule", f"TE = {pr['TE']:.1f} d vs {pr['deadline_day']} d; P = {pr['prob'] * 100:.1f} % (analytical), {pr['mc_prob'] * 100:.1f} % (simulated)", "Part-time availability; no slack; merge bias", "Feasible, high risk (little slack)"],
        ["Economic", f"NPV {n0(cba['npv'])} TRY, ROI {pc(cba['roi'])}, payback {cba['pb']:.1f} y", "Benefit assumptions unvalidated; −21 % benefits breaks even", "Feasible on assumptions"],
    ]))
    s.append("\n" + refs(["kvkk2016", "owasp2021"]))
    return "\n".join(s)


# =========================================================================== 5.11
def sec11():
    c = CB
    ben = c["ben"]
    ops = c["ops"]
    s = ["# 5.11 Value and Benefit Analysis\n"]
    s.append("""All amounts are in Turkish lira (TRY). **Every benefit figure is an estimate based on the stated assumptions**; the team's survey and interviews with the labs (section 5.4) will later validate or replace them. All values are computed by `docs/calculations/calculations.py`; a spreadsheet with live formulas (`LabCore_Financials.xlsx`) is provided for what-if analysis.

> **[TEAM INPUT REQUIRED]** Replace the assumed values for loans per week, minutes saved per loan, fleet size and fleet value (Table 5.11-1) with the survey results and re-run the script.

**Table 5.11-1:** Assumptions

""")
    keys = ["rate_dev", "rate_staff", "rate_it", "students", "weeks", "h_week", "contingency", "hw_sw", "train_att", "train_h", "trainers", "train_sessions", "refresh_h",
            "vm", "it_h", "backup", "watt", "kwh_price", "loans_wk", "teach_wk", "min_before", "min_after", "overdue_pct", "chase_before", "chase_after", "fleet_n", "fleet_val",
            "loss_pct", "loss_cut", "fault_pct", "coord_before", "coord_after", "dup_before", "dup_cut", "inv_h", "inv_cut", "infl", "disc"]
    s.append(tab(["Assumption", "Value", "Unit", "Rationale"], [[k, AS[k]["value"], AS[k]["unit"], AS[k]["why"]] for k in keys]))
    s.append(f"""

## 5.11.1 Development and Operating Costs

**Development costs (one-off, Year 0).**

**Table 5.11-2:** Development (initial) costs

""")
    s.append(tab(["Item", "Calculation", "TRY"], [
        ["Development labour", f"{v('students')} students × {v('weeks')} weeks × {v('h_week')} h = {c['dev_h']} h × {v('rate_dev')} TRY/h", n0(c["dev"])],
        ["Contingency", f"{pc(v('contingency'), 0)} × {n0(c['dev'])}", n0(c["cont"])],
        ["Hardware and software", "Open-source stack (MIT / PostgreSQL licences); existing university PCs and server", "0"],
        ["Training of staff", f"{v('train_att')} persons × {v('train_h')} h × {v('rate_staff')} TRY/h", n0(c["train_staff"])],
        ["Training delivery", f"{v('trainers')} trainers × {v('train_sessions')} sessions × {v('train_h')} h × {v('rate_dev')} TRY/h", n0(c["train_tr"])],
        ["**Initial investment (Year 0)**", f"{n0(c['dev'])} + {n0(c['cont'])} + 0 + {n0(c['train_staff'])} + {n0(c['train_tr'])}", f"**{n0(c['y0'])}**"]]))
    s.append(f"""

The student hours are an opportunity-cost valuation (what the work would cost at a junior-developer-equivalent rate); they are not a cash payment by the university.

**Operating costs (per year, Year-1 prices).**

**Table 5.11-3:** Annual operating costs

""")
    s.append(tab(["Item", "Calculation", "TRY per year"], [
        ["Server / VM share", f"{v('vm')} TRY/month × 12", n0(ops["vm"])],
        ["IT maintenance", f"{v('it_h')} h/month × 12 × {v('rate_it')} TRY/h", n0(ops["it"])],
        ["Backup storage", f"{v('backup')} TRY/month × 12", n0(ops["backup"])],
        ["Electricity", f"{v('watt')} W / 1000 × 8,760 h = {ops['kwh']:.0f} kWh × {v('kwh_price')} TRY/kWh", n0(ops["elec"])],
        ["Refresher training", f"{v('train_att')} × {v('refresh_h')} h × {v('rate_staff')} + {v('trainers')} × {v('refresh_h')} h × {v('rate_dev')}", n0(ops["refresh"])],
        ["**Total operating cost, Year 1**", "", f"**{n0(ops['total'])}**"]]))
    s.append(f"""

From Year 2 these costs are escalated by {pc(v('infl'), 0)} per year: cost in year t = {n0(ops['total'])} × (1 + {v('infl')})^(t−1).

## 5.11.2 Tangible and Intangible Benefits

**Tangible benefits (TRY per year, Year-1 prices).** Loans per year = {v('loans_wk')} loans/week × {v('teach_wk')} teaching weeks = **{n0(ben['loans'])}**.

**Table 5.11-4:** Tangible benefits

""")
    s.append(tab(["ID", "Benefit", "Calculation", "TRY per year"], [
        ["B1", "Staff time saved per loan (paper logbook vs system)", f"({v('min_before')} − {v('min_after')}) min × {n0(ben['loans'])} loans = {n0(ben['b1_min'])} min = {ben['b1_min'] / 60:.1f} h × {v('rate_staff')} TRY/h", n0(ben["b1"])],
        ["B2", "Overdue follow-up (automatic overdue flag)", f"{pc(v('overdue_pct'), 0)} × {n0(ben['loans'])} = {ben['cases']:.0f} cases × ({v('chase_before')} − {v('chase_after')}) min = {n0(ben['b2_min'])} min = {ben['b2_min'] / 60:.1f} h × {v('rate_staff')}", n0(ben["b2"])],
        ["B3", "Reduced equipment loss and damage", f"Fleet = {v('fleet_n')} × {n0(v('fleet_val'))} = {n0(ben['fleet'])}; loss = {pc(v('loss_pct'), 0)} × {n0(ben['fleet'])} = {n0(ben['loss'])}; saved = {pc(v('loss_cut'), 0)} × {n0(ben['loss'])}", n0(ben["b3"])],
        ["B4", "Faster repair turnaround, avoided duplicate purchases", f"{v('dup_before')} devices × {pc(v('dup_cut'), 0)} × {n0(v('fleet_val'))} TRY", n0(ben["b4"])],
        ["B5", "Reduced technician coordination time (automatic assignment)", f"{pc(v('fault_pct'), 0)} × {n0(ben['loans'])} = {ben['faults']:.0f} faults × ({v('coord_before')} − {v('coord_after')}) min = {n0(ben['b5_min'])} min = {ben['b5_min'] / 60:.1f} h × {v('rate_staff')}", n0(ben["b5"])],
        ["B6", "Faster stock-take (live status per asset)", f"{v('inv_h')} h × {pc(v('inv_cut'), 0)} × {v('rate_staff')} TRY/h", n0(ben["b6"])],
        ["", "**Total tangible benefit, Year 1**", f"{n0(ben['b1'])} + {n0(ben['b2'])} + {n0(ben['b3'])} + {n0(ben['b4'])} + {n0(ben['b5'])} + {n0(ben['b6'])}", f"**{n0(ben['total'])}**"]]))
    s.append(f"""

Staff-time savings (B1, B2, B5, B6) amount to {n0(ben['b1'] + ben['b2'] + ben['b5'] + ben['b6'])} TRY ({pc((ben['b1'] + ben['b2'] + ben['b5'] + ben['b6']) / ben['total'], 0)} of the total); they are a re-allocation of staff capacity to supervision rather than a cash saving, unless overtime or temporary staff is avoided. B3 and B4 are potential cash savings. From Year 2 the benefits are escalated by {pc(v('infl'), 0)} per year.

**Intangible benefits (not monetised).**

* Transparency and accountability: every state change is in the audit log, which reduces disputes about who held a device.
* Better student experience: remote request, visible availability, no paper forms or queueing.
* Data for decisions: the dashboard reports the most-faulty equipment, informing purchasing and maintenance.
* KVKK-aligned access control and central, secure storage of personal data instead of scattered spreadsheets.
* Fairness through enforced rules (maximum of three loans, overdue block).
* Learning value and portfolio for the team; a base for integration with the university's identity provider.

## 5.11.3 Cost–Benefit Table

Cash flow in year t: benefits = {n0(ben['total'])} × 1.25^(t−1), operating costs = {n0(ops['total'])} × 1.25^(t−1); Year 0 holds the initial investment. Discount factor DF = 1 / (1 + r)^t with r = {pc(v('disc'), 0)}.

**Table 5.11-5:** Cost–benefit table, Years 0–5 (TRY)

""")
    rows = []
    for x in c["rows"]:
        rows.append([int(x["t"]), n0(x["ben"]), n0(x["cost"]), n0(x["net"]), f"{x['df']:.4f}", n0(x["pvb"]), n0(x["pvc"]), n0(x["pvn"]), n0(x["cum"]), n0(x["dcum"])])
    rows.append(["**Total**", f"**{n0(sum(x['ben'] for x in c['rows']))}**", f"**{n0(sum(x['cost'] for x in c['rows']))}**", f"**{n0(sum(x['net'] for x in c['rows']))}**", "", f"**{n0(c['pvb'])}**", f"**{n0(c['pvc'])}**", f"**{n0(c['npv'])}**", "", ""])
    s.append(tab(["Year", "Benefits", "Costs", "Net", "DF", "PV benefits", "PV costs", "PV net", "Cumulative net", "Cumulative PV net"], rows))
    s.append("\n\n## 5.11.4 NPV, ROI and Payback Period\n")
    dfs = "; ".join(f"DF{int(x['t'])} = 1/1.32^{int(x['t'])} = {x['df']:.4f}" for x in c["rows"][1:])
    r1 = c["rows"][1]
    s.append(f"""**Discount rate.** A nominal rate of **{pc(v('disc'), 0)}** is used. Rationale: cash flows are in nominal lira, and Turkish nominal interest rates are high because of high inflation. The central bank policy rate has been far above 25 % in recent years (to be checked against the current published rate); a rate in the low 30s represents the opportunity cost of public funds and is consistent with the {pc(v('infl'), 0)} escalation of wages and prices (the implied real rate is 1.32 / 1.25 − 1 = {(1.32 / 1.25 - 1) * 100:.1f} %). The rate is an assumption and should be compared with the current policy rate when the report is finalised. Sensitivity to 25 % and 40 % is shown below.

**Formulas.**

* PV(year t) = cash flow(t) × DF(t), DF(t) = 1 / (1 + r)^t. {dfs}.
* **NPV** = Σ (benefit_t − cost_t) / (1 + r)^t for t = 0…5.
* **ROI** = (total discounted benefits − total discounted costs) / total discounted costs.
* **Payback** (simple) = (k − 1) + |cumulative net at k − 1| / net cash flow in year k, where k is the first year with positive cumulative net.

**Example substitution (Year 1).** Benefits = {n0(r1['ben'])}; costs = {n0(r1['cost'])}; net = {n0(r1['net'])}; PV net = {n0(r1['net'])} × {r1['df']:.4f} = {n0(r1['pvn'])}.

**NPV** = {' + '.join(f"({n0(x['pvn'])})" if x['pvn'] < 0 else n0(x['pvn']) for x in c['rows'])} = **{n0(c['npv'])} TRY**; equivalently PV of benefits − PV of costs = {n0(c['pvb'])} − {n0(c['pvc'])} = {n0(c['npv'])}.

**ROI** = ({n0(c['pvb'])} − {n0(c['pvc'])}) / {n0(c['pvc'])} = **{pc(c['roi'])}** over five years.

""")
    rows = c["rows"]
    k = next(i for i in range(1, 6) if rows[i]["cum"] >= 0 > rows[i - 1]["cum"])
    kd = next(i for i in range(1, 6) if rows[i]["dcum"] >= 0 > rows[i - 1]["dcum"])
    s.append(f"""**Payback period.**

* Simple: the cumulative net turns positive in Year {k} (from {n0(rows[k - 1]['cum'])} to {n0(rows[k]['cum'])}). Payback = {k - 1} + {n0(-rows[k - 1]['cum'])} / {n0(rows[k]['net'])} = **{c['pb']:.2f} years** (about {c['pb'] * 12:.0f} months).
* Discounted: the cumulative PV net turns positive in Year {kd} (from {n0(rows[kd - 1]['dcum'])} to {n0(rows[kd]['dcum'])}). Payback = {kd - 1} + {n0(-rows[kd - 1]['dcum'])} / {n0(rows[kd]['pvn'])} = **{c['dpb']:.2f} years**.

**Table 5.11-6:** Sensitivity to the discount rate

""")
    s.append(tab(["Discount rate", "PV benefits", "PV costs", "NPV", "ROI", "Discounted payback (years)"],
                 [[pc(x["r"], 0), n0(x["pvb"]), n0(x["pvc"]), n0(x["npv"]), pc(x["roi"]), f"{x['dpb']:.2f}"] for x in c["rate_tab"]]))
    s.append("\n\n**Table 5.11-7:** Scenario sensitivity (r = 32 %)\n\n")
    s.append(tab(["Scenario", "Year-0 cost", "PV benefits", "PV costs", "NPV", "ROI", "Simple payback", "Discounted payback"],
                 [[x["name"], n0(x["y0"]), n0(x["pvb"]), n0(x["pvc"]), n0(x["npv"]), pc(x["roi"]), "> 5 y" if x["pb"] is None else f"{x['pb']:.2f} y", "> 5 y" if x["dpb"] is None else f"{x['dpb']:.2f} y"] for x in c["scenarios"]]))
    sc = c["scenarios"]
    s.append(f"""

**Interpretation.** With benefits reduced by 30 % (Year-1 benefits {n0(ben['total'] * 0.7)} TRY) the NPV becomes {n0(sc[1]['npv'])} TRY: the project does not pay back within five years in discounted terms, and the break-even level is **{pc(c['breakeven_ben'])}** of the estimated benefits (a shortfall of {pc(1 - c['breakeven_ben'])} is tolerable). Without wage and price escalation the project only just breaks even (NPV {n0(sc[2]['npv'])} TRY). If the development were charged at the COCOMO-equivalent effort of {n0(R['cocomo']['inter']['hours'])} h, the project would not be economically justified (NPV {n0(sc[3]['npv'])} TRY) – this shows that the economic case rests on the low cost of student labour and reuse of existing infrastructure; an external contractor could not deliver it at this price. From the university's cash perspective (student hours not charged) the NPV is {n0(sc[4]['npv'])} TRY. The economic case is therefore **positive but not robust**, and should be confirmed with the survey data, particularly the loans per week (B1, B2, B5) and the loss rate (B3).

## 5.11.5 Value Created and for Whom
""")
    s.append(tab(["Stakeholder", "Value created", "Related benefit"], [
        ["Students", "Check availability and request equipment online; transparent decision; fewer delays when devices are faulty (a device under repair is visible, not discovered at the lab door)", "Intangible; indirect B4"],
        ["Lab staff", f"Less paperwork and phone follow-up; automatic overdue list; one-click approve and inspection; live stock status", f"B1 {n0(ben['b1'])}, B2 {n0(ben['b2'])}, B6 {n0(ben['b6'])} TRY/year"],
        ["Technicians", "Tickets arrive automatically with equipment, reporter and issue description; fair, least-loaded distribution of work", f"B5 {n0(ben['b5'])} TRY/year"],
        ["Faculty management and university", "Fewer lost or broken devices, avoided duplicate purchases, audit trail, data on most-faulty equipment for purchasing decisions", f"B3 {n0(ben['b3'])}, B4 {n0(ben['b4'])} TRY/year"],
        ["University IT", "A containerised, documented system that stays on university infrastructure; central KVKK-compliant data handling; modest maintenance load", f"Cost: {n0(ops['it'])} TRY/year IT time, accepted"],
        ["The project team", "Practical experience of the full SDLC, a portfolio system and an estimation case study", "Intangible"]]))
    s.append(f"""

**Summary.** On the stated assumptions the system returns about {pc(c['pvb'] / c['pvc'] - 1, 0)} more discounted benefit than discounted cost over five years (ROI {pc(c['roi'])}, NPV {n0(c['npv'])} TRY, payback {c['pb']:.1f} years simple / {c['dpb']:.1f} years discounted). The main value is operational control of equipment and faster fault handling; the main uncertainty is the validation of the loan volume and loss assumptions.
""")
    s.append("\n" + refs(["boehm1981", "pmi2021", "kvkk2016"]))
    return "\n".join(s)


def main():
    # score justification text for 5.9 (kept in calculations.py)
    import importlib.util
    spec = importlib.util.spec_from_file_location("calc", os.path.join(H, "calculations.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    json.dump(mod.SCORE_WHY, open(os.path.join(H, "score_why.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.makedirs(SEC, exist_ok=True)
    for fn, f in (("05-process-project-management.md", sec05), ("09-alternative-approaches.md", sec09), ("10-feasibility.md", sec10), ("11-value-benefit.md", sec11)):
        open(os.path.join(SEC, fn), "w", encoding="utf-8").write(f() + "\n")
        print("wrote", fn)


if __name__ == "__main__":
    main()
