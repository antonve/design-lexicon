// "Does this text name the answer?" One rule for the static scene lint (check.mjs, Node) and the Spot-the-problem
// stage check (harness.js, browser), so both judge the same way.
//
// A hit is either
//   1. a whole title part as a phrase: the title split at " / ", " vs ", "(", ")" and "," ("Grid systems",
//      "Proximity", "Grouping"), ignoring case, punctuation and a plural "s"; or
//   2. a distinctive title word: 6+ letters, not a common mock-UI word, and found in no other title of the same
//      chapter. Spot offers four same-chapter names, so a word only this term's name contains points straight at it,
//      while a word the siblings share ("states", "colour") does not.
// Short or shared words are ignored on purpose: mock interfaces legitimately say "Error", "Menu" or "Search".

import { terms } from '../app/catalog.js';

const norm = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
const singular = (w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const tokens = (s) => norm(s).trim().split(' ').filter(Boolean).map(singular);

/** Words that turn up in realistic mock UIs whatever the concept. */
const COMMON = new Set(['button', 'screen', 'mobile', 'design', 'number', 'select', 'header', 'footer', 'search', 'images',
  'image', 'content', 'loading', 'success', 'errors', 'default', 'settings', 'account', 'profile', 'checkout', 'online']);

/** @param {string} slug @returns {{ phrases: string[], words: string[] }} */
export function answerWords(slug) {
  const t = terms.find((x) => x.slug === slug);
  if (!t) return { phrases: [], words: [] };
  const phrases = t.title.split(/\s+\/\s+|\s+vs\s+|[(),]/i).map((p) => tokens(p).join(' ')).filter((p) => p.length >= 4);
  const others = new Set(terms.filter((x) => x.chapter === t.chapter && x !== t).flatMap((x) => tokens(x.title)));
  const words = [...new Set(tokens(t.title))].filter((w) => w.length >= 6 && /^[a-z]+$/.test(w) && !COMMON.has(w) && !others.has(w));
  return { phrases, words };
}

/** First giveaway found in `text`, or null. @param {string} slug @param {string} text */
export function giveaway(slug, text) {
  const hay = ` ${tokens(text).join(' ')} `;
  const { phrases, words } = answerWords(slug);
  return phrases.find((p) => hay.includes(` ${p} `)) ?? words.find((w) => hay.includes(` ${w} `)) ?? null;
}
