#!/usr/bin/env python3
"""LabCore v2 - project estimation, scheduling, cost-benefit and decision calculations.

Pure Python 3 standard library.  Run:   python3 -I calculations.py
Outputs: console report, output.txt, results.json, CSV files, and the Mermaid sources
wbs.mmd / gantt.mmd / pert-network.mmd in ../diagrams/src/.
Every figure in report sections 5.5, 5.9, 5.10 and 5.11 is produced here
(build_report.py renders the sections from the same values).
Owners: FPA/COCOMO = Berke Gocu with Deniz Caliskan; WBS/PERT/CPM = Deniz Caliskan;
cost-benefit / alternatives = Berke Gocu.
"""
import csv
import datetime as dt
import json
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
DIAG = os.path.normpath(os.path.join(HERE, "..", "diagrams", "src"))
R = {}          # all results (-> results.json)
OUT = []        # console lines (-> output.txt)


def p(*a):
    s = " ".join(str(x) for x in a)
    print(s)
    OUT.append(s)


def hdr(t):
    p("")
    p("=" * 100)
    p(t)
    p("=" * 100)


def m0(x):
    return f"{x:,.0f}"


# ===================================================================================
# a) FUNCTION POINT ANALYSIS (IFPUG CPM 4.3.1)
# ===================================================================================
MATRIX = [["L", "L", "A"], ["L", "A", "H"], ["A", "H", "H"]]   # rows: RET/FTR band, cols: DET band
WEIGHTS = {"ILF": {"L": 7, "A": 10, "H": 15}, "EIF": {"L": 5, "A": 7, "H": 10},
           "EI": {"L": 3, "A": 4, "H": 6}, "EO": {"L": 4, "A": 5, "H": 7},
           "EQ": {"L": 3, "A": 4, "H": 6}}
CXNAME = {"L": "Low", "A": "Average", "H": "High"}


def cx_data(det, ret):      # ILF / EIF
    return MATRIX[0 if ret == 1 else (1 if ret <= 5 else 2)][0 if det <= 19 else (1 if det <= 50 else 2)]


def cx_ei(det, ftr):
    return MATRIX[0 if ftr <= 1 else (1 if ftr == 2 else 2)][0 if det <= 4 else (1 if det <= 15 else 2)]


def cx_eo(det, ftr):        # EO and EQ share the same matrix
    return MATRIX[0 if ftr <= 1 else (1 if ftr <= 3 else 2)][0 if det <= 5 else (1 if det <= 19 else 2)]


# (name, table, DET names, RET)
ILFS = [
    ("Users", "users", "id, full_name, email, password_hash, role, student_no, is_active, created_at", 1),
    ("Equipment", "equipment", "id, asset_code, name, category, lab_location, description, status, created_at, updated_at", 1),
    ("Reservations", "reservations", "id, user_id, equipment_id, purpose, status, due_at, decided_by, decided_at, decision_note, checked_out_at, returned_at, received_by, created_at", 1),
    ("FaultTickets", "fault_tickets", "id, equipment_id, reservation_id, reported_by, assigned_to, issue_description, priority, status, resolution_note, created_at, started_at, resolved_at", 1),
    ("AuditLog", "audit_logs", "id, actor_id, entity, entity_id, action, from_status, to_status, details, created_at", 1),
]
# (id, type, endpoint, function, DET names, FTR names)
TX = [
    ("EI1", "EI", "POST /auth/login", "Log in", "email, password, error message", ["Users"]),
    ("EI2", "EI", "POST /equipment", "Add equipment", "assetCode, name, category, labLocation, description, submit action, duplicate-code error, success message", ["Equipment", "AuditLog"]),
    ("EI3", "EI", "PATCH /equipment/:id", "Edit equipment", "id, name, category, labLocation, description, submit action, error message, success message, assetCode (read-only key)", ["Equipment", "AuditLog"]),
    ("EI4", "EI", "POST /equipment/:id/retire", "Retire equipment", "id, confirmation", ["Equipment", "AuditLog"]),
    ("EI5", "EI", "POST /reservations", "Request reservation (rules C1-C4)", "equipmentId, purpose, dueAt, rule-violation message", ["Reservations", "Equipment", "Users", "AuditLog"]),
    ("EI6", "EI", "POST /reservations/:id/cancel", "Cancel own pending reservation", "id, confirmation", ["Reservations", "Equipment", "AuditLog"]),
    ("EI7", "EI", "POST /reservations/:id/approve", "Approve and hand over", "id, confirmation", ["Reservations", "Equipment", "AuditLog"]),
    ("EI8", "EI", "POST /reservations/:id/reject", "Reject reservation", "id, decision note, confirmation", ["Reservations", "Equipment", "AuditLog"]),
    ("EI9", "EI", "POST /reservations/:id/return", "Return inspection (ok / faulty -> auto ticket + assignment)", "id, condition (ok/faulty), receiving note, issue description, priority, confirmation", ["Reservations", "Equipment", "FaultTickets", "Users", "AuditLog"]),
    ("EI10", "EI", "POST /tickets/:id/assign", "Reassign ticket", "id, technicianId", ["FaultTickets", "Users", "AuditLog"]),
    ("EI11", "EI", "POST /tickets/:id/start", "Start repair", "id, confirmation", ["FaultTickets", "AuditLog"]),
    ("EI12", "EI", "POST /tickets/:id/resolve", "Resolve ticket", "id, resolution note, confirmation", ["FaultTickets", "Equipment", "AuditLog"]),
    ("EI13", "EI", "POST /users", "Create user", "fullName, email, role, studentNo, password, submit action", ["Users", "AuditLog"]),
    ("EI14", "EI", "PATCH /users/:id", "Change role / deactivate user", "id, fullName, role, isActive, submit action", ["Users", "AuditLog"]),
    ("EO1", "EO", "GET /dashboard/stats", "Dashboard KPIs (derived counts, overdue, most-faulty equipment)",
     "total items, available, reserved, checked-out, under-maintenance, retired, pending requests, overdue loans, open tickets, in-progress tickets, resolved tickets, my active loans, my assigned tickets, most-faulty name, most-faulty code, most-faulty fault count, attention-item title, attention-item due date",
     ["Equipment", "Reservations", "FaultTickets", "Users"]),
    ("EQ1", "EQ", "GET /auth/me", "Current user", "id, fullName, email, role, studentNo, isActive", ["Users"]),
    ("EQ2", "EQ", "GET /equipment", "Equipment catalogue (search/filter/page)", "q, status, category, page, pageSize, id, assetCode, name, category, labLocation, status, total", ["Equipment"]),
    ("EQ3", "EQ", "GET /equipment/categories", "Category list", "categories", ["Equipment"]),
    ("EQ4", "EQ", "GET /equipment/:id", "Equipment detail with history",
     "id, assetCode, name, category, labLocation, description, status, createdAt, updatedAt, reservation id, reservation user, reservation status, reservation dueAt, reservation returnedAt, ticket id, ticket status, ticket priority, ticket assignee, ticket createdAt, ticket resolvedAt",
     ["Equipment", "Reservations", "FaultTickets", "Users"]),
    ("EQ5", "EQ", "GET /reservations", "Reservation list (role-filtered)", "status, page, pageSize, id, equipment name, assetCode, user name, status, purpose, createdAt, dueAt, checkedOutAt, returnedAt, overdue flag, total",
     ["Reservations", "Equipment", "Users"]),
    ("EQ6", "EQ", "GET /tickets", "Fault-ticket list", "status, assignedTo, page, id, equipment name, assetCode, priority, status, assignee name, issue description, createdAt, startedAt, resolvedAt, total",
     ["FaultTickets", "Equipment", "Users"]),
    ("EQ7", "EQ", "GET /tickets/:id", "Ticket detail", "id, equipment name, assetCode, reservation id, reporter name, assignee name, issue description, priority, status, resolution note, createdAt, startedAt, resolvedAt",
     ["FaultTickets", "Equipment", "Users"]),
    ("EQ8", "EQ", "GET /users", "User list", "role filter, id, fullName, email, role, studentNo, isActive, createdAt", ["Users"]),
    ("EQ9", "EQ", "GET /audit-logs", "Audit-log viewer", "entity filter, page, id, actor name, entity, entityId, action, fromStatus, toStatus, details, createdAt",
     ["AuditLog", "Users"]),
]
NOT_COUNTED = [
    ("GET /health", "technical liveness probe, no business data (IFPUG excludes non-functional/technical functions)"),
    ("POST /auth/logout", "destroys the session only; session data (user_sessions) is a technical store, not a user-recognised logical file"),
    ("Overdue flagging", "derived inside EQ5 and EO1 (not an additional elementary process)"),
]
EIFS = []   # none - justified in the report


