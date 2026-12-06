import { term, toggle } from '../kit/term.js';

const STEPS = ['Cart', 'Shipping', 'Payment', 'Review'];
const NEXT = ['Continue to shipping', 'Continue to payment', 'Review order', 'Place order'];
const CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

const panels = (ex) => [
  `<div class="items">
     <div class="item"><span class="pic"></span><span><b>Desk lamp</b><small>Oat, × 1</small></span><span class="num">$49</span></div>
     <div class="item"><span class="pic alt"></span><span><b>Linen shade</b><small>Sand, × 2</small></span><span class="num">$48</span></div>
     <div class="sum"><span>Subtotal</span><b class="num">$97</b></div>
   </div>`,
  `<div class="form">
     <label>Full name<input value="Ana Ruiz" autocomplete="off"></label>
     <label>Address<input value="12 Rua das Flores, Lisbon" autocomplete="off"></label>
     <fieldset><legend>Delivery</legend>
       <label class="opt"><input type="radio" name="ship" value="std"${ex ? '' : ' checked'}> Standard, 3–5 days <span class="num">Free</span></label>
       <label class="opt"><input type="radio" name="ship" value="exp"${ex ? ' checked' : ''}> Express, tomorrow <span class="num">$12</span></label>
     </fieldset>
   </div>`,
  `<div class="form">
     <label>Card number<input value="4242 4242 4242 4242" inputmode="numeric" autocomplete="off"></label>
     <div class="two"><label>Expiry<input value="12 / 28" autocomplete="off"></label><label>CVC<input value="123" inputmode="numeric" autocomplete="off"></label></div>
   </div>`,
  `<dl class="review">
     <div><dt>Items</dt><dd>Desk lamp, 2 × linen shade</dd></div>
     <div><dt>Ship to</dt><dd>Ana Ruiz, Lisbon · ${ex ? 'Express, $12' : 'Standard, free'}</dd></div>
     <div><dt>Pay with</dt><dd>Card ending 4242</dd></div>
     <div class="total"><dt>Total</dt><dd class="num">$${ex ? 109 : 97}</dd></div>
   </dl>`,
];

