// Entry. Parses the hash into a Route, swaps the view inside a view transition, manages focus, title and scroll.
// Hash routing because GitHub Pages serves /design-lexicon/ with no rewrites: #/term/<slug> deep-links with zero
// base-path handling. `hashchange` does the interception for us.

import { bySlug, chapters, randomTerm } from './catalog.js';
import * as views from './views.js';

/** @typedef {import('./app').Route} Route */

/** Pure. Unknown input -> { view: 'missing' }. Slugs are only ever resolved through the catalog. @param {string} hash @returns {Route} */
export function parse(hash) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const q = new URLSearchParams(query);
  if (parts.length === 0) return { view: 'index', q: q.get('q') ?? '', show: q.get('show') ?? 'all', chapter: q.get('ch') };
  const [head, arg] = parts;
  if (head === 'term' && bySlug.has(arg)) return { view: 'term', term: bySlug.get(arg) };
  if (head === 'learn' && !arg) return { view: 'learn' };
  if ((head === 'review' || head === 'random') && !arg) return { view: 'review', chapter: null };
  if (head === 'checkpoint' && chapters.some((c) => c.id === arg)) return { view: 'review', chapter: arg };
  if (head === 'spot' && !arg) return { view: 'spot' };
  return { view: 'missing', hash };
}

/** @type {AbortController | null} aborting it tears down the current view: its listeners, demo, timers. */
let current = null;
/** @type {Map<string, number>} scroll position per hash, so Back lands where you left (back behaviour). */
const scrolls = new Map();
/** Set by the "/" shortcut on another page: focus search once the index has rendered. */
let focusSearch = false;

/** @param {HashChangeEvent} [e] */
async function render(e) {
  // oldURL, not a remembered hash: views rewrite their own hash with replaceState (index search/filter), and the
  // scroll position must be saved under the URL the reader will come Back to.
  const prevHash = e ? new URL(e.oldURL).hash : '';
  if (e) scrolls.set(prevHash, scrollY);
  const route = parse(location.hash);
  current?.abort();
  const ctl = (current = new AbortController());
  const main = /** @type {HTMLElement} */ (document.getElementById('main'));
  const swap = async () => {
    main.replaceChildren();
    await views[route.view](main, route, ctl.signal);
    window.scrollTo(0, scrolls.get(location.hash) ?? 0);
  };
  document.documentElement.dataset.view = route.view;
  const motionOk = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sameView = prevHash.split('?')[0] === location.hash.split('?')[0];
  if (document.startViewTransition && motionOk && !sameView) await document.startViewTransition(swap).updateCallbackDone.catch(() => {});
  else await swap();
  if (ctl.signal.aborted) return;
  const h1 = main.querySelector('h1');
  document.title = route.view === 'index' ? 'Design Lexicon — 170 design terms, shown not told' : `${h1?.textContent ?? 'Not found'} · Design Lexicon`;
  for (const a of document.querySelectorAll('.site-nav a')) {
    a.toggleAttribute('aria-current', a.getAttribute('href') === `#/${location.hash.split('/')[1]?.split('?')[0] ?? ''}`);
  }
  if (!sameView && prevHash !== '' && route.view !== 'index') h1?.focus({ preventScroll: true });
  if (focusSearch && route.view === 'index') document.getElementById('search')?.focus();
  focusSearch = false;
}

/** One icon per state, so the toggle gives feedback even where its text label is hidden (narrow screens). */
const ICONS = {
  system: '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 3.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/>',
  light: '<circle cx="10" cy="10" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2v2.2M10 15.8V18M2 10h2.2M15.8 10H18M4.3 4.3l1.6 1.6M14.1 14.1l1.6 1.6M4.3 15.7l1.6-1.6M14.1 5.9l1.6-1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  dark: '<path d="M16.2 12.6A6.8 6.8 0 0 1 7.4 3.8a6.8 6.8 0 1 0 8.8 8.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
};

/** Theme: system by default; the header toggle cycles system -> light -> dark, stored in localStorage. */
function initTheme() {
  const btn = /** @type {HTMLButtonElement} */ (document.querySelector('.theme-toggle'));
  const order = ['system', 'light', 'dark'];
  const label = { system: 'Auto', light: 'Light', dark: 'Dark' };
  let scheme = 'system';
  try { scheme = localStorage.getItem('lexicon-scheme') ?? 'system'; } catch {}
  const apply = () => {
    if (scheme === 'system') delete document.documentElement.dataset.scheme;
    else document.documentElement.dataset.scheme = scheme;
    btn.querySelector('svg').innerHTML = ICONS[scheme];
    btn.querySelector('span').textContent = label[scheme];
    btn.setAttribute('aria-label', `Colour theme: ${label[scheme]}. Change theme`);
  };
  btn.addEventListener('click', () => {
    scheme = order[(order.indexOf(scheme) + 1) % order.length];
    try { localStorage.setItem('lexicon-scheme', scheme); } catch {}
    apply();
  });
  apply();
}

/** Keyboard shortcuts: "/" search, "r" random term, "←/→" prev/next on term pages, "?" help. */
function initShortcuts() {
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = /** @type {HTMLElement} */ (e.target);
    if (t.closest('input, textarea, select, [contenteditable], .demo') || document.querySelector('dialog[open]')) return;
    if (e.key === '/') {
      e.preventDefault();
      if (parse(location.hash).view === 'index') document.getElementById('search')?.focus();
      else { focusSearch = true; location.hash = '#/'; }
    } else if (e.key === 'r') {
      location.hash = `#/term/${randomTerm().slug}`;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const a = document.querySelector(e.key === 'ArrowLeft' ? 'a[rel=prev]' : 'a[rel=next]');
      if (a) location.hash = a.getAttribute('href');
    } else if (e.key === '?') {
      document.getElementById('shortcuts')?.showModal();
    }
  });
  document.querySelector('.skip-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    const main = document.getElementById('main');
    main.focus();
    main.scrollIntoView();
  });
  // Backdrop click closes the dialog (fallback for browsers without <dialog closedby="any">).
  document.getElementById('shortcuts')?.addEventListener('click', (e) => {
    const d = /** @type {HTMLDialogElement} */ (e.currentTarget);
    const r = d.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (e.target === d && !inside) d.close();
  });
  document.querySelector('.surprise')?.addEventListener('click', () => { location.hash = `#/term/${randomTerm().slug}`; });
}

initTheme();
initShortcuts();
addEventListener('hashchange', render);
render();