def run_fpa():
    hdr("a) FUNCTION POINT ANALYSIS (IFPUG)")
    rows, tot = [], {"ILF": 0, "EIF": 0, "EI": 0, "EO": 0, "EQ": 0}
    cnt = {"ILF": {"L": 0, "A": 0, "H": 0}, "EI": {"L": 0, "A": 0, "H": 0}, "EO": {"L": 0, "A": 0, "H": 0},
           "EQ": {"L": 0, "A": 0, "H": 0}}
    p("ILF (internal logical files): type, DET list count, RET, complexity, weight")
    ilf_rows = []
    for i, (n, t, dets, ret) in enumerate(ILFS, 1):
        det = len([d for d in dets.split(",") if d.strip()])
        c = cx_data(det, ret)
        w = WEIGHTS["ILF"][c]
        tot["ILF"] += w
        cnt["ILF"][c] += 1
        ilf_rows.append({"id": f"ILF{i}", "name": n, "table": t, "dets": dets, "det": det, "ret": ret, "cx": c, "w": w})
        p(f"  ILF{i} {n:13s} table={t:14s} DET={det:2d} RET={ret} -> {CXNAME[c]:8s} = {w}")
    p("EIF (external interface files): none")
    p("  Justification: authentication is local (bcrypt hash in Users); no university directory, ERP or"
      " third-party API is read. An IdP / student-information-system link is a future extension and would add 1 EIF (5 FP, low).")
    tx_rows = []
    for (tid, typ, ep, fn, dets, ftrs) in TX:
        det = len([d for d in dets.split(",") if d.strip()])
        ftr = len(ftrs)
        c = cx_ei(det, ftr) if typ == "EI" else cx_eo(det, ftr)
        w = WEIGHTS[typ][c]
        tot[typ] += w
        cnt[typ][c] += 1
        tx_rows.append({"id": tid, "type": typ, "endpoint": ep, "function": fn, "det": det, "ftr": ftr,
                        "ftrs": ", ".join(ftrs), "dets": dets, "cx": c, "w": w})
        p(f"  {tid:5s} {typ} {ep:32s} DET={det:2d} FTR={ftr} ({', '.join(ftrs)}) -> {CXNAME[c]:8s} = {w}")
    p("Functions not counted:")
    for a, b in NOT_COUNTED:
        p(f"  {a}: {b}")
    ufp = sum(tot.values())
    p("Totals by type:  " + ", ".join(f"{k}={v}" for k, v in tot.items()))
    summ = []
    for typ in ("ILF", "EIF", "EI", "EO", "EQ"):
        if typ == "EIF":
            summ.append({"type": "EIF", "L": 0, "A": 0, "H": 0, "fp": 0})
            continue
        c = cnt[typ]
        fp = sum(c[k] * WEIGHTS[typ][k] for k in "LAH")
        summ.append({"type": typ, "L": c["L"], "A": c["A"], "H": c["H"], "fp": fp})
        p(f"  {typ}: {c['L']} low x {WEIGHTS[typ]['L']} + {c['A']} avg x {WEIGHTS[typ]['A']} + {c['H']} high x {WEIGHTS[typ]['H']} = {fp}")
    p(f"UFP = {' + '.join(str(tot[k]) for k in tot)} = {ufp}")

    GSC = [
        ("Data communications", 4, "Browser-to-server HTTP/JSON API over TCP/IP; session cookie; rate limiting."),
        ("Distributed data processing", 1, "Single server and single database; only the SPA runs on the client."),
        ("Performance", 2, "Response time matters but load is low (tens of users); pagination only."),
        ("Heavily used configuration", 1, "Runs locally in Docker on one machine; no hardware constraints."),
        ("Transaction rate", 2, "About 30 loans/week across four labs (INT-1 midpoint 7.5 per lab x 4), no peak-load requirement."),
        ("Online data entry", 5, "All inputs are entered online through forms and dialogs."),
        ("End-user efficiency", 4, "Role-specific dashboard, filters, tabs and one-click approve/return dialogs."),
        ("Online update", 4, "All five ILFs are updated online, with transactional integrity for the faulty-return workflow."),
        ("Complex processing", 3, "Decision table C1-C4, two state machines, least-loaded technician assignment, audit logging."),
        ("Reusability", 2, "Shared Zod/DTO package and layered code reusable, but not designed as a library."),
        ("Installation ease", 3, "docker compose up plus a migration/seed script; no installer needed."),
        ("Operational ease", 3, "Health endpoint, structured logs, automatic migrations; backup is manual."),
        ("Multiple sites", 2, "Four labs on one campus share one instance; no multi-organisation support."),
        ("Facilitate change", 3, "Layered architecture, typed contracts and tests ease change; no admin-configurable rules."),
    ]
    tdi = sum(g[1] for g in GSC)
    vaf = 0.65 + 0.01 * tdi
    afp = ufp * vaf
    p("General System Characteristics (0-5):")
    for i, (n, s, j) in enumerate(GSC, 1):
        p(f"  GSC{i:<2d} {n:30s} {s}  - {j}")
    p(f"TDI = {' + '.join(str(g[1]) for g in GSC)} = {tdi}")
    p(f"VAF = 0.65 + 0.01 x TDI = 0.65 + 0.01 x {tdi} = {vaf:.2f}")
    p(f"AFP = UFP x VAF = {ufp} x {vaf:.2f} = {afp:.2f}")
    R["fpa"] = {"ilf": ilf_rows, "tx": tx_rows, "summary": summ, "totals": tot, "ufp": ufp,
                "gsc": [{"n": a, "score": b, "why": c} for a, b, c in GSC], "tdi": tdi, "vaf": round(vaf, 4),
                "afp": round(afp, 4), "not_counted": NOT_COUNTED}
    return ufp, tdi, vaf, afp


# ===================================================================================
# b) LOC conversion, c) COCOMO
# ===================================================================================
LOC_PER_FP = 50
DRIVERS = [   # code, name, group, scale {VL,L,N,H,VH,XH}, chosen, justification
    ("RELY", "Required software reliability", "Product", {"VL": .75, "L": .88, "N": 1.00, "H": 1.15, "VH": 1.40}, "N",
     "Loss of a loan record is an inconvenience, not a safety or financial risk; audit log and backups give moderate protection."),
    ("DATA", "Database size", "Product", {"L": .94, "N": 1.00, "H": 1.08, "VH": 1.16}, "L",
     "A few hundred devices and a few thousand loans per year: database bytes per LOC is small."),
    ("CPLX", "Product complexity", "Product", {"VL": .70, "L": .85, "N": 1.00, "H": 1.15, "VH": 1.30, "XH": 1.65}, "N",
     "CRUD plus two state machines and a transactional workflow; no numerical or real-time processing."),
    ("TIME", "Execution time constraint", "Computer", {"N": 1.00, "H": 1.11, "VH": 1.30, "XH": 1.66}, "N",
     "Less than 50 % of CPU time used on a small web workload."),
    ("STOR", "Main storage constraint", "Computer", {"N": 1.00, "H": 1.06, "VH": 1.21, "XH": 1.56}, "N",
     "Standard VM/Docker container, no memory constraint."),
    ("VIRT", "Virtual machine volatility", "Computer", {"L": .87, "N": 1.00, "H": 1.15, "VH": 1.30}, "N",
     "Node.js, PostgreSQL and React release major versions about once a year."),
    ("TURN", "Computer turnaround time", "Computer", {"L": .87, "N": 1.00, "H": 1.07, "VH": 1.15}, "L",
     "Interactive development with hot reload and local containers; feedback in seconds."),
    ("ACAP", "Analyst capability", "Personnel", {"VL": 1.46, "L": 1.19, "N": 1.00, "H": .86, "VH": .71}, "L",
     "Student analysts, first full analysis project (below the 35th percentile of professional analysts)."),
    ("AEXP", "Applications experience", "Personnel", {"VL": 1.29, "L": 1.13, "N": 1.00, "H": .91, "VH": .82}, "L",
     "Team knows lab loans as users, but has under one year building inventory systems."),
    ("PCAP", "Programmer capability", "Personnel", {"VL": 1.42, "L": 1.17, "N": 1.00, "H": .86, "VH": .70}, "N",
     "Mixed ability; several members have prior course projects in web development."),
    ("VEXP", "Virtual machine experience", "Personnel", {"VL": 1.21, "L": 1.10, "N": 1.00, "H": .90}, "L",
     "Docker, PostgreSQL and Express are new to most members (under one year)."),
    ("LEXP", "Programming language experience", "Personnel", {"VL": 1.14, "L": 1.07, "N": 1.00, "H": .95}, "L",
     "TypeScript (strict) and Python are known from courses, but less than one year of practice."),
    ("MODP", "Modern programming practices", "Project", {"VL": 1.24, "L": 1.10, "N": 1.00, "H": .91, "VH": .82}, "H",
     "Git branches, typed contracts, layered design, automated tests and code review are used."),
    ("TOOL", "Use of software tools", "Project", {"VL": 1.24, "L": 1.10, "N": 1.00, "H": .91, "VH": .83}, "H",
     "Integrated tooling: TypeScript, Vite, Vitest, Docker, GitHub, linters."),
    ("SCED", "Required development schedule", "Project", {"VL": 1.23, "L": 1.08, "N": 1.00, "H": 1.04, "VH": 1.10}, "VL",
     "Ten calendar weeks against a nominal duration of several months; the model's maximum compression rating."),
]
LVL = {"VL": "Very low", "L": "Low", "N": "Nominal", "H": "High", "VH": "Very high", "XH": "Extra high"}
HOURS_PM = 152
STUDENTS, WEEKS, H_WEEK = 8, 10, 10


