// The sandbox. The ONLY module that imports term files or calls term.demo. Shell views and the checker both go
// through it, so isolation, lifecycle and error containment are implemented exactly once.
//
// Owns: loading terms/<slug>.js, shadow roots, the shared demo sheet, the controls panel, the Kit, motion policy.
// Does not own: routing, copy layout, progress (views do that).

import { isTerm } from '../kit/term.js';

/** @typedef {import('./app').Loaded} Loaded */
/** @typedef {import('../kit/term').Term} Term */
/** @typedef {import('../kit/term').Kit} Kit */

// One constructable sheet shared by every shadow root (thumbs on the index = up to 170 roots, one parsed sheet).
// fetch + replace instead of CSS module scripts: `with { type: 'css' }` isn't in Firefox/Safari.
const demoSheet = new CSSStyleSheet();
await demoSheet.replace(await (await fetch(new URL('../kit/demo.css', import.meta.url))).text());

/** @type {Map<string, Promise<Loaded>>} index cards, recall and term page share one import per slug */
const cache = new Map();

/**
 * Import terms/<slug>.js. Never rejects. The slug MUST come from the catalog (callers pass CatalogTerm.slug).
 * @param {string} slug
 * @returns {Promise<Loaded>}
 */
export function load(slug) {
  if (!cache.has(slug)) {
    cache.set(slug, import(`../terms/${slug}.js`)
      .then((m) => isTerm(m.default) ? { ok: true, term: m.default } : { ok: false, error: new TypeError(`${slug}: default export is not term({...})`) })
      .catch((error) => ({ ok: false, error })));
  }
  return /** @type {Promise<Loaded>} */ (cache.get(slug));
}

const BROKEN_THUMB = `<svg viewBox="0 0 160 100" aria-hidden="true"><rect class="fill-muted" x="56" y="26" width="48" height="48" rx="8"/>
  <path class="stroke-ink" stroke-width="4" stroke-linecap="round" d="M70 40l20 20M90 40L70 60"/></svg>`;

const motionPref = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'full';

/** @param {HTMLElement} el */
function shadow(el) {
  const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [demoSheet];
  return root;
}

/**
 * Render a term's thumb into `el`. Static: no script runs. Decorative by default (aria-hidden);
 * pass {alt:true} in recall mode to expose thumbAlt as an image description.
 * @param {HTMLElement} el
 * @param {Loaded} loaded
 * @param {{ alt?: boolean }} [opts]
 */
export function mountThumb(el, loaded, opts = {}) {
  const root = shadow(el);
  el.dataset.motion = motionPref();
  root.innerHTML = loaded.ok ? loaded.term.thumb : BROKEN_THUMB;
  root.querySelectorAll('script').forEach((s) => s.remove());
  if (opts.alt && loaded.ok) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', loaded.term.thumbAlt);
    el.removeAttribute('aria-hidden');
  } else {
    el.setAttribute('aria-hidden', 'true');
  }
}

const CSS_MOTION = /(?:transition|animation)[\w-]*\s*:|@keyframes/;
const RESET_ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10a5.5 5.5 0 1 0 1.7-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5.6 2.8v3.6h3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let uid = 0;
const h = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null));
  return n;
};

/**
 * Mount the interactive demo + shell-drawn controls panel into `el`. Everything is torn down when `signal` aborts.
 * Never throws: a failing setup/update swaps the stage for a "this demo broke" card and reports via `onError`.
 * @param {HTMLElement} el
 * @param {Term} term
 * @param {{ signal: AbortSignal, onError: (e: unknown) => void, initial?: Record<string, any>, quiz?: boolean }} opts
 *   initial: control values to start from (Spot the problem); quiz: hide captions + controls, kit.quiz = true.
 * @returns {{ set: (values: Record<string, any>) => void, showControls: () => void }}
 */
