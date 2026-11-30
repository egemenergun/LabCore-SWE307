# Report writing guide (for everyone producing report content)

Read first: `docs/architecture/CONTRACT.md` (product, roles, state machines, decision table, API, architecture, team).
The course brief's mandatory structure is §5.1–§5.15 (below). Grading is 0/50/100: **one missing sub-item = 50**.

## Files
One Markdown file per section in `docs/report/sections/`:

| File | Section | Owner (for the contribution matrix) |
|---|---|---|
| `01-executive-summary.md` | 5.1 Executive Summary | Deniz Çalışkan |
| `02-problem-scope-stakeholders.md` | 5.2 Problem Definition, Scope and Stakeholders | Kerem Albayrak |
| `03-literature-review.md` | 5.3 Academic Literature Review | Emin İbrahimoğlu |
| `04-fact-finding-requirements.md` | 5.4 Fact-Finding and Requirements Analysis | Kerem Albayrak |
| `05-process-project-management.md` | 5.5 Software Process Model and Project Management | Deniz Çalışkan (FPA/COCOMO with Berke Göçü) |
| `06-analysis-models.md` | 5.6 Analysis Models | Kerem Albayrak (use cases, user stories), Ertuğrul Doğan (activity, DFD), Berke Göçü (decision table) |
| `07-software-design.md` | 5.7 Software Design | Muhammet Aytaç İpekel (+ Egemen Efe Ergün sequence diagrams) |
| `08-technical-architecture.md` | 5.8 Technical Architecture | Muhammet Aytaç İpekel, Egemen Efe Ergün (data/API) |
| `09-alternative-approaches.md` | 5.9 Alternative Approaches | Berke Göçü |
| `10-feasibility.md` | 5.10 Feasibility Analysis | Berke Göçü |
| `11-value-benefit.md` | 5.11 Value and Benefit Analysis | Berke Göçü |
| `12-implementation-testing.md` | 5.12 Implementation and Testing | İlyas Güney (+ Emin İbrahimoğlu screenshots) |
| `13-contribution-matrix.md` | 5.13 Team Roles and Contribution Matrix | Deniz Çalışkan |
| `14-ai-usage.md` | 5.14 AI Usage Statement | Deniz Çalışkan |
| `15-references.md` | 5.15 References | Emin İbrahimoğlu |

## Style
- English, formal academic tone, third person ("the system", "the team"). No marketing fluff, no emojis.
- Start the file with `# 5.N Title`; sub-headings `## 5.N.M Title` matching the brief's bullet points exactly.
- Tables in GitHub Markdown. Number tables and figures: `**Table 5.4-1:** caption` placed above a table;
  figures as `![Figure 5.6-2: Activity diagram – reservation request](../../diagrams/png/activity-reservation-request.png)`.
- Every calculation: show the formula, substitute values, show the intermediate results, state the result with units.
- Citations: IEEE style numeric `[n]` is **not** used inside sections; instead cite as `[@key]` (e.g. `[@boehm1981]`)
  and add each key you use to the bottom of your file under `<!-- refs` … `-->` as full IEEE entries, one per line:
  `<!-- refs\n@boehm1981: B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.\n-->`
  The assembler converts keys to numbers. **Never invent a source.** Only cite (a) the papers listed in
  `docs/report/verified-sources.md` (verified by DOI) or (b) these well-known textbooks/standards:
  `@boehm1981` (Boehm, Software Engineering Economics, Prentice-Hall, 1981), `@boehm2000` (Boehm et al., Software Cost Estimation with COCOMO II, Prentice Hall, 2000),
  `@albrecht1979` (A. J. Albrecht, "Measuring application development productivity," Proc. Joint SHARE/GUIDE/IBM Application Development Symposium, 1979, pp. 83–92),
  `@ifpug2010` (IFPUG, Function Point Counting Practices Manual, Release 4.3.1, 2010), `@dennis2015` (A. Dennis, B. H. Wixom, R. M. Roth, Systems Analysis and Design, 6th ed., Wiley, 2015),
  `@kendall2014` (K. E. Kendall, J. E. Kendall, Systems Analysis and Design, 9th ed., Pearson, 2014), `@gamma1994` (E. Gamma, R. Helm, R. Johnson, J. Vlissides, Design Patterns, Addison-Wesley, 1994),
  `@sommerville2016` (I. Sommerville, Software Engineering, 10th ed., Pearson, 2016), `@pressman2014` (R. S. Pressman, B. R. Maxim, Software Engineering: A Practitioner's Approach, 8th ed., McGraw-Hill, 2014),
  `@ishikawa1990` (K. Ishikawa, Introduction to Quality Control, 3A Corporation, 1990), `@kvkk2016` (Law No. 6698 on the Protection of Personal Data, Official Gazette of the Republic of Türkiye, no. 29677, 7 Apr. 2016),
  `@owasp2021` (OWASP Foundation, OWASP Top 10:2021, 2021. [Online]. Available: https://owasp.org/Top10/), `@pmi2021` (Project Management Institute, A Guide to the Project Management Body of Knowledge (PMBOK Guide), 7th ed., PMI, 2021),
  `@beck2001` (K. Beck et al., Manifesto for Agile Software Development, 2001. [Online]. Available: https://agilemanifesto.org/), `@schwaber2020` (K. Schwaber, J. Sutherland, The Scrum Guide, Nov. 2020. [Online]. Available: https://scrumguides.org/).
- Data that must come from the real team (survey answers, interview quotes, signatures) is **never invented**:
  write a clearly marked placeholder block: `> **[TEAM INPUT REQUIRED]** …what is needed…`.

## Diagram names (PNG files in `docs/diagrams/png/`, sources in `docs/diagrams/src/`)
fishbone, use-case, activity-reservation-request, activity-return-inspection, dfd-context, dfd-level0, dfd-level1,
er-diagram, class-diagram, sequence-reservation-approval, sequence-faulty-return, state-reservation, state-equipment,
state-ticket, component, deployment, architecture-layers, user-flow, wireframe-dashboard, wireframe-equipment,
wireframe-return-dialog, wbs, gantt, pert-network.
Render with `node docs/diagrams/render.mjs [name…]` (Mermaid `.mmd` or HTML `.html` with an element `id="diagram"`).

## Project facts everyone must use consistently
- Course timeline: project started **Mon 28 Sep 2026**, groups finalised 30 Nov 2026, final submission **Sun 6 Dec 2026 23:59**, presentations in the last two weeks of the term.
- Process model: **Iterative-incremental (Scrum-inspired, 1-week sprints)**; v1 Flask/SQLite prototype (iteration 1) → v2 React/Node/PostgreSQL (iteration 2).
- Currency: Turkish lira (TRY); state the exchange rate assumption if USD is used.
- Team: 8 students (see CONTRACT.md §9). Client: İstinye University faculty laboratories (engineering labs: B-Block Electronics Lab, A-Block IoT Lab, C-Block Digital Design Lab, C-Block Media Studio).