def run_cocomo(afp):
    hdr("b) LOC CONVERSION and c) COCOMO")
    kloc = afp * LOC_PER_FP / 1000
    p(f"LOC/FP factor (TypeScript/JavaScript, backfiring) = {LOC_PER_FP}  [QSM-style range 47-53; mid-point rounded to 50]")
    p("  Assumption: counts new, hand-written application code (apps/api, apps/web, packages/shared) without tests,")
    p("  configuration, SQL migrations or generated code.")
    p(f"LOC = AFP x factor = {afp:.2f} x {LOC_PER_FP} = {afp * LOC_PER_FP:.0f} LOC")
    p(f"KLOC = {afp * LOC_PER_FP:.0f} / 1000 = {kloc:.3f}")
    # Basic
    pw = kloc ** 1.05
    eb = 2.4 * pw
    db = 2.5 * eb ** 0.38
    pb = eb / db
    p("")
    p("Basic COCOMO, organic mode (E = 2.4 KLOC^1.05, D = 2.5 E^0.38, P = E / D)")
    p(f"  KLOC^1.05 = {kloc:.3f}^1.05 = {pw:.4f}")
    p(f"  E = 2.4 x {pw:.4f} = {eb:.2f} person-months")
    p(f"  E^0.38 = {eb:.2f}^0.38 = {eb ** 0.38:.4f}")
    p(f"  D = 2.5 x {eb ** 0.38:.4f} = {db:.2f} months")
    p(f"  P = {eb:.2f} / {db:.2f} = {pb:.2f} full-time staff")
    # Intermediate
    eaf = 1.0
    drv = []
    p("")
    p("Intermediate COCOMO, organic (a = 3.2, b = 1.05; c = 2.5, d = 0.38): cost drivers")
    for code, name, grp, scale, ch, why in DRIVERS:
        eaf *= scale[ch]
        drv.append({"code": code, "name": name, "group": grp, "rating": LVL[ch], "mult": scale[ch],
                    "scale": {LVL[k]: v for k, v in scale.items()}, "why": why, "running": round(eaf, 4)})
        p(f"  {code:5s} {name:34s} {LVL[ch]:9s} {scale[ch]:.2f}  running product = {eaf:.4f}")
    p("EAF = " + " x ".join(f"{d['mult']:.2f}" for d in drv) + f" = {eaf:.4f}")
    enom = 3.2 * pw
    ei = enom * eaf
    di = 2.5 * ei ** 0.38
    pi_ = ei / di
    p(f"E_nominal = 3.2 x {pw:.4f} = {enom:.2f} person-months")
    p(f"E = E_nominal x EAF = {enom:.2f} x {eaf:.4f} = {ei:.2f} person-months")
    p(f"E^0.38 = {ei:.2f}^0.38 = {ei ** 0.38:.4f}")
    p(f"D = 2.5 x {ei ** 0.38:.4f} = {di:.2f} months")
    p(f"P = {ei:.2f} / {di:.2f} = {pi_:.2f} full-time staff")
    # interpretation
    cap_h = STUDENTS * WEEKS * H_WEEK
    cap_pm = cap_h / HOURS_PM
    hb, hi = eb * HOURS_PM, ei * HOURS_PM
    p("")
    p("Interpretation: student part-time capacity vs model person-months")
    p(f"  Team capacity = {STUDENTS} students x {WEEKS} weeks x {H_WEEK} h/week = {cap_h} h = {cap_h}/{HOURS_PM} = {cap_pm:.2f} person-months")
    p(f"  Basic E in hours = {eb:.2f} x {HOURS_PM} = {hb:.0f} h  -> {hb / cap_h:.2f} x team capacity")
    p(f"  Intermediate E in hours = {ei:.2f} x {HOURS_PM} = {hi:.0f} h  -> {hi / cap_h:.2f} x team capacity")
    weeks_needed = hi / (STUDENTS * H_WEEK)
    p(f"  At {STUDENTS * H_WEEK} team-hours/week the intermediate effort would take {hi:.0f}/{STUDENTS * H_WEEK} = {weeks_needed:.1f} weeks")
    R["cocomo"] = {"loc_per_fp": LOC_PER_FP, "loc": round(afp * LOC_PER_FP), "kloc": round(kloc, 4),
                   "kloc_pow": round(pw, 4),
                   "basic": {"E": round(eb, 3), "D": round(db, 3), "P": round(pb, 3), "E_pow": round(eb ** .38, 4), "hours": round(hb)},
                   "inter": {"EAF": round(eaf, 4), "E_nom": round(enom, 3), "E": round(ei, 3), "D": round(di, 3), "P": round(pi_, 3),
                             "E_pow": round(ei ** .38, 4), "hours": round(hi)},
                   "drivers": drv, "capacity_h": cap_h, "capacity_pm": round(cap_pm, 3), "hours_per_pm": HOURS_PM,
                   "weeks_needed": round(weeks_needed, 1), "ratio_basic": round(hb / cap_h, 2), "ratio_inter": round(hi / cap_h, 2)}
    return kloc, ei, hi


# ===================================================================================
# d) WBS / PERT / CPM
# ===================================================================================
PHASES = {1: "Initiation", 2: "Analysis", 3: "Design", 4: "Implementation iteration 1 (Flask prototype)",
          5: "Implementation iteration 2 (React / Node / PostgreSQL)", 6: "Testing", 7: "Documentation and presentation"}
PHASE_SHORT = {1: "Initiation", 2: "Analysis", 3: "Design", 4: "Iteration 1 - Flask prototype",
               5: "Iteration 2 - React/Node/PostgreSQL", 6: "Testing", 7: "Documentation & presentation"}
# id, name, short, owner, preds, o, m, p
WP = [
    ("1.1", "Project charter, scope statement and team organisation", "Charter & scope", "Deniz Çalışkan", [], 1, 2, 3),
    ("1.2", "Project plan, WBS and risk register", "Plan, WBS, risks", "Deniz Çalışkan", ["1.1"], 1, 2, 3),
    ("1.3", "Stakeholder interviews and survey design", "Interviews & survey", "Kerem Albayrak", ["1.1"], 4, 5, 7),
    ("2.1", "Requirements specification and user stories", "Requirements", "Kerem Albayrak", ["1.3"], 4, 5, 7),
    ("2.2", "Use-case, activity and DFD models", "Use case, activity, DFD", "Ertuğrul Doğan", ["2.1"], 2, 3, 5),
    ("2.3", "Decision table and business rules", "Decision table", "Berke Göçü", ["2.1"], 4, 5, 7),
    ("2.4", "Effort estimation (FPA, COCOMO) and feasibility baseline", "FPA, COCOMO", "Berke Göçü", ["2.1", "1.2"], 2, 3, 5),
    ("3.1", "Architecture and technology-stack decision", "Architecture decision", "Muhammet Aytaç İpekel", ["2.2", "2.3"], 2, 3, 5),
    ("3.2", "Database design (ER model and schema)", "Database design", "Egemen Efe Ergün", ["3.1"], 2, 3, 4),
    ("3.3", "API contract, class and sequence design", "API, class, sequence", "Muhammet Aytaç İpekel", ["3.1"], 3, 4, 6),
    ("3.4", "UI wireframes and design system", "Wireframes & UI kit", "Ertuğrul Doğan", ["2.2"], 3, 4, 6),
    ("4.1", "SQLite schema and seed data", "SQLite schema, seed", "Egemen Efe Ergün", ["2.3"], 3, 4, 5),
    ("4.2", "Flask UI, RBAC login and reservation workflow", "Flask UI, RBAC, reservations", "Emin İbrahimoğlu", ["4.1"], 9, 11, 14),
    ("4.3", "Automated fault-ticket workflow, unit tests and prototype review", "Fault workflow, tests", "Egemen Efe Ergün", ["4.2"], 4, 5, 7),
    ("5.1", "Monorepo, shared Zod contracts, Docker and CI set-up", "Monorepo, Docker, CI", "Muhammet Aytaç İpekel", ["3.2", "3.3", "4.3"], 1, 1, 1),
    ("5.2", "PostgreSQL migrations, repositories and seed", "Postgres, repositories", "Egemen Efe Ergün", ["5.1"], 1, 2, 3),
    ("5.3", "Domain layer (state machines, eligibility, observer, strategy)", "Domain layer", "Muhammet Aytaç İpekel", ["5.1"], 2, 2, 3),
    ("5.4", "Services, REST API routes, authentication and RBAC", "Services & REST API", "Egemen Efe Ergün", ["5.2", "5.3", "4.3"], 2, 3, 4),
    ("5.5", "React SPA (pages, forms, data fetching)", "React SPA", "Emin İbrahimoğlu", ["5.1", "3.4"], 3, 4, 6),
    ("5.6", "Front-end/back-end integration and role-based UX polish", "Integration & UX", "Emin İbrahimoğlu", ["5.4", "5.5"], 1, 1, 2),
    ("6.1", "Test plan and test cases", "Test plan", "İlyas Güney", ["3.3"], 1, 2, 3),
    ("6.2", "API integration tests (Vitest, Supertest)", "API integration tests", "İlyas Güney", ["5.4", "6.1"], 1, 2, 3),
    ("6.3", "End-to-end / acceptance tests and defect fixing", "E2E, UAT, fixes", "İlyas Güney", ["5.6", "6.2"], 1, 2, 2),
    ("7.1", "Report drafting: analysis, design and architecture sections", "Report - analysis & design", "Deniz Çalışkan", ["3.3", "2.4"], 6, 8, 10),
    ("7.2", "Cost, feasibility, alternatives and value sections", "Report - cost & value", "Berke Göçü", ["2.4", "3.1"], 3, 4, 6),
    ("7.3", "Implementation and testing chapter with screenshots", "Report - implementation", "Emin İbrahimoğlu", ["6.3"], 1, 1, 1),
    ("7.4", "Report assembly, proof-reading and submission", "Assembly & submission", "Deniz Çalışkan", ["7.1", "7.2", "7.3"], 1, 1, 1),
    ("7.5", "Presentation slides, demo video and rehearsal", "Slides & demo", "Ertuğrul Doğan", ["6.3"], 1, 2, 3),
]
START = dt.date(2026, 9, 28)
DEADLINE_DAY = 50          # 28 Sep .. Fri 4 Dec = 10 working weeks; Sat/Sun 5-6 Dec = unplanned buffer
DEADLINE_DATE = dt.date(2026, 12, 6)


def wd_date(i):
    """Date of the start of working day index i (0 = Mon 28 Sep 2026)."""
    w, r = divmod(i, 5)
    return START + dt.timedelta(days=7 * w + r)


def fmt(d):
    return d.strftime("%a %d %b")


