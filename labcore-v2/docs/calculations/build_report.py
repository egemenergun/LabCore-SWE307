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
        "kvkk2016": "Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.",
        "tcmb2026": "Central Bank of the Republic of Türkiye, \"Press Release on Interest Rates (2026-45),\" Oct. 22, 2026. [Online]. Available: https://www.tcmb.gov.tr/wps/wcm/connect/en/tcmb+en/main+menu/announcements/press+releases/2026/ano2026-45. Accessed: Dec. 1, 2026.",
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

**Cost score from computed 5-year TCO.** The cost criterion is not a guess: TCO = initial cost + annual operating cost × Σ(1+g)^(t−1) for t = 1…5, with escalation g = {pc(v('infl'), 0)}, so the sum is {es:.4f}. Rates are those of section 5.11 (developer {v('rate_dev')} TRY/h, IT {v('rate_it')} TRY/h; SaaS fee {v('saas_usd')} USD/month at {v('fx')} TRY/USD, an assumption). Alternatives A1–A3 do not deliver the full benefits of section 5.11, so the benefit side is covered by the fit criterion rather than netted from cost. The TCO figures do not depend on the benefit inputs; the only input affected by the new fact-finding data is the SaaS plan size (about 160 assets, section 5.11), and the price of 250 USD/month was kept unchanged because it is an assumption, not a vendor quote.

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

**Final choice and reasons.** A4 is selected because (i) it is the only alternative that implements the transactional faulty-return workflow with automatic assignment exactly as specified (fit score 5); (ii) personal data stays on a university-hosted server (KVKK score 5); (iii) its layered, typed architecture can be extended to more labs and integrations; and (iv) its 5-year TCO of {n0(tr['A4'])} TRY is comparable to A2 and well below A1, while it generates the benefits quantified in section 5.11 (modest in cash terms; see the economic verdict in sections 5.10.5 and 5.11). A4's weakness is schedule risk (score 3), which is mitigated by building A5 first as iteration 1: the Flask prototype validated the rules, and its code and tests inform A4. A5 itself is rejected as the final system because SQLite's single-writer model and the server-rendered monolith limit concurrency and extensibility (scalability score 2). A1 would be the preferred fallback if the team could not complete A4.

