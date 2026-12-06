import { term, toggle, action } from '../kit/term.js';

const TASKS = ['Create your account', 'Name your workspace', 'Pick a theme', 'Connect your calendar', 'Invite a teammate'];
const DONE_AT_START = 3;
const C = 2 * Math.PI * 16; // ring circumference

export default term({
  hook: 'An unfinished task is a tab your brain cannot close',
  explain: [
    'The Zeigarnik effect: people remember interrupted or unfinished tasks better than finished ones. An open loop keeps a little tension running in the background until it is closed.',
    'Interfaces use it by making the unfinished visible: a setup checklist at 3 of 5, a profile that is 80% complete, a series that ends on a cliffhanger. The open item nags, gently, and people come back to close it.',
  ],
  why: 'Showing what is left turns a forgotten setup into a reason to return. Hide it and a half-finished product looks finished, so nobody completes the steps that make it useful. That is why so many apps keep a small “Finish setting up” card on the home screen until you do.',
  rules: [
    'Show unfinished steps as open items, not as silence.',
    'Keep the list short, 3 to 5 steps, so closing every loop feels possible.',
    'Let people dismiss the nag; tension that never ends turns into guilt.',
    'Close the loop visibly: a tick, a full ring, a short “All set”.',
  ],
  related: ['goal-gradient-effect', 'onboarding-ftue', 'empty-states', 'stepper-wizard', 'success-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .gap { transform-origin: 126px 50px; transition: transform .6s var(--ease-out); }
      :host(:hover) .gap, :host(:focus-within) .gap { transform: rotate(40deg); }
    </style>
    <g stroke-width="7" stroke-linecap="round">
      <circle class="stroke-accent" cx="34" cy="50" r="16"/><circle class="stroke-accent" cx="80" cy="50" r="16"/>
      <path class="stroke-accent gap" d="M126 34 A16 16 0 1 1 110 50"/>
    </g>
    <g fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="stroke-accent">
      <path d="M27 50 l5 5 l9 -10"/><path d="M73 50 l5 5 l9 -10"/>
    </g>
  </svg>`,
  thumbAlt: 'Three rings in a row: two closed and ticked, the last one still open with a wide gap',

  controls: {
    show: toggle({ label: 'Show what’s left', value: true }),
    reset: action({ label: 'Start over' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 460px; margin-inline: auto; }
        .rings { display: flex; justify-content: center; gap: var(--space-2); }
        .ring { inline-size: 48px; block-size: 48px; flex: none; transition: opacity var(--dur-3), scale var(--dur-3) var(--ease-out), inline-size var(--dur-3) var(--ease-out), margin var(--dur-3); }
        .ring circle { fill: none; stroke-width: 4; stroke-linecap: round; }
        .ring .bg { stroke: var(--line); }
        .ring .arc { stroke: var(--accent); stroke-dasharray: ${C * 0.62} ${C}; transform: rotate(-90deg); transform-origin: center;
                     transition: stroke-dasharray var(--dur-4) var(--ease-out); }
        .ring .tick { fill: none; stroke: var(--accent); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 20; stroke-dashoffset: 20;
                      transition: stroke-dashoffset var(--dur-3) var(--ease-out) var(--dur-2); }
        .ring.done .arc { stroke-dasharray: ${C} 0; }
        .ring.done .tick { stroke-dashoffset: 0; }
        .ring:not(.done) .arc { animation: tug 2.4s var(--ease-in-out) infinite; }
        @keyframes tug { 50% { stroke-dasharray: ${C * 0.7} ${C}; } }
        .hide .ring:not(.done) { opacity: 0; scale: .6; inline-size: 0; margin-inline: calc(var(--space-2) / -2); }
        .card { display: grid; padding: var(--space-2); }
        .head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); padding: var(--space-3) var(--space-3) var(--space-2); }
        .head h3 { font: 600 var(--step-1) / 1.2 var(--font-ui); }
        .count { font: var(--text-label); color: var(--accent-ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
        .task { inline-size: 100%; display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border: 0; border-radius: var(--radius-2);
                background: none; text-align: start; cursor: pointer; transition: background var(--dur-2); }
        .task:hover { background: var(--surface-2); }
        .box { inline-size: 22px; block-size: 22px; flex: none; display: grid; place-items: center; border-radius: 99px; border: 2px dashed var(--accent);
               color: var(--on-accent); font-size: 13px; font-weight: 800; transition: background var(--dur-2), border-color var(--dur-2); }
        .task[aria-pressed="true"] .box { background: var(--accent); border-style: solid; }
        .task[aria-pressed="true"] .t { color: var(--ink-muted); text-decoration: line-through; text-decoration-color: var(--ink-faint); }
        .task[aria-pressed="false"] .t { font-weight: 600; }
        li { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-3); }
        li > .task { overflow: hidden; min-block-size: 0; }
        .hide li.open { grid-template-rows: 0fr; opacity: 0; }
        .hide li.open .task { padding-block: 0; visibility: hidden; }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; min-block-size: 3em; }
      </style>
      <div class="wrap">
        <div class="rings" aria-hidden="true">${TASKS.map(() => `<svg class="ring" viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle class="arc" cx="20" cy="20" r="16"/><path class="tick" d="M14 20.5l4 4 8-9"/></svg>`).join('')}</div>
        <section class="card raised" aria-label="Setup checklist">
          <div class="head"><h3 class="title">Finish setting up</h3><span class="count" aria-live="polite"></span></div>
          <ul>${TASKS.map((t) => `<li><button class="task" type="button" aria-pressed="false"><span class="box" aria-hidden="true"></span><span class="t">${t}</span></button></li>`).join('')}</ul>
        </section>
        <p class="note"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap'), count = stage.querySelector('.count'), note = stage.querySelector('.note');
    const rings = [...stage.querySelectorAll('.ring')], items = [...stage.querySelectorAll('li')], buttons = items.map((li) => li.querySelector('.task'));
    let done = TASKS.map((_, i) => i < DONE_AT_START), show = true;

    const render = () => {
      const n = done.filter(Boolean).length, left = TASKS.length - n;
      done.forEach((d, i) => {
        rings[i].classList.toggle('done', d);
        items[i].classList.toggle('open', !d);
        buttons[i].setAttribute('aria-pressed', String(d));
        buttons[i].querySelector('.box').textContent = d ? '✓' : '';
      });
      wrap.classList.toggle('hide', !show);
      stage.querySelector('.title').textContent = show ? 'Finish setting up' : 'Your workspace';
      count.textContent = !left ? 'All set ✓' : show ? `${n} of ${TASKS.length} done` : `${n} done`;
      note.textContent = !left
        ? 'Every loop closed. The tension lets go, and the card can finally disappear.'
        : show
          ? `${left === 1 ? 'One ring is' : `${left} rings are`} still open. Feel the little itch to close ${left === 1 ? 'it' : 'them'}? That itch is the effect.`
          : 'With the unfinished hidden, setup looks complete. Nothing nags, so nobody comes back to finish.';
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => { done[i] = !done[i]; render(); }));

    return (s, changed) => {
      if (changed === 'reset' || changed === null) done = TASKS.map((_, i) => i < DONE_AT_START);
      show = s.show;
      render();
    };
  },
});