def run_pert():
    hdr("d) WBS, PERT and CRITICAL PATH METHOD (working days, Mon-Fri)")
    ids = [w[0] for w in WP]
    info = {}
    p("PERT: te = (o + 4m + p)/6 ; variance = ((p - o)/6)^2")
    for (i, n, sh, ow, pr, o, m, pe) in WP:
        te = (o + 4 * m + pe) / 6
        var = ((pe - o) / 6) ** 2
        info[i] = dict(id=i, name=n, short=sh, owner=ow, preds=pr, o=o, m=m, p=pe, te=te, var=var)
        p(f"  {i} {n[:58]:58s} o={o} m={m} p={pe}  te=({o}+4x{m}+{pe})/6={te:.2f}  var=(({pe}-{o})/6)^2={var:.3f}  pred={','.join(pr) or '-'}  [{ow}]")
    # forward pass (list order is topological)
    for i in ids:
        d = info[i]
        d["ES"] = max([info[q]["EF"] for q in d["preds"]], default=0.0)
        d["EF"] = d["ES"] + d["te"]
    T = max(info[i]["EF"] for i in ids)
    succ = {i: [j for j in ids if i in info[j]["preds"]] for i in ids}
    for i in reversed(ids):
        d = info[i]
        d["LF"] = min([info[s]["LS"] for s in succ[i]], default=T)
        d["LS"] = d["LF"] - d["te"]
        d["slack"] = d["LS"] - d["ES"]
        d["crit"] = abs(d["slack"]) < 1e-9
    p("")
    p("Forward / backward pass (ES = max EF of predecessors; EF = ES + te; LF = min LS of successors; LS = LF - te; slack = LS - ES)")
    p(f"  {'ID':4s} {'te':>6s} {'ES':>6s} {'EF':>6s} {'LS':>6s} {'LF':>6s} {'slack':>6s}  crit")
    for i in ids:
        d = info[i]
        p(f"  {i:4s} {d['te']:6.2f} {d['ES']:6.2f} {d['EF']:6.2f} {d['LS']:6.2f} {d['LF']:6.2f} {d['slack']:6.2f}  {'*' if d['crit'] else ''}")
    crit = [i for i in ids if info[i]["crit"]]
    # order critical path by ES
    crit.sort(key=lambda i: info[i]["ES"])
    all_crit = list(crit)
    # trace ONE critical path backwards from the last activity (ties: first predecessor in WBS order)
    cur = [i for i in crit if abs(info[i]["EF"] - T) < 1e-9][-1]
    chain = [cur]
    while info[cur]["preds"]:
        cands = [q for q in info[cur]["preds"] if info[q]["crit"] and abs(info[q]["EF"] - info[cur]["ES"]) < 1e-9]
        cur = sorted(cands)[0]
        chain.append(cur)
    crit = chain[::-1]
    parallel = [i for i in all_crit if i not in crit]
    var_cp = sum(info[i]["var"] for i in crit)
    sd = math.sqrt(var_cp)
    z = (DEADLINE_DAY - T) / sd
    prob = 0.5 * (1 + math.erf(z / math.sqrt(2)))
    p("")
    p("Critical path: " + " -> ".join(crit))
    p("Parallel zero-slack activities (tie, not added to the path variance): " + (", ".join(parallel) or "none"))
    p(f"Expected project duration TE = {T:.2f} working days (EF of last activity)")
    p("Path te sum check: " + " + ".join(f"{info[i]['te']:.2f}" for i in crit) + f" = {sum(info[i]['te'] for i in crit):.2f}")
    p("Path variance = " + " + ".join(f"{info[i]['var']:.3f}" for i in crit) + f" = {var_cp:.3f}")
    p(f"sigma = sqrt({var_cp:.3f}) = {sd:.3f} days")
    p(f"Deadline: Fri 4 Dec 2026 = working day {DEADLINE_DAY} (Sat/Sun 5-6 Dec form an extra unplanned buffer before Sun 6 Dec 23:59)")
    p(f"Z = (D - TE)/sigma = ({DEADLINE_DAY} - {T:.2f}) / {sd:.3f} = {z:.2f}")
    p(f"P(T <= {DEADLINE_DAY}) = Phi({z:.2f}) = {prob * 100:.2f} %")
    # near-critical
    near = sorted([i for i in ids if not info[i]["crit"] and info[i]["slack"] < 3], key=lambda i: info[i]["slack"])
    p("Near-critical activities (slack < 3 days): " + ", ".join(f"{i} ({info[i]['slack']:.2f})" for i in near))
    # Monte-Carlo (merge bias check)
    rnd = random.Random(307)
    N = 20000
    ok = 0
    tot_t = 0.0
    for _ in range(N):
        ef = {}
        for i in ids:
            d = info[i]
            dur = rnd.triangular(d["o"], d["p"], d["m"])
            es = max([ef[q] for q in d["preds"]], default=0.0)
            ef[i] = es + dur
        mk = max(ef.values())
        tot_t += mk
        ok += mk <= DEADLINE_DAY
    mc_mean, mc_p = tot_t / N, ok / N
    p(f"Monte-Carlo cross-check (triangular o/m/p, seed 307, {N} runs): mean duration = {mc_mean:.2f} d, P(T <= {DEADLINE_DAY}) = {mc_p * 100:.1f} %")
    # integer plan for Gantt
    plan = {}
    for i in ids:
        d = info[i]
        es = int(math.floor(d["ES"] + 0.5))
        ef = max(es + 1, int(math.floor(d["EF"] + 0.5)))
        plan[i] = dict(dur=ef - es, es=es, ef=ef)
    plan_T = max(v["ef"] for v in plan.values())
    p("")
    p(f"Gantt plan: CPM start and finish rounded to whole working days; planned finish = working day {plan_T} = end of {fmt(wd_date(plan_T - 1))}")
    p(f"  {'ID':4s} {'dur':>3s} {'start':>11s} {'end':>11s}")
    for i in ids:
        v = plan[i]
        v["start"] = wd_date(v["es"])
        v["end"] = wd_date(v["ef"] - 1)
        p(f"  {i:4s} {v['dur']:3d} {fmt(v['start']):>11s} {fmt(v['end']):>11s}")
    R["pert"] = {"activities": [{k: (round(v, 4) if isinstance(v, float) else v) for k, v in info[i].items()} for i in ids],
                 "critical_path": crit, "parallel_critical": parallel, "all_zero_slack": all_crit, "TE": round(T, 4), "variance": round(var_cp, 4), "sigma": round(sd, 4),
                 "deadline_day": DEADLINE_DAY, "z": round(z, 4), "prob": round(prob, 6),
                 "near_critical": near, "mc_mean": round(mc_mean, 3), "mc_prob": round(mc_p, 4),
                 "plan": {i: {"dur": plan[i]["dur"], "es": plan[i]["es"], "ef": plan[i]["ef"],
                              "start": plan[i]["start"].isoformat(), "end": plan[i]["end"].isoformat()} for i in ids},
                 "plan_T": plan_T, "plan_finish": wd_date(plan_T - 1).isoformat()}
    R["_info"], R["_plan"], R["_crit"] = info, plan, crit
    write_diagrams(info, plan, crit, T)
    return T, sd, z, prob


