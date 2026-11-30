"""Optional: builds LabCore_Financials.xlsx from results.json (needs openpyxl: .venv/bin/python make_xlsx.py).
The Cost-Benefit sheet uses live formulas so inputs can be changed after the team survey."""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font
H = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(H, "results.json"), encoding="utf-8"))
wb = Workbook()
ws = wb.active; ws.title = "Assumptions"
ws.append(["Key", "Value", "Unit", "Rationale"])
for k, v in R["cba"]["assumptions"].items():
    ws.append([k, v["value"], v["unit"], v["why"]])
cb = wb.create_sheet("Cost-Benefit")
c = R["cba"]
inp = [("Initial investment Year 0 (TRY)", c["y0"]), ("Benefits Year 1 (TRY)", c["ben"]["total"]),
       ("Operating cost Year 1 (TRY)", c["ops"]["total"]), ("Escalation g", c["assumptions"]["infl"]["value"]),
       ("Discount rate r", c["assumptions"]["disc"]["value"]), ("Benefit factor (1 = base; 0.7 = -30%)", 1.0)]
for i, (a, b) in enumerate(inp, 1):
    cb.cell(i, 1, a); cb.cell(i, 2, b)
cb.append([])
cb.append(["Year", "Benefits", "Costs", "Net", "Discount factor", "PV benefits", "PV costs", "PV net", "Cum. net", "Cum. PV net"])
r0 = 8
for t in range(6):
    r = r0 + t
    cb.cell(r, 1, t)
    cb.cell(r, 2, f"=IF(A{r}=0,0,$B$2*$B$6*(1+$B$4)^(A{r}-1))")
    cb.cell(r, 3, f"=IF(A{r}=0,$B$1,$B$3*(1+$B$4)^(A{r}-1))")
    cb.cell(r, 4, f"=B{r}-C{r}")
    cb.cell(r, 5, f"=1/(1+$B$5)^A{r}")
    cb.cell(r, 6, f"=B{r}*E{r}"); cb.cell(r, 7, f"=C{r}*E{r}"); cb.cell(r, 8, f"=D{r}*E{r}")
    cb.cell(r, 9, f"=SUM(D${r0}:D{r})"); cb.cell(r, 10, f"=SUM(H${r0}:H{r})")
cb.cell(15, 1, "NPV"); cb.cell(15, 2, f"=SUM(H{r0}:H{r0+5})")
cb.cell(16, 1, "ROI"); cb.cell(16, 2, f"=(SUM(F{r0}:F{r0+5})-SUM(G{r0}:G{r0+5}))/SUM(G{r0}:G{r0+5})")
for sh, rows in (("FPA", [["ID", "Type", "Endpoint", "Function", "DET", "FTR", "Complexity", "FP"]] +
        [[x["id"], x["type"], x["endpoint"], x["function"], x["det"], x["ftr"], x["cx"], x["w"]] for x in R["fpa"]["tx"]]),
        ("PERT-CPM", [["ID", "Name", "Owner", "o", "m", "p", "te", "var", "ES", "EF", "LS", "LF", "Slack"]] +
        [[a["id"], a["name"], a["owner"], a["o"], a["m"], a["p"], a["te"], a["var"], a["ES"], a["EF"], a["LS"], a["LF"], a["slack"]] for a in R["pert"]["activities"]])):
    s = wb.create_sheet(sh)
    for row in rows: s.append(row)
for s in wb: 
    for cell in s[1]: cell.font = Font(bold=True)
    s.column_dimensions["A"].width = 38
wb.save(os.path.join(H, "LabCore_Financials.xlsx"))
print("saved")
