# Design Lexicon — candidate design (opus)

**Shape in one breath:** a hash-routed, no-build static app where each term is one ES module, `terms/<slug>.js`, that default-exports `term({...})`: copy, an SVG thumb, up to 4 declared controls, and a `demo(stage, kit) → update(state)` function. The shell mounts every thumb and demo inside its own **shadow root** with one shared stylesheet. All side effects go through a signal-bound **kit**, and the shell draws the **controls panel**. One catalog file is the only list of terms. A Node-plus-headless-Chromium checker enforces the contract from source to runtime and saves contact-sheet screenshots.

## Problem

We need 170 interactive explanations written by about 12 agents working blind and in parallel. They have to look like one product and must not break one another. They also have to deploy as plain files under `/design-lexicon/` on GitHub Pages without a build step. The difficulty is ownership. An agent that copies the nearest example and takes the shortest path will reach for `document.querySelector`, `setInterval`, global CSS, ids such as `#demo`, raw hex colours and its own slider markup. Each of those habits is reasonable in one file. Together, across 170 files, they cause leaked styles, timers that keep running, id collisions, a mix of 12 control styles and broken dark mode. So the platform has to make the right path the shortest path. Where it can't, a check has to fail with a message that tells the agent what to do. Constraints that shaped the design are no npm and no build, `python3 -m http.server` for local dev, Node 24 plus `chromium` for verification, and accessibility that is non-negotiable. The app should also demonstrate the terms it teaches.

## Usage (caller's view)

### Primary caller: a content agent writing `terms/<slug>.js`

The README the agent reads is [`BRIEF.md`](BRIEF.md). Its whole world is three files: `kit/term.d.ts`, `kit/demo.css` and the worked example. A term file looks like this:

```js
import { term, range, toggle, choice } from '../kit/term.js';

export default term({
  hook: 'Invisible columns that make everything line up — on purpose',
  explain: ['A grid system divides the page into equal columns…'],
  why: 'Shared edges make a page feel calm and intentional…',
  rules: ['Use 12 columns on wide screens…', '…', '…'],
  related: ['gutters-margins', 'alignment', 'bento-grid'],
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">…</svg>`,
  thumbAlt: 'Four faint vertical bands; a header, a banner and two cards all start and stop exactly on the bands',
  controls: {
    snap: toggle({ label: 'Snap to grid', value: true }),
    columns: choice({ label: 'Columns', options: { 4: '4', 8: '8', 12: '12' }, value: '12' }),
    gutter: range({ label: 'Gutter', min: 0, max: 40, step: 8, value: 16, unit: 'px' }),
  },
  demo(stage) {
    stage.innerHTML = `<style>.page{display:grid;…}</style><div class="page surface">…</div>`;
    const page = stage.querySelector('.page');
    return (s) => { page.style.setProperty('--cols', s.columns); page.classList.toggle('loose', !s.snap); };
  },
});
```

Three more call sites show the range of demos the contract has to cover.

```js
// Interaction IS the concept: no controls, listeners on own elements, kit for the global keydown.
export default term({ /* copy… */ demo(stage, kit) {
  stage.innerHTML = `<button class="btn secondary">Search… <kbd>⌘K</kbd></button><dialog>…</dialog>`;
  kit.on(document, 'keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') open(); });
}});

// Motion: action control as a replay trigger; JS motion respects the reduced-motion policy.
controls: { replay: action({ label: 'Replay' }), curve: choice({ label: 'Easing', options: { linear: 'Linear', out: 'Ease out', spring: 'Spring' }, value: 'out' }) },
demo(stage, kit) {
  const ball = …;
  return (s, changed) => {
    if (kit.reducedMotion) return void (ball.style.translate = '100% 0');
    kit.frame((dt, t) => { /* step spring */ if (settled) return false; });
  };
}

