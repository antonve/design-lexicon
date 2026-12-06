import { term, choice, toggle } from '../kit/term.js';

const RAD = Math.PI / 180;
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
// HSL -> linear sRGB
const hslLin = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => dec(l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
};
// linear sRGB <-> OKLCH (Björn Ottosson's OKLab matrices)
const toOk = ([r, g, b]) => {
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S;
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  return { l, c: Math.hypot(A, B), h: (Math.atan2(B, A) / RAD + 360) % 360 };
};
const toLin = ({ l, c, h }) => {
  const A = c * Math.cos(h * RAD), B = c * Math.sin(h * RAD);
  const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S].map((v) => Math.min(1, Math.max(0, v)));
};
const css = ({ l, c, h }) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const INK = { l: 0.22, c: 0.02, h: 355 };
const INK_Y = lum(toLin(INK));

const TAGS = [['Bug', 0], ['Design', 45], ['Docs', 120], ['Infra', 180], ['Growth', 225], ['Billing', 285]];
const HSL = TAGS.map(([, h]) => toOk(hslLin(h, 0.85, 0.55)));
const OK = HSL.map(({ h }) => ({ l: 0.78, c: 0.105, h }));

export default term({
  hook: 'Same number, same brightness: OKLCH keeps the promise HSL breaks',
  explain: [
    'OKLCH describes a colour as Lightness, Chroma (how colourful) and Hue, like HSL. The difference is that its lightness is modelled on human vision, so two colours with the same L look equally light, whatever their hue.',
    'In HSL, a yellow and a blue at 85% saturation share "55% lightness" yet one glows and the other sinks. In CSS you can write `oklch(78% 0.1 250)` directly, and gradients can interpolate `in oklch`.',
  ],
  why: 'Palettes built in HSL need hand-tuning per hue: text readable on one tag fails on the next. In OKLCH you rotate only the hue and contrast stays put, which is why Tailwind’s default palette moved to it.',
  rules: [
    'Build palettes in OKLCH: fix L and C, rotate H to get siblings.',
    'Keep chroma about 0.1 for light tints; check the gamut above that.',
    'Pick text colour from L alone: dark text on L above ~70%, light text below ~55%.',
    'Use `in oklch` for gradients between distant hues to avoid grey midpoints.',
  ],
  related: ['contrast-ratio-wcag-aa', 'tinted-neutrals', 'colour-blind-safe-palettes', 'gradients-mesh-gradients'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { opacity: 0; transition: opacity .45s var(--ease-out); }
      :host(:hover) .g, :host(:focus-within) .g { opacity: 1; }
    </style>
    <path class="stroke-muted" d="M8 42 H152 M8 92 H152" stroke-width="1.5"/>
    <rect x="13" y="29" width="18" height="13" rx="3" style="fill:oklch(61% 0.2 27)"/><rect class="g" x="13" y="29" width="18" height="13" rx="3" style="fill:oklch(61% 0 0)"/>
    <rect x="36" y="12" width="18" height="30" rx="3" style="fill:oklch(82% 0.16 88)"/><rect class="g" x="36" y="12" width="18" height="30" rx="3" style="fill:oklch(82% 0 0)"/>
    <rect x="59" y="12" width="18" height="30" rx="3" style="fill:oklch(83% 0.2 143)"/><rect class="g" x="59" y="12" width="18" height="30" rx="3" style="fill:oklch(83% 0 0)"/>
    <rect x="82" y="9" width="18" height="33" rx="3" style="fill:oklch(86% 0.14 195)"/><rect class="g" x="82" y="9" width="18" height="33" rx="3" style="fill:oklch(86% 0 0)"/>
    <rect x="105" y="35" width="18" height="7" rx="3" style="fill:oklch(54% 0.2 265)"/><rect class="g" x="105" y="35" width="18" height="7" rx="3" style="fill:oklch(54% 0 0)"/>
    <rect x="128" y="29" width="18" height="13" rx="3" style="fill:oklch(61% 0.22 315)"/><rect class="g" x="128" y="29" width="18" height="13" rx="3" style="fill:oklch(61% 0 0)"/>
    <rect x="13" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 27)"/><rect class="g" x="13" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <rect x="36" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 88)"/><rect class="g" x="36" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <rect x="59" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 143)"/><rect class="g" x="59" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <rect x="82" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 195)"/><rect class="g" x="82" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <rect x="105" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 265)"/><rect class="g" x="105" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <rect x="128" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0.105 315)"/><rect class="g" x="128" y="66" width="18" height="26" rx="3" style="fill:oklch(78% 0 0)"/>
    <path class="stroke-ink" d="M8 66 H152" stroke-width="1.5" stroke-dasharray="4 3" opacity=".6"/>
  </svg>`,
  thumbAlt: 'Two rows of six coloured bars: the top row jumps up and down in height, the bottom row stands level along one dashed line',

  controls: {
    space: choice({ label: 'Built in', options: { hsl: 'HSL', oklch: 'OKLCH' }, value: 'hsl' }),
    drain: toggle({ label: 'Remove hue', value: false }),
  },

  spot: {
    scene: 'Six issue labels, and a chart of how light each one looks',
    broken: { space: 'hsl', drain: false },
    fixed: { space: 'oklch', drain: false },
    answer: 'HSL calls them all equally light, but the yellow glows and the blue sinks, so one text colour fails on half. In OKLCH the same L looks equally light on every hue.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .board { background: var(--surface); border-radius: var(--radius-4); box-shadow: var(--shadow-2), inset 0 0 0 1px var(--line); padding: var(--space-5); display: grid; gap: var(--space-5); }
        .head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .head b { font: 650 var(--step-1) var(--font-display); }
        .code { font: 500 var(--step--2) var(--font-mono); color: var(--ink-muted); }
        .tags { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: var(--space-3); }
        .tag { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 8px 12px; border-radius: 99px;
               background: var(--c); color: oklch(22% 0.02 355); font: 650 var(--step--1) var(--font-ui);
               transition: background-color var(--dur-4) var(--ease-out); }
        .tag em { font: 700 var(--step--2) var(--font-ui); font-style: normal; }
        .chart { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--space-3); align-items: end; block-size: 150px; }
        .col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
        .col b { order: 2; line-height: 16px; font: 600 var(--step--2) / 16px var(--font-mono); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .bar { display: block; inline-size: min(100%, 44px); block-size: calc(var(--l) * 1.2px); background: var(--c); border-radius: 6px 6px 0 0;
               transition: block-size var(--dur-4) var(--ease-out), background-color var(--dur-4) var(--ease-out); box-shadow: inset 0 0 0 1px oklch(50% 0 0 / .15); }
        .level { position: absolute; inset-inline: 0; border-block-start: 2px dashed var(--ink); opacity: .5; transition: bottom var(--dur-4) var(--ease-out); pointer-events: none; }
        .axis { font: 600 var(--step--1) var(--font-ui); color: var(--ink-muted); margin-block-end: calc(var(--space-2) * -1); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="board">
        <div class="head"><b>Issue labels</b><span class="code"></span></div>
        <div class="tags"></div>
        <div class="axis">Perceived lightness</div>
        <div class="chart" aria-hidden="true"><i class="level"></i></div>
      </div>
      <p class="caption"></p>`;
    const tags = stage.querySelector('.tags');
    const chart = stage.querySelector('.chart');
    const level = stage.querySelector('.level');
    const code = stage.querySelector('.code');
    const caption = stage.querySelector('.caption');
    tags.innerHTML = TAGS.map(([n]) => `<span class="tag"><span>${n}</span><em></em></span>`).join('');
    chart.insertAdjacentHTML('beforeend', TAGS.map(() => '<div class="col"><b></b><i class="bar"></i></div>').join(''));
    const chips = [...tags.children];
    const cols = [...chart.querySelectorAll('.col')];

    return (s) => {
      const set = s.space === 'hsl' ? HSL : OK;
      let fails = 0;
      set.forEach((c, i) => {
        const shown = s.drain ? { l: c.l, c: 0, h: 0 } : c;
        const ok = (lum(toLin(c)) + 0.05) / (INK_Y + 0.05) >= 4.5;
        if (!ok) fails++;
        chips[i].style.setProperty('--c', css(shown));
        chips[i].querySelector('em').textContent = ok ? '✓' : '✕';
        cols[i].style.setProperty('--c', css(shown));
        cols[i].style.setProperty('--l', c.l * 100);
        cols[i].querySelector('b').textContent = Math.round(c.l * 100);
      });
      const ls = set.map((c) => c.l * 100);
      const mean = ls.reduce((a, b) => a + b) / ls.length;
      const spread = Math.round(Math.max(...ls) - Math.min(...ls));
      level.style.bottom = `${20 + mean * 1.2}px`;
      code.textContent = s.space === 'hsl' ? 'HSL · S 85% · L 55%' : 'oklch(78% 0.105 H)';
      caption.textContent = s.space === 'hsl'
        ? `HSL calls all six "55% light". Your eye disagrees by ${spread} points, and the same dark text fails on ${fails} of them.${s.drain ? ' Without hue the uneven greys give it away.' : ' Turn on "Remove hue" to see it.'}`
        : `Same L, same perceived lightness: all six sit on the line, and one dark text colour passes on every one.${s.drain ? ' Without hue they are a single grey.' : ' (Paler here only because L is fixed at 78%.)'}`;
    };
  },
});