def write_diagrams(info, plan, crit, T):
    # ---- WBS (flowchart tree) ----
    L = ["%% Generated by docs/calculations/calculations.py", "flowchart TB", "  ROOT([LabCore v2 - Smart Lab Equipment Checkout and Fault Management])"]
    for ph in PHASES:
        L.append(f"  P{ph}[\"{ph}. {PHASE_SHORT[ph]}\"]")
        L.append(f"  ROOT --> P{ph}")
        prev = f"P{ph}"
        for (i, n, sh, ow, pr, o, m, pe) in WP:
            if i.startswith(f"{ph}."):
                L.append(f"  W{i.replace('.', '_')}[\"{i} {sh}<br/><i>{ow.split()[0]}</i>\"]")
                L.append(f"  {prev} {'-->' if prev == 'P' + str(ph) else '~~~'} W{i.replace('.', '_')}")
                prev = f"W{i.replace('.', '_')}"
    L += ["  classDef root fill:#1e3a5f,color:#fff,stroke:#1e3a5f,font-weight:bold;",
          "  classDef phase fill:#dbeafe,stroke:#1e3a5f,color:#111,font-weight:bold;",
          "  classDef wp fill:#fff,stroke:#64748b,color:#111;",
          "  class ROOT root;", "  class " + ",".join(f"P{p_}" for p_ in PHASES) + " phase;",
          "  class " + ",".join(f"W{w[0].replace('.', '_')}" for w in WP) + " wp;"]
    open(os.path.join(DIAG, "wbs.mmd"), "w").write("\n".join(L) + "\n")
    # ---- Gantt ----
    G = ["%% Generated by docs/calculations/calculations.py", "gantt",
         "  dateFormat YYYY-MM-DD", "  axisFormat %d %b", "  excludes weekends", "  todayMarker off",
         "  title LabCore v2 - project schedule (critical tasks in red; CPM start and finish rounded to whole working days)"]
    for ph in PHASES:
        G.append(f"  section {ph}. {PHASE_SHORT[ph]}")
        for (i, n, sh, ow, pr, o, m, pe) in WP:
            if i.startswith(f"{ph}."):
                v = plan[i]
                tag = "crit, " if i in crit else ""
                G.append(f"  {i} {sh} ({ow.split()[0]}) :{tag}t{i.replace('.', '_')}, {v['start'].isoformat()}, {v['dur']}d")
    G.append("  section Milestones")
    ms = [("M1 Requirements baseline", plan["2.1"]["ef"]), ("M2 Prototype review", plan["4.3"]["ef"]),
          ("M3 v2 feature-complete", plan["5.6"]["ef"]), ("M4 Testing complete", plan["6.3"]["ef"]),
          ("M5 Report ready", plan["7.4"]["ef"])]
    for k, (n, ef) in enumerate(ms, 1):
        G.append(f"  {n} :milestone, m{k}, {wd_date(ef - 1).isoformat()}, 0d")
    G.append("  Submission deadline (Sun 6 Dec) :milestone, mdl, 2026-12-06, 0d")
    open(os.path.join(DIAG, "gantt.mmd"), "w").write("\n".join(G) + "\n")
    # ---- PERT network (activity on node) ----
    N = ["%% Generated by docs/calculations/calculations.py", "%%{init: {'flowchart': {'wrappingWidth': 400, 'nodeSpacing': 25, 'rankSpacing': 30, 'padding': 6}}}%%", "flowchart TB"]
    for (i, n, sh, ow, pr, o, m, pe) in WP:
        d = info[i]
        sl = abs(d["slack"]) if abs(d["slack"]) < 1e-9 else d["slack"]
        lab = (f"<b>{i} {sh}</b><br/>te {d['te']:.2f} | slack {sl:.2f}<br/>"
               f"ES {d['ES']:.1f} EF {d['EF']:.1f} | LS {max(d['LS'], 0) if abs(d['LS']) < 1e-9 else d['LS']:.1f} LF {d['LF']:.1f}")
        N.append(f"  A{i.replace('.', '_')}[\"{lab}\"]")
    N.append("  S((Start)):::term")
    N.append("  F((Finish)):::term")
    ecnt = 0
    crit_edges = []
    for (i, n, sh, ow, pr, o, m, pe) in WP:
        a = f"A{i.replace('.', '_')}"
        for q in pr:
            N.append(f"  A{q.replace('.', '_')} --> {a}")
            if info[q]["crit"] and info[i]["crit"] and abs(info[q]["EF"] - info[i]["ES"]) < 1e-9:
                crit_edges.append(ecnt)
            ecnt += 1
        if not pr:
            N.append(f"  S --> {a}")
            if info[i]["crit"]:
                crit_edges.append(ecnt)
            ecnt += 1
    for i in info:
        if not [j for j in info if i in info[j]["preds"]]:
            N.append(f"  A{i.replace('.', '_')} --> F")
            if info[i]["crit"]:
                crit_edges.append(ecnt)
            ecnt += 1
    N += ["  classDef norm fill:#f8fafc,stroke:#64748b,color:#111;",
          "  classDef crit fill:#fee2e2,stroke:#b91c1c,stroke-width:3px,color:#111;",
          "  classDef term fill:#1e3a5f,stroke:#1e3a5f,color:#fff;",
          "  class " + ",".join(f"A{w[0].replace('.', '_')}" for w in WP if not info[w[0]]["crit"]) + " norm;",
          "  class " + ",".join(f"A{w[0].replace('.', '_')}" for w in WP if info[w[0]]["crit"]) + " crit;"]
    if crit_edges:
        N.append("  linkStyle " + ",".join(map(str, crit_edges)) + " stroke:#b91c1c,stroke-width:3px;")
    open(os.path.join(DIAG, "pert-network.mmd"), "w").write("\n".join(N) + "\n")


# ===================================================================================
# e-g) COSTS, BENEFITS, CBA
# ===================================================================================
A = dict(   # every assumption: value, unit, rationale
    rate_dev=(300, "TRY/h", "Junior-developer-equivalent hourly cost: about 48,000 TRY/month fully loaded / 160 h"),
    rate_staff=(250, "TRY/h", "Lab staff / technician loaded cost: about 40,000 TRY/month / 160 h"),
    rate_it=(350, "TRY/h", "University IT administrator loaded cost: about 56,000 TRY/month / 160 h"),
    students=(STUDENTS, "persons", "Team size"),
    weeks=(WEEKS, "weeks", "28 Sep - 6 Dec 2026"),
    h_week=(H_WEEK, "h/week/student", "Part-time availability alongside other courses"),
    contingency=(0.10, "of development cost", "Reserve for estimation risk (PMBOK-style management reserve)"),
    hw_sw=(0, "TRY", "Open-source stack (MIT / PostgreSQL licence) and existing university PCs and server"),
    train_att=(12, "persons", "6 lab staff + 4 technicians + 2 IT administrators"),
    train_h=(2, "h per person", "One two-hour workshop with hands-on practice"),
    trainers=(2, "students", "Trainers from the project team"),
    train_sessions=(2, "sessions", "Two workshop runs to cover shifts"),
    refresh_h=(1, "h/person/year", "Annual refresher and onboarding of new staff"),
    vm=(1500, "TRY/month", "Internal charge for a 2 vCPU / 4 GB VM share on the university server"),
    it_h=(6, "h/month", "IT maintenance: patches, monitoring, restore tests"),
    backup=(200, "TRY/month", "Backup storage and snapshot share"),
    watt=(100, "W", "Server share running 24 h"),
    kwh_price=(6, "TRY/kWh", "Assumed institutional electricity tariff"),
    labs=(4, "labs", "Scope assumption: four labs in the first roll-out (section 5.2). INT-1 describes ONE research laboratory, so INT-1 volumes are scaled x4 (scaling assumption, not measured)"),
    loans_lab=(7.5, "loans/week/lab", "Interview INT-1 Q2: 5-10 loans/week (midpoint 7.5; respondent estimate, research lab)"),
    loans_wk=(30, "loans/week", "= 4 labs x 7.5 loans/week/lab (INT-1 midpoint, scaled to 4 labs; scaling assumption)"),
    teach_wk=(28, "weeks/year", "Two 14-week semesters (assumption; conservative if the lab also loans in holidays)"),
    min_before=(4, "min/loan", "Interview INT-1 Q1: 3-5 min per loan (midpoint 4): check device, record borrower, hand over"),
    min_after=(3, "min/loan", "ASSUMPTION (no measurement): LabCore saves only about 1 min (25 %) because the existing online booking already shows availability; the saving comes from recording hand-over and return inspection in one screen"),
    saved_if_no_booking=(2, "min/loan", "Scenario S7 only: minutes after if a lab has NO online booking (FF-S1 Q3: no surveyed student requests equipment online). ASSUMPTION"),
    overdue_pct=(0.12, "of loans", "ASSUMPTION - no evidence (INT-1 Q9 describes the manual reminder process but gives no rate); not credited in the base case"),
    chase_before=(12, "min/case", "ASSUMPTION - no evidence: looking up the record, contacting the student"),
    chase_after=(4, "min/case", "ASSUMPTION - no evidence: overdue list shows the case; one reminder"),
    fleet_per_lab=(40, "devices/lab", "Interview INT-1 Q3: 30-50 devices (midpoint 40), excluding small equipment"),
    fleet_n=(160, "devices", "= 4 labs x 40 devices (INT-1 midpoint scaled to 4 labs; scaling assumption)"),
    fleet_val=(30000, "TRY/device", "DECISION: conservative engineering-lab value, ASSUMPTION (about 30 % of the INT-1 research-lab average of 100,000 TRY/device, because PCR machines and spectrophotometers cost more than typical engineering bench equipment). No engineering-lab inventory data exist. Used only in B3"),
    fleet_val_int=(100000, "TRY/device", "Interview INT-1 Q4: TRY 3-5 million for 30-50 devices -> midpoint 4,000,000 / 40 = 100,000 TRY/device (RESEARCH lab, illustrative). Shown only as sensitivity scenario S10"),
    loss_pct=(0.04, "of fleet value/year", "ASSUMPTION - no evidence of any loss/theft rate; not credited in the base case (the interviewed lab already records borrowers via online booking)"),
    loss_cut=(0.35, "reduction", "ASSUMPTION - no evidence; accountability through audit log and named borrower"),
    fault_pct=(0.04, "of loans", "Interview INT-1 Q5: 3-5 % of returned devices faulty or damaged (midpoint 4 %; respondent estimate)"),
    coord_before=(15, "min/fault", "ASSUMPTION - INT-1 Q8 shows the manual route (report to supervisor, record name, inventory number, date, description) but gives no duration"),
    coord_after=(5, "min/fault", "ASSUMPTION: auto-created and auto-assigned ticket; reassign only if needed"),
    reh_share=(0.5, "of faulty returns", "ASSUMPTION: share of faulty returns that would otherwise be lent out again before the fault is visible (INT-1 Q10: fault status is not integrated with reservations; FF-S1 Q6: 17/27 = 63.0 % of students received a faulty device at least once)"),
    reh_min=(10, "min/case", "ASSUMPTION: staff time for a wasted hand-over, the swap to another device and the second return"),
    inv_h=(48, "h/year", "ASSUMPTION - no evidence: manual stock-take 4 labs x 12 h; not credited in the base case"),
    inv_cut=(0.50, "reduction", "ASSUMPTION - no evidence: live status per asset"),
    infl=(0.25, "per year", "Wage and price escalation assumed for benefits and operating costs"),
    disc=(0.32, "per year", "Nominal discount rate (see rationale below)"),
    fx=(45, "TRY/USD", "Assumed exchange rate (only for the SaaS alternative's USD subscription)"),
    saas_usd=(250, "USD/month", "Assumed mid-tier SaaS equipment-checkout plan for about 160 assets (4 labs x 40 devices, INT-1 scaled) and 4 labs; price is an assumption, not a vendor quote"),
)


OVR = {}        # temporary scenario overrides of assumptions (used by benefits())


def a(k):
    return OVR.get(k, A[k][0])


