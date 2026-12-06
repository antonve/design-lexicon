import { term, choice } from '../kit/term.js';

const ROWS = [
  { title: 'Morning light in small apartments', meta: 'Interiors · 4 min' },
  { title: 'A field guide to houseplants that forgive you', meta: 'Plants · 6 min' },
  { title: 'Why every kitchen needs one good knife', meta: 'Cooking · 3 min' },
  { title: 'Ten quiet places to read in the city', meta: 'City · 5 min' },
  { title: 'The case for a slower Sunday', meta: 'Life · 4 min' },
];
// Per row: gap above, thumb size, thumb side. Broken = what accumulates when every row is tweaked separately.
const BROKEN = { gaps: [0, 4, 26, 10, 34], thumbs: [44, 30, 52, 38, 46], flip: [false, false, true, false, false] };

export default term({
  hook: 'Layout is music: keep a steady beat, then break it once for emphasis',
  explain: [
    'Visual rhythm is the pattern created by repeating elements at consistent sizes and intervals: the same card shape, the same gap, the same position for the image, over and over.',
    'Once the eye learns the beat it stops working and starts reading. That makes a deliberate break, like one featured item, impossible to miss.',
  ],
  why: 'Feeds and article lists rely on rhythm so people can skim dozens of items; when gaps and sizes wobble, every row must be re-learned. News sites run a steady list with one oversized lead story for this reason.',
  rules: [
    'Repeat one item structure with one gap size; make the gap a step on your scale.',
    'Keep images the same size and on the same side throughout a list.',
    'Break the pattern for one item at most per screen, and make the break obvious.',
    'If a row needs a special case, question the row before the rhythm.',
  ],
  related: ['vertical-rhythm', '8pt-spacing-scale', 'von-restorff-effect', 'gestalt-principles', 'grid-systems'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hit { transform-box: fill-box; transform-origin: left center; transition: transform .4s var(--ease-spring); }
      :host(:hover) .hit, :host(:focus-within) .hit { transform: scale(1.04); }
    </style>
    <g class="fill-accent-soft"><rect x="16" y="6" width="14" height="14" rx="3"/><rect x="16" y="26" width="14" height="14" rx="3"/><rect x="16" y="78" width="14" height="14" rx="3"/></g>
    <g class="fill-muted"><rect x="36" y="9" width="96" height="4" rx="2"/><rect x="36" y="15" width="60" height="3" rx="1.5"/>
      <rect x="36" y="29" width="104" height="4" rx="2"/><rect x="36" y="35" width="52" height="3" rx="1.5"/>
      <rect x="36" y="81" width="88" height="4" rx="2"/><rect x="36" y="87" width="56" height="3" rx="1.5"/></g>
    <g class="hit"><rect class="fill-accent" x="12" y="46" width="136" height="26" rx="4"/>
      <rect class="fill-surface" x="18" y="51" width="16" height="16" rx="3" opacity=".5"/>
      <rect class="fill-surface" x="40" y="54" width="84" height="5" rx="2.5"/><rect class="fill-surface" x="40" y="62" width="48" height="3" rx="1.5" opacity=".7"/></g>
  </svg>`,
  thumbAlt: 'A list of identical, evenly spaced rows with one larger coloured row breaking the pattern',

  controls: {
    beat: choice({ label: 'Rhythm', options: { broken: 'Uneven', steady: 'Steady', accent: 'One break' }, value: 'broken' }),
  },

  spot: {
    scene: 'A list of articles in a reading app',
    broken: { beat: 'broken' },
    fixed: { beat: 'accent' },
    answer: 'Every row has its own gap, thumbnail size and even side, so the eye has to re-learn each one. One repeated row shape and one gap give a steady beat, and a single deliberate break stands out.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .list { position: relative; inline-size: min(100%, 560px); margin-inline: auto; padding-inline-start: 64px; display: flex; flex-direction: column; }
        .list::before { content: ''; position: absolute; inset-block: 22px; inset-inline-start: 44px; border-inline-start: 2px solid var(--line-strong); }
        .row { --gap: 16px; --t: 40px; position: relative; display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3);
               margin-block-start: var(--gap); border-radius: var(--radius-3);
               transition: margin var(--dur-3) var(--ease-out), padding var(--dur-3) var(--ease-out), background-color var(--dur-3), color var(--dur-3); }
        .row:first-child { margin-block-start: 0; }
        .thumb { flex: none; inline-size: var(--t); block-size: var(--t); border-radius: var(--radius-2); background: var(--accent-soft);
                 transition: inline-size var(--dur-3) var(--ease-out), block-size var(--dur-3) var(--ease-out), background-color var(--dur-3); }
        .row.flip { flex-direction: row-reverse; }
        .txt { display: grid; gap: 2px; min-inline-size: 0; flex: 1; }
        .txt b { font: 600 var(--step--1) / 1.3 var(--font-ui); }
        .txt span { font-size: var(--step--2); color: var(--ink-muted); transition: color var(--dur-3); }
        /* The beat rail: one tick per row, the interval written in the gap above it. */
        .row::before { content: ''; position: absolute; inset-inline-start: -25px; inset-block-start: 50%; inline-size: 12px; block-size: 12px; translate: 0 -50%;
                       border-radius: 99px; background: var(--accent); box-shadow: 0 0 0 3px var(--bg); transition: background-color var(--dur-3); }
        .row::after { content: attr(data-gap); position: absolute; inset-inline-start: -64px; inline-size: 28px; text-align: end; inset-block-start: calc(-1 * var(--gap) / 2 - 6px);
                      font: 600 10px/12px var(--font-mono); color: var(--ink-muted); }
        .row:first-child::after { content: none; }
        .uneven .row::before { background: var(--danger); }
        .feature { padding-block: var(--space-4); background: var(--accent); color: var(--on-accent); }
        .feature .thumb { background: color-mix(in oklch, var(--on-accent) 30%, transparent); }
        .feature .txt span { color: color-mix(in oklch, var(--on-accent) 80%, transparent); }
        .feature .txt b { font: 640 var(--step-1) / 1.15 var(--font-display); }
        .feature::before { inline-size: 16px; block-size: 16px; inset-inline-start: -27px; background: var(--ink); }
        .caption { margin-block-start: var(--space-5); }
      </style>
      <div class="list">
        ${ROWS.map((r) => `<div class="row"><span class="thumb"></span><span class="txt"><b>${r.title}</b><span>${r.meta}</span></span></div>`).join('')}
      </div>
      <p class="caption"></p>`;

    const list = stage.querySelector('.list');
    const rows = [...stage.querySelectorAll('.row')];
    const caption = stage.querySelector('.caption');

    return (s) => {
      const broken = s.beat === 'broken';
      list.classList.toggle('uneven', broken);
      rows.forEach((row, i) => {
        const gap = broken ? BROKEN.gaps[i] : 16;
        const featured = s.beat === 'accent' && i === 2;
        row.style.setProperty('--gap', `${gap}px`);
        row.style.setProperty('--t', `${broken ? BROKEN.thumbs[i] : featured ? 64 : 40}px`);
        row.dataset.gap = `${gap}`;
        row.classList.toggle('flip', broken && BROKEN.flip[i]);
        row.classList.toggle('feature', featured);
      });
      caption.textContent = broken
        ? 'Gaps of 4, 26, 10 and 34px, thumbnails of five sizes, one on the wrong side. The eye stumbles at every row.'
        : s.beat === 'steady'
          ? 'One beat: every 16px, same thumbnail, same side. The list reads in one smooth pass.'
          : 'Same steady beat with one deliberate break. Where did your eye land first?';
    };
  },
});
