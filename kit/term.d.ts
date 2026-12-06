/**
 * The content contract. This file + kit/term.js + kit/demo.css is the ENTIRE surface a content agent may touch.
 * A term file is `terms/<slug>.js`, imports only from "../kit/term.js", and default-exports `term({...})`.
 *
 * What the shell guarantees in return (so the agent doesn't have to):
 *  - Isolation: thumb and demo each render inside their own shadow root. Your <style>, ids and classes cannot leak out
 *    or collide with anyone else's. Theme tokens (--ink, --accent, --space-*, ...) inherit in, light and dark.
 *  - Lifecycle: everything you start through `kit` stops when the user leaves the page. Elements you create inside
 *    `stage` are discarded with it. You never write teardown code.
 *  - Controls: the panel (sliders, switches, segmented choices, buttons) is drawn by the shell, labelled, keyboard
 *    accessible and consistent across all 170 terms. You declare them; you receive a typed `state`.
 *  - Containment: if your demo throws, only your demo is replaced by a "this demo broke" card.
 */

// ---------- controls: declared by the agent, drawn by the shell ----------

export interface Range {
  readonly kind: "range";
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number; // default 1
  readonly value: number; // initial; must satisfy min <= value <= max
  readonly unit: string; // shown after the value, e.g. "px"; default ""
}
export interface Toggle {
  readonly kind: "toggle";
  readonly label: string;
  readonly value: boolean;
}
/** Named alternatives, drawn as a segmented control. Use for before/after ("Default" | "Optically aligned"). */
export interface Choice<K extends string = string> {
  readonly kind: "choice";
  readonly label: string;
  readonly options: Readonly<Record<K, string>>; // key -> visible label; 2..5 entries
  readonly value: K;
}
/** A button. Its state value is a press counter (0, 1, 2, ...) so `changed === key` means "pressed just now". */
export interface Action {
  readonly kind: "action";
  readonly label: string; // verb-first, e.g. "Replay", "Add item"
}
export type Control = Range | Toggle | Choice | Action;
export type Controls = Readonly<Record<string, Control>>;

type ValueOf<C> = C extends Range ? number
  : C extends Toggle ? boolean
  : C extends Choice<infer K> ? K
  : C extends Action ? number
  : never;
export type State<C extends Controls> = { readonly [K in keyof C]: ValueOf<C[K]> };

export function range(o: { label: string; min: number; max: number; value: number; step?: number; unit?: string }): Range;
export function toggle(o: { label: string; value?: boolean }): Toggle;
export function choice<K extends string>(o: { label: string; options: Record<K, string>; value: K }): Choice<K>;
export function action(o: { label: string }): Action;

// ---------- the kit: the only door to the world outside `stage` ----------

export interface Kit {
  /** Aborts when the demo unmounts. Pass to anything native that accepts a signal. */
  readonly signal: AbortSignal;
  /** Live: true when the user (or the per-demo motion switch) asks for reduced motion. Read it at the moment you animate. */
  readonly reducedMotion: boolean;
  /** setInterval that stops on unmount and contains errors. */
  every(ms: number, fn: () => void): void;
  /** setTimeout that is cancelled on unmount and contains errors. */
  after(ms: number, fn: () => void): void;
  /** requestAnimationFrame loop; `dt` in ms since previous frame. Return false to stop. Stops on unmount. */
  frame(fn: (dt: number, t: number) => void | false): void;
  /** Listen on window/document (e.g. keydown for a shortcuts demo). Removed on unmount. Listeners on your own
   *  elements inside `stage` don't need this — plain addEventListener is fine there. */
  on<K extends keyof WindowEventMap>(target: Window | Document, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions): void;
  /** Polite screen-reader announcement through the shell's single live region. */
  announce(message: string): void;
  /** True when the demo is mounted as a quiz question (Spot the problem). Anything that names the concept must be
   *  hidden then; the simplest way is class="caption", which the kit hides automatically in quiz mode. */
  readonly quiz: boolean;
}

/**
 * `demo` runs once per mount. Build the DOM inside `stage` (it is a <div class="stage"> in your shadow root; put a
 * <style> in it if you need one). If you declared controls, return an `update` function: it is called once right after
 * setup with the initial state (changed = null) and again on every control change. Mutate, don't rebuild, when you
 * want CSS transitions to play.
 */
export type Update<C extends Controls> = (state: State<C>, changed: keyof C | null) => void;
export type Demo<C extends Controls> = (stage: HTMLElement, kit: Kit) => Update<C> | void;

export interface TermInput<C extends Controls> {
  /** One memorable line, <= 90 chars, no trailing period needed. Shown big under the title and on recall reveal. */
  hook: string;
  /** Plain explanation: 1..3 short paragraphs. Plain text; `backticks` become <code>. No HTML. */
  explain: string[];
  /** Why it matters: one paragraph, same text rules. */
  why: string;
  /** Rules of thumb: 3..5 imperative one-liners. */
  rules: string[];
  /** 2..5 slugs from the catalog (any chapter). Not the term itself. */
  related: string[];
  /** SVG markup, viewBox="0 0 160 100", no <text> that names the term, no ids. May include a <style> with
   *  :host(:hover)/:host(:focus-within) rules for a hover animation. Doubles as the recall-quiz question. */
  thumb: string;
  /** What the thumb shows, for screen readers in recall mode. Must not contain the term title. */
  thumbAlt: string;
  /** 0..4 controls. Keys are your state names. Omit for demos whose interaction lives in the stage itself. */
  controls?: C;
  demo: Demo<C>;
  /**
   * Optional "Spot the problem" card. Only for terms with controls: `broken` puts the demo into a realistic state that
   * violates this principle; `fixed` (default: the controls' defaults) shows it done right. The reader sees the broken
   * demo with the controls panel hidden and anything with class="caption" hidden, picks the principle it breaks from
   * four options, then watches the demo switch to `fixed` while `answer` explains it.
   * Write the broken state so a sharp designer can name the problem from the visual alone.
   */
  spot?: {
    /** Control values that show the flaw. Keys must be control keys (not actions). */
    broken: Partial<State<C>>;
    /** Control values that show it done right. Defaults to the controls' initial values. */
    fixed?: Partial<State<C>>;
    /** One short line of context shown above the demo, e.g. "A checkout form on a phone". <= 80 chars. Must not name the term. */
    scene: string;
    /** One or two sentences: what is wrong and how the fix solves it. <= 220 chars. Shown after answering; may name the term. */
    answer: string;
  };
}

declare const TermBrand: unique symbol;
/** Validated, frozen definition. Only `term()` can make one, so the shell never sees an unchecked shape. */
export type Term<C extends Controls = Controls> = Readonly<TermInput<C>> & { readonly [TermBrand]: true };

/** Validates eagerly (throws a precise message at import time) and brands the result. */
export function term<C extends Controls = {}>(input: TermInput<C>): Term<C>;
