import { term, choice } from '../kit/term.js';

// [plan, raw price, raw unit, yearly total, the sum a reader has to do]
const PLANS = [
  ['Monthly', '$12', 'per month', 144, '12 × 12'],
  ['Quarterly', '$33', 'every 3 months', 132, '33 × 4'],
  ['Yearly', '$129', 'once a year', 129, '129 × 1'],
];
const CHEAPEST = Math.min(...PLANS.map((p) => p[3]));

export default term({
  hook: 'Every sum you make people do in their head is a tax on the decision',
  explain: [
    'Cognitive load is the mental effort an interface demands. Working memory is tiny, about four things at once, so every conversion, comparison and “remember this for later” competes with the actual decision.',
    'Some load is the task itself (choosing a plan). The rest is load the interface adds: mental arithmetic, jargon, inconsistent units, clutter. Your job is to remove the second kind, not the first.',
  ],
  why: 'Good pricing pages put every plan in one unit and say “Save $15” outright. Make people do the sums and they slow down, pick wrong or put the decision off, which in a checkout means they leave.',
  rules: [
    'Show everything in one unit; do the conversion for people.',
    'Never make people remember something from one screen on the next.',
    'Keep to about 4 things someone must hold in mind at once.',
    'Cut decoration and options that do not serve the current decision.',
  ],
  related: ['millers-law', 'hicks-law', 'recognition-over-recall', 'progressive-disclosure', 'sensible-defaults'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .fall { transform-box: fill-box; transform-origin: center; transition: transform .6s var(--ease-out); }
      :host(:hover) .fall, :host(:focus-within) .fall { transform: translate(6px, 8px) rotate(38deg); }
    </style>
    <rect class="fill-surface stroke-muted" x="14" y="52" width="108" height="34" rx="8" stroke-width="2"/>
    <g class="fill-accent">
      <rect x="21" y="59" width="20" height="20" rx="4"/><rect x="46" y="59" width="20" height="20" rx="4"/>
      <rect x="71" y="59" width="20" height="20" rx="4"/><rect x="96" y="59" width="20" height="20" rx="4"/>
    </g>
    <g transform="rotate(24 134 32)"><rect class="fill-accent fall" x="124" y="22" width="20" height="20" rx="4" opacity=".75"/></g>
    <path class="stroke-muted" d="M112 20 q 6 -8 14 -6 M108 30 q 4 -4 9 -3" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  thumbAlt: 'A tray with four full slots; a fifth block tumbles off the edge because there is no room for it',

  controls: {
    math: choice({ label: 'Who does the math', options: { you: 'You', page: 'The page' }, value: 'you' }),
  },

  spot: {
    scene: 'A pricing page asks: which plan is cheapest over a year?',
    broken: { math: 'you' },
    fixed: { math: 'page' },
    answer: 'Each plan is priced in a different unit, so people have to multiply and compare in their heads. Show every plan per year and name the saving.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 640px; margin-inline: auto; }
        .q { font: 600 var(--step-1) / 1.25 var(--font-display); text-align: center; text-wrap: balance; }
        .plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }
        .plan { position: relative; inline-size: 100%; block-size: 100%; display: grid; gap: 2px; align-content: start;
                padding: var(--space-4) var(--space-3) var(--space-3); font: inherit; color: inherit; cursor: pointer;
                text-align: center; transition: box-shadow var(--dur-3), background var(--dur-3); }
        .plan:hover { background: var(--surface-2); }
        .plan[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--ink); }
        .total { font: 600 var(--step--1) / 1.3 var(--font-ui); color: var(--ink); font-variant-numeric: tabular-nums;
                 opacity: 0; transition: opacity var(--dur-3); }
        .picked .total { opacity: 1; }
        .plan h3 { font: var(--text-label); color: var(--ink-muted); }
        .price { font: 700 var(--step-2) / 1.1 var(--font-ui); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .unit { font-size: var(--step--1); color: var(--ink-muted); line-height: 1.3; }
        .tag { position: absolute; inset-block-start: -10px; inset-inline: 0; margin-inline: auto; inline-size: max-content; padding: 1px 8px; border-radius: 99px;
               background: var(--accent); color: var(--on-accent); font: var(--text-label); font-size: var(--step--2);
               opacity: 0; translate: 0 4px; transition: opacity var(--dur-3), translate var(--dur-3) var(--ease-out); }
        .page .plan.best, .picked .plan.best { box-shadow: inset 0 0 0 2px var(--accent); background: var(--accent-tint); }
        .page .plan.best .tag, .picked .plan.best .tag { opacity: 1; translate: 0 0; }
        .page .total { display: none; }
        .head { display: grid; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-4); background: var(--surface-2); }
        .head-top { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .head-top b { font: var(--text-label); color: var(--ink-muted); }
        .head[hidden] { display: none; }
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
        .note { margin: 0; min-block-size: 2.6em; }
      </style>
      <div class="wrap">
        <p class="q">Which plan is cheapest over a year?</p>
        <ul class="plans">${PLANS.map(([name, , , yearly]) => `
          <li><button class="plan surface${yearly === CHEAPEST ? ' best' : ''}" type="button" aria-pressed="false"><span class="tag">Save $${PLANS[0][3] - CHEAPEST}</span>
            <h3>${name}</h3><span class="price"></span><span class="unit"></span><span class="total">= $${yearly} a year</span></button></li>`).join('')}</ul>
        <div class="head" role="group" aria-label="Your working memory">
          <div class="head-top"><b>In your head</b><span class="gauge"><span class="pips" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="used"></span></span></div>
          <div class="slots">${PLANS.map(() => '<div class="slot"><span></span></div>').join('')}<div class="slot"><span>Which was smallest again?</span></div></div>
        </div>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap'), note = stage.querySelector('.note'), used = stage.querySelector('.used');
    const plans = [...stage.querySelectorAll('.plan')], slots = [...stage.querySelectorAll('.slot')], pips = [...stage.querySelectorAll('.pips i')];
    // In a quiz the memory panel would hint at a neighbouring idea; the mixed units alone show the fault.
    stage.querySelector('.head').hidden = kit.quiz;
    let you = true;

    // The sums stay unanswered until the reader commits to a plan: the arithmetic is theirs to do.
    const sums = (answered) => PLANS.forEach(([, , , yearly, sum], i) => { slots[i].firstElementChild.textContent = `${sum} = ${answered ? yearly : '?'}`; });

    plans.forEach((btn, i) => btn.addEventListener('click', () => {
      plans.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const [name, , , yearly] = PLANS[i];
      const right = yearly === CHEAPEST;
      if (!you) { note.textContent = `${name}: $${yearly} a year. One glance, no sums.`; return; }
      wrap.classList.add('picked');
      sums(true);
      note.textContent = right
        ? `Right: ${name} is $${yearly} a year, against $${PLANS[1][3]} and $${PLANS[0][3]}. How many sums did that take?`
        : `${name} is $${yearly} a year. Yearly is cheapest at $${CHEAPEST}. The page made you do the sums, and one slipped.`;
    }));

    return (s) => {
      you = s.math === 'you';
      wrap.classList.toggle('page', !you);
      wrap.classList.remove('picked');
      plans.forEach((btn, i) => {
        const [, raw, unit, yearly] = PLANS[i];
        btn.setAttribute('aria-pressed', 'false');
        btn.querySelector('.price').textContent = you ? raw : `$${yearly}`;
        btn.querySelector('.unit').textContent = you ? unit : 'a year';
      });
      sums(false);
      slots.forEach((el) => el.classList.toggle('full', you));
      pips.forEach((el) => el.classList.toggle('on', you));
      used.textContent = `${you ? slots.length : 0} of ~4 slots`;
      note.textContent = you
        ? 'Pick the cheapest plan. Three units, three sums, one comparison: memory is full before you start deciding.'
        : 'Same plans, same prices, one unit. Nothing to hold in your head, so all of it goes into the decision.';
    };
  },
});
