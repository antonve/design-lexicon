import { term, choice, action } from '../kit/term.js';

// Inline "photos": flat poster scenes, each with its own intrinsic shape and a dominant colour for the placeholder.
const PHOTOS = [
  { title: 'Ridge trail', meta: '6.2 km · loop', w: 300, h: 200, dom: 'oklch(72% 0.06 190)', art: `
    <rect width="300" height="200" fill="oklch(87% 0.05 220)"/>
    <circle cx="222" cy="58" r="22" fill="oklch(93% 0.09 90)"/>
    <path d="M0 132 L58 74 L104 116 L162 56 L230 124 L300 84 V200 H0Z" fill="oklch(64% 0.05 250)"/>
    <path d="M0 160 C60 128 120 150 170 134 S260 120 300 132 V200 H0Z" fill="oklch(56% 0.1 150)"/>
    <path d="M0 182 C80 164 160 186 300 166 V200 H0Z" fill="oklch(42% 0.08 150)"/>` },
  { title: 'Lighthouse', meta: 'Cape walk · 2 h', w: 200, h: 300, dom: 'oklch(70% 0.08 40)', art: `
    <rect width="200" height="300" fill="oklch(82% 0.08 50)"/>
    <circle cx="60" cy="96" r="26" fill="oklch(90% 0.1 80)"/>
    <rect y="196" width="200" height="104" fill="oklch(48% 0.08 240)"/>
    <path d="M96 70 h22 l8 140 h-38Z" fill="oklch(97% 0.01 80)"/>
    <path d="M93 110 h28 l2 26 h-32Z M89 166 h36 l2 26 h-40Z" fill="oklch(58% 0.17 28)"/>
    <rect x="98" y="54" width="18" height="18" rx="3" fill="oklch(35% 0.03 250)"/>
    <path d="M70 300 C90 236 130 220 200 214 V300Z" fill="oklch(40% 0.06 140)"/>` },
  { title: 'Fern hollow', meta: 'Shaded · 40 min', w: 240, h: 240, dom: 'oklch(52% 0.1 150)', art: `
    <rect width="240" height="240" fill="oklch(44% 0.08 160)"/>
    <g fill="none" stroke="oklch(74% 0.15 135)" stroke-width="7" stroke-linecap="round">
      <path d="M40 220 C60 140 110 90 190 40"/><path d="M70 172 l-26 -22 M92 140 l-24 -26 M118 108 l-18 -30 M146 80 l-10 -28"/>
      <path d="M80 160 l28 6 M104 126 l30 2 M130 98 l28 -4 M158 72 l24 -8"/>
    </g>
    <circle cx="190" cy="190" r="34" fill="oklch(60% 0.12 150)"/>` },
  { title: 'Dune sea', meta: 'Sunrise · 4 km', w: 420, h: 180, dom: 'oklch(78% 0.1 70)', art: `
    <rect width="420" height="180" fill="oklch(86% 0.07 60)"/>
    <circle cx="320" cy="64" r="20" fill="oklch(95% 0.08 95)"/>
    <path d="M0 120 C80 88 150 96 220 116 S350 96 420 110 V180 H0Z" fill="oklch(74% 0.12 65)"/>
    <path d="M0 150 C100 124 200 160 280 140 S380 132 420 146 V180 H0Z" fill="oklch(62% 0.13 55)"/>` },
];
const DELAYS = [350, 800, 1250, 1700];

