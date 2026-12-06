import { term, range, choice } from '../kit/term.js';

const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const SNOW = [0.942, 0.964, 0.987]; // brightest patch behind the title (encoded sRGB of the snow colour below)
const SCRIM = [0.024, 0.052, 0.102]; // encoded sRGB of oklch(16% 0.03 260)
// Browsers composite in encoded sRGB, so blend there, then measure luminance against white text.
const contrast = (a) => {
  const [r, g, b] = SNOW.map((v, i) => dec(v * (1 - a) + SCRIM[i] * a));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
};

export default term({
  hook: 'Text on a photo is a gamble; a scrim is the dimmer switch that makes it a sure thing',
  explain: [
    'A scrim is a translucent layer, usually dark, placed between a busy image and the text on top of it. It lowers the brightest parts of the image so light text stays readable everywhere, not only where the photo happens to be dark.',
    'A flat scrim dims the whole image. A gradient scrim fades in only where the text sits, keeping the rest of the photo bright. The same idea dims the page behind a modal to push it back and pull the dialog forward.',
  ],
  why: 'Photos change: the editor swaps the hero image, the user uploads a snowy selfie, and white text that was fine yesterday sits on white today. A scrim makes contrast a property of the design instead of luck. It is why every streaming service fades the bottom of its posters to black behind the title.',
  rules: [
    'Measure contrast against the brightest pixel behind the text, not the average.',
    'Aim for 4.5:1 for body text and 3:1 for large titles over the image.',
    'Prefer a gradient scrim that starts above the text and is darkest behind it.',
    'Tint the scrim toward the image or brand hue instead of pure black.',
  ],
  related: ['contrast-ratio-wcag-aa', 'gradients-mesh-gradients', 'modals-sheets-drawers-popovers', 'background-blur-glass'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .shade { inline-size: 100%; block-size: 100%; border-radius: 12px;
               background: linear-gradient(to bottom, transparent 30%, oklch(16% 0.03 260 / .82) 78%); transition: opacity .4s var(--ease-out); }
      :host(:hover) .shade, :host(:focus-within) .shade { opacity: .25; }
    </style>
    <rect x="6" y="6" width="148" height="88" rx="12" style="fill:oklch(84% 0.06 230)"/>
    <circle cx="118" cy="28" r="10" style="fill:oklch(98% 0.04 90)"/>
    <path d="M6 70 L46 32 L70 52 L96 26 L154 74 V82 A12 12 0 0 1 142 94 H18 A12 12 0 0 1 6 82 Z" style="fill:oklch(96% 0.01 250)"/>
    <path d="M46 32 L58 43 L50 46 L40 40 Z M96 26 L110 39 L98 42 L88 35 Z" style="fill:oklch(60% 0.04 250)"/>
    <foreignObject x="6" y="6" width="148" height="88"><div class="shade"></div></foreignObject>
    <rect x="18" y="66" width="84" height="9" rx="4.5" style="fill:oklch(99% 0 0)"/>
    <rect x="18" y="80" width="52" height="6" rx="3" style="fill:oklch(99% 0 0 / .8)"/>
  </svg>`,
  thumbAlt: 'A bright snowy mountain picture fading to dark at the bottom, where two white lines of text sit',

  controls: {
    alpha: range({ label: 'Scrim opacity', min: 0, max: 90, step: 5, value: 0, unit: '%' }),
    shape: choice({ label: 'Shape', options: { flat: 'Flat', gradient: 'Gradient' }, value: 'gradient' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .card { position: relative; border-radius: var(--radius-4); overflow: hidden; min-block-size: 330px; display: grid; align-content: end;
                box-shadow: var(--shadow-3); isolation: isolate; max-inline-size: 720px; margin-inline: auto; }
        .photo, .photo i, .scrim { position: absolute; inset: 0; }
        .photo { z-index: -2; background:
                   radial-gradient(circle at 74% 24%, oklch(99% 0.03 90) 0 5%, oklch(97% 0.05 85 / .6) 9%, transparent 22%),
                   linear-gradient(to bottom, oklch(70% 0.1 245) 0%, oklch(86% 0.06 225) 38%, oklch(95% 0.03 80) 52%); }
        .far { background: oklch(70% 0.05 250); clip-path: polygon(0 58%, 14% 44%, 26% 52%, 40% 36%, 55% 50%, 68% 40%, 84% 52%, 100% 42%, 100% 100%, 0 100%); }
        .near { background: oklch(97% 0.01 250); clip-path: polygon(0 74%, 18% 50%, 30% 60%, 48% 40%, 62% 56%, 78% 46%, 100% 66%, 100% 100%, 0 100%); }
        .shadow { background: oklch(89% 0.025 250); clip-path: polygon(48% 40%, 62% 56%, 55% 63%, 51% 50%); }
        .shadow2 { background: oklch(89% 0.025 250); clip-path: polygon(78% 46%, 100% 66%, 100% 71%, 84% 56%); }
        .rock { background: oklch(50% 0.035 250); clip-path: polygon(48% 40%, 52.5% 45%, 49% 46.5%, 46% 43%); }
        .rock2 { background: oklch(50% 0.035 250); clip-path: polygon(78% 46%, 82% 49.5%, 78.5% 51%, 75.5% 48%); }
        .scrim { z-index: -1; transition: background var(--dur-3) var(--ease-out); }
        .txt { padding: var(--space-6) var(--space-5) var(--space-5); color: oklch(99% 0 0); display: grid; gap: var(--space-2); }
        .txt .over { font: 650 var(--step--2) / 1 var(--font-ui); letter-spacing: .12em; text-transform: uppercase; }
        .txt h4 { margin: 0; font: 650 var(--step-3) / 1.05 var(--font-display); letter-spacing: -0.02em; max-inline-size: 16ch; }
        .txt p { margin: 0; font-size: var(--step--1); }
        .meter { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-4); }
        .meter b { font: 650 var(--step-2) var(--font-mono); font-variant-numeric: tabular-nums; }
        .verdict { font: var(--text-label); padding: 3px 10px; border-radius: 99px; }
        .verdict.bad { color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 40%, transparent); }
        .verdict.good { color: var(--success); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--success) 40%, transparent); }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="card">
        <div class="photo" role="img" aria-label="Photo: snowy mountains under a pale sky"><i class="far"></i><i class="near"></i><i class="shadow"></i><i class="shadow2"></i><i class="rock"></i><i class="rock2"></i></div>
        <div class="scrim" aria-hidden="true"></div>
        <div class="txt">
          <span class="over">Trail guide</span>
          <h4>Hut to hut across the high pass</h4>
          <p>6 days · 72 km · Moderate</p>
        </div>
      </div>
      <div class="meter"><span class="muted">Title on the brightest snow</span><b></b><span class="verdict"></span></div>
      <p class="caption"></p>`;
    const scrim = stage.querySelector('.scrim');
    const num = stage.querySelector('.meter b');
    const verdict = stage.querySelector('.verdict');
    const caption = stage.querySelector('.caption');

    return (s) => {
      const a = s.alpha / 100;
      const c = `oklch(16% 0.03 260 / ${a})`;
      scrim.style.background = s.shape === 'flat' ? c : `linear-gradient(to bottom, oklch(16% 0.03 260 / 0) 25%, ${c} 62%)`;
      const r = contrast(a);
      const shown = Math.floor(r * 10) / 10;
      num.textContent = `${shown.toFixed(1)}:1`;
      const pass = r >= 4.5;
      verdict.className = `verdict ${pass ? 'good' : 'bad'}`;
      verdict.textContent = pass ? '✓ Readable' : r >= 3 ? '✕ Only large text' : '✕ Unreadable';
      caption.textContent = a === 0
        ? 'White text on white snow: the title is there, you just can’t read it. Raise the scrim.'
        : !pass
          ? `${s.alpha}% isn’t enough yet: the snow behind the title is still too bright. Keep going until it reads 4.5:1.`
          : s.shape === 'flat'
            ? `Readable, but the flat scrim greys out the whole photo, sky and sun included. Try the gradient.`
            : `Readable, and the sky keeps its light: the gradient only darkens where the words are.`;
    };
  },
});
