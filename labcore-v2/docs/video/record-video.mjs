// Records the LabCore project video (single continuous .webm) with Playwright.
// Usage (from labcore-v2): node docs/video/record-video.mjs
import { chromium } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const tmp = path.join(here, 'tmp', 'rec');
const OUT = path.join(here, 'LabCore_Group18_Video.webm');
const PASSWORD = 'LabCore!2026';
// Dedicated ports so recording never collides with a dev server or another project on 3000/5173.
const API_PORT = '3110';
const WEB_PORT = '5190';
const BASE = `http://localhost:${WEB_PORT}`;
const card = (n) => pathToFileURL(path.join(here, 'cards', n)).href;

// Planned timeline (seconds from the start of the recording) at which each card ends.
const T = { title: 6, problem: 13, fishbone: 20, arch: 29, flow: 37 };
const VALUE = 11, CLOSING = 6;

const sh = (c) => execSync(c, { cwd: root, stdio: 'pipe' }).toString();
const procs = [];
const start = (cmd, args, env = {}) => {
  const p = spawn(cmd, args, { cwd: root, env: { ...process.env, ...env }, stdio: 'ignore', detached: true });
  procs.push(p);
};
const stopAll = () => procs.forEach((p) => { try { process.kill(-p.pid, 'SIGTERM'); } catch {} });
async function waitUp(url, ms = 60000) {
  const t = Date.now();
  while (Date.now() - t < ms) { try { if ((await fetch(url)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  throw new Error('not up: ' + url);
}

fs.rmSync(tmp, { recursive: true, force: true });
sh('npm run db:reset');
start('npm', ['run', 'start', '-w', '@labcore/api'], { NODE_ENV: 'test', PORT: API_PORT, CORS_ORIGIN: BASE });
start('npm', ['run', 'dev', '-w', '@labcore/web', '--', '--port', WEB_PORT, '--strictPort'], { LABCORE_API_URL: `http://localhost:${API_PORT}` });

let exitCode = 0;
try {
  await waitUp(`http://localhost:${API_PORT}/api/health`);
  await waitUp(BASE);

  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: tmp, size: { width: 1280, height: 720 } },
  });
  // Caption bar (survives full page loads through window.name).
  await ctx.addInitScript(() => {
    const mount = () => {
      let d = document.getElementById('__cap');
      if (!d) {
        d = document.createElement('div');
        d.id = '__cap';
        d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;padding:14px 28px;background:rgba(15,23,42,.94);color:#fff;font:600 22px/1.3 Inter,Helvetica,Arial,sans-serif;border-top:4px solid #0F5E8C;pointer-events:none;display:none';
        document.documentElement.appendChild(d);
      }
      d.textContent = window.name.startsWith('cap:') ? window.name.slice(4) : '';
      d.style.display = d.textContent ? 'block' : 'none';
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
    window.__setCap = (t) => { window.name = t ? 'cap:' + t : ''; mount(); };
  });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  const marks = {};
  const mark = (k) => { marks[k] = +now().toFixed(1); console.log(`[${now().toFixed(1)}s] ${k}`); };
  const until = async (s) => { const w = s * 1000 - (Date.now() - t0); if (w > 0) await page.waitForTimeout(w); };
  const cap = async (t) => { await page.evaluate((x) => window.__setCap(x), t); };
  const pause = (ms) => page.waitForTimeout(ms);
  const type = async (loc, text) => { await loc.click(); await loc.pressSequentially(text, { delay: 45 }); };
  const showCard = async (file, until_) => { await page.goto(card(file)); await page.evaluate(() => window.__setCap && window.__setCap('')); mark(file); if (until_) await until(until_); };

  // ---- Cards: title, problem, architecture ----
  await showCard('01-title.html', T.title);
  await showCard('02-problem.html', T.problem);
  await showCard('03-fishbone.html', T.fishbone);
  await showCard('04-architecture.html', T.arch);
  await showCard('05-flow.html', T.flow);

  // ---- Live demo ----
  const login = async (email, label) => {
    await page.goto(BASE + '/login');
    await cap(label);
    await type(page.getByLabel('E-mail'), email);
    await type(page.getByLabel('Password'), PASSWORD);
    await pause(250);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('heading', { name: /Welcome back/ }).waitFor();
    await pause(700);
  };
  const logout = async () => { await page.getByRole('button', { name: 'Sign out' }).click(); await page.getByRole('heading', { name: 'Sign in to LabCore' }).waitFor(); };
  const navTo = async (name) => { await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click(); await pause(500); };
  const row = (t) => page.getByRole('row').filter({ hasText: t });

  mark('demo-start');
  await login('student@labcore.test', 'Live demo: a student signs in with a role-based account');
  await cap('Student browses the live catalogue and requests a Cisco switch');
  await navTo('Equipment');
  await row('LAB-109').waitFor();
  await pause(900);
  await row('LAB-109').getByRole('button', { name: 'Request' }).click();
  const req = page.getByRole('dialog', { name: 'Request equipment' });
  await type(req.getByLabel('Purpose'), 'Switch configuration practice for the networking lab');
  await pause(400);
  await req.getByRole('button', { name: 'Send request' }).click();
  await page.locator('[data-sonner-toast]').filter({ hasText: 'Request sent for' }).waitFor();
  await cap('Request validated by the eligibility rules and sent to the lab staff');
  await pause(1400);
  await logout();

  await login('staff@labcore.test', 'Lab staff sign in to the reservations desk');
  await navTo('Reservations desk');
  await cap('Staff approve the request: the item is handed over and checked out');
  await row('Cisco Catalyst').waitFor();
  await pause(800);
  await row('Cisco Catalyst').getByRole('button', { name: 'Approve' }).click();
  await page.getByRole('dialog', { name: 'Approve and hand over?' }).getByRole('button', { name: 'Approve' }).click();
  await page.locator('[data-sonner-toast]').filter({ hasText: 'Approved' }).waitFor();
  await pause(1100);
  await page.getByRole('tab', { name: 'Checked out' }).click();
  await cap('The device comes back damaged: staff open the return inspection');
  await row('Cisco Catalyst').getByRole('button', { name: 'Return' }).click();
  const ret = page.getByRole('dialog', { name: 'Return inspection' });
  await pause(500);
  await ret.getByLabel('Faulty').check();
  await type(ret.getByLabel('Issue description'), 'Port 3 is dead and the console port is loose');
  await ret.getByLabel('Priority').selectOption('high');
  await pause(400);
  await cap('Staff mark the return as faulty: ticket auto-created and assigned in one transaction');
  await ret.getByRole('button', { name: 'Report fault & return' }).click();
  const toast = page.locator('[data-sonner-toast]').filter({ hasText: /Fault ticket #\d+ created and assigned to/ });
  await toast.waitFor();
  const msg = await toast.innerText();
  const techName = (msg.match(/assigned to ([^.]+)\./) || [])[1] || '';
  const techEmail = /Can/.test(techName) ? 'tech2@labcore.test' : 'tech@labcore.test';
  console.log('assigned to:', techName, techEmail);
  await pause(2300);
  await navTo('Equipment');
  await cap('Equipment is locked automatically: Under maintenance');
  await type(page.getByLabel('Search'), 'Cisco');
  await row('LAB-109').getByText('Under maintenance').waitFor();
  await pause(1700);
  await navTo('Fault tickets');
  await cap(`Ticket created with high priority and assigned to the least-loaded technician (${techName})`);
  await pause(1800);
  await logout();

  await login(techEmail, `The assigned technician (${techName}) signs in`);
  await navTo('Fault tickets');
  await cap('Technician starts the repair, then resolves it with a note');
  const trow = row('Cisco Catalyst');
  await trow.waitFor();
  await pause(700);
  await trow.getByRole('button', { name: 'Start' }).click();
  await page.locator('[data-sonner-toast]').filter({ hasText: /started/ }).waitFor();
  await pause(900);
  await trow.getByRole('button', { name: 'Resolve' }).click();
  const res = page.getByRole('dialog', { name: /Resolve ticket #\d+/ });
  await type(res.getByLabel('Resolution note'), 'Replaced the faulty port module and re-seated the console port');
  await pause(300);
  await res.getByRole('button', { name: 'Mark as resolved' }).click();
  await page.locator('[data-sonner-toast]').filter({ hasText: /resolved/ }).waitFor();
  await cap('Ticket resolved: the equipment is available again');
  await pause(1600);
  await navTo('Equipment');
  await type(page.getByLabel('Search'), 'Cisco');
  await row('LAB-109').getByText('Available').waitFor();
  await pause(1700);
  await logout();

  await login('staff@labcore.test', 'Every state change is recorded in the audit log');
  await navTo('Audit log');
  await cap('Audit log: faulty return, ticket created, assigned, started and resolved: full traceability');
  await pause(3200);
  mark('demo-end');

  // ---- Value + closing ----
  await showCard('06-value.html');
  await pause(VALUE * 1000);
  await showCard('07-closing.html');
  await pause(CLOSING * 1000);
  mark('end');

  const video = page.video();
  await ctx.close();
  await browser.close();
  fs.copyFileSync(await video.path(), OUT);
  fs.writeFileSync(path.join(tmp, 'marks.json'), JSON.stringify(marks, null, 1));
  console.log('Saved', OUT, 'approx duration', marks.end, 's');
} catch (e) {
  console.error(e);
  exitCode = 1;
} finally {
  stopAll();
  await new Promise((r) => setTimeout(r, 1500));
  try { sh('npm run db:reset'); } catch (e) { console.error('reseed failed', e.message); }
  process.exit(exitCode);
}
