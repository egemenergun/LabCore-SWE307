// LabCore v2 - SWE307 Group 18 presentation builder.
// Run from the repository root:  node docs/slides/build-slides.mjs
// Output: docs/slides/LabCore_Group18_Presentation.pptx
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PptxGenJS = require('pptxgenjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(HERE, '..');
const DIAG = (n) => path.join(DOCS, 'diagrams', 'png', `${n}.png`);
const SHOT = (n) => path.join(DOCS, 'screenshots', `${n}.png`);

// ---------- design tokens ----------
const C = {
  text: '0F172A',
  accent: '0F5E8C',
  accentLight: 'E3F0F7',
  panel: 'F1F5F9',
  muted: '64748B',
  line: 'CBD5E1',
  white: 'FFFFFF',
  warn: 'B45309',
};
const FONT = 'Arial';
const SW = 13.333; // slide width (in)
const SH = 7.5; // slide height (in)
const MX = 0.55; // side margin
const CW = SW - 2 * MX; // content width
const TOP = 1.45; // content top
const BOTTOM = 6.9; // content bottom
const CH = BOTTOM - TOP;
const TOTAL = 18;

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in (16:9)
pres.title = 'LabCore v2 - SWE307 Group 18';
pres.author = 'Group 18';
pres.company = 'Istinye University';

// ---------- helpers ----------
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

/** Places an image inside a box, preserving aspect ratio, centred (or top/left aligned). Returns the used rectangle. */
function img(slide, file, box, { valign = 'middle', halign = 'center', border = false } = {}) {
  const { w, h } = pngSize(file);
  const scale = Math.min(box.w / w, box.h / h);
  const dw = w * scale;
  const dh = h * scale;
  const x = halign === 'left' ? box.x : halign === 'right' ? box.x + box.w - dw : box.x + (box.w - dw) / 2;
  const y = valign === 'top' ? box.y : valign === 'bottom' ? box.y + box.h - dh : box.y + (box.h - dh) / 2;
  if (border) {
    slide.addShape(pres.ShapeType.rect, { x, y, w: dw, h: dh, fill: { color: C.white }, line: { color: C.line, width: 0.75 } });
  }
  slide.addImage({ path: file, x, y, w: dw, h: dh });
  return { x, y, w: dw, h: dh };
}

function text(slide, str, x, y, w, h, o = {}) {
  slide.addText(str, {
    x, y, w, h,
    fontFace: FONT,
    fontSize: o.size ?? 16,
    color: o.color ?? C.text,
    bold: o.bold ?? false,
    italic: o.italic ?? false,
    align: o.align ?? 'left',
    valign: o.valign ?? 'top',
    margin: o.margin ?? 0,
    fit: 'shrink',
    charSpacing: o.charSpacing,
    lineSpacingMultiple: o.lineSpacing,
  });
}

function bullets(slide, items, x, y, w, h, o = {}) {
  const size = o.size ?? 17;
  const out = [];
  items.forEach((it, i) => {
    if (typeof it === 'string') {
      out.push({ text: it, options: { bullet: { indent: 16 }, breakLine: true, paraSpaceAfter: o.gap ?? 7 } });
    } else {
      out.push({ text: it.b, options: { bold: true, bullet: { indent: 16 }, breakLine: false } });
      out.push({ text: it.t, options: { breakLine: true, paraSpaceAfter: o.gap ?? 7 } });
    }
  });
  slide.addText(out, {
    x, y, w, h,
    fontFace: FONT, fontSize: size, color: o.color ?? C.text,
    valign: 'top', margin: 0, fit: 'shrink',
  });
}

function panel(slide, x, y, w, h, { fill = C.panel, line = null } = {}) {
  slide.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: fill },
    line: line ? { color: line, width: 1 } : { color: fill, width: 0 },
  });
}

