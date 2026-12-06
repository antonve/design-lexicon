import { term, choice } from '../kit/term.js';

const WAYS = ['555-010-4477', '(555) 010-4477', '555.010.4477', '555 010 4477', '+1 555 010 4477', '5550104477'];
const strict = (v) => /^\d{3}-\d{3}-\d{4}$/.test(v);
const digits = (v) => { const d = v.replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };
const pretty = (d) => `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
const forgiving = (v) => digits(v).length === 10;

export default term({
  hook: 'Accept it the way people type it; tidy it up yourself',
  explain: [
    'A forgiving format accepts input in any reasonable shape and normalises it behind the scenes. A phone number with spaces, dots, brackets or a country code is still the same phone number.',
    'The work moves from the person to the code: strip what does not matter (spaces, dashes, a leading `+1`), then show the cleaned value back so people can see you understood.',
  ],
  why: 'Good checkouts take card numbers with or without spaces. Strict formats reject correct answers over punctuation, and every rejection feels like the user’s fault; forgiving fields finish faster and fail less.',
  rules: [
    'Strip spaces, dashes, dots and brackets before you validate.',
    'Echo the normalised value back so people can confirm it.',
    'Reject input only when the meaning is wrong, never the punctuation.',
    'Use `inputmode` for the right keyboard instead of a strict pattern.',
  ],
  related: ['input-masks', 'inline-validation', 'error-prevention', 'error-messages', 'helper-text'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .in { transition: transform .5s var(--ease-out); }
      :host(:hover) .in, :host(:focus-within) .in { transform: translateX(6px); }
    </style>
    <g class="in">
      <rect class="fill-muted" x="8" y="12" width="44" height="14" rx="4"/>
      <rect class="fill-muted" x="14" y="32" width="36" height="14" rx="7"/>
      <rect class="fill-muted" x="6" y="52" width="48" height="14" rx="2"/>
      <rect class="fill-muted" x="12" y="72" width="40" height="14" rx="4" transform="rotate(-4 32 79)"/>
    </g>
    <path class="stroke-muted" d="M60 18 L88 46 M60 39 L88 48 M60 59 L88 52 M60 79 L88 54" stroke-width="2" stroke-linecap="round"/>
    <rect class="fill-accent" x="92" y="38" width="60" height="24" rx="6"/>
    <path d="M110 50 l6 5 l12 -11" fill="none" stroke="var(--on-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'Four mismatched input bars, each a different shape, all funnelling into one neat highlighted bar with a tick',

  controls: {
    field: choice({ label: 'The field is', options: { strict: 'Strict', forgiving: 'Forgiving' }, value: 'strict' }),
  },

  spot: {
    scene: 'A phone number field on a sign-up form',
    broken: { field: 'strict' },
    fixed: { field: 'forgiving' },
    answer: 'The field rejects a correct number because of brackets and spaces, and accepts only one of six common ways to write it. Strip the punctuation in code and show the tidy number back.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 520px; margin-inline: auto; }
        .card { display: grid; gap: var(--space-2); padding: var(--space-5); }
        label { font: var(--text-label); }
        input { inline-size: 100%; min-block-size: 48px; padding: 0 var(--space-4); border-radius: var(--radius-2); border: 1.5px solid var(--line-strong);
                background: var(--surface); font-size: var(--step-1); font-variant-numeric: tabular-nums; transition: border-color var(--dur-2), box-shadow var(--dur-2); }
        input.no { border-color: var(--danger); box-shadow: 0 0 0 3px color-mix(in oklch, var(--danger) 18%, transparent); }
        input.yes { border-color: var(--success); }
        .msg { min-block-size: 1.5em; font-size: var(--step--1); font-weight: 500; }
        .msg.no { color: var(--danger); } .msg.yes { color: var(--success); } .msg.wait { color: var(--ink-muted); }
        .msg b { font-variant-numeric: tabular-nums; white-space: nowrap; }
        .ways { display: grid; gap: var(--space-3); }
        .ways-top { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .score { font: 700 var(--step-2) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .score small { font: var(--text-label); color: var(--ink-muted); }
        .chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }
        .way { display: inline-flex; align-items: center; gap: 6px; min-block-size: 36px; padding: 0 var(--space-3); border-radius: 99px; cursor: pointer;
               border: 0; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); font: 500 var(--step--1) / 1 var(--font-mono);
               transition: box-shadow var(--dur-2), background var(--dur-2); }
        .way .mark { font: var(--text-label); inline-size: 1em; text-align: center; }
        .way.yes .mark { color: var(--success); }
        .way.no { background: color-mix(in oklch, var(--danger) 8%, var(--surface)); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 40%, transparent); }
        .way.no .mark { color: var(--danger); }
        .note { margin: 0; }
      </style>
      <div class="wrap">
        <div class="card raised">
          <label for="phone">Phone number</label>
          <input id="phone" type="text" inputmode="tel" autocomplete="off" spellcheck="false">
          <p class="msg" aria-live="polite"></p>
        </div>
        <div class="ways">
          <div class="ways-top"><span class="label">Six ways people write one number</span><span class="score"></span></div>
          <div class="chips">${WAYS.map((w) => `<button class="way" type="button" data-v="${w}" aria-label="Try ${w}"><span class="mark" aria-hidden="true"></span>${w}</button>`).join('')}</div>
        </div>
        <p class="note caption"></p>
      </div>`;
    const input = stage.querySelector('input'), msg = stage.querySelector('.msg'), score = stage.querySelector('.score'), note = stage.querySelector('.note');
    const chips = [...stage.querySelectorAll('.way')];
    let mode = 'strict';
    const ok = (v) => (mode === 'strict' ? strict(v) : forgiving(v));

    const check = () => {
      const v = input.value;
      const d = digits(v);
      let cls, text;
      if (!v.trim()) { cls = 'wait'; text = 'Type a number, or tap one of the ways below.'; }
      else if (ok(v)) { cls = 'yes'; text = mode === 'strict' ? '✓ Accepted.' : `✓ Got it: <b>${pretty(d)}</b>`; }
      else if (mode === 'forgiving' && d.length < 10 && !/[^\d\s().+-]/.test(v)) { cls = 'wait'; text = `Keep going: ${d.length} of 10 digits.`; }
      else { cls = 'no'; text = mode === 'strict' ? '✕ Invalid phone number. Use <b class="nw">XXX-XXX-XXXX</b>.' : '✕ That doesn’t look like a phone number.'; }
      input.className = cls === 'wait' ? '' : cls;
      input.setAttribute('aria-invalid', String(cls === 'no'));
      msg.className = `msg ${cls}`;
      msg.innerHTML = text;
    };
    input.addEventListener('input', check);
    chips.forEach((c) => c.addEventListener('click', () => { input.value = c.dataset.v; check(); }));

    return (s) => {
      mode = s.field;
      let n = 0;
      for (const c of chips) {
        const yes = ok(c.dataset.v);
        n += yes;
        c.className = `way ${yes ? 'yes' : 'no'}`;
        c.querySelector('.mark').textContent = yes ? '✓' : '✕';
      }
      score.innerHTML = `${n} of ${WAYS.length} <small>accepted</small>`;
      if (!input.value || input.value === WAYS[1]) input.value = WAYS[1];
      check();
      note.textContent = mode === 'strict'
        ? 'Every chip is the same correct number. The field rejects five of them over punctuation.'
        : 'The field strips the punctuation and shows the tidy version back. Same number, zero arguments.';
    };
  },
});
