# LabCore v2 — analysis & design diagrams

All figures of the report (sections 5.6–5.8) live here. Sources are in `src/`, rendered images (PNG at 2x, plus SVG for Mermaid sources) in `png/`.
Names, states, rules and class names follow `docs/architecture/CONTRACT.md`, `packages/shared/src/index.ts` and `apps/api/db/migrations/001_init.sql`.

## Diagrams

| Name | Type | Notation | What it shows | Owner |
|---|---|---|---|---|
| `fishbone` | Cause-and-effect (Ishikawa) | Hand-made SVG, 6 bones (Process/Methods, Policies/Rules, Information/Data, People, Technology/Tools, Environment/Resources) | Root causes of the problem "lab equipment is often unavailable, lost, or returned damaged without follow-up". | Kerem Albayrak |
| `use-case` | UML use case | System boundary, stick-figure actors, ellipses, `«include»`/`«extend»` dashed arrows, actor generalisation (Administrator is a Lab Staff) | The 13 use cases UC-01..UC-13 plus Check Eligibility, Create Fault Ticket (extends Inspect Return, extension point "device is faulty") and Assign Technician (included in Create Fault Ticket). | Kerem Albayrak |
| `activity-reservation-request` | UML activity with swimlanes | Initial/final nodes, decision diamonds C1–C4, fork/join, lanes Student / System / Lab Staff | Reservation request from catalogue to approval, rejection or cancellation, with the eligibility decision table as decisions. | Ertuğrul Doğan |
| `activity-return-inspection` | UML activity with swimlanes | Decisions, fork/join (parallel updates of the faulty-return transaction), lanes Lab Staff / System / Technician | Return inspection: OK path, faulty path with ticket creation, least-loaded assignment, repair and resolution. | Ertuğrul Doğan |
| `dfd-context` | Data flow diagram, context | Gane-Sarson (rounded process, squares for entities), flows F1–F18 | The system as one process 0 with Student, Lab Staff, Technician and Administrator. | Ertuğrul Doğan |
| `dfd-level0` | DFD level 0 | Gane-Sarson, open-ended data stores D1–D5, entity boxes with a dark corner are repeated copies | Processes 1.0–6.0, stores and all flows; external flows carry the F-numbers of the context diagram. | Ertuğrul Doğan |
| `dfd-level1` | DFD level 1 of process 4.0 | Gane-Sarson | 4.1 Record Return Inspection, 4.2 Update Equipment Status, 4.3 Create Fault Ticket, 4.4 Assign Technician, 4.5 Write Audit Entry; balanced with Level 0. | Ertuğrul Doğan |
| `er-diagram` | Entity-relationship | Mermaid `erDiagram`, crow's foot, PK/FK/UK | The tables users, equipment, reservations, fault_tickets, audit_logs with all columns and relationships (the session table `user_sessions` of connect-pg-simple is omitted). | Egemen Efe Ergün |
| `sequence-reservation-approval` | UML sequence | Mermaid `sequenceDiagram`, `alt` fragment | Staff approves a reservation: route, middleware, service, state machine, repositories, transaction, event bus, audit; 409/403 rollback branch. | Egemen Efe Ergün |
| `sequence-faulty-return` | UML sequence | Mermaid `sequenceDiagram`, `alt` fragment | Faulty return in one transaction: state machine, equipment lock, domain events, ticket creation, `LeastLoadedAssignmentStrategy.pickTechnician`, COMMIT / ROLLBACK. | Egemen Efe Ergün |
| `class-diagram` | UML class (domain) | Mermaid `classDiagram`, enumerations, associations with multiplicity | Domain entities User, Equipment, Reservation, FaultTicket, AuditLog and the status/role enumerations. | Muhammet Aytaç İpekel |
| `class-diagram-services` | UML class (design) | Mermaid `classDiagram`, `«interface»`, realization, dependency, aggregation | Services, state machines, `ReservationEligibilityPolicy`, `AssignmentStrategy` / `LeastLoadedAssignmentStrategy`, `DomainEventBus` / `AuditLogSubscriber`, repositories. | Muhammet Aytaç İpekel |
| `class-diagram-repositories` | UML class (design) | Mermaid `classDiagram`, dependency | The five repositories with key methods, `Queryable` (pool or transaction client), `Pool` and `withTransaction`; notes show which services use each repository. | Muhammet Aytaç İpekel |
| `class-diagram-errors` | UML class (design) | Mermaid `classDiagram`, generalisation | `AppError` hierarchy with HTTP status per subclass. | Muhammet Aytaç İpekel |
| `state-reservation` | UML state machine | Mermaid `stateDiagram-v2`, `action [guard] / effect` | Reservation lifecycle (pending, approved, rejected, cancelled, returned_ok, returned_faulty). | Muhammet Aytaç İpekel |
| `state-equipment` | UML state machine | Mermaid `stateDiagram-v2` | Equipment status transitions caused by reservation events, ticket resolution and retirement (derived from `EQUIPMENT_STATUS_AFTER_RESERVATION`; there is no equipment state-machine class). | Muhammet Aytaç İpekel |
| `state-ticket` | UML state machine | Mermaid `stateDiagram-v2` | Fault ticket lifecycle open → in_progress → resolved, `assign` as self-transition. | Muhammet Aytaç İpekel |
| `component` | UML component | Hand-made SVG, provided (ball) / required (socket) interfaces, `«use»` dependencies | Web SPA, `@labcore/shared`, API server components and PostgreSQL with the REST API and SQL interfaces. | Muhammet Aytaç İpekel |
| `deployment` | UML deployment | Hand-made SVG, 3D nodes, `«device»`, `«execution environment»`, `«container»`, `«artifact»` | Local deployment on a developer/lab PC: Docker containers web (nginx :8080), api (Node 22 :3000), db (PostgreSQL 16, volume `labcore-pgdata`), client browser; development mode noted. Not a public deployment. | Muhammet Aytaç İpekel |
| `architecture-layers` | Layered architecture overview | Hand-made SVG | Presentation / API / Business / Data access / Data layers, downward dependencies, cross-cutting concerns and `@labcore/shared`. | Muhammet Aytaç İpekel |
| `user-flow` | UX flowchart | Mermaid `flowchart` | Login → dashboard → task → confirmation for student, lab staff and technician. | Ertuğrul Doğan |
| `wireframe-dashboard` | Low-fidelity wireframe | Greyscale HTML/SVG with numbered annotations | Dashboard page (`/`) for lab staff: KPI cards, attention list, most faulty equipment, status overview. | Ertuğrul Doğan |
| `wireframe-equipment` | Low-fidelity wireframe | Greyscale HTML/SVG with numbered annotations | Equipment catalogue (`/equipment`): search, filters, table with status chips and role-dependent actions. | Ertuğrul Doğan |
| `wireframe-return-dialog` | Low-fidelity wireframe | Greyscale HTML/SVG with numbered annotations | Return dialog on the Reservations desk: condition OK/Faulty, fault description, priority, automatic-ticket hint. | Ertuğrul Doğan |

## How to re-render

From `labcore-v2/`:

```
node docs/diagrams/render.mjs                 # all diagrams
node docs/diagrams/render.mjs use-case dfd-level0   # selected diagrams (by basename)
```

`*.mmd` files are Mermaid (rendered locally in headless Chromium, PNG + SVG); `*.html` files are hand-made HTML/inline SVG whose diagram root has `id="diagram"` (PNG only). Outputs go to `docs/diagrams/png/`. The script exits non-zero if any diagram fails.