/** Panel with an accent-coloured heading. Returns the y at which body content may start. */
function card(slide, x, y, w, h, heading, { fill = C.panel } = {}) {
  panel(slide, x, y, w, h, { fill });
  slide.addShape(pres.ShapeType.rect, { x, y: y + 0.12, w: 0.07, h: 0.34, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
  text(slide, heading, x + 0.22, y + 0.12, w - 0.4, 0.34, { size: 15, bold: true, color: C.accent, valign: 'middle' });
  return y + 0.58;
}

function stat(slide, x, y, w, h, value, label, { dark = false } = {}) {
  panel(slide, x, y, w, h, { fill: dark ? C.accent : C.panel });
  const vsize = Math.max(14, Math.min(30, Math.floor(((w - 0.2) * 72) / (value.length * 0.62))));
  text(slide, value, x + 0.1, y + 0.08, w - 0.2, h * 0.55, {
    size: vsize, bold: true, color: dark ? C.white : C.accent, align: 'center', valign: 'middle',
  });
  text(slide, label, x + 0.05, y + h * 0.58, w - 0.1, h * 0.40, {
    size: w < 2.2 ? 11 : 12, color: dark ? C.white : C.muted, align: 'center', valign: 'top',
  });
}

function caption(slide, str, x, y, w) {
  text(slide, str, x, y, w, 0.28, { size: 11, color: C.muted, italic: true, align: 'center' });
}

let slideNo = 0;
function newSlide({ kicker, title, presenter, notes }) {
  const s = pres.addSlide();
  slideNo += 1;
  s.background = { color: C.white };
  // thin accent bar on top
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: SW, h: 0.1, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
  if (kicker) text(s, kicker.toUpperCase(), MX, 0.28, 8, 0.26, { size: 11, bold: true, color: C.accent, charSpacing: 2 });
  if (title) text(s, title, MX, 0.54, CW, 0.75, { size: 30, bold: true, valign: 'middle' });
  // footer
  s.addShape(pres.ShapeType.line, { x: MX, y: 7.0, w: CW, h: 0, line: { color: C.line, width: 0.75 } });
  text(s, presenter ? `Presenter: ${presenter}` : '', MX, 7.06, 8.2, 0.26, { size: 10, color: C.muted });
  text(s, 'LabCore v2  |  SWE307 Group 18', SW - MX - 6.0, 7.06, 4.9, 0.26, { size: 10, color: C.muted, align: 'right' });
  text(s, `${slideNo} / ${TOTAL}`, SW - MX - 0.95, 7.06, 0.95, 0.26, { size: 10, bold: true, color: C.accent, align: 'right' });
  s.addNotes(notes.replace(/\s+/g, ' ').trim());
  return s;
}

function table(slide, rows, x, y, w, colW, o = {}) {
  const fs = o.size ?? 12;
  const body = rows.map((r, ri) =>
    r.map((c) => {
      const cell = typeof c === 'object' && c !== null && 'text' in c ? c : { text: String(c) };
      const head = ri === 0;
      return {
        text: cell.text,
        options: {
          bold: head || cell.bold || false,
          color: head ? C.white : cell.color ?? C.text,
          fill: { color: head ? C.accent : cell.fill ?? (ri % 2 === 0 ? C.panel : C.white) },
          align: cell.align ?? (o.alignCols?.[r.indexOf(c)] ?? 'left'),
          valign: 'middle',
          fontFace: FONT,
          fontSize: fs,
        },
      };
    }),
  );
  slide.addTable(body, {
    x, y, w, colW,
    rowH: o.rowH ?? 0.34,
    border: { type: 'solid', pt: 0.5, color: C.line },
    margin: [0.03, 0.08, 0.03, 0.08],
  });
}

// =====================================================================
// 1  Title
// =====================================================================
{
  const s = newSlide({
    presenter: 'Egemen Efe Ergün (Group Leader)',
    notes: `Good morning. We are Group 18, eight students from Sections 1 and 2 of SWE307. Our project is LabCore, a smart lab equipment checkout and automated fault management system for the İstinye University laboratories. The idea in one sentence: when a device comes back broken, the system itself creates a fault ticket, locks the device and assigns a technician, all in one database transaction. We built it in two iterations: a Flask and SQLite prototype, then the final React, Node.js and PostgreSQL system. Today we cover the architecture, analysis and design models, the alternatives, the value calculations and a live demo. Each member will explain their own part. Likely question: why did you build instead of buy? Answer: the weighted decision matrix scored our custom build 4.10 against 3.60 for the next best option.`,
  });
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0.1, w: 0.35, h: SH - 0.1, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
  text(s, 'SWE307 SYSTEMS ANALYSIS AND DESIGN  |  İSTİNYE UNIVERSITY  |  GROUP 18', 0.95, 0.75, 11.5, 0.3, { size: 12, bold: true, color: C.accent, charSpacing: 2 });
  text(s, 'LabCore', 0.95, 1.2, 11, 1.1, { size: 60, bold: true });
  text(s, 'Smart Lab Equipment Checkout and Automated Fault Management System', 0.95, 2.3, 11.8, 0.9, { size: 24, color: C.text });
  text(s, 'Browse, reserve, approve, inspect on return, repair ticket, available again: one audited workflow.', 0.95, 3.3, 11.3, 0.5, { size: 15, color: C.muted });
  const team = [
    ['Egemen Efe Ergün', 'Backend Developer, Group Leader'],
    ['Muhammet Aytaç İpekel', 'System Architect'],
    ['Kerem Albayrak', 'Business Analyst'],
    ['İlyas Güney', 'QA / Test Engineer'],
    ['Ertuğrul Doğan', 'UX/UI Designer'],
    ['Berke Göçü', 'Value / Finance Analyst'],
    ['Emin İbrahimoğlu', 'Frontend Developer'],
    ['Deniz Çalışkan', 'Project Manager'],
  ];
  const cw = 2.85;
  const chh = 0.95;
  team.forEach(([n, r], i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.95 + col * (cw + 0.18);
    const y = 4.1 + row * (chh + 0.2);
    panel(s, x, y, cw, chh);
    text(s, n, x + 0.15, y + 0.1, cw - 0.3, 0.4, { size: 15, bold: true, valign: 'middle' });
    text(s, r, x + 0.15, y + 0.5, cw - 0.3, 0.4, { size: 11.5, color: C.accent, valign: 'top' });
  });
}

// =====================================================================
// 2  Problem and fishbone
// =====================================================================
{
  const s = newSlide({
    kicker: 'Problem definition', title: 'Lab equipment is unavailable, lost, or returned broken',
    presenter: 'Kerem Albayrak',
    notes: `Four faculty labs lend instruments, microcontroller kits, VR headsets and 3D printers. The process is manual: paper logbooks, spreadsheets, e-mail. We found three core problems. First, unavailability: students cannot see whether a device is free. Second, loss and overdue loans: nobody can say who holds what, and students with overdue items can borrow again. Third, damage without follow-up: a broken return is reported verbally, with no ticket, no owner and no priority. We structured the causes in an Ishikawa diagram with six bones: process, people, technology, policies, information and environment. Every bone maps to requirements. The evidence comes from our survey of 27 students: 74.1 percent had found a needed device unavailable, 63.0 percent had received a faulty device, and 59.3 percent waited 15 minutes or more. A lab-staff interview showed that the lab already has online booking, but faults are recorded separately and are not linked to reservations. Likely question: how strong is the evidence? Answer honestly: 27 student responses and one staff interview from a research lab; observation and a second survey were planned but not conducted.`,
  });
  bullets(s, [
    { b: 'Unavailability: ', t: '74.1 % of 27 surveyed students met an unavailable device' },
    { b: 'Loss and overdue: ', t: 'no reliable loan record or overdue flag' },
    { b: 'Damage without follow-up: ', t: '63.0 % received a faulty device; faults not linked to bookings' },
  ], MX, TOP + 0.05, 4.7, 2.7, { size: 16, gap: 10 });
  panel(s, MX, 4.55, 4.7, 2.2, { fill: C.accentLight });
  text(s, 'Effect analysed', MX + 0.2, 4.68, 4.3, 0.3, { size: 12, bold: true, color: C.accent });
  text(s, '"Lab equipment is often unavailable, lost, or returned damaged without follow-up."', MX + 0.2, 5.0, 4.3, 1.0, { size: 16, italic: true });
  text(s, 'Four labs: B-Block Electronics, A-Block IoT, C-Block Digital Design, C-Block Media Studio', MX + 0.2, 6.0, 4.3, 0.65, { size: 12, color: C.muted });
  const r = img(s, DIAG('fishbone'), { x: 5.5, y: TOP, w: SW - MX - 5.5, h: CH - 0.35 }, { border: true });
  caption(s, 'Fishbone (Ishikawa): 6 bones, each mapped to requirements', 5.5, r.y + r.h + 0.05, SW - MX - 5.5);
}

// =====================================================================
// 3  Objectives, scope, stakeholders
// =====================================================================
{
  const s = newSlide({
    kicker: 'Problem definition', title: 'Objectives, scope and stakeholders',
    presenter: 'Kerem Albayrak',
    notes: `We set seven SMART objectives. The key ones: live availability with online booking, automatic loan rules, one-transaction fault handling, a dashboard, and accountability through an audit log and role-based access. Scope: 13 in-scope items, from login with four roles to the audit log and Docker deployment. Out of scope are cloud hosting, university single sign-on, e-mail or SMS notifications, RFID scanning, procurement and fines, because they need agreements or hardware we do not have. We identified nine stakeholders and rated interest and influence: students, lab staff, technicians, the lab coordinator, the IT department, the KVKK data protection officer, procurement, the instructor and our own team. Likely question: why no single sign-on? Answer: it needs IT department credentials and approval; it is listed as future work.`,
  });
  const cw = (CW - 0.4) / 3;
  const ys = TOP;
  const h = CH - 0.1;
  let by = card(s, MX, ys, cw, h, 'SMART objectives');
  bullets(s, [
    'Live availability and online booking',
    'Loan rules C1-C4 enforced automatically',
    'Less staff effort per loan and return',
    'Every faulty return traced: ticket in one transaction',
    'Dashboard, audit log, RBAC, KVKK care',
  ], MX + 0.22, by, cw - 0.4, h - 0.7, { size: 15, gap: 9 });
  by = card(s, MX + cw + 0.2, ys, cw, h, 'Scope');
  bullets(s, [
    { b: 'In: ', t: '4 roles, catalogue, reservations, return inspection' },
    { b: 'In: ', t: 'automated fault workflow, technician tickets' },
    { b: 'In: ', t: 'dashboard, audit log, user admin, Docker' },
    { b: 'Out: ', t: 'cloud hosting, SSO, e-mail/SMS, RFID' },
    { b: 'Out: ', t: 'procurement, fines, native mobile apps' },
  ], MX + cw + 0.42, by, cw - 0.4, h - 0.7, { size: 15, gap: 9 });
  by = card(s, MX + 2 * (cw + 0.2), ys, cw, h, '9 stakeholders');
  bullets(s, [
    'Students (borrowers), lab staff, technicians',
    'Lab coordinator / faculty management',
    'IT department, KVKK data protection officer',
    'Procurement / finance office',
    'Course instructor, project team',
  ], MX + 2 * (cw + 0.2) + 0.22, by, cw - 0.4, h - 0.7, { size: 15, gap: 9 });
}

// =====================================================================
// 4  Literature and market gap
// =====================================================================
{
  const s = newSlide({
    kicker: 'Literature and market', title: 'Reservation and repair tools exist, but not linked',
    presenter: 'Emin İbrahimoğlu',
    notes: `We reviewed 12 academic sources and checked every one by DOI against Crossref; sources we could not verify were discarded. They fall into five themes: university lab asset management and reservation, asset tracking and smart campus, maintenance and ticket assignment, usability and acceptance, and role-based access control. We also compared the status quo and nine market products in six groups, such as Snipe-IT, Cheqroom, Jira Service Management, LibreBooking and UpKeep. The pattern is clear: reservation tools manage who holds a device, asset managers record custody, and incident platforms route repairs. In the documentation we consulted, none links a faulty return to an automatic ticket. That is the gap LabCore fills. Likely question: is auto-assignment new? Answer: no, Jira documents it; our contribution is attaching it to the return event.`,
  });
  stat(s, MX, TOP, 2.3, 1.25, '12', 'DOI-verified papers', { dark: true });
  stat(s, MX + 2.45, TOP, 2.3, 1.25, '9', 'market products compared');
  bullets(s, [
    'Lab asset management and reservation',
    'Asset tracking, smart campus (RFID, IoT)',
    'Maintenance and ticket assignment (ITIL)',
    'Usability and acceptance (TAM)',
    'Role-based access control (RBAC)',
  ], MX, TOP + 1.5, 4.75, 3.3, { size: 15, gap: 8 });
  const Y = { text: 'Yes', fill: C.accentLight, bold: true, color: C.accent, align: 'center' };
  const rows = [
    ['Feature', 'Paper / Excel', 'Snipe-IT', 'Cheqroom', 'JSM / ServiceNow', 'Booked / LibreBooking', 'LabCore v2'],
    ['Reservation workflow', 'Manual', 'Partial', 'Yes', 'No', 'Yes', Y],
    ['Return inspection', 'Informal', 'Partial', 'Not doc.', 'No', 'Not doc.', Y],
    ['Auto fault ticket from return', 'No', 'No', 'Not doc.', 'No (custom)', 'No', Y],
    ['Auto technician assignment', 'No', 'No', 'Not doc.', 'Yes (rules)', 'No', { ...Y, text: 'Yes (least loaded)' }],
    ['Audit log', 'No', 'Partial', 'Not doc.', 'Not doc.', 'Not doc.', Y],
    ['Self-hosted, KVKK residency', 'Local files', 'Yes', 'Not doc.', 'Not doc.', 'LibreBooking: yes', Y],
  ];
  const tx = 5.6;
  table(s, rows, tx, TOP, SW - MX - tx, [1.45, 0.82, 0.75, 0.8, 0.95, 1.0, 0.96], { size: 10.5, rowH: 0.52 });
  text(s, '"Not doc." = not documented on the vendor pages consulted on 1 Dec 2026; it does not prove the feature is absent.', tx, TOP + 3.85, SW - MX - tx, 0.5, { size: 11, italic: true, color: C.muted });
  panel(s, tx, TOP + 4.4, SW - MX - tx, 1.0, { fill: C.accentLight });
  text(s, 'Gap: no reviewed product ties a faulty return to an automatic ticket and technician. LabCore does, in one transaction.', tx + 0.2, TOP + 4.45, SW - MX - tx - 0.4, 0.9, { size: 15, bold: true, color: C.accent, valign: 'middle' });
}

// =====================================================================
// 5  Requirements and use cases
// =====================================================================
{
  const s = newSlide({
    kicker: 'Requirements', title: 'Requirements and use cases',
    presenter: 'Kerem Albayrak',
    notes: `We specified 29 functional requirements, FR-01 to FR-29, prioritised with MoSCoW, and 24 non-functional requirements covering security, performance, usability and accessibility. They are modelled as 13 use cases for four actors: student, lab staff, technician and administrator, where the administrator is a specialisation of lab staff. The central use case is Inspect Return: it extends to Create Fault Ticket when the device is faulty and includes Assign Technician. A traceability matrix links each requirement to a use case, an API endpoint and test cases, so nothing is untested. Fact-finding used a student survey with 27 responses, an interview with a lab staff member and a document review of lab rules and cabinets. The interview set two rules: at most three active loans and at most seven days per loan. Observation and a staff survey were planned but not conducted. Likely question: how did you gather requirements? Answer: from those three techniques; results are in section 5.4.`,
  });
  stat(s, MX, TOP, 2.2, 1.2, '29', 'functional req.', { dark: true });
  stat(s, MX + 2.35, TOP, 2.2, 1.2, '24', 'non-functional req.');
  stat(s, MX, TOP + 1.35, 2.2, 1.2, '13', 'use cases');
  stat(s, MX + 2.35, TOP + 1.35, 2.2, 1.2, '4', 'actors');
  bullets(s, [
    'MoSCoW priorities, acceptance criterion per FR',
    'Inspect Return extends Create Fault Ticket',
    'Fact-finding: survey (n = 27), staff interview, document review',
    'Traceability: FR to use case to endpoint to test',
  ], MX, TOP + 2.8, 4.55, 2.6, { size: 15, gap: 8 });
  const bx = 5.4;
  const r = img(s, DIAG('use-case'), { x: bx, y: TOP, w: SW - MX - bx, h: CH - 0.35 }, { border: true });
  caption(s, 'UML use case diagram: 13 use cases, Administrator generalises Lab Staff', bx, r.y + r.h + 0.05, SW - MX - bx);
}

// =====================================================================
// 6  Process, WBS, Gantt, critical path
// =====================================================================
{
  const s = newSlide({
    kicker: 'Project management', title: 'Process model, WBS and critical path',
    presenter: 'Deniz Çalışkan',
    notes: `We chose an iterative-incremental process that borrows Scrum roles and one-week sprints, but keeps a plan-driven skeleton: a work breakdown structure, PERT and a cost baseline. Waterfall and V-model were rejected for late feedback, spiral for overhead, and pure Scrum because the course needs a baseline. The WBS has 7 phases and 28 work packages, each with one owner. The PERT calculation gives an expected duration of 49.83 working days against 50 available, sigma 1.48 days. The critical path has 14 activities from project charter to report assembly. The analytical probability of finishing by Friday 4 December is 54.5 percent, our Monte-Carlo check gives 31.4 percent. So schedule risk is high and we say so. Likely question: why was iteration 1 a prototype? Answer: to validate business rules early and retire risk.`,
  });
  stat(s, MX, TOP, 1.95, 1.15, '28', '7 phases, work packages', { dark: true });
  stat(s, MX + 2.05, TOP, 1.95, 1.15, '49.83 d', 'PERT duration (σ 1.48)');
  stat(s, MX, TOP + 1.3, 1.95, 1.15, '14', 'critical activities');
  stat(s, MX + 2.05, TOP + 1.3, 1.95, 1.15, '54.5 %', 'on time (MC: 31.4 %)');
  bullets(s, [
    'Iterative-incremental, Scrum-inspired',
    '1-week sprints, 2 iterations: Flask, then React/Node/PG',
    'Critical path: charter, interviews, requirements, decision table, SQLite, Flask UI, fault workflow, domain, API, tests, report',
  ], MX, TOP + 2.7, 4.0, 2.7, { size: 14, gap: 8 });
  const bx = 4.85;
  const r = img(s, DIAG('gantt'), { x: bx, y: TOP, w: SW - MX - bx, h: CH - 0.35 }, { border: true });
  caption(s, 'Gantt plan 28 Sep to 4 Dec 2026 (critical path from CPM forward/backward pass)', bx, r.y + r.h + 0.05, SW - MX - bx);
}

// =====================================================================
// 7  Effort estimation
// =====================================================================
{
  const s = newSlide({
    kicker: 'Project management', title: 'Effort estimation: function points and COCOMO',
    presenter: 'Berke Göçü, Deniz Çalışkan',
    notes: `For size we counted IFPUG function points from the real database tables and API endpoints: 5 internal logical files, 14 inputs, 1 output and 9 inquiries gives 131 unadjusted points. The 14 general system characteristics sum to 39, so the value adjustment factor is 1.04 and adjusted points are 136.24. At 50 lines per function point for TypeScript that is 6,812 lines, or 6.8 KLOC. Basic COCOMO organic gives 18.00 person-months over 7.5 months. Intermediate COCOMO, with an effort adjustment factor of 1.3184, gives 31.63 person-months over 9.29 months. Our team capacity is only 800 hours, about 5.26 person-months, so the model is 3.4 to 6 times larger than what students deliver; that is why costs use actual hours. Likely question: why the gap? Answer: COCOMO assumes professional full-time staff and nominal schedule; we were part-time and compressed.`,
  });
  const colW = 3.7;
  // FPA
  let by = card(s, MX, TOP, colW, 3.35, 'Function points (IFPUG)');
  text(s, 'ILF 35 + EI 55 + EO 7 + EQ 34', MX + 0.22, by - 0.02, colW - 0.4, 0.3, { size: 12, color: C.muted });
  stat(s, MX + 0.2, by + 0.35, 1.05, 1.15, '131', 'UFP');
  stat(s, MX + 1.33, by + 0.35, 1.05, 1.15, '1.04', 'VAF (TDI 39)');
  stat(s, MX + 2.46, by + 0.35, 1.05, 1.15, '136.24', 'AFP', { dark: true });
  text(s, 'AFP = UFP x (0.65 + 0.01 x TDI) = 131 x 1.04', MX + 0.22, by + 1.7, colW - 0.4, 0.5, { size: 12, color: C.text });
  // LOC
  by = card(s, MX + colW + 0.2, TOP, colW, 3.35, 'Size in code');
  stat(s, MX + colW + 0.4, by + 0.1, colW - 0.4, 1.15, '6,812 LOC', '136.24 AFP x 50 LOC/FP (TypeScript)', { dark: true });
  text(s, '= 6.812 KLOC of hand-written application code, without tests, configuration or SQL.', MX + colW + 0.42, by + 1.45, colW - 0.45, 0.8, { size: 12, color: C.text });
  // COCOMO table
  const cx = MX + 2 * (colW + 0.2);
  const cwid = SW - MX - cx;
  by = card(s, cx, TOP, cwid, 3.35, 'COCOMO (organic)');
  table(s, [
    ['', 'Basic', 'Intermediate'],
    ['Formula', '2.4 KLOC^1.05', '3.2 KLOC^1.05 x EAF'],
    ['EAF', '-', '1.3184'],
    ['Effort', '18.00 PM', '31.63 PM'],
    ['Duration', '7.50 months', '9.29 months'],
    ['Staff', '2.40', '3.40'],
  ], cx + 0.2, by, cwid - 0.4, [0.8, 1.15, cwid - 0.4 - 1.95], { size: 11, rowH: 0.4 });
  // insight
  panel(s, MX, TOP + 3.55, CW, 1.8, { fill: C.accentLight });
  text(s, 'Reality check', MX + 0.25, TOP + 3.65, 4, 0.3, { size: 13, bold: true, color: C.accent });
  bullets(s, [
    'Team capacity: 8 students x 10 weeks x 10 h = 800 h = 5.26 person-months',
    'Model effort is 3.42x (basic) to 6.01x (intermediate) the capacity: COCOMO assumes full-time professionals',
    'Cost analysis therefore charges the actual 800 h; COCOMO-equivalent cost is shown only as a sensitivity case',
  ], MX + 0.25, TOP + 4.0, CW - 0.5, 1.3, { size: 14, gap: 5 });
}

// =====================================================================
// 8  Analysis models
// =====================================================================
{
  const s = newSlide({
    kicker: 'Analysis models', title: 'Activity diagram, DFD and decision table',
    presenter: 'Ertuğrul Doğan, Berke Göçü',
    notes: `Three analysis views describe the same workflow. Ertuğrul: the UML activity diagram with swimlanes shows the return inspection for lab staff, system and technician, including the fork and join where the faulty-return updates run in parallel. The data flow diagrams use Gane-Sarson notation: a context diagram, a Level 0 with six processes and five data stores, and a Level 1 for Handle Returns, balanced across levels. Berke: the decision table has four conditions, C1 to C4, so 2 to the 4th gives 16 rules. The code checks them in order and the first false condition decides the response: not available, overdue, maximum three reservations, or invalid due date. Only one of the 16 rules creates a reservation. Likely question: what is balancing? Answer: inputs and outputs of a process equal those of its decomposition.`,
  });
  const c1 = { x: MX, y: TOP, w: 3.7, h: CH - 0.4 };
  const r1 = img(s, DIAG('activity-return-inspection'), c1, { border: true, valign: 'top' });
  caption(s, 'Activity: return inspection (swimlanes)', c1.x, r1.y + r1.h + 0.04, c1.w);
  const c2x = MX + 3.9;
  const c2w = 4.9;
  const r2 = img(s, DIAG('dfd-level0'), { x: c2x, y: TOP, w: c2w, h: 3.0 }, { border: true, valign: 'top' });
  caption(s, 'DFD Level 0 (Gane-Sarson): 6 processes, 5 stores', c2x, r2.y + r2.h + 0.04, c2w);
  bullets(s, [
    'Context, Level 0 and Level 1 (Handle Returns)',
    'Balanced: flows F1-F18 trace across levels',
    'Fork/join shows the parallel faulty-return updates',
  ], c2x, TOP + 3.5, c2w, 1.8, { size: 13, gap: 6 });
  const c3x = c2x + c2w + 0.25;
  const c3w = SW - MX - c3x;
  let by = card(s, c3x, TOP, c3w, CH - 0.1, 'Decision table');
  table(s, [
    ['Cond.', 'If false'],
    ['C1 available', '409 not available'],
    ['C2 no overdue', '409 overdue'],
    ['C3 under 3 active', '409 max 3'],
    ['C4 due ≤ 7 d', '400 invalid'],
  ], c3x + 0.15, by, c3w - 0.3, [1.35, c3w - 0.3 - 1.35], { size: 11, rowH: 0.4 });
  text(s, '2^4 = 16 rules; only Y,Y,Y,Y creates a pending reservation. Evaluated in order C1 to C4.', c3x + 0.2, by + 2.2, c3w - 0.4, 0.8, { size: 12, color: C.text });
  text(s, 'Return table: 2^3 = 8 rules reduced to 4.', c3x + 0.2, by + 3.1, c3w - 0.4, 0.6, { size: 12, color: C.muted });
}

// =====================================================================
// 9  Architecture
// =====================================================================
{
  const s = newSlide({
    kicker: 'Architecture', title: 'Layered architecture and deployment',
    presenter: 'Muhammet Aytaç İpekel',
    notes: `LabCore is a three-tier web application whose server is layered: presentation in the React app, an API layer of middleware and thin routes, a business layer with services, state machines and the assignment strategy, a data-access layer with repositories, and PostgreSQL. A layer only calls the one below, so routes never run SQL and repositories never hold business rules. A shared package, labcore shared, holds the types, Zod schemas and transition tables used by both front end and back end, so the contract cannot drift. The stack is Node 22 with TypeScript and Express 5, React 19, PostgreSQL 16 and Docker Compose. It deploys locally; the full profile starts database, API and an nginx web container on port 8080. Likely question: why PostgreSQL over SQLite? Answer: row locks, partial unique indexes and real concurrency; SQLite was our prototype.`,
  });
  const lx = MX;
  const lw = 6.4;
  const r1 = img(s, DIAG('architecture-layers'), { x: lx, y: TOP, w: lw, h: CH - 0.35 }, { border: true });
  caption(s, 'Layers: presentation, API, business, data access, data (+ @labcore/shared)', lx, r1.y + r1.h + 0.05, lw);
  const rx = lx + lw + 0.3;
  const rw = SW - MX - rx;
  const r2 = img(s, DIAG('deployment'), { x: rx, y: TOP, w: rw, h: 2.9 }, { border: true, valign: 'top' });
  caption(s, 'UML deployment: Docker Compose on one machine', rx, r2.y + r2.h + 0.04, rw);
  bullets(s, [
    { b: 'Front end: ', t: 'React 19, Vite, TanStack Query, Tailwind' },
    { b: 'API: ', t: 'Node 22, TypeScript, Express 5, Zod' },
    { b: 'Data: ', t: 'PostgreSQL 16, server-side sessions' },
    { b: 'Rule: ', t: 'a layer calls only the layer below' },
  ], rx, TOP + 3.4, rw, 2.0, { size: 14, gap: 6 });
}

// =====================================================================
// 10  Design: sequence, state, patterns
// =====================================================================
{
  const s = newSlide({
    kicker: 'Software design', title: 'Faulty-return sequence, state machine, patterns',
    presenter: 'Muhammet Aytaç İpekel',
    notes: `The sequence diagram shows the heart of the system. Staff mark a return as faulty; the service opens one transaction, locks the reservation and equipment rows, the state machine allows approved to returned faulty, equipment becomes under maintenance, the assignment strategy picks the technician with the fewest open tickets, a ticket is inserted, audit events are written, and commit. Any failure rolls everything back. The reservation state machine has six states, and its transition table lives in the shared package. We applied six design patterns: State, Repository, Observer for audit events, Strategy for technician assignment, Chain of Responsibility for middleware, and Unit of Work for transactions, plus dependency injection in a composition root. The class diagrams are in report section 5.7.1. Likely question: is Strategy over-engineering with one strategy? Answer: it is a prepared extension point; the cost is one interface.`,
  });
  const lx = MX;
  const lw = 5.3;
  const r1 = img(s, DIAG('sequence-faulty-return'), { x: lx, y: TOP, w: lw, h: CH - 0.35 }, { border: true });
  caption(s, 'Sequence: faulty return in one transaction', lx, r1.y + r1.h + 0.05, lw);
  const rx = lx + lw + 0.3;
  const rw = SW - MX - rx;
  const r2 = img(s, DIAG('state-reservation'), { x: rx, y: TOP, w: rw, h: 2.35 }, { border: true, valign: 'top' });
  caption(s, 'State machine: reservation lifecycle (6 states)', rx, r2.y + r2.h + 0.04, rw);
  const py = TOP + 2.8;
  const pats = [
    ['State', 'domain/ReservationStateMachine.ts'],
    ['Repository', 'repositories/*Repository.ts'],
    ['Observer', 'domain/events.ts (audit)'],
    ['Strategy', 'assignment/LeastLoaded...ts'],
    ['Chain of Resp.', 'middleware (auth, role, validate)'],
    ['Unit of Work', 'db/pool.ts withTransaction'],
  ];
  const pw = (rw - 0.2) / 2;
  pats.forEach(([n, f], i) => {
    const x = rx + (i % 2) * (pw + 0.2);
    const y = py + Math.floor(i / 2) * 0.85;
    panel(s, x, y, pw, 0.75);
    text(s, n, x + 0.14, y + 0.07, pw - 0.28, 0.3, { size: 13, bold: true, color: C.accent });
    text(s, f, x + 0.14, y + 0.4, pw - 0.28, 0.3, { size: 10.5, color: C.muted });
  });
  text(s, '6 patterns + dependency injection (container.ts)', rx, py + 2.6, rw, 0.3, { size: 12, color: C.muted, italic: true });
}

// =====================================================================
// 11  Data model, API, security / KVKK
// =====================================================================
{
  const s = newSlide({
    kicker: 'Data, API and security', title: 'Data model, REST API and security / KVKK',
    presenter: 'Egemen Efe Ergün',
    notes: `The schema has five business tables: users, equipment, reservations, fault tickets and audit logs, plus a session table. Native PostgreSQL enums restrict status values, and a partial unique index allows at most one pending or approved reservation per equipment, so even a race between two students is stopped by the database with a 409. The REST API under slash api uses JSON, Zod validation shared with the front end, pagination and one error envelope with codes 400, 401, 403, 404, 409 and 429. Security: bcrypt cost 12, server-side sessions with httpOnly cookie, role checks per route and per object, rate limiting of ten login attempts per 15 minutes, helmet headers and parameterised SQL. For KVKK we store minimal data, keep it on university infrastructure and log every change. Likely question: is it legally compliant? Answer: it is a technical self-assessment; the university data controller must confirm.`,
  });
  const ex = MX;
  const ew = 4.1;
  const r1 = img(s, DIAG('er-diagram'), { x: ex, y: TOP, w: ew, h: CH - 0.35 }, { border: true });
  caption(s, 'ER diagram: 5 business tables', ex, r1.y + r1.h + 0.05, ew);
  const mx = ex + ew + 0.3;
  const mw = (SW - MX - mx - 0.25) / 2;
  let by = card(s, mx, TOP, mw, CH - 0.1, 'Data and API');
  bullets(s, [
    'Native enums for roles and statuses',
    'Partial unique index: one active reservation per item',
    'REST /api, JSON, Zod schemas shared with the web app',
    'Pagination and one error envelope: 400, 401, 403, 404, 409, 429',
    'Row locks (FOR UPDATE) + one transaction per use case',
  ], mx + 0.2, by, mw - 0.35, CH - 0.8, { size: 13.5, gap: 8 });
  const sx = mx + mw + 0.25;
  by = card(s, sx, TOP, mw, CH - 0.1, 'Security and KVKK');
  bullets(s, [
    'bcrypt cost 12, server-side httpOnly sessions',
    'RBAC per route and per object; audit log',
    'Login limited to 10 tries / 15 min; helmet; parameterised SQL',
    'Data minimisation: name, e-mail, student no.',
    'Self-hosted: no cross-border transfer',
  ], sx + 0.2, by, mw - 0.35, CH - 0.8, { size: 13.5, gap: 8 });
}

// =====================================================================
// 12  Alternatives and decision matrix
// =====================================================================
{
  const s = newSlide({
    kicker: 'Alternatives', title: 'Five alternatives, one weighted decision',
    presenter: 'Berke Göçü',
    notes: `We compared five alternatives: A1 commercial SaaS, A2 Snipe-IT plus osTicket, A3 spreadsheet and e-mail, A4 our custom React, Node and PostgreSQL system, and A5 the Flask and SQLite prototype. Seven weighted criteria: fit to workflow 25 percent, cost 15, KVKK 15, time and risk 15, and usability, maintainability and scalability 10 each. Cost scores come from a five-year total cost of ownership with a transparent formula. A4 wins with 4.10, then A5 with 3.60, A2 3.40, A1 3.35 and A3 2.65. We tested robustness: with equal weights A4 still leads with 4.00, and with the fit weight lowered to 15 percent it scores 3.98. Likely question: are the scores subjective? Answer: partly; that is why we show the sensitivity checks, and the cost column is computed from stated assumptions rather than judged.`,
  });
  const rows = [
    ['Criterion', 'Weight', 'A1 SaaS', 'A2 Snipe-IT + osTicket', 'A3 Sheet + e-mail', 'A4 Custom (chosen)', 'A5 Flask / SQLite'],
    ['Fit to workflow (auto fault ticket)', '25 %', '3', '3', '1', '5', '4'],
    ['Cost (5-year TCO)', '15 %', '1', '3', '5', '3', '3'],
    ['KVKK / data residency', '15 %', '2', '4', '2', '5', '5'],
    ['Usability', '10 %', '5', '3', '3', '4', '3'],
    ['Maintainability / extensibility', '10 %', '4', '3', '2', '4', '3'],
    ['Implementation time / risk', '15 %', '5', '4', '5', '3', '4'],
    ['Scalability', '10 %', '5', '4', '1', '4', '2'],
    [{ text: 'Weighted total', bold: true }, '100 %',
      { text: '3.35', bold: true }, { text: '3.40', bold: true }, { text: '2.65', bold: true },
      { text: '4.10', bold: true, fill: C.accent, color: C.white }, { text: '3.60', bold: true }],
    [{ text: '5-year TCO (TRY)', color: C.muted }, '', '1,192,364', '692,200', '139,430', '719,322', '579,253'],
  ];
  const center = (r) => r.map((c, i) => (i >= 1 && typeof c === 'string' ? { text: c, align: 'center' } : typeof c === 'object' && i >= 1 ? { ...c, align: 'center' } : c));
  const out = rows.map((r, i) => (i === 0 ? r.map((c, j) => (j >= 1 ? { text: c, align: 'center' } : c)) : center(r)));
  table(s, out, MX, TOP, CW, [3.3, 0.9, 1.45, 2.0, 1.55, 1.7, 1.33], { size: 12.5, rowH: 0.42 });
  const y2 = TOP + 4.4;
  const w3 = (CW - 0.4) / 3;
  stat(s, MX, y2, w3, 0.95, 'A4 = 4.10', 'ranks first: A4 > A5 > A2 > A1 > A3', { dark: true });
  stat(s, MX + w3 + 0.2, y2, w3, 0.95, 'A4 = 4.00', 'equal weights (A5 3.43, A1 3.57)');
  stat(s, MX + 2 * (w3 + 0.2), y2, w3, 0.95, 'A4 = 3.98', 'fit weight lowered to 15 %');
}

// =====================================================================
// 13  Feasibility
// =====================================================================
{
  const s = newSlide({
    kicker: 'Feasibility', title: 'Feasibility: five dimensions',
    presenter: 'Berke Göçü',
    notes: `We assessed five dimensions. Operational: the system keeps the existing request, approval, hand-over, return and inspection sequence, so no organisational change is needed. Technical: mature open-source stack, tens of users and about 840 loans a year; main risks are races and half-finished workflows, mitigated by the partial unique index and the single transaction. Legal: KVKK Law 6698 applies; we minimise data, keep it in Türkiye and log access, but the university data protection officer must confirm the legal basis and the VERBIS position. Schedule: feasible only with high risk, 54.5 percent analytical and 31.4 percent simulated probability. Economic: not feasible as a cash-saving investment. NPV is minus 438,847 lira because the credited benefit is only 5,600 lira a year. The value is intangible: traceability and fault visibility. Likely question: why build it then? Answer: it fixes the problems students reported, faulty devices and missing follow-up, but it is a service-quality decision, not a saving.`,
  });
  const items = [
    ['Operational', 'Feasible', 'Keeps the request, approve, return, inspect sequence; role-based screens, no process change.', false],
    ['Technical', 'Feasible', 'Mature open-source stack. Races handled by a partial unique index; one transaction for the fault workflow.', false],
    ['Legal (KVKK)', 'Feasible, subject to DPO', 'Data minimised, self-hosted in Türkiye. University DPO must confirm legal basis and VERBIS.', true],
    ['Schedule', 'High risk', '49.83 d expected vs 50 available; 54.5 % on time (Monte-Carlo 31.4 %); almost no float.', true],
    ['Economic', 'Not feasible as cash saving', 'NPV -438,847 TRY, ROI -95.8 %, no payback in 5 years. Value is intangible.', true],
  ];
  const cw = (CW - 0.2 * 2) / 3;
  items.forEach(([n, v, d, warn], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = MX + col * (cw + 0.2);
    const y = TOP + row * 2.75;
    const h = 2.55;
    panel(s, x, y, cw, h);
    s.addShape(pres.ShapeType.rect, { x, y: y + 0.15, w: 0.07, h: 0.4, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
    text(s, n, x + 0.25, y + 0.15, cw - 0.4, 0.4, { size: 18, bold: true, valign: 'middle' });
    panel(s, x + 0.25, y + 0.7, Math.min(cw - 0.5, 0.45 + v.length * 0.115), 0.36, { fill: warn ? 'FDE7C8' : C.accentLight });
    text(s, v, x + 0.35, y + 0.7, cw - 0.6, 0.36, { size: 12, bold: true, color: warn ? C.warn : C.accent, valign: 'middle' });
    text(s, d, x + 0.25, y + 1.2, cw - 0.5, 1.25, { size: 14 });
  });
  // sixth tile: overall verdict
  const x6 = MX + 2 * (cw + 0.2);
  const y6 = TOP + 2.75;
  panel(s, x6, y6, cw, 2.55, { fill: C.accent });
  text(s, 'Verdict', x6 + 0.25, y6 + 0.2, cw - 0.5, 0.35, { size: 13, bold: true, color: C.white });
  text(s, 'Build it for service quality and traceability, not for savings.', x6 + 0.25, y6 + 0.65, cw - 0.5, 1.7, { size: 20, bold: true, color: C.white });
}

// =====================================================================
// 14  Value
// =====================================================================
{
  const s = newSlide({
    kicker: 'Value and benefit', title: 'Value: an honest negative NPV, intangible value',
    presenter: 'Berke Göçü',
    notes: `All values are Turkish lira. Initial investment is 272,400: 800 development hours at 300 per hour, 10 percent contingency and training. Operating cost is 54,456 a year. We use the interview figures: about 7.5 loans a week per lab, 840 loans a year in four labs, 3 to 5 minutes per loan and 3 to 5 percent faulty returns. The lab already has online booking, so we credit only LabCore's extra benefit: 5,600 lira in year one. Present value of benefits is 19,079 and of costs 457,925, so NPV is minus 438,847 and ROI minus 95.8 percent, with no payback in five years. At the central bank policy rate of 36 percent, NPV is minus 425,218. Benefits would have to be 24 times larger to break even. Only one scenario is positive: research-lab device values of 100,000 lira each, which we have no evidence for. So the value is intangible: no re-lending of known faulty devices, visible repairs, one record and full traceability. Likely question: is the project a failure? Answer: no, it solves the reported problems, but it should be justified by service quality, not savings.`,
  });
  const sw = 2.0;
  const sy = TOP;
  const sh = 1.15;
  stat(s, MX, sy, sw, sh, '272,400', 'Year 0 investment (TRY)');
  stat(s, MX + 2.12, sy, sw, sh, '54,456', 'operating / year (TRY)');
  stat(s, MX + 4.24, sy, sw, sh, '5,600', 'benefits Year 1 (TRY)');
  const sy2 = sy + 1.3;
  stat(s, MX, sy2, sw, sh, '-438,847', 'NPV (TRY, r = 32 %)', { dark: true });
  stat(s, MX + 2.12, sy2, sw, sh, '-95.8 %', 'ROI (5 years)', { dark: true });
  stat(s, MX + 4.24, sy2, sw, sh, 'None', 'payback within 5 years', { dark: true });
  bullets(s, [
    'PV benefits 19,079 vs PV costs 457,925 (840 loans/yr)',
    'Policy rate 36 %: NPV -425,218 TRY; break-even needs 24x benefit',
    'Online booking exists: only LabCore\'s extra benefit credited',
    'Value is intangible: no faulty re-lending, visible repairs, one record, traceability',
  ], MX, sy2 + 1.5, 6.1, 2.4, { size: 13, gap: 6 });
  const cx = 7.0;
  const cwid = SW - MX - cx;
  panel(s, cx, TOP, cwid, CH - 0.05);
  text(s, 'Cumulative net cash flow (TRY, thousand)', cx + 0.2, TOP + 0.1, cwid - 0.4, 0.3, { size: 13, bold: true, color: C.accent });
  s.addChart(pres.charts.LINE, [
    { name: 'Cumulative net (nominal)', labels: ['Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5'], values: [-272.4, -321.3, -382.3, -458.7, -554.1, -673.4] },
    { name: 'Cumulative PV net (discounted)', labels: ['Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5'], values: [-272.4, -309.4, -344.5, -377.7, -409.1, -438.8] },
  ], {
    x: cx + 0.15, y: TOP + 0.45, w: cwid - 0.3, h: CH - 0.6,
    chartColors: [C.muted, C.accent],
    lineSize: 3, lineDataSymbolSize: 7,
    catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT,
    catAxisLabelFontSize: 11, valAxisLabelFontSize: 11,
    catAxisLabelColor: C.muted, valAxisLabelColor: C.muted,
    valGridLine: { color: 'E2E8F0', size: 0.75 }, catGridLine: { style: 'none' },
    showLegend: true, legendPos: 'b', legendFontFace: FONT, legendFontSize: 11, legendColor: C.text,
    showValue: false,
  });
}

// =====================================================================
// 15  Working app
// =====================================================================
{
  const s = newSlide({
    kicker: 'Working application', title: 'The working application, then live demo',
    presenter: 'Emin İbrahimoğlu (screens), Egemen Efe Ergün (live demo)',
    notes: `This is the running React application, shown with the seeded demo data at 1280 by 800. Emin built the pages: the role-dependent dashboard, the equipment catalogue with filters, the request dialog, my reservations, the reservations desk, tickets, audit log and user admin, with a typed API client and TanStack Query hooks. Now Egemen will run the live demo, about three minutes. A student requests an item; staff approve it, then return it as faulty; the toast announces the ticket and the technician chosen by least load; the technician starts and resolves it; the equipment is available again; and the audit log shows every step. If the demo fails, we have these screenshots and a recorded video as a fallback. Likely question: is the UI responsive? Answer: yes, the dashboard collapses to one column on a 375 pixel phone.`,
  });
  const gx = MX;
  const gw = 7.7;
  const cellW = (gw - 0.2) / 2;
  const cellH = 2.35;
  const shots = [
    ['02-dashboard-staff', 'Staff dashboard'],
    ['03-equipment-catalogue-student', 'Catalogue (student)'],
    ['08-faulty-return-toast', 'Automatic fault ticket toast'],
    ['09-tickets-technician', 'Technician tickets'],
  ];
  shots.forEach(([f, c], i) => {
    const x = gx + (i % 2) * (cellW + 0.2);
    const y = TOP + Math.floor(i / 2) * (cellH + 0.35);
    img(s, SHOT(f), { x, y, w: cellW, h: cellH }, { border: true });
    caption(s, c, x, y + cellH + 0.02, cellW);
  });
  const px = gx + gw + 0.3;
  const pw = SW - MX - px;
  panel(s, px, TOP, pw, CH - 0.05, { fill: C.accent });
  text(s, 'LIVE DEMO', px + 0.3, TOP + 0.2, pw - 0.6, 0.55, { size: 28, bold: true, color: C.white });
  text(s, 'about 3 minutes', px + 0.3, TOP + 0.78, pw - 0.6, 0.3, { size: 13, color: C.white });
  const steps = [
    'Student requests an item',
    'Staff approves, then returns it as faulty',
    'Toast: ticket + auto-assigned technician',
    'Technician starts and resolves',
    'Equipment available again; audit log',
  ];
  steps.forEach((t, i) => {
    const y = TOP + 1.35 + i * 0.78;
    s.addShape(pres.ShapeType.ellipse, { x: px + 0.3, y, w: 0.46, h: 0.46, fill: { color: C.white }, line: { color: C.white, width: 0 } });
    text(s, String(i + 1), px + 0.3, y, 0.46, 0.46, { size: 14, bold: true, color: C.accent, align: 'center', valign: 'middle' });
    text(s, t, px + 0.92, y - 0.05, pw - 1.2, 0.58, { size: 14, color: C.white, valign: 'middle' });
  });
}

// =====================================================================
// 16  Testing and quality
// =====================================================================
{
  const s = newSlide({
    kicker: 'Testing and quality', title: 'Testing: 138 automated tests, all passing',
    presenter: 'İlyas Güney',
    notes: `We test on three levels. Five unit tests cover the pure domain rules: state machines and the eligibility policy. 87 API integration tests with Vitest and Supertest go through the middleware, services and a real PostgreSQL test database, covering authentication, RBAC, validation, business rules, transactions and audit. 46 Playwright end-to-end tests drive the real React interface for all four roles. That is 92 plus 46, 138 tests, all passing in the run of 1 December 2026. Every functional requirement FR-01 to FR-29 is covered at API level, and each Must requirement has at least one test. Two important tests: forcing a failure inside the faulty-return transaction proves nothing is half-saved, and a concurrency test proves two simultaneous requests cannot reserve one item. Likely question: why not mock the database? Answer: mocks would hide locks and constraints, which are our key design.`,
  });
  stat(s, MX, TOP, 2.5, 1.35, '92 / 92', 'unit + API tests pass', { dark: true });
  stat(s, MX + 2.65, TOP, 2.5, 1.35, '46 / 46', 'Playwright E2E tests pass', { dark: true });
  stat(s, MX + 5.3, TOP, 2.5, 1.35, '29 / 29', 'FRs covered by API tests');
  table(s, [
    ['Level', 'Scope', 'Tool', 'Tests'],
    ['Unit (domain)', 'State machines, eligibility C1-C4', 'Vitest', '5'],
    ['API integration', 'HTTP to real PostgreSQL: auth, RBAC, rules, transactions, audit', 'Vitest + Supertest', '87'],
    ['End-to-end', 'Complete journeys, 4 roles, real UI', 'Playwright', '46'],
  ], MX, TOP + 1.65, 7.8, [1.6, 3.5, 1.7, 1.0], { size: 12, rowH: 0.62 });
  const rx = MX + 8.15;
  const rw = SW - MX - rx;
  card(s, rx, TOP, rw, CH - 0.05, 'What the tests prove');
  bullets(s, [
    'Faulty return is atomic: a forced failure leaves no ticket, no partial state',
    'Double return creates no second ticket',
    'Two simultaneous requests cannot reserve one item (409)',
    'Every role sees and does only what it may (RBAC)',
    'Exit criteria: all pass, no open blocker or major defect',
  ], rx + 0.2, TOP + 0.65, rw - 0.4, 3.4, { size: 13, gap: 7 });
  panel(s, rx + 0.2, TOP + 4.0, rw - 0.4, 1.2, { fill: C.white, line: C.line });
  text(s, 'npm test\nnpm run test:e2e', rx + 0.35, TOP + 4.1, rw - 0.7, 1.0, { size: 14, bold: true, color: C.accent, valign: 'middle' });
}

// =====================================================================
// 17  Team contribution and AI usage
// =====================================================================
{
  const s = newSlide({
    kicker: 'Team', title: 'Team contribution and AI usage',
    presenter: 'Deniz Çalışkan',
    notes: `This is the contribution matrix; every member approved it and can explain their own part. Egemen built the backend and database; Aytaç the architecture, shared contract and design patterns; Kerem the problem analysis, requirements and use cases; İlyas the test suites; Ertuğrul the UX, design system, activity diagrams and DFDs; Berke the feasibility, value calculations and decision tables; Emin the React pages and the literature review; and I handled planning, WBS, PERT and Gantt, coordination and this statement. On AI: we used Claude Code, with Opus and Sonnet models, and Kerem used ChatGPT to translate and edit the interview answers and to compute range midpoints. The team made the design decisions and wrote them in the engineering contract first; generated code had to pass the tests; every source was checked by DOI; fact-finding data came from real participants; all calculations can be re-run. Likely question: what did AI not do? Answer: it did not decide scope, rules or collect data.`,
  });
  const rows = [
    ['Member', 'Role', 'Main contribution'],
    ['Egemen Efe Ergün', 'Backend, Leader', 'API services, PostgreSQL schema, ER and sequence diagrams'],
    ['Muhammet Aytaç İpekel', 'Architect', 'Architecture, shared contract, domain layer, UML, patterns'],
    ['Kerem Albayrak', 'Business Analyst', 'Problem, stakeholders, requirements, use cases, fishbone'],
    ['İlyas Güney', 'QA / Test', '92 API/unit + 46 E2E tests, test plan, defects'],
    ['Ertuğrul Doğan', 'UX/UI', 'Design system, wireframes, activity diagrams, DFDs, slides'],
    ['Berke Göçü', 'Value / Finance', 'FPA, COCOMO, feasibility, NPV/ROI, decision matrix'],
    ['Emin İbrahimoğlu', 'Frontend', 'React pages, API client, screenshots, literature review'],
    ['Deniz Çalışkan', 'Project Manager', 'Process, WBS, PERT/Gantt, matrix, AI statement'],
  ];
  table(s, rows, MX, TOP, 8.2, [2.2, 1.45, 4.55], { size: 11.5, rowH: 0.55 });
  const rx = MX + 8.45;
  const rw = SW - MX - rx;
  card(s, rx, TOP, rw, CH - 0.05, 'AI usage statement');
  bullets(s, [
    'Tools: Claude Code (Opus, Sonnet); ChatGPT for interview translation',
    'Team decided scope, rules and stack first (CONTRACT.md)',
    'Code must pass the tests',
    'Sources checked by DOI (Crossref)',
    'Every member reviewed and can explain their part',
  ], rx + 0.2, TOP + 0.65, rw - 0.4, CH - 0.8, { size: 13.5, gap: 8 });
}

// =====================================================================
// 18  Thank you
// =====================================================================
{
  const s = newSlide({
    presenter: 'All members',
    notes: `Thank you for listening. To summarise: LabCore connects reservation, return inspection, fault ticketing and audit in one transactional workflow. Our custom build scored 4.10 in the weighted matrix and 138 automated tests pass. We are honest about limits: the five-year NPV is minus 438,847 lira, so the value is intangible, not a saving; there is no single sign-on, no RFID, and deployment is local only. The code and all documents are in the repository. We are happy to take questions, and each member can answer for their own part: architecture to Aytaç, backend and data to Egemen, requirements to Kerem, tests to İlyas, design to Ertuğrul, calculations to Berke, frontend and literature to Emin, and planning to Deniz.`,
  });
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0.1, w: 0.35, h: SH - 0.1, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
  text(s, 'Thank you', 0.95, 1.2, 11, 1.1, { size: 54, bold: true });
  text(s, 'Questions?', 0.95, 2.35, 11, 0.8, { size: 32, color: C.accent, bold: true });
  const kpi = [
    ['4.10', 'weighted score, custom build'],
    ['-438,847 TRY', '5-year NPV: value is intangible'],
    ['138', 'automated tests passing'],
  ];
  kpi.forEach(([v, l], i) => stat(s, 0.95 + i * 3.0, 3.5, 2.8, 1.35, v, l, { dark: i === 0 }));
  text(s, 'Repository: github.com/egemenergun/LabCore-SWE307 (labcore-v2/)', 0.95, 5.2, 11.5, 0.35, { size: 14, color: C.muted });
  text(s, 'Egemen Efe Ergün  |  Muhammet Aytaç İpekel  |  Kerem Albayrak  |  İlyas Güney  |  Ertuğrul Doğan  |  Berke Göçü  |  Emin İbrahimoğlu  |  Deniz Çalışkan', 0.95, 5.75, 11.6, 0.7, { size: 13, color: C.text });
}

// ---------- sanity checks and write ----------
if (slideNo !== TOTAL) throw new Error(`Expected ${TOTAL} slides, built ${slideNo}`);
const out = path.join(HERE, 'LabCore_Group18_Presentation.pptx');
await pres.writeFile({ fileName: out });
console.log(`Wrote ${out} (${slideNo} slides)`);
