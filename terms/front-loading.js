import { term, range, toggle } from '../kit/term.js';

// [before key, key phrase, after key] for each version of the same five notifications.
const BACK = [
  ['Just a quick heads-up: we noticed your ', 'March invoice is overdue', ''],
  ['For your security, we’re letting you know your ', 'password was changed', ''],
  ['As part of ongoing platform improvements, ', 'API v1 shuts down June 30', ''],
  ['To keep enjoying the features you love, please ', 'update your card', ''],
  ['There’s new activity you may want to see: ', '3 comments on Pricing', ''],
];
const FRONT = [
  ['', 'March invoice overdue', ': pay $240 by Friday'],
  ['', 'Password changed', '. Not you? Lock your account'],
  ['', 'API v1 shuts down June 30', '. Move to v2'],
  ['', 'Update your card', ' to keep Pro'],
  ['', '3 comments on Pricing', ' from Sam and Ana'],
];
const FROM = [['B', 'Billing', '2m'], ['S', 'Security', '1h'], ['D', 'Developers', '3h'], ['B', 'Billing', 'Mon'], ['P', 'Pricing page', 'Sun']];

const list = (rows) => `<ul class="inbox">${rows.map(([a, k, b], i) => `
  <li><span class="av" aria-hidden="true">${FROM[i][0]}</span>
    <span class="t" data-overflow-ok>${a}<span class="key">${k}</span>${b}</span><time>${FROM[i][2]}</time></li>`).join('')}</ul>`;

