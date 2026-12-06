import { term, choice, action } from '../kit/term.js';

const MAX = 600;
const ITEMS = [
  { k: 'switch', name: 'Switch thumb', note: 'travels 20px', token: '--dur-1', ms: 120 },
  { k: 'tip', name: 'Tooltip', note: 'fades in place', token: '--dur-2', ms: 200 },
  { k: 'menu', name: 'Dropdown menu', note: 'unfolds 60px', token: '--dur-3', ms: 320 },
  { k: 'sheet', name: 'Bottom sheet', note: 'crosses the screen', token: '--dur-4', ms: 500 },
];
const FLAT = 300;

export default term({
  hook: 'Small things move fast, big things take their time: four durations cover almost everything',
  explain: [
    'A duration scale is a short list of named timings, like `--dur-1: 120ms` up to `--dur-4: 500ms`, used the way a spacing scale is. Each animation picks the step that matches how far and how big the thing moving is.',
    'A switch thumb that travels 20px needs about 100ms. A sheet that crosses the whole screen needs about 500ms. Give them the same number and one will feel sticky while the other feels rushed.',
  ],
  why: 'Feedback under about 100ms feels fast; big moves that take their time feel calm. A scale keeps that true across a team, so nobody picks 350ms because it felt right that afternoon. Material and iOS both publish one.',
  rules: [
    'Keep direct feedback (press, toggle, hover) at 100–150ms.',
    'Give small pop-ups and menus 200–300ms.',
    'Cap full-screen moves at 400–500ms; beyond that users wait on you.',
    'Make exits about 20–30% shorter than the matching entrance.',
    'Pick durations from 4–5 named tokens, never ad-hoc numbers.',
  ],
  related: ['easing-curves', 'enter-exit-choreography', 'doherty-threshold', 'design-tokens', 'stagger'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bar { transform-box: fill-box; transform-origin: left; transition: transform .6s var(--ease-out); }
      :host(:hover) .bar { transform: scaleX(.15); }
    </style>
    <path class="stroke-muted" stroke-width="1.5" d="M50 10V92"/>
    <circle class="fill-accent" cx="22" cy="20" r="5"/>
    <rect class="fill-accent" x="15" y="38" width="14" height="10" rx="3"/>
    <rect class="fill-accent" x="13" y="56" width="18" height="15" rx="3"/>
    <rect class="fill-accent" x="10" y="76" width="24" height="18" rx="3"/>
    <rect class="bar fill-ink" x="50" y="16" width="16" height="8" rx="4"/>
    <rect class="bar fill-ink" x="50" y="39" width="36" height="8" rx="4"/>
    <rect class="bar fill-ink" x="50" y="60" width="62" height="8" rx="4"/>
    <rect class="bar fill-ink" x="50" y="81" width="98" height="8" rx="4"/>
  </svg>`,
  thumbAlt: 'Four shapes from tiny to large, each with a bar beside it; the bigger the shape, the longer its bar',

  controls: {
    mode: choice({ label: 'Durations', options: { scaled: 'Scaled to size', flat: `Everything ${FLAT}ms` }, value: 'scaled' }),
    replay: action({ label: 'Replay' }),
  },

  spot: {
    scene: 'Four animations from the same app, side by side',
    broken: { mode: 'flat' },
    answer: 'A 20px switch and a full-screen sheet share one 300ms timing, so the switch feels sticky and the sheet rushed. Scale durations to distance: about 120ms for small moves, up to 500ms for big ones.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .rows { display: grid; gap: var(--space-3); }
        .drow { display: grid; grid-template-columns: 112px 1fr; gap: var(--space-4); align-items: center; padding: var(--space-3); }
        @container (min-width: 560px) { .drow { grid-template-columns: 150px 1fr; } }
        .cell { position: relative; block-size: 76px; border-radius: var(--radius-2); background: var(--surface-2); overflow: clip; display: grid; place-items: center; }
        .info { display: grid; gap: 6px; min-inline-size: 0; }
        .name { display: flex; flex-wrap: wrap; gap: 2px var(--space-2); align-items: baseline; }
        .name b { font-weight: 650; }
        .name span { font-size: var(--step--1); color: var(--ink-muted); }
        .ms { font: 600 var(--step--1)/1.3 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; display: flex; flex-wrap: wrap; gap: 0 var(--space-2); }
        .ms span { color: var(--ink-muted); font-weight: 500; white-space: nowrap; }
        .bar { position: relative; block-size: 10px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .bar i { position: absolute; inset-block: 0; left: 0; border-radius: inherit; background: var(--accent); transform-origin: left; }
        .ruler { display: grid; grid-template-columns: 112px 1fr; gap: var(--space-4); padding-inline: var(--space-3); }
        @container (min-width: 560px) { .ruler { grid-template-columns: 150px 1fr; } }
        .ticks { position: relative; block-size: 18px; font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); }
        .ticks span { position: absolute; translate: -50% 0; }
        .ticks span:first-child { translate: 0; } .ticks span:last-child { translate: -100% 0; }
        .slow { position: absolute; inset-block: 0 -2px; left: calc(500 / ${MAX} * 100%); right: 0; border-radius: 4px;
                background: repeating-linear-gradient(135deg, color-mix(in oklch, var(--danger) 18%, transparent) 0 4px, transparent 4px 8px); }
        /* the four little UIs */
        .sw { inline-size: 44px; block-size: 26px; border-radius: 99px; background: var(--accent); position: relative; }
        .sw i { position: absolute; top: 3px; left: 3px; inline-size: 20px; block-size: 20px; border-radius: 99px; background: var(--surface-raised); box-shadow: var(--shadow-1); translate: 18px 0; }
        .tipwrap { display: grid; justify-items: center; gap: 4px; }
        .tipwrap .tip { padding: 3px 8px; border-radius: var(--radius-1); background: var(--ink); color: var(--bg); font: var(--text-label); white-space: nowrap; }
        .tipwrap .dot { inline-size: 22px; block-size: 22px; border-radius: 99px; background: var(--block); }
        .menu { position: absolute; top: 8px; left: 12px; right: 12px; display: grid; gap: 4px; }
        .menu .field { block-size: 18px; border-radius: 5px; background: var(--surface-raised); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .menu .list { display: grid; gap: 5px; padding: 6px; border-radius: 6px; background: var(--surface-raised); box-shadow: var(--shadow-2); transform-origin: top; }
        .menu .list i { block-size: 5px; border-radius: 9px; background: var(--block); }
        .menu .list i:first-child { background: var(--accent); }
        .sheet { position: absolute; inset: auto 8px 0; block-size: 62px; border-radius: 10px 10px 0 0; background: var(--surface-raised); box-shadow: var(--shadow-3); padding: 8px; display: grid; gap: 5px; align-content: start; }
        .sheet::before { content: ''; justify-self: center; inline-size: 22px; block-size: 3px; border-radius: 9px; background: var(--line-strong); }
        .sheet i { block-size: 6px; border-radius: 9px; background: var(--block); }
        p.cap { text-align: start; margin-block-start: var(--space-4); }
      </style>
      <div class="ruler" aria-hidden="true"><span></span><div class="ticks"><i class="slow"></i>
        <span style="left:0">0</span><span style="left:${(300 / MAX) * 100}%">300</span><span style="left:100%">600ms</span></div></div>
      <div class="rows"></div>
      <p class="caption cap"></p>`;
    const rows = stage.querySelector('.rows');
    const UI = {
      switch: '<div class="sw"><i></i></div>',
      tip: '<div class="tipwrap"><span class="tip">Copy link</span><i class="dot"></i></div>',
      menu: '<div class="menu"><i class="field"></i><div class="list"><i></i><i></i><i></i></div></div>',
      sheet: '<div class="sheet"><i></i><i style="inline-size:70%"></i></div>',
    };
    rows.innerHTML = ITEMS.map((it) => `
      <div class="drow surface" data-k="${it.k}">
        <div class="cell" aria-hidden="true">${UI[it.k]}</div>
        <div class="info">
          <div class="name"><b>${it.name}</b><span>${it.note}</span></div>
          <span class="ms"></span>
          <div class="bar"><i></i></div>
        </div>
      </div>`).join('');
    const cap = stage.querySelector('.cap');
    const motion = {
      switch: ['.sw i', [{ translate: '0 0' }, { translate: '18px 0' }]],
      tip: ['.tip', [{ opacity: 0, transform: 'translateY(4px) scale(.92)' }, { opacity: 1, transform: 'none' }]],
      menu: ['.list', [{ opacity: 0, transform: 'scaleY(.4)' }, { opacity: 1, transform: 'none' }]],
      sheet: ['.sheet', [{ transform: 'translateY(100%)' }, { transform: 'none' }]],
    };

    const play = (mode) => {
      for (const row of rows.children) {
        const it = ITEMS.find((i) => i.k === row.dataset.k);
        const ms = mode === 'flat' ? FLAT : it.ms;
        row.querySelector('.ms').innerHTML = mode === 'flat' ? `${ms}ms` : `${ms}ms <span>var(${it.token})</span>`;
        const bar = row.querySelector('.bar i');
        bar.style.inlineSize = `${(ms / MAX) * 100}%`;
        if (kit.reducedMotion) continue;
        const [sel, frames] = motion[it.k];
        row.querySelector(sel).animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: ms, easing: 'linear', fill: 'backwards' });
      }
    };

    return (s, changed) => {
      play(s.mode);
      cap.textContent = kit.reducedMotion && changed
        ? 'Reduce motion is on, so nothing moves. Switch it off below to feel the timings.'
        : s.mode === 'flat'
          ? `Everything at ${FLAT}ms: the switch feels sticky and the sheet feels rushed. One number cannot fit both.`
          : 'Scaled: the switch is done before the sheet is halfway, yet each one feels equally quick. Press Replay and watch the bars.';
    };
  },
});
