import { term, choice, toggle } from '../kit/term.js';

const DEPLOYS = [
  ['api', 'main · 2 min ago', 'ok'],
  ['web', 'main · 9 min ago', 'fail'],
  ['worker', 'jobs · 14 min ago', 'ok'],
  ['docs', 'main · 1 h ago', 'fail'],
  ['billing', 'hotfix · 2 h ago', 'ok'],
];
// Two series that differ in hue only, at nearly the same lightness, like most "red vs green" pairs in the wild.
const P50 = [30, 34, 31, 36, 33, 35, 32];
const P99 = [58, 66, 61, 74, 70, 64, 78];

export default term({
  hook: 'If it only works in colour, it doesn’t work. Add a shape, an icon or a word',
  explain: [
    'Colour is a great second signal and a terrible only signal. Red and green status dots, a red border on an invalid field and a chart legend that matches lines by hue all fail for anyone who can’t tell those hues apart.',
    'The fix is redundancy: pair every colour with something that survives without it. An icon (✓ or ✕), a word (“Failed”), a pattern (dashed vs solid), or a label placed right next to the thing it names.',
  ],
  why: 'About 1 in 12 men and 1 in 200 women have a colour vision deficiency, mostly red–green. Add sunlight on a phone or a greyscale printout and almost anyone loses colour. That’s why CI dashboards show ✓ and ✕.',
  rules: [
    'Pair every status colour with an icon or a word.',
    'Label chart lines directly, or vary the dash pattern as well as the hue.',
    'Mark invalid fields with an icon and a message, not only a red border.',
    'Check your UI in greyscale; if meaning disappears, add a second signal.',
  ],
  related: ['colour-blind-safe-palettes', 'contrast-ratio-wcag-aa', 'error-states', 'semantic-colour-tokens', 'high-contrast-mode'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .mk { transition: scale .35s var(--ease-spring); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .mk, :host(:focus-within) .mk { scale: 1.25; }
    </style>
    <circle class="fill-accent" cx="38" cy="32" r="16"/><circle class="fill-accent" cx="38" cy="70" r="16"/>
    <path class="mk stroke-ink" d="M30 32 l6 6 10 -12" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--on-accent)"/>
    <path class="mk stroke-ink" d="M31 63 l14 14 M45 63 l-14 14" stroke-width="3.5" stroke-linecap="round" style="stroke: var(--on-accent)"/>
    <rect class="fill-ink" x="66" y="26" width="52" height="7" rx="3.5"/><rect class="fill-muted" x="66" y="37" width="34" height="5" rx="2.5"/>
    <rect class="fill-ink" x="66" y="64" width="44" height="7" rx="3.5"/><rect class="fill-muted" x="66" y="75" width="40" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'Two identical dots in the same hue, told apart by a check mark in one and a cross in the other',

  controls: {
    vision: choice({ label: 'Vision', options: { typical: 'Typical', deutan: 'Red–green weak', grey: 'Greyscale' }, value: 'deutan' }),
    second: toggle({ label: 'Add icons and labels', value: false }),
  },

  spot: {
    scene: 'A deploy dashboard, as one of your engineers sees it',
    broken: { vision: 'deutan', second: false },
    fixed: { vision: 'deutan', second: true },
    answer: 'Pass and fail differ only in hue, and so do the two chart lines; for red–green weak eyes they merge. A ✓ or ✕, a word and a dashed line carry the meaning without colour.',
  },

  demo(stage) {
    const W = 280, H = 120;
    const x = (i) => 10 + i * ((W - 90) / 6);
    const y = (v) => H - 10 - ((v - 20) / 65) * (H - 20);
    const line = (d) => d.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    stage.innerHTML = `
      <style>
        h3, h4, p, ul { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { --ok: oklch(63% 0.17 148); --bad: oklch(61% 0.2 27); display: grid; gap: var(--space-4);
                grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: start; transition: filter var(--dur-3); }
        .wrap.deutan { --ok: oklch(68% 0.09 95); --bad: oklch(60% 0.1 85); }
        .wrap.grey { filter: grayscale(1); }
        .box { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .box h3 { font: 650 var(--step-0) / 1.2 var(--font-display); display: flex; justify-content: space-between; align-items: baseline; }
        .box h3 small { font: 500 var(--step--1) var(--font-ui); color: var(--ink-muted); }
        .dep { display: grid; grid-template-columns: auto 1fr auto; gap: var(--space-3); align-items: center; padding-block: 6px; border-block-start: 1px solid var(--line); }
        .dep:first-child { border: 0; }
        .dep b { font: 600 var(--step--1) / 1.2 var(--font-mono); }
        .dep small { display: block; color: var(--ink-muted); font-size: var(--step--2); }
        .dot { inline-size: 22px; block-size: 22px; border-radius: 99px; display: grid; place-items: center; }
        .dot svg { inline-size: 14px; block-size: 14px; fill: none; stroke: var(--surface); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;
                   opacity: 0; scale: .5; transition: opacity var(--dur-2), scale var(--dur-3) var(--ease-spring); }
        .ok .dot { background: var(--ok); } .fail .dot { background: var(--bad); }
        .word { font: 600 var(--step--2) / 1 var(--font-ui); padding: 4px 8px; border-radius: 99px; opacity: 0; transition: opacity var(--dur-2); }
        .ok .word { color: var(--ok); box-shadow: inset 0 0 0 1px var(--ok); } .fail .word { color: var(--bad); box-shadow: inset 0 0 0 1.5px var(--bad); }
        .two .dot svg, .two .word { opacity: 1; scale: 1; }
        .chart svg { inline-size: 100%; block-size: auto; overflow: visible; }
        .chart path { fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .chart .p50 { stroke: var(--ok); } .chart .p99 { stroke: var(--bad); }
        .two .chart .p99 { stroke-dasharray: 6 5; }
        .chart .grid { stroke: var(--line); stroke-width: 1; }
        .chart text { font: 600 11px var(--font-ui); opacity: 0; transition: opacity var(--dur-2); }
        .chart .t50 { fill: var(--ok); } .chart .t99 { fill: var(--bad); }
        .two .chart text { opacity: 1; }
        .legend { display: flex; gap: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); }
        .legend span { display: flex; align-items: center; gap: 6px; }
        .legend i { inline-size: 16px; block-size: 3px; border-radius: 2px; }
        .legend .l50 i { background: var(--ok); } .legend .l99 i { background: var(--bad); }
        .two .legend { display: none; }
        .caption { margin-block-start: var(--space-4); }
        .sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      </style>
      <div class="wrap" aria-hidden="true">
        <section class="box surface">
          <h3>Deploys <small>Today</small></h3>
          <ul>${DEPLOYS.map(([n, meta, st]) => `<li class="dep ${st}"><span class="dot">${st === 'ok'
            ? '<svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7"/></svg>'
            : '<svg viewBox="0 0 16 16"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg>'}</span><span><b>${n}</b><small>${meta}</small></span>
            <span class="word">${st === 'ok' ? 'Passed' : 'Failed'}</span></li>`).join('')}</ul>
        </section>
        <section class="box surface chart">
          <h3>Response time <small>ms, last 7 days</small></h3>
          <svg viewBox="0 0 ${W} ${H}">
            ${[30, 50, 70].map((v) => `<path class="grid" d="M10 ${y(v)} H${x(6)}"/>`).join('')}
            <path class="p50" d="${line(P50)}"/><path class="p99" d="${line(P99)}"/>
            <text class="t50" x="${x(6) + 8}" y="${y(P50[6]) + 4}">Median</text>
            <text class="t99" x="${x(6) + 8}" y="${y(P99[6]) + 4}">Slowest 1%</text>
          </svg>
          <div class="legend"><span class="l50"><i></i>Median</span><span class="l99"><i></i>Slowest 1%</span></div>
        </section>
      </div>
      <p class="sr"></p>
      <p class="caption" aria-live="polite"></p>`;
    const wrap = stage.querySelector('.wrap');
    const sr = stage.querySelector('.sr');
    const caption = stage.querySelector('.caption');

    return (s) => {
      wrap.classList.toggle('deutan', s.vision === 'deutan');
      wrap.classList.toggle('grey', s.vision === 'grey');
      wrap.classList.toggle('two', s.second);
      // The visual is aria-hidden; this is what it says to someone who can't see it, and it says as much as the pixels do.
      sr.textContent = s.second
        ? `Deploys: ${DEPLOYS.map(([n, , st]) => `${n} ${st === 'ok' ? 'passed' : 'failed'}`).join(', ')}. Chart: the dashed line, labelled Slowest 1%, sits above the solid Median line.`
        : `Deploys: ${DEPLOYS.map(([n]) => n).join(', ')}, each with a status dot told apart by hue alone. Chart: two solid lines, also told apart by hue alone.`;
      caption.textContent = s.second
        ? 'Two failed deploys, and the dashed line is the slow one. It reads the same in any vision, in print and on a washed-out projector.'
        : s.vision === 'typical'
          ? 'Easy, if you see red and green. Now switch to red–green weak vision, which about 1 in 12 men have.'
          : 'Which deploys failed? Which line is the slow one? With colour as the only signal, you have to guess.';
    };
  },
});
