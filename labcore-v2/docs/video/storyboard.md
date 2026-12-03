# LabCore video storyboard

Final file: `LabCore_Group18_Video.webm` (1280x720, about 1:50, no audio). Re-create with `node docs/video/record-video.mjs` (needs PostgreSQL running through `npm run db:up`; the script reseeds, starts the API and web app, records, stops them, reseeds).

Times are video times (the file starts about 6 s before the first card because of recorder start-up, so real times are slightly later than the script's log).

| Time | Segment | On screen | Caption / content |
|---|---|---|---|
| 0:00-0:13 | Title | `cards/01-title.html` | LabCore, full title, Istinye University, SWE307, Group 18 |
| 0:13-0:20 | Problem | `cards/02-problem.html` | Survey n = 27: 74.1 % unavailable, 59.3 % waited 15+ min, 63.0 % faulty device |
| 0:20-0:28 | Root causes | `cards/03-fishbone.html` | Fishbone diagram, 24 causes |
| 0:28-0:35 | Architecture | `cards/04-architecture.html` | Layered architecture diagram, shared contract package |
| 0:35-0:43 | Tiers | `cards/05-flow.html` | React SPA, Express API, services, PostgreSQL, Docker |
| 0:43-1:33 | Live demo | Real app | See below |
| 1:33-1:44 | Value | `cards/06-value.html` | NPV −438,847 TRY, ROI −95.8 %, no payback in 5 years, decision matrix 4.10 / 5, intangible value |
| 1:44-1:50 | Closing | `cards/07-closing.html` | Team names |

Demo steps (live, real data, typed at human speed, caption bar at the bottom):

1. Student (student@labcore.test) signs in, opens Equipment, requests the Cisco switch (LAB-109) with a purpose.
2. Lab staff (staff@labcore.test) approve the request on the Reservations desk.
3. Checked out tab: staff start the return inspection, choose Faulty, describe the fault, set priority High.
4. Toast: "Fault ticket #N created and assigned to ..." (auto-assigned to the least-loaded technician, in one transaction).
5. Equipment page filtered to "Cisco": status Under maintenance. Fault tickets page: new High ticket.
6. The assigned technician (Can Öztürk, tech2@labcore.test in the recorded run) signs in, starts the ticket, resolves it with a note.
7. Equipment page: status Available again.
8. Staff open the Audit log: reservation created and approved, returned faulty, ticket created, assigned, started, resolved.