**Evidence limitation (INT-1, FF-S1).** The lab-staff interview INT-1 reports that the interviewed research laboratory *already* has an online reservation system and that its gap is the missing integration of fault, maintenance and calibration status with reservations; the interviewee would rather see the existing system improved than a second reservation system introduced. A sixth option, **extending the existing reservation system**, was therefore not scored in Table 5.9-8: the team has no information on who owns that system, whether it can be extended or what an extension would cost, and scoring it without evidence would be invented data. If the university can extend it cheaply, that option could beat A4 on cost and schedule risk, which is consistent with the modest economic result of section 5.11. The student survey FF-S1 points the other way for the surveyed students (none of the 27 reported requesting equipment through an online system; Q3), so the existing booking system may not cover all engineering laboratories. This must be clarified with the university before deployment.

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
    sc = cba["scenarios"]
    assert cba["npv"] < 0 and cba["pb"] is None, "5.10 wording assumes a negative base-case NPV"
    s = ["# 5.10 Feasibility Analysis\n"]
    s.append("""## 5.10.1 Operational Feasibility

*Will the system be used, and does it fit how the labs work?* Lab staff already follow the sequence request → approval → hand-over → return → inspection; the system keeps that sequence and enforces it (state machines), so no organisational change is required. Four user groups are affected: students (request and track loans), lab staff (approve, hand over, inspect), technicians (work the assigned tickets) and administrators (users). Role-based screens limit each group to its own tasks (e.g. technicians default to "assigned to me"), which keeps the interface small. Expected resistance is low for staff because the system removes paper logbooks and phone follow-up, and low for students because a request takes one form. A two-hour workshop (cost in section 5.11) and an in-application dashboard cover training. Remaining risks are (i) data entry discipline at the lab desk and (ii) the need to register all devices with asset codes before go-live; both are procedural and are addressed in the roll-out plan.

**Evidence.** The interview INT-1 (lab staff, research laboratory; respondent estimates, not audited records) describes the current process: a loan takes 3–5 minutes, 5–10 loans are processed per week, faults are reported to the supervisor and recorded by hand (device, inventory number, date, description), and the device is taken out of service until repaired. The interviewee states that online reservation already exists and that the missing piece is the link between technical condition and reservations ("other users should be able to see faults in advance"). The student survey FF-S1 (27 consenting students, self-reported, not representative) shows demand for the integrated workflow: 20/27 (74.1 %) found equipment unavailable at least once last semester, 17/27 (63.0 %) received faulty equipment at least once, only 10/26 (38.5 %) of those asked got quick feedback after a breakdown, 17/27 (63.0 %) rated willingness to use online booking 4 or 5 and 17/27 (63.0 %) rated online request-status information 4 or 5. Only 4/27 (14.8 %) put "see whether a device is under repair" among their top three features, so students value availability and booking more than repair visibility. The proposed rules (maximum 3 active loans, maximum loan period 7 days, default 7 days) lie inside or at the edge of the ranges suggested by INT-1 (2–3 devices, 3–7 days). LabCore should be introduced as an integrated extension of existing practice rather than as a replacement of working booking, and the interviewed laboratory is a research laboratory, so its volumes are not proof for the engineering laboratories.

**Verdict: feasible.**
""")
    s.append("""
## 5.10.2 Technical Feasibility

*Can the system be built with available technology and skills?* The stack consists of mature, widely documented open-source components: Node.js (≥ 22) with TypeScript, Express 5, PostgreSQL 16, React 19, Vite and Docker. All run on an ordinary university VM (2 vCPU, 4 GB assumed); the expected load of tens of concurrent users and about @LOANS@ loans per year is trivial for this stack. The team has evidence of technical capability: iteration 1 (Flask/SQLite) implemented the reservation and fault-ticket workflows with automated unit tests before iteration 2 began, validating the business logic and the team's ability to deliver. Skills are covered by the team roles (architecture, backend, frontend, QA, UX). The principal technical risks and mitigations are listed below.

**Table 5.10-1:** Technical risks

""".replace("@LOANS@", n0(CB["ben"]["loans"])))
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
        ["Obligation to inform (Art. 10)", "A privacy notice (purpose, legal basis, recipients (lab staff, technicians, administrators), retention and rights) is to be provided with the user guide and the account hand-over; an in-application notice is future work (section 5.8.5)"],
        ["Data-subject rights (Art. 11)", "Users can see their own reservations; access, correction and deletion requests are handled through the administrator (UserService) and the audit log shows changes"],
        ["Data security (Art. 12)", "Role-based access control, bcrypt-hashed passwords, httpOnly session cookie (`secure` flag configurable through `COOKIE_SECURE`; HTTPS terminates at a reverse proxy in a real deployment), rate-limited login (10 attempts per 15 minutes per IP), helmet security headers, parameterised queries; HTTPS and encrypted disk are required in the university deployment; backups kept on university storage"],
        ["Storage limitation and erasure (Art. 7)", "Proposed retention (Table 5.8-9): loan and ticket history for two academic years after the return, audit log two years, then anonymised or deleted (to be aligned with the university's records schedule); accounts of departed users are deactivated at once and anonymised one year after leaving; the retention job itself is not yet implemented"],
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

Section 5.11 quantifies the economics. The benefit model credits LabCore only for its *incremental* value over the online booking that the interviewed lab already has (integrated return inspection, automatic fault ticket and technician assignment, fewer faulty devices handed out), using the evidence of INT-1 and FF-S1. In the base case the initial investment is {n0(cba['y0'])} TRY, operating cost is {n0(cba['ops']['total'])} TRY per year and the credited tangible benefit is only {n0(cba['ben']['total'])} TRY in Year 1 (Year-1 prices; {n0(cba['ben']['loans'])} loans per year across four labs). At a {pc(v('disc'), 0)} nominal discount rate the five-year **NPV is {n0(cba['npv'])} TRY and ROI {pc(cba['roi'])}**; the project does not pay back within five years (simple or discounted). At the central-bank policy rate of 36 % the NPV is {n0(cba['tcmb36']['npv'])} TRY. The result is not sensitive to moderate changes: even the INT-1 upper bounds give NPV {n0(sc[2]['npv'])} TRY and the break-even needs benefits of {n0(cba['breakeven_ben'] * cba['ben']['total'])} TRY in Year 1, {cba['breakeven_ben']:.0f} times the credited amount. Excluding the opportunity cost of student labour (cash view) the NPV is still {n0(sc[7]['npv'])} TRY. The investment becomes positive only if assumption-only benefits (loss and damage reduction, overdue follow-up, stock-take; no evidence for any of them) are credited *and* the research-laboratory device value of 100,000 TRY per device is applied to all four labs (NPV {n0(sc[9]['npv'])} TRY); with the conservative engineering-lab value it stays negative (NPV {n0(sc[8]['npv'])} TRY).

