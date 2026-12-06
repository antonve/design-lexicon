import { term, choice, toggle } from '../kit/term.js';

// In reading order, so the pins read 1 to 4 from top to bottom.
const FINDINGS = [
  { k: 'control', h: 'User control and freedom', bad: 'No close button and no Cancel: the only way out is Export.', good: 'Close button and Cancel added.', sev: 3 },
  { k: 'recall', h: 'Recognition over recall', bad: 'Asks for a report ID the user must remember from another page.', good: 'Pick the report from a list of names.', sev: 3 },
  { k: 'language', h: 'Match the real world', bad: '“Serialize as UTF-16LE CSV” is engineer-speak for “a plain table”.', good: 'Formats named the way people say them.', sev: 2 },
  { k: 'errors', h: 'Error prevention', bad: '“Delete originals after export” is ticked by default.', good: 'Destructive option removed from the default path.', sev: 4 },
];
const NUM = Object.fromEntries(FINDINGS.map((f, i) => [f.k, i + 1]));
const WHERE = { control: 'the title bar', recall: 'the report field', language: 'the format options', errors: 'the checkbox', control2: 'the footer buttons' };
const SEV = ['', 'Cosmetic', 'Minor', 'Major', 'Catastrophe'];

export default term({
  hook: 'Check the screen against ten known rules before any user trips over it',
  explain: [
    'A heuristic evaluation is an expert review: a few evaluators walk through a design and check it against a short list of proven usability principles, most often Jakob Nielsen\'s 10 heuristics such as "visibility of system status" and "error prevention".',
    'Each problem gets logged with the heuristic it breaks, where it happens and a severity from 0 (not a problem) to 4 (catastrophe). Three to five evaluators working separately find most issues; one finds about a third.',
  ],
  why: 'It is cheap and fast: an afternoon, no recruiting, and it catches the obvious problems so your usability sessions can find the surprising ones. Nobody needs a test participant to tell them a dialog with no Cancel button is a trap.',
  rules: [
    'Use 3–5 evaluators who review alone first, then merge their findings.',
    'Log each issue with the heuristic, the location and a 0–4 severity.',
    'Fix severity 3 and 4 issues before shipping; schedule the rest.',
    'Pair it with usability testing; experts predict problems, users reveal them.',
  ],
  related: ['usability-testing', 'design-qa', 'error-prevention', 'recognition-over-recall', 'undo-over-confirm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .lens { transition: transform .5s var(--ease-out); }
      :host(:hover) .lens { transform: translate(-30px, 14px); }
    </style>
    <rect class="fill-surface stroke-muted" x="18" y="14" width="96" height="72" rx="8" stroke-width="1.5"/>
    <rect class="fill-ink" x="28" y="24" width="44" height="6" rx="2"/>
    <rect class="fill-muted" x="28" y="38" width="76" height="10" rx="3"/>
    <rect class="fill-muted" x="28" y="54" width="60" height="5" rx="2"/>
    <rect class="fill-accent" x="68" y="68" width="36" height="10" rx="3"/>
    <circle class="fill-accent" cx="104" cy="24" r="7"/><circle class="fill-accent" cx="28" cy="54" r="5"/>
    <g class="lens"><circle class="fill-accent-soft stroke-ink" cx="118" cy="56" r="20" stroke-width="4" opacity=".9"/>
      <path class="stroke-ink" d="M132 70 l14 14" stroke-width="6" stroke-linecap="round"/></g>
  </svg>`,
  thumbAlt: 'A magnifying glass sweeping over a dialog that has numbered markers pinned to several of its parts',

  controls: {
    lens: choice({ label: 'Findings', options: { found: 'What you found', all: 'Show all four' }, value: 'found' }),
    fixed: toggle({ label: 'Apply the fixes', value: false }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h4, p, ol { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: start; }
        .backdrop { padding: var(--space-5) var(--space-4); border-radius: var(--radius-4);
                    background: repeating-linear-gradient(135deg, var(--surface-2) 0 10px, color-mix(in oklch, var(--surface-2) 60%, var(--block)) 10px 20px); }
        .dialog { display: grid; gap: var(--space-4); padding: var(--space-4); border-radius: var(--radius-3); background: var(--surface-raised); box-shadow: var(--shadow-3); font-size: var(--step--1); }
        .hd { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
        h4 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .x { inline-size: 28px; block-size: 28px; display: grid; place-items: center; border-radius: 50%; color: var(--ink-muted); background: var(--surface-2); }
        .field { display: grid; gap: 6px; }
        .field > b { font: var(--text-label); }
        .input { padding: 8px 10px; border-radius: var(--radius-2); box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--ink-faint); display: flex; justify-content: space-between; }
        .hint { color: var(--ink-muted); font-size: var(--step--2); }
        .opt { display: flex; gap: var(--space-2); align-items: center; }
        .dot { inline-size: 14px; block-size: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--line-strong); flex: none; }
        .dot.on { box-shadow: inset 0 0 0 4px var(--accent); }
        .box { inline-size: 14px; block-size: 14px; border-radius: 3px; box-shadow: inset 0 0 0 1.5px var(--line-strong); flex: none; display: grid; place-items: center; font-size: 10px; line-height: 1; }
        .box.on { background: var(--accent); color: var(--on-accent); box-shadow: none; }
        .ft { display: flex; justify-content: end; gap: var(--space-2); }
        .ft span { padding: 8px 14px; border-radius: var(--radius-2); font: var(--text-label); }
        .ft .go { background: var(--accent); color: var(--on-accent); }
        .ft .no { box-shadow: inset 0 0 0 1px var(--line-strong); }
        .fixed-only { display: none; }
        .is-fixed .fixed-only { display: revert; }
        .is-fixed .bad-only { display: none; }
        .is-fixed .x.fixed-only { display: grid; } .is-fixed .input.fixed-only, .is-fixed .opt.fixed-only { display: flex; }
        [data-f] { position: relative; border-radius: var(--radius-2); transition: box-shadow var(--dur-2), opacity var(--dur-2); }
        .pin { position: absolute; inset: -9px -9px auto auto; inline-size: 20px; block-size: 20px; border-radius: 50%; display: grid; place-items: center;
               background: var(--danger); color: var(--surface); font: 700 11px / 1 var(--font-ui); box-shadow: 0 0 0 2px var(--surface-raised); transition: opacity var(--dur-2), scale var(--dur-2) var(--ease-out); z-index: 1; }
        .is-fixed .pin { background: var(--success); }
        [data-f].hit { box-shadow: 0 0 0 2px var(--surface-raised), 0 0 0 4px var(--danger); }
        .is-fixed [data-f].hit { box-shadow: 0 0 0 2px var(--surface-raised), 0 0 0 4px var(--success); }
        [data-f] .pin { opacity: 0; scale: .5; }
        [data-f].found .pin, .all [data-f] .pin { opacity: 1; scale: 1; }
        .hot { position: absolute; inset: -4px; z-index: 1; padding: 0; border: 0; border-radius: var(--radius-2); background: transparent; cursor: zoom-in; }
        .hot:hover { background: color-mix(in oklch, var(--accent) 8%, transparent); }
        .pin { z-index: 2; pointer-events: none; }
        .tally { font-size: var(--step--1); color: var(--ink-muted); }
        .tally b { font: 650 var(--step-2) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; margin-inline-end: 4px; }
        .side { display: grid; gap: var(--space-3); align-content: start; }
        .empty { font-size: var(--step--1); color: var(--ink-muted); }
        ol { list-style: none; padding: 0; display: grid; gap: var(--space-2); }
        li { display: grid; grid-template-columns: 24px 1fr; gap: var(--space-1) var(--space-3); padding: var(--space-3); border-radius: var(--radius-3);
             background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); transition: opacity var(--dur-2); }
        li.dim { opacity: .4; }
        li > .n { grid-row: span 3; inline-size: 22px; block-size: 22px; border-radius: 50%; display: grid; place-items: center; background: var(--danger); color: var(--surface); font: 700 11px / 1 var(--font-ui); }
        .is-done li > .n { background: var(--success); }
        li > b { font: var(--text-label); }
        li > p { font-size: var(--step--1); color: var(--ink-muted); }
        .sev { display: flex; gap: 3px; align-items: center; font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); }
        .sev i { inline-size: 14px; block-size: 5px; border-radius: 2px; background: var(--block); }
        .sev i.on { background: var(--danger); }
        .is-done .sev i.on { background: var(--success); }
        .sev span { margin-inline-start: 6px; }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="wrap">
        <div class="backdrop">
          <div class="dialog">
            <div class="hd" data-f="control"><h4>Export report</h4><span class="x fixed-only" aria-hidden="true">✕</span><span class="pin" aria-hidden="true">1</span></div>
            <div class="field" data-f="recall"><b>Report</b>
              <span class="input bad-only">Report ID, e.g. RPT-00482</span><span class="hint bad-only">Find the ID on the Reports page.</span>
              <span class="input fixed-only" style="color: var(--ink)">Q3 revenue by region <span>▾</span></span>
              <span class="pin" aria-hidden="true">2</span></div>
            <div class="field" data-f="language"><b>Format</b>
              <span class="opt"><i class="dot on"></i><span class="bad-only">Serialize as UTF-16LE CSV (RFC 4180)</span><span class="fixed-only">Plain table (.csv)</span></span>
              <span class="opt"><i class="dot"></i><span class="bad-only">Emit OOXML workbook</span><span class="fixed-only">Spreadsheet (.xlsx)</span></span>
              <span class="pin" aria-hidden="true">3</span></div>
            <div class="opt" data-f="errors" style="padding: 4px 0"><i class="box bad-only on">✓</i><span class="bad-only">Delete originals after export</span>
              <i class="box fixed-only"></i><span class="fixed-only">Email me when it is ready</span><span class="pin" aria-hidden="true">4</span></div>
            <div class="ft" data-f="control2"><span class="no fixed-only">Cancel</span><span class="go">Export</span><span class="pin" aria-hidden="true">1</span></div>
          </div>
        </div>
        <div class="side">
          <p class="tally"><b>0</b><span>of 4 problems found</span></p>
          <p class="empty">Click (or Tab to) any part of the dialog that looks wrong to you.</p>
          <ol>${FINDINGS.map((f, i) => `<li data-k="${f.k}"><span class="n">${i + 1}</span><b>${f.h}</b><p></p>
            <span class="sev">${[1, 2, 3, 4].map((n) => `<i class="${n <= f.sev ? 'on' : ''}"></i>`).join('')}<span>${f.sev} · ${SEV[f.sev]}</span></span></li>`).join('')}</ol>
        </div>
      </div>`;
    const dialog = stage.querySelector('.dialog');
    const list = stage.querySelector('ol');
    const spots = [...stage.querySelectorAll('[data-f]')];
    const items = [...stage.querySelectorAll('li')];
    const tally = stage.querySelector('.tally');
    const empty = stage.querySelector('.empty');
    const found = new Set();
    let state = null;
    const key = (el) => el.dataset.f.replace(/2$/, '');

    // The reader evaluates: each part of the dialog is a hotspot that logs its finding when inspected.
    for (const el of spots) {
      const hot = Object.assign(stage.ownerDocument.createElement('button'), { type: 'button', className: 'hot' });
      hot.setAttribute('aria-label', `Inspect ${WHERE[el.dataset.f]}`);
      el.append(hot);
      hot.addEventListener('click', () => {
        const k = key(el);
        const isNew = !found.has(k);
        found.add(k);
        for (const sp of spots) sp.classList.toggle('hit', key(sp) === k);
        render();
        const f = FINDINGS[NUM[k] - 1];
        kit.announce(`${isNew ? 'Found' : 'Already found'}: ${f.h}, severity ${f.sev}. ${found.size} of 4.`);
      });
    }

    const render = () => {
      const s = state;
      const all = s.lens === 'all';
      dialog.classList.toggle('is-fixed', s.fixed);
      dialog.classList.toggle('all', all);
      list.classList.toggle('is-done', s.fixed);
      for (const el of spots) el.classList.toggle('found', found.has(key(el)));
      items.forEach((li, i) => {
        const f = FINDINGS[i];
        li.hidden = !all && !found.has(f.k);
        li.querySelector('p').textContent = s.fixed ? `Fixed: ${f.good}` : f.bad;
      });
      tally.querySelector('b').textContent = all ? 4 : found.size;
      tally.querySelector('span').textContent = all ? 'problems, all shown' : found.size === 4 ? 'of 4 problems found. That’s all of them.' : 'of 4 problems found';
      empty.hidden = all || found.size > 0;
    };

    return (s, changed) => {
      state = s;
      if (changed === 'lens') for (const sp of spots) sp.classList.remove('hit');
      render();
    };
  },
});
