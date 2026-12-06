import { term, choice } from '../kit/term.js';

// [plan, raw price, raw unit, yearly total, the sum a reader would do]
const PLANS = [
  ['Monthly', '$12', 'per month', 144, '12 × 12 = 144'],
  ['Quarterly', '$33', 'every 3 months', 132, '33 × 4 = 132'],
  ['Yearly', '$129', 'once a year', 129, '129 is already yearly'],
];
const THOUGHTS = [...PLANS.map((p) => p[4]), 'Which was smallest again?'];

export default term({
  hook: 'Every sum you make people do in their head is a tax on the decision',
  explain: [
    'Cognitive load is the mental effort an interface demands. Working memory is tiny, about four things at once, so every conversion, comparison and “remember this for later” competes with the actual decision.',
    'Some load is the task itself (choosing a plan). The rest is load the interface adds: mental arithmetic, jargon, inconsistent units, clutter. Your job is to remove the second kind, not the first.',
  ],
  why: 'Overloaded people slow down, make mistakes or put the decision off, which in a checkout means they leave. That is why good pricing pages put every plan in the same unit and say “Save $15” outright instead of letting you work it out.',
  rules: [
    'Show everything in one unit; do the conversion for people.',
    'Never make people remember something from one screen on the next.',
    'Keep to about 4 things someone must hold in mind at once.',
    'Cut decoration and options that do not serve the current decision.',
  ],
  related: ['millers-law', 'hicks-law', 'recognition-over-recall', 'progressive-disclosure', 'sensible-defaults'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .needle { transform-origin: 80px 78px; transform: rotate(52deg); transition: transform .6s var(--ease-out); }
      :host(:hover) .needle, :host(:focus-within) .needle { transform: rotate(-52deg); }
    </style>
    <path class="stroke-muted" d="M24 78 A56 56 0 0 1 136 78" stroke-width="12" stroke-linecap="round"/>
    <path class="stroke-accent" d="M112 32 A56 56 0 0 1 136 78" stroke-width="12" stroke-linecap="round"/>
    <g class="fill-muted"><rect x="44" y="50" width="12" height="12" rx="3"/><rect x="60" y="42" width="12" height="12" rx="3"/>
      <rect x="88" y="42" width="12" height="12" rx="3"/><rect x="104" y="50" width="12" height="12" rx="3"/><rect x="74" y="56" width="12" height="12" rx="3"/></g>
    <g class="needle"><path class="stroke-ink" d="M80 78 V34" stroke-width="4" stroke-linecap="round"/></g>
    <circle class="fill-ink" cx="80" cy="78" r="7"/>
  </svg>`,
  thumbAlt: 'A semicircular gauge with its needle pinned in the highlighted end, small boxes crowding the space above it',

  controls: {
    math: choice({ label: 'Who does the math', options: { you: 'You', page: 'The page' }, value: 'you' }),
  },

  demo(stage) {
    const cheapest = Math.min(...PLANS.map((p) => p[3]));
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 640px; margin-inline: auto; }
        .q { font: 600 var(--step-1) / 1.25 var(--font-display); text-align: center; text-wrap: balance; }
        .plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }
        .plan { position: relative; display: grid; gap: 2px; align-content: start; padding: var(--space-4) var(--space-3) var(--space-3);
                text-align: center; transition: box-shadow var(--dur-3), background var(--dur-3); }
        .plan h3 { font: var(--text-label); color: var(--ink-muted); }
        .price { font: 700 var(--step-2) / 1.1 var(--font-ui); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .unit { font-size: var(--step--1); color: var(--ink-muted); line-height: 1.3; }
        .tag { position: absolute; inset-block-start: -10px; inset-inline: 0; margin-inline: auto; inline-size: max-content; padding: 1px 8px; border-radius: 99px;
               background: var(--accent); color: var(--on-accent); font: var(--text-label); font-size: var(--step--2);
               opacity: 0; translate: 0 4px; transition: opacity var(--dur-3), translate var(--dur-3) var(--ease-out); }
        .page .plan.best { box-shadow: inset 0 0 0 2px var(--accent); background: var(--accent-tint); }
        .page .plan.best .tag { opacity: 1; translate: 0 0; }
        .head { display: grid; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-4); background: var(--surface-2); }
        .head-top { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .head-top b { font: var(--text-label); text-transform: uppercase; letter-spacing: .06em; color: var(--ink-muted); }
        .gauge { display: flex; align-items: center; gap: var(--space-2); font: var(--text-label); font-variant-numeric: tabular-nums; }
        .pips { display: flex; gap: 3px; }
        .pips i { inline-size: 14px; block-size: 6px; border-radius: 99px; background: var(--line-strong); transition: background var(--dur-3); }
        .pips i.on { background: var(--danger); }
        .slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 136px), 1fr)); gap: var(--space-2); }
        .slot { min-block-size: 40px; display: grid; place-items: center; padding: var(--space-2); border-radius: var(--radius-2);
                border: 1.5px dashed var(--line-strong); font: 500 var(--step--1) / 1.25 var(--font-mono); text-align: center; color: var(--ink); }
        .slot span { transition: opacity var(--dur-3), scale var(--dur-3) var(--ease-out); }
        .slot.full { border-style: solid; border-color: color-mix(in oklch, var(--danger) 50%, transparent); background: color-mix(in oklch, var(--danger) 9%, var(--surface)); }
        .slot:not(.full) span { opacity: 0; scale: .8; }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; }
      </style>
      <div class="wrap">
        <p class="q">Which plan is cheapest over a year?</p>
        <ul class="plans">${PLANS.map(([name, , , yearly]) => `
          <li class="plan surface${yearly === cheapest ? ' best' : ''}"><span class="tag">Save $${PLANS[0][3] - cheapest}</span>
            <h3>${name}</h3><span class="price"></span><span class="unit"></span></li>`).join('')}</ul>
        <div class="head" role="group" aria-label="Your working memory">
          <div class="head-top"><b>In your head</b><span class="gauge"><span class="pips" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="used"></span></span></div>
          <div class="slots">${THOUGHTS.map((t) => `<div class="slot"><span>${t}</span></div>`).join('')}</div>
        </div>
        <p class="note"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap'), note = stage.querySelector('.note'), used = stage.querySelector('.used');
    const plans = [...stage.querySelectorAll('.plan')], slots = [...stage.querySelectorAll('.slot')], pips = [...stage.querySelectorAll('.pips i')];

    return (s) => {
      const you = s.math === 'you';
      wrap.classList.toggle('page', !you);
      plans.forEach((li, i) => {
        const [, raw, unit, yearly] = PLANS[i];
        li.querySelector('.price').textContent = you ? raw : `$${yearly}`;
        li.querySelector('.unit').textContent = you ? unit : 'a year';
      });
      slots.forEach((el) => el.classList.toggle('full', you));
      pips.forEach((el) => el.classList.toggle('on', you));
      const n = you ? THOUGHTS.length : 0;
      used.textContent = `${n} of ~4 slots`;
      note.textContent = you
        ? 'Three units, two multiplications, one comparison: working memory is full before you have even started deciding.'
        : 'Same plans, same prices, one unit. Nothing to hold in your head, so all of it goes into the decision.';
    };
  },
});
