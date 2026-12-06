// The views. Each is `(main, route, signal) => void`. They read catalog + progress, ask host.js for thumbs and
// demos, and own nothing global. Trace any screen: index.html -> main.js -> views.js -> host.js.

import { chapters, terms, bySlug, neighbours, chapterNumber } from './catalog.js';
import { load, mountThumb, mountDemo } from './host.js';
import * as progress from './progress.js';
import { hooks, spot as spotSlugs } from './term-meta.js';

/** @typedef {import('./app').CatalogTerm} CatalogTerm */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const chapterOf = (id) => chapters.find((c) => c.id === id);
const chapterIndex = (id) => chapters.findIndex((c) => c.id === id);
const inChapter = (id) => terms.filter((t) => t.chapter === id);
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Term copy is plain text; `backticks` become <code>. Never innerHTML with term copy. @param {string} text */
function rich(tag, text) {
  const el = document.createElement(tag);
  // Code pills don't wrap (CSS); one too long to fit a narrow column is allowed to, boxed on each line.
  text.split('`').forEach((part, i) => el.append(i % 2 ? Object.assign(document.createElement('code'), { textContent: part, className: part.length > 28 ? 'long' : '' }) : part));
  return el;
}

/** Escaped title whose hyphenated words never break at the hyphen ("Z-\npattern"). @param {string} title */
const nobreak = (title) => esc(title).replace(/\S+-\S+/g, (w) => `<span class="nowrap">${w}</span>`);

/** @param {string} html */
const frag = (html) => document.createRange().createContextualFragment(html);

const ICON = {
  check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10m-4-4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

/** Thumbs mount when their card nears the viewport. One observer per view, released with the view. @param {AbortSignal} signal */
function lazyThumbs(signal) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = /** @type {HTMLElement} */ (e.target);
      load(el.dataset.slug).then((loaded) => {
        if (signal.aborted) return;
        mountThumb(el, loaded);
        const hook = el.closest('.card')?.querySelector('.card-hook');
        if (hook && loaded.ok) hook.textContent = loaded.term.hook;
      });
    }
  }, { rootMargin: '600px 0px' });
  signal.addEventListener('abort', () => io.disconnect(), { once: true });
  return io;
}

/** A term card: thumb, title, hook; on the index also a footer with seen + internalized state.
 *  @param {CatalogTerm} t @param {progress.Progress} p @param {boolean} [state] */
function cardHTML(t, p, state = true) {
  const known = p.known.has(t.slug);
  const seen = p.seen.has(t.slug);
  return `<li class="card" data-slug="${t.slug}" data-chapter="${t.chapter}" ${known ? 'data-known' : ''} ${seen ? 'data-seen' : ''}>
    <a class="card-link" href="#/term/${t.slug}">
      <div class="thumb" data-slug="${t.slug}"></div>
      <div class="card-body">
        <h3 class="card-title">${esc(t.title)}</h3>
        <p class="card-hook">${esc(hooks[t.slug] ?? '')}</p>
      </div>
    </a>
    ${state ? `<div class="card-foot">
      <label class="know-check" title="Tick once you could explain it to a friend">
        <input type="checkbox" data-know="${t.slug}" ${known ? 'checked' : ''}>
        <span class="box">${ICON.check}</span><span>Internalized<span class="sr-only">: ${esc(t.title)}</span></span>
      </label>
      <span class="card-seen" ${seen && !known ? '' : 'hidden'}>Seen</span>
    </div>` : ''}
  </li>`;
}

/** Wire every [data-know] checkbox under `root` to progress. @param {HTMLElement} root @param {AbortSignal} signal */
function wireKnow(root, signal) {
  root.addEventListener('change', (e) => {
    const input = /** @type {HTMLInputElement} */ (e.target);
    const slug = input.dataset?.know;
    if (!slug) return;
    progress.setKnown(slug, input.checked);
    const card = input.closest('.card');
    if (card) {
      card.toggleAttribute('data-known', input.checked);
      card.toggleAttribute('data-seen', true);
      card.querySelector('.card-seen')?.toggleAttribute('hidden', input.checked);
    }
  }, { signal });
}

function meter(value, total, label) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return `<div class="meter" role="meter" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${value}" aria-label="${esc(label)}">
    <span style="inline-size:${pct}%"></span></div>`;
}

// ---------------------------------------------------------------- index

/** The hero collage: six thumbs from different chapters that read at a glance. */
const COLLAGE = ['optical-alignment', 'kerning', 'concentric-radii', 'proximity-grouping', 'easing-curves', 'contrast-ratio-wcag-aa'];

