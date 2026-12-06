import { term, toggle } from '../kit/term.js';

// A typeset page, broken by hand so the demo is identical at every width. [text, indent?, flag?]
const BAD = [
  ['and the harbour went dark.', false, 'widow'],
  ['The next morning the town smelled of', true],
  ['salt and diesel. Nobody spoke about the'],
  ['lamps, though everyone had seen them'],
  ['burning, one by one, along the sea wall'],
  ['until the last of them guttered and'],
  ['died.', false, 'runt'],
  ['By noon the ferry had already left,', true, 'orphan'],
];
const GOOD = [
  ['one by one the lamps went out', false, 'ok'],
  ['and the harbour went dark.', false, 'ok'],
  ['The next morning the town smelled of', true],
  ['salt and diesel. Nobody spoke about'],
  ['the lamps, though everyone had seen'],
  ['them burning, one by one, along the'],
  ['sea wall until the last of them'],
  ['guttered and died.', false, 'ok'],
];
const NOTES = {
  widow: ['Widow', 'The last line of a paragraph, stranded alone at the top of a new page.'],
  runt: ['Runt', 'A single word on a paragraph’s last line. On the web this is often what people mean by "orphan".'],
  orphan: ['Orphan', 'The first line of a paragraph, left alone at the bottom of a page.'],
};

