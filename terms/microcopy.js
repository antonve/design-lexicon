import { term, choice, toggle } from '../kit/term.js';

// Each spot: [generic, considered]. Same slot, same pixels — only the words change.
const SPOTS = [
  ['Add users', 'Invite your team'],
  ['Enter the required information below.', 'They’ll get an email link to join. It expires in 7 days.'],
  ['Input', 'Work emails'],
  ['Invalid entries will be ignored.', 'Paste a whole list. We’ll split it for you.'],
  ['No data', 'No one’s waiting yet. People you invite show up here until they join.'],
  ['Submit', 'Send 2 invites'],
];

const spot = (n, extra = '') =>
  `<span class="mc${extra}" data-n="${n + 1}"><span class="v a">${SPOTS[n][0]}</span><span class="v b">${SPOTS[n][1]}</span></span>`;

export default term({
  hook: 'The smallest words on the screen do the most work',
  explain: [
    'Microcopy is the short text inside an interface: button labels, field labels, hints, empty states, confirmations, error lines. Each piece is a few words, but together they are how the product talks.',
    'Good microcopy answers the question the person has at that exact spot: what happens if I press this, who will see it, what do I do now. Generic microcopy is technically true and answers nothing.',
  ],
  why: 'People scan an interface for the next step, and microcopy is what they land on. One vague word (“Submit”, “No data”) sends them guessing. It’s why good checkout pages say “Pay $48.00” instead of “Continue”.',
  rules: [
    'Answer the question someone has right there: what, who, when or what next.',
    'Use the reader’s words, not the database’s: “Work emails”, not “Input”.',
    'Put real numbers in when you have them: “Send 2 invites”, “expires in 7 days”.',
    'Write every empty state as an invitation, not a dead end.',
  ],
  related: ['action-led-button-labels', 'voice-and-tone', 'empty-states', 'helper-text', 'error-messages'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .lens { transform-origin: 100px 62px; transition: scale .35s var(--ease-spring); }
      :host(:hover) .lens, :host(:focus-within) .lens { scale: 1.12; }
    </style>
    <rect class="fill-surface stroke-muted" x="12.5" y="10.5" width="104" height="80" rx="9"/>
    <rect class="fill-ink" x="24" y="21" width="46" height="7" rx="2"/>
    <rect class="fill-muted" x="24" y="35" width="76" height="4" rx="2"/>
    <rect class="fill-muted" x="24" y="43" width="58" height="4" rx="2"/>
    <rect class="fill-accent" x="68" y="70" width="36" height="11" rx="3"/>
    <g class="lens">
      <line class="stroke-accent" x1="117" y1="79" x2="136" y2="97" stroke-width="7" stroke-linecap="round"/>
      <circle class="fill-surface stroke-accent" cx="100" cy="62" r="24" stroke-width="4"/>
      <rect class="fill-accent" x="81" y="54" width="38" height="16" rx="5"/>
      <rect class="fill-surface" x="88" y="60" width="24" height="4" rx="2"/>
    </g>
  </svg>`,
  thumbAlt: 'A plain dialog with a magnifying glass held over its small confirm control, blowing up the few words on it',

  controls: {
    copy: choice({ label: 'Words', options: { generic: 'Generic', considered: 'Considered' }, value: 'generic' }),
    marks: toggle({ label: 'Mark the microcopy', value: true }),
  },

  spot: {
    scene: 'Inviting teammates to a project tool',
    broken: { copy: 'generic' },
    fixed: { copy: 'considered' },
    answer: 'Every word is true and none answers a question: submit what, ignored how, which data? Specific microcopy says who, what, when and what next in the same spots.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); justify-items: center; }
        .dlg { inline-size: min(100%, 440px); padding: var(--space-5); display: grid; gap: var(--space-5); }
        h3 { font: 650 var(--step-2) / 1.15 var(--font-display); letter-spacing: -0.01em; }
        .sub { color: var(--ink-muted); margin-block-start: var(--space-2); }
        .f { display: grid; gap: var(--space-2); }
        .f label { font: var(--text-label); }
        .box { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-block-size: 48px; padding: 6px;
               border: 1.5px solid var(--line-strong); border-radius: var(--radius-2); background: var(--surface); }
        .tag { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px;
               background: var(--accent-soft); color: var(--accent-ink); font-size: var(--step--1); font-weight: 550; }
        .box input { flex: 1 1 80px; inline-size: 80px; border: 0; background: none; padding: 4px; }
        .box input:focus-visible { outline-offset: 0; }
        .help { font-size: var(--step--1); color: var(--ink-muted); }
        .pend { display: grid; gap: var(--space-2); padding: var(--space-4); border: 1.5px dashed var(--line-strong);
                border-radius: var(--radius-2); }
        .pend .label { font-size: var(--step--2); }
        .pend .mc { font-size: var(--step--1); color: var(--ink-muted); }
        .foot { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--space-3); }

        /* A microcopy spot: both versions share one grid cell, so swapping words never shifts the layout. */
        .mc { position: relative; display: inline-grid; justify-items: start; align-items: start; }
        .mc > .v { grid-area: 1 / 1; border-radius: 4px; box-decoration-break: clone; -webkit-box-decoration-break: clone;
                   transition: opacity var(--dur-3) var(--ease-out), translate var(--dur-3) var(--ease-out), visibility var(--dur-3),
                               box-shadow var(--dur-3) var(--ease-out), background-color var(--dur-3) var(--ease-out); }
        /* The hidden version leaves the flow, so short words never sit in space reserved for long ones. */
        .generic .mc > .b, .considered .mc > .a { position: absolute; inset: 0 auto auto 0; inline-size: max-content; max-inline-size: 100%;
                                                  opacity: 0; visibility: hidden; translate: 0 4px; }
        .btn .mc { justify-items: center; }
        .mc::after { content: attr(data-n); position: absolute; inset-block-start: 3px; inset-inline-start: -23px; z-index: 1;
                     inline-size: 18px; block-size: 18px; display: grid; place-items: center; border-radius: 99px;
                     background: var(--accent); color: var(--on-accent); font: 700 11px / 1 var(--font-ui);
                     scale: 0; transition: scale var(--dur-3) var(--ease-spring); }
        .marks .mc > .v { background: color-mix(in oklch, var(--accent) 22%, transparent); box-shadow: 0 2px 0 var(--accent); }
        .marks .mc::after { scale: 1; }
        .marks .btn .mc > .v { background: none; box-shadow: 0 2px 0 var(--on-accent); }
        /* The button's number sits above it, in neutral colours, instead of accent on accent across its edge. */
        .btn .mc::after { inset-block-start: -30px; inset-inline-start: 50%; margin-inline-start: -9px;
                          background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--line-strong); }
        .stat { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: var(--space-2) var(--space-4);
                font-size: var(--step--1); color: var(--ink-muted); text-align: center; max-inline-size: 52ch; text-wrap: balance; }
        .stat b { font: 650 var(--step-2) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="wrap">
        <section class="dlg raised" aria-label="Invite dialog">
          <header>
            <h3>${spot(0)}</h3>
            <p class="sub">${spot(1)}</p>
          </header>
          <div class="f">
            <label for="emails">${spot(2)}</label>
            <div class="box"><span class="tag">ana@studio.io</span><span class="tag">ben@studio.io</span><input id="emails" autocomplete="off"></div>
            <p class="help">${spot(3)}</p>
          </div>
          <div class="pend"><span class="label">Pending</span>${spot(4)}</div>
          <div class="foot"><button class="btn secondary" type="button">Cancel</button><button class="btn" type="button">${spot(5)}</button></div>
        </section>
        <p class="stat caption"><span><b class="score"></b> questions answered</span><span class="note"></span></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const score = stage.querySelector('.score');
    const note = stage.querySelector('.note');

    return (s) => {
      wrap.classList.toggle('generic', s.copy === 'generic');
      wrap.classList.toggle('considered', s.copy === 'considered');
      wrap.classList.toggle('marks', s.marks);
      score.textContent = `${s.copy === 'generic' ? 0 : SPOTS.length} of ${SPOTS.length}`;
      note.textContent = s.copy === 'generic'
        ? 'Each one is true, and none of them helps. Submit what? Ignored how? Which data?'
        : 'Same dialog. Now every spot answers the question someone has right there: who, what, when or what next.';
    };
  },
});