def tally(r, g, cum_dev_hours=None, charge_dev=True, ben_factor=1.0, years=5, ben1=None):
    """Return yearly rows for given discount rate r and escalation g."""
    dev_h = cum_dev_hours if cum_dev_hours is not None else a("students") * a("weeks") * a("h_week")
    dev = dev_h * a("rate_dev") if charge_dev else 0
    cont = dev * a("contingency")
    train = a("train_att") * a("train_h") * a("rate_staff") + a("trainers") * a("train_sessions") * a("train_h") * a("rate_dev")
    y0 = dev + cont + a("hw_sw") + train
    ops1 = OPS1["total"]
    ben1 = (BEN1["total"] if ben1 is None else ben1) * ben_factor
    rows = [dict(t=0, ben=0.0, cost=y0, net=-y0, df=1.0)]
    for t in range(1, years + 1):
        esc = (1 + g) ** (t - 1)
        b, c = ben1 * esc, ops1 * esc
        rows.append(dict(t=t, ben=b, cost=c, net=b - c, df=1 / (1 + r) ** t))
    cs = cd = 0.0
    for x in rows:
        x["pvb"], x["pvc"], x["pvn"] = x["ben"] * x["df"], x["cost"] * x["df"], x["net"] * x["df"]
        cs += x["net"]
        cd += x["pvn"]
        x["cum"], x["dcum"] = cs, cd
    npv = sum(x["pvn"] for x in rows)
    pvb, pvc = sum(x["pvb"] for x in rows), sum(x["pvc"] for x in rows)
    roi = (pvb - pvc) / pvc
    return dict(rows=rows, y0=y0, dev=dev, cont=cont, train=train, npv=npv, pvb=pvb, pvc=pvc, roi=roi,
                pb=payback(rows, "cum"), dpb=payback(rows, "dcum"))


def payback(rows, key):
    for k in range(1, len(rows)):
        if rows[k][key] >= 0 > rows[k - 1][key]:
            prev = -rows[k - 1][key]
            flow = rows[k]["net"] if key == "cum" else rows[k]["pvn"]
            return (k - 1) + prev / flow
    return None


OPS1, BEN1 = {}, {}


BASE_CREDITED = ("b1", "b4", "b5")     # incremental, evidence-linked benefits credited in the base case


def benefits(verbose=False, over=None):
    """B1..B6 potential values and the base-case credited total. over = assumption overrides for scenarios."""
    OVR.clear()
    OVR.update(over or {})
    try:
        say = p if verbose else (lambda *x: None)
        loans = a("loans_wk") * a("teach_wk")
        say(f"Loans per year = {a('loans_wk')} x {a('teach_wk')} = {loans:g}")
        b1_min = (a("min_before") - a("min_after")) * loans
        b1 = b1_min / 60 * a("rate_staff")
        say(f"B1 Integrated hand-over/return recording (credited): ({a('min_before')} - {a('min_after')}) min x {loans:g} = {b1_min:,.0f} min = {b1_min / 60:.1f} h x {a('rate_staff')} = {m0(b1)} TRY")
        cases = a("overdue_pct") * loans
        b2_min = (a("chase_before") - a("chase_after")) * cases
        b2 = b2_min / 60 * a("rate_staff")
        say(f"B2 Overdue follow-up (NOT credited, no evidence; existing booking may already flag overdue): {a('overdue_pct')} x {loans:g} = {cases:.0f} cases x ({a('chase_before')} - {a('chase_after')}) min = {b2_min:,.0f} min = {b2_min / 60:.1f} h x {a('rate_staff')} = {m0(b2)} TRY")
        fleet = a("fleet_n") * a("fleet_val")
        loss = fleet * a("loss_pct")
        b3 = loss * a("loss_cut")
        say(f"B3 Loss/damage (NOT credited, no evidence): fleet = {a('fleet_n')} x {a('fleet_val')} = {m0(fleet)}; loss = {a('loss_pct')} x {m0(fleet)} = {m0(loss)}; saved = {a('loss_cut')} x {m0(loss)} = {m0(b3)} TRY")
        faults = a("fault_pct") * loans
        reh = faults * a("reh_share")
        b4_min = reh * a("reh_min")
        b4 = b4_min / 60 * a("rate_staff")
        say(f"B4 Fewer faulty devices handed out (credited): faults = {a('fault_pct')} x {loans:g} = {faults:.1f}; x {a('reh_share')} = {reh:.1f} cases x {a('reh_min')} min = {b4_min:,.0f} min = {b4_min / 60:.1f} h x {a('rate_staff')} = {m0(b4)} TRY")
        b5_min = (a("coord_before") - a("coord_after")) * faults
        b5 = b5_min / 60 * a("rate_staff")
        say(f"B5 Technician coordination (credited): {faults:.1f} faults x ({a('coord_before')} - {a('coord_after')}) min = {b5_min:,.0f} min = {b5_min / 60:.1f} h x {a('rate_staff')} = {m0(b5)} TRY")
        b6 = a("inv_h") * a("inv_cut") * a("rate_staff")
        say(f"B6 Stock-take (NOT credited, no evidence): {a('inv_h')} h x {a('inv_cut')} x {a('rate_staff')} = {m0(b6)} TRY")
        d = dict(b1=b1, b2=b2, b3=b3, b4=b4, b5=b5, b6=b6, loans=loans, cases=cases, faults=faults, reh=reh, fleet=fleet, loss=loss,
                 b1_min=b1_min, b2_min=b2_min, b4_min=b4_min, b5_min=b5_min)
        d["total"] = sum(d[k] for k in BASE_CREDITED)
        d["potential"] = b1 + b2 + b3 + b4 + b5 + b6
        say(f"Total credited benefit Year 1 (base) = B1 + B4 + B5 = {m0(b1)} + {m0(b4)} + {m0(b5)} = {m0(d['total'])} TRY")
        say(f"Potential if B2, B3, B6 were also credited = {m0(d['potential'])} TRY (shown as scenario only)")
        return d
    finally:
        OVR.clear()


