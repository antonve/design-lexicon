import { term, choice } from '../kit/term.js';

const RAD = Math.PI / 180;
const toLin = ([l, c, h]) => {
  const A = c * Math.cos(h * RAD), B = c * Math.sin(h * RAD);
  const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
};
const toOk = (rgb) => {
  const [r, g, b] = rgb.map((v) => Math.min(1, Math.max(0, v)));
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S,
    0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S];
};
// Machado, Oliveira & Fernandes (2009) simulation matrices, severity 1.0, applied in linear sRGB.
const VISION = {
  typical: null,
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
const NAMES = { typical: 'typical vision', protan: 'protanopia (no red cones, about 1% of men)', deutan: 'deuteranopia (no green cones; green-weak vision is the most common family)' };
// [pass, fail] in OKLCH. Red/green share lightness, which is exactly the trap; blue/orange differ in hue AND lightness.
const PALETTES = { rg: [[0.63, 0.17, 145], [0.6, 0.2, 27]], safe: [[0.56, 0.15, 250], [0.77, 0.16, 65]] };

const see = (lch, m) => {
  const lin = toLin(lch);
  const out = m ? m.map((r) => r[0] * lin[0] + r[1] * lin[1] + r[2] * lin[2]) : lin;
  const [l, a, b] = toOk(out);
  return { lab: [l, a, b], css: `oklch(${(l * 100).toFixed(1)}% ${Math.hypot(a, b).toFixed(3)} ${((Math.atan2(b, a) / RAD + 360) % 360).toFixed(1)})` };
};
const DAYS = [['Mon', 18, 2], ['Tue', 15, 5], ['Wed', 20, 1], ['Thu', 9, 9], ['Fri', 16, 3], ['Sat', 6, 1], ['Sun', 4, 0]];

export default term({
  hook: 'Red vs green is a coin toss for 1 in 12 men: pick colours that differ in lightness too',
  explain: [
    'About 8% of men and 0.5% of women have a colour vision deficiency, most often red-green (deuteranopia and protanopia). For them, a red and a green of similar lightness look like the same mustard.',
    'A colour-blind safe palette picks colours that stay distinct under every common deficiency, usually by pairing blue with orange and by making the colours differ in lightness, not only in hue. The Okabe-Ito palette is a well-tested starting point.',
  ],
  why: 'Charts, status dots and pass/fail badges are where a red-green palette silently fails one in twelve of your male users. A dashboard that shows “fine” and “down” in the same mustard is worse than no colour at all.',
  rules: [
    'Prefer blue/orange over red/green for any pair that must be told apart.',
    'Make paired colours differ in lightness by at least 15–20 OKLCH points.',
    'Test with a simulator for protanopia, deuteranopia and tritanopia before shipping.',
    'Back colour up with labels, icons or patterns wherever the meaning matters.',
  ],
  related: ['colour-never-the-only-signal', 'oklch-perceptual-uniformity', 'contrast-ratio-wcag-aa', 'data-tables'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .arrow { transition: transform .4s var(--ease-out); }
      :host(:hover) .arrow, :host(:focus-within) .arrow { transform: translateX(4px); }
    </style>
    <circle cx="24" cy="30" r="11" style="fill:oklch(62% 0.17 145)"/><circle cx="50" cy="30" r="11" style="fill:oklch(60% 0.2 27)"/>
    <path class="arrow stroke-muted" d="M72 30 h14 m-5 -5 l5 5 -5 5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="110" cy="30" r="11" style="fill:oklch(64% 0.1 95)"/><circle cx="136" cy="30" r="11" style="fill:oklch(63% 0.1 92)"/>
    <circle cx="24" cy="72" r="11" style="fill:oklch(56% 0.15 250)"/><circle cx="50" cy="72" r="11" style="fill:oklch(77% 0.16 65)"/>
    <path class="arrow stroke-muted" d="M72 72 h14 m-5 -5 l5 5 -5 5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="110" cy="72" r="11" style="fill:oklch(56% 0.1 255)"/><circle cx="136" cy="72" r="11" style="fill:oklch(84% 0.12 95)"/>
  </svg>`,
  thumbAlt: 'A red and green pair turns into two identical mustard dots; a blue and orange pair stays clearly different',

  controls: {
    palette: choice({ label: 'Palette', options: { rg: 'Red / green', safe: 'Blue / orange' }, value: 'rg' }),
    vision: choice({ label: 'Vision', options: { typical: 'Typical', deutan: 'Green-blind', protan: 'Red-blind' }, value: 'typical' }),
  },

  spot: {
    scene: 'A deploy dashboard, seen through a teammate’s eyes',
    broken: { palette: 'rg', vision: 'deutan' },
    fixed: { palette: 'safe', vision: 'deutan' },
    answer: 'Passed and failed are a red and a green of the same lightness, which merge into one mustard for about 1 in 12 men. Blue and orange that also differ in lightness stay distinct.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .dash { background: var(--surface); border-radius: var(--radius-4); box-shadow: var(--shadow-2), inset 0 0 0 1px var(--line); padding: var(--space-5); display: grid; gap: var(--space-4); }
        .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-3); }
        .head b { font: 650 var(--step-1) var(--font-display); }
        .legend { display: flex; gap: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); }
        .legend i, .svc i { display: inline-block; inline-size: 10px; block-size: 10px; border-radius: 99px; margin-inline-end: 6px; }
        .chart { display: grid; grid-template-columns: repeat(7, 1fr); gap: clamp(6px, 2cqi, 16px); align-items: end; block-size: 150px; }
        .day { display: grid; grid-template-rows: 1fr auto; block-size: 100%; gap: 6px; text-align: center; }
        .pile { display: flex; flex-direction: column-reverse; justify-content: start; border-radius: 6px; overflow: hidden; align-self: end; }
        .pile span { display: block; }
        .day small { font: 500 var(--step--2) var(--font-mono); color: var(--ink-muted); }
        .svcs { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: var(--space-2); }
        .svc { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: 8px 12px; border-radius: var(--radius-2);
               box-shadow: inset 0 0 0 1px var(--line); font-size: var(--step--1); }
        .svc i { inline-size: 12px; block-size: 12px; margin: 0; }
        .pile span, .legend i, .svc i { transition: background-color var(--dur-3) var(--ease-out); }
        .meter { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); align-items: baseline; margin-block-start: var(--space-4); justify-content: center; }
        .meter b { font: 650 var(--step-2) var(--font-mono); font-variant-numeric: tabular-nums; }
        .verdict { font: var(--text-label); padding: 3px 10px; border-radius: 99px; }
        .verdict.bad { color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 40%, transparent); }
        .verdict.good { color: var(--success); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--success) 40%, transparent); }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="dash" role="img" aria-label="Deploy dashboard: passed and failed builds per day, and service status dots">
        <div class="head"><b>Deploys this week</b><div class="legend"><span><i class="c0"></i>Passed</span><span><i class="c1"></i>Failed</span></div></div>
        <div class="chart">${DAYS.map(([d, p, f]) => `<div class="day"><div class="pile" style="block-size:${(p + f) * 4.5}%"><span class="c0" style="flex:${p}"></span><span class="c1" style="flex:${f}"></span></div><small>${d}</small></div>`).join('')}</div>
        <div class="svcs">
          <span class="svc">API<i class="c0"></i></span><span class="svc">Payments<i class="c1"></i></span>
          <span class="svc">Search<i class="c0"></i></span><span class="svc">Email<i class="c0"></i></span>
        </div>
      </div>
      <div class="meter"><span class="muted">Difference between the two colours, ΔE (0 = identical)</span><b></b><span class="verdict"></span></div>
      <p class="caption"></p>`;
    const dash = stage.querySelector('.dash');
    const de = stage.querySelector('.meter b');
    const verdict = stage.querySelector('.verdict');
    const caption = stage.querySelector('.caption');
    return (s) => {
      const [a, b] = PALETTES[s.palette].map((c) => see(c, VISION[s.vision]));
      dash.style.setProperty('--c0', a.css);
      dash.style.setProperty('--c1', b.css);
      for (const el of dash.querySelectorAll('.c0')) el.style.background = 'var(--c0)';
      for (const el of dash.querySelectorAll('.c1')) el.style.background = 'var(--c1)';
      const d = Math.hypot(...a.lab.map((v, i) => v - b.lab[i]));
      de.textContent = d.toFixed(2);
      const level = d < 0.06 ? 'bad' : d < 0.15 ? 'meh' : 'good';
      verdict.className = `verdict ${level === 'good' ? 'good' : 'bad'}`;
      verdict.textContent = { bad: '✕ Look the same', meh: '✕ Hard to tell apart', good: '✓ Easy to tell apart' }[level];
      const who = NAMES[s.vision];
      caption.textContent = s.vision === 'typical' && s.palette === 'rg'
        ? 'Looks fine to you. Now switch Vision to Green-blind.'
        : level === 'good'
        ? `Seen with ${who}: passed and failed are still obviously different. Which service is down? Payments, at a glance.`
        : `Seen with ${who}: passed and failed have nearly merged. Which service is down? You have to guess.`;
    };
  },
});
