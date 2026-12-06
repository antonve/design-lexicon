#!/usr/bin/env node
// Contract checker. Zero dependencies: Node 24 stdlib + the `chromium` binary.
//
//   node check/check.mjs                      every term file that exists (+ catalog parity)
//   node check/check.mjs layout               one chapter (what a content agent runs)
//   node check/check.mjs grid-systems alignment
//   node check/check.mjs --static             skip the browser (fast inner loop)
//   node check/check.mjs --complete           also fail on catalog slugs that have no file yet (release gate)
//   node check/check.mjs layout --no-sheets   runtime checks without the screenshots (faster)
// Any run over all terms (no names given) also regenerates app/term-meta.js (spot slugs + hooks for the app).
// The browser layer runs under `flock`, so parallel agents queue for Chromium instead of piling on.
//
// Exit code 0 = contract holds. Artifacts in check/out/ (gitignored): report.json + contact-sheet screenshots per
// chapter in light/dark at 360px and 1024px. Agents must open their screenshots before declaring done.
//
// Two layers, cheapest first:
//   static  (Node only): imports the term modules directly — kit/term.js is plain JS and demos don't run at import —
//           so term() validation, cross-file rules and source lint all run in milliseconds.
//   runtime (Chromium):  check/harness.html mounts each demo in a real browser, fuzzes controls, unmounts,
//           and asserts nothing leaked. Read back via --dump-dom; screenshots via --screenshot. No CDP, no puppeteer.

import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, normalize, extname } from 'node:path';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { terms as catalog, bySlug, chapters } from '../app/catalog.js';
import { giveaway as namesAnswer } from './giveaway.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TERMS_DIR = join(ROOT, 'terms');

/** @typedef {import('../app/app').Finding} Finding */

/**
 * Source rules. Each is something an agent copying the nearest example might plausibly do that would break or
 * pollute another term. The message says what to do instead — agents fix from the message alone.
 * @type {{ rule: string, re: RegExp, message: string }[]}
 */
