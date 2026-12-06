import { term, range, toggle } from '../kit/term.js';

// Five steps, each with one job. Shadows are layered and tinted; in dark mode the surface also lightens per step.
const LEVELS = [
  { name: 'Page', use: 'Flush with the floor: tables, sections', y: 0 },
  { name: 'Card', use: 'Resting content', y: 2 },
  { name: 'Raised', use: 'Hovered, dragged, sticky bars', y: 6 },
  { name: 'Overlay', use: 'Menus, dropdowns, tooltips', y: 12 },
  { name: 'Dialog', use: 'Modals and sheets, above everything', y: 20 },
];
const SHADOWS = [
  'none',
  '0 1px 2px var(--s06), 0 1px 3px var(--s08)',
  '0 2px 4px var(--s06), 0 6px 14px var(--s10)',
  '0 4px 8px var(--s06), 0 14px 30px var(--s12)',
  '0 8px 16px var(--s08), 0 28px 60px var(--s18)',
];
// Ad hoc: what a codebase without a scale accumulates. Same five slots, no order.
const AD_HOC = [
  '0 3px 0 var(--s12)',
  '0 18px 40px var(--s18)',
  '0 0 0 1px var(--s12), 0 2px 2px var(--s10)',
  '2px 2px 4px var(--s18)',
  '0 4px 6px var(--s10)',
];