export default term({
  hook: 'An orphan has no past, a widow has no future: never leave a line alone',
  explain: [
    'When text breaks across pages or columns, a paragraph can leave one line behind. An orphan is a first line stranded at the bottom of a page; a widow is a last line stranded at the top of the next one. A related flaw is the runt: a paragraph that ends on a single word.',
    'In CSS, `orphans` and `widows` set the minimum number of lines kept together at a break (they apply in print and multi-column layout). For runts on screen, `text-wrap: pretty` reflows the last lines of a paragraph.',
  ],
  why: 'A stray line at the top of a page reads like a fragment, and a one-word last line leaves a hole that looks like a mistake. Magazine typesetters fix every one; on the web, two CSS properties do most of the work.',
  rules: [
    'Keep at least 2 lines of a paragraph on each side of a break: `orphans: 2; widows: 2`.',
    'Use `text-wrap: pretty` on paragraphs to avoid one-word last lines.',
    'In print styles, keep headings with the text that follows: `break-after: avoid`.',
  ],
  related: ['text-wrap-balance-pretty', 'measure-line-length', 'vertical-rhythm', 'truncation-line-clamp'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .stray { transition: translate .5s var(--ease-out); }
      :host(:hover) .stray, :host(:focus-within) .stray { translate: -68px 66px; }
    </style>
    <rect class="fill-surface" x="10" y="8" width="66" height="84" rx="3"/><rect class="fill-surface" x="84" y="8" width="66" height="84" rx="3"/>
    <g class="fill-muted">
      <rect x="18" y="18" width="50" height="5" rx="2.5"/><rect x="18" y="28" width="50" height="5" rx="2.5"/><rect x="18" y="38" width="46" height="5" rx="2.5"/>
      <rect x="18" y="48" width="50" height="5" rx="2.5"/><rect x="18" y="58" width="50" height="5" rx="2.5"/><rect x="18" y="68" width="48" height="5" rx="2.5"/>
      <rect x="92" y="34" width="50" height="5" rx="2.5"/><rect x="92" y="44" width="50" height="5" rx="2.5"/><rect x="92" y="54" width="44" height="5" rx="2.5"/><rect x="92" y="64" width="50" height="5" rx="2.5"/>
    </g>
    <rect class="fill-accent stray" x="92" y="16" width="20" height="6" rx="3"/>
  </svg>`,
  thumbAlt: 'A two-page spread where the right page starts with one short stray stub of a row, set apart from its paragraph',

  controls: {
    fix: toggle({ label: 'Fix the breaks', value: false }),
  },

  spot: {
    scene: 'Page 12 of a short story in an e-reader',
    broken: { fix: false },
    fixed: { fix: true },
    answer: 'One line of the previous paragraph is stranded at the top, a paragraph ends on a single word, and a new paragraph leaves one line alone at the bottom. Carrying lines over or reflowing removes every lone line.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .spread { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }
        @container (min-width: 620px) { .spread { grid-template-columns: auto minmax(0, 1fr); } }
        .page { position: relative; justify-self: center; padding: var(--space-4) var(--space-5) var(--space-6) var(--space-6); inline-size: min(100%, 25.5em);
                font: 400 min(15px, 4cqi)/1.65 var(--font-display); font-variation-settings: 'opsz' 14; }
        .edge { font: 500 11px/1 var(--font-ui); color: var(--ink-faint); display: flex; justify-content: space-between; gap: var(--space-2); }
        .edge.top { margin-block-end: var(--space-3); padding-block-end: var(--space-2); border-block-end: 1px dashed var(--line-strong); }
        .edge.bottom { position: absolute; inset-inline: var(--space-6) var(--space-5); inset-block-end: var(--space-3); padding-block-start: var(--space-2); border-block-start: 1px dashed var(--line-strong); }
        .ln { position: relative; display: block; white-space: nowrap; padding-inline-start: 0; border-radius: 3px; transition: background-color var(--dur-3); }
        .ln.indent { text-indent: 1.4em; }
        .ln[data-flag] { background: color-mix(in oklch, var(--danger) 16%, transparent); }
        .ln[data-flag="ok"] { background: color-mix(in oklch, var(--success) 14%, transparent); }
        .ln[data-flag]::before { content: attr(data-n); position: absolute; inset-inline-end: calc(100% + 8px); inset-block-start: .2em;
              inline-size: 1.4em; block-size: 1.4em; display: grid; place-items: center; border-radius: 99px; text-indent: 0;
              font: 700 10px/1 var(--font-ui); background: var(--danger); color: var(--surface); }
        .ln[data-flag="ok"]::before { content: '✓'; background: var(--success); }
        .gap { display: block; block-size: 1lh; }
        .notes { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; inline-size: 100%; max-inline-size: 30rem; justify-self: center; min-inline-size: 0; }
        .notes li { display: grid; grid-template-columns: 1.6em 1fr; gap: var(--space-3); align-items: start; }
        .notes .n { inline-size: 1.6em; block-size: 1.6em; display: grid; place-items: center; border-radius: 99px; font: 700 11px/1 var(--font-ui); background: var(--danger); color: var(--surface); }
        .notes.ok .n { background: var(--success); }
        .notes b { display: block; font-size: var(--step-0); }
        .notes span { color: var(--ink-muted); font-size: var(--step--1); }
        :host([data-quiz]) .notes, :host([data-quiz]) .ln[data-flag]::before { visibility: hidden; } /* the notes name each fault */
      </style>
      <div class="spread">
        <div class="page surface" aria-label="Page 12 of a short story">
          <div class="edge top"><span>← from page 11</span><span>12</span></div>
          <div class="lines"></div>
          <div class="edge bottom"><span>continues on page 13 →</span></div>
        </div>
        <ul class="notes" aria-live="polite"></ul>
      </div>`;
    const lines = stage.querySelector('.lines');
    const notes = stage.querySelector('.notes');

    return (s) => {
      const rows = s.fix ? GOOD : BAD;
      let n = 0;
      lines.innerHTML = rows.map(([t, indent, flag]) => {
        const num = flag && flag !== 'ok' ? ++n : '';
        return `<span class="ln${indent ? ' indent' : ''}"${flag ? ` data-flag="${flag}" data-n="${num}"` : ''}>${t}</span>`;
      }).join('') + (s.fix ? '<span class="gap"></span>' : '');
      notes.classList.toggle('ok', s.fix);
      notes.innerHTML = s.fix
        ? [['Two lines carried over', 'The previous page gives up one more line, so the paragraph arrives as a pair.'],
           ['No one-word ending', 'The paragraph reflows so its last line holds a phrase, not a single word.'],
           ['Next paragraph moves on', 'Rather than leave its first line alone at the bottom, it starts on page 13.']]
            .map(([b, t]) => `<li><i class="n" aria-hidden="true">✓</i><div><b>${b}</b><span>${t}</span></div></li>`).join('')
        : ['widow', 'runt', 'orphan'].map((k, i) => `<li><i class="n" aria-hidden="true">${i + 1}</i><div><b>${NOTES[k][0]}</b><span>${NOTES[k][1]}</span></div></li>`).join('');
    };
  },
});
