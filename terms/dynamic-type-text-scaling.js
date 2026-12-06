import { term, range } from '../kit/term.js';

const card = (kind) => `
  <div class="msg ${kind}"${kind === 'fixed' ? ' data-overflow-ok' : ''}>
    <div class="row">
      <span class="av" aria-hidden="true">R</span>
      <div class="txt">
        <div class="top"><b class="name">Grandma Rosa</b><span class="time">9:41</span></div>
        <p class="prev">Are you coming on Sunday? I’m making lasagne.</p>
      </div>
    </div>
    <div class="acts"><span class="b">Reply</span><span class="b ghost">Call back</span></div>
  </div>`;

export default term({
  hook: 'The reader picks the text size. Your layout’s only job is to survive it',
  explain: [
    'Phones and browsers let people make all text bigger: iOS Dynamic Type, Android font scale, browser zoom and the default font size setting. On iOS the largest accessibility size makes body text about three times bigger.',
    'A layout survives when sizes are in `rem` or `em`, heights are minimums instead of fixed values, and rows are allowed to wrap. Fixed pixel heights and `white-space: nowrap` are what break.',
  ],
  why: 'Bigger text is one of the most-used accessibility settings on phones, especially among older readers. If your card clips at 150%, the people who need big text can’t read your app. WCAG asks for 200% without losing content.',
  rules: [
    'Set type in `rem`, never fixed `px` that ignores the user’s setting.',
    'Use `min-height`, not `height`, on anything that holds text.',
    'Let rows wrap and stack instead of truncating at large sizes.',
    'Test every screen at 200%, and at the largest size the platform offers.',
  ],
  related: ['fluid-type-and-spacing', 'overflow-long-content-states', 'truncation-line-clamp', 'type-scale', 'text-expansion'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .grow { transform-origin: 104px 84px; transition: scale .5s var(--ease-spring); }
      :host(:hover) .grow, :host(:focus-within) .grow { scale: 1.12; }
      .a { font-family: var(--font-display); font-weight: 650; }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="44" width="44" height="40" rx="6" stroke-width="1.2"/>
    <text class="a fill-ink" x="18" y="72" font-size="18">Aa</text>
    <path class="stroke-accent" d="M60 64 h12 m-5 -5 5 5 -5 5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="grow">
      <rect class="fill-surface stroke-accent" x="80" y="14" width="70" height="70" rx="8" stroke-width="2"/>
      <text class="a fill-ink" x="88" y="62" font-size="38">Aa</text>
      <rect class="fill-accent" x="88" y="70" width="54" height="6" rx="3"/>
    </g>
  </svg>`,
  thumbAlt: 'A small card reading Aa grows into a much bigger card whose letters and frame have grown together',

  controls: {
    size: range({ label: 'Text size', min: 80, max: 310, step: 10, value: 170, unit: '%' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, figure { margin: 0; }
        .msg { font-size: calc(var(--scale) * 1rem); background: var(--surface-raised); border-radius: var(--radius-3); box-shadow: var(--shadow-2);
               border: 1px solid var(--line); padding: 12px; display: grid; gap: 10px; color: var(--ink); }
        .row { display: flex; gap: 12px; align-items: flex-start; }
        .av { flex: none; inline-size: 2.4em; block-size: 2.4em; border-radius: 99px; display: grid; place-items: center; font: 700 1em / 1 var(--font-display);
              background: var(--accent-soft); color: var(--accent-ink); }
        .txt { flex: 1; min-inline-size: 0; }
        .top { display: flex; gap: 8px; justify-content: space-between; align-items: baseline; }
        .name { font-weight: 650; font-size: 1em; }
        .time { color: var(--ink-muted); font-size: .8em; font-variant-numeric: tabular-nums; }
        .prev { color: var(--ink-muted); font-size: .9em; line-height: 1.35; }
        .acts { display: flex; gap: 8px; }
        .b { display: inline-grid; place-items: center; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; font-size: .875em; }
        .b.ghost { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }

        /* Built with fixed pixels: looks identical at 100%. */
        .fixed { block-size: 136px; overflow: hidden; }
        .fixed .av { inline-size: 40px; block-size: 40px; font-size: 16px; }
        .fixed .txt { block-size: 64px; overflow: hidden; }
        .fixed .top { block-size: 22px; white-space: nowrap; }
        .fixed .name { overflow: hidden; }
        .fixed .prev { block-size: 38px; overflow: hidden; }
        .fixed .acts { block-size: 40px; }
        .fixed .b { inline-size: 92px; block-size: 40px; white-space: nowrap; overflow: hidden; }

        /* Built to scale: minimums, ems and wrapping. */
        .fluid .top { flex-wrap: wrap; }
        .fluid .acts { flex-wrap: wrap; }
        .fluid .b { min-block-size: 2.5em; min-inline-size: 5.75em; padding: .4em 1em; }
        .fluid .row { flex-wrap: wrap; }
        .fluid .txt { flex-basis: 6em; } /* stays beside the avatar to ~200%, stacks under it beyond */

        .panel { min-inline-size: 0; }
        .compare { align-content: start; } /* the reserved height sits below the cards, not between them */
        .meter { display: grid; gap: var(--space-2); margin-block-start: var(--space-5); }
        .track { position: relative; block-size: 8px; border-radius: 99px; background: var(--block); }
        .track i { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: 99px; background: var(--accent); transition: inline-size var(--dur-2) var(--ease-out); }
        .track s { position: absolute; inset-block: -4px; inline-size: 2px; background: var(--ink-muted); border-radius: 1px; text-decoration: none; }
        .marks { position: relative; block-size: 1.2em; font-size: var(--step--2); color: var(--ink-muted); }
        .marks span { position: absolute; translate: -50% 0; white-space: nowrap; }
        .marks span:last-child { translate: -100% 0; }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="compare">
        <figure class="panel" data-verdict="bad"><figcaption>✕ Fixed pixel heights</figcaption>${card('fixed')}</figure>
        <figure class="panel" data-verdict="good"><figcaption>✓ Grows with the text</figcaption>${card('fluid')}</figure>
      </div>
      <div class="meter" aria-hidden="true">
        <div class="track"><i></i><s style="inset-inline-start: ${(100 - 80) / 2.3}%"></s><s style="inset-inline-start: ${(200 - 80) / 2.3}%"></s></div>
        <div class="marks"><span style="inset-inline-start: ${(100 - 80) / 2.3}%">Default</span><span style="inset-inline-start: ${(200 - 80) / 2.3}%">WCAG 200%</span><span style="inset-inline-start: 100%">iOS largest</span></div>
      </div>
      <p class="caption" aria-live="polite"></p>`;
    const cards = [...stage.querySelectorAll('.msg')];
    const compare = stage.querySelector('.compare');
    const release = () => { compare.style.minBlockSize = ''; };
    kit.on(stage.ownerDocument, 'pointerup', release);
    kit.on(stage.ownerDocument, 'keyup', release);
    const fixed = stage.querySelector('.fixed');
    const bar = stage.querySelector('.track i');
    const caption = stage.querySelector('.caption');
    // Content the fixed card hides from view: anything whose text no longer fits its box.
    const clipped = () => [...fixed.querySelectorAll('.name, .prev, .txt, .b')]
      .filter((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1).length
      + (fixed.scrollHeight > fixed.clientHeight + 1 ? 1 : 0);

    return (s, changed) => {
      // Grow, never shrink, while dragging: the stage keeps its tallest height so far, so the slider never moves under
      // the pointer. The reservation is released when the pointer lets go.
      for (const c of cards) c.style.setProperty('--scale', s.size / 100);
      if (changed) compare.style.minBlockSize = `${Math.max(compare.offsetHeight, parseFloat(compare.style.minBlockSize) || 0)}px`;
      bar.style.inlineSize = `${(s.size - 80) / 2.3}%`;
      const n = clipped();
      caption.textContent = n === 0
        ? (s.size <= 100 ? `${s.size}%: both cards look the same. That’s the trap; the difference only shows when someone needs it.` : `${s.size}%: both cards still hold. Keep going.`)
          : `${s.size}%: the fixed card is cutting off text in ${n} places. The other one just got taller.`;
    };
  },
});