const LINT = [
  { rule: 'import', re: /\bimport\s*(?:[\w{}\s,*]+from\s*)?['"](?!\.\.\/kit\/term\.js['"])[^'"]+['"]/, message: 'Import only from "../kit/term.js".' },
  { rule: 'dynamic-import', re: /\bimport\s*\(/, message: 'No dynamic import(). Everything a demo needs is in the file.' },
  { rule: 'global-dom', re: /\b(document|window|globalThis|self|parent|top)(\.[A-Za-z_$]|\[)/, message: 'Stay inside `stage`. Use kit.on(window|document, ...) for global events, kit.announce() to speak.' },
  { rule: 'timers', re: /\b(setTimeout|setInterval|requestAnimationFrame|requestIdleCallback)\s*\(/, message: 'Use kit.after / kit.every / kit.frame so timers stop when the demo unmounts.' },
  { rule: 'storage', re: /\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/, message: 'Demos are stateless across visits. Progress belongs to the shell.' },
  { rule: 'network', re: /\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|https?:\/\//, message: 'No network. Inline what you need (SVG, data) in the file.' },
  { rule: 'registry', re: /\b(customElements|attachShadow|adoptedStyleSheets)\b/, message: 'The shell owns custom elements and shadow roots. Use plain elements in `stage`.' },
  { rule: 'escape-scope', re: /:root\b|@import\b|:host-context\b/, message: 'Your styles are already scoped to your shadow root; target your own classes.' },
  { rule: 'raw-colour', re: /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch)\(/, message: 'Use tokens (var(--ink), var(--accent), ...) or oklch()/light-dark() so the demo works in both themes.' },
  { rule: 'no-focus-ring', re: /outline\s*:\s*(none|0)\b/, message: 'Never remove focus outlines; the kit sheet provides a consistent :focus-visible ring.' },
  { rule: 'important', re: /!important/, message: 'No !important; it fights the reduced-motion policy.' },
  { rule: 'positive-tabindex', re: /tabindex\s*=\s*["']?[1-9]/, message: 'tabindex > 0 breaks tab order. Use 0 or -1.' },
  { rule: 'top-layer', re: /\.showModal\s*\(|\bpopover\s*=|popovertarget|requestFullscreen|showPopover|togglePopover/, message: 'No top-layer APIs (showModal, popover, fullscreen): they escape the stage and cover the whole app. Simulate the overlay inside the stage with position:absolute — the stage is your viewport.' },
  { rule: 'eval', re: /\beval\s*\(|new\s+Function\b/, message: 'No eval.' },
];

/** Every term module imported by checkStatic, by slug: the source for app/term-meta.js. */
const imported = new Map();

const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''); // comments may mention banned words
const words = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 3);

/** @param {string} slug @returns {Promise<Finding[]>} */
export async function checkStatic(slug) {
  /** @type {Finding[]} */ const out = [];
  const add = (rule, message) => out.push({ slug, rule, message });
  const entry = bySlug.get(slug);
  if (!entry) return add('catalog', `terms/${slug}.js has no catalog entry. Only the shell owner adds terms.`), out;

  const file = join(TERMS_DIR, `${slug}.js`);
  const src = strip(await readFile(file, 'utf8'));
  for (const { rule, re, message } of LINT) {
    const line = src.split('\n').findIndex((l) => re.test(l));
    if (line >= 0) add(rule, `line ~${line + 1}: ${message}`);
  }

  let t;
  try { t = (await import(pathToFileURL(file).href)).default; } catch (e) { return add('term', String(e?.message ?? e)), out; }
  if (!t || typeof t.demo !== 'function') return add('term', 'default export must be term({...})'), out;
  imported.set(slug, t);

  // Copy limits the kit can't tighten without breaking existing files (spot.scene/answer limits are enforced by term()).
  if (t.why.length > 240) add('why-length', `why is ${t.why.length} characters; keep it <= 240 (the real-world sighting plus the consequence).`);
  const sceneHit = t.spot && namesAnswer(slug, t.spot.scene);
  if (sceneHit) add('spot-scene', `spot.scene contains "${sceneHit}" from the term's title; the scene must not name the answer.`);

  for (const r of t.related) {
    if (r === slug) add('related', 'related must not include the term itself');
    else if (!bySlug.has(r)) add('related', `"${r}" is not a catalog slug`);
  }
  // Recall-mode fairness: the visual and its alt text must not give the answer away. Title words only: aliases are
  // search synonyms ("form", "card", "dialog") that a fair description may well need.
  const giveaway = new Set(words(entry.title));
  const thumbText = (t.thumb.match(/<text[\s\S]*?<\/text>/g) ?? []).join(' ').replace(/<[^>]+>/g, ' ');
  for (const [field, text] of [['thumb', thumbText], ['thumbAlt', t.thumbAlt]]) {
    const hit = words(text).find((w) => giveaway.has(w));
    if (hit) add('giveaway', `${field} contains "${hit}" from the term's title; recall mode would reveal the answer`);
  }
  return out;
}

/**
 * Runtime layer. Serves the repo root with node:http on an ephemeral port (same relative paths as GitHub Pages),
 * then for each chapter batch:
 *   chromium --headless=new --no-sandbox --disable-gpu --virtual-time-budget=8000 --window-size=1024,800
 *            --dump-dom "http://127.0.0.1:<port>/check/harness.html?slugs=a,b,c"
 *   -> parse <script type="application/json" id="report"> -> HarnessReport[]
 * and for each chapter x scheme x width:
 *   chromium ... --screenshot=check/out/<chapter>-<scheme>-<width>.png --window-size=<width>,<computed height>
 *            "http://.../check/harness.html?mode=sheet&slugs=...&scheme=<scheme>"
 * @param {string[]} slugs
 * @returns {Promise<{ runtime: import('../app/app').HarnessReport[], sheets: string[] }>}
 */
export async function checkRuntime(slugs) {
  const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    if (path.startsWith('..')) return res.writeHead(403).end();
    try {
      const body = await readFile(join(ROOT, path || 'index.html'));
      res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/check/harness.html`;
  const run = promisify(execFile);
  const chrome = (args) => run('chromium', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--disable-dev-shm-usage', '--no-first-run', '--mute-audio', `--user-data-dir=${join(OUT, '.chrome')}`, ...args],
    { timeout: 180_000, maxBuffer: 64 * 1024 * 1024 });
  const readReport = (html) => {
    const m = html.match(/<script type="application\/json" id="report">([\s\S]*?)<\/script>/);
    return m ? JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : null;
  };
  /** @type {any[]} */ const runtime = [];
  /** @type {string[]} */ const sheets = [];
  try {
    await mkdir(OUT, { recursive: true });
    const byChapter = new Map();
    for (const s of slugs) { const c = bySlug.get(s).chapter; byChapter.set(c, [...(byChapter.get(c) ?? []), s]); }
    for (const [chapter, list] of byChapter) {
      const q = `slugs=${list.join(',')}`;
      try {
        const { stdout } = await chrome(['--window-size=360,900', '--virtual-time-budget=60000', '--dump-dom', `${base}?w=360&${q}`]);
        const rep = readReport(stdout);
        if (!rep) runtime.push({ slug: chapter, ok: false, findings: [{ slug: chapter, rule: 'harness', message: 'harness produced no report (page crashed or hung)' }] });
        else {
          if (rep.fatal) runtime.push({ slug: chapter, ok: false, findings: [{ slug: chapter, rule: 'harness', message: rep.fatal }] });
          runtime.push(...rep.reports);
        }
      } catch (e) {
        runtime.push({ slug: chapter, ok: false, findings: [{ slug: chapter, rule: 'harness', message: `chromium failed: ${e.message.slice(0, 300)}` }] });
      }
      if (process.argv.includes('--no-sheets')) continue;
      for (const scheme of ['light', 'dark']) for (const width of [360, 1024]) {
        const url = `${base}?mode=sheet&scheme=${scheme}&w=${width - 32}&${q}`;
        try {
          const { stdout } = await chrome([`--window-size=${Math.max(width, 500)},900`, '--virtual-time-budget=20000', '--dump-dom', url]);
          const height = Math.min(Math.max(readReport(stdout)?.height ?? 4000, 600), 16000);
          const part = list.length < catalog.filter((t) => t.chapter === chapter).length ? `-${list[0]}` : '';
          const file = join(OUT, `${chapter}${part}-${scheme}-${width}.png`);
          await chrome([`--window-size=${Math.max(width, 500)},${height}`, '--virtual-time-budget=20000', `--screenshot=${file}`, url]);
          sheets.push(file);
        } catch (e) { console.log(`  (screenshot ${chapter}-${scheme}-${width} failed: ${e.message.slice(0, 120)})`); }
      }
    }
  } finally {
    server.close();
  }
  return { runtime, sheets };
}

const OUT = join(ROOT, 'check', 'out');

/**
 * app/term-meta.js: which terms have a Spot-the-problem card, and every hook (search + index cards), so the app never
 * imports all 170 term modules to learn either. Regenerated by every all-terms run (static or full); never edit by hand.
 * A term file that fails to import is left out until it imports again.
 */
async function writeTermMeta() {
  const file = join(ROOT, 'app', 'term-meta.js');
  const have = catalog.filter((c) => imported.has(c.slug));
  const src = `// GENERATED by check/check.mjs from terms/*.js. Do not edit; run \`node check/check.mjs --static\` to refresh.

/** Slugs of terms with a \`spot\` card (Spot the problem), in catalog order. @type {readonly string[]} */
export const spot = Object.freeze(${JSON.stringify(have.filter((c) => imported.get(c.slug).spot).map((c) => c.slug), null, 2)});

/** Hook per slug, for search and for index cards before their module loads. @type {Readonly<Record<string, string>>} */
export const hooks = Object.freeze({
${have.map((c) => `  ${JSON.stringify(c.slug)}: ${JSON.stringify(imported.get(c.slug).hook)},`).join('\n')}
});
`;
  const old = await readFile(file, 'utf8').catch(() => '');
  if (old !== src) { await writeFile(file, src); console.log(`wrote app/term-meta.js (${have.filter((c) => imported.get(c.slug).spot).length} spot cards, ${have.length} hooks)`); }
}

async function main() {
  const args = process.argv.slice(2);
  // One headless Chromium at a time across every agent on this machine: re-exec under flock unless already holding it.
  if (!args.includes('--static') && !process.env.LEXICON_CHECK_LOCKED) {
    await mkdir(join(ROOT, 'check', 'out'), { recursive: true });
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync('flock', [process.env.LEXICON_CHECK_LOCK ?? join(ROOT, 'check', 'out', '.lock'), process.execPath, fileURLToPath(import.meta.url), ...args],
      { stdio: 'inherit', env: { ...process.env, LEXICON_CHECK_LOCKED: '1' } });
    if (!r.error) { process.exitCode = r.status ?? 1; return; }
  }
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const names = args.filter((a) => !a.startsWith('--'));
  const files = (await readdir(TERMS_DIR)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));

  /** @type {Finding[]} */ const findings = [];
  for (const f of files) if (!bySlug.has(f)) findings.push({ slug: f, rule: 'catalog', message: 'file has no catalog entry' });
  const missing = catalog.filter((t) => !files.includes(t.slug));
  if (flags.has('--complete')) for (const t of missing) findings.push({ slug: t.slug, rule: 'missing', message: 'no terms file yet' });

  const chapterIds = new Set(chapters.map((c) => c.id));
  const selected = names.length === 0 ? files
    : names.flatMap((n) => chapterIds.has(n) ? catalog.filter((t) => t.chapter === n).map((t) => t.slug) : [n])
      .filter((s) => files.includes(s) || (findings.push({ slug: s, rule: 'missing', message: `terms/${s}.js does not exist` }), false));

  for (const s of selected) findings.push(...await checkStatic(s));
  if (names.length === 0) await writeTermMeta();
  let sheets = [];
  // Copy and lint findings don't stop the browser layer; only terms that failed to import are left out of it.
  const runnable = selected.filter((s) => imported.has(s));
  if (!flags.has('--static') && runnable.length) {
    const r = await checkRuntime(runnable);
    sheets = r.sheets;
    for (const rep of r.runtime) findings.push(...rep.findings);
    await writeFile(join(OUT, 'report.json'), JSON.stringify({ when: new Date().toISOString(), static: [], runtime: r.runtime, sheets }, null, 2));
  }

  for (const f of findings) console.log(`✗ ${f.slug} [${f.rule}] ${f.message}`);
  for (const f of sheets) console.log(`sheet: ${f}`);
  console.log(`${selected.length} checked, ${findings.length} problem(s), ${missing.length} catalog term(s) still without a file`);
  process.exitCode = findings.length ? 1 : 0;
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url)) await main();
