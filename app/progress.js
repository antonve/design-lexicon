// Sole owner of persisted learning progress. Nothing else touches localStorage (except the theme key in main.js).
// One key per fact (lexicon:seen:<slug>, lexicon:known:<slug>, lexicon:recall:<slug>), so two tabs writing different
// terms never overwrite each other and every write is idempotent. Derived numbers are computed, never stored.

import { bySlug, terms } from './catalog.js';

/** @typedef {'none' | 'fuzzy' | 'nailed'} Grade */
/** @typedef {{ t: number, ok: boolean, box: number, due: number }} Review  latest self-grade + spaced-repetition schedule */
/** @typedef {{ seen: Set<string>, known: Set<string>, recall: Map<string, Review> }} Progress */

const PREFIX = 'lexicon:';
const KINDS = ['seen', 'known', 'recall'];

/** localStorage, or a tab-local Map when storage is unavailable (private mode, blocked cookies). */
const store = (() => {
  try {
    localStorage.setItem(`${PREFIX}probe`, '1');
    localStorage.removeItem(`${PREFIX}probe`);
    return { persistent: true, keys: () => Object.keys(localStorage), get: (k) => localStorage.getItem(k),
      set: (k, v) => localStorage.setItem(k, v), del: (k) => localStorage.removeItem(k) };
  } catch {
    const m = new Map();
    return { persistent: false, keys: () => [...m.keys()], get: (k) => m.get(k) ?? null,
      set: (k, v) => m.set(k, v), del: (k) => m.delete(k) };
  }
})();
export const persistent = store.persistent;

const local = new EventTarget();
const changed = () => local.dispatchEvent(new Event('change'));

/** Parse at the boundary: unknown keys/slugs and malformed values are ignored. @returns {Progress} */
export function read() {
  /** @type {Progress} */
  const p = { seen: new Set(), known: new Set(), recall: new Map() };
  for (const key of store.keys()) {
    const [ns, kind, slug] = key.split(':');
    if (ns !== 'lexicon' || !KINDS.includes(kind) || !bySlug.has(slug)) continue;
    if (kind === 'recall') {
      try {
        const r = JSON.parse(store.get(key) ?? '');
        if (typeof r?.t === 'number' && typeof r?.ok === 'boolean') p.recall.set(slug, { box: 0, due: r.t, ...r });
      } catch { /* ignore malformed */ }
    } else p[kind].add(slug);
  }
  return p;
}

/** Idempotent: first visit timestamp wins. @param {string} slug */
export function markSeen(slug) {
  const k = `${PREFIX}seen:${slug}`;
  if (store.get(k) == null) { store.set(k, String(Date.now())); changed(); }
}

/** The learner's explicit "I've internalized this" check-off. @param {string} slug @param {boolean} on */
export function setKnown(slug, on) {
  const k = `${PREFIX}known:${slug}`;
  if (on) store.set(k, String(Date.now())); else store.del(k);
  markSeen(slug);
  changed();
}

const DAY = 86_400_000;
/** Leitner intervals per box: box 0 comes back this session, then 1, 3, 7, 16, 35 days. */
const INTERVALS = [0, 1, 3, 7, 16, 35].map((d) => d * DAY);

/** Self-graded review. "nailed" moves the card up a box, "fuzzy" holds it at most at box 1, "none" sends it back to 0.
 *  @param {string} slug @param {Grade} grade */
export function review(slug, grade) {
  const prev = read().recall.get(slug);
  const box = grade === 'nailed' ? Math.min((prev?.box ?? 0) + 1, INTERVALS.length - 1) : grade === 'fuzzy' ? Math.min(prev?.box ?? 0, 1) : 0;
  const now = Date.now();
  store.set(`${PREFIX}recall:${slug}`, JSON.stringify({ t: now, ok: grade === 'nailed', box, due: now + INTERVALS[box] }));
  markSeen(slug);
  changed();
}

/** Spot-the-problem answers count as recall too (a right answer is a "nailed", a wrong one a "none"). */
export const recordRecall = (slug, ok) => review(slug, ok ? 'nailed' : 'none');

/** Due first (most overdue first), then never-reviewed terms; reviewed-and-not-due last. @param {Progress} p @param {readonly import('./app').CatalogTerm[]} pool */
export function reviewOrder(p, pool) {
  const now = Date.now();
  const rank = (t) => { const r = p.recall.get(t.slug); return !r ? 1 : r.due <= now ? 0 : 2; };
  return [...pool].sort((a, b) => rank(a) - rank(b) || (p.recall.get(a.slug)?.due ?? 0) - (p.recall.get(b.slug)?.due ?? 0));
}

/** Review deck: cards due now (most overdue first), then terms seen but never reviewed (path order). Never-seen terms
 *  stay out: you can't recall what you haven't met. @param {Progress} p @param {readonly import('./app').CatalogTerm[]} pool */
export function reviewDeck(p, pool) {
  const now = Date.now();
  const due = pool.filter((t) => (p.recall.get(t.slug)?.due ?? Infinity) <= now);
  due.sort((a, b) => p.recall.get(a.slug).due - p.recall.get(b.slug).due);
  return [...due, ...pool.filter((t) => p.seen.has(t.slug) && !p.recall.has(t.slug))];
}

/** Number of cards due now (never-reviewed terms excluded). @param {Progress} p */
export const dueCount = (p) => [...p.recall.values()].filter((r) => r.due <= Date.now()).length;

/** Wipe all progress. Returns the raw snapshot so the caller can offer Undo (undo over confirm). */
export function reset() {
  /** @type {[string, string][]} */
  const snapshot = [];
  for (const k of store.keys()) {
    if (!k.startsWith(PREFIX) || !KINDS.includes(k.split(':')[1])) continue;
    snapshot.push([k, store.get(k) ?? '']);
    store.del(k);
  }
  changed();
  return snapshot;
}
/** @param {[string, string][]} snapshot */
export function restore(snapshot) { for (const [k, v] of snapshot) store.set(k, v); changed(); }

/** Fires on own writes and other tabs' writes. @param {(p: Progress) => void} fn @param {AbortSignal} signal */
export function subscribe(fn, signal) {
  addEventListener('storage', (e) => { if (e.key === null || e.key.startsWith(PREFIX)) fn(read()); }, { signal });
  local.addEventListener('change', () => fn(read()), { signal });
}

/** @param {Progress} p @param {string} id */
export function chapterProgress(p, id) {
  const ts = terms.filter((t) => t.chapter === id);
  const count = (pred) => ts.filter(pred).length;
  const recalled = count((t) => p.recall.get(t.slug)?.ok === true);
  return { total: ts.length, seen: count((t) => p.seen.has(t.slug)), known: count((t) => p.known.has(t.slug)),
    recalled, passed: recalled === ts.length };
}

/** Where "Continue" goes: the first unseen term, then the first not internalized; null when all are known.
 *  Pass a chapter's terms to get that chapter's resume point (same rule everywhere). @param {Progress} p */
export function resumePoint(p, pool = terms) {
  return pool.find((t) => !p.seen.has(t.slug)) ?? pool.find((t) => !p.known.has(t.slug)) ?? null;
}

