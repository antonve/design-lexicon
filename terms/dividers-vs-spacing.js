import { term, range, toggle } from '../kit/term.js';

const GROUPS = [
  ['Account', [['Name', 'Ada Moreno'], ['Email', 'ada@studio.dev']]],
  ['Notifications', [['Push', 'On'], ['Weekly digest', 'Mondays'], ['Mentions', 'Everyone']]],
  ['Privacy', [['Profile', 'Team only'], ['Search engines', 'Hidden']]],
];
const ROWS = GROUPS.reduce((n, [, r]) => n + r.length, 0);

export default term({
  hook: 'Space groups things quietly; every line you add has to earn its ink',
  explain: [
    'There are two ways to show that items belong apart: draw a line between them, or put more space between them. Space is silent. A divider is a visible mark the eye has to read, so ten of them add up to noise.',
    'Group with space first: tight gaps inside a group, a bigger gap between groups. Reach for a divider only when space alone can\'t carry it, like long uniform lists where rows sit edge to edge, or a split between two unrelated regions.',
  ],
  why: 'A line under every row makes a settings page busy and hard to scan, because every boundary weighs the same. Remove the lines, double the gap between sections, and the same content suddenly has structure.',
  rules: [
    'Make the gap between groups at least 2× the gap inside them.',
    'Try deleting a divider first; add space where it was if anything breaks.',
    'Keep dividers for dense, uniform lists and for separating unrelated regions.',
    'Never stack a divider and a large gap at the same boundary.',
  ],
  related: ['proximity-grouping', 'whitespace-negative-space', 'hairline-borders', 'gestalt-principles', '8pt-spacing-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <g class="fill-muted">
      <rect x="12" y="14" width="50" height="5" rx="2.5"/><rect x="12" y="27" width="40" height="5" rx="2.5"/><rect x="12" y="40" width="46" height="5" rx="2.5"/>
      <rect x="12" y="53" width="36" height="5" rx="2.5"/><rect x="12" y="66" width="50" height="5" rx="2.5"/><rect x="12" y="79" width="42" height="5" rx="2.5"/>
    </g>
    <path class="stroke-ink" d="M12 23 H66 M12 36 H66 M12 49 H66 M12 62 H66 M12 75 H66 M12 88 H66" stroke-width="1.2" opacity=".55"/>
    <path class="stroke-muted" d="M80 10 V90" stroke-width="1" stroke-dasharray="2 3"/>
    <rect class="fill-accent" x="96" y="12" width="20" height="4" rx="2"/>
    <g class="fill-muted">
      <rect x="96" y="21" width="50" height="5" rx="2.5"/><rect x="96" y="30" width="40" height="5" rx="2.5"/>
      <rect x="96" y="49" width="46" height="5" rx="2.5"/><rect x="96" y="58" width="36" height="5" rx="2.5"/>
      <rect x="96" y="77" width="50" height="5" rx="2.5"/><rect x="96" y="86" width="42" height="5" rx="2.5"/>
    </g>
    <rect class="fill-accent" x="96" y="40" width="20" height="4" rx="2"/><rect class="fill-accent" x="96" y="68" width="20" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'Left: six rows, each with a rule under it. Right: the same six rows in three pairs, held apart only by empty room',

  controls: {
    lines: toggle({ label: 'Dividers', value: true }),
    gap: range({ label: 'Group gap', min: 0, max: 48, step: 8, value: 0, unit: 'px' }),
  },

  spot: {
    scene: 'A settings page with three sections',
    broken: { lines: true, gap: 0 },
    fixed: { lines: false, gap: 32 },
    answer: 'A rule under every row gives every boundary the same weight, so three sections read as one long list. Drop the lines and put a bigger gap between groups than inside them.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .page { --gap: 0px; max-inline-size: 480px; margin-inline: auto; padding: var(--space-4) var(--space-5); border-radius: var(--radius-4);
          background: var(--surface); box-shadow: 0 0 0 1px var(--line), var(--shadow-1); }
        .page h3 { font: 600 var(--step-2)/1.1 var(--font-display); margin-block-end: var(--space-3); }
        section { padding-block-start: var(--gap); transition: padding var(--dur-3) var(--ease-out); }
        section:first-of-type { padding-block-start: 0; }
        .label { display: block; padding-block: var(--space-3) var(--space-1); transition: color var(--dur-2); }
        .grouped .label { color: var(--accent-ink); }
        .row { display: flex; justify-content: space-between; gap: var(--space-3); padding-block: 10px; font-size: var(--step--1); }
        .row span:last-child { color: var(--ink-muted); text-align: end; }
        .rule { block-size: 1px; background: var(--line-strong); transition: opacity var(--dur-2), transform var(--dur-3) var(--ease-out); transform-origin: left; }
        .page:not(.lines) .rule { opacity: 0; transform: scaleX(0); }
        .read { display: flex; justify-content: center; gap: var(--space-5); flex-wrap: wrap; margin-block-start: var(--space-5); }
        .stat { display: grid; justify-items: center; gap: 2px; }
        .stat b { font: 600 var(--step-2)/1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .stat span { font: var(--text-label); color: var(--ink-muted); }
        .note { margin-block-start: var(--space-3); }
      </style>
      <div class="page lines">
        <h3>Settings</h3>
        ${GROUPS.map(([g, rows]) => `<section><span class="label">${g}</span><div class="rule"></div>
          ${rows.map(([k, v]) => `<div class="row"><span>${k}</span><span>${v}</span></div><div class="rule"></div>`).join('')}</section>`).join('')}
      </div>
      <div class="read">
        <div class="stat"><b class="n-lines"></b><span>lines drawn</span></div>
        <div class="stat"><b class="n-gap"></b><span>between groups</span></div>
      </div>
      <p class="caption note"></p>`;
    const page = stage.querySelector('.page');
    const nLines = stage.querySelector('.n-lines');
    const nGap = stage.querySelector('.n-gap');
    const note = stage.querySelector('.note');
    const lineCount = ROWS + GROUPS.length;

    return (s) => {
      page.classList.toggle('lines', s.lines);
      page.classList.toggle('grouped', s.gap >= 24);
      page.style.setProperty('--gap', `${s.gap}px`);
      nLines.textContent = s.lines ? lineCount : 0;
      nGap.textContent = `${s.gap}px`;
      note.textContent = s.lines && s.gap === 0
        ? `${lineCount} lines, all the same weight: every boundary shouts equally, so the three sections blur into one long list. Turn the dividers off.`
        : !s.lines && s.gap < 16
          ? 'No lines and no gap: now it is mush. Space has to replace the lines, so open up the gap between groups.'
          : !s.lines
            ? `Zero lines, three obvious groups: ${s.gap}px between sections vs tight rows inside them does all the work, silently.`
            : `Lines and a ${s.gap}px gap: the space already separates the groups, so the lines are now pure noise. Turn them off.`;
    };
  },
});
