# LabCore v2 — Smart Lab Equipment Checkout & Automated Fault Management

**SWE307 – Software Systems Analysis and Design (Fall 2026) · İstinye University · Group 18**

**Repository:** <https://github.com/egemenergun/LabCore-SWE307> (this folder: `labcore-v2/`)

LabCore digitises the loan cycle of university laboratory equipment. Students request devices online and lab staff approve the requests and inspect each device when it comes back. When a device is returned **faulty**, a single database transaction:

1. locks the device as *under maintenance*,
2. opens a fault ticket,
3. **assigns the ticket automatically to the least-loaded technician**,
4. records every step in an audit log.

The technician repairs the device and resolves the ticket, which makes the device available again.

> This folder (`labcore-v2/`) is iteration 2 of the project (React + Node.js + PostgreSQL). The iteration-1 prototype (Flask + SQLite) is kept unchanged in the repository root.

## Features
- **Role-based access** for Student, Lab Staff, Technician and Administrator, using server-side sessions stored in PostgreSQL.
- **Equipment catalogue** with search, filters and per-device reservation/ticket history.
- **Reservation workflow**:
  - Request, cancel, approve (hand-over), reject with a reason, and return inspection (OK / faulty).
  - Eligibility rules: the device must be available, the student must have no overdue loans, a student may hold at most 3 active loans, and a loan may last at most 7 days.
- **Fault tickets**: automatic creation and assignment, reassignment, start and resolve with a note.
- **Dashboard KPIs**: overdue loans, average resolution time and the most fault-prone equipment.
- **Audit log** of every state change, and user management for the administrator.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS v4 |
| Backend | Node.js (≥ 22), Express 5, TypeScript, `pg`, Zod, bcryptjs, express-session + connect-pg-simple, helmet, express-rate-limit, pino |
| Database | PostgreSQL 16 (SQL migrations in `apps/api/db/migrations`) |
| Shared | `@labcore/shared`: domain enums, DTOs, validation schemas and state-machine tables used by both apps |
| Tests | Vitest + Supertest (92 API tests on a real PostgreSQL), Playwright (46 end-to-end tests) |
| Runtime | Docker Compose (local only, not deployed publicly) |

## Quick start (demo mode: everything in Docker)
```bash
git clone https://github.com/egemenergun/LabCore-SWE307.git
cd LabCore-SWE307/labcore-v2
cp .env.example .env
docker compose --profile full up -d --build
# open http://localhost:8080
```

## Development mode
Prerequisites: Node.js ≥ 22 and Docker.
```bash
cd labcore-v2
cp .env.example .env
npm install
npm run db:up        # PostgreSQL on localhost:5433
npm run db:migrate   # create the schema
npm run db:reset     # load demo data
npm run dev:api      # terminal 1 → http://localhost:3000/api
npm run dev:web      # terminal 2 → http://localhost:5173
```

### Demo accounts (password `LabCore!2026`)
| Role | E-mail |
|---|---|
| Student | `student@labcore.test` (Ali Demir), `student2@labcore.test` (Zeynep Arslan, has an overdue loan) |
| Lab Staff | `staff@labcore.test` |
| Technician | `tech@labcore.test`, `tech2@labcore.test` |
| Administrator | `admin@labcore.test` |

## Tests
```bash
npm run typecheck     # all workspaces
npm test              # API integration + domain tests (needs the db container)
npm run test:e2e      # Playwright end-to-end suite (starts API + web automatically)
```

## Repository layout
```
apps/api          Express REST API (routes → services → domain/state machines → repositories → PostgreSQL)
apps/web          React single-page application
packages/shared   Contract shared by API and web (types, Zod schemas, transition tables)
e2e               Playwright end-to-end tests and report screenshots
docs/architecture Engineering contract
docs/report       Report sections (Markdown), build script → LabCore_Group18_Report.pdf
docs/diagrams     Diagram sources (Mermaid/HTML) and rendered PNGs
docs/screenshots  Application screenshots used in the report and as the demo fallback
docs/calculations FPA, COCOMO, PERT, NPV/ROI/payback, decision matrix (calculations.py, LabCore_Financials.xlsx)
docs/fact-finding Fact-finding instruments and results: student survey (n = 27), one lab-staff interview, document review photos
docs/slides       Presentation deck
docs/video        2-minute project video and its recording script
docs/team         Per-member speaking notes and the live-demo script
```

## Rebuilding the documents
```bash
node docs/diagrams/render.mjs        # all diagrams → docs/diagrams/png
python3 -I docs/calculations/calculations.py
node docs/report/build.mjs           # → docs/report/LabCore_Group18_Report.pdf
node docs/slides/build-slides.mjs    # → docs/slides/LabCore_Group18_Presentation.pptx
```

## AI usage
AI tools were used in this project and are declared in report section 5.14 (AI Usage Statement). Claude Code was also used to draft the repository documentation (README files and the team speaking notes); each was reviewed by the team.

## Team (Group 18)
| Member | Role |
|---|---|
| Egemen Efe Ergün (leader) | Backend Developer |
| Muhammet Aytaç İpekel | System Architect |
| Kerem Albayrak | Business Analyst |
| İlyas Güney | QA / Test Engineer |
| Ertuğrul Doğan | UX/UI Designer |
| Berke Göçü | Value / Finance Analyst |
| Emin İbrahimoğlu | Frontend Developer |
| Deniz Çalışkan | Project Manager |
