// The views. Each is `(main, route, signal) => void`. They read catalog + progress, ask host.js for thumbs and
// demos, and own nothing global. Trace any screen: index.html -> main.js -> views.js -> host.js.

import { chapters, terms, bySlug, neighbours, chapterNumber } from './catalog.js';
import { load, mountThumb, mountDemo } from './host.js';
import * as progress from './progress.js';

/** @typedef {import('./app').CatalogTerm} CatalogTerm */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const chapterOf = (id) => chapters.find((c) => c.id === id);
const chapterIndex = (id) => chapters.findIndex((c) => c.id === id);
const inChapter = (id) => terms.filter((t) => t.chapter === id);
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Term copy is plain text; `backticks` become <code>. Never innerHTML with term copy. @param {string} text */
function rich(tag, text) {
  const el = document.createElement(tag);
  text.split('`').forEach((part, i) => el.append(i % 2 ? Object.assign(document.createElement('code'), { textContent: part }) : part));
  return el;
}

/** @param {string} html */
const frag = (html) => document.createRange().createContextualFragment(html);

const ICON = {
  check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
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

/** A term card: thumb, title, hook (filled after load), seen + internalized state. @param {CatalogTerm} t @param {progress.Progress} p */
function cardHTML(t, p) {
  const known = p.known.has(t.slug);
  const seen = p.seen.has(t.slug);
  return `<li class="card" data-slug="${t.slug}" data-chapter="${t.chapter}" ${known ? 'data-known' : ''} ${seen ? 'data-seen' : ''}>
    <a class="card-link" href="#/term/${t.slug}">
      <div class="thumb" data-slug="${t.slug}"></div>
      <div class="card-body">
        <h3 class="card-title">${esc(t.title)}</h3>
        <p class="card-hook"></p>
      </div>
    </a>
    <span class="card-seen" ${seen && !known ? '' : 'hidden'}>${ICON.eye}<span>Seen</span></span>
    <label class="know-check" title="Mark as internalized">
      <input type="checkbox" data-know="${t.slug}" ${known ? 'checked' : ''}>
      <span class="box">${ICON.check}</span><span class="sr-only">Internalized: ${esc(t.title)}</span>
    </label>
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

/** @type {import('./app').View<any>} */
export function index(main, route, signal) {
  const p = progress.read();
  const knownCount = p.known.size;
  const resume = progress.resumePoint(p);
  main.append(frag(`
    <section class="hero">
      <p class="overline">A visual field guide · ${terms.length} terms · ${chapters.length} chapters</p>
      <h1 class="display" tabindex="-1">Design terms,<br><em>shown</em>, not told.</h1>
      <p class="lede">Every term comes with a picture you can poke at. Browse the index, follow the guided path, or let the quiz test what stuck.</p>
      <div class="hero-actions">
        ${p.seen.size && resume
          ? `<a class="btn primary" href="#/term/${resume.slug}">Continue: ${esc(resume.title)} ${ICON.arrow}</a>`
          : `<a class="btn primary" href="#/learn">Start the guided path ${ICON.arrow}</a>`}
        <a class="btn" href="#/random">Quiz me</a>
      </div>
      ${p.seen.size ? `<div class="hero-progress">${meter(knownCount, terms.length, 'Terms internalized')}
        <p><strong>${knownCount}</strong> of ${terms.length} internalized · ${p.seen.size} seen</p></div>` : ''}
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
            <p class="chapter-meta">${cp.total} terms${cp.known ? ` · ${cp.known} internalized` : ''}</p></div>
          </header>
          <ul class="cards" role="list">${inChapter(c.id).map((t) => cardHTML(t, p)).join('')}</ul>
        </section>`;
      }).join('')}
    </div>
    <div class="empty" hidden>
      <div class="empty-art" aria-hidden="true"><span></span><span></span><span></span></div>
      <h2>No terms match “<span class="empty-q"></span>”</h2>
      <p>Try a shorter word, or a chapter name like “colour” or “motion”.</p>
      <button type="button" class="btn">Clear search</button>
    </div>
    <p class="sr-only" aria-live="polite" id="result-count"></p>`));

  const io = lazyThumbs(signal);
  main.querySelectorAll('.thumb').forEach((el) => io.observe(el));
  wireKnow(main, signal);

  const input = /** @type {HTMLInputElement} */ (main.querySelector('#search'));
  const empty = /** @type {HTMLElement} */ (main.querySelector('.empty'));
  const count = /** @type {HTMLElement} */ (main.querySelector('#result-count'));
  const rows = terms.map((t) => ({ t, text: fold([t.title, ...t.aliases, chapterOf(t.chapter).title].join(' ')),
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
    main.querySelectorAll('.chapter').forEach((s) => { s.hidden = !s.querySelector('.card:not([hidden])'); });
    empty.hidden = n > 0;
    empty.querySelector('.empty-q').textContent = input.value || (show === 'known' ? 'internalized' : 'to learn');
    empty.querySelector('h2').firstChild.textContent = input.value ? 'No terms match “' : 'Nothing here yet: “';
    count.textContent = q || show !== 'all' ? `${n} term${n === 1 ? '' : 's'} shown` : '';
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
        <p class="overline">Chapter ${chapterNumber(ci)} · ${pos} of ${siblings.length}</p>
        <h1 tabindex="-1">${esc(t.title)}</h1>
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
      <section class="related" aria-labelledby="rel-h" hidden><h2 id="rel-h" class="overline">Related terms</h2><ul class="cards mini" role="list"></ul></section>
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
  what.append(Object.assign(document.createElement('h2'), { className: 'overline', textContent: 'What it is' }), ...d.explain.map((x) => rich('p', x)));
  const why = document.createElement('section');
  why.append(Object.assign(document.createElement('h2'), { className: 'overline', textContent: 'Why it matters' }), rich('p', d.why));
  const rules = document.createElement('section');
  rules.className = 'rules';
  const ol = document.createElement('ol');
  ol.append(...d.rules.map((r) => rich('li', r)));
  rules.append(Object.assign(document.createElement('h2'), { className: 'overline', textContent: 'Rules of thumb' }), ol);
  body.append(what, why, rules);

  const rel = d.related.map((s) => bySlug.get(s)).filter(Boolean);
  if (rel.length) {
    const sec = /** @type {HTMLElement} */ (main.querySelector('.related'));
    sec.hidden = false;
    const ul = sec.querySelector('ul');
    ul.innerHTML = rel.map((r) => cardHTML(r, p)).join('');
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
        <p class="overline">The guided path</p>
        <h1 class="display" tabindex="-1">Twelve chapters.<br>One term at a time.</h1>
        <p class="lede">Play with each demo, tick <strong>internalized</strong> once it clicks, and finish every chapter with a quick visual quiz.</p>
        ${meter(p.known.size, total, 'Terms internalized')}
        <p class="hero-progress-text"><strong>${p.known.size}</strong> of ${total} internalized · ${p.seen.size} seen${progress.persistent ? '' : ' · <em>Progress is kept for this tab only (storage is unavailable).</em>'}</p>
        <div class="hero-actions">
          ${resume ? `<a class="btn primary" href="#/term/${resume.slug}">${p.seen.size ? 'Continue' : 'Start'}: ${esc(resume.title)} ${ICON.arrow}</a>`
            : `<a class="btn primary" href="#/random">Everything internalized. Quiz me ${ICON.arrow}</a>`}
        </div>
      </section>
      <ol class="path" role="list">
        ${chapters.map((c, i) => {
          const cp = progress.chapterProgress(p, c.id);
          const first = inChapter(c.id).find((t) => !p.known.has(t.slug)) ?? inChapter(c.id)[0];
          const state = cp.known === cp.total ? 'done' : cp.seen ? 'active' : 'todo';
          const left = cp.total - cp.known;
          return `<li class="path-step" data-chapter="${c.id}" data-state="${state}">
            <span class="path-num" aria-hidden="true">${state === 'done' ? ICON.check : chapterNumber(i)}</span>
            <div class="path-main">
              <h2><a href="#/term/${first.slug}">${esc(c.title)}</a></h2>
              <p class="path-meta">${cp.total} terms · ${state === 'done' ? 'all internalized' : cp.known ? `${left} to go` : cp.seen ? `${cp.seen} seen` : 'not started'}
                ${cp.passed ? ` · <span class="pill good">${ICON.check} Checkpoint passed</span>` : cp.recalled ? ` · checkpoint ${cp.recalled}/${cp.total}` : ''}</p>
              ${meter(cp.known, cp.total, `${c.title}: internalized`)}
              <ul class="path-dots" role="list" aria-label="Terms in ${esc(c.title)}">
                ${inChapter(c.id).map((t) => `<li><a href="#/term/${t.slug}" title="${esc(t.title)}" data-state="${p.known.has(t.slug) ? 'known' : p.seen.has(t.slug) ? 'seen' : 'todo'}"><span class="sr-only">${esc(t.title)} (${p.known.has(t.slug) ? 'internalized' : p.seen.has(t.slug) ? 'seen' : 'not seen'})</span></a></li>`).join('')}
              </ul>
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

// ---------------------------------------------------------------- recall (random quiz + chapter checkpoints)

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** @type {import('./app').View<any>} */
export function recall(main, route, signal) {
  const chapterId = route.chapter;
  const ch = chapterId ? chapterOf(chapterId) : null;
  const p = progress.read();
  const pool = chapterId ? inChapter(chapterId) : terms;
  // Checkpoint: the chapter's terms not yet answered correctly (all of them on a re-run), at most 8 per round.
  // Random: 10 terms, unseen and missed ones first.
  const deck = chapterId
    ? shuffle(pool.filter((t) => p.recall.get(t.slug)?.ok !== true).length ? pool.filter((t) => p.recall.get(t.slug)?.ok !== true) : pool).slice(0, 8)
    : shuffle(pool).sort((a, b) => weight(a) - weight(b)).slice(0, 10);
  function weight(t) { return p.known.has(t.slug) ? 2 : p.recall.get(t.slug)?.ok === false ? 0 : 1; }

  let i = 0;
  let score = 0;
  /** @type {CatalogTerm[]} */
  const missed = [];

  main.append(frag(`
    <section class="quiz" ${ch ? `data-chapter="${ch.id}"` : ''}>
      <header class="quiz-head">
        <p class="overline">${ch ? `Checkpoint · Chapter ${chapterNumber(chapterIndex(ch.id))}` : 'Random mode'}</p>
        <h1 tabindex="-1">${ch ? esc(ch.title) : 'Name that term'}</h1>
        <p class="lede">${ch ? 'Look at the picture. Which term from this chapter is it?' : 'Ten random pictures. Which term is each one showing?'}</p>
        <div class="quiz-progress" aria-hidden="true">${deck.map(() => '<span></span>').join('')}</div>
      </header>
      <div class="quiz-card"></div>
      <p class="quiz-alt"><a href="#/term/${terms[0].slug}" class="surprise-link">Or just open a random term</a> <kbd>R</kbd></p>
    </section>`));
  main.querySelector('.surprise-link').addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = `#/term/${terms[Math.floor(Math.random() * terms.length)].slug}`;
  }, { signal });
  const card = /** @type {HTMLElement} */ (main.querySelector('.quiz-card'));
  const dots = main.querySelectorAll('.quiz-progress span');

  const ask = async () => {
    if (i >= deck.length) return finish();
    const answer = deck[i];
    dots[i]?.setAttribute('data-state', 'current');
    // Distractors from the same chapter: you must tell siblings apart.
    const sameChapter = inChapter(answer.chapter).filter((t) => t !== answer);
    const options = shuffle([answer, ...shuffle(sameChapter).slice(0, 3)]);
    card.dataset.chapter = answer.chapter;
    card.innerHTML = `
      <div class="quiz-visual"><div class="thumb big"></div></div>
      <div class="quiz-body">
        <p class="quiz-count">Question ${i + 1} of ${deck.length}</p>
        <h2 id="q-${i}">Which term is this?</h2>
        <div class="options" role="group" aria-labelledby="q-${i}">
          ${options.map((o, k) => `<button type="button" class="option" data-slug="${o.slug}"><kbd>${k + 1}</kbd><span>${esc(o.title)}</span></button>`).join('')}
        </div>
        <div class="reveal" aria-live="polite"></div>
      </div>`;
    const loaded = await load(answer.slug);
    if (signal.aborted) return;
    mountThumb(/** @type {HTMLElement} */ (card.querySelector('.thumb')), loaded, { alt: true });
    card.querySelector('.option')?.focus({ preventScroll: true });
  };

  const choose = (btn) => {
    if (!btn || card.querySelector('.option[disabled]')) return;
    const answer = deck[i];
    const ok = btn.dataset.slug === answer.slug;
    progress.recordRecall(answer.slug, ok);
    if (ok) score++; else missed.push(answer);
    dots[i]?.setAttribute('data-state', ok ? 'good' : 'bad');
    card.querySelectorAll('.option').forEach((b) => {
      b.disabled = true;
      if (b.dataset.slug === answer.slug) { b.dataset.result = 'correct'; b.insertAdjacentHTML('beforeend', `<span class="result">${ICON.check}<span class="sr-only">correct answer</span></span>`); }
      else if (b === btn) { b.dataset.result = 'wrong'; b.insertAdjacentHTML('beforeend', `<span class="result">${ICON.x}<span class="sr-only">your answer</span></span>`); }
    });
    load(answer.slug).then((l) => {
      if (signal.aborted) return;
      card.querySelector('.reveal').innerHTML = `
        <p class="verdict ${ok ? 'good' : 'bad'}">${ok ? ICON.check : ICON.x}<strong>${ok ? 'Correct!' : `It’s ${esc(answer.title)}.`}</strong></p>
        ${l.ok ? `<p class="reveal-hook">${esc(l.term.hook)}</p>` : ''}
        <div class="reveal-actions">
          <button type="button" class="btn primary" data-next>${i + 1 < deck.length ? 'Next question' : 'See results'} ${ICON.arrow}</button>
          <a class="btn ghost" href="#/term/${answer.slug}">Open the demo</a>
        </div>`;
      /** @type {HTMLElement} */ (card.querySelector('[data-next]')).focus();
    });
  };

  card.addEventListener('click', (e) => {
    const el = /** @type {HTMLElement} */ (e.target);
    if (el.closest('[data-next]')) { i++; ask(); return; }
    choose(el.closest('.option:not([disabled])'));
  }, { signal });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(card.querySelectorAll('.option')[n - 1]);
  }, { signal });

  const finish = () => {
    const perfect = score === deck.length;
    const cp = ch ? progress.chapterProgress(progress.read(), ch.id) : null;
    const nextChapter = ch ? chapters[chapterIndex(ch.id) + 1] : null;
    card.removeAttribute('data-chapter');
    card.innerHTML = `
      <div class="quiz-result">
        <p class="score"><strong>${score}</strong><span>/ ${deck.length}</span></p>
        <h2>${perfect ? 'Flawless.' : score >= deck.length * 0.7 ? 'Nicely done.' : 'Good start. The misses are the useful part.'}</h2>
        ${cp ? `<p>${cp.passed ? `${ICON.check} Checkpoint passed: every term in this chapter recalled.` : `${cp.recalled} of ${cp.total} terms in this chapter recalled so far.`}</p>` : ''}
        ${missed.length ? `<h3 class="overline">Worth another look</h3><ul class="cards mini" role="list">${missed.map((t) => cardHTML(t, progress.read())).join('')}</ul>` : ''}
        <div class="reveal-actions">
          ${ch && !cp.passed ? `<a class="btn primary" href="#/checkpoint/${ch.id}" data-again>Another round</a>` : ''}
          ${ch && nextChapter ? `<a class="btn ${cp.passed ? 'primary' : ''}" href="#/term/${inChapter(nextChapter.id)[0].slug}">Next chapter: ${esc(nextChapter.title)} ${ICON.arrow}</a>` : ''}
          ${!ch ? `<a class="btn primary" href="#/random" data-again>Another round</a>` : ''}
          <a class="btn ghost" href="#/learn">Back to the path</a>
        </div>
      </div>`;
    card.querySelectorAll('[data-again]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      main.replaceChildren();
      recall(main, route, signal);
    }, { signal }));
    const io = lazyThumbs(signal);
    card.querySelectorAll('.thumb').forEach((el) => io.observe(el));
    wireKnow(card, signal);
    /** @type {HTMLElement} */ (card.querySelector('h2')).setAttribute('tabindex', '-1');
    /** @type {HTMLElement} */ (card.querySelector('h2')).focus();
  };

  ask();
}

// ---------------------------------------------------------------- missing

/** @type {import('./app').View<any>} */
export function missing(main, route) {
  main.append(frag(`
    <section class="hero missing">
      <p class="overline">404 · Not in the lexicon</p>
      <h1 class="display" tabindex="-1">That page isn’t here.</h1>
      <p class="lede">Nothing lives at <code>${esc(route.hash || '#/')}</code>. It may have been renamed.</p>
      <div class="hero-actions"><a class="btn primary" href="#/">Browse all terms</a><a class="btn" href="#/learn">Start the guided path</a></div>
    </section>`));
}
