import { term, choice, action } from '../kit/term.js';

const ROWS = [
  ['digest', 'Weekly email digest', 'Every Monday morning'],
  ['push', 'Push notifications', 'Replies and mentions'],
  ['sounds', 'Sounds', 'When a message arrives'],
];
const START = { digest: true, push: false, sounds: true };

export default term({
  hook: 'People drive your UI with the map in their head, not the one in your code',
  explain: [
    'A mental model is the story people tell themselves about how something works. Nobody reads your architecture; they borrow a model from something familiar. A switch turns things on. A bin keeps deleted files until you empty it. A cart holds things you have not paid for yet.',
    'When the interface keeps the promises of the model it borrowed, people predict it correctly. When it looks like one thing and behaves like another, they make confident mistakes and never notice.',
  ],
  why: 'Mismatches cause the worst kind of error: the silent one. A toggle switch that secretly waits for a Save button lets people walk away believing a setting changed. That is why phone settings apply the moment you flip them, and forms with a Save button use checkboxes instead of switches.',
  rules: [
    'Borrow a familiar metaphor only if you keep every promise it makes.',
    'Switches act instantly; use checkboxes when a Save button commits the change.',
    'Name things in the user’s words, not your database’s.',
    'Watch five people use it: their wrong guesses reveal their model.',
  ],
  related: ['jakobs-law', 'affordances-signifiers', 'usability-testing', 'recognition-over-recall'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .knob { transition: transform .4s var(--ease-out); }
      :host(:hover) .knob, :host(:focus-within) .knob { transform: translateX(-16px); }
    </style>
    <circle class="fill-surface stroke-muted" cx="42" cy="38" r="28" stroke-width="2"/>
    <circle class="fill-surface stroke-muted" cx="20" cy="76" r="6" stroke-width="2"/>
    <circle class="fill-surface stroke-muted" cx="10" cy="90" r="3.5" stroke-width="2"/>
    <rect class="fill-accent" x="24" y="29" width="36" height="18" rx="9"/>
    <circle class="fill-surface" cx="51" cy="38" r="6"/>
    <rect class="fill-surface stroke-muted" x="82" y="52" width="66" height="40" rx="8" stroke-width="2"/>
    <rect class="fill-accent" x="97" y="62" width="36" height="18" rx="9"/>
    <circle class="fill-surface knob" cx="124" cy="71" r="6"/>
    <path class="stroke-ink" d="M70 30 q 26 -6 40 16" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 6"/>
  </svg>`,
  thumbAlt: 'A thought bubble holding a switch that is on, and the real switch below it in the same position',

  controls: {
    wiring: choice({ label: 'The switches', options: { deferred: 'Wait for Save', instant: 'Act instantly' }, value: 'deferred' }),
    reopen: action({ label: 'Close and reopen' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 520px; margin-inline: auto; }
        .models { display: grid; gap: var(--space-2); }
        .model { display: grid; grid-template-columns: 7.5em 1fr auto; align-items: center; gap: var(--space-3);
                 font-size: var(--step--1); }
        .model > b { font: var(--text-label); color: var(--ink-muted); }
        .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .step { padding: 2px 10px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong);
                font-weight: 600; white-space: nowrap; transition: opacity var(--dur-2), transform var(--dur-3) var(--ease-out); }
        .step.on { background: var(--accent); color: var(--on-accent); box-shadow: none; }
        .step.extra { background: color-mix(in oklch, var(--warning) 22%, var(--surface)); box-shadow: inset 0 0 0 1px var(--warning); }
        .arrow { color: var(--ink-faint); }
        .verdict { font: var(--text-label); white-space: nowrap; }
        .verdict.match { color: var(--success); } .verdict.miss { color: var(--danger); }
        .wrap:not(.deferred) .extra, .wrap:not(.deferred) .extra + .arrow { display: none; }

        .sheet { overflow: clip; transition: opacity var(--dur-2), scale var(--dur-3) var(--ease-out); }
        .sheet.closing { opacity: 0; scale: .96; }
        .head { display: flex; justify-content: space-between; align-items: baseline; padding: var(--space-4) var(--space-4) var(--space-2); }
        .head h3 { font: 600 var(--step-1) / 1.2 var(--font-ui); }
        .item { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--line);
                transition: background var(--dur-3); }
        .item.lost { background: color-mix(in oklch, var(--danger) 14%, transparent); }
        .item .txt { flex: 1; display: grid; }
        .item .txt span { font-size: var(--step--1); color: var(--ink-muted); }
        .pending { inline-size: 8px; block-size: 8px; border-radius: 99px; background: var(--warning); opacity: 0; transition: opacity var(--dur-2); }
        .item.dirty .pending { opacity: 1; }
        .sw { position: relative; inline-size: 46px; block-size: 28px; flex: none; border: 0; border-radius: 99px; padding: 0; cursor: pointer;
              background: var(--line-strong); transition: background var(--dur-2); }
        .sw::after { content: ''; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 22px; block-size: 22px;
                     border-radius: 99px; background: var(--surface-raised); box-shadow: var(--shadow-1); transition: translate var(--dur-3) var(--ease-out); }
        .sw[aria-checked="true"] { background: var(--accent); }
        .sw[aria-checked="true"]::after { translate: 18px 0; }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4);
                border-block-start: 1px solid var(--line); background: var(--surface-2); }
        .foot .btn { min-block-size: 36px; }
        .foot .btn:disabled { opacity: .45; cursor: default; }
        .wrap:not(.deferred) .foot { display: none; }
        .saved { font: var(--text-label); color: var(--success); opacity: 0; transition: opacity var(--dur-3); }
        .saved.show { opacity: 1; }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; min-block-size: 3em; }
        @container (inline-size < 420px) { .model { grid-template-columns: 1fr auto; } .model > .flow { grid-row: 2; grid-column: 1 / -1; } }
      </style>
      <div class="wrap">
        <div class="models" aria-label="Two models of a switch" role="group">
          <div class="model"><b>In their head</b><span class="flow"><span class="step">Flip</span><span class="arrow">→</span><span class="step on">It’s on</span></span><span></span></div>
          <div class="model"><b>In this app</b><span class="flow"><span class="step">Flip</span><span class="arrow">→</span><span class="step extra">Find Save</span><span class="arrow">→</span><span class="step on">It’s on</span></span><span class="verdict"></span></div>
        </div>
        <section class="sheet raised" aria-label="Notification settings">
          <div class="head"><h3>Notifications</h3><span class="saved" aria-hidden="true">✓ Saved</span></div>
          <ul>${ROWS.map(([k, name, sub]) => `
            <li class="item" data-k="${k}"><span class="txt">${name}<span>${sub}</span></span><span class="pending" aria-hidden="true"></span>
              <button class="sw" role="switch" aria-checked="false" aria-label="${name}"></button></li>`).join('')}</ul>
          <div class="foot"><span class="count muted"></span><button class="btn save" type="button">Save</button></div>
        </section>
        <p class="note" aria-live="polite"></p>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const wrap = $('.wrap'), sheet = $('.sheet'), note = $('.note'), count = $('.count'), save = $('.save'), saved = $('.saved'), verdict = $('.verdict');
    const items = [...stage.querySelectorAll('.item')];
    let mode = 'deferred';
    let stored = { ...START }, shown = { ...START };

    const render = () => {
      const dirty = items.filter((li) => shown[li.dataset.k] !== stored[li.dataset.k]);
      for (const li of items) {
        li.querySelector('.sw').setAttribute('aria-checked', String(shown[li.dataset.k]));
        li.classList.toggle('dirty', dirty.includes(li));
      }
      count.textContent = dirty.length ? `${dirty.length} unsaved change${dirty.length > 1 ? 's' : ''}` : 'No changes';
      save.disabled = !dirty.length;
    };
    const flashSaved = () => { saved.classList.add('show'); kit.after(1200, () => saved.classList.remove('show')); };

    for (const li of items) li.querySelector('.sw').addEventListener('click', () => {
      const k = li.dataset.k;
      shown[k] = !shown[k];
      if (mode === 'instant') { stored[k] = shown[k]; flashSaved(); note.textContent = 'Flipped and done, exactly like the switch on your wall. Close it; nothing is lost.'; }
      else note.textContent = 'It looks on. Is it? Press “Close and reopen” before you press Save.';
      render();
    });
    save.addEventListener('click', () => { stored = { ...shown }; render(); flashSaved(); note.textContent = 'Saved. Most people would have closed the panel one step earlier.'; });

    const reopen = () => {
      const lost = items.filter((li) => shown[li.dataset.k] !== stored[li.dataset.k]);
      sheet.classList.add('closing');
      kit.after(kit.reducedMotion ? 0 : 260, () => {
        shown = { ...stored };
        render();
        sheet.classList.remove('closing');
        for (const li of lost) { li.classList.add('lost'); kit.after(1400, () => li.classList.remove('lost')); }
        note.textContent = lost.length
          ? `${lost.length} switch${lost.length > 1 ? 'es' : ''} flipped back. It looked done, so you left. The switch borrowed a promise the panel didn’t keep.`
          : 'Everything stayed as you left it. The switch kept the promise it borrowed from the wall.';
        kit.announce(note.textContent);
      });
    };

    return (s, changed) => {
      if (changed === 'reopen') return reopen();
      mode = s.wiring;
      wrap.classList.toggle('deferred', mode === 'deferred');
      verdict.className = `verdict ${mode === 'deferred' ? 'miss' : 'match'}`;
      verdict.textContent = mode === 'deferred' ? '✕ Mismatch' : '✓ Match';
      // Same starting point in both modes: the reader has just flipped Push on.
      stored = { ...START, push: mode === 'instant' };
      shown = { ...START, push: true };
      render();
      note.textContent = mode === 'deferred'
        ? 'Push looks on. Press “Close and reopen” to see whether it really is.'
        : 'Each flip saves itself, the way every switch you have ever used works.';
    };
  },
});
