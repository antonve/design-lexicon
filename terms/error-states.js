import { term, choice } from '../kit/term.js';

const NOTE = 'Day 2, Lisbon: tram 28 before 9am, then pastéis at the bakery by the river. Book the Sintra train for Thursday. Ask Inês about the tile museum.';

export default term({
  hook: 'A good error says what happened, that your work is safe, and what to do next',
  explain: [
    'An error state is how a screen behaves when something fails: a save that didn’t go through, a page that couldn’t load, a payment that was declined.',
    'A helpful one says what went wrong in human words, protects whatever the person already typed, and offers a concrete next step, right where the failure happened.',
  ],
  why: 'An error code plus a wiped form makes people redo work and blame themselves; a calm message that keeps the draft and offers Retry turns the same outage into a shrug. Good editors say “offline, saved locally”, not “Error 0x8007”.',
  rules: [
    'Never clear what the user typed because a request failed.',
    'Say what happened in plain words; put codes in small print, if anywhere.',
    'Offer one clear way forward: Retry, Fix this field, Contact support.',
    'Show the error next to the thing that failed, not in a distant corner.',
  ],
  related: ['error-messages', 'inline-validation', 'voice-and-tone', 'error-prevention', 'success-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .danger { fill: var(--danger); } .on-d { fill: var(--surface); }
      .rt { transform-box: fill-box; transform-origin: center; transition: transform .6s var(--ease-out); }
      :host(:hover) .rt, :host(:focus-within) .rt { transform: rotate(-360deg); }
    </style>
    <rect class="fill-surface" x="18" y="12" width="124" height="76" rx="8"/>
    <rect class="danger" x="18" y="12" width="4" height="76" rx="2"/>
    <path class="danger" d="M44 28 l14 24 h-28z"/>
    <rect class="on-d" x="43" y="35" width="2.4" height="9" rx="1"/><circle class="on-d" cx="44.2" cy="47.5" r="1.5"/>
    <rect class="fill-ink" x="68" y="30" width="56" height="6" rx="3"/>
    <rect class="fill-muted" x="68" y="42" width="42" height="5" rx="2.5"/>
    <rect class="fill-muted" x="30" y="62" width="62" height="5" rx="2.5"/>
    <rect class="fill-accent" x="102" y="60" width="30" height="16" rx="8"/>
    <path class="stroke-ink rt" d="M112.5 68 a4.5 4.5 0 1 0 1.3 -3.2 M113.8 61.6 v3.2 h3.2" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`,
  thumbAlt: 'A card with a red warning triangle, two lines of explanation and a circular-arrow button to try again',

  controls: {
    style: choice({ label: 'Failure message', options: { bad: 'Unhelpful', good: 'Helpful' }, value: 'good' }),
  },

  spot: {
    scene: 'A travel notes app, saving while the train goes through a tunnel',
    broken: { style: 'bad' },
    answer: 'The save failed with a raw error code and the note was wiped. Say what happened in plain words, keep the draft, and offer Retry right next to Save.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .ed { display: grid; gap: var(--space-3); padding: var(--space-4); max-inline-size: 560px; margin-inline: auto; }
        .ed > label { font: 650 var(--step-1) / 1.2 var(--font-display); }
        textarea { min-block-size: 112px; resize: vertical; padding: var(--space-3); border: 1px solid var(--line-strong); border-radius: var(--radius-2);
                   background: var(--surface); line-height: 1.5; }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .status { font-size: var(--step--1); color: var(--ink-muted); }
        .status.ok { color: var(--success); font-weight: 600; }
        .msg { display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-2); animation: in var(--dur-3) var(--ease-out); }
        @keyframes in { from { opacity: 0; translate: 0 -6px; } }
        .msg.harsh { background: var(--danger); color: var(--surface); font: 600 var(--step--1) / 1.4 var(--font-mono); grid-template-columns: 1fr auto; align-items: center; }
        .msg.harsh button { border: 0; border-radius: var(--radius-1); background: color-mix(in oklab, var(--surface) 25%, transparent); color: inherit; min-block-size: 32px; padding-inline: var(--space-3); font-weight: 700; cursor: pointer; }
        .msg.kind { background: color-mix(in oklab, var(--danger) 10%, var(--surface)); box-shadow: inset 3px 0 0 var(--danger), inset 0 0 0 1px color-mix(in oklab, var(--danger) 30%, transparent); }
        .part { display: grid; grid-template-columns: 20px 1fr; gap: var(--space-2); align-items: start; font-size: var(--step--1); }
        .part b { font-weight: 650; }
        .n { display: grid; place-items: center; inline-size: 20px; block-size: 20px; border-radius: 99px; background: var(--danger); color: var(--surface);
             font: 700 11px / 1 var(--font-ui); margin-block-start: 1px; }
        .part .row { gap: var(--space-2); }
        .retry { min-block-size: 36px; font-size: var(--step--1); }
        .legend { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); }
        .legend .n { display: inline-grid; margin-inline-end: 6px; vertical-align: -4px; }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="ed surface">
        <label for="note">Trip notes</label>
        <textarea id="note" placeholder="Start writing…"></textarea>
        <div class="slot" aria-live="polite"></div>
        <div class="foot"><span class="status"></span><button class="btn save">Save</button></div>
      </div>
      <div class="legend" hidden><span><i class="n">1</i>What happened</span><span><i class="n">2</i>Your work is safe</span><span><i class="n">3</i>What to do next</span></div>
      <p class="caption"></p>`;
    const [slot, ta, status, save, legend, caption] = ['.slot', 'textarea', '.status', '.save', '.legend', '.caption'].map((x) => stage.querySelector(x));
    let style = 'good';

    const fail = () => {
      status.className = 'status';
      if (style === 'bad') {
        ta.value = '';
        status.textContent = '';
        slot.innerHTML = '<div class="msg harsh" role="alert"><span>Error 0x80072EFD: request failed (ERR_NETWORK).</span><button class="dismiss">OK</button></div>';
        slot.querySelector('.dismiss').addEventListener('click', () => { slot.innerHTML = ''; });
        caption.textContent = 'A code, no cause, no way forward, and your note is gone. Press Save to feel it again.';
      } else {
        status.textContent = 'Not saved yet';
        slot.innerHTML = `<div class="msg kind" role="alert">
          <div class="part"><i class="n">1</i><span><b>Couldn’t save: you’re offline.</b></span></div>
          <div class="part"><i class="n">2</i><span>Your note is kept on this device, nothing is lost.</span></div>
          <div class="part"><i class="n">3</i><span class="row"><button class="btn retry">Retry now</button><span class="muted">or we’ll retry when you reconnect</span></span></div>
        </div>`;
        const retry = slot.querySelector('.retry');
        retry.addEventListener('click', () => {
          retry.disabled = true; retry.textContent = 'Retrying…';
          kit.after(800, () => {
            slot.innerHTML = '';
            status.className = 'status ok';
            status.textContent = '✓ Saved just now';
            caption.textContent = 'Back online, saved, and you never lost a word. Press Save to break it again.';
          });
        });
        caption.textContent = 'Same outage, different experience. Try Retry.';
      }
      legend.hidden = style === 'bad';
    };
    save.addEventListener('click', fail);

    return (s, changed) => {
      style = s.style;
      ta.value = NOTE;
      // First mount (and quiz mode) shows the failure straight away; after that the reader causes it by pressing Save.
      if (changed === null || kit.quiz) { fail(); return; }
      slot.innerHTML = '';
      legend.hidden = true;
      status.className = 'status';
      status.textContent = '';
      caption.textContent = 'Your note is back and the network is still down. Press Save.';
    };
  },
});
