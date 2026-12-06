import { term, toggle } from '../kit/term.js';

const ADVANCED = [
  ['Colour profile', ['sRGB', 'Display P3', 'Adobe RGB']],
  ['Resampling', ['Bicubic', 'Lanczos', 'Nearest']],
  ['Resolution', ['72 dpi', '144 dpi', '300 dpi']],
  ['Chroma subsampling', ['4:4:4', '4:2:2', '4:2:0']],
  ['File name', ['Original', 'Date + number', 'Custom…']],
  ['If file exists', ['Ask', 'Overwrite', 'Rename']],
  ['Destination', ['Downloads', 'Desktop', 'Choose…']],
];
const CHECKS = ['Strip location data', 'Keep copyright info', 'Output sharpening', 'Add watermark'];
const TOTAL = 3 + ADVANCED.length + CHECKS.length;

const select = (label, opts) =>
  `<label class="field"><span>${label}</span><select>${opts.map((o) => `<option>${o}</option>`).join('')}</select></label>`;

export default term({
  hook: 'Show the three options everyone needs; keep the other eleven one click away',
  explain: [
    'Progressive disclosure means showing only what most people need right now, and revealing the rest when someone asks for it: an "Advanced" section, a "Show more" link, a second step.',
    'Nothing is removed. Experts still reach every setting; beginners never have to wade through them to do the common thing.',
  ],
  why: 'Print dialogs show copies and pages up front and hide paper handling under "More settings". Every visible option is a question to read and dismiss; fourteen of them make a simple export feel risky and slow.',
  rules: [
    'Show the options 80% of people use; tuck the rest behind one clearly labelled control.',
    'Name the hidden part ("Advanced: 11 options"), so experts know it exists.',
    'Keep it to 1 level of hiding; nested disclosures become a maze.',
    'Never hide something required to finish the task.',
  ],
  related: ['cognitive-load', 'sensible-defaults', 'hicks-law', 'stepper-wizard', 'onboarding-ftue'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .more { transition: transform .45s var(--ease-out), opacity .45s; transform-box: fill-box; transform-origin: top; }
      .more { transform: scaleY(.15); opacity: .0; }
      :host(:hover) .more, :host(:focus-within) .more { transform: none; opacity: 1; }
      .chev { transition: transform .45s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .chev, :host(:focus-within) .chev { transform: rotate(180deg); }
    </style>
    <rect class="fill-surface" x="34" y="8" width="92" height="84" rx="8"/>
    <rect class="fill-accent" x="44" y="18" width="72" height="10" rx="3"/>
    <rect class="fill-accent" x="44" y="32" width="72" height="10" rx="3"/>
    <rect class="fill-accent" x="44" y="46" width="72" height="10" rx="3"/>
    <rect class="fill-accent-soft" x="44" y="62" width="72" height="10" rx="5"/>
    <path class="stroke-accent chev" d="M75 65.5l5 3.5 5-3.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="more fill-muted">
      <rect x="44" y="76" width="72" height="4" rx="2"/><rect x="44" y="83" width="56" height="4" rx="2"/>
    </g>
  </svg>`,
  thumbAlt: 'A panel with three bold rows and a folded row with a chevron; faint rows unfold beneath it',

  controls: {
    on: toggle({ label: 'Fold away extras', value: true }),
  },

  spot: {
    scene: 'An export dialog in a photo app; most people just want a JPG',
    broken: { on: false },
    fixed: { on: true },
    answer: 'All fourteen settings sit on screen at once, chroma subsampling next to file format. Show the three everyone needs and fold the rest under one labelled control.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, fieldset { margin: 0; }
        fieldset { border: 0; padding: 0; min-inline-size: 0; }
        .dialog { inline-size: min(100%, 540px); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        .head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-ui); }
        .count { font: var(--text-label); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .count b { color: var(--accent-ink); }
        .seg { display: flex; padding: 3px; gap: 3px; border-radius: var(--radius-2); background: var(--surface-2); }
        .seg label { flex: 1; text-align: center; padding: 6px 0; border-radius: calc(var(--radius-2) - 3px); cursor: pointer;
                     font-size: var(--step--1); font-weight: 600; color: var(--ink-muted); }
        .seg input { position: absolute; opacity: 0; pointer-events: none; }
        .seg label:has(:checked) { background: var(--surface-raised); color: var(--ink); box-shadow: var(--shadow-1); }
        .seg label:has(:focus-visible) { outline: 2px solid var(--focus); outline-offset: 1px; }
        .grid { display: grid; gap: var(--space-3) var(--space-4); grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); }
        .field { display: grid; gap: 4px; font-size: var(--step--1); color: var(--ink-muted); }
        .field > span { font-weight: 600; }
        select { min-block-size: 36px; padding-inline: var(--space-2); border-radius: var(--radius-2);
                 border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); }
        .check { display: flex; gap: var(--space-2); align-items: center; font-size: var(--step--1); }
        .check input { inline-size: 16px; block-size: 16px; accent-color: var(--accent); margin: 0; }
        .more { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px;
                padding: 0 var(--space-3) 0 var(--space-2); border: 0; border-radius: var(--radius-2); background: none;
                color: var(--accent-ink); font-weight: 600; font-size: var(--step--1); cursor: pointer; }
        .more:hover { background: var(--accent-tint); }
        .more[hidden] { display: none; }
        .more svg { inline-size: 16px; block-size: 16px; transition: transform var(--dur-3) var(--ease-out); }
        .more[aria-expanded="true"] svg { transform: rotate(90deg); }
        /* Opening: visible at once. Shutting: stay visible until the height has animated closed, then hide.
           The negative margin cancels the form's row gap so a shut fold leaves no double gap. */
        .fold { display: grid; grid-template-rows: 1fr;
                transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-3), margin var(--dur-3) var(--ease-out), visibility 0s; }
        .fold > div { overflow: hidden; display: grid; gap: var(--space-3); }
        .fold.shut { grid-template-rows: 0fr; opacity: 0; visibility: hidden; margin-block-start: calc(-1 * var(--space-4));
                     transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-3), margin var(--dur-3) var(--ease-out), visibility 0s var(--dur-3); }
        .actions { display: flex; justify-content: flex-end; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--line); }
        .note { max-inline-size: 52ch; margin: var(--space-4) auto 0; }
      </style>
      <form class="dialog raised" aria-label="Export photo">
        <div class="head"><h3>Export photo</h3><span class="count" aria-live="polite"></span></div>
        <fieldset><legend class="label" style="margin-block-end:6px">Format</legend>
          <div class="seg">${['JPG', 'PNG', 'WebP'].map((f, i) => `<label><input type="radio" name="fmt" ${i ? '' : 'checked'}>${f}</label>`).join('')}</div>
        </fieldset>
        <div class="grid">${select('Size', ['Original (4032 px)', 'Large (2048 px)', 'Small (1024 px)'])}${select('Quality', ['High', 'Medium', 'Low'])}</div>
        <button class="more" type="button" aria-expanded="false" aria-controls="adv">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Advanced: ${TOTAL - 3} options</span>
        </button>
        <div class="fold" id="adv"><div>
          <div class="grid">${ADVANCED.map(([l, o]) => select(l, o)).join('')}</div>
          <div class="grid">${CHECKS.map((c, i) => `<label class="check"><input type="checkbox" ${i % 2 ? 'checked' : ''}>${c}</label>`).join('')}</div>
        </div></div>
        <div class="actions"><button class="btn secondary" type="button">Cancel</button><button class="btn" type="button">Export</button></div>
      </form>
      <p class="note caption"></p>`;
    const more = stage.querySelector('.more');
    const fold = stage.querySelector('.fold');
    const count = stage.querySelector('.count');
    const note = stage.querySelector('.note');
    let on = true;
    let open = false;

    const render = () => {
      const shown = !on || open;
      more.hidden = !on;
      more.setAttribute('aria-expanded', String(open));
      fold.classList.toggle('shut', !shown);
      count.innerHTML = `<b>${shown ? TOTAL : 3}</b> of ${TOTAL} options on screen`;
      note.textContent = !on
        ? 'Every setting at once. Most people only wanted a JPG, yet they now have to read fourteen fields to be sure.'
        : open
          ? 'You asked, so the expert settings appear. Close them again and the dialog is calm.'
          : 'Three questions, one button. The expert settings are still here, one click away.';
    };
    more.addEventListener('click', () => { open = !open; render(); });

    return (s) => { on = s.on; if (!on) open = false; render(); };
  },
});
