import { term, choice } from '../kit/term.js';

// Each field hides one question a first-timer will have. Helper text is the answer, placed where the question arises.
const FIELDS = [
  { id: 'url', label: 'Workspace URL', q: 'Can I change it later?', help: 'Letters, numbers and dashes. You can change it once, so pick carefully.', suffix: '.lexi.app', value: 'northwind' },
  { id: 'ein', label: 'Tax ID', q: 'Which number is that?', help: 'The 9-digit EIN from your IRS letter, not your Social Security number.', value: '' },
  { id: 'bill', label: 'Billing email', q: 'Who gets the receipts?', help: 'Invoices go here. It can be different from your login email.', value: '' },
];

export default term({
  hook: 'Answer the question before they have to ask it',
  explain: [
    'Helper text is a short, always-visible note next to a field that tells people what to enter, in what format, or what happens with it. It’s there before anything goes wrong, which is what makes it different from an error message.',
    'Put it where the question comes up: right by the field, ideally between the label and the input so it’s read before typing. Connect it with `aria-describedby` so screen readers read it too.',
  ],
  why: 'Every unanswered question is a pause, a wrong guess or a new tab, and an answer behind an ⓘ only helps people who think to look. That’s why tax forms that work print “the 9-digit number on your letter” under the label.',
  rules: [
    'Keep it to one line, two at most; if it needs more, the field needs redesigning.',
    'Say the format, limit or consequence: “9 digits”, “visible to everyone”.',
    'Keep it visible; don’t hide what everyone needs behind a hover icon.',
    'Don’t repeat the label. “Enter your email” under “Email” adds nothing.',
  ],
  related: ['label-vs-placeholder', 'error-messages', 'contextual-help', 'tooltips', 'inline-validation'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .band { transform-origin: 20px 40px; transition: scale .4s var(--ease-spring); }
      :host(:hover) .band, :host(:focus-within) .band { scale: 1.04; }
      .n { fill: var(--on-accent); }
    </style>
    <rect class="fill-ink" x="20" y="12" width="42" height="7" rx="2"/>
    <g class="band">
      <rect class="fill-accent-soft" x="18" y="26" width="124" height="18" rx="5"/>
      <circle class="fill-accent" cx="29" cy="35" r="6"/>
      <rect class="n" x="28" y="34" width="2" height="5" rx="1"/><circle class="n" cx="29" cy="31.4" r="1.2"/>
      <rect class="fill-accent" x="41" y="32.5" width="88" height="5" rx="2.5"/>
    </g>
    <rect class="fill-surface stroke-muted" x="18.5" y="52.5" width="123" height="30" rx="7" stroke-width="1.5"/>
    <rect class="fill-ink" x="28" y="62" width="1.8" height="11" rx=".9"/>
  </svg>`,
  thumbAlt: 'A dark tag over an empty field, with a tinted strip between them holding an info icon and one short line',

  controls: {
    help: choice({ label: 'Guidance', options: { none: 'None', tip: 'Behind an ⓘ', visible: 'Always visible' }, value: 'none' }),
  },

  spot: {
    scene: 'Setting up a new workspace for your company',
    broken: { help: 'none' },
    fixed: { help: 'visible' },
    answer: 'Each field raises a question (which tax number? can I change the URL?) and nothing answers it. One short line between label and input answers it before anyone has to ask.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .card { inline-size: min(100%, 480px); margin-inline: auto; padding: var(--space-5); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
        h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .f { display: grid; gap: 6px; }
        .top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px var(--space-2); }
        .lab { display: inline-flex; align-items: center; gap: 6px; position: relative; }
        label { font: var(--text-label); }
        .q { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 4px; border-radius: 99px;
             font-size: var(--step--1); color: var(--ink-muted); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line);
             transition: opacity var(--dur-3) var(--ease-out), scale var(--dur-3) var(--ease-out), translate var(--dur-3) var(--ease-out); }
        .q::before { content: '?'; inline-size: 18px; block-size: 18px; border-radius: 99px; display: grid; place-items: center;
                     background: var(--warning); color: oklch(0.2 0.02 75); font: 800 11px / 1 var(--font-ui); }
        .f.answered .q { opacity: 0; scale: .8; translate: 8px 0; }
        /* Narrow: the question gets its own row instead of wrapping under the label. */
        @container (inline-size < 460px) { .top { flex-direction: column; align-items: flex-start; } .f.answered .q { display: none; } }
        .info { display: none; inline-size: 24px; block-size: 24px; padding: 0; border: 0; border-radius: 99px; background: none; color: var(--ink-faint); cursor: help; }
        .info svg { inline-size: 18px; block-size: 18px; margin: auto; }
        .tip .info { display: grid; }
        .bubble { position: absolute; inset-block-end: calc(100% + 8px); inset-inline-start: 0; z-index: 2; inline-size: max-content; max-inline-size: min(260px, 70cqi);
                  padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--ink); color: var(--surface);
                  font-size: var(--step--1); line-height: 1.4; box-shadow: var(--shadow-2);
                  opacity: 0; translate: 0 4px; pointer-events: none; transition: opacity var(--dur-2), translate var(--dur-2) var(--ease-out); }
        .tip .lab:has(.info:is(:hover, :focus-visible)) .bubble { opacity: 1; translate: 0 0; }
        /* The hint takes no space until it's shown, then slides open. */
        .hint { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dur-3) var(--ease-out); }
        .hint > p { overflow: hidden; min-block-size: 0; display: flex; gap: 6px; font-size: var(--step--1); color: var(--ink-muted); line-height: 1.4; }
        .hint > p::before { content: ''; flex: none; inline-size: 3px; border-radius: 2px; background: var(--accent); }
        .visible .hint { grid-template-rows: 1fr; }
        .box { display: flex; align-items: center; min-block-size: 46px; border: 1.5px solid var(--line-strong); border-radius: var(--radius-2); background: var(--surface); }
        .box:focus-within { border-color: var(--focus); }
        .box input { flex: 1; inline-size: 0; min-inline-size: 0; block-size: 44px; padding: 0 var(--space-3); border: 0; background: none; border-radius: inherit; }
        .box input:focus-visible { outline-offset: -2px; }
        .suffix { padding-inline-end: var(--space-3); color: var(--ink-muted); }
        .tally { display: flex; align-items: center; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--line); }
        .tally b { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; min-inline-size: 1ch; transition: color var(--dur-3); }
        .tally b.zero { color: var(--success); }
        .tally p { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; }
      </style>
      <div class="card raised">
        <h3>Set up your workspace</h3>
        ${FIELDS.map((f) => `
          <div class="f">
            <div class="top">
              <span class="lab"><label for="${f.id}">${f.label}</label>
                <button type="button" class="info" aria-label="About ${f.label}" aria-describedby="${f.id}-tip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>
                <span class="bubble" role="tooltip" id="${f.id}-tip">${f.help}</span></span>
              <span class="q" aria-hidden="true">${f.q}</span>
            </div>
            <div class="hint"><p id="${f.id}-h">${f.help}</p></div>
            <div class="box"><input id="${f.id}" value="${f.value}" autocomplete="off">${f.suffix ? `<span class="suffix">${f.suffix}</span>` : ''}</div>
          </div>`).join('')}
        <div class="tally" aria-live="polite"><b></b><p></p></div>
      </div>`;
    const card = stage.querySelector('.card');
    const rows = [...stage.querySelectorAll('.f')];
    const n = stage.querySelector('.tally b');
    const msg = stage.querySelector('.tally p');
    const peeked = new Set();
    let mode = 'none';

    const render = () => {
      let open = 0;
      rows.forEach((row, i) => {
        const answered = mode === 'visible' || (mode === 'tip' && peeked.has(i));
        row.classList.toggle('answered', answered);
        const input = row.querySelector('input');
        if (mode === 'visible') input.setAttribute('aria-describedby', `${FIELDS[i].id}-h`);
        else input.removeAttribute('aria-describedby');
        open += answered ? 0 : 1;
      });
      n.textContent = open;
      n.classList.toggle('zero', open === 0);
      msg.textContent = {
        none: 'questions left in the person’s head. Each one is a guess, a pause, or a new tab to search.',
        tip: open ? 'questions still open. The answers exist, but only for people who think to hover the ⓘ. Try it.'
                  : 'left, but only because you went looking. Most people never hover.',
        visible: 'questions left. Each answer sits right where the question comes up.',
      }[mode];
    };
    rows.forEach((row, i) => {
      const info = row.querySelector('.info');
      const peek = () => { if (mode === 'tip' && !peeked.has(i)) { peeked.add(i); render(); } };
      info.addEventListener('pointerenter', peek);
      info.addEventListener('focus', peek);
      info.addEventListener('click', peek);
    });

    return (s) => {
      mode = s.help;
      peeked.clear();
      card.classList.remove('none', 'tip', 'visible');
      card.classList.add(mode);
      render();
    };
  },
});
