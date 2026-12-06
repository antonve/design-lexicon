// Runs inside headless Chromium. Two modes:
//   ?slugs=a,b            test: per term, mount -> fuzz -> unmount -> assert; writes a JSON report into
//                         <script type="application/json" id="report"> for check.mjs to read via --dump-dom
//   ?mode=sheet&slugs=..  contact sheet: per term, thumb + demo (initial state), for screenshots
//   &scheme=light|dark    sets <html data-scheme> exactly like the app's theme toggle
// Goes through app/host.js like the real app does, so the harness tests the real isolation, not a copy of it.

import { load, mountThumb, mountDemo } from '../app/host.js';
import { bySlug } from '../app/catalog.js';
import { giveaway } from './giveaway.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const params = new URLSearchParams(location.search);
const slugs = (params.get('slugs') ?? '').split(',').filter(Boolean);
if (params.get('scheme')) document.documentElement.dataset.scheme = params.get('scheme');
const sheetEl = document.getElementById('sheet');
if (params.get('w')) sheetEl.style.inlineSize = `${params.get('w')}px`;

const INTERACTIVE = 'button, input, select, textarea, a[href], [role=button], [role=switch], [role=slider], [role=tab], [role=option], [role=checkbox], [role=menuitem], [tabindex="0"]';

/** Accessible-name approximation, good enough to catch unlabeled controls. */
function hasName(el, root) {
  if (el.getAttribute('aria-label')?.trim()) return true;
  const lb = el.getAttribute('aria-labelledby');
  if (lb && lb.split(/\s+/).some((id) => root.getElementById(id)?.textContent.trim())) return true;
  if (el.labels?.length && [...el.labels].some((l) => l.textContent.trim())) return true;
  if (el.closest('label')?.textContent.trim()) return true;
  if (el.getAttribute('title')?.trim()) return true;
  if (el.matches('input[type=submit], input[type=button], input[type=reset]') && el.value) return true;
  if (el.matches('input[type=hidden]')) return true;
  if (el.querySelector('img[alt]:not([alt=""])')) return true;
  if (el.querySelector('svg[aria-label], [aria-label]')) return true;
  if (!el.matches('input, select, textarea') && el.textContent.trim()) return true;
  if (el.matches('input, textarea') && el.getAttribute('placeholder')) return 'placeholder';
  return false;
}

/** Text a reader can see in the stage: rendered text nodes and form values, minus .caption (hidden in quiz mode). */
function visibleText(stage) {
  if (!stage) return '';
  const out = [];
  const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent.trim() || el.closest('.caption, style, script, title, desc')) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    out.push(n.textContent.trim());
  }
  for (const el of stage.querySelectorAll('input, textarea')) {
    if (el.closest('.caption') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (!['checkbox', 'radio', 'range', 'hidden'].includes(el.type)) out.push(el.value || el.placeholder || '');
  }
  return out.join(' ').replace(/\s+/g, ' ');
}

