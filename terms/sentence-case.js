import { term, choice, toggle } from '../kit/term.js';

// Source strings are written in sentence case; proper nouns keep their capitals in every style.
const TITLE = 'Notification settings';
const GROUPS = [
  ['Email updates', [['Email me when someone mentions me', true], ['Send a weekly summary of my projects', true]]],
  ['Connected apps', [['Sync comments to Google Drive', false], ['Show a preview on the lock screen', true]]],
];
const BUTTONS = ['Reset to defaults', 'Save changes'];
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'for', 'of', 'to', 'in', 'on', 'at', 'by', 'with']);

const CASE = {
  sentence: (s) => s,
  title: (s) => s.split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' '),
  upper: (s) => s.toUpperCase(),
};
const caps = (s) => [...s].filter((c) => c !== c.toLowerCase()).length;
const ALL = [TITLE, ...GROUPS.flatMap(([g, rows]) => [g, ...rows.map((r) => r[0])]), ...BUTTONS];

export default term({
  hook: 'Capitalise like you write a sentence, so capitals still mean something',
  explain: [
    'Sentence case capitalises only the first word and proper nouns: “Save changes”, “Sync comments to Google Drive”. Title Case capitalises most words, and ALL CAPS capitalises everything.',
    'In sentence case a capital carries information: a new label starts here, or this is a name. Title Case spends capitals on every word, so the names stop standing out, and teams argue forever about whether “to” or “With” gets one.',
  ],
  why: 'Interfaces are read in fragments, and sentence case reads like normal writing: quicker to scan, friendlier, and with no arguments over which words get a capital. That’s why many big design systems use it for buttons and menus.',
  rules: [
    'Capitalise the first word and proper nouns; nothing else.',
    'Apply it everywhere: headings, buttons, menus, tabs, labels and settings.',
    'Keep product and brand names exactly as their owners write them.',
    'Use ALL CAPS only for tiny overline labels, with 5–10% extra letter-spacing.',
  ],
  related: ['overline-labels-small-caps', 'microcopy', 'voice-and-tone', 'type-scale', 'text-expansion'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .big { font: 650 15px var(--font-ui); fill: var(--ink); }
      .old { font: 600 11px var(--font-ui); fill: var(--ink-muted); }
      .c { fill: var(--accent); }
      .x { stroke: var(--ink-muted); stroke-width: 1.8; }
      .u { transition: scale .4s var(--ease-spring); transform-origin: 26px 64px; }
      :host(:hover) .u, :host(:focus-within) .u { scale: 1.6 1; }
    </style>
    <text class="old" x="22" y="30"><tspan class="c">S</tspan>ave <tspan class="c">Y</tspan>our <tspan class="c">C</tspan>hanges</text>
    <path class="x" d="M20 26h98"/>
    <text class="big" x="20" y="60"><tspan class="c">S</tspan>ave your changes</text>
    <rect class="fill-accent u" x="20" y="66" width="10" height="3" rx="1.5"/>
  </svg>`,
  thumbAlt: 'A struck-out line with a capital on every word, above a bold line where only the first letter is a capital',

  controls: {
    style: choice({ label: 'Capitalisation', options: { title: 'Title Case', sentence: 'Sentence case', upper: 'ALL CAPS' }, value: 'title' }),
    mark: toggle({ label: 'Highlight capitals', value: true }),
  },

  spot: {
    scene: 'The notification settings in a project app',
    broken: { style: 'title' },
    fixed: { style: 'sentence' },
    answer: 'A capital on nearly every word, so “Google Drive” no longer stands out and nobody agrees whether “to” gets one. Sentence case keeps capitals for first words and names.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .panel-ui { inline-size: min(100%, 460px); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .grp { display: grid; }
        h4 { font: var(--text-label); color: var(--ink-muted); padding-block-end: var(--space-2); }
        .set { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 48px; padding-block: var(--space-2);
               border-block-start: 1px solid var(--line); cursor: pointer; }
        .set:last-child { border-block-end: 1px solid var(--line); }
        .sw { appearance: none; flex: none; margin: 0; inline-size: 40px; block-size: 24px; border-radius: 99px; background: var(--line-strong);
              position: relative; cursor: pointer; transition: background-color var(--dur-2); }
        .sw::after { content: ''; position: absolute; inset: 3px auto 3px 3px; aspect-ratio: 1; border-radius: 99px; background: var(--surface);
                     box-shadow: var(--shadow-1); transition: translate var(--dur-3) var(--ease-spring); }
        .sw:checked { background: var(--accent); }
        .sw:checked::after { translate: 16px 0; }
        .acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); }
        .acts .btn { font-size: var(--step--1); }
        .upper .t { letter-spacing: .04em; }
        .cap { border-radius: 2px; transition: background-color var(--dur-3), box-shadow var(--dur-3), color var(--dur-3); }
        .mark .cap { background: color-mix(in oklch, var(--accent) 28%, transparent); box-shadow: 0 2px 0 var(--accent); }
        .mark .btn:not(.secondary) .cap { background: none; box-shadow: 0 2px 0 var(--on-accent); }
        .stat { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: var(--space-2) var(--space-3);
                margin-block-start: var(--space-5); text-align: center; color: var(--ink-muted); font-size: var(--step--1); }
        .stat b { font: 650 var(--step-3) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; }
        .stat span:last-child { flex-basis: 100%; max-inline-size: 52ch; margin-inline: auto; text-wrap: balance; }
      </style>
      <section class="panel-ui raised" aria-label="Settings mock-up">
        <h3 class="t" data-s="${TITLE}"></h3>
        ${GROUPS.map(([g, rows]) => `
          <div class="grp">
            <h4 class="t" data-s="${g}"></h4>
            ${rows.map(([r, on]) => `<label class="set"><span class="t" data-s="${r}"></span><input type="checkbox" role="switch" class="sw"${on ? ' checked' : ''}></label>`).join('')}
          </div>`).join('')}
        <div class="acts">
          <button type="button" class="btn secondary"><span class="t" data-s="${BUTTONS[0]}"></span></button>
          <button type="button" class="btn"><span class="t" data-s="${BUTTONS[1]}"></span></button>
        </div>
      </section>
      <p class="stat"><b class="n"></b><span>capital letters</span><span class="note caption"></span></p>`;
    const ui = stage.querySelector('.panel-ui');
    const texts = [...stage.querySelectorAll('.t')];
    const n = stage.querySelector('.n');
    const note = stage.querySelector('.note');

    return (s) => {
      ui.classList.toggle('mark', s.mark);
      ui.classList.toggle('upper', s.style === 'upper');
      for (const el of texts) {
        const str = CASE[s.style](el.dataset.s);
        el.replaceChildren(...[...str].map((c) => {
          if (c === c.toLowerCase()) return c;
          const b = el.ownerDocument.createElement('span');
          b.className = 'cap';
          b.textContent = c;
          return b;
        }));
      }
      n.textContent = ALL.reduce((t, str) => t + caps(CASE[s.style](str)), 0);
      note.textContent = {
        title: 'A capital on nearly every word. “Google Drive” no longer stands out, and is it “Sync Comments to” or “Sync Comments To”?',
        sentence: 'Capitals now mean something: a new label starts here, or this is a name, like Google Drive.',
        upper: 'Every letter is a capital: slower to read in runs, and the whole panel shouts.',
      }[s.style];
    };
  },
});
