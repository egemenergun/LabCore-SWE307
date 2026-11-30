# LabCore v2 – calculations

Pure Python 3 standard library; every figure in report sections 5.5, 5.9, 5.10 and 5.11 comes from here.

## Re-run
```
cd docs/calculations
python3 -I calculations.py      # prints everything; writes output.txt, results.json, cost_benefit.csv
                                # and the Mermaid sources docs/diagrams/src/{wbs,gantt,pert-network}.mmd
python3 -I build_report.py      # renders report sections 05, 09, 10, 11 from results.json
(cd ../.. && node docs/diagrams/render.mjs wbs gantt pert-network)   # PNGs
python3 -m venv .venv && .venv/bin/pip install openpyxl && .venv/bin/python make_xlsx.py   # optional LabCore_Financials.xlsx (live formulas)
```
To change an assumption (e.g. loans per week after the survey), edit the `A` dictionary in `calculations.py` and re-run the first two commands.

## Which output feeds which section
| Output | Content | Section |
|---|---|---|
| a) FPA, b) LOC, c) COCOMO | ILF/EI/EO/EQ tables, GSC, UFP/VAF/AFP, KLOC, Basic and Intermediate COCOMO | 5.5.3 |
| d) WBS, PERT, CPM, Monte-Carlo, Gantt plan | work packages, te/variance, ES/EF/LS/LF/slack, critical path, Z, probability | 5.5.2, 5.5.4, 5.10.4 |
| e) costs, f) benefits | development/operating costs, B1–B6 | 5.11.1, 5.11.2 |
| g) cost–benefit, NPV, ROI, payback, sensitivity | Year 0–5 table | 5.11.3, 5.11.4, 5.10.5 |
| h) decision matrix and 5-year TCO | A1–A5 scores and totals | 5.9.3 |

## Files
`calculations.py`, `build_report.py`, `make_xlsx.py`, `results.json`, `output.txt`, `cost_benefit.csv`, `score_why.json`, `LabCore_Financials.xlsx`.

## Owners (contribution matrix)
FPA / COCOMO: Berke Göçü with Deniz Çalışkan. WBS / PERT / Gantt / CPM / SDLC: Deniz Çalışkan. Alternatives, feasibility, value: Berke Göçü.