export function mountDemo(el, term, { signal, onError, initial, quiz = false }) {
  const inner = new AbortController();
  signal.addEventListener('abort', () => inner.abort(), { once: true, signal: inner.signal });
  const controls = Object.entries(term.controls ?? {});
  /** @type {Record<string, any>} */
  let state = Object.fromEntries(controls.map(([k, c]) => [k, c.kind === 'action' ? 0 : (initial && k in initial ? initial[k] : c.value)]));

  const stageHost = h('div', { className: 'demo-stage' });
  stageHost.dataset.motion = el.dataset.motion ?? motionPref();
  if (quiz) stageHost.dataset.quiz = '';
  const root = shadow(stageHost);
  const stage = h('div', { className: 'stage' });
  root.replaceChildren(stage);

  let failed = false;
  const fail = (e) => {
    if (failed) return;
    failed = true;
    inner.abort();
    const card = h('div', { className: 'stage lexicon-broken' });
    card.innerHTML = `<div class="surface stack" style="padding:var(--space-5);max-inline-size:40ch;margin:auto">
      <strong>This demo broke.</strong><span class="muted">The rest of the page still works. Try Reset, or read on below.</span></div>`;
    root.replaceChildren(card);
    onError(e);
  };
  // "Reduce motion" is only offered for demos that move: kit timers, WAAPI, or CSS transitions/animations in the stage.
  /** @type {HTMLElement | null} */ let motionCtl = null;
  let moves = /\.animate\(|kit\.(frame|every|after)\b/.test(String(term.demo));
  const moving = () => { moves = true; if (motionCtl) motionCtl.hidden = false; };
  const kit = makeKit(inner.signal, stageHost, fail, quiz, moving);

  /** @type {((s: any, changed: string | null) => void) | void} */
  let update;
  try {
    update = term.demo(stage, kit);
    if (update && typeof update.then === 'function') throw new TypeError('demo must be synchronous');
  } catch (e) { fail(e); }
  const run = (changed) => {
    if (failed || typeof update !== 'function') return;
    try { update(Object.freeze({ ...state }), changed); } catch (e) { fail(e); }
    if (!moves && CSS_MOTION.test(stage.innerHTML)) moving();
  };

  const panel = buildPanel();
  if (!moves && CSS_MOTION.test(stage.innerHTML)) moves = true;
  motionCtl.hidden = !moves;
  if (quiz) panel.hidden = true;
  el.replaceChildren(h('figure', { className: 'demo' }, stageHost, panel));
  run(null);

  return {
    /** Drive controls from outside (Spot the problem's reveal); inputs stay in sync. */
    set(values) {
      for (const [key, v] of Object.entries(values)) {
        if (!(key in state) || state[key] === v) continue;
        state[key] = v;
        const cid = `${panel.dataset.id}-${key}`;
        const input = panel.querySelector(`#${CSS.escape(cid)}`) ?? panel.querySelector(`#${CSS.escape(`${cid}-${v}`)}`);
        if (input?.type === 'range') { input.value = String(v); input.nextElementSibling.textContent = `${v}${term.controls[key].unit}`; }
        else if (input?.type === 'checkbox') input.checked = !!v;
        else if (input?.type === 'radio') input.checked = true;
        run(key);
      }
    },
    showControls() { panel.hidden = false; delete stageHost.dataset.quiz; },
  };

  function buildPanel() {
    const id = `ctl-${++uid}`;
    const fs = h('fieldset', { className: 'demo-controls' }, h('legend', { className: 'sr-only', textContent: 'Demo controls' }));
    fs.dataset.id = id;
    for (const [key, c] of controls) {
      const cid = `${id}-${key}`;
      if (c.kind === 'range') {
        const input = h('input', { type: 'range', id: cid, min: c.min, max: c.max, step: c.step, value: state[key] });
        const out = h('output', { htmlFor: cid, textContent: `${state[key]}${c.unit}` });
        input.addEventListener('input', () => {
          state[key] = Number(input.value);
          out.textContent = `${input.value}${c.unit}`;
          run(key);
        }, { signal: inner.signal });
        fs.append(h('div', { className: 'ctl ctl-range' }, h('label', { htmlFor: cid, textContent: c.label }), input, out));
      } else if (c.kind === 'toggle') {
        const input = h('input', { type: 'checkbox', id: cid, checked: state[key] });
        input.setAttribute('role', 'switch');
        input.addEventListener('change', () => { state[key] = input.checked; run(key); }, { signal: inner.signal });
        fs.append(h('div', { className: 'ctl ctl-toggle' }, input, h('label', { htmlFor: cid, textContent: c.label })));
      } else if (c.kind === 'choice') {
        const group = h('div', { className: 'segmented', role: 'radiogroup' });
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-labelledby', `${cid}-l`);
        for (const [value, label] of Object.entries(c.options)) {
          const rid = `${cid}-${value}`;
          const input = h('input', { type: 'radio', name: cid, id: rid, value, checked: value === String(state[key]) });
          input.addEventListener('change', () => { if (input.checked) { state[key] = value; run(key); } }, { signal: inner.signal });
          group.append(input, h('label', { htmlFor: rid, textContent: label }));
        }
        fs.append(h('div', { className: 'ctl ctl-choice' }, h('span', { id: `${cid}-l`, className: 'ctl-label', textContent: c.label }), group));
      } else if (c.kind === 'action') {
        const btn = h('button', { type: 'button', className: 'btn-ctl', textContent: c.label });
        btn.addEventListener('click', () => { state[key] += 1; run(key); }, { signal: inner.signal });
        fs.append(h('div', { className: 'ctl ctl-action' }, btn));
      }
    }
    const reset = h('button', { type: 'button', className: 'btn-ctl ghost icon', title: 'Reset', innerHTML: RESET_ICON });
    reset.setAttribute('aria-label', 'Reset demo');
    reset.addEventListener('click', () => {
      inner.abort();
      mountDemo(el, term, { signal, onError });
      el.querySelector('.demo-controls .ghost')?.focus();
    }, { signal: inner.signal });
    const mid = `${id}-motion`;
    const motion = h('input', { type: 'checkbox', id: mid, checked: stageHost.dataset.motion === 'reduce' });
    motion.setAttribute('role', 'switch');
    motion.addEventListener('change', () => {
      stageHost.dataset.motion = motion.checked ? 'reduce' : 'full';
      el.dataset.motion = stageHost.dataset.motion;
    }, { signal: inner.signal });
    motionCtl = h('div', { className: 'ctl ctl-toggle' }, motion, h('label', { htmlFor: mid, textContent: 'Reduce motion' }));
    fs.append(h('div', { className: 'ctl-meta' }, motionCtl, reset));
    return fs;
  }
}

/**
 * The agent's only door outside the stage. Every member is signal-bound and error-guarded.
 * @param {AbortSignal} signal
 * @param {HTMLElement} stageHost  carries data-motion; `reducedMotion` reads it live
 * @param {(e: unknown) => void} fail
 * @param {boolean} quiz
 * @param {() => void} moving  called when the demo starts a timer, so the panel can offer "Reduce motion"
 * @returns {Kit}
 */
function makeKit(signal, stageHost, fail, quiz = false, moving = () => {}) {
  const guard = (fn) => (...a) => { try { return fn(...a); } catch (e) { fail(e); return false; } };
  const onAbort = (fn) => signal.addEventListener('abort', fn, { once: true });
  return {
    signal,
    quiz,
    get reducedMotion() { return stageHost.dataset.motion === 'reduce'; },
    every(ms, fn) { if (signal.aborted) return; moving(); const id = setInterval(guard(fn), ms); onAbort(() => clearInterval(id)); },
    after(ms, fn) {
      if (signal.aborted) return;
      moving();
      const id = setTimeout(guard(fn), ms);
      onAbort(() => clearTimeout(id));
    },
    frame(fn) {
      if (signal.aborted) return;
      moving();
      const g = guard(fn);
      let last; let id;
      const tick = (t) => {
        if (signal.aborted) return;
        if (g(t - (last ?? t), t) === false) return;
        last = t;
        id = requestAnimationFrame(tick);
      };
      id = requestAnimationFrame(tick);
      onAbort(() => cancelAnimationFrame(id));
    },
    on(target, type, fn, opts = {}) { if (!signal.aborted) target.addEventListener(type, guard(fn), { ...opts, signal }); },
    announce(message) {
      const live = document.getElementById('announcer');
      if (!live || signal.aborted) return;
      live.textContent = '';
      setTimeout(() => { live.textContent = String(message); }, 30);
    },
  };
}
