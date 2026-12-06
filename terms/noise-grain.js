import { term, range, toggle } from '../kit/term.js';

// A dark, slow gradient is the classic banding case. Explicit oklch on purpose: the lesson is about these colours.
const stop = (t) => `oklch(${(20 + 30 * t).toFixed(1)}% ${(0.04 + 0.1 * t).toFixed(3)} calc(var(--h) + ${Math.round(40 - 50 * t)}))`;
const SMOOTH = `linear-gradient(160deg, ${stop(0)}, ${stop(1)})`;
const BANDS = 16;
const STEPPED = `linear-gradient(160deg, ${Array.from({ length: BANDS }, (_, i) =>
  `${stop(i / (BANDS - 1))} ${((i / BANDS) * 100).toFixed(1)}% ${(((i + 1) / BANDS) * 100).toFixed(1)}%`).join(', ')})`;

// Thumb: a stepped ramp on the left, the same ramp dissolved by speckles on the right. Deterministic dots.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const DOTS = Array.from({ length: 220 }, () => {
  const x = 80 + rnd() * 68, y = 16 + rnd() * 68;
  return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.6" height="1.6" class="${rnd() > 0.5 ? 'fill-surface' : 'fill-ink'}" opacity="${(0.25 + rnd() * 0.5).toFixed(2)}"/>`;
}).join('');

