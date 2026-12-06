import { term, range } from '../kit/term.js';

// Which participant first ran into each problem: 20 problems, first found 6, 4, 3, 2, 2, 1, 0, 1, 0, 0, 0, 1 per person,
// so the running share is 30, 50, 65, 75, 85, 90 … 100%, tracking the classic curve 1 − (1 − 0.31)^n.
const ISSUES = [
  ['Missed the Save button', 1], ['Read “Archive” as delete', 1], ['Couldn’t find pricing', 1], ['Ignored the error text', 1],
  ['Thought the trial costs money', 1], ['Missed the search box', 1],
  ['Typed the date wrong', 2], ['Expected logo to go home', 2], ['Tapped icon, not label', 2], ['Unsure if it saved', 2],
  ['Lost in Settings', 3], ['Scrolled past the button', 3], ['Read yearly price as monthly', 3],
  ['Couldn’t undo a delete', 4], ['“Workspace” meant nothing', 4],
  ['Missed the filter', 5], ['Hunted for a back button', 5],
  ['Password rules unclear', 6], ['Gave up at step 3', 8], ['Export hidden in a menu', 12],
];
const MAX = 15;
const L = 0.31;
const curve = (n) => 1 - (1 - L) ** n;
const X = (n) => 28 + (n / MAX) * 262;
const Y = (v) => 112 - v * 100;

