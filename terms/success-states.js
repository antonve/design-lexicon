import { term, choice } from '../kit/term.js';

const CAPTION = {
  silent: 'The button spun and the field emptied. Did it send? People press again, and pay twice.',
  inline: 'Small action, small confirmation: right where you were looking, specific, with an undo.',
  big: 'A full moment of its own. Save this for big milestones, like a first payout, not every transfer.',
};

export default term({
  hook: 'Close the loop: say it worked, say what happened, say what’s next',
  explain: [
    'A success state confirms that an action finished: the message sent, the payment went through, the settings saved.',
    'The best ones are specific (“€120 sent to Ana”, not “Success!”), appear where the person was looking, and point to the next step or an undo. Their size should match the moment: a tick for a save, a full screen for a finished onboarding.',
  ],
  why: 'Silence after an action reads as failure, so people retry: double payments, duplicate posts, three identical tickets. That is why banking apps repeat the amount and recipient after every transfer.',
  rules: [
    'Repeat the specifics back: amount, recipient, item name.',
    'Confirm in place, within about 100ms of the response arriving.',
    'Offer the natural next step or an undo, not a dead end.',
    'Scale the celebration to the stakes; most successes deserve a quiet tick.',
  ],
  related: ['toasts-snackbars', 'undo-over-confirm', 'peak-end-rule', 'microinteractions', 'error-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ck { stroke-dasharray: 40; stroke-dashoffset: 0; }
      :host(:hover) .ck, :host(:focus-within) .ck { animation: draw .6s var(--ease-out); }
      @keyframes draw { from { stroke-dashoffset: 40; } }
    </style>
    <circle class="fill-accent-soft" cx="80" cy="38" r="26"/>
    <circle class="fill-accent" cx="80" cy="38" r="18"/>
    <path class="ck" d="M71 38.5 l6.5 6.5 l12 -13" fill="none" stroke="var(--on-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect class="fill-ink" x="50" y="72" width="60" height="6" rx="3"/>
    <rect class="fill-muted" x="62" y="84" width="36" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'A big filled circle with a tick inside, above a bold line and a smaller line of detail',

  controls: {
    style: choice({ label: 'Confirmation', options: { silent: 'Silent', inline: 'Inline', big: 'Celebrate' }, value: 'inline' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .pay { position: relative; display: grid; gap: var(--space-4); padding: var(--space-5); max-inline-size: 420px; margin-inline: auto; overflow: hidden; }
        .to { display: flex; align-items: center; gap: var(--space-3); }
        .to .avatar { display: grid; place-items: center; font: 700 var(--step--1) / 1 var(--font-ui); color: var(--accent-ink); }
        .to b { display: block; } .to small { color: var(--ink-muted); font-size: var(--step--1); }
        .amt { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        .amt input { font: 650 var(--step-3) / 1.2 var(--font-display); font-variant-numeric: tabular-nums; border: 0; border-block-end: 2px solid var(--line-strong);
                     background: transparent; padding-block: var(--space-1); min-inline-size: 0; inline-size: 100%; }
        .send { min-block-size: 48px; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
                transition: background-color var(--dur-3), color var(--dur-3); }
        .send.done { background: var(--success); color: var(--surface); }
        .send .sp { inline-size: 16px; block-size: 16px; border-radius: 99px; border: 2px solid currentColor; border-inline-end-color: transparent; animation: rot .7s linear infinite; }
        @keyframes rot { to { rotate: 1turn; } }
        .note { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--space-2); font-size: var(--step--1);
                padding: var(--space-3); border-radius: var(--radius-2); background: color-mix(in oklab, var(--success) 10%, var(--surface));
                animation: in var(--dur-3) var(--ease-out); }
        .note b { color: var(--success); }
        .linkb { border: 0; background: none; font-weight: 650; color: var(--accent-ink); cursor: pointer; min-block-size: 32px; text-decoration: underline; text-underline-offset: 3px; }
        @keyframes in { from { opacity: 0; translate: 0 6px; } }
        .big { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: var(--space-2); text-align: center; padding: var(--space-5);
               background: var(--surface-raised); animation: in var(--dur-4) var(--ease-out); }
        .big svg { inline-size: 84px; margin-block-end: var(--space-2); }
        .big .ring { fill: var(--accent-soft); transform-origin: center; transform-box: fill-box; animation: pop var(--dur-4) var(--ease-spring); }
        .big .disc { fill: var(--success); }
        .big .tick { fill: none; stroke: var(--surface); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 44; animation: draw var(--dur-4) var(--ease-out) 150ms backwards; }
        @keyframes pop { from { scale: .4; } } @keyframes draw { from { stroke-dashoffset: 44; } }
        .big h4 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .big p { color: var(--ink-muted); font-size: var(--step--1); }
        .big .row { justify-content: center; margin-block-start: var(--space-3); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="pay surface">
        <div class="to"><span class="avatar">AR</span><span><b>Ana Ruiz</b><small>IBAN ending 4417</small></span></div>
        <label class="amt">Amount (€)<input class="amount" inputmode="decimal" value="120.00"></label>
        <button class="btn send">Send €120.00</button>
        <div class="out" aria-live="polite"></div>
      </div>
      <p class="caption"></p>`;
    const [pay, amount, send, out, caption] = ['.pay', '.amount', '.send', '.out', '.caption'].map((x) => stage.querySelector(x));
    let style = 'inline';
    let gen = 0;
    const money = () => `€${(Number(amount.value) || 0).toFixed(2)}`;

    const reset = () => {
      gen++;
      pay.querySelector('.big')?.remove();
      out.innerHTML = '';
      send.disabled = false;
      send.className = 'btn send';
      if (!amount.value) amount.value = '120.00';
      send.textContent = `Send ${money()}`;
      caption.textContent = 'Press Send.';
    };
    const finish = (sum) => {
      caption.textContent = CAPTION[style];
      if (style === 'silent') {
        send.disabled = false; send.textContent = 'Send'; amount.value = '';
        return;
      }
      if (style === 'inline') {
        send.className = 'btn send done';
        send.textContent = '✓ Sent';
        out.innerHTML = `<div class="note"><span><b>${sum}</b> is on its way to Ana. Arrives in seconds.</span><button class="linkb undo">Undo</button></div>`;
        out.querySelector('.undo').addEventListener('click', () => { reset(); kit.announce('Transfer cancelled'); caption.textContent = 'Cancelled before it left. Undo beats “Are you sure?”'; });
        return;
      }
      pay.insertAdjacentHTML('beforeend', `<div class="big" role="status">
        <svg viewBox="0 0 84 84" aria-hidden="true"><circle class="ring" cx="42" cy="42" r="42"/><circle class="disc" cx="42" cy="42" r="28"/><path class="tick" d="M30 43 l8 8 l16 -18"/></svg>
        <h4>${sum} sent</h4><p>Ana Ruiz will see it in seconds · Ref 4F2-91</p>
        <div class="row"><button class="btn secondary again">Send another</button><button class="btn">Done</button></div></div>`);
      pay.querySelector('.again').addEventListener('click', reset);
      pay.querySelector('.big .btn:not(.secondary)').addEventListener('click', reset);
    };
    send.addEventListener('click', () => {
      if (send.classList.contains('done')) { reset(); return; }
      const my = ++gen;
      const sum = money();
      send.disabled = true;
      send.innerHTML = '<i class="sp" aria-hidden="true"></i> Sending…';
      out.innerHTML = '';
      kit.after(700, () => { if (my === gen) finish(sum); });
    });
    amount.addEventListener('input', () => { if (!send.disabled && !send.classList.contains('done')) send.textContent = `Send ${money()}`; });

    return (s) => {
      style = s.style;
      reset();
      // Silent has no aftermath worth showing: the reader has to press Send and watch nothing happen.
      if (style === 'silent') caption.textContent = 'Press Send and watch closely.';
      else finish(money());
    };
  },
});
