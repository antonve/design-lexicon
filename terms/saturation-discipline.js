import { term, range } from '../kit/term.js';

const MAX = 0.16; // chroma at 100%
// Large surfaces, each with its own hue so turning chroma up produces the classic rainbow dashboard.
const SURFACES = [['top', 250], ['side', 300], ['k1', 150], ['k2', 70], ['k3', 200], ['b1', 20], ['b2', 120], ['b3', 270], ['b4', 175]];

export default term({
  hook: 'Spend saturation like money: big surfaces get almost none, signals get the rest',
  explain: [
    'Saturation (chroma in OKLCH) is how intense a colour is. Saturation discipline means keeping large areas like backgrounds, sidebars and cards close to neutral, and saving strong colour for small things that carry meaning: the error, the primary button, the live indicator.',
    'The eye goes to saturated colour first. If everything is saturated, attention has nowhere to go and every colour loses its meaning.',
  ],
  why: 'A dashboard where every card has its own bright colour looks lively in a screenshot and exhausting by lunch, and when something actually breaks the red alert is one bright colour among eight. Monitoring tools, banking apps and code editors stay mostly grey for exactly this reason: so that red still means red.',
  rules: [
    'Keep surfaces under about 0.03 OKLCH chroma; tints, not colours.',
    'Reserve chroma above ~0.12 for small, meaningful elements.',
    'Give each saturated colour one job (danger, success, action) and never decorate with it.',
    'If two things compete for attention, desaturate the less important one.',
  ],
  related: ['accent-colour-60-30-10-rule', 'tinted-neutrals', 'visual-hierarchy', 'von-restorff-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .t { transition: fill .5s var(--ease-out); }
      :host(:hover) .t, :host(:focus-within) .t { fill: var(--block); }
      .alert { transform-box: fill-box; transform-origin: center; transition: transform .45s var(--ease-spring); }
      :host(:hover) .alert, :host(:focus-within) .alert { transform: scale(1.15); }
    </style>
    <rect class="t" x="10" y="10" width="140" height="14" rx="4" style="fill:light-dark(oklch(91% 0.03 250), oklch(34% 0.03 250))"/>
    <rect class="t" x="10" y="30" width="44" height="28" rx="5" style="fill:light-dark(oklch(92% 0.03 150), oklch(34% 0.03 150))"/>
    <rect class="t" x="58" y="30" width="44" height="28" rx="5" style="fill:light-dark(oklch(92% 0.03 70), oklch(34% 0.03 70))"/>
    <rect class="t" x="106" y="30" width="44" height="28" rx="5" style="fill:light-dark(oklch(92% 0.03 300), oklch(34% 0.03 300))"/>
    <rect class="t" x="10" y="64" width="140" height="26" rx="5" style="fill:light-dark(oklch(93% 0.025 200), oklch(33% 0.025 200))"/>
    <rect class="alert" x="104" y="70" width="38" height="14" rx="7" style="fill:oklch(60% 0.22 27)"/>
  </svg>`,
  thumbAlt: 'A dashboard of very faintly tinted panels in many hues, with one small vivid red pill',

  controls: {
    chroma: range({ label: 'Surface saturation', min: 0, max: 100, step: 5, value: 10, unit: '%' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .dash { --t: background-color var(--dur-3) var(--ease-out);
                display: grid; grid-template-columns: minmax(70px, 22%) 1fr; grid-template-rows: auto 1fr; border-radius: var(--radius-3); overflow: hidden;
                background: light-dark(oklch(98% 0.004 270), oklch(18% 0.01 270)); color: var(--ink); box-shadow: var(--shadow-2), inset 0 0 0 1px var(--line); }
        .dash * { transition: var(--t); }
        [data-s] { background: light-dark(oklch(var(--L) var(--c) var(--hh)), oklch(var(--D) var(--c) var(--hh))); }
        .top { grid-column: 1 / -1; --L: 93%; --D: 27%; display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); font-weight: 650; }
        .top i { inline-size: 18px; block-size: 18px; border-radius: 6px; background: var(--ink); opacity: .8; }
        .side { --L: 95.5%; --D: 22%; padding: var(--space-3) var(--space-2); display: grid; gap: 2px; align-content: start; }
        .side span { font-size: var(--step--1); padding: 6px 10px; border-radius: var(--radius-2); color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .side span:first-child { color: var(--ink); font-weight: 650; background: light-dark(oklch(0% 0 0 / .06), oklch(100% 0 0 / .07)); }
        @container (max-width: 480px) {
          .dash { grid-template-columns: 52px 1fr; }
          .side span { font-size: 0; block-size: 30px; }
          .side span::before { content: ''; display: block; inline-size: 14px; block-size: 14px; margin: 2px auto; border-radius: 4px; background: currentColor; opacity: .5; }
        }
        .main { padding: var(--space-4); display: grid; gap: var(--space-3); min-inline-size: 0; }
        .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: var(--space-3); }
        .kpi { --L: 96%; --D: 25%; border-radius: var(--radius-2); padding: var(--space-3); display: grid; gap: 2px; }
        .kpi small { font-size: var(--step--2); color: var(--ink-muted); }
        .kpi b { font: 650 var(--step-2) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .chart { display: flex; align-items: end; gap: 8px; block-size: 64px; padding-inline: 2px; }
        .chart i { flex: 1; border-radius: 4px 4px 2px 2px; --L: 84%; --D: 40%; }
        .alert { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border-radius: var(--radius-2);
                 background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .alert strong { font-size: var(--step--1); flex: 1 1 12ch; }
        .badge { font: var(--text-label); padding: 4px 10px; border-radius: 99px; background: oklch(58% 0.22 27); color: oklch(99% 0 0); }
        .cta { font: 650 var(--step--1) var(--font-ui); padding: 8px 14px; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); }
        .read { display: flex; justify-content: center; gap: var(--space-2); align-items: baseline; margin-block-start: var(--space-4); }
        .read b { font: 650 var(--step-1) var(--font-mono); font-variant-numeric: tabular-nums; }
        .caption { margin-block-start: var(--space-2); }
      </style>
      <div class="dash" role="img" aria-label="Operations dashboard with tinted panels and one red outage alert">
        <div class="top" data-s="top"><i></i>Ops</div>
        <nav class="side" data-s="side"><span>Home</span><span>Services</span><span>Incidents</span><span>On-call</span></nav>
        <div class="main">
          <div class="kpis">
            <div class="kpi" data-s="k1"><small>Uptime</small><b>99.2%</b></div>
            <div class="kpi" data-s="k2"><small>Latency</small><b>184ms</b></div>
            <div class="kpi" data-s="k3"><small>Requests</small><b>2.1M</b></div>
          </div>
          <div class="chart"><i data-s="b1" style="block-size:55%"></i><i data-s="b2" style="block-size:80%"></i><i data-s="b3" style="block-size:62%"></i><i data-s="b4" style="block-size:90%"></i><i data-s="b1" style="block-size:48%"></i><i data-s="b2" style="block-size:70%"></i><i data-s="b3" style="block-size:58%"></i></div>
          <div class="alert"><span class="badge">Down</span><strong>Payments API is failing</strong><span class="cta">Investigate</span></div>
        </div>
      </div>
      <div class="read"><span class="muted">Surface chroma</span><b></b></div>
      <p class="caption"></p>`;
    const dash = stage.querySelector('.dash');
    const read = stage.querySelector('.read b');
    const caption = stage.querySelector('.caption');
    const hue = Object.fromEntries(SURFACES);
    for (const el of dash.querySelectorAll('[data-s]')) el.style.setProperty('--hh', hue[el.dataset.s]);

    return (s) => {
      const c = (s.chroma / 100) * MAX;
      dash.style.setProperty('--c', c.toFixed(3));
      read.textContent = c.toFixed(3);
      caption.textContent = c <= 0.03
        ? 'Tints, not colours. The red badge and the one button are the only saturated things on screen, so your eye goes straight to the outage.'
        : c <= 0.08
          ? 'The panels are starting to compete. The alert is still there, but it has to share your attention.'
          : 'Every panel is shouting in its own colour. Find the outage: it is one bright thing among nine.';
    };
  },
});
