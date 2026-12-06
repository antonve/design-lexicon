import { term, range } from '../kit/term.js';

// Hue offsets from the chapter hue for the fake photos: busy, saturated content is what glass has to survive.
const PHOTOS = [
  [-40, 160, 'Coastline at dawn'], [120, 30, 'Night market'], [60, -90, 'Alpine lake'],
  [180, 240, 'Neon district'], [-120, 20, 'Desert road'], [90, 150, 'Rainforest canopy'],
];
const photo = ([a, b]) => `radial-gradient(90% 80% at 20% 15%, oklch(86% 0.13 calc(var(--h) + ${a})), transparent 60%),
  radial-gradient(70% 90% at 85% 85%, oklch(40% 0.17 calc(var(--h) + ${b})), transparent 70%),
  linear-gradient(135deg, oklch(68% 0.17 calc(var(--h) + ${a})), oklch(52% 0.19 calc(var(--h) + ${b})))`;

export default term({
  hook: 'Frosted glass: you can tell something is behind it, but not read it',
  explain: [
    'Background blur (`backdrop-filter: blur()`) blurs whatever sits behind an element, usually a header, tab bar or sheet, and lays a semi-transparent tint over it.',
    'Two dials do all the work. Blur turns busy content into soft colour so text on top stays legible. Tint sets how much of the surface colour you lay over it, which keeps contrast steady no matter what scrolls past.',
  ],
  why: 'Glass keeps context: you still sense the feed sliding under the toolbar, so the bar feels part of the page, not a wall. Get it wrong and you get an unreadable smear, or a grey bar that cost GPU for nothing.',
  rules: [
    'Pair blur 12–30px with a 50–80% surface tint; never blur without tint.',
    'Use glass only for things that float over moving content: bars, sheets, menus.',
    'Add a hairline edge so the glass has a boundary on light content.',
    'Provide a solid fallback for reduced transparency and slow devices.',
  ],
  related: ['overlays-scrims', 'sticky-elements', 'elevation-scale', 'hairline-borders', 'contrast-ratio-wcag-aa'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <circle class="fill-accent" cx="46" cy="46" r="30"/>
    <circle class="fill-ink" cx="108" cy="64" r="24" opacity=".6"/>
    <circle class="fill-accent-soft" cx="124" cy="24" r="16"/>
    <g style="filter: blur(5px); clip-path: inset(32px 0 0 0)">
      <circle class="fill-accent" cx="46" cy="46" r="30"/>
      <circle class="fill-ink" cx="108" cy="64" r="24" opacity=".6"/>
    </g>
    <rect class="fill-surface" x="0" y="48" width="160" height="52" opacity=".6"/>
    <path class="stroke-ink" d="M0 48.5 H160" stroke-width="1" opacity=".25"/>
    <rect class="fill-ink" x="16" y="62" width="70" height="8" rx="4"/>
    <rect class="fill-ink" x="16" y="78" width="46" height="6" rx="3" opacity=".55"/>
  </svg>`,
  thumbAlt: 'Bright colourful circles that turn soft and milky below a line, where crisp dark text sits on top of them',

  controls: {
    blur: range({ label: 'Blur', min: 0, max: 40, step: 2, value: 20, unit: 'px' }),
    tint: range({ label: 'Tint', min: 0, max: 100, step: 5, value: 60, unit: '%' }),
  },

  spot: {
    scene: 'A photo feed with a see-through header and player bar',
    broken: { blur: 0, tint: 15 },
    answer: 'The bars are see-through but not frosted, so every photo edge fights the title letter for letter. Blur 12–30px plus a 50–80% tint turns the detail into soft colour.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .phone { --b: 20px; --t: 60%; position: relative; block-size: 330px; max-inline-size: 560px; margin-inline: auto; border-radius: var(--radius-4);
          overflow: hidden; background: var(--surface); box-shadow: 0 0 0 1px var(--line), var(--shadow-2); }
        .feed { block-size: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
        .bar { position: sticky; inset-block-start: 0; z-index: 1; margin-block-end: -64px; block-size: 64px; display: flex; align-items: center; gap: var(--space-3);
          padding-inline: var(--space-4); backdrop-filter: blur(var(--b)) saturate(160%);
          background: color-mix(in oklch, var(--surface) var(--t), transparent);
          box-shadow: inset 0 -1px 0 color-mix(in oklch, var(--ink) 10%, transparent); }
        .bar h3 { font: 650 var(--step-2)/1 var(--font-display); letter-spacing: -0.02em; }
        .search { margin-inline-start: auto; block-size: 34px; min-inline-size: 0; flex: 0 1 160px; border-radius: 99px; padding-inline: var(--space-3);
          display: flex; align-items: center; font-size: var(--step--1); color: var(--ink-muted);
          background: color-mix(in oklch, var(--ink) 8%, transparent); }
        .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); grid-auto-rows: 150px; gap: var(--space-2); padding: var(--space-2); }
        .tile { border-radius: var(--radius-2); display: flex; align-items: flex-end; padding: var(--space-3);
          color: oklch(99% 0 0); font: 600 var(--step--1)/1.2 var(--font-ui); text-shadow: 0 1px 6px oklch(0% 0 0 / .5); }
        .tile:nth-child(3n + 1) { grid-column: span 2; }
        .dock { position: sticky; inset-block-end: var(--space-3); margin: var(--space-3); margin-block-start: -80px; display: flex; align-items: center; gap: var(--space-3);
          padding: var(--space-2) var(--space-3); border-radius: 99px; backdrop-filter: blur(var(--b)) saturate(160%);
          background: color-mix(in oklch, var(--surface) var(--t), transparent);
          box-shadow: 0 0 0 1px color-mix(in oklch, var(--ink) 10%, transparent), inset 0 1px 0 oklch(100% 0 0 / .2), var(--shadow-2); }
        .dock b { font: 600 var(--step--1)/1.2 var(--font-ui); display: block; } .dock small { font-size: var(--step--2); color: var(--ink-muted); }
        .dock .avatar { inline-size: 32px; block-size: 32px; border-radius: var(--radius-1); background: var(--accent); }
        .dock .play { margin-inline-start: auto; inline-size: 36px; block-size: 36px; border: 0; border-radius: 99px; background: var(--ink); color: var(--surface); cursor: pointer; }
        .read { display: flex; justify-content: center; gap: var(--space-3); flex-wrap: wrap; align-items: baseline; margin-block-start: var(--space-4); }
        .read .num { font: 600 var(--step-0)/1 var(--font-mono); color: var(--accent-ink); }
        .read .verdict { font: 600 var(--step-0)/1.3 var(--font-display); }
        .note { margin-block-start: var(--space-2); }
      </style>
      <div class="phone">
        <div class="feed" tabindex="0" role="region" aria-label="Photo feed, scrollable">
          <header class="bar"><h3>Explore</h3><span class="search">Search places</span></header>
          <div class="tiles">${PHOTOS.concat(PHOTOS).map((p) => `<div class="tile" style="background: ${photo(p)}">${p[2]}</div>`).join('')}</div>
          <div class="dock"><span class="avatar"></span><div><b>Saved to Trips</b><small>12 places</small></div>
            <button class="play" type="button" aria-label="Open trips">→</button></div>
        </div>
      </div>
      <div class="read"><span class="num"></span><span class="verdict"></span></div>
      <p class="caption note"></p>`;
    const phone = stage.querySelector('.phone');
    const num = stage.querySelector('.num');
    const verdict = stage.querySelector('.verdict');
    const note = stage.querySelector('.note');
    // Quiz mode: the verdict names the state.
    if (kit.quiz) stage.querySelector('.read').style.display = 'none';

    return (s) => {
      phone.style.setProperty('--b', `${s.blur}px`);
      phone.style.setProperty('--t', `${s.tint}%`);
      num.textContent = `blur ${s.blur}px · tint ${s.tint}%`;
      const [v, n] = s.tint >= 95
        ? ['Solid bar', 'Readable, but it is a wall now: nothing tells you the feed continues underneath.']
        : s.blur === 0 && s.tint < 70
          ? ['Smear', 'No blur: the photo detail fights the title letter for letter. Scroll and watch it get worse.']
          : s.blur === 0
            ? ['Milky', 'Tint without blur: the shapes behind stay sharp, so the bar looks dirty rather than frosted.']
            : s.tint < 30
              ? ['Too clear', 'Blur without tint: pretty, but contrast swings with every photo that slides past.']
              : ['Glass', 'Detail turns to soft colour, the text stays crisp, and you can still feel the feed moving underneath.'];
      verdict.textContent = v;
      note.textContent = s.blur === 20 && s.tint === 60 ? `${n} Scroll the feed to test it.` : n;
    };
  },
});
