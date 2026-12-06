import { term, choice, toggle } from '../kit/term.js';

// '#' is a digit slot; everything else is a literal the mask types for you.
const FIELDS = {
  card: { label: 'Card number', pattern: '#### #### #### ####', ghost: '•••• •••• •••• ••••', start: '424242424242',
          loose: '4242-4242 42424242', hint: 'Spaces every 4 digits, like the card itself' },
  phone: { label: 'Phone number', pattern: '(###) ###-####', ghost: '(555) 555-0123', start: '415555',
           loose: '415.555 0199', hint: 'US format, area code first' },
  date: { label: 'Expiry date', pattern: '## / ##', ghost: 'MM / YY', start: '1',
          loose: '9/2027', hint: 'Month and year, as printed on the card' },
};
const slots = (p) => p.split('').filter((c) => c === '#').length;
const SEP_NAMES = { ' ': 'spaces', '/': 'slashes', '(': 'brackets', ')': 'brackets', '-': 'dashes' };
// "spaces and slashes", "brackets, spaces and dashes": the separators this pattern actually types for you.
const seps = (p) => {
  const names = [...new Set([...p].filter((c) => c !== '#').map((c) => SEP_NAMES[c]))];
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
};

function format(pattern, digits) {
  let out = '';
  let d = 0;
  for (const c of pattern) {
    if (d >= digits.length) break;
    out += c === '#' ? digits[d++] : c;
  }
  return out;
}

