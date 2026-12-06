import { term, range } from '../kit/term.js';

const PEOPLE = [
  ['Ada Moreno', 'Engineering', 'Active', 'good'],
  ['Kenji Ito', 'Design', 'Away', ''],
  ['Priya Shah', 'Product', 'Active', 'good'],
  ['Tom Becker', 'Support', 'Invited', 'accent'],
  ['Lina Haddad', 'Finance', 'Active', 'good'],
];

export default term({
  hook: 'A border should be felt, not seen: 1px, barely darker than the page',
  explain: [
    'A hairline border is the thinnest, quietest line that still does its job: 1px wide (or a single device pixel, `0.5px`, on 2× screens) in a colour only a little darker than the surface.',
    'Make it a translucent ink, like `color-mix(in oklch, var(--ink) 10%, transparent)`, rather than a fixed grey. A translucent line darkens whatever is under it, so it stays right on white, on tinted rows and in dark mode.',
  ],
  why: 'Lines are the cheapest way to add structure and the easiest way to add noise. Heavy borders turn a table into a cage where the grid shouts louder than the names in it. Look closely at a well-made settings page: the dividers are so faint you only notice them when they are gone.',
  rules: [
    'Start at 1px and 8–15% ink; go darker only for inputs that need a 3:1 edge.',
    'Use translucent ink, not a fixed grey, so the line works on any surface.',
    'Never go above 2px for structure; thick lines are for emphasis or focus.',
    'On 2× screens, 0.5px gives a single physical pixel for the finest dividers.',
  ],
  related: ['dividers-vs-spacing', 'border-vs-shadow-separation', 'pixel-snapping', 'data-tables', 'tinted-neutrals'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface" x="14" y="14" width="132" height="72" rx="8"/>
    <g class="stroke-ink" stroke-width=".6" opacity=".35">
      <path d="M14 32 H146 M14 50 H146 M14 68 H146"/>
      <rect x="14" y="14" width="132" height="72" rx="8"/>
    </g>
    <g class="fill-muted"><rect x="42" y="20" width="44" height="6" rx="3"/><rect x="42" y="38" width="36" height="6" rx="3"/><rect x="42" y="56" width="48" height="6" rx="3"/><rect x="42" y="74" width="30" height="6" rx="3"/></g>
    <g class="fill-accent-soft"><circle cx="30" cy="23" r="5"/><circle cx="30" cy="41" r="5"/><circle cx="30" cy="59" r="5"/><circle cx="30" cy="77" r="5"/></g>
    <rect class="fill-accent" x="112" y="38" width="24" height="6" rx="3"/>
  </svg>`,
  thumbAlt: 'A list of people separated by lines so faint and thin they almost disappear into the white card',

  controls: {
    weight: range({ label: 'Weight', min: 0.5, max: 4, step: 0.5, value: 1, unit: 'px' }),
    ink: range({ label: 'Darkness', min: 4, max: 70, step: 2, value: 12, unit: '%' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .table { --w: 1px; --c: 12%; --ln: color-mix(in oklch, var(--ink) var(--c), transparent);
          max-inline-size: 560px; margin-inline: auto; border-radius: var(--radius-3); background: var(--surface);
          border: var(--w) solid var(--ln); overflow: hidden; }
        .tr { display: grid; grid-template-columns: 32px 1fr auto; gap: var(--space-3); align-items: center;
          padding: var(--space-3) var(--space-4); border-block-start: var(--w) solid var(--ln); }
        .tr:first-child { border-block-start: 0; }
        .tr.head { padding-block: var(--space-2); background: var(--surface-2); }
        .tr.sel { background: var(--accent-tint); }
        .avatar { inline-size: 32px; block-size: 32px; display: grid; place-items: center; font: 600 var(--step--2)/1 var(--font-ui); color: var(--accent-ink); }
        .tr b { font: 600 var(--step--1)/1.2 var(--font-ui); display: block; }
        .tr small { color: var(--ink-muted); font-size: var(--step--2); }
        .st { font: 600 var(--step--2)/1 var(--font-ui); padding: 4px 8px; border-radius: 99px; background: var(--surface-2); color: var(--ink-muted); }
        .st.good { color: var(--success); background: color-mix(in oklch, var(--success) 12%, transparent); }
        .st.accent { color: var(--accent-ink); background: var(--accent-soft); }
        .read { display: flex; justify-content: center; gap: var(--space-3); flex-wrap: wrap; margin-block-start: var(--space-5); align-items: baseline; }
        .read .num { font: 600 var(--step-2)/1 var(--font-mono); color: var(--accent-ink); }
        .verdict { font: 600 var(--step-0)/1.3 var(--font-display); }
        .note { margin-block-start: var(--space-2); }
      </style>
      <div class="table">
        <div class="tr head"><span></span><span class="label">Member</span><span class="label">Status</span></div>
        ${PEOPLE.map(([n, r, st, k], i) => `<div class="tr${i === 1 ? ' sel' : ''}"><span class="avatar">${n.split(' ').map((w) => w[0]).join('')}</span>
          <div><b>${n}</b><small>${r}</small></div><span class="st ${k}">${st}</span></div>`).join('')}
      </div>
      <div class="read"><span class="num"></span><span class="verdict"></span></div>
      <p class="caption note"></p>`;
    const table = stage.querySelector('.table');
    const num = stage.querySelector('.num');
    const verdict = stage.querySelector('.verdict');
    const note = stage.querySelector('.note');

    return (s) => {
      table.style.setProperty('--w', `${s.weight}px`);
      table.style.setProperty('--c', `${s.ink}%`);
      num.textContent = `${s.weight}px · ${s.ink}%`;
      const [v, n] = s.ink < 8
        ? ['Too faint', 'On a dim laptop screen the rows run together; you lose the row you were reading.']
        : s.weight >= 2.5 || s.ink >= 40
          ? ['A cage', 'The lines are now louder than the names. Your eye reads the grid first and the people second.']
          : s.weight <= 1 && s.ink <= 20
            ? ['Hairline', `Felt, not seen. The rows hold together and the content leads${s.weight === 0.5 ? '; 0.5px is one physical pixel on a 2× screen' : ''}.`]
            : ['Heavy', 'It still works, but the grid competes with the content. Try 1px at around 12%.'];
      verdict.textContent = v;
      note.textContent = n;
    };
  },
});