def run_cba():
    hdr("e) COSTS (TRY)")
    p("Assumptions (value, unit, rationale):")
    for k, (v, u, why) in A.items():
        p(f"  {k:15s} = {v} {u}  - {why}")
    dev_h = a("students") * a("weeks") * a("h_week")
    dev = dev_h * a("rate_dev")
    cont = dev * a("contingency")
    train_staff = a("train_att") * a("train_h") * a("rate_staff")
    train_tr = a("trainers") * a("train_sessions") * a("train_h") * a("rate_dev")
    train = train_staff + train_tr
    y0 = dev + cont + a("hw_sw") + train
    p("")
    p(f"Development hours = {a('students')} x {a('weeks')} x {a('h_week')} = {dev_h} h")
    p(f"Development cost = {dev_h} h x {a('rate_dev')} TRY/h = {m0(dev)} TRY")
    p(f"Contingency = {a('contingency') * 100:.0f} % x {m0(dev)} = {m0(cont)} TRY")
    p(f"Hardware/software = {m0(a('hw_sw'))} TRY (open source; existing university equipment)")
    p(f"Training of staff = {a('train_att')} persons x {a('train_h')} h x {a('rate_staff')} TRY/h = {m0(train_staff)} TRY")
    p(f"Training delivery = {a('trainers')} trainers x {a('train_sessions')} sessions x {a('train_h')} h x {a('rate_dev')} TRY/h = {m0(train_tr)} TRY")
    p(f"Initial investment (Year 0) = {m0(dev)} + {m0(cont)} + 0 + {m0(train_staff)} + {m0(train_tr)} = {m0(y0)} TRY")
    vm = a("vm") * 12
    itc = a("it_h") * 12 * a("rate_it")
    bk = a("backup") * 12
    kwh = a("watt") / 1000 * 8760
    el = kwh * a("kwh_price")
    rf = a("train_att") * a("refresh_h") * a("rate_staff") + a("trainers") * a("refresh_h") * a("rate_dev")
    ops = vm + itc + bk + el + rf
    OPS1.update(dict(vm=vm, it=itc, backup=bk, kwh=kwh, elec=el, refresh=rf, total=ops))
    p("Operating cost per year (Year-1 prices):")
    p(f"  Server/VM share = {a('vm')} x 12 = {m0(vm)}")
    p(f"  IT maintenance = {a('it_h')} h x 12 x {a('rate_it')} = {m0(itc)}")
    p(f"  Backup = {a('backup')} x 12 = {m0(bk)}")
    p(f"  Electricity = {a('watt')} W / 1000 x 8,760 h = {kwh:.0f} kWh x {a('kwh_price')} = {m0(el)}")
    p(f"  Refresher training = {a('train_att')} x {a('refresh_h')} x {a('rate_staff')} + {a('trainers')} x {a('refresh_h')} x {a('rate_dev')} = {m0(rf)}")
    p(f"  Total operating cost Year 1 = {m0(vm)} + {m0(itc)} + {m0(bk)} + {m0(el)} + {m0(rf)} = {m0(ops)} TRY")

    hdr("f) BENEFITS (TRY/year, Year-1 prices; ESTIMATES; INCREMENTAL to the existing online booking)")
    p("Evidence: INT-1 = lab-staff interview (research laboratory, respondent estimates); FF-S1 = student survey (27 consenting students, self-reported).")
    p("INT-1 reports that the lab ALREADY has an online reservation system; the gap is that fault/maintenance status is not integrated with it.")
    p("LabCore is therefore credited only for the integrated return inspection -> automatic fault ticket -> technician assignment -> availability restored,")
    p("and for fewer faulty devices handed out. Benefits that an existing booking system already provides (availability, borrower record, overdue flag) are NOT counted.")
    assert a("labs") * a("loans_lab") == a("loans_wk") and a("labs") * a("fleet_per_lab") == a("fleet_n")
    BEN1.update(benefits(verbose=True))
    bt = BEN1["total"]
    p("Intangible (not monetised): transparency and accountability, student experience (visible device status, request status), traceable audit trail,")
    p("  data for purchasing decisions (most-faulty equipment), KVKK-aligned access control, skills and portfolio value for the team, foundation for future integrations.")

    hdr("g) COST-BENEFIT TABLE, NPV, ROI, PAYBACK")
    r, g = a("disc"), a("infl")
    base = tally(r, g)
    p(f"Discount rate r = {r * 100:.0f} % nominal; escalation g = {g * 100:.0f} % per year; benefit/operating cash flow in year t = Year-1 value x (1+g)^(t-1)")
    p(f"{'Year':>4s} {'Benefits':>12s} {'Costs':>12s} {'Net':>12s} {'DF=1/(1+r)^t':>13s} {'PV benefits':>12s} {'PV costs':>12s} {'PV net':>12s} {'Cum. net':>12s} {'Cum. PV net':>12s}")
    for x in base["rows"]:
        p(f"{x['t']:4d} {m0(x['ben']):>12s} {m0(x['cost']):>12s} {m0(x['net']):>12s} {x['df']:13.4f} {m0(x['pvb']):>12s} {m0(x['pvc']):>12s} {m0(x['pvn']):>12s} {m0(x['cum']):>12s} {m0(x['dcum']):>12s}")
    p(f"Totals: PV benefits = {m0(base['pvb'])}; PV costs = {m0(base['pvc'])}")
    p(f"NPV = sum PV(net) = PV benefits - PV costs = {m0(base['pvb'])} - {m0(base['pvc'])} = {m0(base['npv'])} TRY")
    p(f"ROI = (PV benefits - PV costs)/PV costs = ({m0(base['pvb'])} - {m0(base['pvc'])}) / {m0(base['pvc'])} = {base['roi'] * 100:.1f} %")
    for key, nm in (("cum", "simple"), ("dcum", "discounted")):
        v = base["pb" if key == "cum" else "dpb"]
        rows = base["rows"]
        for k in range(1, len(rows)):
            if rows[k][key] >= 0 > rows[k - 1][key]:
                fl = rows[k]["net"] if key == "cum" else rows[k]["pvn"]
                p(f"Payback ({nm}): cumulative turns positive in year {k}; = {k - 1} + {m0(-rows[k - 1][key])}/{m0(fl)} = {v:.2f} years")
                break
    # discount rate sensitivity
    p("Discount-rate sensitivity:")
    rate_tab = []
    for rr in (0.25, 0.32, 0.40):
        t_ = tally(rr, g)
        rate_tab.append(dict(r=rr, npv=t_["npv"], roi=t_["roi"], pvb=t_["pvb"], pvc=t_["pvc"], dpb=t_["dpb"]))
        p(f"  r={rr * 100:.0f} %: PV benefits={m0(t_['pvb'])} PV costs={m0(t_['pvc'])} NPV={m0(t_['npv'])} ROI={t_['roi'] * 100:.1f} % discounted payback={t_['dpb'] if t_['dpb'] is None else round(t_['dpb'], 2)}")
    # scenario sensitivity
    cocomo_h = R["cocomo"]["inter"]["hours"]
    one_lab = benefits(over=dict(labs=1, loans_wk=a("loans_lab"), fleet_n=a("fleet_per_lab")))
    no_book = benefits(over=dict(min_after=a("saved_if_no_booking")))
    upper = benefits(over=dict(loans_lab=10, loans_wk=40, fault_pct=0.05, min_before=5, min_after=4))
    allb = benefits()["potential"]
    allb_int = benefits(over=dict(fleet_val=a("fleet_val_int")))["potential"]
    scen = [("S1 Base case (4 labs, incremental benefits B1+B4+B5)", tally(r, g), BEN1["total"]),
            ("S2 One lab only (INT-1 volumes as measured; same operating cost)", tally(r, g, ben1=one_lab["total"]), one_lab["total"]),
            ("S3 INT-1 upper bounds (10 loans/week/lab, 5 % faulty, 5 min before)", tally(r, g, ben1=upper["total"]), upper["total"]),
            ("S4 Benefits -30 %", tally(r, g, ben_factor=0.7), BEN1["total"] * 0.7),
            ("S5 No escalation (g = 0)", tally(r, 0.0), BEN1["total"]),
            ("S6 Development charged at COCOMO-equivalent hours", tally(r, g, cum_dev_hours=cocomo_h), BEN1["total"]),
            ("S7 No existing booking in the engineering labs (2 min after)", tally(r, g, ben1=no_book["total"]), no_book["total"]),
            ("S8 Cash view: student hours not charged", tally(r, g, charge_dev=False), BEN1["total"]),
            ("S9 Upside: B2, B3, B6 also credited; fleet 30,000 TRY/device", tally(r, g, ben1=allb), allb),
            ("S10 Upside as S9 with INT-1 research-lab value 100,000 TRY/device", tally(r, g, ben1=allb_int), allb_int)]
    p("Scenario sensitivity:")
    sc_tab = []
    for n, t_, b1y in scen:
        sc_tab.append(dict(name=n, ben1=b1y, y0=t_["y0"], pvb=t_["pvb"], pvc=t_["pvc"], npv=t_["npv"], roi=t_["roi"], pb=t_["pb"], dpb=t_["dpb"]))
        p(f"  {n:70s} B1y={m0(b1y):>8s} Y0={m0(t_['y0']):>10s} PVB={m0(t_['pvb']):>10s} PVC={m0(t_['pvc']):>10s} NPV={m0(t_['npv']):>10s} ROI={t_['roi'] * 100:7.1f} % pb={t_['pb'] if t_['pb'] is None else round(t_['pb'], 2)} dpb={t_['dpb'] if t_['dpb'] is None else round(t_['dpb'], 2)}")
    # break-even: NPV is linear in the benefit factor
    n0_ = tally(r, g, ben_factor=0.0)["npv"]
    n1_ = tally(r, g, ben_factor=1.0)["npv"]
    hi = -n0_ / (n1_ - n0_)
    be_cash = -tally(r, g, ben_factor=0.0, charge_dev=False)["npv"] / (tally(r, g, charge_dev=False)["npv"] - tally(r, g, ben_factor=0.0, charge_dev=False)["npv"])
    p(f"Break-even benefit level (NPV = 0): {hi:.1f} x the base-case benefits = {m0(hi * bt)} TRY in Year 1 (base: {m0(bt)} TRY)")
    p(f"Break-even in the cash view (student hours not charged): {be_cash:.1f} x base = {m0(be_cash * bt)} TRY in Year 1")
    t36 = tally(0.36, g)
    p(f"Check at the TCMB policy rate 36 % (22 Oct 2026): PV benefits = {m0(t36['pvb'])}; PV costs = {m0(t36['pvc'])}; NPV = {m0(t36['npv'])}; ROI = {t36['roi'] * 100:.1f} %")
    t7 = tally(r, g, ben_factor=0.7)
    R["cba"] = {"assumptions": {k: {"value": v[0], "unit": v[1], "why": v[2]} for k, v in A.items()},
                "dev_h": dev_h, "dev": dev, "cont": cont, "train_staff": train_staff, "train_tr": train_tr, "train": train, "y0": y0,
                "ops": {k: round(v, 2) for k, v in OPS1.items()}, "ben": {k: round(v, 2) for k, v in BEN1.items()},
                "rows": [{k: round(v, 4) for k, v in x.items()} for x in base["rows"]],
                "pvb": base["pvb"], "pvc": base["pvc"], "npv": base["npv"], "roi": base["roi"], "pb": base["pb"], "dpb": base["dpb"],
                "rate_tab": rate_tab, "scenarios": sc_tab, "breakeven_ben": hi, "breakeven_cash": be_cash, "tcmb36": dict(pvb=t36["pvb"], pvc=t36["pvc"], npv=t36["npv"], roi=t36["roi"], pb=t36["pb"], dpb=t36["dpb"]), "ben_m30_rows": [{k: round(v, 2) for k, v in x.items()} for x in t7["rows"]]}
    with open(os.path.join(HERE, "cost_benefit.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["year", "benefits", "costs", "net", "discount_factor", "pv_benefits", "pv_costs", "pv_net", "cum_net", "cum_pv_net"])
        for x in base["rows"]:
            w.writerow([x["t"]] + [round(x[k], 4) for k in ("ben", "cost", "net", "df", "pvb", "pvc", "pvn", "cum", "dcum")])
    return base


# ===================================================================================
# h) DECISION MATRIX
# ===================================================================================
ALTS = [("A1", "Commercial SaaS (Cheqroom-type)"), ("A2", "Open-source Snipe-IT + osTicket"),
        ("A3", "Spreadsheet / Google Forms + e-mail"), ("A4", "Custom web app: React + Node.js + PostgreSQL (chosen)"),
        ("A5", "Custom monolith: Flask + SQLite (iteration-1 prototype)")]
CRIT = [  # key, name, weight, rationale
    ("fit", "Fit to workflow (incl. automatic fault ticket)", 25, "Core problem: loan approval plus automatic fault-ticket routing; the highest-weighted criterion."),
    ("tco", "Cost (5-year TCO)", 15, "Budget is limited; derived from the computed TCO below."),
    ("kvkk", "KVKK / data residency", 15, "Student names, numbers and loan history are personal data under Law 6698."),
    ("use", "Usability", 10, "Students and staff must adopt it without training burden."),
    ("maint", "Maintainability / extensibility", 10, "Must survive team turnover; new roles and labs will follow."),
    ("risk", "Implementation time / risk", 15, "Hard 10-week deadline."),
    ("scal", "Scalability", 10, "Growth from 4 labs to the whole faculty."),
]
SCORES = {  # manual scores 1-5 (tco computed)
    "A1": dict(fit=3, kvkk=2, use=5, maint=4, risk=5, scal=5),
    "A2": dict(fit=3, kvkk=4, use=3, maint=3, risk=4, scal=4),
    "A3": dict(fit=1, kvkk=2, use=3, maint=2, risk=5, scal=1),
    "A4": dict(fit=5, kvkk=5, use=4, maint=4, risk=3, scal=4),
    "A5": dict(fit=4, kvkk=5, use=3, maint=3, risk=4, scal=2),
}
SCORE_WHY = {
    "A1": dict(fit="Generic check-out; fault ticket only via integration", kvkk="Vendor cloud, data outside Türkiye", use="Polished, mobile apps", maint="Vendor maintained", risk="Live within days", scal="Multi-tenant cloud"),
    "A2": dict(fit="Two products; auto-assign needs custom webhook", kvkk="Self-hosted, local data", use="Two UIs, generic screens", maint="Two PHP stacks to patch and upgrade", risk="Customisation and glue code", scal="Proven at thousands of assets"),
    "A3": dict(fit="No state machine, no automatic assignment, manual follow-up", kvkk="Data in a public cloud, weak access control", use="Familiar but error-prone", maint="Fragile formulas, no versioning", risk="Ready in hours", scal="Breaks beyond a few hundred rows"),
    "A4": dict(fit="Tailored to rules C1-C4 and the faulty-return transaction", kvkk="University server, full control", use="Role-specific SPA", maint="Layered, typed, tested code", risk="Largest build effort in 10 weeks", scal="Stateless API, PostgreSQL"),
    "A5": dict(fit="Same workflow, server-rendered UI", kvkk="Local file database", use="Basic server-rendered pages", maint="Monolith, fewer tests, SQLite-specific SQL", risk="Already built (iteration 1)", scal="SQLite single writer, no concurrency"),
}


def tco_calc():
    g = a("infl")
    esc5 = sum((1 + g) ** (t - 1) for t in range(1, 6))
    train0 = a("train_att") * a("train_h") * a("rate_staff") + a("trainers") * a("train_sessions") * a("train_h") * a("rate_dev")
    common = OPS1["vm"] + OPS1["backup"] + OPS1["elec"] + OPS1["refresh"]
    dev_h = a("students") * a("weeks") * a("h_week")
    rows = []
    # A1
    a1_init = 40 * a("rate_dev") + train0
    a1_ops = a("saas_usd") * 12 * a("fx") + 1 * 12 * a("rate_it") + OPS1["refresh"]
    rows.append(("A1", f"setup 40 h x {a('rate_dev')} + training {m0(train0)}", a1_init,
                 f"subscription {a('saas_usd')} USD x 12 x {a('fx')} TRY/USD + IT 1 h/month x 12 x {a('rate_it')} + refresher {m0(OPS1['refresh'])}", a1_ops))
    # A2
    a2_dev = 300 * a("rate_dev")
    a2_init = a2_dev * (1 + a("contingency")) + train0
    a2_ops = common + 10 * 12 * a("rate_it")
    rows.append(("A2", f"customisation 300 h x {a('rate_dev')} x 1.10 + training {m0(train0)}", a2_init,
                 f"VM + backup + electricity + refresher {m0(common)} + IT 10 h/month x 12 x {a('rate_it')}", a2_ops))
    # A3
    a3_init = 24 * a("rate_dev") + 0.5 * train0
    a3_ops = 4 * 12 * a("rate_staff") + OPS1["refresh"]
    rows.append(("A3", f"setup 24 h x {a('rate_dev')} + half training {m0(0.5 * train0)}", a3_init,
                 f"sheet administration 4 h/month x 12 x {a('rate_staff')} + refresher {m0(OPS1['refresh'])}", a3_ops))
    # A4
    a4_init = dev_h * a("rate_dev") * (1 + a("contingency")) + train0
    a4_ops = OPS1["total"]
    rows.append(("A4", f"development {dev_h} h x {a('rate_dev')} x 1.10 + training {m0(train0)}", a4_init,
                 f"VM + backup + electricity + refresher {m0(common)} + IT {a('it_h')} h/month x 12 x {a('rate_it')}", a4_ops))
    # A5
    a5_init = 0.6 * dev_h * a("rate_dev") * (1 + a("contingency")) + train0
    a5_ops = common + 5 * 12 * a("rate_it")
    rows.append(("A5", f"0.6 x development {dev_h} h x {a('rate_dev')} x 1.10 + training {m0(train0)}", a5_init,
                 f"VM + backup + electricity + refresher {m0(common)} + IT 5 h/month x 12 x {a('rate_it')}", a5_ops))
    return esc5, rows


def run_matrix():
    hdr("h) WEIGHTED DECISION MATRIX (alternatives, section 5.9)")
    esc5, rows = tco_calc()
    p(f"5-year escalation sum = sum (1+g)^(t-1), t=1..5, g={a('infl')} = {esc5:.4f}")
    tco = {}
    p("5-year TCO (nominal, undiscounted) = initial + annual operating x escalation sum")
    for (k, ini_t, ini, ops_t, ops) in rows:
        tco[k] = ini + ops * esc5
        p(f"  {k}: initial = {ini_t} = {m0(ini)}; operating Y1 = {ops_t} = {m0(ops)}; TCO = {m0(ini)} + {m0(ops)} x {esc5:.4f} = {m0(tco[k])} TRY")
    mn, mx = min(tco.values()), max(tco.values())
    p(f"Cost score rule: score = 5 - 4 x (TCO - TCO_min)/(TCO_max - TCO_min), rounded half-up to 1..5; TCO_min = {m0(mn)}, TCO_max = {m0(mx)}")
    cost_sc = {}
    for k in tco:
        raw = 5 - 4 * (tco[k] - mn) / (mx - mn)
        cost_sc[k] = int(math.floor(raw + 0.5))
        p(f"  {k}: raw = 5 - 4 x ({m0(tco[k])} - {m0(mn)})/({m0(mx)} - {m0(mn)}) = {raw:.2f} -> {cost_sc[k]}")
    wsum = sum(c[2] for c in CRIT)
    p(f"Weights sum = {wsum} %")
    p(f"{'Criterion':50s} {'w%':>4s} " + " ".join(f"{k:>5s}" for k, _ in ALTS))
    full = {}
    for k, _ in ALTS:
        full[k] = dict(SCORES[k])
        full[k]["tco"] = cost_sc[k]
    for key, nm, w, _ in CRIT:
        p(f"{nm:50s} {w:4d} " + " ".join(f"{full[k][key]:5d}" for k, _ in ALTS))
    totals, eq = {}, {}
    p("Weighted totals = sum(weight x score)/100:")
    for k, _ in ALTS:
        terms = [f"{c[2] / 100:.2f}x{full[k][c[0]]}" for c in CRIT]
        totals[k] = sum(c[2] * full[k][c[0]] for c in CRIT) / 100
        eq[k] = sum(full[k][c[0]] for c in CRIT) / len(CRIT)
        p(f"  {k}: " + " + ".join(terms) + f" = {totals[k]:.2f}")
    rank = sorted(totals, key=lambda x: -totals[x])
    p("Ranking: " + " > ".join(f"{k} ({totals[k]:.2f})" for k in rank))
    p("Robustness check (equal weights, simple mean): " + ", ".join(f"{k}={eq[k]:.2f}" for k in eq))
    # fit weight sensitivity: fit weight 15, others pro rata
    alt_t = {}
    for k, _ in ALTS:
        s = 0
        for c in CRIT:
            w = 15 if c[0] == "fit" else c[2] * (85 / 75)
            s += w * full[k][c[0]] / 100
        alt_t[k] = s
    p("Robustness check (fit weight lowered 25 -> 15 %, others scaled pro rata): " + ", ".join(f"{k}={alt_t[k]:.2f}" for k in alt_t))
    R["matrix"] = {"tco_rows": [{"alt": k, "initial_text": it, "initial": ini, "ops_text": ot, "ops": ops, "tco": tco[k]} for (k, it, ini, ot, ops) in rows],
                   "esc5": esc5, "cost_score": cost_sc, "criteria": [{"key": c[0], "name": c[1], "w": c[2], "why": c[3]} for c in CRIT],
                   "scores": full, "totals": totals, "equal": eq, "fit15": alt_t, "rank": rank}
    return totals


# ===================================================================================
def main():
    ufp, tdi, vaf, afp = run_fpa()
    run_cocomo(afp)
    run_pert()
    run_cba()
    run_matrix()
    hdr("KEY NUMBERS")
    c = R["cocomo"]
    p(f"UFP={R['fpa']['ufp']} TDI={R['fpa']['tdi']} VAF={R['fpa']['vaf']} AFP={R['fpa']['afp']:.2f} KLOC={c['kloc']:.3f}")
    p(f"Basic COCOMO E={c['basic']['E']:.2f} PM D={c['basic']['D']:.2f} mo P={c['basic']['P']:.2f}; Intermediate EAF={c['inter']['EAF']:.4f} E={c['inter']['E']:.2f} PM D={c['inter']['D']:.2f} mo P={c['inter']['P']:.2f}")
    pr = R["pert"]
    p(f"Critical path {' -> '.join(pr['critical_path'])}; TE={pr['TE']:.2f} d; sigma={pr['sigma']:.2f}; Z={pr['z']:.2f}; P={pr['prob'] * 100:.1f} %")
    cb = R["cba"]
    fy = lambda x: "none within 5 y" if x is None else f"{x:.2f} y"
    p(f"NPV={m0(cb['npv'])} ROI={cb['roi'] * 100:.1f} % payback={fy(cb['pb'])} discounted payback={fy(cb['dpb'])}")
    p(f"Matrix winner {R['matrix']['rank'][0]} = {R['matrix']['totals'][R['matrix']['rank'][0]]:.2f}")
    clean = {k: v for k, v in R.items() if not k.startswith("_")}
    with open(os.path.join(HERE, "results.json"), "w") as f:
        json.dump(clean, f, indent=1, ensure_ascii=False)
    with open(os.path.join(HERE, "output.txt"), "w") as f:
        f.write("\n".join(OUT) + "\n")


if __name__ == "__main__":
    main()