export default term({
  hook: 'Five floors, not fifty shadows: every height means a job',
  explain: [
    'An elevation scale is a short, fixed list of heights (usually 4 to 6) that every surface in the product must pick from. Each step pairs a shadow with a meaning: cards rest low, menus float higher, dialogs sit above everything.',
    'Because the steps are ordered, the eye can sort the stack at a glance. A bigger, softer shadow always means "closer to you", and in dark mode a higher surface is also a little lighter.',
  ],
  why: 'Without a scale, shadows pile up one ticket at a time until a dropdown looks lower than the card it opened from. With one, height becomes a language: the moment a dialog appears, everyone knows it is the only thing that matters right now.',
  rules: [
    'Define 4–6 elevation levels as tokens; never write a one-off box-shadow.',
    'Map each level to a role (card, raised, menu, dialog), not to a look.',
    'Higher level = larger offset and blur, never a darker edge.',
    'In dark mode, lighten the surface by a few percent per level as well.',
  ],
  related: ['layered-shadows', 'dark-mode-elevation', 'layering-z-index-scale', 'design-tokens', 'border-vs-shadow-separation'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .lift { transition: transform .4s var(--ease-out); }
      :host(:hover) .lift, :host(:focus-within) .lift { transform: translateY(-5px); }
    </style>
    <path class="stroke-muted" d="M6 87 H154" stroke-width="1.5"/>
    <ellipse cx="26" cy="86" rx="11" ry="2.5" style="fill:oklch(0% 0 0 / 0.34)"/><ellipse cx="26" cy="86" rx="6.6" ry="1.5" style="fill:oklch(0% 0 0 / 0.34)"/>
    <rect class="fill-ink" x="14" y="74" width="24" height="6" rx="2" opacity=".5"/>
    <ellipse cx="62" cy="86" rx="13" ry="3.3" style="fill:oklch(0% 0 0 / 0.24)"/><ellipse cx="62" cy="86" rx="7.8" ry="1.9" style="fill:oklch(0% 0 0 / 0.24)"/>
    <rect class="fill-ink" x="50" y="64" width="24" height="6" rx="2" opacity=".5"/>
    <ellipse cx="98" cy="86" rx="15" ry="4.1" style="fill:oklch(0% 0 0 / 0.17)"/><ellipse cx="98" cy="86" rx="9.0" ry="2.3" style="fill:oklch(0% 0 0 / 0.17)"/>
    <rect class="fill-ink" x="86" y="51" width="24" height="6" rx="2" opacity=".5"/>
    <ellipse cx="134" cy="86" rx="17" ry="4.9" style="fill:oklch(0% 0 0 / 0.12)"/><ellipse cx="134" cy="86" rx="10.2" ry="2.7" style="fill:oklch(0% 0 0 / 0.12)"/>
    <rect class="fill-accent lift" x="122" y="36" width="24" height="6" rx="2"/>
  </svg>`,
  thumbAlt: 'Four thin slabs seen from the side, floating higher and higher above a floor; the higher the slab, the wider and fainter its shadow',

  controls: {
    level: range({ label: 'Level', min: 0, max: 4, value: 1 }),
    adhoc: toggle({ label: 'Ad hoc shadows', value: false }),
  },

  spot: {
    scene: 'A task card, and the five shadows the codebase uses',
    broken: { adhoc: true, level: 3 },
    fixed: { adhoc: false, level: 3 },
    answer: 'The five shadows were written one at a time, so they share no order and nobody can tell which surface is closer. A short ordered scale makes each step up longer and softer.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { --sc: light-dark(oklch(25% 0.04 var(--hue)), oklch(4% 0.01 var(--hue)));
          --s06: color-mix(in oklch, var(--sc) 6%, transparent); --s08: color-mix(in oklch, var(--sc) 8%, transparent);
          --s10: color-mix(in oklch, var(--sc) 11%, transparent); --s12: color-mix(in oklch, var(--sc) 14%, transparent);
          --s18: color-mix(in oklch, var(--sc) 22%, transparent);
          display: grid; gap: var(--space-5); grid-template-columns: 1fr; align-items: center; }
        @container (min-width: 640px) { .wrap { grid-template-columns: 1.2fr 1fr; } }
        .floor { position: relative; display: grid; place-items: center; min-block-size: 250px; border-radius: var(--radius-4);
          background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line);
          background-image: radial-gradient(circle, var(--line-strong) 1px, transparent 1.5px); background-size: 16px 16px; }
        .card { --lv: 0; inline-size: min(280px, 100%); padding: var(--space-4); border-radius: var(--radius-3); display: grid; gap: var(--space-3);
          background: light-dark(var(--surface), color-mix(in oklch, var(--surface), oklch(100% 0 0) calc(var(--lv) * 5%)));
          box-shadow: var(--shadow); translate: 0 calc(var(--lift) * -1px);
          transition: translate var(--dur-4) var(--ease-spring), box-shadow var(--dur-4) var(--ease-out), background var(--dur-3); }
        .card.flat { box-shadow: inset 0 0 0 1px var(--line); }
        .head { display: flex; align-items: center; gap: var(--space-3); }
        .head b { font: 600 var(--step-0)/1.2 var(--font-ui); }
        .head small { display: block; color: var(--ink-muted); font-size: var(--step--1); }
        .tag { margin-inline-start: auto; }
        .scale { list-style: none; margin: 0; padding: var(--space-3); display: grid; gap: var(--space-1); border-radius: var(--radius-4); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .scale li { display: grid; grid-template-columns: 52px 1fr; gap: var(--space-4); align-items: center; padding: var(--space-3) var(--space-3);
          border-radius: var(--radius-3); transition: background var(--dur-2); }
        .scale li.on { background: var(--accent-tint); box-shadow: inset 3px 0 0 var(--accent); }
        .scale li.on b { color: var(--accent-ink); }
        .sw { inline-size: 52px; block-size: 34px; border-radius: var(--radius-2); background: var(--surface); translate: 0 calc(var(--i) * -1.5px);
          background: light-dark(var(--surface), color-mix(in oklch, var(--surface), oklch(100% 0 0) calc(var(--i) * 5%)));
          box-shadow: var(--sh); transition: box-shadow var(--dur-3); }
        .sw.flat { box-shadow: inset 0 0 0 1px var(--line-strong); }
        .scale b { font: 600 var(--step--1)/1.2 var(--font-ui); }
        .scale b span { font-family: var(--font-mono); color: var(--accent-ink); margin-inline-end: 6px; }
        .scale small { display: block; color: var(--ink-muted); font-size: var(--step--2); }
        .note { margin-block-start: var(--space-4); }
      </style>
      <div class="wrap">
        <div class="floor"><article class="card">
          <div class="head"><div class="avatar"></div><div><b>Quarterly review</b><small>Due Friday · 3 tasks</small></div>
            <span class="chip tag">Lv 1</span></div>
          <div class="lines"><i></i><i style="--w:82%"></i><i style="--w:55%"></i></div>
        </article></div>
        <ol class="scale" aria-label="The five levels">
          ${LEVELS.map((l, i) => `<li style="--i:${i}"><div class="sw"></div><div><b><span>${i}</span>${l.name}</b><small>${l.use}</small></div></li>`).join('')}
        </ol>
      </div>
      <p class="caption note"></p>`;
    const card = stage.querySelector('.card');
    const tag = stage.querySelector('.tag');
    const rows = [...stage.querySelectorAll('.scale li')];
    const note = stage.querySelector('.note');

    return (s) => {
      const set = s.adhoc ? AD_HOC : SHADOWS;
      rows.forEach((li, i) => {
        const sw = li.querySelector('.sw');
        sw.style.setProperty('--sh', set[i]);
        sw.classList.toggle('flat', set[i] === 'none');
        li.classList.toggle('on', i === s.level);
      });
      card.style.setProperty('--lv', s.level);
      card.style.setProperty('--lift', LEVELS[s.level].y);
      card.style.setProperty('--shadow', set[s.level]);
      card.classList.toggle('flat', set[s.level] === 'none');
      tag.textContent = `Lv ${s.level}`;
      const l = LEVELS[s.level];
      note.textContent = s.adhoc
        ? 'Ad hoc: five shadows written one ticket at a time. Which of these is closest to you? Nobody can tell.'
        : `Level ${s.level}, ${l.name.toLowerCase()}: ${l.use.toLowerCase()}. Each step up = a longer offset, a wider blur${s.level ? ' and, in dark mode, a lighter surface' : ''}.`;
    };
  },
});
