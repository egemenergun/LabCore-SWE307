// Assembles docs/report/sections/*.md into one styled HTML + A4 PDF.
//   node docs/report/build.mjs      -> docs/report/build/report.html, docs/report/LabCore_Group18_Report.pdf
// Citations: sections cite as [@key] and declare full IEEE entries in a trailing
//   <!-- refs
//   @key: Full IEEE reference.
//   -->
// block. Keys are numbered in order of first appearance and §5.15 References is generated.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';
import { chromium } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const sectionsDir = join(here, 'sections');
const buildDir = join(here, 'build');
await mkdir(buildDir, { recursive: true });

const files = (await readdir(sectionsDir)).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();

// 1. Collect reference definitions from every file.
const refDefs = new Map();
const bodies = [];
for (const f of files) {
  let md = await readFile(join(sectionsDir, f), 'utf8');
  md = md.replace(/<!--\s*refs([\s\S]*?)-->/g, (_, block) => {
    for (const line of block.split('\n')) {
      const m = line.match(/^\s*@([\w-]+)\s*:\s*(.+)$/);
      if (m) {
        if (refDefs.has(m[1]) && refDefs.get(m[1]) !== m[2].trim()) {
          console.warn(`warn: reference @${m[1]} defined differently in ${f}; keeping first definition`);
        } else refDefs.set(m[1], m[2].trim());
      }
    }
    return '';
  });
  bodies.push({ file: f, md });
}

// 2. Number citations in order of first appearance (skip the references section itself).
const order = [];
const missing = new Set();
const cite = (keys) =>
  keys
    .map((k) => {
      if (!refDefs.has(k)) missing.add(k);
      if (!order.includes(k)) order.push(k);
      return order.indexOf(k) + 1;
    })
    .sort((a, b) => a - b);
for (const b of bodies) {
  if (b.file.startsWith('15-')) continue;
  // [@a] or [@a; @b] or [@a, @b]
  b.md = b.md.replace(/\[(@[\w-]+(?:\s*[;,]\s*@[\w-]+)*)\]/g, (_, inner) => {
    const keys = inner.split(/[;,]/).map((s) => s.trim().slice(1));
    return '[' + cite(keys).join('], [') + ']';
  });
}
if (missing.size) {
  console.error(`ERROR: citations without a reference definition: ${[...missing].join(', ')}`);
  process.exitCode = 1;
}

// 3. Generate §5.15 References (replace content after its H1 if a file exists).
const refsMd =
  '# 5.15 References\n\nAll sources are cited in IEEE style, numbered in order of first citation.\n\n' +
  order.map((k, i) => `<p class="ref"><span class="ref-n">[${i + 1}]</span> ${marked.parseInline(refDefs.get(k) ?? `MISSING @${k}`)}</p>`).join('\n');
const refIdx = bodies.findIndex((b) => b.file.startsWith('15-'));
if (refIdx >= 0) bodies[refIdx].md = refsMd;
else bodies.push({ file: '15-references.md', md: refsMd });

// 4. Markdown -> HTML with figure/table caption handling and heading ids.
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
const toc = [];
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const id = slug(text);
  if (depth <= 2) toc.push({ depth, text, id });
  return `<h${depth} id="${id}">${text}</h${depth}>\n`;
};
// Wide figures (CSS width > 1100 px and landscape aspect) get their own A4-landscape page so text stays legible.
function pngSize(file) {
  try {
    const buf = readFileSync(file);
    if (buf.toString('ascii', 1, 4) !== 'PNG') return null;
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  } catch {
    return null;
  }
}
renderer.image = function ({ href, title, text }) {
  const local = href.startsWith('../../') ? join(sectionsDir, href) : null;
  const src = local ? pathToFileURL(local).href : href;
  const size = local ? pngSize(local) : null;
  const wide = size && local.includes('/diagrams/') && size.w / 2 > 1100 && size.w / size.h > 1.3;
  return `<figure${wide ? ' class="wide"' : ''}><img src="${src}" alt="${text}"${title ? ` title="${title}"` : ''}><figcaption>${text}</figcaption></figure>`;
};
marked.use({ renderer, gfm: true });

const sectionHtml = bodies
  .map((b) => `<section class="chapter" data-file="${b.file}">${marked.parse(b.md)}</section>`)
  .join('\n');

const tocHtml =
  '<nav class="toc"><h1 class="toc-title">Table of Contents</h1><ol>' +
  toc.map((t) => `<li class="toc-l${t.depth}"><a href="#${t.id}">${t.text}</a></li>`).join('') +
  '</ol></nav>';

const cover = `
<section class="cover">
  <div class="cover-top">
    <div class="uni">İstinye University · Faculty of Engineering and Natural Sciences</div>
    <div class="course">SWE307 – Software Systems Analysis and Design · Fall 2026</div>
  </div>
  <div class="cover-mid">
    <div class="kicker">Term Project Report · Group 18</div>
    <h1 class="title">LabCore</h1>
    <div class="subtitle">Smart Lab Equipment Checkout and Automated Fault Management System</div>
  </div>
  <table class="team">
    <thead><tr><th>Student</th><th>ID</th><th>Section</th><th>Role</th></tr></thead>
    <tbody>
      <tr><td>Egemen Efe Ergün (Group Leader)</td><td>2309111072</td><td>2</td><td>Backend Developer</td></tr>
      <tr><td>Muhammet Aytaç İpekel</td><td>2509111066</td><td>2</td><td>System Architect</td></tr>
      <tr><td>Kerem Albayrak</td><td>2309011086</td><td>2</td><td>Business Analyst</td></tr>
      <tr><td>İlyas Güney</td><td>2309111030</td><td>2</td><td>QA / Test Engineer</td></tr>
      <tr><td>Ertuğrul Doğan</td><td>2309111034</td><td>2</td><td>UX/UI Designer</td></tr>
      <tr><td>Berke Göçü</td><td>2309111057</td><td>2</td><td>Value / Finance Analyst</td></tr>
      <tr><td>Emin İbrahimoğlu</td><td>2309111047</td><td>2</td><td>Frontend Developer</td></tr>
      <tr><td>Deniz Çalışkan</td><td>2409011057</td><td>1</td><td>Project Manager</td></tr>
    </tbody>
  </table>
  <div class="cover-bottom">Instructor: Dr. Alper Öner · Submitted: 6 December 2026</div>
</section>`;

const css = await readFile(join(here, 'report.css'), 'utf8');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>LabCore – SWE307 Group 18 Report</title>
<style>${css}</style></head><body>${cover}${tocHtml}<main>${sectionHtml}</main></body></html>`;
const htmlPath = join(buildDir, 'report.html');
await writeFile(htmlPath, html);

// 5. Print to PDF.
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
const pdfPath = join(here, 'LabCore_Group18_Report.pdf');
await page.pdf({
  path: pdfPath,
  format: 'A4',
  preferCSSPageSize: true,
  printBackground: true,
  displayHeaderFooter: true,
  margin: { top: '22mm', bottom: '20mm', left: '20mm', right: '20mm' },
  headerTemplate:
    '<div style="width:100%;font-size:8px;color:#64748b;padding:0 20mm;display:flex;justify-content:space-between;font-family:Helvetica"><span>LabCore — SWE307 Group 18</span><span>Term Project Report</span></div>',
  footerTemplate:
    '<div style="width:100%;font-size:8px;color:#64748b;text-align:center;font-family:Helvetica"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
});
await browser.close();
console.log(`sections: ${files.length}, references: ${order.length}, pdf: ${pdfPath}`);