**Verdict: not economically feasible as a cash-saving investment on the evidence available.** The measurable staff-time benefit is small because the interviewed lab loans only about 7.5 devices per week and already has online booking. The project is justified, if at all, by its intangible value (traceability, fault visibility for students, a single integrated status, learning value for the team) and by the possibility that the university could avoid asset losses that the team could not quantify. This verdict must be stated openly to the reader and confirmed with measured data from the engineering laboratories.

## Feasibility Summary

**Table 5.10-3:** Feasibility summary

""")
    s.append(tab(["Dimension", "Key evidence", "Main risk", "Verdict"], [
        ["Operational", "Fits existing workflow; role-based UI; low training need", "Data-entry discipline; asset-code registration", "Feasible"],
        ["Technical", "Mature open-source stack; prototype and tests delivered; modest load", "Concurrency and transaction correctness; team learning curve", "Feasible"],
        ["Legal (KVKK)", "Minimal data, local hosting, RBAC, retention and notice defined; permissive licences", "Controller's confirmation of legal basis and VERBİS position", "Feasible with conditions"],
        ["Schedule", f"TE = {pr['TE']:.1f} d vs {pr['deadline_day']} d; P = {pr['prob'] * 100:.1f} % (analytical), {pr['mc_prob'] * 100:.1f} % (simulated)", "Part-time availability; no slack; merge bias", "Feasible, high risk (little slack)"],
        ["Economic", f"NPV {n0(cba['npv'])} TRY, ROI {pc(cba['roi'])}, no payback within 5 y (credited benefit {n0(cba['ben']['total'])} TRY/y vs operating cost {n0(cba['ops']['total'])} TRY/y)", "Benefits are small because existing online booking is not credited; loss and overdue benefits have no evidence", "Not feasible on cash benefits alone; intangible value only"],
    ]))
    s.append("\n" + refs(["kvkk2016", "owasp2021"]))
    return "\n".join(s)


# =========================================================================== 5.11
def sec11():
    c = CB
    ben = c["ben"]
    ops = c["ops"]
    s = ["# 5.11 Value and Benefit Analysis\n"]
    sc = c["scenarios"]
    assert c["npv"] < 0 and c["pb"] is None, "5.11 wording assumes a negative base-case NPV"
    s.append("""All amounts are in Turkish lira (TRY). **Every benefit figure is an estimate based on the stated assumptions.** Where real evidence exists it is cited: **INT-1** is the lab-staff interview (one research laboratory; the figures are respondent estimates, not audited records) and **FF-S1** is the student survey (27 consenting students, self-reported, not representative; section 5.4). Midpoints of INT-1 ranges are *scenario inputs*, not measured averages. Assumptions without any evidence are marked **ASSUMPTION** in Table 5.11-1. All values are computed by `docs/calculations/calculations.py`; a spreadsheet with live formulas (`LabCore_Financials.xlsx`) is provided for what-if analysis.

**Scaling and scope.** INT-1 describes one laboratory (7.5 loans/week, 40 devices). The model scales these values to **four labs** (the scope of section 5.2), giving 30 loans/week and 160 devices; the scaling is an assumption. A one-lab scenario (S2) shows the result without scaling.

**Incremental value only.** INT-1 states that the interviewed laboratory already has an online reservation system and that its real gap is that fault, maintenance and calibration status is not integrated with reservations. LabCore is therefore credited only for what a booking system does not already do: return inspection that automatically creates a fault ticket, assigns a technician and restores availability after repair, and fewer faulty devices handed out (FF-S1: 17/27 = 63.0 % of students received faulty equipment at least once). Availability display, borrower records and overdue flags are *not* counted as benefits, and benefits without evidence (loss and damage, overdue follow-up, stock-take) are excluded from the base case and shown only as upside scenarios (Table 5.11-7).

**Table 5.11-1:** Assumptions

