# Content-agent brief — {{WORKER_TITLE}}

You are writing the visual, interactive explanations for **{{COUNT}} design terms** in the Design Lexicon
(repo: `/workspace/design-lexicon`), a static field guide for people who want to *understand* UI/UX terms by playing
with them. ~13 other agents are writing the other chapters in parallel in the same checkout. You never see their
work and they never see yours; the shell keeps you apart.

The reader is a smart developer who has never studied design. Each term should teach one idea in under a minute and
leave one image in their head. **The demo is the lesson; the copy only labels what they just saw.** Be bold.

## Your terms (chapter `{{CHAPTER_ID}}`, accent colour is applied automatically)

Write exactly one file per slug below, at `terms/<slug>.js`. Do not create, rename or edit anything else.

{{TERM_LIST}}

## Read these first (and only these)

1. `kit/term.d.ts` — the whole contract: what you export, what controls exist, what `kit` gives you.
2. `terms/grid-systems.js` — the worked example. Copy its shape.
3. `kit/demo.css` — classes you can use inside your stage and thumb (`.surface`, `.raised`, `.block`, `.btn`,
   `.compare`/`.panel[data-verdict]`, `.lines`, `.chip`, `.avatar`, `.fill-accent`, …).
4. The token block at the top of `app/app.css` — `var(--space-4)`, `var(--accent)`, `var(--ink-muted)`,
   `var(--radius-3)`, `var(--shadow-2)`, `var(--font-display)`, `var(--ease-out)`, `var(--dur-3)` … Read, don't edit.
5. `docs/CONTENT.md` — voice, copy limits, demo patterns, memorability devices.

## What a term file is

```js
import { term, range, toggle, choice, action } from '../kit/term.js';
export default term({
  hook, explain, why, rules, related,   // copy
  thumb, thumbAlt,                      // the mini visual (also the quiz question)
  controls,                             // 0–4 knobs the shell draws for you
  demo(stage, kit) { /* build DOM in stage */ return (state, changed) => { /* react */ }; },
});
```

## How to make a great demo

- **Let the reader cause the insight.** One knob that makes the concept obvious when turned: a before/after
  `choice`, a `range` that exaggerates the effect, a `toggle` that removes the thing so you feel its absence.
  If the concept *is* an interaction (drag and drop, command palette, focus trap, combobox, undo toast),
  build a working mini-component in the stage and use few or no shell controls.
- **Realistic mini UI beats abstract boxes** whenever the concept lives in real interfaces: a little card, a form,
  a pricing table, a settings list, a chat, a checkout. Grey `.block`s and `.lines` are placeholder content;
  `--accent` marks the one thing that matters.
- **Show, then label.** A one-sentence live caption under the visual that changes with the state
  ("Line length: 112 characters — your eye loses its place on the way back").
- **Numbers make it stick.** Where the concept has one (8px, 44px, 4.5:1, 45–75ch, 100ms), show it live.
- **The stage is your viewport.** It's a container (`cqi` units and `@container` work) from 360px to ~1200px wide,
  min 360px tall. Sticky/scroll/fold concepts: build an inner scroller inside the stage. Overlays (modals, toasts,
  sheets, popovers): `position: absolute` inside the stage — top-layer APIs are banned because they'd cover the app.
- **Mutate in `update`, don't rebuild**, whenever you want CSS transitions to play. Motion demos get an
  `action({ label: 'Replay' })` instead of looping forever.
- Both themes: only tokens, `oklch()` or `light-dark()` for colour. Concepts that *are* about specific colours
  (contrast, OKLCH, colour-blind palettes, dark mode elevation) may use explicit `oklch()` values.

## The thumbnail

`<svg viewBox="0 0 160 100" aria-hidden="true">` using the colour classes from `demo.css` (`fill-accent`,
`fill-accent-soft`, `fill-muted`, `fill-ink`, `fill-surface`, `stroke-*`). A bold, simple, glanceable picture of the
*concept* — not a shrunken screenshot of the demo. It sits on a pale accent tint, ~300×190px on screen.
No `id`, no `<text>` containing words from the term's title (the random quiz shows the thumb and asks for the
name — the checker rejects giveaways; `thumbAlt` has the same rule). It must be recognisably *this* concept and not a
sibling in your chapter. Optional `<style>` with `:host(:hover)` animation.

## Copy rules (see docs/CONTENT.md for voice)

- `hook` ≤ 90 chars: a metaphor, contrast or rule people repeat. Concrete beats clever.
- `explain`: 1–3 short paragraphs, plain words. Backticks for `code`. `why`: one paragraph, the consequence for users,
  ideally with a real-world sighting. `rules`: 3–5 imperative one-liners with numbers where they exist.
- `related`: 2–5 slugs from `app/catalog.js` (any chapter).
- Sentence case everywhere, including control labels.

## Hard rules (the checker enforces each; its message says what to do instead)

- Import only from `../kit/term.js`. No `document.`/`window.` access, timers, storage, network, `customElements`,
  top-layer APIs. Use `kit.after`, `kit.every`, `kit.frame`, `kit.on(document, …)`, `kit.announce`.
- No raw colours (`#hex`, `rgb()`, `hsl()`). No `outline: none`. No `!important`. No `tabindex` > 0.
- Every interactive element in the stage has an accessible name. JS-driven motion checks `kit.reducedMotion`.

## Verify (in this order)

1. `node check/check.mjs {{CHECK_ARGS}} --static` — fast, while iterating.
2. `node check/check.mjs {{CHECK_ARGS}}` — mounts every demo in headless Chromium, drives each control, checks overflow at
   360px, accessible names, leaks and errors, then writes four contact sheets (light/dark × 360/1024) to `check/out/` and prints their paths (`sheet: …`).
   Browser runs are queued machine-wide (a lock), so it may wait a bit — that's expected; don't start a second one meanwhile.
3. **Open the four PNGs (Read them as images) and look at every tile** in both themes at both widths. Fix anything clipped, invisible,
   off-palette, cramped or dull. Iterate until you'd be proud to show it.

Do not edit `app/`, `kit/`, `check/`, `index.html`, `docs/`, or anyone else's files. Do not run git commands.
Do not start servers or open other browsers. If the contract blocks a good demo, say so in your reply instead of
working around it.

## Report (your final reply)

`PASS` / `ISSUES` / `BLOCKED`, then: the slugs written, the last line of `node check/check.mjs {{CHECK_ARGS}}`, and
an honest list of any term whose demo doesn't yet make the concept obvious (those get a second pass).
