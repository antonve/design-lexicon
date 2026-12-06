import { term, choice, toggle } from '../kit/term.js';

const PARTS = [
  ['tab', 'Selected tab'],
  ['switch', 'Switch and its state'],
  ['save', 'Primary button'],
  ['card', 'Card edge'],
  ['focus', 'Focus ring'],
  ['link', 'Link'],
];

export default term({
  hook: 'The OS repaints your UI with six crayons. Anything drawn with fills and shadows vanishes',
  explain: [
    'Windows contrast themes (and `forced-colors` in browsers) replace every colour you chose with a small system palette: background, text, link, button, highlight and disabled. Background colours, gradients and box shadows are removed (`url()` images stay); borders, outlines and text survive.',
    'So a button that is only a coloured rectangle becomes floating text, a switch drawn with two fills disappears, and a selected tab looks like the others. The cheap fix: give those shapes a `transparent` border or outline. It’s invisible normally, and the system paints it in when forced colours are on.',
  ],
  why: 'Many people with low vision, migraines or light sensitivity run a Windows contrast theme, often yellow or white on black. Draw controls only with fills and shadows and they see loose words, with no clue what’s clickable or on.',
  rules: [
    'Give buttons, inputs and cards a border, even if it’s `1px solid transparent`.',
    'Draw focus rings with `outline`, not `box-shadow`; shadows are removed.',
    'Show state with shape too (a border, an underline, a checkmark), not only a fill.',
    'Use system colours such as `CanvasText` and `Highlight` inside `@media (forced-colors: active)`.',
  ],
  related: ['contrast-ratio-wcag-aa', 'colour-never-the-only-signal', 'focus-rings', 'border-vs-shadow-separation', 'dark-mode-parity'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hc { transition: translate .5s var(--ease-out); }
      :host(:hover) .hc, :host(:focus-within) .hc { translate: -8px 0; }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="14" width="140" height="72" rx="8" stroke-width="1"/>
    <rect class="fill-accent" x="22" y="56" width="40" height="16" rx="5"/>
    <rect class="fill-accent-soft" x="22" y="28" width="40" height="18" rx="5"/>
    <g class="hc">
      <path d="M88 14 H142 a8 8 0 0 1 8 8 V78 a8 8 0 0 1 -8 8 H88 Z" fill="oklch(0% 0 0)"/>
      <rect x="98" y="28" width="40" height="18" rx="5" fill="none" stroke="oklch(100% 0 0)" stroke-width="2"/>
      <rect x="98" y="56" width="40" height="16" rx="5" fill="none" stroke="oklch(93% 0.19 105)" stroke-width="2.5"/>
      <path d="M88 14 V86" stroke="oklch(100% 0 0)" stroke-width="1.5" stroke-dasharray="3 3"/>
    </g>
  </svg>`,
  thumbAlt: 'One panel, split down the middle: filled soft buttons on the left become bright outlines on black on the right',

  controls: {
    mode: choice({ label: 'Display', options: { normal: 'Default theme', forced: 'Forced colours' }, value: 'forced' }),
    fix: toggle({ label: 'Transparent borders', value: false }),
  },

  spot: {
    scene: 'A settings card, as one of your users sees it on Windows',
    broken: { mode: 'forced', fix: false },
    fixed: { mode: 'forced', fix: true },
    answer: 'The contrast theme strips fills and shadows, so the button, switch and selected tab vanish. Transparent borders and outlines are invisible normally and get painted in here.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); align-items: start; }
        /* A simulation: readers who really use forced colours should still see what it simulates. */
        .screen { forced-color-adjust: none; padding: var(--space-5) var(--space-4); border-radius: var(--radius-4); background: var(--surface-2); transition: background-color var(--dur-3); }
        .ui { --bw: 0px; --edge: transparent; }
        .ui.fix { --bw: 1.5px; }
        .card { max-inline-size: 340px; margin-inline: auto; padding: var(--space-4); display: grid; gap: var(--space-4); border-radius: var(--radius-3);
                background: var(--surface-raised); box-shadow: var(--shadow-2); border: var(--bw) solid var(--edge); }
        .card h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .tabs { display: flex; gap: 4px; padding: 4px; border-radius: var(--radius-2); background: var(--surface-2); }
        .tab { flex: 1; padding: 6px 4px; border-radius: 6px; text-align: center; font: 600 var(--step--1) / 1.3 var(--font-ui); color: var(--ink-muted);
               border: var(--bw) solid transparent; }
        .tab.sel { background: var(--surface-raised); color: var(--ink); box-shadow: var(--shadow-1); border-color: var(--edge); }
        .set { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); font-size: var(--step--1); }
        .sw { flex: none; position: relative; inline-size: 44px; block-size: 26px; border-radius: 99px; background: var(--accent); border: var(--bw) solid var(--edge); }
        .sw i { position: absolute; inset-block-start: 3px; inset-inline-end: 3px; inline-size: 18px; block-size: 18px; border-radius: 99px; background: var(--surface-raised);
                box-shadow: var(--shadow-1); border: var(--bw) solid var(--edge); }
        .in { block-size: 40px; display: flex; align-items: center; padding-inline: var(--space-3); border-radius: var(--radius-2); background: var(--surface-2);
              font-size: var(--step--1); box-shadow: 0 0 0 2px var(--surface-raised), 0 0 0 4px var(--focus); outline: var(--bw) solid var(--edge); outline-offset: 3px; }
        .in::after { content: ""; inline-size: 1.5px; block-size: 1.1em; margin-inline-start: 1px; background: var(--ink); }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .lnk { color: var(--accent-ink); font-size: var(--step--1); text-decoration: underline; text-underline-offset: 3px; }
        .save { padding: 8px var(--space-5); border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; border: var(--bw) solid var(--edge); }

        /* Forced colours, simulated the way the browser does it: every fill becomes Canvas, every shadow goes,
           text and borders become CanvasText, links become LinkText. */
        .screen.forced { background: oklch(0% 0 0); }
        .forced .ui { --Canvas: oklch(0% 0 0); --CanvasText: oklch(100% 0 0); --LinkText: oklch(93% 0.19 105); --Highlight: oklch(86% 0.14 200); --edge: var(--CanvasText); }
        .forced .ui, .forced .ui * { background-color: var(--Canvas); color: var(--CanvasText); box-shadow: none; }
        .forced .ui .lnk { color: var(--LinkText); }
        .forced .ui .in::after { background: var(--CanvasText); }
        .forced .ui .in { outline-color: var(--Highlight); }
        .forced .ui.fix .sw i { background-color: var(--CanvasText); }

        .side { display: grid; gap: var(--space-3); }
        .side h4 { font: var(--text-label); color: var(--ink-muted); }
        .side li { display: grid; grid-template-columns: 22px 1fr; gap: var(--space-2); align-items: center; font-size: var(--step--1); padding-block: 2px; }
        .side li i { inline-size: 22px; block-size: 22px; display: grid; place-items: center; border-radius: 99px; font: 700 12px / 1 var(--font-ui); font-style: normal; }
        .side li.ok i { background: color-mix(in oklch, var(--success) 18%, transparent); color: var(--success); }
        .side li.no { color: var(--ink-muted); text-decoration: line-through; text-decoration-color: var(--danger); }
        .side li.no i { background: color-mix(in oklch, var(--danger) 18%, transparent); color: var(--danger); }
        .score { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .caption { text-align: start; }
      </style>
      <div class="wrap">
        <div class="screen" aria-hidden="true">
          <div class="ui">
            <div class="card">
              <h3>Notifications</h3>
              <div class="tabs"><span class="tab">General</span><span class="tab sel">Alerts</span><span class="tab">Privacy</span></div>
              <div class="set"><span>Email me when someone replies</span><span class="sw"><i></i></span></div>
              <div class="in">ana@studio.io</div>
              <div class="foot"><span class="lnk">Privacy policy</span><span class="save">Save</span></div>
            </div>
          </div>
        </div>
        <div class="side">
          <h4>Still recognisable</h4>
          <span class="score"></span>
          <ul></ul>
          <p class="caption"></p>
        </div>
      </div>`;
    const screen = stage.querySelector('.screen');
    const ui = stage.querySelector('.ui');
    const list = stage.querySelector('.side ul');
    const score = stage.querySelector('.score');
    const caption = stage.querySelector('.caption');

    return (s) => {
      const forced = s.mode === 'forced';
      screen.classList.toggle('forced', forced);
      ui.classList.toggle('fix', s.fix);
      // What survives: everything in the default theme; in forced colours, only what has a border, outline or is a link.
      const ok = (k) => !forced || k === 'link' || s.fix;
      const n = PARTS.filter(([k]) => ok(k)).length;
      score.textContent = `${n} of ${PARTS.length}`;
      list.innerHTML = PARTS.map(([k, label]) => `<li class="${ok(k) ? 'ok' : 'no'}"><i aria-hidden="true">${ok(k) ? '✓' : '✕'}</i>${label}</li>`).join('');
      caption.textContent = !forced
        ? (s.fix ? 'The transparent borders are already there. You can’t see them, which is the point.' : 'Everything here is drawn with fills and shadows. Switch to forced colours.')
        : s.fix
          ? 'Same CSS plus a few transparent borders and one system colour. The system paints the borders in, and the shapes come back.'
          : 'Fills and shadows are gone. The button is loose text, the switch has vanished, and nothing says which tab is selected.';
    };
  },
});