export default term({
  hook: 'A pinch of static that makes smooth gradients actually look smooth',
  explain: [
    'Screens have only 256 shades per colour channel. Stretch a subtle gradient across a big, dark area and those steps become visible stripes, called banding.',
    'Noise, or grain, is a faint layer of random light and dark specks laid over the surface. It scatters the hard edges between bands so your eye averages them into a smooth blend. At higher strengths it stops hiding and becomes a texture of its own, like film or paper.',
  ],
  why: 'Big gradient heroes and dark backgrounds are exactly where banding shows, especially on cheap or compressed displays. A few percent of grain is the fix, and why so many landing pages have a barely-there film texture.',
  rules: [
    'Use 2–6% grain to hide banding; nobody should be able to point at it.',
    'Go above 10% only when you want visible texture as a style.',
    'Use a small tiling noise image (≈128px), not a full-size photo.',
    'Apply it to large gradients and blurred surfaces, never to text.',
  ],
  related: ['gradients-mesh-gradients', 'background-blur-glass', 'dark-mode-elevation', 'aesthetic-usability-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <g class="fill-accent">
      <rect x="12" y="16" width="68" height="13.6" opacity=".25"/><rect x="12" y="29.6" width="68" height="13.6" opacity=".42"/>
      <rect x="12" y="43.2" width="68" height="13.6" opacity=".6"/><rect x="12" y="56.8" width="68" height="13.6" opacity=".8"/>
      <rect x="12" y="70.4" width="68" height="13.6"/>
      <rect x="80" y="16" width="68" height="13.6" opacity=".25"/><rect x="80" y="29.6" width="68" height="13.6" opacity=".42"/>
      <rect x="80" y="43.2" width="68" height="13.6" opacity=".6"/><rect x="80" y="56.8" width="68" height="13.6" opacity=".8"/>
      <rect x="80" y="70.4" width="68" height="13.6"/>
    </g>
    ${DOTS}
    <path class="stroke-ink" d="M80 10 V90" stroke-width="1.5"/>
  </svg>`,
  thumbAlt: 'A colour ramp made of visible stripes on the left; on the right the same stripes are dissolved by fine speckles',

  controls: {
    grain: range({ label: 'Grain', min: 0, max: 40, step: 2, value: 6, unit: '%' }),
    bands: toggle({ label: 'Exaggerate banding', value: true }),
    split: toggle({ label: 'Split view', value: true }),
  },

  spot: {
    scene: 'A dark gradient hero on a landing page',
    broken: { grain: 0, bands: true, split: false },
    fixed: { grain: 6, bands: true, split: false },
    answer: 'The slow dark gradient breaks into visible stripes. A faint layer of grain, around 2–6%, scatters the band edges so your eye blends them back into a smooth fade.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .hero { --g: .06; position: relative; min-block-size: 300px; border-radius: var(--radius-4); overflow: hidden; display: grid; align-content: end;
          padding: var(--space-6) var(--space-5); color: oklch(97% 0.01 var(--h)); box-shadow: var(--shadow-2); }
        .bg, .noise { position: absolute; inset: 0; }
        .noise { opacity: var(--g); background-size: 128px 128px; transition: opacity var(--dur-2); }
        .split .noise { clip-path: inset(0 0 0 50%); }
        .divider { position: absolute; inset-block: 0; inset-inline-start: 50%; inline-size: 1px; background: oklch(100% 0 0 / .5); transition: opacity var(--dur-2); }
        .hero:not(.split) .divider, .hero:not(.split) .side { opacity: 0; }
        .side { position: absolute; inset-block-start: var(--space-3); padding: 2px 10px; border-radius: 99px; font: var(--text-label);
          background: oklch(100% 0 0 / .14); box-shadow: inset 0 0 0 1px oklch(100% 0 0 / .2); transition: opacity var(--dur-2); }
        .side.l { inset-inline-end: calc(50% + var(--space-3)); } .side.r { inset-inline-start: calc(50% + var(--space-3)); }
        /* Centred, so the copy straddles the split and text-over-grain shows on both halves. */
        .copy { position: relative; display: grid; gap: var(--space-3); justify-items: center; text-align: center; max-inline-size: 30ch; justify-self: center; }
        .copy h3 { font: 600 var(--step-4)/.95 var(--font-display); letter-spacing: -0.03em; }
        .copy p { color: oklch(90% 0.02 var(--h)); }
        .copy .btn { background: oklch(97% 0.01 var(--h)); color: oklch(25% 0.05 var(--h)); }
        .read { display: flex; justify-content: center; gap: var(--space-3); flex-wrap: wrap; align-items: baseline; margin-block-start: var(--space-4); }
        .read .num { font: 600 var(--step-0)/1 var(--font-mono); color: var(--accent-ink); }
        .read .verdict { font: 600 var(--step-0)/1.3 var(--font-display); }
        .note { margin-block-start: var(--space-2); }
        canvas { display: none; }
      </style>
      <div class="hero split">
        <div class="bg"></div><div class="noise"></div><i class="divider"></i>
        <span class="side l">Without</span><span class="side r">With grain</span>
        <div class="copy"><h3>Night shift</h3><p>Focus mode for late builders.</p><button class="btn" type="button">Start a session</button></div>
      </div>
      <div class="read"><span class="num"></span><span class="verdict"></span></div>
      <p class="caption note"></p>
      <canvas width="128" height="128"></canvas>`;
    const hero = stage.querySelector('.hero');
    const bg = stage.querySelector('.bg');
    const noise = stage.querySelector('.noise');
    const num = stage.querySelector('.num');
    const verdict = stage.querySelector('.verdict');
    const note = stage.querySelector('.note');
    // Quiz mode: the verdict names the state.
    if (kit.quiz) stage.querySelector('.read').style.display = 'none';

    // One 128px tile of random light/dark specks, tiled. Each pixel nudges what's under it up or down.
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      // Roughly gaussian around mid-grey: most specks are nearly transparent, so low settings truly vanish.
      const v = (Math.random() + Math.random() + Math.random()) / 3;
      const c = v > 0.5 ? 255 : 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = c;
      img.data[i + 3] = Math.abs(v - 0.5) * 2 * 255;
    }
    ctx.putImageData(img, 0, 0);
    noise.style.backgroundImage = `url(${canvas.toDataURL()})`;

    return (s) => {
      bg.style.background = s.bands ? STEPPED : SMOOTH;
      hero.style.setProperty('--g', s.grain / 100);
      hero.classList.toggle('split', s.split);
      num.textContent = `grain ${s.grain}%`;
      const [v, n] = s.grain === 0
        ? ['No grain', s.bands ? 'Every step of the gradient shows as a stripe. That is what a cheap screen does to a subtle dark gradient.' : 'Fine on this screen; on a cheaper or compressed one, these big dark gradients band.']
        : s.grain <= 8
          ? ['Hidden', s.bands ? 'Same stripes, but the specks blur their edges so your eye blends them. Compare the two halves.' : 'You cannot point at the grain, but the surface reads as richer, less plastic.']
          : s.grain <= 24
            ? ['Visible', 'Now you can see it as a texture: a film or risograph look. A style choice, not a fix.']
            : ['Gritty', 'Too much: the texture competes with the headline. Pull it back to a few percent.'];
      verdict.textContent = v;
      note.textContent = n;
    };
  },
});
