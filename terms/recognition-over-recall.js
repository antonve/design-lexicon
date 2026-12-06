import { term, choice } from '../kit/term.js';

const WHO = ['Owner (you)', 'Group', 'Everyone else'];
const BITS = [['Read', 4], ['Write', 2], ['Run', 1]];
const GOAL = '600';
const rwx = (mode) => '-' + [...mode].map((d) => { const n = Number(d); return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-'); }).join('');

export default term({
  hook: 'Seeing the options beats remembering them: a menu asks "which?", a blank asks "what?"',
  explain: [
    'Recognising something is far easier than pulling it from memory. Picking "Owner: read, write" from a grid needs only that you know what you want; typing `chmod 600` needs you to remember that read is 4, write is 2 and the digits go owner, group, others.',
    'Interfaces lean on recognition with visible menus, recent files, autocomplete, icons with labels and previews. They lean on recall with blank fields, memorised shortcuts and codes.',
  ],
  why: 'Browsers show recent sites the moment you click the address bar, and command palettes list commands as you type. Every fact people must remember is a chance to fail, and the failure feels like their fault.',
  rules: [
    'Show options instead of asking people to type them from memory.',
    'Carry information forward; never make people remember it from a previous screen.',
    'Pair icons with text labels until the icon is truly universal.',
    'Offer recent and frequent items first; 5 to 7 is usually enough.',
  ],
  related: ['command-palette', 'combobox-typeahead', 'millers-law', 'cognitive-load', 'keyboard-shortcuts'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .pick { transition: transform .35s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .pick, :host(:focus-within) .pick { transform: scale(1.06); }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="36" width="44" height="28" rx="6" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="32" y="56" text-anchor="middle" style="fill: var(--line-strong); font: 700 18px var(--font-ui)">?</text>
    <path class="stroke-muted" d="M62 50 H76" stroke-width="2.5" stroke-linecap="round"/>
    <rect class="fill-muted" x="84" y="12" width="66" height="18" rx="5"/>
    <g class="pick"><rect class="fill-accent" x="84" y="41" width="66" height="18" rx="5"/>
      <path class="stroke-ink" d="M91 50 l4 4 l7 -8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--on-accent)"/></g>
    <rect class="fill-muted" x="84" y="70" width="66" height="18" rx="5"/>
  </svg>`,
  thumbAlt: 'An empty dashed box with a question mark, next to a list of three options with one ticked',

  controls: {
    mode: choice({ label: 'Interface', options: { recall: 'Type a code', recognise: 'Pick from a grid' }, value: 'recall' }),
  },

  spot: {
    scene: 'Make a file private from a settings screen',
    broken: { mode: 'recall' },
    fixed: { mode: 'recognise' },
    answer: 'A blank box wants a three-digit code you must remember (read 4, write 2, run 1, per group). A grid of labelled tick boxes lets people pick what they want instead.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, table { margin: 0; }
        .card { inline-size: min(100%, 520px); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        .task { font-size: var(--step-0); text-wrap: pretty; }
        .task b { font-weight: 650; }
        .file { font: var(--text-label); color: var(--ink-muted); display: flex; gap: var(--space-2); align-items: center; }
        .file svg { inline-size: 16px; block-size: 16px; }
        .term { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; padding: var(--space-3); border-radius: var(--radius-2);
                background: var(--surface-2); font: 500 clamp(0.84rem, 0.6rem + 1.2cqi, 1rem) / 1.4 var(--font-mono); }
        .term input { inline-size: 5ch; min-block-size: 36px; padding-inline: 6px; text-align: center; border-radius: var(--radius-1);
                      border: 1px solid var(--line-strong); background: var(--surface); font: inherit; }
        .term .ps { color: var(--ink-muted); }
        .run { min-block-size: 36px; margin-inline-start: auto; }
        table { inline-size: 100%; border-collapse: collapse; font-size: var(--step--1); }
        th { font-weight: 600; text-align: start; color: var(--ink-muted); padding: 6px 4px; }
        thead th { text-align: center; font: var(--text-label); }
        td { text-align: center; padding: 4px; border-block-start: 1px solid var(--line); }
        tbody th { border-block-start: 1px solid var(--line); color: var(--ink); }
        td input { inline-size: 20px; block-size: 20px; margin: 0; accent-color: var(--accent); cursor: pointer; }
        .cmd { font: 500 var(--step--1) / 1.4 var(--font-mono); color: var(--ink-muted); }
        .cmd b { color: var(--accent-ink); }
        .out { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; padding: var(--space-3); border-radius: var(--radius-2);
               font: 500 var(--step--1) / 1.4 var(--font-mono); box-shadow: inset 0 0 0 1px var(--line); }
        .out .v { font-family: var(--font-ui); font-weight: 600; }
        .out:not(.ok, .no) .v { color: var(--ink-muted); font-weight: 500; }
        .out.ok { box-shadow: inset 0 0 0 1.5px var(--success); } .out.ok .v { color: var(--success); }
        .out.no { box-shadow: inset 0 0 0 1.5px var(--danger); } .out.no .v { color: var(--danger); }
        .need { text-align: start; border-inline-start: 3px solid var(--accent-soft); padding-inline-start: var(--space-3); text-wrap: pretty; }
        .need b { color: var(--ink); }
        [hidden] { display: none; }
      </style>
      <section class="card raised" aria-label="File permissions">
        <span class="file"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.5h5l3.5 3.5v9.5h-8.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>notes.txt</span>
        <p class="task">Make <b>notes.txt</b> private: <b>you</b> can read and edit it, <b>nobody else</b> can even open it.</p>
        <form class="term recall-ui" aria-label="Terminal">
          <span class="ps">$</span><span>chmod</span><input aria-label="Permission number" inputmode="numeric" maxlength="3" placeholder="???" autocomplete="off"><span>notes.txt</span>
          <button class="btn run" type="submit">Run</button>
        </form>
        <div class="recognise-ui" hidden>
          <table>
            <thead><tr><th scope="col"><span class="label">Who</span></th>${BITS.map(([b]) => `<th scope="col">${b}</th>`).join('')}</tr></thead>
            <tbody>${WHO.map((w, r) => `<tr><th scope="row">${w}</th>${BITS.map(([b, v]) =>
              `<td><input type="checkbox" data-r="${r}" data-v="${v}" aria-label="${w}: ${b}"${'644'[r] & v ? ' checked' : ''}></td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <p class="cmd">Runs: <b></b></p>
        </div>
        <div class="out" aria-live="polite"><span class="ls"></span><span class="v"></span></div>
        <p class="need caption"></p>
      </section>`;
    const recallUi = stage.querySelector('.recall-ui');
    const recogUi = stage.querySelector('.recognise-ui');
    const field = recallUi.querySelector('input');
    const boxes = [...recogUi.querySelectorAll('input')];
    const cmd = recogUi.querySelector('.cmd b');
    const out = stage.querySelector('.out');
    const [ls, verdict, need] = stage.querySelectorAll('.ls, .v, .need');
    let tries = 0;

    const show = (mode, fresh) => {
      ls.textContent = `${rwx(mode)}  notes.txt`;
      if (fresh) { out.className = 'out'; verdict.textContent = Number(mode[1]) || Number(mode[2]) ? 'Now: anyone can read it' : ''; return; }
      const ok = mode === GOAL;
      out.className = `out ${ok ? 'ok' : 'no'}`;
      verdict.textContent = ok ? '✓ Private' : Number(mode[1]) || Number(mode[2]) ? '✕ Others can still get in' : '✕ Not quite';
    };
    const gridMode = () => [0, 1, 2].map((r) => boxes.filter((b) => +b.dataset.r === r && b.checked).reduce((a, b) => a + +b.dataset.v, 0)).join('');

    recallUi.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = field.value.trim();
      if (!/^[0-7]{3}$/.test(v)) { out.className = 'out no'; verdict.textContent = '✕ chmod: invalid mode'; ls.textContent = `chmod: '${v || '?'}'`; tries += 1; return; }
      tries += 1;
      show(v);
      if (v !== GOAL && tries >= 2) need.innerHTML = 'Stuck? You need to <b>remember</b> that read = 4, write = 2, run = 1, added up per digit, in the order owner, group, everyone. Or switch to the grid.';
    });
    for (const b of boxes) b.addEventListener('change', () => { const m = gridMode(); cmd.textContent = `chmod ${m} notes.txt`; show(m); });

    return (s) => {
      const rec = s.mode === 'recognise';
      recallUi.hidden = rec;
      recogUi.hidden = !rec;
      tries = 0;
      if (rec) {
        const m = gridMode();
        cmd.textContent = `chmod ${m} notes.txt`;
        show(m, m !== GOAL);
        need.innerHTML = 'What you need to know: <b>what you want</b>. The grid shows every option; you only recognise the right boxes.';
      } else {
        show('644', true);
        need.innerHTML = 'What you need to know: the <b>number</b>. Nothing on screen helps you find it.';
      }
    };
  },
});
