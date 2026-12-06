import { term, choice } from '../kit/term.js';

const ICON = {
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 12v8h12v-8"/>',
  rename: '<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>',
  remove: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const svg = (d, c = '') => `<svg viewBox="0 0 24 24"${c ? ` class="${c}"` : ''} aria-hidden="true">${d}</svg>`;
const FILES = [['Brief.pdf', '1.2 MB'], ['Moodboard.fig', '18 MB'], ['Budget.xlsx', '96 KB'], ['Notes.md', '4 KB']];

const MODES = {
  mouse: { query: '(hover: hover) and (pointer: fine)', rules: 'matches · 3 rules written for it', precision: '±1px', hover: 'Yes', good: true,
    note: 'A cursor is one pixel wide and can hover. Rows can be 36px tall, and the actions can wait out of sight until you point at a row.' },
  touch: { query: '(hover: none) and (pointer: coarse)', rules: 'matches · 0 rules written for it', precision: '±22px', hover: 'No', good: false,
    note: 'Same list on a phone: the actions only appear on hover, and a finger never hovers. The fingertip also covers two 36px rows at once.' },
  adapted: { query: '(hover: none) and (pointer: coarse)', rules: 'matches · 3 rules written for it', precision: '±22px', hover: 'No', good: true,
    note: 'Adapted for touch: 56px rows, and one always-visible 44px “more” button instead of hover-only icons. The fingertip lands on exactly one thing.' },
};

export default term({
  hook: 'A cursor is a needle that can hover; a finger is a blunt stamp that can’t',
  explain: [
    'A mouse or trackpad points at a single pixel and can hover without clicking. A finger covers about 44px, hides what it touches and has no hover state at all. Many devices have both, like a laptop with a touchscreen or a tablet with a keyboard.',
    'CSS can ask which one is in use: `@media (pointer: coarse)` for fingers, `(hover: hover)` for devices that can hover. Use them to change sizes and reveal patterns, not to guess "phone or desktop".',
  ],
  why: 'Hover-only controls are invisible on touch screens: the actions are there, but nobody can find them. Small targets that feel crisp under a cursor become a game of chance under a thumb. That is why the same file list gets taller rows and an always-visible “more” button in the mobile app of every big file service.',
  rules: [
    'Never hide an action behind hover alone; give touch a visible way in.',
    'Under `(pointer: coarse)`, make targets at least 44×44px and rows 48–56px.',
    'Detect the input (`pointer`, `hover`), not the screen width.',
    'Use `any-pointer: coarse` when a device has both, and design for the clumsier one.',
  ],
  related: ['touch-targets-44pt', 'hover-intent', 'fittss-law', 'gestures', 'thumb-zone'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .c, .f { transition: transform .4s var(--ease-out); }
      :host(:hover) .c, :host(:focus-within) .c { transform: translate(-3px, -3px); }
      :host(:hover) .f, :host(:focus-within) .f { transform: translate(2px, 3px); }
    </style>
    <rect class="fill-surface" x="8" y="16" width="66" height="68" rx="8"/>
    <circle class="fill-accent" cx="36" cy="44" r="3.5"/>
    <g class="c"><path class="fill-ink" d="M38 46 v20 l5.5-5 4 9 3.5-1.6-4-8.6 7.5-.4z" stroke="var(--surface)" stroke-width="1.5" stroke-linejoin="round"/></g>
    <rect class="fill-surface" x="86" y="16" width="66" height="68" rx="8"/>
    <rect class="fill-accent-soft stroke-accent" x="97" y="27" width="44" height="44" rx="10" stroke-width="2"/>
    <g class="f">
      <ellipse class="fill-ink" cx="122" cy="54" rx="18" ry="22" opacity=".18"/>
      <path class="stroke-ink" d="M112 48 q10 -10 20 0 M110 55 q12 -12 24 0 M112 62 q10 -9 20 0" stroke-width="1.3" opacity=".5" stroke-linecap="round"/>
    </g>
  </svg>`,
  thumbAlt: 'Left: an arrow cursor aimed at a tiny dot. Right: a fingerprint pressing on a large rounded square',

  controls: {
    input: choice({ label: 'Input', options: { mouse: 'Mouse', touch: 'Touch', adapted: 'Touch, adapted' }, value: 'touch' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 700px) { .wrap { grid-template-columns: minmax(0, 420px) minmax(220px, 1fr); align-items: center; justify-items: stretch; } }
        .app { inline-size: min(100%, 420px); border-radius: var(--radius-4); background: var(--surface); box-shadow: var(--shadow-2); overflow: clip; }
        .top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .top h3 { font: 650 var(--step-0) / 1.2 var(--font-ui); }
        .top span { font: var(--text-label); color: var(--ink-muted); }
        .list { position: relative; display: grid; padding: var(--space-2); margin: 0; list-style: none; }
        .file { position: relative; display: flex; align-items: center; gap: var(--space-3); block-size: 36px; padding-inline: 8px; border-radius: var(--radius-2);
                transition: background-color var(--dur-2), box-shadow var(--dur-2), block-size var(--dur-3) var(--ease-out); }
        .file > .doc { inline-size: 18px; block-size: 18px; flex: none; fill: none; stroke: var(--ink-muted); stroke-width: 1.7; stroke-linejoin: round; }
        .file b { flex: 1; min-inline-size: 0; font-size: var(--step--1); font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .file small { font: 500 var(--step--2) / 1 var(--font-mono); color: var(--ink-faint); }
        .acts { display: flex; gap: 2px; }
        .acts button, .more { display: grid; place-items: center; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--ink-muted); cursor: pointer; }
        .acts button { inline-size: 28px; block-size: 28px; }
        .acts button:hover { background: var(--surface-2); color: var(--ink); }
        .acts svg, .more svg { inline-size: 16px; block-size: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .more { inline-size: 44px; block-size: 44px; margin-inline-end: -6px; border-radius: 99px; display: none; }
        .more svg { fill: currentColor; stroke: none; inline-size: 20px; block-size: 20px; }
        .more:hover { background: var(--surface-2); }

        /* mouse design: actions wait for hover */
        .acts { opacity: 0; transition: opacity var(--dur-2); }
        .m-mouse .file:hover .acts, .m-mouse .file:focus-within .acts, .m-mouse .file.pointed .acts, .m-touch .file:focus-within .acts { opacity: 1; }
        .m-mouse .file:hover, .m-mouse .file.pointed { background: var(--surface-2); }
        .m-touch .acts { visibility: hidden; }
        /* touch design: taller rows, one visible way in */
        .m-adapted .file { block-size: 56px; }
        .m-adapted .acts { display: none; }
        .m-adapted .more { display: grid; }
        .m-adapted .file + .file { box-shadow: 0 -1px 0 var(--line); }

        .file.hit { background: color-mix(in oklab, var(--danger) 12%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--danger) 55%, transparent); }
        .m-adapted .file.pointed { background: var(--accent-tint); box-shadow: inset 0 0 0 1.5px var(--accent); }

        .cursor, .tip, .tooltip { position: absolute; pointer-events: none; transition: opacity var(--dur-2); opacity: 0; }
        .cursor { inline-size: 16px; block-size: 22px; inset-inline-end: 44px; inset-block-start: 55%; }
        .cursor path { fill: var(--ink); stroke: var(--surface); stroke-width: 1.4; stroke-linejoin: round; }
        .tooltip { inset-block-end: calc(100% - 2px); inset-inline-end: 52px; translate: 50% 0; padding: 3px 8px; border-radius: 6px; background: var(--ink); color: var(--surface); font: 600 11px / 1.3 var(--font-ui); white-space: nowrap; z-index: 2; }
        .tip { inline-size: 44px; block-size: 52px; z-index: 2; }
        .tip ellipse { fill: var(--ink); opacity: .2; } .tip path { fill: none; stroke: var(--ink); stroke-width: 1.2; opacity: .45; stroke-linecap: round; }
        .m-mouse .cursor, .m-mouse .tooltip { opacity: 1; }
        .m-touch .tip { opacity: 1; inset-block-start: 100%; inset-inline-end: 64px; translate: 50% -50%; }
        .m-adapted .tip { opacity: 1; inset-block-start: 50%; inset-inline-end: 24px; translate: 50% -42%; }

        .read { display: grid; gap: var(--space-4); inline-size: min(100%, 420px); }
        .specs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
        .spec { display: grid; gap: 2px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .spec span { font: var(--text-label); color: var(--ink-muted); }
        .spec strong { font: 650 var(--step-3) / 1.05 var(--font-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
        .mq { display: grid; gap: 4px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .mq code { font: 600 12px / 1.5 var(--font-mono); color: var(--accent-ink); overflow-wrap: anywhere; }
        .mq small { font-size: var(--step--1); font-weight: 600; }
        .mq small.ok { color: var(--success); } .mq small.no { color: var(--danger); }
        .note { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; min-block-size: 4.5em; }
      </style>
      <div class="wrap">
        <div class="app">
          <div class="top"><h3>Shared drive</h3><span>4 files</span></div>
          <ul class="list">
            ${FILES.map(([n, s], i) => `<li class="file">${svg(ICON.doc, 'doc')}<b>${n}</b><small>${s}</small>
              <span class="acts"><button aria-label="Share ${n}">${svg(ICON.share)}</button><button aria-label="Rename ${n}">${svg(ICON.rename)}</button><button aria-label="Delete ${n}">${svg(ICON.remove)}</button></span>
              <button class="more" aria-label="More actions for ${n}">${svg(ICON.more)}</button>
              ${i === 1 ? `<span class="tooltip" aria-hidden="true">Rename</span>
                <svg class="cursor" viewBox="0 0 16 22" aria-hidden="true"><path d="M1 1v16l4.5-4 3.2 7 2.8-1.3-3.2-6.8 6.2-.3z"/></svg>
                <svg class="tip" viewBox="0 0 44 52" aria-hidden="true"><ellipse cx="22" cy="26" rx="22" ry="26"/><path d="M10 20 q12 -13 24 0 M7 28 q15 -15 30 0 M10 36 q12 -11 24 0 M15 43 q7 -6 14 0"/></svg>` : ''}
            </li>`).join('')}
          </ul>
        </div>
        <div class="read" aria-live="polite">
          <div class="specs">
            <div class="spec"><span>Precision</span><strong class="prec"></strong></div>
            <div class="spec"><span>Can hover</span><strong class="hov"></strong></div>
          </div>
          <div class="mq"><code></code><small></small></div>
          <p class="note"></p>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const app = $('.app'), rows = [...stage.querySelectorAll('.file')];
    const prec = $('.prec'), hov = $('.hov'), code = $('.mq code'), rules = $('.mq small'), note = $('.note');

    return (s) => {
      const m = MODES[s.input];
      app.className = `app m-${s.input}`;
      rows.forEach((r, i) => {
        r.classList.toggle('pointed', i === 1 && s.input !== 'touch');
        r.classList.toggle('hit', s.input === 'touch' && (i === 1 || i === 2));
      });
      prec.textContent = m.precision;
      hov.textContent = m.hover;
      code.textContent = `@media ${m.query}`;
      rules.textContent = m.rules;
      rules.className = m.good ? 'ok' : 'no';
      note.textContent = m.note;
    };
  },
});