/** @type {import('./app').View<any>} */
export function index(main, route, signal) {
  const p = progress.read();
  const knownCount = p.known.size;
  const resume = progress.resumePoint(p);
  main.append(frag(`
    <section class="hero hero-index">
      <div class="hero-copy">
        <h1 class="display" tabindex="-1">Design terms,<br><em>shown</em>, not told.</h1>
        <p class="lede">Every term comes with a picture you can poke at.</p>
        <div class="hero-actions">
          ${p.seen.size && resume
            ? `<a class="btn primary" href="#/term/${resume.slug}">Continue: ${esc(resume.title)} ${ICON.arrow}</a>`
            : `<a class="btn primary" href="#/learn">Start the guided path ${ICON.arrow}</a>`}
          <a class="btn" href="#/review">Review cards</a>
        </div>
        ${p.seen.size ? `<div class="hero-progress">${meter(knownCount, terms.length, 'Terms internalized')}
          <p><strong>${knownCount}</strong> of ${terms.length} internalized · ${p.seen.size} seen</p></div>` : ''}
      </div>
      <ul class="hero-collage" role="list">
        ${COLLAGE.map((s) => bySlug.get(s)).filter(Boolean).map((t) => `<li data-chapter="${t.chapter}"><a href="#/term/${t.slug}" title="${esc(t.title)}">
          <div class="thumb" data-slug="${t.slug}"></div><span class="sr-only">${esc(t.title)}</span></a></li>`).join('')}
      </ul>
    </section>
    <div class="toolbar">
      <div class="toolbar-inner">
        <div class="search">
          <label for="search" class="sr-only">Search terms</label>
          <input id="search" type="search" placeholder="Search ${terms.length} terms" autocomplete="off" spellcheck="false" value="${esc(route.q)}">
          <kbd aria-hidden="true">/</kbd>
        </div>
        <div class="segmented filter" role="radiogroup" aria-label="Show">
          ${[['all', 'All'], ['todo', 'To learn'], ['known', 'Internalized']].map(([v, l]) =>
            `<input type="radio" name="show" id="show-${v}" value="${v}" ${route.show === v ? 'checked' : ''}><label for="show-${v}">${l}</label>`).join('')}
        </div>
      </div>
      <nav class="chapter-jump" aria-label="Chapters">
        ${chapters.map((c, i) => `<a href="#/?ch=${c.id}" data-chapter="${c.id}" data-jump="${c.id}"><span>${chapterNumber(i)}</span>${esc(c.title)}</a>`).join('')}
      </nav>
    </div>
    <div class="chapters">
      ${chapters.map((c, i) => {
        const cp = progress.chapterProgress(p, c.id);
        return `<section class="chapter" id="ch-${c.id}" data-chapter="${c.id}" aria-labelledby="h-${c.id}">
          <header class="chapter-head">
            <span class="chapter-num" aria-hidden="true">${chapterNumber(i)}</span>
            <div><h2 id="h-${c.id}">${esc(c.title)}</h2>
            <p class="chapter-meta" data-meta="${cp.total} terms${cp.known ? ` · ${cp.known} internalized` : ''}">${cp.total} terms${cp.known ? ` · ${cp.known} internalized` : ''}</p></div>
          </header>
          <ul class="cards" role="list">${inChapter(c.id).map((t) => cardHTML(t, p)).join('')}</ul>
        </section>`;
      }).join('')}
    </div>
    <div class="empty" hidden>
      <div class="empty-art" aria-hidden="true"><span></span><span></span><span></span></div>
      <h2></h2>
      <p></p>
      <button type="button" class="btn">Show all terms</button>
    </div>
    <p class="sr-only" aria-live="polite" id="result-count"></p>`));

  const io = lazyThumbs(signal);
  main.querySelectorAll('.thumb').forEach((el) => io.observe(el));
  wireKnow(main, signal);

  const input = /** @type {HTMLInputElement} */ (main.querySelector('#search'));
  const empty = /** @type {HTMLElement} */ (main.querySelector('.empty'));
  const count = /** @type {HTMLElement} */ (main.querySelector('#result-count'));
  const rows = terms.map((t) => ({ t, text: fold([t.title, ...t.aliases, t.chapter, chapterOf(t.chapter).title, hooks[t.slug] ?? ''].join(' ')),
    el: /** @type {HTMLElement} */ (main.querySelector(`.card[data-slug="${t.slug}"]`)) }));
  let show = route.show;

  const apply = () => {
    const q = fold(input.value.trim());
    const known = progress.read().known;
    let n = 0;
    for (const r of rows) {
      const okQ = !q || q.split(/\s+/).every((w) => r.text.includes(w));
      const okS = show === 'all' || (show === 'known') === known.has(r.t.slug);
      r.el.hidden = !(okQ && okS);
      if (!r.el.hidden) n++;
    }
    const filtering = q || show !== 'all';
    main.querySelectorAll('.chapter').forEach((s) => {
      const shown = s.querySelectorAll('.card:not([hidden])').length;
      const meta = /** @type {HTMLElement} */ (s.querySelector('.chapter-meta'));
      s.hidden = !shown;
      meta.textContent = filtering ? `${shown} of ${s.querySelectorAll('.card').length}` : meta.dataset.meta;
    });
    empty.hidden = n > 0;
    const [title, hint] = input.value
      ? [`Nothing matches “${input.value}”`, show === 'all' ? '' : `That's within ${show === 'known' ? 'internalized' : 'to-learn'} terms only.`]
      : show === 'known'
        ? ['Nothing internalized yet', 'Open a term, play with it, and tick the circle once it clicks.']
        : ['Every term internalized', 'Nothing left to learn. Try the random quiz to see what stuck.'];
    empty.querySelector('h2').textContent = title;
    empty.querySelector('p').textContent = hint;
    empty.querySelector('p').hidden = !hint;
    count.textContent = filtering ? `${n} term${n === 1 ? '' : 's'} shown` : '';
    const params = new URLSearchParams();
    if (input.value) params.set('q', input.value);
    if (show !== 'all') params.set('show', show);
    history.replaceState(null, '', `#/${params.size ? `?${params}` : ''}`);
  };
  input.addEventListener('input', apply, { signal });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { input.value = ''; apply(); input.blur(); } }, { signal });
  main.querySelector('.filter').addEventListener('change', (e) => { show = /** @type {HTMLInputElement} */ (e.target).value; apply(); }, { signal });
  empty.querySelector('button').addEventListener('click', () => {
    input.value = ''; show = 'all';
    /** @type {HTMLInputElement} */ (main.querySelector('#show-all')).checked = true;
    apply(); input.focus();
  }, { signal });
  if (route.q || route.show !== 'all') apply();

  main.querySelector('.chapter-jump').addEventListener('click', (e) => {
    const a = /** @type {HTMLElement} */ (e.target).closest('a[data-jump]');
    if (!a) return;
    e.preventDefault();
    document.getElementById(`ch-${a.dataset.jump}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, { signal });
  if (route.chapter) requestAnimationFrame(() => document.getElementById(`ch-${route.chapter}`)?.scrollIntoView());

  // Shared element transition: the card you came back from morphs from the demo frame.
  const from = sessionStorage.getItem('lexicon-from');
  if (from) main.querySelector(`.thumb[data-slug="${from}"]`)?.style.setProperty('view-transition-name', 'hero-visual');
  main.addEventListener('click', (e) => {
    const link = /** @type {HTMLElement} */ (e.target).closest('.card-link');
    if (!link) return;
    main.querySelectorAll('.thumb').forEach((t) => t.style.removeProperty('view-transition-name'));
    link.querySelector('.thumb')?.style.setProperty('view-transition-name', 'hero-visual');
  }, { signal });
}

// ---------------------------------------------------------------- term

/** @type {import('./app').View<any>} */
export async function term(main, route, signal) {
  /** @type {CatalogTerm} */
  const t = route.term;
  const ch = chapterOf(t.chapter);
  const ci = chapterIndex(t.chapter);
  const siblings = inChapter(t.chapter);
  const pos = siblings.indexOf(t) + 1;
  const { prev, next } = neighbours(t);
  const nextCrossesChapter = next && next.chapter !== t.chapter;
  const p = progress.read();
  sessionStorage.setItem('lexicon-from', t.slug);

  main.append(frag(`
    <article class="term" data-chapter="${t.chapter}">
      <nav class="crumbs" aria-label="Breadcrumb"><ol>
        <li><a href="#/">All terms</a></li>
        <li><a href="#/?ch=${ch.id}">${esc(ch.title)}</a></li>
        <li><span aria-current="page">${esc(t.title)}</span></li>
      </ol></nav>
      <header class="term-head">
        <h1 tabindex="-1">${nobreak(t.title)}</h1>
        <p class="hook"><span class="skeleton-line"></span></p>
      </header>
      <div class="demo-frame" style="view-transition-name: hero-visual"><div class="demo-loading" aria-hidden="true"></div></div>
      <div class="term-body"></div>
      <div class="know-bar">
        <label class="know-toggle">
          <input type="checkbox" data-know="${t.slug}" ${p.known.has(t.slug) ? 'checked' : ''}>
          <span class="box">${ICON.check}</span>
          <span class="know-text"><strong>I’ve internalized this</strong><span>Tick it when you could explain it to a friend.</span></span>
        </label>
        <span class="chapter-tally"></span>
      </div>
      <section class="related" aria-labelledby="rel-h" hidden><h2 id="rel-h" class="section-h">Related terms</h2><ul class="cards mini" role="list"></ul></section>
      <nav class="pager" aria-label="Previous and next term">
        ${prev ? `<a rel="prev" href="#/term/${prev.slug}"><span class="pager-dir">${ICON.arrow} Previous</span><span class="pager-title">${esc(prev.title)}</span></a>` : '<span></span>'}
        ${next ? (nextCrossesChapter
          ? `<a rel="next" href="#/checkpoint/${t.chapter}" class="checkpoint"><span class="pager-dir">Chapter checkpoint ${ICON.arrow}</span><span class="pager-title">Quiz: ${esc(ch.title)}</span></a>`
          : `<a rel="next" href="#/term/${next.slug}"><span class="pager-dir">Next ${ICON.arrow}</span><span class="pager-title">${esc(next.title)}</span></a>`)
          : `<a rel="next" href="#/checkpoint/${t.chapter}" class="checkpoint"><span class="pager-dir">Final checkpoint ${ICON.arrow}</span><span class="pager-title">Quiz: ${esc(ch.title)}</span></a>`}
      </nav>
    </article>`));

  const tally = () => {
    const cp = progress.chapterProgress(progress.read(), t.chapter);
    main.querySelector('.chapter-tally').innerHTML = `${meter(cp.known, cp.total, `${ch.title}: internalized`)}<span>${cp.known} / ${cp.total} in this chapter</span>`;
  };
  tally();
  progress.subscribe(tally, signal);
  wireKnow(main, signal);
  progress.markSeen(t.slug);

  const loaded = await load(t.slug);
  if (signal.aborted) return;
  const frame = /** @type {HTMLElement} */ (main.querySelector('.demo-frame'));
  const hook = main.querySelector('.hook');
  const body = main.querySelector('.term-body');
  if (!loaded.ok) {
    hook.textContent = 'This term is still being written.';
    frame.innerHTML = `<div class="empty small"><p>The demo for <strong>${esc(t.title)}</strong> isn’t available yet.</p></div>`;
    console.error(loaded.error);
    return;
  }
  const d = loaded.term;
  hook.replaceChildren(d.hook);
  mountDemo(frame, d, { signal, onError: (e) => console.error(`[${t.slug}]`, e) });

  const what = document.createElement('section');
  what.append(Object.assign(document.createElement('h2'), { className: 'section-h', textContent: 'What it is' }), ...d.explain.map((x) => rich('p', x)));
  const why = document.createElement('section');
  why.append(Object.assign(document.createElement('h2'), { className: 'section-h', textContent: 'Why it matters' }), rich('p', d.why));
  const rules = document.createElement('section');
  rules.className = 'rules';
  const ol = document.createElement('ol');
  // One <span> per rule: the li is a two-column grid (counter | text), and text + <code> must stay one grid item.
  ol.append(...d.rules.map((r) => { const li = document.createElement('li'); li.append(rich('span', r)); return li; }));
  rules.append(Object.assign(document.createElement('h2'), { className: 'section-h', textContent: 'Rules of thumb' }), ol);
  body.append(what, why, rules);

  const rel = d.related.map((s) => bySlug.get(s)).filter(Boolean);
  if (rel.length) {
    const sec = /** @type {HTMLElement} */ (main.querySelector('.related'));
    sec.hidden = false;
    const ul = sec.querySelector('ul');
    ul.innerHTML = rel.map((r) => cardHTML(r, p, false)).join('');
    const io = lazyThumbs(signal);
    ul.querySelectorAll('.thumb').forEach((el) => io.observe(el));
  }
}

// ---------------------------------------------------------------- learn (guided path)

/** @type {import('./app').View<any>} */
export function learn(main, route, signal) {
  const draw = () => {
    const p = progress.read();
    const resume = progress.resumePoint(p);
    const total = terms.length;
    main.replaceChildren(frag(`
      <section class="hero hero-learn">
        <h1 class="display" tabindex="-1">Twelve chapters.<br>One term at a time.</h1>
        <p class="lede">Play with each demo, tick <strong>internalized</strong> once it clicks, and finish every chapter with a flashcard checkpoint.</p>
        ${meter(p.known.size, total, 'Terms internalized')}
        <p class="hero-progress-text"><strong>${p.known.size}</strong> of ${total} internalized · ${p.seen.size} seen${progress.persistent ? '' : ' · <em>Progress is kept for this tab only (storage is unavailable).</em>'}</p>
        <div class="hero-actions">
          ${resume ? `<a class="btn primary" href="#/term/${resume.slug}">${p.seen.size ? 'Continue' : 'Start'}: ${esc(resume.title)} ${ICON.arrow}</a>`
            : `<a class="btn primary" href="#/review">Everything internalized. Review ${ICON.arrow}</a>`}
        </div>
      </section>
      <ol class="path" role="list">
        ${chapters.map((c, i) => {
          const cp = progress.chapterProgress(p, c.id);
          const first = progress.resumePoint(p, inChapter(c.id)) ?? inChapter(c.id)[0];
          const state = cp.known === cp.total ? 'done' : cp.seen ? 'active' : 'todo';
          const left = cp.total - cp.known;
          return `<li class="path-step" data-chapter="${c.id}" data-state="${state}">
            <span class="path-num" aria-hidden="true">${state === 'done' ? ICON.check : chapterNumber(i)}</span>
            <div class="path-main">
              <h2><a href="#/term/${first.slug}">${esc(c.title)}</a></h2>
              <p class="path-meta">${cp.total} terms · ${state === 'done' ? 'all internalized' : cp.known ? `${left} to go` : cp.seen ? `${cp.seen} seen` : 'not started'}
                ${cp.passed ? ` · <span class="pill good">${ICON.check} Checkpoint passed</span>` : cp.recalled ? ` · checkpoint ${cp.recalled}/${cp.total}` : ''}</p>
              <p class="path-dots" aria-hidden="true">
                ${inChapter(c.id).map((t) => `<span title="${esc(t.title)}" data-state="${p.known.has(t.slug) ? 'known' : p.seen.has(t.slug) ? 'seen' : 'todo'}"></span>`).join('')}
              </p>
            </div>
            <div class="path-actions">
              <a class="btn small" href="#/term/${first.slug}">${state === 'done' ? 'Review' : cp.seen ? 'Continue' : 'Start'}</a>
              <a class="btn small ghost" href="#/checkpoint/${c.id}">Checkpoint</a>
            </div>
          </li>`;
        }).join('')}
      </ol>
      <div class="path-foot">
        <p class="muted">Progress lives in this browser only.</p>
        <button type="button" class="btn small ghost danger" data-reset ${p.seen.size || p.recall.size ? '' : 'disabled'}>Start over</button>
      </div>`));
  };
  draw();
  progress.subscribe(draw, signal);
  main.addEventListener('click', (e) => {
    if (!(/** @type {HTMLElement} */ (e.target).closest('[data-reset]'))) return;
    const snapshot = progress.reset();
    toast('Progress cleared.', 'Undo', () => progress.restore(snapshot), signal);
  }, { signal });
}

/** Undo over confirm: a snackbar with one action. */
function toast(message, actionLabel, onAction, signal) {
  document.querySelector('.toast')?.remove();
  const el = frag(`<div class="toast" role="status"><span>${esc(message)}</span><button type="button" class="btn small">${esc(actionLabel)}</button></div>`).firstElementChild;
  document.body.append(el);
  const close = () => el.remove();
  el.querySelector('button').addEventListener('click', () => { onAction(); close(); });
  const id = setTimeout(close, 8000);
  signal.addEventListener('abort', () => { clearTimeout(id); close(); }, { once: true });
}

// ---------------------------------------------------------------- review (flashcards + spaced repetition, also chapter checkpoints)

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Ignore quiz keys while the reader is typing or playing inside a demo. */
const quizKey = (e) => !(e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]'))
  && !/** @type {HTMLElement} */ (e.target).closest('input, textarea, select, .demo');

const GRADES = /** @type {const} */ ([['none', 'No idea'], ['fuzzy', 'Fuzzy'], ['nailed', 'Nailed it']]);

/** @type {import('./app').View<any>} */
export function review(main, route, signal) {
  const ch = route.chapter ? chapterOf(route.chapter) : null;
  const p = progress.read();
  // Checkpoint: the chapter's cards not yet nailed (all of them once passed), 8 per round.
  // Review: due cards, then terms seen but never reviewed, 10 per round.
  let deck;
  if (ch) {
    const ordered = progress.reviewOrder(p, inChapter(ch.id));
    const open = ordered.filter((t) => p.recall.get(t.slug)?.ok !== true);
    deck = (open.length ? open : ordered).slice(0, 8);
  } else deck = progress.reviewDeck(p, terms).slice(0, 10);
  const due = progress.dueCount(p);

  main.append(frag(`
    <section class="quiz" ${ch ? `data-chapter="${ch.id}"` : ''}>
      <header class="quiz-head">
        <h1 tabindex="-1">${ch ? `Checkpoint: ${esc(ch.title)}` : 'Review'}</h1>
        <p class="lede">See the name. Explain it, out loud or in your head. Then flip it and be honest with yourself.</p>
        ${ch ? `<p class="quiz-meta">${deck.length} cards from this chapter</p>` : due ? `<p class="quiz-meta">${due} card${due === 1 ? '' : 's'} due</p>` : ''}
        <div class="quiz-progress" aria-hidden="true"></div>
      </header>
      <div class="flashcard"></div>
    </section>`));
  const card = /** @type {HTMLElement} */ (main.querySelector('.flashcard'));
  const bar = /** @type {HTMLElement} */ (main.querySelector('.quiz-progress'));

  if (!deck.length) {
    main.querySelector('.lede').remove();
    card.dataset.face = 'done';
    card.innerHTML = `<div class="quiz-result">
      <h2 tabindex="-1">${p.seen.size ? 'Nothing to review right now.' : 'Nothing to review yet.'}</h2>
      <p class="muted">${p.seen.size ? 'Every term you’ve met is reviewed and not yet due. Meet a few more on the guided path.' : 'Cards come from terms you’ve opened. Start the guided path and come back after a few.'}</p>
      <div class="reveal-actions"><a class="btn primary" href="#/learn">Go to Learn ${ICON.arrow}</a></div>
    </div>`;
    return;
  }

  const order = deck.map((t) => t.slug);      // one progress segment per term; the denominator never changes
  /** @type {Map<string, 'good' | 'fuzzy' | 'bad'>} final grade per term (a re-queued card overwrites its first grade) */
  const results = new Map();
  const queue = [...order];                   // what is actually shown; "No idea" re-queues a slug once
  const requeued = new Set();
  let i = 0;
  let face = 'front';
  /** @type {AbortController | null} */ let cardCtl = null;

  const drawBar = () => {
    bar.innerHTML = order.map((s) => `<span ${results.has(s) && queue[i] !== s ? `data-state="${results.get(s)}"` : queue[i] === s ? 'data-state="current"' : ''}></span>`).join('');
  };
  const countText = (slug) => `Card ${order.indexOf(slug) + 1} of ${order.length}${results.has(slug) ? ' · again' : ''} · ${esc(chapterOf(bySlug.get(slug).chapter).title)}`;

  const front = () => {
    if (i >= queue.length) return finish();
    face = 'front';
    cardCtl?.abort();
    drawBar();
    const t = bySlug.get(queue[i]);
    card.dataset.chapter = t.chapter;
    card.dataset.face = 'front';
    card.innerHTML = `
      <p class="quiz-count">${countText(t.slug)}</p>
      <h2 class="fc-term">${nobreak(t.title)}</h2>
      <p class="fc-prompt">What is it, and why does it matter?</p>
      <button type="button" class="btn primary" data-flip>Show me <kbd>Space</kbd></button>`;
    /** @type {HTMLElement} */ (card.querySelector('[data-flip]')).focus({ preventScroll: true });
  };

  // Back: hook, one paragraph, the grades within reach; then the demo (no control panel) and the way out.
  const back = async () => {
    face = 'back';
    const t = bySlug.get(queue[i]);
    cardCtl = new AbortController();
    signal.addEventListener('abort', () => cardCtl?.abort(), { once: true });
    card.dataset.face = 'back';
    card.innerHTML = `
      <p class="quiz-count">${countText(t.slug)}</p>
      <h2 class="fc-term small">${nobreak(t.title)}</h2>
      <p class="reveal-hook"><span class="skeleton-line"></span></p>
      <p class="fc-explain"></p>
      <div class="grades" role="group" aria-label="How well did you know it?">
        ${GRADES.map(([g, l], k) => `<button type="button" class="grade" data-grade="${g}"><kbd>${k + 1}</kbd>${l}</button>`).join('')}
      </div>
      <div class="demo-frame"><div class="demo-loading" aria-hidden="true"></div></div>
      <a class="fc-open" href="#/term/${t.slug}">Open the full term ${ICON.arrow}</a>`;
    /** @type {HTMLElement} */ (card.querySelector('.grade[data-grade="fuzzy"]')).focus({ preventScroll: true });
    const loaded = await load(t.slug);
    if (cardCtl.signal.aborted) return;
    if (!loaded.ok) { card.querySelector('.demo-frame').remove(); card.querySelector('.reveal-hook').remove(); return; }
    card.querySelector('.reveal-hook').textContent = loaded.term.hook;
    const explain = rich('p', loaded.term.explain[0]);
    explain.className = 'fc-explain';
    card.querySelector('.fc-explain').replaceWith(explain);
    mountDemo(/** @type {HTMLElement} */ (card.querySelector('.demo-frame')), loaded.term, { signal: cardCtl.signal, onError: console.error });
  };

  const grade = (g) => {
    if (face !== 'back') return;
    const slug = queue[i];
    progress.review(slug, g);
    results.set(slug, g === 'nailed' ? 'good' : g === 'fuzzy' ? 'fuzzy' : 'bad');
    // "No idea" comes back once more this round, three cards later.
    if (g === 'none' && !requeued.has(slug)) { requeued.add(slug); queue.splice(Math.min(i + 4, queue.length), 0, slug); }
    i++;
    front();
  };

  card.addEventListener('click', (e) => {
    const el = /** @type {HTMLElement} */ (e.target);
    if (el.closest('[data-flip]')) back();
    const g = el.closest('[data-grade]');
    if (g) grade(/** @type {HTMLElement} */ (g).dataset.grade);
  }, { signal });
  addEventListener('keydown', (e) => {
    if (!quizKey(e)) return;
    if (face === 'front' && (e.key === ' ' || e.key === 'Enter') && card.querySelector('[data-flip]')) { e.preventDefault(); back(); }
    else if (face === 'back' && ['1', '2', '3'].includes(e.key)) { e.preventDefault(); grade(GRADES[Number(e.key) - 1][0]); }
  }, { signal });

  const finish = () => {
    face = 'done';
    cardCtl?.abort();
    drawBar();
    const after = progress.read();
    const cp = ch ? progress.chapterProgress(after, ch.id) : null;
    const nextChapter = ch ? chapters[chapterIndex(ch.id) + 1] : null;
    const tally = { none: 0, fuzzy: 0, nailed: 0 };
    for (const r of results.values()) tally[r === 'good' ? 'nailed' : r === 'fuzzy' ? 'fuzzy' : 'none']++;
    const missed = order.filter((s) => results.get(s) !== 'good').map((s) => bySlug.get(s));
    card.dataset.face = 'done';
    card.removeAttribute('data-chapter');
    card.innerHTML = `
      <div class="quiz-result">
        <div class="tally">
          ${GRADES.map(([g, l]) => `<p class="tally-${g}"><strong>${tally[g]}</strong><span>${l}</span></p>`).join('')}
        </div>
        <h2 tabindex="-1">${tally.none + tally.fuzzy === 0 ? 'Every card nailed.' : 'The fuzzy ones are where the learning is.'}</h2>
        ${cp ? `<p>${cp.passed ? `${ICON.check} Checkpoint passed: you’ve nailed every term in this chapter.` : `${cp.recalled} of ${cp.total} terms in this chapter nailed so far.`}</p>`
          : `<p class="muted">Nailed cards come back in a day, then 3, 7, 16 and 35. Missed ones come back next round.</p>`}
        ${missed.length ? `<h3 class="section-h">Worth another look</h3><ul class="cards mini" role="list">${missed.map((t) => cardHTML(t, after, false)).join('')}</ul>` : ''}
        <div class="reveal-actions">
          ${!ch || !cp.passed ? `<a class="btn primary" href="${location.hash}" data-again>Another round</a>` : ''}
          ${ch && nextChapter ? `<a class="btn ${cp.passed ? 'primary' : ''}" href="#/term/${inChapter(nextChapter.id)[0].slug}">Next chapter: ${esc(nextChapter.title)} ${ICON.arrow}</a>` : ''}
          <a class="btn ghost" href="#/learn">Back to the path</a>
        </div>
      </div>`;
    card.querySelector('[data-again]')?.addEventListener('click', (e) => { e.preventDefault(); main.replaceChildren(); review(main, route, signal); }, { signal });
    const io = lazyThumbs(signal);
    card.querySelectorAll('.thumb').forEach((el) => io.observe(el));
    /** @type {HTMLElement} */ (card.querySelector('h2')).focus();
  };

  front();
}

// ---------------------------------------------------------------- spot the problem

/** @type {import('./app').View<any>} */
export async function spot(main, route, signal) {
  main.append(frag(`
    <section class="quiz spot">
      <header class="quiz-head">
        <h1 tabindex="-1">Spot the problem</h1>
        <p class="lede">Each interface below breaks one design principle. Name it, then watch it get fixed.</p>
        <div class="quiz-progress" aria-hidden="true"></div>
      </header>
      <div class="spot-card"><div class="demo-loading" aria-hidden="true"></div></div>
    </section>`));
  const card = /** @type {HTMLElement} */ (main.querySelector('.spot-card'));
  const bar = /** @type {HTMLElement} */ (main.querySelector('.quiz-progress'));
  // term-meta.js (generated by check/check.mjs) lists the terms with a spot card, so only this round's 8 are imported.
  const p = progress.read();
  const picked = shuffle(spotSlugs.filter((s) => bySlug.has(s)))
    .sort((a, b) => (p.recall.get(a)?.ok === true) - (p.recall.get(b)?.ok === true)).slice(0, 8);
  const all = await Promise.all(picked.map(async (s) => ({ t: bySlug.get(s), l: await load(s) })));
  if (signal.aborted) return;
  const withSpot = all.filter(({ l }) => l.ok && l.term.spot);
  if (!withSpot.length) {
    card.innerHTML = `<div class="empty small"><h2>No cards yet</h2><p>Spot-the-problem cards are being written. Try Review meanwhile.</p><a class="btn" href="#/review">Go to Review</a></div>`;
    return;
  }
  const deck = withSpot;
  let i = 0;
  let score = 0;
  /** @type {AbortController | null} */ let cardCtl = null;
  const results = [];
  const drawBar = () => { bar.innerHTML = deck.map((_, k) => `<span ${k < i ? `data-state="${results[k]}"` : k === i ? 'data-state="current"' : ''}></span>`).join(''); };

  const ask = () => {
    if (i >= deck.length) return finish();
    cardCtl?.abort();
    cardCtl = new AbortController();
    signal.addEventListener('abort', () => cardCtl?.abort(), { once: true });
    drawBar();
    const { t, l } = deck[i];
    const s = l.term.spot;
    // Distractors: siblings from the same chapter, so the reader has to tell neighbours apart.
    const options = shuffle([t, ...shuffle(inChapter(t.chapter).filter((x) => x !== t)).slice(0, 3)]);
    card.dataset.chapter = t.chapter;
    card.innerHTML = `
      <p class="spot-scene"><span class="quiz-count">${i + 1} of ${deck.length}</span> ${esc(s.scene)}</p>
      <div class="demo-frame"></div>
      <div class="spot-body">
        <h2 id="spot-q-${i}">What’s wrong here?</h2>
        <div class="options" role="group" aria-labelledby="spot-q-${i}">
          ${options.map((o, k) => `<button type="button" class="option" data-slug="${o.slug}"><kbd>${k + 1}</kbd><span>${esc(o.title)}</span></button>`).join('')}
        </div>
        <div class="reveal" aria-live="polite"></div>
      </div>`;
    const ctl = mountDemo(/** @type {HTMLElement} */ (card.querySelector('.demo-frame')), l.term,
      { signal: cardCtl.signal, onError: console.error, initial: s.broken, quiz: true });
    card.dataset.ctl = '';
    card._ctl = ctl;
  };

  const choose = (btn) => {
    if (!btn || card.querySelector('.option[disabled]')) return;
    const { t, l } = deck[i];
    const s = l.term.spot;
    const ok = btn.dataset.slug === t.slug;
    progress.recordRecall(t.slug, ok);
    if (ok) score++;
    results[i] = ok ? 'good' : 'bad';
    card.querySelectorAll('.option').forEach((b) => {
      b.disabled = true;
      if (b.dataset.slug === t.slug) { b.dataset.result = 'correct'; b.insertAdjacentHTML('beforeend', `<span class="result">${ICON.check}<span class="sr-only">correct answer</span></span>`); }
      else if (b === btn) { b.dataset.result = 'wrong'; b.insertAdjacentHTML('beforeend', `<span class="result">${ICON.x}<span class="sr-only">your answer</span></span>`); }
    });
    const fixed = s.fixed ?? Object.fromEntries(Object.keys(s.broken).map((k) => [k, l.term.controls[k].value]));
    card.querySelector('.reveal').innerHTML = `
      <p class="verdict ${ok ? 'good' : 'bad'}">${ok ? ICON.check : ICON.x}<strong>${ok ? 'Spotted it.' : `It’s ${esc(t.title)}.`}</strong></p>
      <p class="spot-answer"></p>
      <div class="segmented spot-toggle" role="radiogroup" aria-label="Show the interface">
        <input type="radio" name="spot-${i}" id="spot-${i}-b" value="broken"><label for="spot-${i}-b">Broken</label>
        <input type="radio" name="spot-${i}" id="spot-${i}-f" value="fixed" checked><label for="spot-${i}-f">Fixed</label>
      </div>
      <div class="reveal-actions">
        <button type="button" class="btn primary" data-next>${i + 1 < deck.length ? 'Next' : 'See results'} ${ICON.arrow}</button>
        <a class="btn ghost" href="#/term/${t.slug}">Open the term</a>
      </div>`;
    card.querySelector('.spot-answer').replaceWith(rich('p', s.answer));
    card._ctl.set(fixed);
    card.querySelector('.spot-toggle').addEventListener('change', (e) => card._ctl.set(/** @type {HTMLInputElement} */ (e.target).value === 'fixed' ? fixed : s.broken));
    /** @type {HTMLElement} */ (card.querySelector('[data-next]')).focus({ preventScroll: true });
  };

  card.addEventListener('click', (e) => {
    const el = /** @type {HTMLElement} */ (e.target);
    if (el.closest('[data-next]')) { i++; ask(); return; }
    choose(el.closest('.option:not([disabled])'));
  }, { signal });
  addEventListener('keydown', (e) => {
    if (!quizKey(e)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(card.querySelectorAll('.option')[n - 1]);
  }, { signal });

  const finish = () => {
    cardCtl?.abort();
    drawBar();
    card.removeAttribute('data-chapter');
    card.innerHTML = `
      <div class="quiz-result">
        <p class="score"><strong>${score}</strong><span>/ ${deck.length}</span></p>
        <h2 tabindex="-1">${score === deck.length ? 'A sharp eye.' : score >= deck.length * 0.6 ? 'Good eye.' : 'Every miss is a pattern you’ll now notice.'}</h2>
        <div class="reveal-actions">
          <a class="btn primary" href="#/spot" data-again>Another round</a>
          <a class="btn ghost" href="#/review">Review cards</a>
        </div>
      </div>`;
    card.querySelector('[data-again]').addEventListener('click', (e) => { e.preventDefault(); main.replaceChildren(); spot(main, route, signal); }, { signal });
    /** @type {HTMLElement} */ (card.querySelector('h2')).focus();
  };

  ask();
}

// ---------------------------------------------------------------- missing

/** @type {import('./app').View<any>} */
export function missing(main, route) {
  main.append(frag(`
    <section class="hero missing">
      <h1 class="display" tabindex="-1">That page isn’t here.</h1>
      <p class="lede">Nothing lives at <code>${esc(route.hash || '#/')}</code>. It may have been renamed.</p>
      <div class="hero-actions"><a class="btn primary" href="#/">Browse all terms</a><a class="btn" href="#/learn">Start the guided path</a></div>
    </section>`));
}