// Time-based states (toasts): kit.after so the timeout is cancelled if the learner navigates away.
return (s, changed) => { if (changed === 'show') { list.append(toast()); kit.announce('Saved'); kit.after(4000, () => toastEl.remove()); } };
```

The agent then runs `node check/check.mjs layout` and opens `check/out/layout-{light,dark}-{360,1024}.png`.

### Secondary caller: the shell

```js
// views.js: term page
const loaded = await load(route.term.slug);              // never rejects; Loaded = {ok, term} | {ok:false, error}
if (loaded.ok) mountDemo(frame, loaded.term, { signal, onError: console.error });   // never throws
// views.js: index card (lazy, on intersection)
mountThumb(card.querySelector('.thumb'), await load(slug));
// views.js: recall card
mountThumb(big, await load(answer.slug), { alt: true });  // exposes thumbAlt as role=img name
```

## Shape

### Data first

| Structure | Owner | Notes |
|---|---|---|
| `chapters: ChapterSpec[]` of `[slug, title, aliases?]` | `app/catalog.js` (only this file) | **The one list.** Array order is the guided path, the prev/next order and the index order. The file path `terms/<slug>.js` is derived from the slug, never stored. `terms`, `bySlug` and `neighbours` are derived once at import time. |
| `Term` (branded, frozen) | `kit/term.js` `term()` | Copy, `thumb`, `thumbAlt`, `controls` and `demo`. Slug, title and chapter are **not** in the term file. The catalog owns them, so the two can't drift apart. |
| `Controls → State<C>` | declared by the agent, held by `host.js` | Control kinds: `range` → number, `toggle` → boolean, `choice<K>` → K, `action` → press count. The state type is inferred from the declaration in `term.d.ts`. |
| `Progress {seen: slug→t, recall: slug→{t,ok}}` | `app/progress.js` (sole `localStorage` writer) | A grow-only map of per-slug records. Chapter completion, whether a checkpoint passed and the resume point are **derived** from it. |
| `Route` (discriminated union) | `app/main.js` `parse()` | Covers `index`, `term`, `path`, `recall` and `missing`. A slug becomes a `CatalogTerm` during parsing, so no view ever holds a bare slug string from the URL. |

Each access pattern is traced through these structures without an extra index:

- **Index:** `chapters` → cards. A thumb triggers `load(slug)` when its card scrolls near the viewport.
- **Search:** a linear scan of 170 titles and aliases.
- **Term page:** `bySlug` → `neighbours(index ± 1)` → `load`.
- **Path:** `chapters` × `Progress`.
- **Recall:** the chapter's terms, shuffled, with distractors drawn from the same chapter.
- **Checker:** catalog ⇄ `readdir(terms/)`.

### Flow

```mermaid
flowchart LR
  H[location.hash] -->|parse| R[Route]
  R --> V[views.js]
  V -->|load slug| HOST[host.js]
  HOST -->|import| T["terms/&lt;slug&gt;.js → term()"]
  HOST -->|shadow root + demo.css + kit + panel| DOM[stage]
  V <-->|read / markSeen / recordRecall| P[progress.js]
  C[check.mjs] -->|import in Node| T
  C -->|chromium --dump-dom| HAR[harness.js] --> HOST
