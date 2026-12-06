import { term, choice, toggle } from '../kit/term.js';

const DIALOGS = [
  { title: 'Delete 3 files?', body: 'They’ll be removed from every shared folder, for everyone. This can’t be undone.',
    vague: ['Cancel', 'OK'], action: ['Keep files', 'Delete 3 files'], danger: true },
  { title: 'Unsaved changes', body: 'You edited the pricing page. Leave without saving your edits?',
    vague: ['No', 'Yes'], action: ['Keep editing', 'Discard changes'], danger: true },
  { title: 'Try Pro', body: 'Pro is free for 14 days, then $12 a month. Cancel anytime from Settings.',
    vague: ['Back', 'Submit'], action: ['Maybe later', 'Start free trial'] },
];
const wc = (s) => s.split(/\s+/).length;

export default term({
  hook: 'Could someone choose correctly if the buttons were the only words they read?',
  explain: [
    'An action-led label starts with a verb and names the thing it acts on: “Delete 3 files”, “Start free trial”, “Keep editing”. “OK”, “Yes” and “Submit” only make sense after reading everything around them.',
    'People skim a dialog and jump straight to the buttons. When the label carries the meaning, the body text becomes a backup instead of a prerequisite.',
  ],
  why: 'Generic labels make every choice look the same, so the risky one gets clicked out of habit; “Yes / No” under “Leave without saving?” is a classic way to lose work. That’s why careful products write the outcome on the button.',
  rules: [
    'Start with a verb; add the object when the verb alone is ambiguous.',
    'Keep it to 1–3 words; it’s a label, not a sentence.',
    'Never use “OK”, “Yes” or “Submit” for a choice with consequences.',
    'Prefer a specific safe option too: “Keep files” next to “Delete files”.',
  ],
  related: ['button-hierarchy', 'microcopy', 'undo-over-confirm', 'modals-sheets-drawers-popovers', 'front-loading'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .t { font: 700 10.5px var(--font-ui); text-anchor: middle; }
      .on { fill: var(--on-accent); } .x { stroke: var(--danger); stroke-width: 2.5; stroke-linecap: round; }
      .new { transform-origin: 108px 67px; transition: scale .35s var(--ease-spring); }
      :host(:hover) .new, :host(:focus-within) .new { scale: 1.08; }
    </style>
    <rect class="fill-surface stroke-muted" x="10.5" y="8.5" width="139" height="83" rx="9"/>
    <rect class="fill-muted" x="22" y="20" width="60" height="7" rx="2"/>
    <rect class="fill-muted" x="22" y="34" width="112" height="4" rx="2" opacity=".6"/>
    <rect class="fill-muted" x="22" y="42" width="88" height="4" rx="2" opacity=".6"/>
    <rect class="fill-muted" x="20" y="58" width="30" height="18" rx="5"/>
    <text class="t fill-ink" x="35" y="71" opacity=".55">OK</text>
    <path class="x" d="M18 67h34"/>
    <path class="stroke-muted" d="M56 67h6m-3-3 3 3-3 3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="new">
      <rect class="fill-accent" x="68" y="56" width="80" height="22" rx="6"/>
      <text class="t on" x="108" y="71">Delete 3 files</text>
    </g>
  </svg>`,
  thumbAlt: 'A dialog whose vague two-letter choice is struck out and replaced by one reading “Delete 3 files”',

  controls: {
    labels: choice({ label: 'Labels', options: { vague: 'Generic', action: 'Verb + object' }, value: 'vague' }),
    skim: toggle({ label: 'Read like a skimmer', value: true }),
  },

  spot: {
    scene: 'Three dialogs, read the way people really read them',
    broken: { labels: 'vague', skim: true },
    fixed: { labels: 'action', skim: true },
    answer: 'With the body text skimmed, “OK”, “Yes” and “Submit” say nothing about what happens. Verb + object labels (“Delete 3 files”, “Discard changes”) carry the decision on their own.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        .grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); }
        .dlg { position: relative; display: grid; grid-template-rows: auto 1fr auto; gap: var(--space-2); padding: var(--space-4) var(--space-4) var(--space-4); }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .body { color: var(--ink-muted); font-size: var(--step--1); }
        .read { transition: filter var(--dur-4) var(--ease-out), opacity var(--dur-4) var(--ease-out); }
        .skim .read { filter: blur(5px); opacity: .55; }
        .acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); margin-block-start: var(--space-3); }
        .acts .btn { min-block-size: 44px; padding-inline: var(--space-4); font-size: var(--step--1); }
        /* Same colour in both modes, so only the words change. */
        .btn.danger { background: var(--danger); color: var(--surface); }
        .lbl { position: relative; display: grid; justify-items: center; }
        .lbl > span { grid-area: 1 / 1; white-space: nowrap; transition: opacity var(--dur-3) var(--ease-out), visibility var(--dur-3); }
        /* The hidden label leaves the flow, so each button is sized to the words it shows. */
        .vague .lbl .a, .action .lbl .v { position: absolute; inset-block-start: 0; inset-inline-start: 50%; translate: -50% 0; opacity: 0; visibility: hidden; }
        .tag { position: absolute; inset-block-start: var(--space-3); inset-inline-end: var(--space-3); font: var(--text-label);
               font-size: var(--step--2); color: var(--accent-ink); background: var(--accent-soft); padding: 2px 8px; border-radius: 99px;
               opacity: 0; transition: opacity var(--dur-3); }
        .skim .tag { opacity: 1; }
        .foot { display: grid; justify-items: center; gap: var(--space-2); text-align: center; }
        .meter { display: grid; justify-items: center; gap: var(--space-1); color: var(--ink-muted); font-size: var(--step--1); }
        .meter b { font: 650 var(--step-3) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; }
        .note { font-size: var(--step--1); color: var(--ink-muted); max-inline-size: 56ch; text-wrap: balance; }
      </style>
      <div class="wrap">
        <div class="grid">
          ${DIALOGS.map((d) => `
            <section class="dlg raised" aria-label="${d.title}">
              <h3 class="read">${d.title}</h3>
              <p class="body read">${d.body}</p>
              <span class="tag" aria-hidden="true">skimming</span>
              <div class="acts">
                <button type="button" class="btn secondary"><span class="lbl"><span class="v">${d.vague[0]}</span><span class="a">${d.action[0]}</span></span></button>
                <button type="button" class="btn${d.danger ? ' danger' : ''}"><span class="lbl"><span class="v">${d.vague[1]}</span><span class="a">${d.action[1]}</span></span></button>
              </div>
            </section>`).join('')}
        </div>
        <div class="foot">
          <p class="meter"><b class="n"></b><span>words to read before you can choose safely</span></p>
          <p class="note caption"></p>
        </div>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const n = stage.querySelector('.n');
    const note = stage.querySelector('.note');
    // Generic: you must read the whole dialog. Action-led: the primary label alone carries the decision.
    const words = {
      vague: Math.round(DIALOGS.reduce((t, d) => t + wc(d.title) + wc(d.body) + 2, 0) / DIALOGS.length),
      action: Math.round(DIALOGS.reduce((t, d) => t + wc(d.action[1]), 0) / DIALOGS.length),
    };

    return (s) => {
      wrap.classList.toggle('vague', s.labels === 'vague');
      wrap.classList.toggle('action', s.labels === 'action');
      wrap.classList.toggle('skim', s.skim);
      n.textContent = `${s.labels === 'vague' ? '~' : ''}${words[s.labels]}`;
      note.textContent = s.labels === 'vague'
        ? (s.skim ? 'Skimming, like everyone does: which “OK” deletes files for everyone? Which “Yes” throws away your edits?'
                  : 'Every word has to be read before “Yes” means anything, and the risky choice looks like the safe one.')
        : (s.skim ? 'Still blurred, still obvious. The buttons alone tell you what happens.'
                  : 'Each button names its verb and object. Delete the body text and you could still decide.');
    };
  },
});
