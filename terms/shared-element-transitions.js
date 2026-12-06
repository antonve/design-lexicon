import { term, toggle } from '../kit/term.js';

const ALBUMS = [
  ['Low tide', 'Marina Vale', 55], ['Paper suns', 'The Lanterns', 25], ['Night bus', 'Koto', 270],
  ['Glasshouse', 'Ivy & Fern', 150], ['Static bloom', 'Ode', 330], ['Northbound', 'Lake Effect', 210],
  ['Slow river', 'Hana Ito', 180], ['Copper sky', 'Dunes', 15], ['Blue hour', 'Mira Sol', 240],
];
const art = (h) => `radial-gradient(circle at 30% 32%, oklch(88% 0.12 ${h + 30}) 0 18%, transparent 19%),
  radial-gradient(circle at 78% 85%, oklch(45% 0.14 ${h - 40}) 0 34%, transparent 35%),
  linear-gradient(150deg, oklch(70% 0.16 ${h}), oklch(38% 0.12 ${h + 50}))`;
const EASE = 'cubic-bezier(.32,.72,0,1)';
const DUR = 480;

export default term({
  hook: 'The thumbnail you tapped becomes the header you land on, so you never lose your place',
  explain: [
    'A shared element transition carries one element across two screens. The album cover you tap in a grid grows and glides into the big cover at the top of the detail page; everything else fades around it.',
    'Under the hood it is FLIP: measure where the element is First and where it will be Last, Invert the difference with a transform, then Play it back to zero. Browsers now do this natively with the View Transitions API.',
  ],
  why: 'A cut between screens makes people re-find what they picked. When the chosen item travels, the eye rides along and the way back is obvious. Photo apps, music players and app-store cards all do this.',
  rules: [
    'Share one element per transition, the one the user chose.',
    'Animate position and size with transforms only, 300–500ms.',
    'Fade the surrounding content; do not move it alongside.',
    'Reverse the exact path on the way back.',
  ],
  related: ['layout-animation', 'enter-exit-choreography', 'master-detail', 'wayfinding', 'easing-curves'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ghost { transition: opacity .4s; }
      :host(:hover) .ghost { opacity: .9; }
    </style>
    <rect class="fill-muted" x="10" y="12" width="20" height="20" rx="4"/><rect class="fill-muted" x="34" y="12" width="20" height="20" rx="4"/>
    <rect class="fill-accent" x="10" y="36" width="20" height="20" rx="4"/><rect class="fill-muted" x="34" y="36" width="20" height="20" rx="4"/>
    <rect class="fill-muted" x="10" y="60" width="20" height="20" rx="4"/><rect class="fill-muted" x="34" y="60" width="20" height="20" rx="4"/>
    <g class="ghost" opacity=".35">
      <rect class="stroke-accent" stroke-width="1.5" stroke-dasharray="3 3" x="44" y="28" width="36" height="36" rx="6"/>
      <rect class="stroke-accent" stroke-width="1.5" stroke-dasharray="3 3" x="66" y="18" width="52" height="52" rx="7"/>
    </g>
    <path class="stroke-accent" stroke-width="2" stroke-linecap="round" d="M32 46C60 46 74 40 88 30"/>
    <rect class="fill-surface stroke-muted" x="90" y="8" width="62" height="86" rx="8"/>
    <rect class="fill-accent" x="96" y="14" width="50" height="44" rx="6"/>
    <rect class="fill-ink" x="96" y="64" width="34" height="5" rx="2.5"/>
    <rect class="fill-muted" x="96" y="74" width="50" height="4" rx="2"/><rect class="fill-muted" x="96" y="82" width="40" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'A small tile in a grid grows along a path, through dashed outlines, into the large header of a detail page',

  controls: {
    shared: toggle({ label: 'Shared element', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 640px) { .wrap { grid-template-columns: auto 1fr; justify-items: start; align-items: center; } }
        .phone { position: relative; inline-size: min(100%, 320px); overflow: clip; border-radius: var(--radius-4); }
        .list { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .list h3 { margin: 0; font: 650 var(--step-1)/1.1 var(--font-display); }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3) var(--space-2); }
        .cover { padding: 0; border: 0; background: none; text-align: start; cursor: pointer; display: grid; gap: 4px; border-radius: var(--radius-2); }
        .cover .img { aspect-ratio: 1; border-radius: var(--radius-2); box-shadow: var(--shadow-1); }
        .cover b { font: 600 var(--step--2)/1.2 var(--font-ui); }
        .cover span { font-size: var(--step--2); color: var(--ink-muted); line-height: 1.2; }
        .detail { position: absolute; inset: 0; z-index: 1; display: grid; align-content: start; gap: var(--space-3); padding: var(--space-4); }
        .detail:not(.open) { display: none; }
        .detail .bg { position: absolute; inset: 0; background: var(--surface); z-index: -1; }
        .back { justify-self: start; display: inline-flex; align-items: center; gap: 4px; min-block-size: 32px; padding: 0 var(--space-2) 0 0;
                border: 0; background: none; color: var(--accent-ink); font-weight: 600; cursor: pointer; }
        .hero { inline-size: 62%; justify-self: center; aspect-ratio: 1; border-radius: var(--radius-3); box-shadow: var(--shadow-3); transform-origin: 0 0; }
        .meta { text-align: center; }
        .meta b { display: block; font: 650 var(--step-1)/1.2 var(--font-display); }
        .meta span { color: var(--ink-muted); font-size: var(--step--1); }
        .tracks { display: grid; gap: 8px; padding-inline: var(--space-2); }
        .tracks div { display: flex; gap: var(--space-2); align-items: center; }
        .tracks i { block-size: 7px; border-radius: 9px; background: var(--block); flex: 1; }
        .tracks em { font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); font-style: normal; }
        .note { max-inline-size: 36ch; display: grid; gap: var(--space-3); }
        .note .big { font: 600 var(--step-2)/1.15 var(--font-display); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="phone surface">
          <div class="list">
            <h3>Recently played</h3>
            <div class="grid">${ALBUMS.map(([t, a, h], i) => `
              <button class="cover" type="button" data-i="${i}" aria-label="Open ${t} by ${a}">
                <i class="img" style="background:${art(h)}"></i><b>${t}</b><span>${a}</span>
              </button>`).join('')}
            </div>
          </div>
          <div class="detail" role="region" aria-label="Album">
            <i class="bg"></i>
            <button class="back fade" type="button" aria-label="Back to recently played">‹ Back</button>
            <i class="hero"></i>
            <div class="meta fade"><b></b><span></span></div>
            <div class="tracks fade" aria-hidden="true">
              <div><em>1</em><i></i></div><div><em>2</em><i style="flex:.7"></i></div><div><em>3</em><i style="flex:.85"></i></div>
              <div><em>4</em><i style="flex:.6"></i></div><div><em>5</em><i style="flex:.9"></i></div>
            </div>
          </div>
        </div>
        <div class="note">
          <p class="big">Tap an album, then go back.</p>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const detail = q('.detail'), hero = q('.hero'), bg = q('.bg'), back = q('.back'), cap = q('.cap');
    const fades = [...stage.querySelectorAll('.fade')];
    let shared = true, current = null, token = 0;

    const cancelAll = () => [hero, bg, ...fades].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    // FLIP: transform that moves the hero (at its Last box) onto the thumbnail (its First box).
    const invert = (from) => {
      const a = from.getBoundingClientRect(), b = hero.getBoundingClientRect();
      return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
    };
    // The hero is scaled down at the thumbnail end, so its radius must be scaled up to render as the thumbnail's 8px.
    const thumbRadius = (from) => `${(8 * hero.getBoundingClientRect().width) / from.getBoundingClientRect().width}px`;

    const fade = (dir, delay = 0, ms = 260) => {
      const k = dir === 'in' ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }];
      for (const el of [bg, ...fades]) el.animate(k, { duration: ms, delay, easing: 'ease-out', fill: 'both' });
    };

    const open = (btn) => {
      const my = ++token;
      cancelAll();
      current = btn;
      const [t, a, h] = ALBUMS[btn.dataset.i];
      hero.style.background = art(h);
      q('.meta b').textContent = t; q('.meta span').textContent = a;
      detail.classList.add('open');
      back.focus({ preventScroll: true });
      if (kit.reducedMotion) return;
      const img = btn.querySelector('.img');
      if (shared) {
        img.style.visibility = 'hidden';
        hero.animate([{ transform: invert(img), borderRadius: thumbRadius(img) }, { transform: 'none', borderRadius: '12px' }], { duration: DUR, easing: EASE });
        fade('in', 60);
        kit.after(DUR, () => { if (my === token) img.style.visibility = ''; });
      } else {
        hero.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
        fade('in');
      }
    };
    const close = () => {
      if (!current) return;
      const my = ++token, btn = current;
      cancelAll();
      const img = btn.querySelector('.img');
      const finish = () => { detail.classList.remove('open'); img.style.visibility = ''; cancelAll(); btn.focus({ preventScroll: true }); };
      if (kit.reducedMotion) return finish();
      if (shared) {
        img.style.visibility = 'hidden';
        hero.animate([{ transform: 'none', borderRadius: '12px' }, { transform: invert(img), borderRadius: thumbRadius(img) }], { duration: DUR - 80, easing: EASE, fill: 'forwards' });
        fade('out', 0, 200);
        kit.after(DUR - 80, () => { if (my === token) finish(); });
      } else {
        hero.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
        fade('out', 0, 200);
        kit.after(200, () => { if (my === token) finish(); });
      }
    };
    for (const b of stage.querySelectorAll('.cover')) b.addEventListener('click', () => open(b));
    back.addEventListener('click', close);

    return (s) => {
      shared = s.shared;
      cap.textContent = shared
        ? 'The cover you tap grows into the header and shrinks back into its slot. Your eye never has to search.'
        : 'Without it the new screen fades in and the cover simply appears up top. Going back, you have to find your spot in the grid again.';
    };
  },
});
