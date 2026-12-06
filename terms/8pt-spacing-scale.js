import { term, choice, toggle } from '../kit/term.js';

// Same card, two sets of numbers. Ad hoc: what you get by nudging until it "looks right". Scale: every value is n × 8.
const SETS = {
  adhoc: { pad: 19, gaps: [5, 13, 22, 11] },
  scale: { pad: 24, gaps: [8, 16, 24, 8] },
};

export default term({
  hook: 'Pick spacing from a ruler, not by eye: 8, 16, 24, 32',
  explain: [
    'An 8pt spacing scale means every padding, margin and gap is a multiple of 8: 8, 16, 24, 32, 48, 64. A 4px half step covers tight spots like an icon next to its label.',
    'Instead of asking "how many pixels?" you ask "which step?". The choice shrinks from infinite to about eight, and the steps are far enough apart that the difference is visible.',
  ],
  why: 'Ad-hoc values drift: 13px here, 15px there, and the page feels slightly off without anyone knowing why. A shared scale makes screens built by different people line up.',
  rules: [
    'Use multiples of 8 for padding, margins and gaps; allow 4 for tight pairs.',
    'Put the scale in tokens (`--space-2: 8px`) and never type a raw pixel value.',
    'Step up the scale as relationships loosen: 8 inside a group, 24 between groups.',
    'If two steps both look wrong, change the layout, not the scale.',
  ],
  related: ['grid-systems', 'proximity-grouping', 'visual-rhythm', 'design-tokens', 'vertical-rhythm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .gp { transition: opacity .3s; opacity: .7; }
      :host(:hover) .gp, :host(:focus-within) .gp { opacity: 1; }
      .n { font: 600 10px var(--font-mono); fill: var(--ink); text-anchor: middle; }
    </style>
    <g class="fill-muted">
      <rect x="10" y="22" width="16" height="44" rx="3"/><rect x="32" y="22" width="16" height="44" rx="3"/>
      <rect x="60" y="22" width="16" height="44" rx="3"/><rect x="94" y="22" width="16" height="44" rx="3"/>
      <rect x="134" y="22" width="16" height="44" rx="3"/>
    </g>
    <g class="gp fill-accent">
      <rect x="26" y="22" width="6" height="44"/><rect x="48" y="22" width="12" height="44"/>
      <rect x="76" y="22" width="18" height="44"/><rect x="110" y="22" width="24" height="44"/>
    </g>
    <g class="n">
      <text x="29" y="84">8</text><text x="54" y="84">16</text><text x="85" y="84">24</text><text x="122" y="84">32</text>
    </g>
  </svg>`,
  thumbAlt: 'Five grey bars separated by coloured gaps that grow in equal steps, labelled 8, 16, 24 and 32',

  controls: {
    set: choice({ label: 'Spacing', options: { adhoc: 'By eye', scale: '8pt scale' }, value: 'adhoc' }),
    show: toggle({ label: 'Show measurements', value: true }),
  },

  spot: {
    scene: 'A pricing card with its padding and gaps measured',
    broken: { set: 'adhoc', show: true },
    fixed: { set: 'scale', show: true },
    answer: 'Every gap is a one-off guess (5, 11, 13, 19, 22), so nothing relates and the card feels faintly loose. Taking each value from 8, 16, 24 makes the steps clear and consistent.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-6); align-items: center; justify-items: center;
                grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); min-block-size: 280px; }
        .card { position: relative; inline-size: min(100%, 340px); padding: var(--pad); transition: padding var(--dur-3) var(--ease-out); }
        .inner { display: flex; flex-direction: column; align-items: flex-start; }
        h3 { font: 640 var(--step-2) / 1.1 var(--font-display); letter-spacing: -0.02em; }
        p { font-size: var(--step--1); line-height: 1.5; }
        .btns { display: flex; align-items: center; }
        .fake { display: inline-flex; align-items: center; justify-content: center; min-block-size: 40px; font-size: var(--step--1); }
        .gap { position: relative; display: block; flex: none; transition: block-size var(--dur-3) var(--ease-out), inline-size var(--dur-3) var(--ease-out); }
        .gap.v { block-size: var(--g); align-self: stretch; }
        .gap.h { inline-size: var(--g); align-self: stretch; }

        /* Measurement mode: padding and gaps become visible, labelled bands, like a designer's redlines. */
        .show .card { background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--accent) 40%, transparent) 0 1px, transparent 1px 6px), var(--accent-tint); }
        .show .inner { background: var(--surface-raised); }
        .show .gap { background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--accent) 55%, transparent) 0 1px, transparent 1px 5px), var(--accent-soft); }
        .tag { position: absolute; font: 600 10px/1 var(--font-mono); color: var(--accent-ink); opacity: 0; transition: opacity var(--dur-2); white-space: nowrap; }
        .show .tag { opacity: 1; }
        .gap.v > .tag { inset-inline-start: calc(100% + var(--pad) / 2); inset-block-start: 50%; translate: -50% -50%; }
        .gap.h > .tag { inset-block-end: calc(100% + 4px); inset-inline-start: 50%; translate: -50% 0; }
        .card > .tag { inset-block-start: calc(var(--pad) / 2); inset-inline-start: 50%; translate: -50% -50%; }
        .off .tag { color: var(--danger); }

        .ruler { inline-size: min(100%, 320px); margin: 0; display: grid; gap: var(--space-3); }
        .track { position: relative; block-size: 64px; margin-inline: 8px; }
        .axis { position: absolute; inset-inline: 0; inset-block-end: 18px; border-block-start: 1.5px solid var(--line-strong); }
        .tick { position: absolute; inset-block-end: 8px; block-size: 10px; border-inline-start: 1.5px solid var(--line-strong); translate: -0.75px 0; }
        .tick.major { block-size: 14px; inset-block-end: 4px; border-color: var(--ink-muted); }
        .tick > b { position: absolute; inset-block-start: calc(100% + 2px); translate: -50% 0; font: 500 10px/1 var(--font-mono); color: var(--ink-muted); }
        .tick > b { inset-block-start: auto; inset-block-end: -14px; }
        .dot { position: absolute; inset-block-end: 22px; inline-size: 12px; block-size: 12px; border-radius: 99px; translate: -50% 0;
               background: var(--accent); box-shadow: 0 0 0 3px var(--surface); transition: inset-inline-start var(--dur-3) var(--ease-out), background var(--dur-2); }
        .off .dot { background: var(--danger); }
        .dot > b { position: absolute; inset-block-end: calc(100% + 4px); inset-inline-start: 50%; translate: -50% 0; font: 600 10px/1 var(--font-mono); color: var(--ink); }
        .dot:nth-child(even) > b { inset-block-end: calc(100% + 16px); }
        figcaption { text-align: center; font-size: var(--step--1); }
        .caption { margin-block-start: var(--space-5); }
      </style>
      <div class="wrap">
        <article class="card raised">
          <span class="tag" data-k="pad"></span>
          <div class="inner">
            <span class="chip">Pro plan</span>
            <i class="gap v"><span class="tag"></span></i>
            <h3>Ship faster with Pro</h3>
            <i class="gap v"><span class="tag"></span></i>
            <p class="muted">Unlimited projects, priority builds and a team inbox that stays out of your way.</p>
            <i class="gap v"><span class="tag"></span></i>
            <div class="btns"><span class="btn fake">Upgrade</span><i class="gap h"><span class="tag"></span></i><span class="btn secondary fake">Not now</span></div>
          </div>
        </article>
        <figure class="ruler">
          <span class="label">Values used, on a 0–32px ruler</span>
          <div class="track" aria-hidden="true"><div class="axis"></div></div>
          <figcaption class="caption"></figcaption>
        </figure>
      </div>
      <p class="caption"></p>`;

    const root = stage.querySelector('.wrap');
    const card = stage.querySelector('.card');
    const gaps = [...stage.querySelectorAll('.gap')];
    const track = stage.querySelector('.track');
    const summary = stage.querySelector('figcaption');
    const caption = stage.querySelector('p.caption');

    for (let v = 0; v <= 32; v += 4) {
      track.insertAdjacentHTML('beforeend', `<i class="tick${v % 8 ? '' : ' major'}" style="inset-inline-start:${(v / 32) * 100}%">${v % 8 ? '' : `<b>${v}</b>`}</i>`);
    }
    const dots = Array.from({ length: 5 }, () => {
      const d = Object.assign(track.ownerDocument.createElement('i'), { className: 'dot' });
      d.append(track.ownerDocument.createElement('b'));
      track.append(d);
      return d;
    });

    return (s) => {
      const set = SETS[s.set];
      card.style.setProperty('--pad', `${set.pad}px`);
      card.querySelector(':scope > .tag').textContent = set.pad;
      gaps.forEach((g, i) => { g.style.setProperty('--g', `${set.gaps[i]}px`); g.firstElementChild.textContent = set.gaps[i]; });
      root.classList.toggle('show', s.show);
      root.classList.toggle('off', s.set === 'adhoc');

      const used = [...new Set([set.pad, ...set.gaps])].sort((a, b) => a - b);
      dots.forEach((d, i) => {
        const v = used[i];
        d.hidden = v === undefined;
        if (v !== undefined) { d.style.insetInlineStart = `${(v / 32) * 100}%`; d.firstElementChild.textContent = v; }
      });
      summary.textContent = s.set === 'adhoc'
        ? `${used.length} values, none on the 8s. Each was a guess.`
        : `${used.length} values: 8 × 1, 2 and 3. Nothing to guess.`;
      caption.textContent = s.set === 'adhoc'
        ? 'Nudged until it "looked right": 5, 11, 13, 19, 22. Close but unrelated, so the card feels faintly loose.'
        : 'Same card on the scale: 8 inside a pair, 16 between ideas, 24 around the edge. The steps are big enough to see.';
    };
  },
});