export default term({
  hook: 'Lead with the words that matter. Most readers stop after the first two',
  explain: [
    'Front-loading puts the most important words at the start of a heading, link, button, notification or sentence: “Password changed”, not “For your security, we’re letting you know your password was changed”.',
    'People scan the left edge of a list and read only the first few words of each line before deciding whether to read on. Truncation then cuts whatever is at the end, so the end is the worst place for the point.',
  ],
  why: 'Lock screens, inbox rows and search results chop text at a fixed width, so a back-loaded line loses its point exactly when space is tight. That’s why good notification titles start with the outcome.',
  rules: [
    'Put the key information in the first 2–3 words.',
    'Start with the noun or verb that carries the meaning, not “Just a reminder that…”.',
    'Cut preambles like “Please note”, “In order to” and “We wanted to let you know”.',
    'Test the line truncated at 30 characters; it should still make sense.',
  ],
  related: ['f-pattern-z-pattern-scanning', 'truncation-line-clamp', 'information-scent', 'microcopy', 'action-led-button-labels'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .k { transition: scale .4s var(--ease-spring); transform-origin: 14px 0; transform-box: fill-box; }
      :host(:hover) .k, :host(:focus-within) .k { scale: 1.12 1; }
      .cut { stroke: var(--line-strong); stroke-dasharray: 3 3; }
    </style>
    <g class="fill-muted">
      <rect x="14" y="14" width="124" height="9" rx="4.5"/><rect x="14" y="36" width="124" height="9" rx="4.5"/>
      <rect x="14" y="58" width="124" height="9" rx="4.5"/><rect x="14" y="80" width="124" height="9" rx="4.5"/>
    </g>
    <g class="fill-accent">
      <rect class="k" x="14" y="14" width="44" height="9" rx="4.5"/><rect class="k" x="14" y="36" width="34" height="9" rx="4.5"/>
      <rect class="k" x="14" y="58" width="50" height="9" rx="4.5"/><rect class="k" x="14" y="80" width="38" height="9" rx="4.5"/>
    </g>
    <rect class="fill-accent-soft" x="120" y="6" width="34" height="90"/>
    <path class="cut" d="M120 6v90" stroke-width="1.5"/>
    <g class="fill-ink"><circle cx="128" cy="18.5" r="1.6"/><circle cx="133" cy="18.5" r="1.6"/><circle cx="138" cy="18.5" r="1.6"/>
      <circle cx="128" cy="40.5" r="1.6"/><circle cx="133" cy="40.5" r="1.6"/><circle cx="138" cy="40.5" r="1.6"/>
      <circle cx="128" cy="62.5" r="1.6"/><circle cx="133" cy="62.5" r="1.6"/><circle cx="138" cy="62.5" r="1.6"/>
      <circle cx="128" cy="84.5" r="1.6"/><circle cx="133" cy="84.5" r="1.6"/><circle cx="138" cy="84.5" r="1.6"/></g>
  </svg>`,
  thumbAlt: 'Four lines of text that each begin with a bright highlighted chunk and are cut off by an ellipsis at a dashed edge',

  controls: {
    room: range({ label: 'Characters', min: 12, max: 40, value: 24 }),
    keys: toggle({ label: 'Highlight the point', value: true }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        figure, ul, p { margin: 0; padding: 0; }
        .compare { align-items: start; }
        .panel { justify-items: start; min-inline-size: 0; grid-template-columns: minmax(0, 1fr); }
        .inbox { list-style: none; inline-size: min(100%, calc(var(--room-px, 240px) + var(--chrome, 96px))); background: var(--surface);
                 border: 1px solid var(--line); border-radius: var(--radius-3); box-shadow: var(--shadow-1); overflow: hidden; }
        .inbox li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3);
                    min-block-size: 52px; padding: var(--space-2) var(--space-3); }
        .inbox li + li { border-block-start: 1px solid var(--line); }
        .av { inline-size: 28px; block-size: 28px; border-radius: 99px; display: grid; place-items: center; background: var(--surface-2);
              box-shadow: inset 0 0 0 1px var(--line); font: 700 12px / 1 var(--font-ui); color: var(--ink-muted); }
        .t { position: relative; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--step--1); font-weight: 550; }
        time { font-size: var(--step--2); color: var(--ink-faint); font-variant-numeric: tabular-nums; }
        .key { border-radius: 3px; transition: background-color var(--dur-2), color var(--dur-2), box-shadow var(--dur-2); }
        .hl .key { background: color-mix(in oklch, var(--accent) 26%, transparent); box-shadow: 0 1.5px 0 var(--accent); }
        .hl li.lost .key { background: color-mix(in oklch, var(--danger) 18%, transparent); box-shadow: 0 1.5px 0 var(--danger); }
        .score { display: flex; align-items: baseline; gap: var(--space-2); font-size: var(--step--1); color: var(--ink-muted); }
        .score b { font: 650 var(--step-3) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; }
        .note { margin-block-start: var(--space-5); max-inline-size: 56ch; margin-inline: auto; }
        .probe { position: absolute; visibility: hidden; white-space: nowrap; font-size: var(--step--1); font-weight: 550; }
      </style>
      <div class="compare">
        <figure class="panel" data-verdict="bad"><figcaption>✕ Preamble first</figcaption>${list(BACK)}<p class="score"><b></b><span>of 5 points visible</span></p></figure>
        <figure class="panel" data-verdict="good"><figcaption>✓ Point first</figcaption>${list(FRONT)}<p class="score"><b></b><span>of 5 points visible</span></p></figure>
      </div>
      <p class="note caption"></p>
      <span class="probe" aria-hidden="true" data-overflow-ok>${[...BACK, ...FRONT].map((r) => r.join('')).join(' ')}</span>`;
    const wrap = stage.querySelector('.compare');
    const panels = [...stage.querySelectorAll('.panel')];
    const note = stage.querySelector('.note');
    const probe = stage.querySelector('.probe');
    let room = 24;

    // Size the text column in real characters of this font, not in `ch` (the width of a zero at another size).
    const charW = () => probe.offsetWidth / probe.textContent.length || 7;
    const size = () => {
      // Avatar, gaps, padding and timestamp: the widest row decides how much is left for text.
      const chrome = Math.max(...[...stage.querySelectorAll('.inbox li')].map((li) => li.offsetWidth - li.querySelector('.t').offsetWidth));
      if (chrome > 0) wrap.style.setProperty('--chrome', `${chrome}px`);
      wrap.style.setProperty('--room-px', `${room * charW()}px`);
    };

    // A key phrase counts as visible only if it ends before the ellipsis cuts in.
    const measure = () => {
      const seen = panels.map((p) => {
        let n = 0;
        for (const li of p.querySelectorAll('li')) {
          const t = li.querySelector('.t');
          const k = li.querySelector('.key');
          const ok = k.offsetLeft + k.offsetWidth <= t.clientWidth + 1;
          li.classList.toggle('lost', !ok);
          n += ok ? 1 : 0;
        }
        p.querySelector('.score b').textContent = n;
        return n;
      });
      // Report what is really on screen: the stage may be narrower than the slider asks for.
      const fits = Math.round(Math.min(...[...panels[0].querySelectorAll('.t')].map((t) => t.clientWidth)) / charW());
      const chars = Math.min(room, fits);
      note.textContent = `At about ${chars} characters${chars < room ? ' (all that fits here)' : ''}: ${seen[0]} of 5 back-loaded lines still make their point, against ${seen[1]} of 5 front-loaded ones.`
        + (seen[1] > seen[0] ? ' Same messages, same space; only the word order changed.'
          : seen[1] === 0 ? ' Too tight for either, but the front-loaded lines at least start with the point.'
          : ' Both fit, but skimmers still read only the first few words.');
    };
    new ResizeObserver(() => { size(); measure(); }).observe(wrap);

    return (s) => {
      room = s.room;
      wrap.style.setProperty('--room', s.room);
      wrap.classList.toggle('hl', s.keys);
      size();
      measure();
    };
  },
});
