// Renders every diagram source in docs/diagrams/src to PNG (and SVG for Mermaid) in docs/diagrams/png.
//   node docs/diagrams/render.mjs            -> render all
//   node docs/diagrams/render.mjs class-diagram use-case   -> render selected (by basename)
// Supported sources:
//   *.mmd   Mermaid diagram (rendered with the local mermaid package in headless Chromium)
//   *.html  Hand-made HTML/SVG diagram (e.g. fishbone); the element with id="diagram" is captured
import { chromium } from '@playwright/test';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, 'src');
const outDir = join(here, 'png');
const require = createRequire(import.meta.url);
const mermaidJs = await readFile(require.resolve('mermaid/dist/mermaid.min.js'), 'utf8');

const only = process.argv.slice(2);
const files = (await readdir(srcDir))
  .filter((f) => ['.mmd', '.html'].includes(extname(f)))
  .filter((f) => only.length === 0 || only.includes(basename(f, extname(f))))
  .sort();

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1600, height: 1200 } });
let failed = 0;

for (const file of files) {
  const name = basename(file, extname(file));
  const src = await readFile(join(srcDir, file), 'utf8');
  try {
    if (extname(file) === '.mmd') {
      await page.setContent(`<!doctype html><html><head><meta charset="utf-8">
        <style>body{margin:0;background:#fff;font-family:Inter,Helvetica,Arial,sans-serif}#diagram{display:inline-block;padding:24px}</style>
        </head><body><div id="diagram"></div></body></html>`);
      await page.addScriptTag({ content: mermaidJs });
      const svg = await page.evaluate(async (code) => {
        // @ts-ignore
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'loose',
          fontFamily: 'Inter, Helvetica, Arial, sans-serif',
          themeVariables: {
            primaryColor: '#E8F1FB', primaryBorderColor: '#2563A8', primaryTextColor: '#0F172A',
            lineColor: '#334155', secondaryColor: '#F1F5F9', tertiaryColor: '#FFFFFF', fontSize: '15px',
          },
          flowchart: { htmlLabels: true, curve: 'basis' },
        });
        // @ts-ignore
        const { svg } = await mermaid.render('g' + Math.random().toString(36).slice(2), code);
        document.getElementById('diagram').innerHTML = svg;
        const el = document.querySelector('#diagram svg');
        const vb = el.viewBox.baseVal;
        // render at natural size (Mermaid defaults to width:100% which collapses in an inline-block)
        el.removeAttribute('style');
        el.setAttribute('width', vb.width * (window.__scale || 1));
        el.setAttribute('height', vb.height * (window.__scale || 1));
        return document.getElementById('diagram').innerHTML;
      }, src);
      await writeFile(join(outDir, `${name}.svg`), svg);
    } else {
      await page.goto(pathToFileURL(join(srcDir, file)).href);
    }
    const el = await page.$('#diagram');
    if (!el) throw new Error('no #diagram element');
    await el.screenshot({ path: join(outDir, `${name}.png`), omitBackground: false });
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL ${name}: ${String(err?.message ?? err).split('\n')[0]}`);
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
