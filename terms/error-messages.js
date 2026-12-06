import { term, toggle } from '../kit/term.js';

// Each part answers one question. `blame` is the same fact pointed at the person.
const PARTS = {
  what: { q: 'What happened?', kind: ['beach-day.heic wasn’t uploaded.', 'You uploaded an invalid file.'] },
  why: { q: 'Why?', kind: ['It’s 28 MB, and photos can be up to 10 MB.', 'Your file is way too big.'] },
  fix: { q: 'What now?', kind: ['Compress it here, or choose a smaller copy.', 'You must choose a different file.'] },
};
const KEYS = Object.keys(PARTS);

export default term({
  hook: 'A good error answers three questions: what happened, why, and what now',
  explain: [
    'An error message is the moment the product admits something went wrong. A useful one says what happened in plain words, why it happened if that helps, and exactly what to do next, ideally with a button that does it.',
    'Codes like `Error 413` mean something to the server log, not to the person. Keep the code for support, small and at the end, if at all. And describe the problem, not the person: “the file is too big”, not “you uploaded an invalid file”.',
  ],
  why: 'An error is where people decide to retry or give up. A vague one sends them to support; a blaming one makes them feel stupid. That’s why good upload tools name the limit and offer to compress the file, not just “Upload failed”.',
  rules: [
    'Say what happened, in the reader’s words, in the first sentence.',
    'Give the fix as an action, and offer a button that does it when you can.',
    'Name the limit or the rule: “up to 10 MB”, not “too large”.',
    'Blame the situation, never the person. No “invalid”, “illegal” or “you failed”.',
    'Show it next to the thing that failed, and keep the person’s work.',
  ],
  related: ['error-states', 'inline-validation', 'voice-and-tone', 'error-prevention', 'helper-text'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bg { fill: color-mix(in oklch, var(--danger) 10%, var(--surface)); stroke: color-mix(in oklch, var(--danger) 45%, transparent); }
      .d { fill: var(--danger); } .n { fill: var(--surface); }
      .fx { transform-origin: 72px 74px; transition: scale .35s var(--ease-spring); }
      :host(:hover) .fx, :host(:focus-within) .fx { scale: 1.1; }
    </style>
    <rect class="bg" x="12.5" y="14.5" width="135" height="72" rx="9" stroke-width="1.5"/>
    <circle class="d" cx="32" cy="34" r="9"/>
    <rect class="n" x="30.6" y="28" width="2.8" height="7.5" rx="1.4"/><circle class="n" cx="32" cy="39" r="1.6"/>
    <rect class="fill-ink" x="50" y="27" width="78" height="6" rx="3"/>
    <rect class="fill-muted" x="50" y="40" width="86" height="5" rx="2.5"/>
    <rect class="fill-muted" x="50" y="51" width="60" height="5" rx="2.5"/>
    <g class="fx"><rect class="fill-accent" x="50" y="65" width="46" height="13" rx="4"/>
    <rect class="n" x="58" y="69.5" width="30" height="4" rx="2"/></g>
  </svg>`,
  thumbAlt: 'A red-tinted notice with a warning icon, a bold first line, two supporting lines and a small fix-it control',

  controls: {
    what: toggle({ label: 'What', value: false }),
    why: toggle({ label: 'Why', value: false }),
    fix: toggle({ label: 'Fix', value: false }),
    blame: toggle({ label: 'Blame', value: false }),
  },

  spot: {
    scene: 'A cover photo upload that just failed',
    broken: { what: false, why: false, fix: false, blame: false },
    fixed: { what: true, why: true, fix: true, blame: false },
    answer: '“Upload failed. (Error 413)” answers nothing. Say what happened in plain words, why (it’s 28 MB, the limit is 10 MB), and what to do now, with a button that does it.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, ul { margin: 0; padding: 0; }
        .card { inline-size: min(100%, 460px); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .file { display: grid; grid-template-columns: auto 1fr auto; gap: var(--space-1) var(--space-3); align-items: center; }
        .thumb { grid-row: span 2; inline-size: 44px; block-size: 44px; border-radius: var(--radius-2); background: var(--accent-soft);
                 display: grid; place-items: center; }
        .thumb svg { inline-size: 26px; block-size: 26px; }
        .name { font-weight: 600; overflow-wrap: anywhere; }
        .size { font-size: var(--step--1); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .state { grid-row: span 2; font: var(--text-label); color: var(--danger); }
        .bar { grid-column: 2 / -1; block-size: 6px; border-radius: 99px; background: var(--block); overflow: hidden; }
        .bar i { display: block; block-size: 100%; inline-size: 64%; background: var(--danger); border-radius: inherit; }
        .msg { display: grid; grid-template-columns: auto 1fr; gap: var(--space-3); padding: var(--space-4);
               border-radius: var(--radius-2); background: color-mix(in oklch, var(--danger) 9%, var(--surface));
               border: 1px solid color-mix(in oklch, var(--danger) 35%, transparent); }
        .ic { inline-size: 24px; block-size: 24px; border-radius: 99px; background: var(--danger); color: var(--surface);
              display: grid; place-items: center; font: 800 14px / 1 var(--font-ui); }
        .text { display: grid; gap: var(--space-3); align-content: start; line-height: 1.45; }
        .seg { border-radius: 3px; padding: 1px 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone;
               background: color-mix(in oklch, var(--accent-soft) 75%, transparent); }
        .seg sup { font: 700 10px / 1 var(--font-ui); color: var(--accent-ink); margin-inline-start: 2px; }
        .what-seg { font-weight: 600; }
        .base { font-weight: 600; }
        .code { font-family: var(--font-mono); font-size: var(--step--1); color: var(--ink-muted); }
        .fixbtn { justify-self: start; min-block-size: 40px; font-size: var(--step--1); }
        .blamed .seg { background: color-mix(in oklch, var(--danger) 16%, transparent); }
        .blamed .seg sup { color: var(--danger); }
        .score { list-style: none; display: flex; flex-wrap: wrap; gap: var(--space-2); }
        .score li { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font: var(--text-label);
                    font-size: var(--step--1); color: var(--ink-faint); box-shadow: inset 0 0 0 1px var(--line);
                    transition: color var(--dur-2), background-color var(--dur-2), box-shadow var(--dur-2); }
        .score li::before { content: '○'; }
        .score li.yes { color: var(--accent-ink); background: var(--accent-soft); box-shadow: none; }
        .score li.yes::before { content: '✓'; }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; max-inline-size: 52ch; margin-inline: auto; }
        .note b { color: var(--ink); }
      </style>
      <div class="card raised">
        <h3>Add a cover photo</h3>
        <div class="file">
          <span class="thumb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" style="color: var(--accent-ink)"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 17 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg></span>
          <span class="name">beach-day.heic</span>
          <span class="state">Failed</span>
          <span class="size">28.4 MB</span>
          <span class="bar"><i></i></span>
        </div>
        <div class="msg">
          <span class="ic" aria-hidden="true">!</span>
          <div class="text"><p class="line"></p><button type="button" class="btn fixbtn" hidden>Compress and upload</button></div>
        </div>
        <ul class="score">${KEYS.map((k, i) => `<li data-k="${k}">${i + 1}. ${PARTS[k].q}</li>`).join('')}</ul>
      </div>
      <p class="note caption"></p>`;
    const line = stage.querySelector('.line');
    const msg = stage.querySelector('.msg');
    const btn = stage.querySelector('.fixbtn');
    const marks = [...stage.querySelectorAll('.score li')];
    const note = stage.querySelector('.note');
    if (kit.quiz) stage.querySelector('.score').style.display = 'none'; // the three questions are the answer

    return (s) => {
      const b = s.blame ? 1 : 0;
      const on = KEYS.filter((k) => s[k]);
      const segs = on.map((k) => `<span class="seg ${k}-seg">${PARTS[k].kind[b]}<sup>${KEYS.indexOf(k) + 1}</sup></span>`);
      if (!s.what) segs.unshift(`<span class="base">${s.blame ? 'Invalid file.' : 'Upload failed.'}</span>`);
      if (on.length < 3) segs.push(`<span class="code">(Error 413)</span>`);
      line.innerHTML = segs.join(' ');
      btn.hidden = !(s.fix && !s.blame);
      msg.classList.toggle('blamed', s.blame);
      marks.forEach((m) => m.classList.toggle('yes', s[m.dataset.k]));
      note.innerHTML = s.blame
        ? (on.length ? 'Same facts, now pointed at the person. People blamed by software stop trying, or try something worse.'
                     : '“Invalid file” blames the person and still explains nothing.')
        : on.length === 3
          ? '<b>3 of 3 answered.</b> Plain words, the actual limit, and a button that fixes it.'
          : on.length === 0
            ? '<b>0 of 3 answered.</b> Something broke, and the only clue is a number for the server. Turn on the parts above.'
            : `<b>${on.length} of 3 answered.</b> ${!s.fix ? 'They still don’t know what to do next.'
                : !s.what ? 'They know what to do, but not what went wrong.'
                : 'They know what happened and what to do, but not why.'}`;
    };
  },
});