""")
    keys = ["rate_dev", "rate_staff", "rate_it", "students", "weeks", "h_week", "contingency", "hw_sw", "train_att", "train_h", "trainers", "train_sessions", "refresh_h",
            "vm", "it_h", "backup", "watt", "kwh_price", "labs", "loans_lab", "loans_wk", "teach_wk", "min_before", "min_after", "saved_if_no_booking", "overdue_pct", "chase_before", "chase_after",
            "fleet_per_lab", "fleet_n", "fleet_val", "fleet_val_int", "loss_pct", "loss_cut", "fault_pct", "coord_before", "coord_after", "reh_share", "reh_min", "inv_h", "inv_cut", "infl", "disc", "fx", "saas_usd"]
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

**Tangible benefits (TRY per year, Year-1 prices).** Loans per year = {v('loans_wk'):g} loans/week (4 labs × {v('loans_lab')} loans/week/lab, INT-1 midpoint) × {v('teach_wk')} teaching weeks = **{n0(ben['loans'])}**. Faulty returns = {pc(v('fault_pct'), 0)} (INT-1: 3–5 %) × {n0(ben['loans'])} = {ben['faults']:.1f} per year.

**Table 5.11-4:** Tangible benefits (potential value and the amount credited in the base case)

""")
    cr = lambda k: n0(ben[k])
    nc = "0 (not credited)"
    s.append(tab(["ID", "Benefit (incremental to existing booking)", "Calculation", "Potential TRY/year", "Credited in base case"], [
        ["B1", "Integrated hand-over and return recording in one screen (INT-1: 4 min per loan today)", f"({v('min_before')} − {v('min_after')}) min × {n0(ben['loans'])} loans = {n0(ben['b1_min'])} min = {ben['b1_min'] / 60:.1f} h × {v('rate_staff')} TRY/h", cr("b1"), cr("b1")],
        ["B2", "Overdue follow-up (ASSUMPTION; existing booking may already flag overdue)", f"{pc(v('overdue_pct'), 0)} × {n0(ben['loans'])} = {ben['cases']:.0f} cases × ({v('chase_before')} − {v('chase_after')}) min = {n0(ben['b2_min'])} min = {ben['b2_min'] / 60:.1f} h × {v('rate_staff')}", cr("b2"), nc],
        ["B3", "Reduced equipment loss and damage (ASSUMPTION; no loss rate known)", f"Fleet = {v('fleet_n')} × {n0(v('fleet_val'))} = {n0(ben['fleet'])}; loss = {pc(v('loss_pct'), 0)} × {n0(ben['fleet'])} = {n0(ben['loss'])}; saved = {pc(v('loss_cut'), 0)} × {n0(ben['loss'])}", cr("b3"), nc],
        ["B4", "Fewer faulty devices handed out (fault status blocks reservations; FF-S1 Q6: 63.0 % received a faulty device)", f"{ben['faults']:.1f} faults × {pc(v('reh_share'), 0)} (ASSUMPTION) = {ben['reh']:.1f} cases × {v('reh_min')} min = {n0(ben['b4_min'])} min = {ben['b4_min'] / 60:.1f} h × {v('rate_staff')}", cr("b4"), cr("b4")],
        ["B5", "Technician coordination time (automatic ticket and assignment)", f"{ben['faults']:.1f} faults × ({v('coord_before')} − {v('coord_after')}) min = {n0(ben['b5_min'])} min = {ben['b5_min'] / 60:.1f} h × {v('rate_staff')}", cr("b5"), cr("b5")],
        ["B6", "Faster stock-take (ASSUMPTION; live status per asset)", f"{v('inv_h')} h × {pc(v('inv_cut'), 0)} × {v('rate_staff')} TRY/h", cr("b6"), nc],
        ["", "**Total, Year 1**", f"Credited: {n0(ben['b1'])} + {n0(ben['b4'])} + {n0(ben['b5'])}", n0(ben["potential"]), f"**{n0(ben['total'])}**"]]))
    hrs = (ben['b1_min'] + ben['b4_min'] + ben['b5_min']) / 60
    s.append(f"""

All credited benefits are staff time ({hrs:.1f} h per year across four labs); they are a re-allocation of staff capacity, not a cash saving. The total is small because INT-1 reports a low volume (7.5 loans per week per lab) and because the existing online booking already provides the largest part of what a booking system can give. The minutes after the change (B1, {v('min_after')} min) and the share of faulty returns that would be re-lent (B4) are assumptions without measurement. From Year 2 the benefits are escalated by {pc(v('infl'), 0)} per year.

**Intangible benefits (not monetised).**

* Visibility of devices under repair: a faulty return blocks further reservations, so students do not discover the fault at the lab door (FF-S1: 63.0 % received faulty equipment; only 38.5 % of those asked received quick feedback after a breakdown; 15.4 % received none).
* Transparency and accountability: every state change is in the audit log, which reduces disputes about who held a device.
* One integrated status for reservation, return inspection and repair, which INT-1 names as the biggest problem of the current setup.
* Data for decisions: the dashboard reports the most-faulty equipment, informing purchasing and maintenance.
* KVKK-aligned access control and central, secure storage of personal data instead of scattered spreadsheets.
* Fairness through enforced rules (maximum of three active loans, maximum loan period of 7 days, overdue block).
* Learning value and portfolio for the team; a base for integration with the university's identity provider.

""")
    s.append(f"""## 5.11.3 Cost–Benefit Table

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
    s.append(f"""**Discount rate.** A nominal rate of **32 %** is used. Rationale: cash flows are in nominal lira, and Turkish nominal interest rates are high because of high inflation. A rate in the low 30s is taken as the opportunity cost of public funds and is consistent with the 25 % escalation of wages and prices (the implied real rate is 1.32 / 1.25 − 1 = 5.6 %). The rate is an assumption, not a published figure. Sensitivity to 25 % and 40 % is shown below.

**Check against the policy rate.** The Central Bank of the Republic of Türkiye lowered its policy rate (the one-week repo auction rate) from 37 % to **36 %** at its Monetary Policy Committee meeting of 22 October 2026, and that rate was still in force on 1 December 2026 [@tcmb2026]. The 32 % used here is below today's policy rate. This is deliberate: the rate is meant to be an average over the five-year horizon, and the policy rate is falling as inflation comes down. Both 32 % and 36 % lie within the 25–40 % sensitivity range. As a direct check, discounting the same cash flows at the current policy rate of 36 % gives PV benefits = {n0(c['tcmb36']['pvb'])} TRY, PV costs = {n0(c['tcmb36']['pvc'])} TRY, **NPV = {n0(c['tcmb36']['npv'])} TRY** and ROI = {n0(c['tcmb36']['npv'])} / {n0(c['tcmb36']['pvc'])} = **{pc(c['tcmb36']['roi'])}**. The investment is therefore not profitable at today's policy rate either; the conclusion does not depend on the discount rate chosen.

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
    assert all(x["cum"] < 0 for x in rows) and all(x["dcum"] < 0 for x in rows)
    s.append(f"""**Payback period.**

* Simple: the cumulative net cash flow is still {n0(rows[5]['cum'])} TRY in Year 5 (it falls every year because the operating cost exceeds the credited benefit): there is **no payback within five years**.
* Discounted: the cumulative PV net is {n0(rows[5]['dcum'])} TRY in Year 5: **no discounted payback within five years**.

**Table 5.11-6:** Sensitivity to the discount rate

""")
    s.append(tab(["Discount rate", "PV benefits", "PV costs", "NPV", "ROI", "Discounted payback (years)"],
                 [[pc(x["r"], 0), n0(x["pvb"]), n0(x["pvc"]), n0(x["npv"]), pc(x["roi"]), "> 5 y" if x["dpb"] is None else f"{x['dpb']:.2f}"] for x in c["rate_tab"]]))
    s.append("\n\n**Table 5.11-7:** Scenario sensitivity (r = 32 %)\n\n")
    s.append(tab(["Scenario", "Year-0 cost", "PV benefits", "PV costs", "NPV", "ROI", "Simple payback", "Discounted payback"],
                 [[x["name"], n0(x["y0"]), n0(x["pvb"]), n0(x["pvc"]), n0(x["npv"]), pc(x["roi"]), "> 5 y" if x["pb"] is None else f"{x['pb']:.2f} y", "> 5 y" if x["dpb"] is None else f"{x['dpb']:.2f} y"] for x in c["scenarios"]]))
    sc = c["scenarios"]
    s.append(f"""

**Interpretation.** The base case is clearly negative: the credited benefit of {n0(ben['total'])} TRY in Year 1 is only {pc(ben['total'] / ops['total'], 0)} of the Year-1 operating cost of {n0(ops['total'])} TRY, so every year adds a loss and the project never pays back. The result does not turn positive in any scenario that is based on evidence: one lab only (S2) gives NPV {n0(sc[1]['npv'])} TRY, the INT-1 upper bounds (S3) {n0(sc[2]['npv'])} TRY, and crediting the full booking benefit as if the engineering labs had no online booking (S7) {n0(sc[6]['npv'])} TRY. Without escalation the NPV is {n0(sc[4]['npv'])} TRY. If the development were charged at the COCOMO-equivalent effort of {n0(R['cocomo']['inter']['hours'])} h (S6), the NPV would be {n0(sc[5]['npv'])} TRY. Even from the university's cash perspective (student hours not charged, S8) the NPV is {n0(sc[7]['npv'])} TRY. Break-even (NPV = 0) requires Year-1 benefits of {n0(c['breakeven_ben'] * ben['total'])} TRY, {c['breakeven_ben']:.1f} times the credited amount (cash view: {n0(c['breakeven_cash'] * ben['total'])} TRY, {c['breakeven_cash']:.1f} times).

The two upside scenarios show where the value would have to come from. If the assumption-only benefits B2, B3 and B6 are also credited (potential {n0(ben['potential'])} TRY per year) with the conservative engineering-lab device value of {n0(v('fleet_val'))} TRY, the NPV is still {n0(sc[8]['npv'])} TRY (S9). Only if, in addition, the research-laboratory device value derived from INT-1 ({n0(v('fleet_val_int'))} TRY per device) is applied to all four labs does the NPV become positive ({n0(sc[9]['npv'])} TRY, simple payback {sc[9]['pb']:.2f} years; S10) – but this rests entirely on a loss rate (4 % of fleet value per year, 35 % reduction) for which the team has **no evidence** and on a device value that INT-1 gives only for a research laboratory. These figures must not be read as an expected result.

**Decision for the report.** Fleet value: the model uses the conservative engineering-lab value of {n0(v('fleet_val'))} TRY per device as its primary figure and shows the INT-1 research-lab value ({n0(v('fleet_val_int'))} TRY = TRY 4 million / 40 devices) as scenario S10, because INT-1 itself warns that its values must not be generalised to engineering laboratories; both values enter only the uncredited benefit B3. The economic case is therefore **negative on measurable, evidence-based benefits**; the project is justified, if at all, by intangible value (section 5.11.2), by its educational purpose and by the possibility of avoided asset losses that the team could not quantify. This conclusion should be confirmed with measured data from the engineering laboratories.

## 5.11.5 Value Created and for Whom

**Table 5.11-8:** Value created for each stakeholder.
""")
    s.append(tab(["Stakeholder", "Value created", "Related benefit"], [
        ["Students", "Check availability and request equipment online; transparent decision; fewer delays when devices are faulty (a device under repair is visible, not discovered at the lab door)", "Intangible (visible repair status, request status); indirect B4"],
        ["Lab staff", "Hand-over and return inspection in one screen; faulty returns recorded once and routed automatically", f"B1 {n0(ben['b1'])}, B4 {n0(ben['b4'])} TRY/year"],
        ["Technicians", "Tickets arrive automatically with equipment, reporter and issue description; fair, least-loaded distribution of work", f"B5 {n0(ben['b5'])} TRY/year"],
        ["Faculty management and university", "Audit trail, one integrated status of reservations and faults, data on most-faulty equipment for purchasing decisions; possible avoided losses (not credited)", f"Not credited (B3 potential {n0(ben['b3'])} TRY/year, no evidence)"],
        ["University IT", "A containerised, documented system that stays on university infrastructure; central KVKK-compliant data handling; modest maintenance load", f"Cost: {n0(ops['it'])} TRY/year IT time, accepted"],
        ["The project team", "Practical experience of the full SDLC, a portfolio system and an estimation case study", "Intangible"]]))
    s.append(f"""

**Summary.** On the evidence of INT-1 and FF-S1, and crediting LabCore only for its incremental value over the existing online booking, the credited benefit is {n0(ben['total'])} TRY in Year 1 against an operating cost of {n0(ops['total'])} TRY and an initial investment of {n0(c['y0'])} TRY. The five-year NPV is **{n0(c['npv'])} TRY** (ROI {pc(c['roi'])}; NPV {n0(c['tcmb36']['npv'])} TRY at 36 %), and there is no simple or discounted payback within five years. The system is **not justified as a cash-saving investment**; its value is intangible (visible fault status for students, one integrated reservation-and-repair record, traceability, learning value) and depends on validating the loss-related benefits that have no evidence yet.
""")
    s.append("\n" + refs(["tcmb2026", "boehm1981", "pmi2021", "kvkk2016"]))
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
