import { term, choice } from '../kit/term.js';

const N = 24;
const AR = 1.6; // box aspect ratio, so circles stay round in % coordinates
const gridX = (c) => 12 + c * 15.2;
const gridY = (r) => 17 + r * 22;
const grid = Array.from({ length: N }, (_, i) => [gridX(i % 6), gridY(Math.floor(i / 6))]);

const LAYOUTS = {
  proximity: {
    name: 'Proximity',
    // Pairs sit 9% of the width apart (43px at 480px). Rows sit 13% of the height apart (39px), so rows never
    // separate more than the pairs do and the eye reads three columns of eight, not twelve pairs.
    pos: grid.map((_, i) => { const c = i % 6; return [15 + Math.floor(c / 2) * 31 + (c % 2) * 9, 30.5 + Math.floor(i / 6) * 13]; }),
    see: '24 dots. You see 3 groups.',
    how: 'Only the spacing changed. Things that sit close together read as one unit.',
    ui: 'In UI: a label sits closer to its own field than to the field above it.',
  },
  similarity: {
    name: 'Similarity',
    pos: grid,
    look: (i) => (Math.floor(i / 6) % 2 === 0 ? 'hot' : ''),
    see: '24 dots. You see 4 stripes.',
    how: 'The grid is perfectly even. Shared colour and shape bind the rows together.',
    ui: 'In UI: every link has the same colour, so you know they all behave the same way.',
  },
  region: {
    name: 'Common region',
    pos: grid,
    regions: true,
    see: '24 even dots. You see 2 groups and 2 strays.',
    how: 'A shared background beats spacing: things inside one boundary belong together.',
    ui: 'In UI: a card groups its contents more strongly than any amount of whitespace.',
  },
  closure: {
    name: 'Closure',
    pos: Array.from({ length: N }, (_, i) => {
      const slot = i + Math.floor(i / 3); // 32 slots on the circle, every 4th left empty
      const a = (slot / 32) * Math.PI * 2 - Math.PI / 2;
      return [50 + Math.cos(a) * 24, 50 + Math.sin(a) * 24 * AR];
    }),
    see: '24 dots with gaps. You see 1 ring.',
    how: 'Your brain fills in the missing parts to complete a familiar shape.',
    ui: 'In UI: a carousel card cut off at the edge tells you there is more to scroll.',
  },
  continuity: {
    name: 'Continuity',
    pos: Array.from({ length: N }, (_, i) => {
      const k = i % 12;
      const t = k / 11;
      return i < 12
        ? [8 + t * 84, 50 - Math.sin(t * Math.PI * 2) * 34]
        : [8 + ((k + 0.5) / 12) * 84, 88 - ((k + 0.5) / 12) * 76]; // offset half a step so the two paths never line up in columns
    }),
    see: '24 dots. You see 2 lines crossing.',
    how: 'The eye follows the smoothest path, so you see a wave and a line, not two bent shapes meeting.',
    ui: 'In UI: items aligned on one axis read as a sequence, like the steps of a checkout.',
  },
};

export default term({
  hook: 'Your eye groups before you think: closeness, likeness and borders make things belong',
  explain: [
    'Gestalt principles describe how people see groups and shapes instead of separate pieces. Proximity: near things belong together. Similarity: alike things belong together. Common region: things inside one boundary belong together. Closure: we complete broken shapes. Continuity: we follow smooth lines.',
    'You never have to tell users "these go together". Layout says it before they read a word, which means layout can also say the wrong thing.',
  ],
  why: 'Most "this form is confusing" complaints are grouping bugs: a label equidistant from two fields, a button closer to the wrong card. Fix the grouping and the copy often needs no change at all.',
  rules: [
    'Keep space inside a group at most half the space between groups.',
    'Give things that behave alike the same colour, shape and size, and nothing else.',
    'Use a card or tinted region when spacing alone cannot carry the grouping.',
    'Check that nothing sits exactly halfway between two groups.',
  ],
  related: ['proximity-grouping', 'whitespace-negative-space', 'alignment', 'visual-hierarchy', 'dividers-vs-spacing'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tri { opacity: 0; transition: opacity .5s var(--ease-out); }
      :host(:hover) .tri, :host(:focus-within) .tri { opacity: .35; }
    </style>
    <path class="fill-accent-soft tri" d="M80 24 L108 72 L52 72 Z"/>
    <path class="fill-accent" d="M80 24 L91 43.05 A22 22 0 1 0 69 43.05 Z"/>
    <path class="fill-accent" d="M52 72 L74 72 A22 22 0 1 1 63 52.95 Z"/>
    <path class="fill-accent" d="M108 72 L97 52.95 A22 22 0 1 1 86 72 Z"/>
  </svg>`,
  thumbAlt: 'Three discs with wedges cut out; the cut-outs line up so you see a triangle that is not drawn',

  controls: {
    law: choice({ label: 'Principle', options: { proximity: 'Near', similarity: 'Alike', region: 'Boxed', closure: 'Gaps', continuity: 'Paths' }, value: 'proximity' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); justify-items: center; }
        .name { color: var(--accent-ink); margin-block-end: calc(-1 * var(--space-3)); }
        .see { font: 650 var(--step-2) / 1.15 var(--font-display); text-align: center; text-wrap: balance; }
        .field { position: relative; inline-size: min(100%, 480px); aspect-ratio: ${AR}; }
        .reg { position: absolute; inset-block: 6% 6%; inline-size: 26%; border-radius: var(--radius-3);
               background: var(--accent-soft); box-shadow: inset 0 0 0 1.5px color-mix(in oklch, var(--accent) 45%, transparent);
               opacity: 0; scale: .92; transition: opacity var(--dur-3), scale var(--dur-3) var(--ease-out); }
        .reg.a { inset-inline-start: 21.6%; } .reg.b { inset-inline-start: 52%; }
        .regions .reg { opacity: 1; scale: 1; }
        .dot { position: absolute; inline-size: 16px; block-size: 16px; translate: -50% -50%; border-radius: 99px;
               background: var(--ink-faint);
               transition: left var(--dur-4) var(--ease-out), top var(--dur-4) var(--ease-out),
                           background-color var(--dur-3), border-radius var(--dur-3); }
        .dot.hot { background: var(--accent); border-radius: 4px; }
        .how { max-inline-size: 50ch; font-size: var(--step-0); color: var(--ink); }
        .ui { max-inline-size: 50ch; }
      </style>
      <div class="wrap">
        <p class="name label"></p>
        <p class="see" aria-live="polite"></p>
        <div class="field" aria-hidden="true"><div class="reg a"></div><div class="reg b"></div>
          ${'<i class="dot"></i>'.repeat(N)}</div>
        <p class="how caption"></p>
        <p class="ui caption"></p>
      </div>`;
    const field = stage.querySelector('.field');
    const dots = [...stage.querySelectorAll('.dot')];
    const [name, see, how, ui] = ['.name', '.see', '.how', '.ui'].map((q) => stage.querySelector(q));

    return (s) => {
      const L = LAYOUTS[s.law];
      field.classList.toggle('regions', !!L.regions);
      dots.forEach((d, i) => {
        d.style.left = `${L.pos[i][0]}%`;
        d.style.top = `${L.pos[i][1]}%`;
        d.style.transitionDelay = `${i * 12}ms`;
        d.className = `dot ${L.look ? L.look(i) : ''}`;
      });
      name.textContent = L.name;
      see.textContent = L.see;
      how.textContent = L.how;
      ui.textContent = L.ui;
    };
  },
});