async function testOne(slug) {
  const findings = [];
  const add = (rule, message) => findings.push({ slug, rule, message });
  window.__current = slug;
  const errsBefore = window.__errors.length;
  const t0 = performance.now();

  const loaded = await load(slug);
  if (!loaded.ok) { add('load', String(loaded.error?.message ?? loaded.error)); return { slug, ok: false, findings }; }

  // thumb
  const thumb = Object.assign(document.createElement('div'), { className: 'thumb' });
  thumb.style.inlineSize = '300px';
  sheetEl.append(thumb);
  mountThumb(thumb, loaded, { alt: true });
  const svg = thumb.shadowRoot.querySelector('svg');
  if (!svg) add('thumb', 'thumb has no <svg>');
  else if (svg.getBoundingClientRect().height < 20) add('thumb', 'thumb svg renders with ~zero height');
  thumb.remove();

  // mount
  const bodyKids = document.body.childElementCount, headKids = document.head.childElementCount;
  const before = window.__leaks.snapshot();
  const host = Object.assign(document.createElement('div'), { className: 'demo-frame' });
  sheetEl.append(host);
  const ctl = new AbortController();
  const errors = [];
  mountDemo(host, loaded.term, { signal: ctl.signal, onError: (e) => errors.push(e) });
  await sleep(60);

  const stage = () => host.querySelector('.demo-stage')?.shadowRoot?.querySelector('.stage');
  const checkOverflow = (when) => {
    const s = stage();
    if (!s) return;
    const over = [...s.querySelectorAll('*')].some((el) => {
      const r = el.getBoundingClientRect();
      const sr = s.getBoundingClientRect();
      return r.width > 0 && (r.right > sr.right + 2 || r.left < sr.left - 2) && getComputedStyle(el).position !== 'fixed' && !el.closest('[data-overflow-ok]');
    });
    if (over && !findings.some((f) => f.rule === 'overflow')) add('overflow', `content spills horizontally out of the stage at ${sheetEl.clientWidth}px (${when}). Use cqi units / wrapping, or mark an intentional bleed with data-overflow-ok.`);
  };
  checkOverflow('initial');

  // fuzz every shell control
  const panel = host.querySelector('.demo-controls');
  for (const [key, c] of Object.entries(loaded.term.controls ?? {})) {
    const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
    try {
      if (c.kind === 'range') {
        const input = [...panel.querySelectorAll('input[type=range]')].find((i) => i.id.endsWith(`-${key}`));
        for (const v of [c.min, c.max, c.value]) { input.value = String(v); fire(input, 'input'); await sleep(20); checkOverflow(`${key}=${v}`); }
      } else if (c.kind === 'toggle') {
        const input = [...panel.querySelectorAll('input[role=switch]')].find((i) => i.id.endsWith(`-${key}`));
        for (let k = 0; k < 2; k++) { input.click(); await sleep(20); checkOverflow(`${key} toggled`); }
      } else if (c.kind === 'choice') {
        const radios = [...panel.querySelectorAll('input[type=radio]')].filter((i) => i.name.endsWith(`-${key}`));
        for (const r of [...radios, radios.find((x) => x.value === c.value)]) { r.click(); await sleep(20); checkOverflow(`${key}=${r.value}`); }
      } else if (c.kind === 'action') {
        const btn = [...panel.querySelectorAll('.ctl-action button')].find((b) => b.textContent === c.label);
        btn.click(); await sleep(40); btn.click(); await sleep(40); checkOverflow(`${key} pressed`);
      }
    } catch (e) { add('fuzz', `driving control "${key}" failed: ${e.message}`); }
  }
  // poke the stage's own interactive elements too (buttons only — they're the common case)
  const s = stage();
  if (s) {
    for (const b of [...s.querySelectorAll('button:not([disabled])')].slice(0, 6)) { try { b.click(); } catch {} await sleep(30); }
    // a11y
    for (const el of s.querySelectorAll(INTERACTIVE)) {
      if (el.closest('[inert], [aria-hidden=true]')) continue;
      const named = hasName(el, el.getRootNode());
      if (!named) { add('a11y', `<${el.tagName.toLowerCase()} class="${el.className}"> has no accessible name (add a <label>, text, or aria-label)`); break; }
    }
    for (const img of s.querySelectorAll('img:not([alt])')) { add('a11y', `<img src="${img.src.slice(0, 40)}"> has no alt`); break; }
    if (s.querySelector('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])')) add('a11y', 'positive tabindex in stage');
    if (s.childElementCount === 0) add('empty', 'stage renders nothing');
  }
  for (const e of errors) add('error', `demo threw: ${e?.message ?? e}`);
  if (host.querySelector('.demo-stage')?.shadowRoot?.querySelector('.lexicon-broken')) add('error', 'demo showed the "this demo broke" card');

  // teardown
  ctl.abort();
  host.remove();

  // Spot the problem: mounted as the quiz shows it (broken state, controls and .caption hidden), the stage must not
  // print the answer. Rule in check/giveaway.js.
  const spot = loaded.term.spot;
  if (spot) {
    const qHost = Object.assign(document.createElement('div'), { className: 'demo-frame' });
    sheetEl.append(qHost);
    const qCtl = new AbortController();
    mountDemo(qHost, loaded.term, { signal: qCtl.signal, onError: (e) => add('error', `quiz mount threw: ${e?.message ?? e}`), quiz: true, initial: spot.broken });
    await sleep(400);
    const text = visibleText(qHost.querySelector('.demo-stage')?.shadowRoot?.querySelector('.stage'));
    const hit = giveaway(slug, text);
    const at = hit ? Math.max(0, text.toLowerCase().search(hit.split(' ')[0])) : 0;
    if (hit) add('spot-leak', `in quiz mode the broken stage shows "${hit}", which names the answer. Hide it when kit.quiz is true or move it into class="caption". Seen in: "…${text.slice(Math.max(0, at - 60), at + 80)}…"`);
    if (!qHost.querySelector('.demo-controls')?.hidden) add('spot-leak', 'controls panel is visible in quiz mode');
    qCtl.abort();
    qHost.remove();
  }
  await sleep(150);
  const after = window.__leaks.snapshot();
  for (const k of ['timers', 'frames', 'listeners']) {
    if (after[k] > before[k]) add('leak', `${after[k] - before[k]} ${k} still alive after unmount. Use kit.after/every/frame/on.`);
  }
  if (document.body.childElementCount !== bodyKids || document.head.childElementCount !== headKids) add('escape', 'demo added nodes outside its stage (document.body/head)');
  for (const e of window.__errors.slice(errsBefore)) add('error', `uncaught: ${e.message}`);
  window.__current = null;
  return { slug, ok: findings.length === 0, findings, timing: { mountMs: Math.round(performance.now() - t0) } };
}

async function sheet() {
  for (const slug of slugs) {
    const loaded = await load(slug);
    const tile = document.createElement('section');
    tile.className = 'tile';
    tile.dataset.chapter = bySlug.get(slug)?.chapter ?? '';
    tile.innerHTML = `<h2>${bySlug.get(slug)?.title ?? slug}</h2><div class="thumb"></div><div class="demo-frame"></div>`;
    sheetEl.append(tile);
    mountThumb(tile.querySelector('.thumb'), loaded);
    if (loaded.ok) mountDemo(tile.querySelector('.demo-frame'), loaded.term, { signal: new AbortController().signal, onError: console.error });
  }
  await document.fonts.ready;
  await sleep(600);
}

const out = { mode: params.get('mode') ?? 'test', reports: [], height: 0 };
try {
  if (out.mode === 'sheet') await sheet();
  else for (const slug of slugs) out.reports.push(await testOne(slug));
} catch (e) {
  out.fatal = String(e?.stack ?? e);
}
out.height = Math.ceil(document.documentElement.scrollHeight);
const script = Object.assign(document.createElement('script'), { type: 'application/json', id: 'report', textContent: JSON.stringify(out) });
document.body.append(script);
document.documentElement.dataset.done = '1';