export default term({
  hook: 'Watch five people try. Each new person mostly trips on the same holes',
  explain: [
    'In a usability test you give real people realistic tasks ("change your plan to monthly") and watch them try, quietly, while they think aloud. You learn where they hesitate, misread and give up, which no amount of asking "do you like it?" will tell you.',
    'Problems are found fast and then repeat. Research by Jakob Nielsen and Tom Landauer found that each person reveals about 31% of the problems, so five people show roughly 85% of the problems in the tasks you tested. That is an average; on large, complex sites later studies found far less.',
  ],
  why: 'Designers and developers know too much to see their product fresh. Twenty minutes watching someone hunt for an “obvious” button changes priorities faster than any debate; that’s why good teams test small and often.',
  rules: [
    'Test with 5 people per round, fix what you saw, then run another round.',
    'Give tasks and goals, not instructions: “Cancel your order,” not “Click Orders”.',
    'Stay quiet and watch; ask “what are you looking for?” instead of helping.',
    'Record each problem with how many people hit it and how badly.',
  ],
  related: ['heuristic-evaluation', 'mental-models', 'information-scent', 'design-qa', 'onboarding-ftue'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .run { stroke-dasharray: 160; stroke-dashoffset: 160; transition: stroke-dashoffset .9s var(--ease-out); }
      :host(:hover) .run { stroke-dashoffset: 0; }
    </style>
    <path class="stroke-muted" d="M18 86 H148 M18 86 V12" stroke-width="2"/>
    <path class="stroke-accent" d="M18 86 C30 50 42 34 62 26 S110 18 148 16" stroke-width="4" stroke-linecap="round" opacity=".35"/>
    <path class="stroke-accent run" d="M18 86 C30 50 42 34 62 26 S110 18 148 16" stroke-width="4" stroke-linecap="round"/>
    <circle class="fill-accent" cx="62" cy="26" r="6"/>
    <g class="fill-ink">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${28 + i * 9}" cy="94" r="3.4"/>`).join('')}</g>
    <g class="fill-muted">${[5, 6, 7, 8, 9, 10, 11].map((i) => `<circle cx="${28 + i * 9 + 6}" cy="94" r="3.4"/>`).join('')}</g>
  </svg>`,
  thumbAlt: 'A curve that rises steeply and then flattens, with a dot at its bend above a row of five dark figures and many pale ones',

  controls: {
    n: range({ label: 'Participants', min: 1, max: MAX, step: 1, value: 5 }),
  },

  demo(stage) {
    const pts = Array.from({ length: MAX + 1 }, (_, n) => `${X(n).toFixed(1)},${Y(curve(n)).toFixed(1)}`).join(' ');
    stage.innerHTML = `
      <style>
        p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); align-items: start; }
        .col { display: grid; gap: var(--space-4); }
        .people { display: grid; grid-template-columns: repeat(${MAX}, 1fr); gap: 3px; }
        .p { display: grid; justify-items: center; gap: 4px; font: 600 10px / 1 var(--font-ui); color: var(--ink-faint); font-variant-numeric: tabular-nums; }
        .p i { inline-size: 100%; max-inline-size: 22px; aspect-ratio: 1; border-radius: 50%; background: var(--block); transition: background-color var(--dur-2); }
        .p.on i { background: var(--ink-muted); } .p.on { color: var(--ink-muted); }
        .p.last i { background: var(--accent); } .p.last { color: var(--accent-ink); }
        .p.on.zero { color: var(--ink-faint); }
        .board { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
        .board li { padding: 4px 10px; border-radius: 99px; font-size: var(--step--2); line-height: 1.4; transition: background-color var(--dur-2), color var(--dur-2); }
        .board li.hid { color: transparent; box-shadow: inset 0 0 0 1px var(--line-strong); background: repeating-linear-gradient(135deg, transparent 0 4px, var(--surface-2) 4px 8px); user-select: none; }
        .board li.old { background: var(--surface-2); color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); }
        .board li.new { background: var(--accent); color: var(--on-accent); font-weight: 600; }
        .big { display: flex; align-items: baseline; gap: var(--space-2); flex-wrap: wrap; }
        .big b { font: 650 var(--step-5) / .9 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .chart { inline-size: 100%; block-size: auto; overflow: visible; }
        .chart .gl { stroke: var(--line); } .chart .ln { stroke: var(--accent); } .chart .guide { stroke: var(--ink-faint); }
        .chart .dot { fill: var(--accent); stroke: var(--surface); transition: cx var(--dur-3) var(--ease-out), cy var(--dur-3) var(--ease-out); }
        .chart text { font: 500 10px var(--font-ui); fill: var(--ink-muted); }
        .cap { color: var(--ink-muted); max-inline-size: 56ch; min-block-size: 3lh; text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="col">
          <span class="label">Participants</span>
          <div class="people" aria-hidden="true">${Array.from({ length: MAX }, (_, i) => `<div class="p"><i></i><span></span></div>`).join('')}</div>
          <span class="label">Problems in the product</span>
          <ul class="board">${ISSUES.map(([t]) => `<li>${t}</li>`).join('')}</ul>
        </div>
        <div class="col">
          <div class="big"><b></b><span class="muted">of problems found</span></div>
          <svg class="chart" viewBox="0 0 300 132" role="img" aria-label="Share of problems found rises steeply up to about five participants, then flattens">
            <g class="gl" stroke-width="1">${[0, 0.5, 1].map((v) => `<path d="M28 ${Y(v)} H290"/>`).join('')}</g>
            ${[0, 0.5, 1].map((v) => `<text x="22" y="${Y(v) + 3}" text-anchor="end">${v * 100}%</text>`).join('')}
            ${[1, 5, 10, 15].map((n) => `<text x="${X(n)}" y="128" text-anchor="middle">${n}</text>`).join('')}
            <polyline class="ln" points="${pts}" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
            <path class="guide" stroke-dasharray="3 3" fill="none"/>
            <circle class="dot" r="6" stroke-width="2.5"/>
          </svg>
          <p class="cap caption" aria-live="polite"></p>
        </div>
      </div>`;
    const people = [...stage.querySelectorAll('.p')];
    const chips = [...stage.querySelectorAll('.board li')];
    const big = stage.querySelector('.big b');
    const dot = stage.querySelector('.dot');
    const guide = stage.querySelector('.guide');
    const cap = stage.querySelector('.cap');

    return (s) => {
      const n = s.n;
      people.forEach((p, i) => {
        const k = i + 1;
        const fresh = ISSUES.filter(([, f]) => f === k).length;
        p.className = `p${k <= n ? ' on' : ''}${k === n ? ' last' : ''}${fresh ? '' : ' zero'}`;
        p.querySelector('span').textContent = k <= n ? `+${fresh}` : '';
      });
      chips.forEach((c, i) => {
        const f = ISSUES[i][1];
        c.className = f > n ? 'hid' : f === n ? 'new' : 'old';
      });
      const found = ISSUES.filter(([, f]) => f <= n).length;
      big.textContent = `${Math.round((found / ISSUES.length) * 100)}%`;
      dot.setAttribute('cx', X(n));
      dot.setAttribute('cy', Y(curve(n)));
      guide.setAttribute('d', `M${X(n)} 112 V${Y(curve(n))} H28`);
      const later = ISSUES.filter(([, f]) => f > 5 && f <= n).length;
      cap.innerHTML = n < 5
        ? `<strong>${n} ${n === 1 ? 'person' : 'people'}, ${found} problems.</strong> Each new person still turns up fresh ones: the +n under each person counts the problems they hit first. Keep watching.`
        : n === 5
          ? `<strong>Five people found ${found} of ${ISSUES.length} problems.</strong> This is the sweet spot: fix these, then test again with five new people.`
          : `<strong>${n - 5} more ${n - 5 === 1 ? 'person' : 'people'} found ${later} new ${later === 1 ? 'problem' : 'problems'}.</strong> Mostly they re-trip on known ones. That time is better spent on a second round after fixes.`;
    };
  },
});