export default term({
  hook: 'Hold the frame before the picture arrives',
  explain: [
    'An image is a file of unknown size until it downloads. Without a size, its box starts at 0px tall, then snaps open and shoves the text below it down.',
    'Give the box a shape up front with `aspect-ratio` (or `width` and `height` attributes), and fill it with `object-fit: cover` so photos of any shape crop neatly into it. While the file loads, a placeholder in the photo\'s main colour (or a tiny blurred preview) holds the space.',
  ],
  why: 'Uploaded photos come in every shape: portraits, panoramas, screenshots. Fixed ratios make that a tidy grid, and placeholders stop the page jumping as each lands. That’s why shops, feeds and photo apps show tinted boxes first.',
  rules: [
    'Pick one or two ratios per grid (1:1, 4:3, 16:9) and crop every image to them.',
    'Set `aspect-ratio` or `width`/`height` on every image so its box exists before it loads.',
    'Use `object-fit: cover`, and pick a focal point so faces and products survive the crop.',
    'Fill the box with a dominant-colour or blurred placeholder, never a spinner.',
  ],
  related: ['layout-shift-cls', 'loading-states-skeleton-screens', 'perceived-performance', 'grid-systems'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .late { opacity: 0; transition: opacity .5s var(--ease-out); }
      :host(:hover) .late { opacity: 1; }
    </style>
    <rect class="fill-accent-soft" x="14" y="12" width="60" height="45" rx="5"/>
    <rect class="fill-accent-soft" x="86" y="12" width="60" height="45" rx="5"/>
    <g class="late"><path class="fill-accent" d="M14 57 V44 l16 -14 14 12 12 -9 18 16 V57Z"/><circle class="fill-surface" cx="56" cy="25" r="6"/></g>
    <path class="fill-accent" d="M86 57 V46 l20 -16 18 14 22 -8 V57Z"/>
    <circle class="fill-surface" cx="128" cy="26" r="6"/>
    <rect class="fill-ink" x="14" y="66" width="38" height="6" rx="2"/><rect class="fill-muted" x="14" y="77" width="26" height="5" rx="2"/>
    <rect class="fill-ink" x="86" y="66" width="44" height="6" rx="2"/><rect class="fill-muted" x="86" y="77" width="22" height="5" rx="2"/>
    <path class="stroke-accent" d="M14 90 h60 M86 90 h60" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>
  </svg>`,
  thumbAlt: 'Two identical cards: one tinted frame still empty, the other holding a landscape, with the text beneath both sitting at the same height',

  controls: {
    box: choice({ label: 'Image box', options: { none: 'No size', '4/3': '4:3 + cover', '1/1': '1:1 + cover' }, value: 'none' }),
    reload: action({ label: 'Reload images' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 140px), 1fr)); align-items: start; }
        .card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-3); overflow: hidden; }
        .media { position: relative; overflow: hidden; background: var(--block); }
        .media svg { display: block; inline-size: 100%; block-size: auto; transition: opacity var(--dur-4) var(--ease-out); }
        .card:not(.loaded) .media svg { display: none; }
        .sized .media { aspect-ratio: var(--ratio); background: var(--dom); }
        .sized .media svg { position: absolute; inset: 0; block-size: 100%; }
        .sized .card:not(.loaded) .media svg { display: block; opacity: 0; }
        .sized .card:not(.loaded) .media::after { content: ''; position: absolute; inset: 0;
          background: linear-gradient(100deg, transparent 30%, color-mix(in oklch, var(--surface) 30%, transparent) 50%, transparent 70%);
          background-size: 250% 100%; animation: sheen 1.2s linear infinite; }
        @keyframes sheen { from { background-position: 120% 0; } to { background-position: -120% 0; } }
        .body { padding: var(--space-2) var(--space-3) var(--space-3); display: grid; gap: 2px; }
        h3 { font: 600 var(--step-0) / 1.3 var(--font-ui); }
        .body p { font-size: var(--step--1); color: var(--ink-muted); }
        .foot { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); align-items: baseline; }
        .count b { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; margin-inline-end: 6px; }
        .count.bad b { color: var(--danger); } .count.ok b { color: var(--success); }
        .cap { color: var(--ink-muted); font-size: var(--step--1); max-inline-size: 62ch; flex: 1 1 260px; text-align: start; }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="grid">
          ${PHOTOS.map((p) => `
            <article class="card" style="--dom: ${p.dom}">
              <div class="media" data-overflow-ok><svg viewBox="0 0 ${p.w} ${p.h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.title} photo">${p.art}</svg></div>
              <div class="body"><h3>${p.title}</h3><p>${p.meta}</p></div>
            </article>`).join('')}
        </div>
        <div class="foot">
          <p class="count"><b>0</b><span class="muted">times the text jumped</span></p>
          <p class="cap caption" aria-live="polite"></p>
        </div>
      </div>`;
    const grid = stage.querySelector('.grid');
    const cards = [...stage.querySelectorAll('.card')];
    const count = stage.querySelector('.count');
    const cap = stage.querySelector('.cap');
    let run = 0;
    let jumps = 0;

    const setCount = () => {
      count.querySelector('b').textContent = jumps;
      count.className = `count ${jumps ? 'bad' : 'ok'}`;
    };
    const load = () => {
      const id = ++run;
      jumps = 0;
      setCount();
      cards.forEach((c) => c.classList.remove('loaded'));
      cards.forEach((c, i) => kit.after(DELAYS[i], () => {
        if (id !== run) return;
        const text = c.querySelector('.body');
        const y = text.getBoundingClientRect().top;
        c.classList.add('loaded');
        if (Math.abs(text.getBoundingClientRect().top - y) > 1) jumps++;
        setCount();
      }));
    };

    return (s, changed) => {
      const sized = s.box !== 'none';
      grid.classList.toggle('sized', sized);
      grid.style.setProperty('--ratio', s.box);
      cap.innerHTML = sized
        ? `<strong>Every box is ${s.box.replace('/', ':')} before a byte arrives.</strong> Portrait, square and panorama all crop to fill it, and a tint of each photo's main colour holds the space while it loads.`
        : '<strong>No size: each box is 0px tall until its file lands,</strong> then snaps open and shoves the title down. Each card ends up the shape of its file, so the row is ragged.';
      if (changed === null || changed === 'reload' || changed === 'box') load();
    };
  },
});
