// Shell-side type sketch. Content agents never read this; their whole contract is kit/term.d.ts.
import type { Term } from '../kit/term';

// ---------- catalog (app/catalog.js owns it; everything else derives) ----------
export type ChapterId = 'layout' | 'type' | 'colour' | 'depth' | 'components' | 'motion'
  | 'ux' | 'navigation' | 'copy' | 'responsive' | 'a11y' | 'polish';
/** [slug, title, aliases?] — tuple keeps the 170-line list scannable. */
export interface ChapterSpec { readonly id: ChapterId; readonly title: string; readonly terms: readonly (readonly [string, string, string[]?])[] }
export interface CatalogTerm {
  readonly slug: string;      // also the file name: terms/<slug>.js (derived, never stored twice)
  readonly title: string;
  readonly aliases: readonly string[];
  readonly chapter: ChapterId;
  readonly index: number;     // position on the guided path; prev/next = index ± 1
}

// ---------- routing (app/main.js). Hash routing: zero server config on GitHub Pages, base path irrelevant ----------
/** Parsed once from location.hash. Anything unparseable becomes { view: 'missing' } — never throws. */
export type Route =
  | { view: 'index'; q: string }                     // #/            #/?q=grid
  | { view: 'term'; term: CatalogTerm }              // #/term/grid-systems
  | { view: 'path' }                                 // #/path         chapters + progress
  | { view: 'recall'; chapter: ChapterId | null }    // #/recall       #/recall/layout  (chapter = checkpoint)
  | { view: 'missing'; hash: string };

/** Every view has this shape: build DOM into `main`, clean up on `signal`. Views return nothing and own no global state. */
export type View<R extends Route> = (main: HTMLElement, route: R, signal: AbortSignal) => void | Promise<void>;

// ---------- term loading (app/host.js) ----------
/** Result of importing terms/<slug>.js. A broken file is a value, not a throw, so one bad term can't break a page. */
export type Loaded = { ok: true; term: Term } | { ok: false; error: Error };

// ---------- progress (app/progress.js owns localStorage key "lexicon:v1") ----------
/**
 * Grow-only, per-slug records. Merges are pointwise and commutative (seen: min timestamp; recall: last-writer-wins by t),
 * so two tabs writing at once can't corrupt each other and replaying a write is a no-op.
 * Derived, never stored: chapter completion, checkpoint passed, "next unseen", streaks.
 */
export interface Progress {
  readonly v: 1;
  readonly seen: Readonly<Record<string, number>>;                         // slug -> first-seen epoch ms
  readonly recall: Readonly<Record<string, { t: number; ok: boolean }>>;   // slug -> latest quiz answer
}
export interface ChapterProgress { readonly seen: number; readonly total: number; readonly recalled: number; readonly passed: boolean }

// ---------- verification (check/) ----------
export type Finding = { slug: string; rule: string; message: string };
/** Written by check/harness.js into <script type="application/json" id="report">, read by check.mjs via --dump-dom. */
export interface HarnessReport {
  readonly slug: string;
  readonly ok: boolean;
  readonly findings: readonly Finding[];
  readonly timing: { mountMs: number };
}
export interface CheckReport {
  readonly revision: string;           // git rev-parse HEAD (or "dirty:<hash>")
  readonly chromium: string;           // chromium --version
  readonly static: readonly Finding[]; // catalog parity, imports, banned APIs, copy rules
  readonly runtime: readonly HarnessReport[];
  readonly sheets: readonly string[];  // screenshot paths: check/out/<chapter>-<light|dark>-<360|1024>.png
}