```

Any screen can be traced through at most three files: `main.js` → `views.js` → `host.js`. A content agent works from one file: `kit/term.d.ts`.

### Load-bearing decisions

1. **Shadow root per thumb and per demo.** This is the platform's own answer to CSS leakage and id collisions. Agents may write `<style>` and ids freely because both are scoped. Tokens are custom properties and they inherit across the boundary, so theming, the theme toggle and `light-dark()` need no extra wiring. One constructable `CSSStyleSheet` is shared by up to 170 roots. `.stage { contain: layout paint }` makes the stage the containing block for `position: fixed`, so a demo's modal or toast stays inside its frame. *(Per encode-lessons-in-structure: isolation is structural, not a rule agents must remember.)*
2. **The shell draws the controls and the agent declares them.** This gives 170 demos one look and native, labelled, keyboard-ready inputs. It also gives free reset and a per-demo motion switch, and hands the agent a typed `state`. The interface is deep: four constructor functions hide the panel, its accessibility, state management and re-invocation. *(Per interface depth.)*
3. **`demo(stage, kit) → update(state, changed)`.** Setup runs once and `update` mutates, so CSS transitions play. That matters for the 19 motion terms, where an approach that re-renders an HTML string would break. There is one way to write a demo. Demos that need no controls return nothing.
4. **The kit is the only door out of the stage.** `every`, `after`, `frame` and `on` are all bound to one `AbortSignal` and guarded against errors, and `announce` goes to the shell's single live region. Teardown is always `controller.abort()` and agents never write cleanup code. The motion policy lives in a single `:host([data-motion=reduce])` rule plus `kit.reducedMotion`.
5. **Validation at boundaries, once each** *(per boundary-discipline)*:
   - `term()` checks the shape of the definition at import time, in the browser and in Node.
   - `check.mjs` checks rules that span files (related slugs exist, the thumb gives nothing away, catalog parity) and lints the source.
   - `harness.js` checks runtime behaviour: errors, leaks, overflow at 360px, accessible names and reduced motion.
   - `host.load` turns any failed import into a value, and `mountDemo` contains errors, so one broken term breaks only its own card.
   - `progress.read` parses whatever is in `localStorage` into `Progress`.
6. **Hash routing.** `#/term/<slug>` works under any base path with no `404.html` trick, and `hashchange` handles navigation without click interception. View transitions wrap the swap. Focus moves to the `<h1>` and the document title updates on every route change.
7. **Progress is merged per key** *(per separate-before-serializing-shared-state and make-operations-idempotent)*. `seen` keeps the minimum timestamp and `recall` keeps the last write by `t`. Every write re-reads storage before merging, and a `storage` event re-renders other open tabs. A double-click, a replayed write or two open tabs all converge. Nothing derived is ever stored.
8. **One quiz engine for both random mode and checkpoints.** "See the visual, name the term" turns the thumb into a recall question, which is why `thumbAlt` is required and why the checker rejects thumbs that give the answer away. Distractors come from the same chapter, so learners have to tell siblings apart.
9. **The checker is cheap first and real second.** The static layer imports term modules directly in Node, because `term()` is plain JS and demos don't run at import time. It finishes in milliseconds and covers about 80% of the mistakes. The runtime layer uses `chromium --headless --dump-dom` against an in-page harness whose `instrument.js` wraps timers and global listeners before any module loads. It needs no CDP client and no puppeteer. Screenshots come from `chromium --screenshot`, giving an inspectable artifact per chapter, theme and width.

### Interface depth

The agent-facing surface is `term()`, four control constructors, five kit methods plus `signal` and `reducedMotion`, and a class vocabulary. Behind it sit shadow-DOM isolation, the shared sheet, controls rendering and accessibility, state, reset, the motion policy, lifecycle and cleanup, error containment, lazy loading, live announcements, theming and view-transition names. Learning the interface does not require learning the implementation.

### Deliberately not done

- No build step, framework, bundler or npm, including for the checker.
- No per-term static HTML pages and no SEO prerender. Deep links are hash routes.
- No demo state in the URL, no fuzzy search and no spaced-repetition scheduler. Each could be added later on top of the existing structures.
- No automatic contrast measurement. Tokens are pre-checked, and screenshots in both themes are the gate for everything else.
- No pixel-diff visual regression baselines. Screenshots are for review, not diffing.
- No i18n and no CMS. Copy lives in the term file.

## Synthesis decision

Base: **candidate A (Opus)**, i.e. shadow-root isolation plus a signal-bound kit plus shell-drawn controls. The cross-judge (GPT‑6.2 Sol) preferred **B (Sol)**, i.e. a sandboxed iframe per specimen, because it isolates more strongly. I ruled against the judge for three reasons:

