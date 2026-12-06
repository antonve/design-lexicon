import { term, choice, action } from '../kit/term.js';

const RULES = {
  email: { ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), msg: 'Enter an email like name@example.com' },
  pass: { ok: (v) => v.length >= 8 && /\d/.test(v), msg: 'Use 8+ characters with at least one number' },
};
// A realistic typist: two slips, a submit, then the fixes and a second submit.
const SCRIPT = [['type', 'email', 'ana@studio'], ['leave', 'email'], ['type', 'pass', 'sunset'], ['leave', 'pass'], ['pause', 3], ['submit'], ['pause', 8],
  ['type', 'email', '.io'], ['leave', 'email'], ['pause', 3], ['type', 'pass', '42'], ['leave', 'pass'], ['pause', 6], ['submit']];
const CAPTION = {
  eager: 'Every keystroke is judged. You’re told you’re wrong before you’ve had a chance to be right.',
  blur: 'Quiet while you type, honest when you leave a field, and the error clears the instant it’s fixed.',
  submit: 'Total silence, then every problem at once, after you thought you were done.',
};

export default term({
  hook: 'Check the answer when they finish it, not while they’re still typing it',
  explain: [
    'Inline validation checks each form field right where it is, instead of after you press Submit. The timing is the whole craft.',
    'Validate when someone leaves a field (on blur), not on every keystroke. Once a field has shown an error, switch to live checking so the message disappears the moment it’s fixed. Positive feedback (a tick, a requirement turning green) can be live from the start.',
  ],
  why: 'Errors after Submit send people hunting back up the form; errors on every keystroke scold them mid-word. That’s why good sign-up forms tick off password rules as you type but only judge your email once you move on.',
  rules: [
    'Validate on blur; never flag a field the person is still typing in for the first time.',
    'After an error is shown, re-check on every keystroke and clear it immediately.',
    'Put the message directly under the field, in words that say how to fix it.',
    'Show requirements up front and tick them off live.',
  ],
  related: ['error-messages', 'helper-text', 'forgiving-formats', 'input-masks', 'label-vs-placeholder'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ok { fill: var(--success); } .no { fill: var(--danger); } .nos { stroke: var(--danger); fill: none; }
      .ck { stroke-dasharray: 16; }
      :host(:hover) .ck, :host(:focus-within) .ck { animation: d .5s var(--ease-out); }
      @keyframes d { from { stroke-dashoffset: 16; } }
    </style>
    <rect class="fill-surface stroke-muted" x="20.5" y="14.5" width="119" height="22" rx="5"/>
    <rect class="fill-muted" x="28" y="23" width="56" height="5" rx="2.5"/>
    <circle class="ok" cx="126" cy="25.5" r="7"/>
    <path class="ck" d="M122.5 25.8 l2.5 2.5 4.5 -5" fill="none" stroke="var(--surface)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect class="fill-surface nos" x="20.5" y="50.5" width="119" height="22" rx="5" stroke-width="1.5"/>
    <rect class="fill-muted" x="28" y="59" width="34" height="5" rx="2.5"/>
    <rect class="fill-ink" x="63" y="56" width="1.5" height="11"/>
    <circle class="no" cx="25" cy="83" r="3"/>
    <rect class="no" x="32" y="80.5" width="64" height="5" rx="2.5" opacity=".8"/>
  </svg>`,
  thumbAlt: 'Two form fields: the top one carries a green tick, the bottom one has a red border and a short red line beneath',

  controls: {
    when: choice({ label: 'Check fields', options: { eager: 'Every key', blur: 'On blur', submit: 'On submit' }, value: 'eager' }),
    play: action({ label: 'Watch someone type' }),
  },

  spot: {
    scene: 'A sign-up form, halfway through typing an email address',
    broken: { when: 'eager' },
    fixed: { when: 'blur' },
    answer: 'The field is flagged as wrong while the person is still typing it. Check when they leave the field, then re-check live so the message clears the moment it is fixed.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        form { max-inline-size: 400px; margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .f { display: grid; gap: 6px; }
        .f label { font: var(--text-label); }
        .box { position: relative; }
        input { inline-size: 100%; min-block-size: 44px; padding: 0 40px 0 var(--space-3); border: 1.5px solid var(--line-strong); border-radius: var(--radius-2);
                background: var(--surface); color: var(--ink); transition: border-color var(--dur-2), box-shadow var(--dur-2); }
        .typing input { border-color: var(--focus); box-shadow: 0 0 0 3px color-mix(in oklab, var(--focus) 20%, transparent); }
        .is-bad input { border-color: var(--danger); }
        .is-bad label { color: var(--danger); }
        .badge { position: absolute; inset-inline-end: 12px; inset-block-start: 50%; translate: 0 -50%; inline-size: 20px; block-size: 20px; border-radius: 99px;
                 display: grid; place-items: center; font: 800 12px / 1 var(--font-ui); color: var(--surface); scale: 0; transition: scale var(--dur-2) var(--ease-spring); }
        .is-ok .badge { scale: 1; background: var(--success); } .is-ok .badge::after { content: '✓'; }
        .is-bad .badge { scale: 1; background: var(--danger); } .is-bad .badge::after { content: '!'; }
        .err { font-size: var(--step--1); color: var(--danger); min-block-size: 1.3em; }
        .err:empty { min-block-size: 0; }
        .req { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--step--1); color: var(--ink-muted); }
        .req span::before { content: '○ '; }
        .req span.met { color: var(--success); } .req span.met::before { content: '✓ '; }
        .row { justify-content: space-between; }
        .tally { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-4); font-size: var(--step--1); font-variant-numeric: tabular-nums; }
        .tally b { font-weight: 700; } .tally .hot { color: var(--danger); }
        .done { color: var(--success); font-weight: 650; font-size: var(--step--1); }
        .caption { margin-block-start: var(--space-2); min-block-size: 2.6em; }
      </style>
      <form class="surface" novalidate>
        <h3>Create your account</h3>
        <div class="f" data-k="email"><label for="email">Email</label><div class="box"><input id="email" type="email" autocomplete="off" aria-describedby="email-err"><i class="badge" aria-hidden="true"></i></div><div class="err" id="email-err" aria-live="polite"></div></div>
        <div class="f" data-k="pass"><label for="pass">Password</label><div class="box"><input id="pass" type="text" autocomplete="off" aria-describedby="pass-req pass-err"><i class="badge" aria-hidden="true"></i></div>
          <div class="req" id="pass-req"><span data-r="len">8+ characters</span><span data-r="num">A number</span></div><div class="err" id="pass-err" aria-live="polite"></div></div>
        <div class="row"><button class="btn" type="submit">Create account</button><span class="done" aria-live="polite"></span></div>
      </form>
      <div class="tally"><span>Keystrokes met with an error: <b class="early">0</b></span><span>Submit attempts: <b class="subs">0</b></span></div>
      <p class="caption"></p>`;
    const form = stage.querySelector('form');
    const F = Object.fromEntries(['email', 'pass'].map((k) => {
      const root = stage.querySelector(`[data-k=${k}]`);
      return [k, { root, input: root.querySelector('input'), err: root.querySelector('.err'), shown: false, left: false, typing: false }];
    }));
    const [early, subs, done, caption] = ['.early', '.subs', '.done', '.caption'].map((x) => stage.querySelector(x));
    const reqs = stage.querySelectorAll('.req span');
    let mode = 'eager';
    let submitted = false;
    let earlyN = 0;
    let subN = 0;
    let gen = 0;

    const paint = (k, onSubmit = false) => {
      const f = F[k];
      const v = f.input.value;
      const ok = RULES[k].ok(v);
      let show;   // 'good' | 'bad' | null
      if (mode === 'eager') show = v ? (ok ? 'good' : 'bad') : null;
      else if (mode === 'blur') show = (f.left || f.shown) && v ? (ok ? 'good' : 'bad') : (f.shown && !ok ? 'bad' : null);
      else show = onSubmit || submitted ? (ok ? 'good' : 'bad') : null;
      if (mode === 'submit' && !onSubmit && submitted) return; // late validation only updates when you press the button again
      if (show === 'bad' && f.typing && !f.left) earlyN++;
      if (show === 'bad') f.shown = true;
      f.root.classList.toggle('is-bad', show === 'bad');
      f.root.classList.toggle('is-ok', show === 'good');
      f.input.setAttribute('aria-invalid', String(show === 'bad'));
      f.err.textContent = show === 'bad' ? RULES[k].msg : '';
      early.textContent = earlyN;
      early.classList.toggle('hot', earlyN > 0);
    };
    const reqPaint = () => {
      const v = F.pass.input.value;
      const live = mode !== 'submit';
      reqs[0].classList.toggle('met', live && v.length >= 8);
      reqs[1].classList.toggle('met', live && /\d/.test(v));
    };
    const reset = () => {
      gen++;
      submitted = false; earlyN = 0; subN = 0;
      subs.textContent = '0'; done.textContent = '';
      for (const k in F) Object.assign(F[k], { shown: false, left: false, typing: false }), F[k].root.classList.remove('typing');
    };

    for (const [k, f] of Object.entries(F)) {
      f.input.addEventListener('focus', () => { f.typing = true; });
      f.input.addEventListener('input', () => { f.typing = true; done.textContent = ''; paint(k); reqPaint(); });
      f.input.addEventListener('blur', () => { f.typing = false; f.left = true; paint(k); });
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitted = true;
      subs.textContent = ++subN;
      for (const k in F) { F[k].left = true; paint(k, true); }
      done.textContent = Object.keys(F).every((k) => RULES[k].ok(F[k].input.value)) ? '✓ Account created' : '';
    });

    // Simulated typist: types each field character by character, then moves on (a fake blur).
    const play = () => {
      reset();
      for (const k in F) { F[k].input.value = ''; paint(k); }
      reqPaint();
      const my = gen;
      const steps = [];
      const focus = (k, on) => { F[k].root.classList.toggle('typing', on); F[k].typing = on; };
      for (const [op, k, text] of SCRIPT) {
        if (op === 'type') {
          steps.push(() => focus(k, true));
          for (const ch of text) steps.push(() => { F[k].input.value += ch; paint(k); reqPaint(); });
        } else if (op === 'leave') steps.push(() => { focus(k, false); F[k].left = true; paint(k); });
        else if (op === 'submit') steps.push(() => form.requestSubmit());
        else for (let n = 0; n < k; n++) steps.push(() => {});
      }
      let i = 0;
      const tick = () => { if (my !== gen || i >= steps.length) return; steps[i++](); kit.after(kit.reducedMotion ? 40 : 120, tick); };
      tick();
    };

    return (s, changed) => {
      mode = s.when;
      caption.textContent = CAPTION[mode];
      if (changed === 'play') { play(); return; }
      // Default and on mode change: a person halfway through typing their email.
      reset();
      F.email.input.value = 'ana@stud';
      F.pass.input.value = '';
      F.email.typing = true;
      F.email.root.classList.add('typing');
      paint('email'); paint('pass'); reqPaint();
    };
  },
});
