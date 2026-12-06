// Sole owner of persisted learning progress. Nothing else touches localStorage (except the theme key in main.js).
// One key per fact (lexicon:seen:<slug>, lexicon:known:<slug>, lexicon:recall:<slug>), so two tabs writing different
// terms never overwrite each other and every write is idempotent. Derived numbers are computed, never stored.

import { bySlug, terms } from './catalog.js';

/** @typedef {{ seen: Set<string>, known: Set<string>, recall: Map<string, { t: number, ok: boolean }> }} Progress */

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
        if (typeof r?.t === 'number' && typeof r?.ok === 'boolean') p.recall.set(slug, r);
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

/** Latest answer per slug. @param {string} slug @param {boolean} ok */
export function recordRecall(slug, ok) {
  store.set(`${PREFIX}recall:${slug}`, JSON.stringify({ t: Date.now(), ok }));
  changed();
}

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

/** Where "Continue" goes: first term on the path not yet internalized, then first unseen; null when all are known. @param {Progress} p */
export function resumePoint(p) {
  return terms.find((t) => !p.seen.has(t.slug)) ?? terms.find((t) => !p.known.has(t.slug)) ?? null;
}

