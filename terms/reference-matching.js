import { term, choice, toggle } from '../kit/term.js';

const DIFFS = [
  ['Padding', '16px', '12px'],
  ['Corner radius', '12px', '6px'],
  ['Name weight', '650', '500'],
  ['Button height', '44px', '40px'],
  ['Button colour', 'token', 'off-token'],
];

const card = (cls) => `
  <article class="card ${cls}" aria-hidden="true">
    <div class="who"><i class="av"></i><div><b>Ana Duarte</b><small>Product designer · Lisbon</small></div></div>
    <div class="stats"><div><b>128</b><small>Posts</small></div><div><b>4.2k</b><small>Followers</small></div><div><b>310</b><small>Following</small></div></div>
    <span class="follow">Follow</span>
  </article>`;

export default term({
  hook: 'Lay the build over the design. Every edge that glows is a bug',
  explain: [
    'Reference matching is checking an implementation against its design reference (a mock, spec or approved screenshot) closely enough to catch 4px differences, not only missing features.',
    'Side by side, your eye forgives small drift. Stack the two at the same size instead: at 50% opacity mismatches look doubled, and in difference blend mode identical pixels cancel to black, so only what differs lights up.',
  ],
  why: 'Small drifts add up: 12px here, a different shade there, and the product slowly stops looking like its design system. That is why design tools ship overlay and diff views, and why pixel-perfect browser extensions exist.',
  rules: [
    'Compare at the same width, zoom and theme as the reference, at 100% scale.',
    'Use an overlay or difference view, not two windows side by side.',
    'Fix spacing, radius, type and colour by pointing at the token, not by nudging pixels.',
    'Agree a tolerance up front (for example 1px) so you chase real drift, not noise.',
  ],
  related: ['design-qa', 'visual-regression-testing', 'design-tokens', 'pixel-snapping'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ghost { transition: transform .5s var(--ease-out); }
      :host(:hover) .ghost { transform: translate(-6px, -5px); }
    </style>
    <rect class="fill-surface stroke-muted" x="34" y="20" width="84" height="64" rx="8" stroke-width="2"/>
    <rect class="fill-muted" x="44" y="32" width="40" height="7" rx="2"/>
    <rect class="fill-muted" x="44" y="45" width="60" height="5" rx="2"/>
    <rect class="fill-muted" x="44" y="64" width="34" height="12" rx="3"/>
    <g class="ghost">
      <rect class="stroke-accent" x="40" y="25" width="84" height="64" rx="8" stroke-width="2" stroke-dasharray="5 3"/>
      <rect class="stroke-accent" x="50" y="37" width="40" height="7" rx="2" stroke-width="1.5"/>
      <rect class="fill-accent" x="50" y="69" width="34" height="12" rx="3" opacity=".75"/>
    </g>
  </svg>`,
  thumbAlt: 'A card with a dashed copy of itself laid on top, offset by a few pixels, so the mismatched edges show as doubled lines',

  controls: {
    view: choice({ label: 'View', options: { side: 'Side by side', overlay: 'Overlay', diff: 'Difference' }, value: 'diff' }),
    fixed: toggle({ label: 'Fix the build', value: false }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        figure, p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); align-items: start; }
        .stackup { display: grid; gap: var(--space-4); justify-content: center; isolation: isolate; grid-template-columns: repeat(auto-fit, 260px); }
        .slot { display: grid; gap: var(--space-2); grid-area: auto; }
        .slot > span { font: var(--text-label); color: var(--ink-muted); }
        .stackup.over { grid-template-columns: 260px; }
        .stackup.over .slot { grid-area: 1 / 1; }
        .stackup.over .slot > span { visibility: hidden; }
        .stackup.over .slot.build > span { visibility: visible; justify-self: end; }
        .stackup.over .slot.design > span { visibility: visible; }
        .stackup.over .build .card { opacity: .5; }
        .stackup.diff .build .card { opacity: 1; mix-blend-mode: difference; }
        .card { --p: 16px; --r: 12px; --w: 650; --bh: 44px; --btn: var(--accent);
                display: grid; gap: var(--space-3); padding: var(--p); border-radius: var(--r); background: var(--surface); color: var(--ink);
                box-shadow: inset 0 0 0 1px var(--line-strong); inline-size: 260px; max-inline-size: 100%; }
        .card.drift { --p: 12px; --r: 6px; --w: 500; --bh: 40px; --btn: oklch(from var(--accent) calc(l - .07) c h); }
        .who { display: flex; gap: var(--space-3); align-items: center; }
        .av { inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--accent-soft); box-shadow: inset 0 0 0 6px var(--accent); flex: none; }
        .who b { display: block; font: var(--w) var(--step-0) / 1.25 var(--font-ui); }
        .card small { display: block; font-size: var(--step--1); color: var(--ink-muted); }
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; }
        .stats b { font: 650 var(--step-1) / 1.2 var(--font-display); font-variant-numeric: tabular-nums; }
        .follow { display: grid; place-items: center; block-size: var(--bh); border-radius: calc(var(--r) - 4px); background: var(--btn); color: var(--on-accent); font: var(--text-label); }
        .report { display: grid; gap: var(--space-3); }
        .count { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .count.bad { color: var(--danger); } .count.ok { color: var(--success); }
        ul { list-style: none; padding: 0; display: grid; gap: 6px; font-size: var(--step--1); }
        li { display: grid; grid-template-columns: 1.2em 1fr auto; gap: var(--space-2); align-items: baseline; padding-block: 4px; border-block-end: 1px solid var(--line); }
        li .v { font-family: var(--font-mono); font-size: var(--step--2); color: var(--ink-muted); }
        li.bad b { color: var(--danger); } li.ok b { color: var(--success); } li.ok { color: var(--ink-muted); }
        .cap { color: var(--ink-muted); text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="stackup">
          <figure class="slot design"><span>Design</span>${card('')}</figure>
          <figure class="slot build"><span>Build</span>${card('drift')}</figure>
        </div>
        <div class="report">
          <div class="row" style="align-items: baseline"><span class="count"></span><span class="muted">mismatches</span></div>
          <ul>${DIFFS.map(([k]) => `<li><b></b><span>${k}</span><span class="v"></span></li>`).join('')}</ul>
          <p class="cap caption" aria-live="polite"></p>
        </div>
      </div>`;
    const stack = stage.querySelector('.stackup');
    const build = stage.querySelector('.build .card');
    const count = stage.querySelector('.count');
    const items = [...stage.querySelectorAll('li')];
    const cap = stage.querySelector('.cap');
    const VIEW = {
      side: 'Side by side, the two cards look like twins. Your eye averages the small differences away.',
      overlay: 'At 50% the build ghosts over the design, so every drift shows up as a doubled edge.',
      diff: 'In difference mode identical pixels cancel to black. Whatever still glows is a mismatch.',
    };

    return (s) => {
      stack.classList.toggle('over', s.view !== 'side');
      stack.classList.toggle('diff', s.view === 'diff');
      build.classList.toggle('drift', !s.fixed);
      const n = s.fixed ? 0 : DIFFS.length;
      count.textContent = n;
      count.className = `count ${n ? 'bad' : 'ok'}`;
      items.forEach((li, i) => {
        li.className = s.fixed ? 'ok' : 'bad';
        li.querySelector('b').textContent = s.fixed ? '✓' : '✕';
        li.querySelector('.v').textContent = s.fixed ? DIFFS[i][1] : `${DIFFS[i][2]} → ${DIFFS[i][1]}`;
      });
      cap.innerHTML = `<strong>${VIEW[s.view]}</strong>${s.fixed ? ' The build now uses the same tokens as the design, so nothing is left to find.' : ' Turn on “Fix the build” to see the match.'}`;
    };
  },
});
