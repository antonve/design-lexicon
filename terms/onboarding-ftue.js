import { term, choice, action } from '../kit/term.js';

const SLIDES = [
  ['Welcome to Tasks', 'The calm way to plan anything, with your whole team.'],
  ['Boards keep work tidy', 'Every project gets its own board with columns.'],
  ['Drag to move', 'Move cards between columns as work moves on.'],
  ['Better together', 'Invite teammates and assign tasks to them.'],
  ['Stay in the loop', 'Turn on notifications so you never miss a change.'],
];
const IDEAS = ['Book flights', 'Draft the invite', 'Call the venue', 'Pick a date'];

export default term({
  hook: 'Skip the tour: get people to their first small win in one step',
  explain: [
    'Onboarding, or the first-time user experience (FTUE), is everything someone meets before the product has proved itself to them: sign-up, empty screens, hints and setup. Its only job is to reach the first moment of real value, often called the "aha", as fast as possible.',
    'Feature tours explain the product before people care. Learning by doing works better: an empty state that invites the first action, sensible defaults, and a short checklist that teaches one thing at a time, right where it happens.',
  ],
  why: 'Design tools that open on a blank canvas with one glowing "start here" keep far more sign-ups than ones that open on a carousel. People decide in the first session whether a product is worth keeping, and tours get skipped.',
  rules: [
    'Make the first useful action possible in 1 step from the first screen.',
    'Teach in context, at the moment a feature is needed, not upfront.',
    'Use a 3–5 item checklist with visible progress; let people dismiss it.',
    'Ask only what you need now; defer settings, invites and profiles.',
  ],
  related: ['empty-states', 'progressive-disclosure', 'contextual-help', 'sensible-defaults', 'goal-gradient-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ring { stroke-dasharray: 100; stroke-dashoffset: 67; transition: stroke-dashoffset .6s var(--ease-out); }
      :host(:hover) .ring { stroke-dashoffset: 34; }
    </style>
    <circle class="stroke-muted" cx="40" cy="50" r="22" stroke-width="7" pathLength="100"/>
    <circle class="stroke-accent ring" cx="40" cy="50" r="22" stroke-width="7" pathLength="100" stroke-linecap="round" transform="rotate(-90 40 50)"/>
    <rect class="fill-accent" x="78" y="22" width="14" height="14" rx="4"/>
    <path d="M81.5 29 l3 3 l5-6" stroke="var(--on-accent)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect class="fill-ink" x="98" y="25" width="46" height="8" rx="3"/>
    <rect class="stroke-muted" x="78" y="44" width="14" height="14" rx="4" stroke-width="2"/>
    <rect class="fill-muted" x="98" y="47" width="38" height="8" rx="3"/>
    <rect class="stroke-muted" x="78" y="66" width="14" height="14" rx="4" stroke-width="2"/>
    <rect class="fill-muted" x="98" y="69" width="30" height="8" rx="3"/>
  </svg>`,
  thumbAlt: 'A progress ring one third full beside a three-item checklist with the first item ticked',

  controls: {
    approach: choice({ label: 'First run', options: { tour: 'Feature tour', doing: 'Learn by doing' }, value: 'tour' }),
    restart: action({ label: 'Start over' }),
  },

  spot: {
    scene: 'The first thing a new user sees after signing up for a task app',
    broken: { approach: 'tour' },
    fixed: { approach: 'doing' },
    answer: 'A five-slide feature tour blocks an empty app, so people click through talk before making anything and forget it. Open on the first real action and teach each step where it happens.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, ol, ul { margin: 0; }
        [hidden] { display: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); align-items: center; }
        .app { position: relative; min-inline-size: 0; min-block-size: 320px; display: grid; grid-template: auto 1fr / minmax(0, 1fr); overflow: hidden;
               border-radius: var(--radius-4); border: 1px solid var(--line-strong); background: var(--surface); box-shadow: var(--shadow-2); }
        .bar { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); font: 650 var(--step-0) / 1 var(--font-display); }
        .bar::before { content: ''; inline-size: 14px; block-size: 14px; border-radius: 4px; background: var(--accent); }
        .board { padding: var(--space-4); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); align-content: start; }
        .add { display: flex; gap: var(--space-2); }
        .add input { flex: 1; inline-size: 0; min-inline-size: 0; min-block-size: 40px; padding-inline: var(--space-3); border-radius: var(--radius-2); border: 1px solid var(--line-strong); background: var(--surface); }
        .add .btn { min-block-size: 40px; }
        .glow .add .btn { animation: glow 1.6s var(--ease-in-out) infinite; }
        .tasks { list-style: none; padding: 0; display: grid; gap: 6px; }
        .tasks li { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); border-radius: var(--radius-2);
                    background: var(--surface-2); border: 1px solid var(--line); font-size: var(--step--1); animation: land var(--dur-4) var(--ease-spring); }
        .tasks li::before { content: ''; inline-size: 14px; block-size: 14px; border-radius: 4px; border: 2px solid var(--line-strong); flex: none; }
        .tasks .due { margin-inline-start: auto; font: var(--text-label); color: var(--accent-ink); }
        .empty { display: grid; justify-items: center; gap: 4px; padding: var(--space-5) var(--space-3); text-align: center; color: var(--ink-muted); font-size: var(--step--1);
                 border: 1px dashed var(--line-strong); border-radius: var(--radius-3); }
        .empty b { color: var(--ink); font: 600 var(--step-0) / 1.3 var(--font-display); }
        .empty[hidden] { display: none; }
        .check { display: grid; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-3); background: var(--accent-tint); border: 1px solid var(--accent-soft); }
        .check h4 { display: flex; justify-content: space-between; font: var(--text-label); }
        .prog { block-size: 6px; border-radius: 99px; background: var(--accent-soft); overflow: hidden; }
        .prog i { display: block; block-size: 100%; inline-size: var(--p, 0%); background: var(--accent); border-radius: inherit; transition: inline-size var(--dur-4) var(--ease-out); }
        .check ul { list-style: none; padding: 0; display: grid; gap: 4px; font-size: var(--step--1); }
        .check li { display: flex; align-items: center; gap: var(--space-2); }
        .check li::before { content: ''; inline-size: 14px; block-size: 14px; border-radius: 99px; border: 2px solid var(--line-strong); flex: none; transition: background var(--dur-3), border-color var(--dur-3); }
        .check li.done::before { background: var(--accent); border-color: var(--accent); }
        .check li.done span { color: var(--ink-muted); text-decoration: line-through; }
        .check li button { margin-inline-start: auto; border: 0; background: none; color: var(--accent-ink); font: var(--text-label); cursor: pointer; padding: 4px; }
        .scrim { position: absolute; inset: 0; display: grid; place-items: center; padding: var(--space-4); background: oklch(20% 0.02 260 / .45);
                 transition: opacity var(--dur-3); }
        .scrim[hidden] { display: none; }
        .modal { inline-size: min(100%, 300px); display: grid; gap: var(--space-3); padding: var(--space-5) var(--space-4) var(--space-4); text-align: center;
                 border-radius: var(--radius-4); background: var(--surface-raised); box-shadow: var(--shadow-3); }
        .modal .art { block-size: 72px; border-radius: var(--radius-3); background: var(--accent-soft); display: grid; place-items: center;
                      font: 600 var(--step-4) / 1 var(--font-display); color: var(--accent-ink); }
        .modal h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .modal p { font-size: var(--step--1); color: var(--ink-muted); }
        .dots { display: flex; justify-content: center; gap: 6px; }
        .dots i { inline-size: 6px; block-size: 6px; border-radius: 99px; background: var(--line-strong); transition: inline-size var(--dur-3) var(--ease-out), background var(--dur-3); }
        .dots i.on { inline-size: 18px; background: var(--accent); }
        .modal .row2 { display: flex; justify-content: space-between; align-items: center; }
        .skip { border: 0; background: none; color: var(--ink-muted); font: var(--text-label); cursor: pointer; padding: var(--space-2); }
        .meter { display: grid; gap: var(--space-3); }
        .meter .big { font: 650 var(--step-5) / .9 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.03em; transition: color var(--dur-3); }
        .meter .big.win { color: var(--success); }
        .meter .lbl { font: var(--text-label); color: var(--ink-muted); }
        .meter p { margin: 0; text-align: start; max-inline-size: 40ch; }
        .meter p b { color: var(--ink); }
        @keyframes land { from { opacity: 0; translate: 0 -8px; scale: .96; } }
        @keyframes glow { 50% { box-shadow: 0 0 0 6px color-mix(in oklch, var(--accent) 25%, transparent); } }
      </style>
      <div class="wrap">
        <div class="app">
          <p class="bar">Tasks</p>
          <div class="board">
            <div class="check" hidden>
              <h4><span>Get started</span><span class="pct">0 of 3</span></h4>
              <div class="prog"><i></i></div>
              <ul>
                <li data-k="task"><span>Add your first task</span></li>
                <li data-k="date"><span>Give it a due date</span><button type="button" data-do="date">Do it</button></li>
                <li data-k="invite"><span>Invite a teammate</span><button type="button" data-do="invite">Do it</button></li>
              </ul>
            </div>
            <form class="add"><input aria-label="New task" placeholder="What needs doing?"><button class="btn" type="submit">Add task</button></form>
            <ul class="tasks"></ul>
            <div class="empty"><b>No tasks yet</b>Your list is empty.</div>
          </div>
          <div class="scrim" role="dialog" aria-modal="true" aria-label="Product tour">
            <div class="modal">
              <div class="art" aria-hidden="true"></div>
              <h3></h3><p class="txt"></p>
              <div class="dots" aria-hidden="true">${SLIDES.map(() => '<i></i>').join('')}</div>
              <div class="row2"><button class="skip" type="button">Skip tour</button><button class="btn next" type="button">Next</button></div>
            </div>
          </div>
        </div>
        <div class="meter">
          <span class="lbl">Clicks before you made anything</span>
          <span class="big">0</span>
          <p class="say caption" aria-live="polite"></p>
        </div>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const app = $('.app');
    const scrim = $('.scrim');
    const big = $('.big');
    const say = $('.say');
    const tasks = $('.tasks');
    let mode = 'tour';
    let slide = 0;
    let clicks = 0;
    let made = false;
    let skippedAt = 0; // slide number the reader skipped on, 0 if they read the whole tour
    const done = new Set();

    function paint() {
      big.textContent = String(clicks);
      big.classList.toggle('win', made);
      const [h, p] = SLIDES[slide];
      $('.modal h3').textContent = h;
      $('.txt').textContent = p;
      $('.art').textContent = String(slide + 1);
      $('.next').textContent = slide === SLIDES.length - 1 ? 'Get started' : 'Next';
      [...stage.querySelectorAll('.dots i')].forEach((d, i) => d.classList.toggle('on', i === slide));
      $('.empty').hidden = tasks.children.length > 0 || mode === 'doing' || !scrim.hidden; // never show through the tour's scrim
      const check = $('.check');
      check.hidden = mode !== 'doing';
      for (const li of check.querySelectorAll('li')) li.classList.toggle('done', done.has(li.dataset.k));
      for (const b of check.querySelectorAll('li button')) b.hidden = done.has(b.dataset.do) || !made;
      $('.pct').textContent = `${done.size} of 3`;
      $('.prog').style.setProperty('--p', `${(done.size / 3) * 100}%`);
      app.classList.toggle('glow', mode === 'doing' && !made && !kit.reducedMotion);
      say.innerHTML = made
        ? mode === 'doing'
          ? `<b>Aha in ${clicks} click${clicks === 1 ? '' : 's'}.</b> The checklist now teaches the next thing, right where it happens.`
          : skippedAt
            ? `<b>${clicks} clicks</b> to make one task, and you skipped the tour on slide ${skippedAt}. Most people do; it taught nothing.`
            : `<b>${clicks} clicks</b> to make one task. Can you name what slide 3 said?`
        : mode === 'tour'
          ? scrim.hidden ? 'Tour over. Now the real work starts, from an empty screen.' : `Slide ${slide + 1} of ${SLIDES.length}. Nothing has happened yet; the product is still talking.`
          : 'The first screen is the first action. Type a task, or just press Add task.';
    }

    function reset() {
      slide = 0; clicks = 0; made = false; skippedAt = 0; done.clear();
      tasks.replaceChildren();
      $('.add input').value = '';
      scrim.hidden = mode !== 'tour';
      $('.board').inert = mode === 'tour';
      paint();
    }

    const closeTour = () => { scrim.hidden = true; $('.board').inert = false; $('.add input').focus({ preventScroll: true }); };
    $('.next').addEventListener('click', () => {
      clicks++;
      if (slide < SLIDES.length - 1) slide++; else closeTour();
      paint();
    });
    $('.skip').addEventListener('click', () => { clicks++; skippedAt = slide + 1; closeTour(); paint(); });
    $('.add').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('.add input');
      const li = stage.ownerDocument.createElement('li');
      li.textContent = input.value.trim() || IDEAS[tasks.children.length % IDEAS.length];
      tasks.append(li);
      input.value = '';
      if (!made) { clicks++; made = true; }
      done.add('task');
      paint();
    });
    $('.check').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      done.add(b.dataset.do);
      if (b.dataset.do === 'date' && tasks.firstElementChild) {
        tasks.firstElementChild.insertAdjacentHTML('beforeend', '<span class="due">Tomorrow</span>');
      }
      paint();
    });

    return (s, changed) => {
      if (changed === null || changed === 'approach' || changed === 'restart') { mode = s.approach; reset(); }
    };
  },
});