export default term({
  hook: 'A long form cut into numbered rooms, with a map on the wall showing which one you\'re in',
  explain: [
    'A wizard splits a long task into a short sequence of screens, one decision per screen. The stepper is its progress indicator: a row of numbered steps showing what is done, where you are, and what is still ahead.',
    'Finished steps become links back, so fixing an earlier answer does not mean starting over. Future steps stay locked until their turn.',
  ],
  why: 'Checkouts, tax software and account setup all use it: one huge form feels like a wall, four small rooms feel like progress. Without the stepper every "Next" is a leap of faith, and people quit.',
  rules: [
    'Keep it to 3–5 steps with short noun labels; group fields until it fits.',
    'Always show "Step 2 of 4", or the full stepper, so the end is in sight.',
    'Let people jump back to finished steps without losing what they entered.',
    'Name the next step on the button ("Continue to payment"), not only "Next".',
  ],
  related: ['progressive-disclosure', 'goal-gradient-effect', 'zeigarnik-effect', 'action-led-button-labels', 'cognitive-load'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ring { transform-origin: 104px 50px; transition: transform .4s var(--ease-spring); }
      :host(:hover) .ring { transform: scale(1.15); }
    </style>
    <rect class="fill-muted" x="24" y="48" width="112" height="4" rx="2"/>
    <rect class="fill-accent" x="24" y="48" width="80" height="4" rx="2"/>
    <circle class="fill-accent" cx="24" cy="50" r="11"/><path class="stroke-ink" d="m19 50 3.5 3.5L29 46" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--on-accent)"/>
    <circle class="fill-accent" cx="64" cy="50" r="11"/><path class="stroke-ink" d="m59 50 3.5 3.5L69 46" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--on-accent)"/>
    <g class="ring"><circle class="fill-surface" cx="104" cy="50" r="11"/><circle class="stroke-accent" cx="104" cy="50" r="11" stroke-width="3.5"/><circle class="fill-accent" cx="104" cy="50" r="4"/></g>
    <circle class="fill-surface" cx="140" cy="50" r="9"/><circle class="stroke-muted" cx="140" cy="50" r="9" stroke-width="2.5"/>
    <rect class="fill-muted" x="14" y="70" width="20" height="4" rx="2"/><rect class="fill-muted" x="54" y="70" width="20" height="4" rx="2"/>
    <rect class="fill-ink" x="92" y="70" width="24" height="4" rx="2"/><rect class="fill-muted" x="130" y="70" width="20" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'A row of four dots on a line: two filled with ticks, the third ringed and highlighted, the last still empty',

  controls: {
    show: toggle({ label: 'Show progress', value: true }),
  },

  spot: {
    scene: 'A shop checkout, partway through',
    broken: { show: false },
    answer: 'A bare "Next" with no sign of how many screens remain makes every click a leap of faith. A stepper shows where you are, what is done and how far the end is.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 560px; margin-inline: auto; overflow: clip; }
        .steps { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); margin: 0; padding: var(--space-4) var(--space-2) var(--space-3); list-style: none;
                 border-block-end: 1px solid var(--line); transition: opacity var(--dur-2); }
        .steps[hidden] { display: none; }
        .track, .fill { position: absolute; inset-block-start: calc(var(--space-4) + 15px); inset-inline-start: 12.5%; block-size: 2px; border-radius: 2px; background: var(--line-strong); inline-size: 75%; }
        .fill { background: var(--accent); inline-size: calc(75% * var(--p)); transition: inline-size var(--dur-4) var(--ease-out); }
        .steps li { position: relative; display: grid; justify-items: center; gap: 6px; }
        .dot { display: grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: 99px; border: 2px solid var(--line-strong); background: var(--surface);
               font: 650 var(--step--1)/1 var(--font-ui); color: var(--ink-muted); font-variant-numeric: tabular-nums;
               transition: background var(--dur-3), border-color var(--dur-3), color var(--dur-3), box-shadow var(--dur-3); }
        .dot svg { inline-size: 16px; block-size: 16px; }
        .name { font: var(--text-label); font-weight: 500; color: var(--ink-muted); }
        li.done .dot { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
        li.cur .dot { border-color: var(--accent); color: var(--accent-ink); box-shadow: 0 0 0 4px var(--accent-soft); }
        li.cur .name { color: var(--ink); font-weight: 650; }
        li button { all: unset; display: grid; justify-items: center; gap: 6px; cursor: pointer; border-radius: var(--radius-2); padding: 2px 4px; }
        li button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
        li button:hover .name { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
        .body { padding: var(--space-5) var(--space-4); min-block-size: 230px; }
        .body h3 { font: 600 var(--step-2)/1.1 var(--font-display); margin: 0 0 var(--space-4); }
        .num { font-variant-numeric: tabular-nums; font-weight: 600; }
        .items { display: grid; gap: var(--space-3); }
        .item { display: grid; grid-template-columns: 40px 1fr auto; gap: var(--space-3); align-items: center; }
        .item small, .opt .num { color: var(--ink-muted); } .item b { display: block; font-weight: 600; } .item small { display: block; }
        .pic { block-size: 40px; border-radius: var(--radius-2); background: var(--accent-soft); } .pic.alt { background: var(--block); }
        .sum { display: flex; justify-content: space-between; padding-block-start: var(--space-3); border-block-start: 1px solid var(--line); }
        .form { display: grid; gap: var(--space-3); }
        .form label { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        .form input:not([type=radio]) { block-size: 40px; padding-inline: var(--space-3); border-radius: var(--radius-2); border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); font: var(--text-body); min-inline-size: 0; }
        .two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
        fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: var(--space-2); }
        legend { font: var(--text-label); color: var(--ink-muted); margin-block-end: 4px; }
        .form .opt { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink); font: var(--text-body); font-size: var(--step--1); }
        .opt .num { margin-inline-start: auto; } .opt input { accent-color: var(--accent); }
        .review { display: grid; gap: var(--space-2); margin: 0; }
        .review div { display: grid; grid-template-columns: 80px 1fr; gap: var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--line); }
        .review dt { color: var(--ink-muted); font-size: var(--step--1); } .review dd { margin: 0; }
        .review .total { border: 0; font-size: var(--step-1); }
        .done-msg { display: grid; justify-items: center; gap: var(--space-3); text-align: center; padding-block: var(--space-5); }
        .done-msg .big { display: grid; place-items: center; inline-size: 56px; block-size: 56px; border-radius: 99px; background: var(--accent); color: var(--on-accent); }
        .done-msg .big svg { inline-size: 28px; block-size: 28px; }
        .foot { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--line); background: var(--surface-2); }
        .foot .count { flex: 1; text-align: center; font-size: var(--step--1); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .foot .btn { padding-inline: var(--space-4); white-space: nowrap; }
        .foot .back[disabled] { visibility: hidden; }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
        @container (inline-size < 440px) { .name { font-size: var(--step--2); } .foot .count { display: none; } .foot { justify-content: space-between; } .foot .next { font-size: var(--step--1); padding-inline: var(--space-3); } }
      </style>
      <div class="card surface">
        <ol class="steps" aria-label="Checkout progress">
          <i class="track"></i><i class="fill"></i>
          ${STEPS.map((n) => `<li><span class="dot"></span><span class="name">${n}</span></li>`).join('')}
        </ol>
        <div class="body"></div>
        <div class="foot"><button class="btn secondary back">Back</button><span class="count"></span><button class="btn next"></button></div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const steps = $('.steps'), body = $('.body'), back = $('.back'), next = $('.next'), count = $('.count'), caption = $('.caption');
    const lis = [...steps.querySelectorAll('li')];
    let cur = 1, show = true, express = false;

    const paint = (focusBody) => {
      steps.style.setProperty('--p', String(Math.min(cur, 3) / 3));
      lis.forEach((li, i) => {
        li.className = i < cur ? 'done' : i === cur ? 'cur' : '';
        li.toggleAttribute('aria-current', i === cur);
        if (i === cur) li.setAttribute('aria-current', 'step');
        const inner = `<span class="dot">${i < cur ? CHECK : i + 1}</span><span class="name">${STEPS[i]}</span>`;
        li.innerHTML = i < cur && cur < 4 ? `<button aria-label="Back to ${STEPS[i]} (done)">${inner}</button>` : inner;
        li.querySelector('button')?.addEventListener('click', () => go(i, true));
      });
      if (cur === 4) {
        body.innerHTML = `<div class="done-msg"><span class="big">${CHECK}</span><h3>Order placed</h3><p class="muted">Thanks, Ana. A receipt is on its way.</p></div>`;
        next.textContent = 'Start over'; back.disabled = true; count.textContent = '';
      } else {
        body.innerHTML = `<h3 tabindex="-1">${STEPS[cur]}</h3>${panels(express)[cur]}`;
        next.textContent = !show ? 'Next' : cur === 3 ? `${NEXT[3]} · $${express ? 109 : 97}` : NEXT[cur];
        back.disabled = cur === 0;
        count.textContent = show ? `Step ${cur + 1} of ${STEPS.length}` : '';
      }
      steps.hidden = !show;
      const left = 3 - cur;
      caption.textContent = cur === 4 ? 'Done. Four small rooms instead of one long wall of fields.'
        : show ? `Step ${cur + 1} of 4, ${STEPS[cur]}. ${left ? `${left === 1 ? 'One step' : `${['', '', 'Two', 'Three'][left]} steps`} to go, and you can see exactly which.` : 'Last step: nothing is charged until you press the button.'} Finished steps are links back.`
          : 'Next… and then what? It could be one more screen or ten. This is where people abandon checkouts.';
      if (focusBody) body.querySelector('h3')?.focus();
    };
    const go = (i, focus) => { cur = i; paint(focus); kit.announce(cur === 4 ? 'Order placed' : `Step ${cur + 1} of 4: ${STEPS[cur]}`); };
    next.addEventListener('click', () => go(cur === 4 ? 0 : cur + 1, false));
    back.addEventListener('click', () => go(Math.max(0, cur - 1), false));
    body.addEventListener('submit', (e) => e.preventDefault());
    body.addEventListener('change', (e) => { if (e.target.name === 'ship') express = e.target.value === 'exp'; });

    return (state) => { show = state.show; paint(false); };
  },
});
