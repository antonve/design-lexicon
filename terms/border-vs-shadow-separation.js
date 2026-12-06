import { term, choice } from '../kit/term.js';

const PROJECTS = [
  ['Website refresh', 'Due in 3 days', 4, '72%'],
  ['Billing v2', '12 open issues', 3, '38%'],
  ['Mobile onboarding', 'Shipped Tuesday', 2, '100%'],
];
const NOTES = {
  border: {
    light: 'Border: a crisp 1px edge. Everything stays on one flat plane, which suits dense lists, tables and forms.',
    dark: 'Border on dark: the edge is still there. Lines need no light to work.',
  },
  shadow: {
    light: 'Shadow: the cards lift off the page. Say "this floats" for things that open, move or can be dragged.',
    dark: 'Shadow on dark: there is almost nothing left to darken, so the cards dissolve into the page.',
  },
  both: {
    light: 'Both: a faint hairline draws the edge, a soft shadow adds lift. The edge stays crisp on any backdrop.',
    dark: 'Both, on dark: the hairline keeps the shape when the shadow fades out. This is why most card systems combine them.',
  },
};

export default term({
  hook: 'Borders draw an edge on one plane; shadows lift a thing off it',
  explain: [
    'There are two ways to tell the eye "this box ends here". A border draws a line around it: flat, precise, and on the same plane as everything else. A shadow darkens the page beneath it: soft, and it suggests the box is closer to you.',
    'They mean different things. Use borders to divide content that belongs to the page (table cells, inputs, list rows), and shadows for things that sit above it (cards you can drag, menus, dialogs). On dark backgrounds shadows fade, so a hairline border often has to carry the edge.',
  ],
  why: 'The wrong one sends the wrong signal: shadowed table rows look draggable, a bordered menu looks glued down. Shadow-only cards vanish in dark mode, which is why most design systems pair a faint border with a soft shadow.',
  rules: [
    'Borders for structure on the same plane; shadows for things that float.',
    'Never rely on a shadow alone in dark mode; add a 1px border or a lighter surface.',
    'When you combine them, make the border fainter (8–12% ink) than either alone.',
    'Pick one approach per component type and use it everywhere.',
  ],
  related: ['hairline-borders', 'elevation-scale', 'dark-mode-elevation', 'dividers-vs-spacing', 'layered-shadows'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface stroke-ink" x="14" y="24" width="56" height="52" rx="6" stroke-width="2" style="fill: var(--surface)"/>
    <rect class="fill-muted" x="22" y="34" width="32" height="5" rx="2.5"/>
    <rect class="fill-muted" x="22" y="45" width="40" height="5" rx="2.5"/>
    <rect x="92" y="30" width="56" height="52" rx="9" style="fill:oklch(0% 0 0 / .1)"/>
    <rect x="91" y="26" width="58" height="52" rx="7" style="fill:oklch(0% 0 0 / .13)"/>
    <rect class="fill-surface" x="90" y="18" width="56" height="52" rx="6"/>
    <rect class="fill-accent" x="98" y="28" width="32" height="5" rx="2.5"/>
    <rect class="fill-muted" x="98" y="39" width="40" height="5" rx="2.5"/>
    <path class="stroke-muted" d="M80 14 V86" stroke-width="1.5" stroke-dasharray="3 4"/>
  </svg>`,
  thumbAlt: 'Two identical cards side by side: the left one outlined with a dark line, the right one floating over a soft dark pool',

  controls: {
    mode: choice({ label: 'Separate with', options: { border: 'Border', shadow: 'Shadow', both: 'Both' }, value: 'shadow' }),
    backdrop: choice({ label: 'Backdrop', options: { light: 'Light', dark: 'Dark' }, value: 'light' }),
  },

  spot: {
    scene: 'A grid of project cards on a dark dashboard',
    broken: { mode: 'shadow', backdrop: 'dark' },
    fixed: { mode: 'both', backdrop: 'dark' },
    answer: 'The cards rely on shadow alone, and on a dark page there is nothing left to darken, so their edges dissolve. A faint 1px border keeps the shape while the shadow adds lift.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .scene { padding: var(--space-5); border-radius: var(--radius-4); background: var(--bg); color: var(--ink);
          box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--ink) 8%, transparent); transition: background var(--dur-3); }
        .scene.light { color-scheme: light; } .scene.dark { color-scheme: dark; }
        .bar { display: flex; justify-content: space-between; align-items: baseline; margin-block-end: var(--space-4); }
        .bar b { font: 600 var(--step-1)/1.2 var(--font-display); }
        .grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); }
        .card { padding: var(--space-4); border-radius: var(--radius-3); background: var(--surface); display: grid; gap: var(--space-3);
          transition: box-shadow var(--dur-3) var(--ease-out); }
        .border .card { box-shadow: 0 0 0 1px var(--line-strong); }
        .shadow .card { box-shadow: var(--shadow-2); }
        .dark.shadow .card, .dark.both .card { box-shadow: 0 1px 2px oklch(0% 0 0 / .3), 0 4px 10px oklch(0% 0 0 / .3), 0 14px 28px oklch(0% 0 0 / .3); }
        .both .card { box-shadow: 0 0 0 1px color-mix(in oklch, var(--ink) 10%, transparent), var(--shadow-2); }
        .dark.both .card { box-shadow: 0 0 0 1px color-mix(in oklch, var(--ink) 12%, transparent), 0 4px 10px oklch(0% 0 0 / .3), 0 14px 28px oklch(0% 0 0 / .3); }
        .card b { font: 600 var(--step-0)/1.25 var(--font-ui); }
        .card small { display: block; color: var(--ink-muted); font-size: var(--step--1); }
        .meter { block-size: 6px; border-radius: 99px; background: var(--block); overflow: hidden; }
        .meter i { display: block; block-size: 100%; inline-size: var(--p); background: var(--accent); border-radius: inherit; }
        .faces { display: flex; }
        .faces .avatar { inline-size: 24px; block-size: 24px; margin-inline-end: -6px; box-shadow: 0 0 0 2px var(--surface); }
        .note { margin-block-start: var(--space-4); }
      </style>
      <div class="scene">
        <div class="bar"><b>Projects</b><span class="muted" style="font-size: var(--step--1)">3 active</span></div>
        <div class="grid">${PROJECTS.map(([t, m, n, p]) => `<article class="card">
          <div><b>${t}</b><small>${m}</small></div>
          <div class="meter"><i style="--p:${p}"></i></div>
          <div class="faces">${'<span class="avatar"></span>'.repeat(n)}</div></article>`).join('')}</div>
      </div>
      <p class="caption note"></p>`;
    const scene = stage.querySelector('.scene');
    const note = stage.querySelector('.note');

    return (s) => {
      scene.className = `scene ${s.mode} ${s.backdrop}`;
      note.textContent = NOTES[s.mode][s.backdrop];
    };
  },
});
