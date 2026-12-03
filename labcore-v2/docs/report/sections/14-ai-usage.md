# 5.14 AI Usage Statement

Section 9 of the project brief permits AI tools as long as every use is declared. Group 18 used AI tools for a large part of this project. This statement records, for every report section and every part of the software, whether AI was used, which tool, for what purpose, and which student reviewed and verified the output.

**Tools used**
- **Claude Code** (Anthropic), using the Claude Opus 5.5 and Claude Sonnet models. It was used as a coding and writing assistant inside the repository.
- **ChatGPT** (OpenAI), used by Kerem Albayrak to translate the interview answers from Turkish into English, for academic editing, for mapping the interview to project requirements and for calculating the midpoints of the ranges given by the respondent (section 5.4.1, interview INT-1). The Business Analyst verified the translation against the Turkish answers.
- No other AI tool (Gemini, GitHub Copilot) was used.

**How the team controlled AI output**
1. **Design decisions are the team's own.** The team decided the system scope, roles, workflow, technology stack and business rules (three active loans, 7-day maximum, automatic technician assignment). These were written into the engineering contract (`docs/architecture/CONTRACT.md`) before any AI-assisted generation started.
2. **Generated code had to pass the tests.** The API integration tests and the Playwright end-to-end tests (Section 5.12) run against a real PostgreSQL database.
3. **Every literature source was checked by DOI.** All academic sources were checked against the Crossref registry by DOI: title, authors, venue, year and pages. Sources that could not be fully verified were discarded. `docs/report/verified-sources.md` lists the verification record.
4. **Fact-finding data was not produced by AI.** The student survey (Google Forms, n = 27) and the interview with a laboratory staff member (Section 5.4) were collected by team members from real participants; no response was generated or altered by AI. AI was used to draft the questionnaires, to translate and edit the interview answers (ChatGPT) and to summarise the collected results. Values derived from the interview, such as range midpoints, are labelled as derived scenario inputs, not measurements. The staff survey and the observation were not conducted, and no data for them exist.
5. **Calculations can be re-run.** All calculations (FPA, COCOMO, PERT, NPV, ROI, payback, decision matrix) are produced by a script (`docs/calculations/calculations.py`) that anyone can re-run. The reviewer recomputed them in the spreadsheet `LabCore_Financials.xlsx`.
6. **Each student reviewed and can explain their own part.** Each student reviewed the AI-assisted output in their area, corrected it where needed, and is responsible for explaining it in the presentation.

**Table 5.14-1:** AI usage by report section and software part

| Report section / part | AI used? (Yes/No) | Tool(s) | Purpose of use | Reviewed by (student) |
|---|---|---|---|---|
| 5.1 Executive Summary | Yes | Claude Code (Claude Opus 5.5) | Drafting the one-page summary from the finished sections | Deniz Çalışkan |
| 5.2 Problem Definition, Scope and Stakeholders | Yes | Claude Code (Claude Sonnet); ChatGPT (interview-derived baseline figures) | Drafting text, structuring the stakeholder register and the power–interest grid | Kerem Albayrak |
| 5.3 Academic Literature Review | Yes | Claude Code (Claude Sonnet) | Literature search, DOI verification against Crossref, drafting the thematic synthesis and the market comparison | Emin İbrahimoğlu |
| 5.4 Fact-Finding and Requirements Analysis | Yes | ChatGPT; Claude Code (Claude Sonnet) | ChatGPT: translating and editing the interview answers, mapping them to requirements, midpoint calculations. Claude Code: drafting survey and interview instruments and requirement statements, summarising collected results (the data itself was collected by the team) | Kerem Albayrak |
| 5.5 Software Process Model and Project Management | Yes | Claude Code (Claude Sonnet) | Drafting text, writing the script for FPA, COCOMO and PERT/CPM calculations, generating the WBS, Gantt and PERT diagrams | Deniz Çalışkan, Berke Göçü |
| 5.6 Analysis Models | Yes | Claude Code (Claude Sonnet) | Drafting use case descriptions and user stories, generating activity diagrams, DFDs and decision tables with rule reduction | Kerem Albayrak, Ertuğrul Doğan, Berke Göçü |
| 5.7 Software Design | Yes | Claude Code (Claude Opus 5.5, Claude Sonnet) | Generating UML diagrams from the implemented code, drafting the design-pattern explanations | Muhammet Aytaç İpekel, Egemen Efe Ergün |
| 5.8 Technical Architecture | Yes | Claude Code (Claude Opus 5.5, Claude Sonnet) | Drafting architecture, data model, API and security text from the implemented code; architecture and ER diagrams | Muhammet Aytaç İpekel, Egemen Efe Ergün |
| 5.9 Alternative Approaches | Yes | Claude Code (Claude Sonnet) | Drafting alternatives, computing the weighted decision matrix | Berke Göçü |
| 5.10 Feasibility Analysis | Yes | Claude Code (Claude Sonnet) | Drafting the five feasibility dimensions, including the KVKK assessment | Berke Göçü |
| 5.11 Value and Benefit Analysis | Yes | Claude Code (Claude Sonnet); ChatGPT (midpoints of the interview ranges) | Writing the calculation script, building the cost–benefit table and NPV/ROI/payback steps; interview-derived midpoints calculated with ChatGPT; all assumptions set and checked by the team | Berke Göçü, Kerem Albayrak |
| 5.12 Implementation and Testing | Yes | Claude Code (Claude Sonnet) | Writing automated tests, capturing screenshots, drafting the test-case table from real test runs | İlyas Güney, Emin İbrahimoğlu |
| 5.13 Team Roles and Contribution Matrix | Yes | Claude Code (Claude Opus 5.5) | Formatting the matrix from the team's role assignments; approved by every member (Table 5.13-3) | Deniz Çalışkan |
| Software – source code | Yes | Claude Code (Claude Opus 5.5, Claude Sonnet) | Generating backend, shared and frontend code from the team's contract; debugging; code review | Egemen Efe Ergün (API), Muhammet Aytaç İpekel (architecture, shared, domain), Emin İbrahimoğlu (web) |
| Software – UI design | Yes | Claude Code (Claude Sonnet) | Implementing the design system (colours, components, layouts) and wireframes from the team's UX requirements | Ertuğrul Doğan |
| Software – tests | Yes | Claude Code (Claude Sonnet) | Writing the API integration tests and Playwright end-to-end tests | İlyas Güney |
| Presentation and video | Yes | Claude Code (Claude Opus 5.5) | Drafting slides and speaker notes, scripting the demo video | Ertuğrul Doğan, Deniz Çalışkan |

**Declaration.** Every student in Group 18 understands the AI-assisted parts of this project and can explain them, and takes responsibility for the submitted work as required by Section 9 of the brief.
