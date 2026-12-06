// The content kit. Content agents import ONLY from this file. Types and contract: ./term.d.ts.
// Implemented (not skeleton) because it IS the contract: validation lives here, once, for shell and checker alike.

/** @typedef {import('./term').Control} Control */

const BRAND = Symbol.for('lexicon.term');
const fail = (msg) => { throw new TypeError(`term(): ${msg}`); };
const str = (v, what, max = Infinity) =>
  (typeof v === 'string' && v.trim() && v.length <= max) || fail(`${what} must be a non-empty string${max < Infinity ? ` <= ${max} chars` : ''}`);
const list = (v, what, min, max) =>
  (Array.isArray(v) && v.length >= min && v.length <= max) || fail(`${what} must have ${min}..${max} entries`);

/** @type {typeof import('./term').range} */
export const range = ({ label, min, max, value, step = 1, unit = '' }) => {
  str(label, 'range.label', 24);
  if (!(min < max && value >= min && value <= max && step > 0)) fail(`range "${label}": need min < max, min <= value <= max, step > 0`);
  return Object.freeze({ kind: 'range', label, min, max, value, step, unit });
};

/** @type {typeof import('./term').toggle} */
export const toggle = ({ label, value = false }) => (str(label, 'toggle.label', 24), Object.freeze({ kind: 'toggle', label, value: !!value }));

/** @type {typeof import('./term').choice} */
export const choice = ({ label, options, value }) => {
  str(label, 'choice.label', 24);
  const keys = Object.keys(options ?? {});
  if (keys.length < 2 || keys.length > 5 || !keys.includes(value)) fail(`choice "${label}": 2..5 options and value must be one of their keys`);
  return Object.freeze({ kind: 'choice', label, options: Object.freeze({ ...options }), value });
};

/** @type {typeof import('./term').action} */
export const action = ({ label }) => (str(label, 'action.label', 24), Object.freeze({ kind: 'action', label }));

const KINDS = new Set(['range', 'toggle', 'choice', 'action']);

/** @type {typeof import('./term').term} */
export function term(input) {
  const { hook, explain, why, rules, related, thumb, thumbAlt, controls = {}, demo } = input ?? {};
  str(hook, 'hook', 90);
  list(explain, 'explain', 1, 3); explain.forEach((p, i) => str(p, `explain[${i}]`, 600));
  str(why, 'why', 600);
  list(rules, 'rules', 3, 5); rules.forEach((r, i) => str(r, `rules[${i}]`, 140));
  list(related, 'related', 2, 5); related.forEach((s) => /^[a-z0-9-]+$/.test(s) || fail(`related "${s}" is not a slug`));
  str(thumb, 'thumb');
  if (!/^\s*<svg[\s>]/.test(thumb) || !/viewBox="0 0 160 100"/.test(thumb)) fail('thumb must be an <svg viewBox="0 0 160 100">');
  if (/\sid=/.test(thumb)) fail('thumb must not use id= (use classes; the stage <style> is already scoped)');
  str(thumbAlt, 'thumbAlt', 140);
  const ctl = Object.entries(controls);
  if (ctl.length > 4) fail('at most 4 controls; split the idea or move interaction into the stage');
  for (const [k, c] of ctl) if (!KINDS.has(c?.kind)) fail(`controls.${k} must be made with range()/toggle()/choice()/action()`);
  if (typeof demo !== 'function') fail('demo must be a function (stage, kit) => update | void');
  // Cross-file rules (related slugs exist, thumb text doesn't leak the title, imports) are check.mjs's job: it sees the catalog.
  return Object.freeze({ hook, explain: Object.freeze([...explain]), why, rules: Object.freeze([...rules]),
    related: Object.freeze([...related]), thumb, thumbAlt, controls: Object.freeze({ ...controls }), demo, [BRAND]: true });
}

/** Shell/checker side: "is this a validated term?" Not part of the agent-facing contract (absent from term.d.ts). */
export const isTerm = (v) => v?.[BRAND] === true;