- B's index needs one browsing context per visible thumbnail.
- Theme, sizing and focus would all need a message protocol between frames, and view transitions can't morph across frames.
- Specimens would live in `.txt` files with no syntax checking.

A's isolation gaps are closed with structure instead of an iframe:

- A lint rule bans top-layer APIs (`showModal`, `popover`, fullscreen), the only way left to escape `contain: paint`.
- The runtime harness wraps timers, rAF and global listeners, so code that bypasses the kit is caught as a leak. The seeded `globalThis.setInterval` test was caught.

Grafts:
- **From B:** progress is stored as independent per-fact keys (`lexicon:{seen,known,recall}:<slug>`) rather than one JSON blob. This settles the judge's red flag about tabs losing each other's writes, and every write is idempotent.
- **From B:** if `localStorage` is unavailable, progress falls back to the current tab and says so on screen.
- **Added after the arena (owner request):** an explicit "internalized" check-off on cards and term pages, an index filter (All / To learn / Internalized) and per-chapter tallies.
- **Added for the machine:** the Chromium layer of the checker runs under `flock`, so parallel agents queue for one browser.

Routes were renamed for users: `#/learn`, `#/random` and `#/checkpoint/<chapter>`.

## Tradeoffs accepted

- **We accept the cost of loading up to 170 small modules on the index**, lazily as cards scroll near the viewport, so that each term stays a single self-contained file with no second thumb file to keep in sync. The upgrade path is in Open questions.
- **We accept a shell-owned controls panel that limits demos to range, toggle, choice and action controls.** In exchange, all 170 demos look the same and are accessible by construction. Interaction-heavy concepts build their own UI in the stage instead.
- **We accept regex linting with occasional false positives** in exchange for zero dependencies and messages an agent can act on. The runtime harness catches what the regexes miss, because it wraps the real APIs.
- **We accept hash URLs** (`#/term/x`) instead of clean paths in exchange for zero GitHub Pages configuration and no `404.html` redirect trick.
- **We accept that `thumbAlt` duplicates the thumb's meaning in prose.** That duplication is what makes recall mode accessible, so it is the requirement itself.
- **We accept `!important` and blanket rules in `demo.css`'s reduced-motion block.** It may look heavy-handed, but it is the single place where the motion policy beats the CSS agents write.
- **We accept that `kit/term.js` is fully implemented while the rest is a skeleton.** The validation is the contract, and the worked example needs it in order to pass the checker today.

## Alternatives considered

- **One `<iframe>` per demo (`srcdoc`).** This gives the strongest isolation, because globals, timers and errors are all contained by the browser. It lost because tokens and theme don't cross the boundary without postMessage plumbing, each frame needs fixed sizing or a resize protocol, a focus trap would have to span two documents, it costs about 170 documents on the index, and view transitions can't morph across the boundary. It hides more but exposes sizing and messaging to every caller. Shadow DOM plus the kit plus the runtime leak check covers the realistic failure modes for far less.
- **Declarative `render(state) → html string`, re-rendered on every change.** This is the simplest interface for agents and makes static terms trivially correct. It lost because replacing nodes kills CSS transitions and focus, and that is fatal for 19 motion terms and for every component demo. Rescuing it needs a DOM morph, which is a framework we would have to write. `setup → update` costs agents one closure and keeps one way of writing every demo.
- **One file per category (`terms/layout.js` exporting 15 terms).** This means fewer files and closer to one file per agent. It lost because a bad import or one thrown validation error takes down 15 terms, merge conflicts concentrate in one file, and lazy loading becomes all or nothing per chapter. The checker already gives agents a per-chapter view.
- **One custom element per term (`<lex-grid-systems>`).** This is idiomatic web components. It lost because `customElements` is a single global registry, where a name collision or a redefinition throws, and because lifecycle via `disconnectedCallback` is exactly the teardown code agents forget to write. The host function plus an `AbortSignal` gives the same encapsulation with nothing to register.
- **A build step (Vite, or a prerender script for per-term HTML and OG images).** This would bring bundling, clean URLs and SEO. It lost because it breaks the strong no-build preference and the `python3 -m http.server` workflow, and the learning value doesn't depend on it.

