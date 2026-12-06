import { term, toggle } from '../kit/term.js';

const PARAS = [
  'The first mile always lies. Your legs feel heavy, your breath is loud, and the hill ahead looks taller than it did on the map.',
  'By the third mile something shifts. The path narrows, roots and stones ask for attention, and the noise in your head goes quiet.',
  'Trail runners talk about this as flow, but it is mostly focus: every step is a small decision, and there is no room left for worry.',
  'Pace stops mattering. You walk the steep parts, run the flats, and let gravity do the work on the way down.',
  'At the top you stop, hands on knees, and the valley opens up below. It took an hour. It felt like ten minutes.',
];

export default term({
  hook: 'The scrollbar is the playhead: scroll down to play, scroll up to rewind',
  explain: [
    'A scroll-linked animation is driven by scroll position instead of time. A reading progress bar fills as you move down the page, a big header shrinks into a compact one, a hero image drifts slower than the text.',
    'Because scroll is the clock, the user controls speed and direction. CSS can do it natively with `animation-timeline: scroll()`; older code maps `scrollTop` to a 0–1 progress value and derives every property from it.',
  ],
  why: 'Linked to scroll, motion becomes feedback: how far you have read, where you are. Collapsing headers on iOS and news sites reclaim space once you commit to reading; scroll-jacking and heavy parallax make people seasick.',
  rules: [
    'Map scroll to transform and opacity only, so it stays smooth.',
    'Use it for orientation (progress, collapsing headers), not decoration.',
    'Never hijack scroll speed or direction.',
    'Turn parallax off under reduced motion; keep the progress bar.',
  ],
  related: ['sticky-elements', 'reduced-motion', 'wayfinding', 'perceived-performance'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface stroke-muted" x="20" y="8" width="104" height="84" rx="6"/>
    <rect class="fill-muted" x="20" y="8" width="104" height="14" rx="6"/>
    <rect class="fill-accent" x="20" y="22" width="62" height="3"/>
    <rect class="fill-muted" x="30" y="34" width="84" height="5" rx="2.5"/><rect class="fill-muted" x="30" y="45" width="70" height="5" rx="2.5"/>
    <rect class="fill-muted" x="30" y="56" width="80" height="5" rx="2.5"/><rect class="fill-muted" x="30" y="67" width="60" height="5" rx="2.5"/>
    <rect class="fill-muted" x="136" y="8" width="6" height="84" rx="3"/>
    <rect class="fill-accent" x="136" y="44" width="6" height="22" rx="3"/>
    <path class="stroke-ink" stroke-width="1.5" stroke-dasharray="2 3" d="M139 55H90V24"/>
  </svg>`,
  thumbAlt: 'A page whose top bar fills partway, tied by a dotted line to a thumb halfway down the side track',

  controls: {
    linked: toggle({ label: 'Link to scroll', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: center; } }
        .frame { position: relative; block-size: 340px; overflow: clip; border-radius: var(--radius-4); }
        /* The header collapses 64 → 44px with transforms only: its backdrop scales, its contents and the bar slide up. */
        .head { position: absolute; inset: 0 0 auto; z-index: 2; display: flex; align-items: center; gap: var(--space-3); padding-inline: var(--space-4);
                block-size: 64px; pointer-events: none; }
        .head::before { content: ''; position: absolute; inset: 0; z-index: -1; transform-origin: top; scale: 1 calc(1 - 20 / 64 * var(--k));
                        background: color-mix(in oklch, var(--surface) calc(70% + 30% * var(--k)), transparent);
                        box-shadow: 0 1px 0 color-mix(in oklch, var(--line) calc(100% * var(--k)), transparent); }
        .head b { font: 650 var(--step-2)/1 var(--font-display); transform-origin: left center; scale: calc(1 - .32 * var(--k)); translate: 0 calc(-10px * var(--k)); white-space: nowrap; }
        .head .avatar { inline-size: 28px; block-size: 28px; margin-inline-start: auto; translate: 0 calc(-10px * var(--k)); }
        .prog { position: absolute; left: 0; bottom: -1px; block-size: 3px; inline-size: 100%; background: var(--accent); transform-origin: left; scale: var(--p) 1; translate: 0 calc(-20px * var(--k)); }
        .scroller { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
        .hero { block-size: 190px; margin-block-start: 64px; position: relative; overflow: clip; }
        .hero i { position: absolute; inset: -40px 0 0; translate: 0 var(--para); opacity: var(--fade);
                  background: radial-gradient(circle at 72% 30%, oklch(90% 0.09 85) 0 9%, transparent 10%),
                              linear-gradient(170deg, transparent 52%, oklch(42% 0.09 160) 52.5%),
                              linear-gradient(160deg, transparent 40%, oklch(55% 0.1 150) 40.5%),
                              linear-gradient(180deg, oklch(80% 0.08 220), oklch(88% 0.06 60)); }
        .body { padding: var(--space-4) var(--space-5) var(--space-7); display: grid; gap: var(--space-3); background: var(--surface); position: relative; }
        .body h3 { font: 650 var(--step-2)/1.1 var(--font-display); }
        .body p { font-size: var(--step--1); line-height: 1.6; color: var(--ink-muted); }
        .read { padding: var(--space-4); display: grid; gap: var(--space-2); font-variant-numeric: tabular-nums; }
        .read div { display: flex; justify-content: space-between; gap: var(--space-3); font-size: var(--step--1); border-block-end: 1px solid var(--line); padding-block: 6px; }
        .read div span:first-child { color: var(--ink-muted); }
        .read div span:last-child { font-family: var(--font-mono); font-weight: 600; }
        .read code { font: 500 var(--step--2)/1.4 var(--font-mono); color: var(--accent-ink); margin-block-start: var(--space-2); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="frame surface">
          <div class="scroller" tabindex="0" role="region" aria-label="Article, scrollable">
            <div class="hero" aria-hidden="true"><i></i></div>
            <div class="body"><h3>Running uphill, slowly</h3>${PARAS.map((p) => `<p>${p}</p>`).join('')}${PARAS.slice(0, 3).map((p) => `<p>${p}</p>`).join('')}</div>
          </div>
          <div class="head"><b>Field notes</b><span class="avatar"></span><i class="prog"></i></div>
        </div>
        <div class="stack">
          <div class="read surface">
            <div><span>Scrolled</span><span class="r-y"></span></div>
            <div><span>Reading progress</span><span class="r-p"></span></div>
            <div><span>Header height</span><span class="r-h"></span></div>
            <div><span>Hero drift</span><span class="r-d"></span></div>
            <code>animation-timeline: scroll();</code>
          </div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const frame = q('.frame'), sc = q('.scroller'), cap = q('.cap');
    let linked = true;

    const sync = () => {
      const y = sc.scrollTop, max = Math.max(1, sc.scrollHeight - sc.clientHeight);
      const p = linked ? Math.min(1, y / max) : 0;
      const k = linked ? Math.min(1, y / 120) : 0;
      const para = linked && !kit.reducedMotion ? y * 0.45 : 0;
      frame.style.setProperty('--p', p.toFixed(4));
      frame.style.setProperty('--k', k.toFixed(4));
      frame.style.setProperty('--para', `${para}px`);
      frame.style.setProperty('--fade', linked && !kit.reducedMotion ? Math.max(0.2, 1 - y / 260).toFixed(3) : 1);
      q('.r-y').textContent = `${Math.round(y)}px`;
      q('.r-p').textContent = linked ? `${Math.round(p * 100)}%` : 'off';
      q('.r-h').textContent = `${Math.round(64 - 20 * k)}px`;
      q('.r-d').textContent = linked ? (kit.reducedMotion ? 'off (reduced motion)' : `${Math.round(para)}px slower`) : 'off';
    };
    sc.addEventListener('scroll', sync, { passive: true });
    kit.after(80, () => { sc.scrollTop = 150; sync(); });

    return (s) => {
      linked = s.linked;
      sync();
      cap.textContent = linked
        ? 'Scroll the article. Scroll position is the clock: the header tightens over the first 120px, the bar tracks how far you have read, and the photo drifts at half speed.'
        : 'Unlinked: the header never gives back its space and nothing tells you how far through you are. Scroll and compare.';
    };
  },
});