export default term({
  hook: 'Let the field type the spaces, slashes and brackets, so people only type digits',
  explain: [
    'An input mask formats a value as it’s typed: `4242424242424242` appears as `4242 4242 4242 4242`, and `0327` becomes `03 / 27`. The person types only the meaningful characters; the mask adds the separators and shows how much is left.',
    'The formatted text is for human eyes. What you store and send is still the clean value, digits only.',
  ],
  why: 'Groups of four are easy to check by eye, which is why the card in your wallet is printed that way. A mask kills whole classes of typos, but a bad one fights paste, eats the caret or rejects valid input.',
  rules: [
    'Mask only fixed-format values: cards, phones, dates, codes. Never names.',
    'Show the remaining pattern as a ghost, not as a placeholder that disappears.',
    'Accept pasted values with or without separators, then reformat them.',
    'Store and submit the raw value; the formatting is display only.',
  ],
  related: ['forgiving-formats', 'inline-validation', 'error-prevention', 'label-vs-placeholder', 'helper-text'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .slot { transition: fill .3s; }
      :host(:hover) .s5, :host(:focus-within) .s5 { fill: var(--accent); }
    </style>
    <rect class="fill-surface stroke-muted" x="10.5" y="32.5" width="139" height="35" rx="7"/>
    <g class="fill-accent">
      <rect x="20" y="44" width="5" height="12" rx="1.5"/><rect x="27" y="44" width="5" height="12" rx="1.5"/><rect x="34" y="44" width="5" height="12" rx="1.5"/><rect x="41" y="44" width="5" height="12" rx="1.5"/>
      <rect x="54" y="44" width="5" height="12" rx="1.5"/>
    </g>
    <g class="fill-muted">
      <rect class="slot s5" x="61" y="51" width="5" height="5" rx="1"/><rect x="68" y="51" width="5" height="5" rx="1"/><rect x="75" y="51" width="5" height="5" rx="1"/>
      <rect x="88" y="51" width="5" height="5" rx="1"/><rect x="95" y="51" width="5" height="5" rx="1"/><rect x="102" y="51" width="5" height="5" rx="1"/><rect x="109" y="51" width="5" height="5" rx="1"/>
      <rect x="122" y="51" width="5" height="5" rx="1"/><rect x="129" y="51" width="5" height="5" rx="1"/><rect x="136" y="51" width="5" height="5" rx="1"/>
    </g>
    <rect class="fill-ink" x="60" y="42" width="1.5" height="16"/>
  </svg>`,
  thumbAlt: 'A text box split into neat groups of four slots; the first group and one more slot are filled, the rest wait empty',

  controls: {
    field: choice({ label: 'Field', options: { card: 'Card', phone: 'Phone', date: 'Expiry' }, value: 'card' }),
    on: toggle({ label: 'Format as you type', value: true }),
  },

  spot: {
    scene: 'The card number field on a checkout page',
    broken: { field: 'card', on: false },
    fixed: { field: 'card', on: true },
    answer: 'The field takes whatever separators people type, so the number is hard to check and the server gets a mess. Format it as they type, in groups of four, and send digits only.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .pay { max-inline-size: 440px; margin-inline: auto; padding: clamp(var(--space-4), 5cqi, var(--space-5)); display: grid; gap: var(--space-2); }
        label { font: var(--text-label); }
        .hint { font-size: var(--step--1); color: var(--ink-muted); }
        .box { position: relative; display: grid; }
        .box > * { grid-area: 1 / 1; font: 500 clamp(15px, 4.4cqi, 20px) / 1 var(--font-mono); letter-spacing: .02em; padding: 0 var(--space-4); min-block-size: 56px; border: 2px solid transparent; }
        .box > input { inline-size: 100%; min-inline-size: 0; background: transparent; color: var(--ink); border-color: var(--line-strong) ; border-radius: var(--radius-2); position: relative; z-index: 1; }
        .ghost { display: flex; align-items: center; white-space: pre; color: var(--ink-faint); background: var(--surface); border-radius: var(--radius-2); overflow: hidden; pointer-events: none; }
        .ghost .typed { visibility: hidden; }
        .off .ghost { display: none; }
        .box.shake { animation: shake 240ms var(--ease-out); }
        @keyframes shake { 25% { translate: -4px 0; } 75% { translate: 4px 0; } }
        .meter { display: flex; gap: 3px; margin-block-start: var(--space-2); }
        .meter i { flex: 1; block-size: 4px; border-radius: 99px; background: var(--block); transition: background-color var(--dur-2); }
        .meter i.on { background: var(--accent); }
        .wire { margin-block-start: var(--space-4); display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-2); background: var(--surface-2); }
        .wire .label { font-size: var(--step--2); }
        .wire code { font: 500 var(--step--1) / 1.4 var(--font-mono); overflow-wrap: anywhere; }
        .wire .warn { color: var(--danger); font-size: var(--step--1); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="pay surface">
        <label for="mask-in"></label>
        <div class="box"><div class="ghost" aria-hidden="true"><span class="typed"></span><span class="rest"></span></div>
          <input id="mask-in" inputmode="numeric" spellcheck="false" aria-describedby="mask-hint"></div>
        <div class="meter" aria-hidden="true"></div>
        <span class="hint" id="mask-hint"></span>
        <div class="wire"><span class="label">Sent to the server</span><code></code><span class="warn" hidden>Dots, dashes, slashes, spaces: the server now has to guess what was meant.</span></div>
      </div>
      <p class="caption"></p>`;
    const [pay, label, box, input, typed, rest, meter, hint, code, warn, caption] =
      ['.pay', 'label', '.box', 'input', '.typed', '.rest', '.meter', '.hint', 'code', '.warn', '.caption'].map((x) => stage.querySelector(x));
    const kept = Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, { digits: f.start, loose: f.loose }]));
    let key = 'card';
    let on = true;

    const F = () => FIELDS[key];
    const clean = (raw) => {
      let d = raw.replace(/\D/g, '');
      if (key === 'date' && /^[2-9]/.test(d)) d = `0${d}`; // typing "4" for April means "04"
      if (key === 'date' && /^1[3-9]/.test(d)) d = d[0] + d.slice(2); // there is no month 13–19: drop the second digit
      return d.slice(0, slots(F().pattern));
    };
    const show = (caretDigits = null) => {
      const f = F();
      if (on) {
        const d = kept[key].digits;
        const val = format(f.pattern, d);
        input.value = val;
        typed.textContent = val;
        rest.textContent = f.ghost.slice(val.length);
        meter.innerHTML = Array.from({ length: slots(f.pattern) }, (_, i) => `<i class="${i < d.length ? 'on' : ''}"></i>`).join('');
        code.textContent = `"${d}"`;
        warn.hidden = true;
        const left = slots(f.pattern) - d.length;
        caption.textContent = left ? `${d.length} of ${slots(f.pattern)} digits. The ${seps(f.pattern)} are free; the grey ghost shows what’s left.` : 'Complete. Every digit is easy to check in its group, and the server gets digits only.';
        if (caretDigits !== null) {
          let pos = 0, seen = 0;
          while (pos < val.length && seen < caretDigits) { if (/\d/.test(val[pos])) seen++; pos++; }
          input.setSelectionRange(pos, pos);
        }
      } else {
        input.value = kept[key].loose;
        code.textContent = `"${kept[key].loose}"`;
        meter.innerHTML = '';
        warn.hidden = kit.quiz || !/\D/.test(kept[key].loose);
        caption.textContent = 'No mask: people type whatever separators they like, can’t tell when they’re done, and you parse the mess.';
      }
    };

    input.addEventListener('beforeinput', (e) => {
      if (!on) return;
      // Backspace right after a space or slash: delete the digit before it, not the separator the mask will put back.
      const at = input.selectionStart;
      if (e.inputType === 'deleteContentBackward' && at === input.selectionEnd && at > 0 && /\D/.test(input.value[at - 1])) {
        e.preventDefault();
        const before = input.value.slice(0, at).replace(/\D/g, '');
        kept[key].digits = before.slice(0, -1) + input.value.slice(at).replace(/\D/g, '');
        show(before.length - 1);
      }
      // Forward-delete onto a separator: delete the digit after it instead.
      if (e.inputType === 'deleteContentForward' && at === input.selectionEnd && at < input.value.length && /\D/.test(input.value[at])) {
        e.preventDefault();
        const before = input.value.slice(0, at).replace(/\D/g, '');
        kept[key].digits = before + input.value.slice(at).replace(/\D/g, '').slice(1);
        show(before.length);
      }
      // Separators the person types out of habit are swallowed silently; only letters earn a shake.
      if (e.data && /\D/.test(e.data) && !/\d/.test(e.data)) {
        e.preventDefault();
        if (/\p{L}/u.test(e.data)) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
      }
    });
    input.addEventListener('input', () => {
      if (!on) { kept[key].loose = input.value; show(); return; }
      const caretDigits = input.value.slice(0, input.selectionStart).replace(/\D/g, '').length;
      const padded = key === 'date' && /^[2-9]/.test(input.value.replace(/\D/g, '')) ? 1 : 0;
      kept[key].digits = clean(input.value);
      show(Math.min(caretDigits + padded, kept[key].digits.length));
    });

    return (s) => {
      key = s.field;
      on = s.on;
      pay.classList.toggle('off', !on);
      label.textContent = F().label;
      hint.textContent = F().hint;
      input.autocomplete = 'off'; // a teaching demo: never invite the browser to offer real saved cards
      input.placeholder = on ? '' : F().ghost;
      show();
    };
  },
});