## Open questions and risks

- **Does `--virtual-time-budget` with `--dump-dom` behave reliably in this machine's `chromium` (new headless)?** If not, the fallback is a short CDP client over Node 24's built-in `WebSocket`. It is about 60 lines and also gives exact listener counts through `DOMDebugger.getEventListeners`.
- **Is lazily loading about 1 MB of term modules acceptable for an index scrolled all the way to the end?** If the measured cost is too high, should `check.mjs` emit a `thumbs.js`, collecting every `thumb` into one module and committed like a lockfile with the checker failing when it's stale? That would be a generated file, not a build step.
- **Should a few concepts be allowed to break the stage?** Candidates are "Sticky elements", "Scroll-linked animation", "Above the fold" and "Safe areas". The current answer is no: they simulate a viewport inside the stage with an inner scroller. Is that faithful enough for learning?
- **Should one chapter equal one category?** The Components chapter has 25 terms and Copy has 8. Should Components be split into two chapters on the path, for example "States" and "Controls", for a better goal-gradient effect? The catalog supports that with no code change.
- **Is the `.surface`, `.block` and `.btn` vocabulary in `demo.css` enough to keep the look unified,** or should the first wave run one chapter, have someone review its contact sheets, and then grow the vocabulary before fanning out to the other 11 agents? This candidate recommends that pilot wave.
- **Risk: agents write weak demos that technically pass.** The brief asks for honest self-reports and the contact sheets make weak demos visible, but quality still needs a human or reviewer pass per chapter.

## Next implementation step

Implement `app/host.js` (`load`, `mountThumb`, `mountDemo`, `makeKit`) together with `check/instrument.js`, `check/harness.js` and `checkRuntime`. Prove them against `terms/grid-systems.js` before any view is written, because they are the isolation guarantee every content agent depends on.

## File and module map

```
index.html            shell document: header nav, <main>, skip link, single live region
.nojekyll  .gitignore (check/out/)
app/
  app.css             tokens (OKLCH, light-dark, 8pt, type scale, radii, shadows, easing) + shell styles
  app.d.ts            shell types: ChapterSpec, CatalogTerm, Route, View, Loaded, Progress, Finding, reports
  catalog.js          THE list (all 170, generated once from TERMS.md) + derived terms/bySlug/neighbours
  main.js             parse(hash) → Route, render with view transition, focus/title, theme, "/" shortcut
  views.js            index, term, path, recall, missing — (main, route, signal) => void
  host.js             load, mountThumb, mountDemo, makeKit — the sandbox
  progress.js         read, markSeen, recordRecall, reset, subscribe, chapterProgress, resumePoint
kit/                  ← the content agent's entire world
  term.d.ts           contract + type sketch
  term.js             term(), range(), toggle(), choice(), action()  [implemented]
  demo.css            shared shadow-root sheet: baseline, motion policy, mock-UI + SVG vocabulary
terms/
  grid-systems.js     worked example [implemented; passes the static check]
  <slug>.js × 169     written by chapter agents
check/
  check.mjs           CLI: static layer [implemented] + runtime layer (chromium) [skeleton]
  harness.html/.js    in-browser mount → fuzz → unmount → assert; contact-sheet mode
  instrument.js       wraps timers/rAF/global listeners before any module loads
BRIEF.md              content-agent brief template ({{CHAPTER_ID}}, {{TERM_LIST}}, …)
```

Verified in this sketch: `node --check` passes on every JS file. `node check/check.mjs --static` reports `1 checked, 0 problem(s)`. A seeded bad term (a `document.` access, `setTimeout`, a hex colour, an unknown related slug, a self-reference and the title in `thumbAlt`) produced all 6 expected findings and was then deleted. The runtime layer and the rendered UI have not been run.
