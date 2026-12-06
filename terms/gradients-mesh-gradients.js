import { term, choice, toggle } from '../kit/term.js';

const RAD = Math.PI / 180;
const enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toLin = ([l, c, h]) => {
  const A = c * Math.cos(h * RAD), B = c * Math.sin(h * RAD);
  const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
};
const toOk = ([r, g, b]) => {
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S, B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  return [0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, Math.hypot(A, B), (Math.atan2(B, A) / RAD + 360) % 360];
};
const css = ([l, c, h]) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;

const BLUE = [0.52, 0.2, 264];
const YELLOW = [0.9, 0.16, 100];
// The 50% colour each way: sRGB averages the encoded channels; OKLCH averages L, C and (shorter-arc) hue.
const MID = {
  srgb: toOk(toLin(BLUE).map(enc).map((v, i) => (v + enc(toLin(YELLOW)[i])) / 2).map(dec)),
  oklch: [(BLUE[0] + YELLOW[0]) / 2, (BLUE[1] + YELLOW[1]) / 2, ((BLUE[2] + YELLOW[2] + 360) / 2) % 360],
};
const POINTS = [
  { name: 'pink', c: 'oklch(64% 0.22 355)', x: 9, y: 9 },
  { name: 'orange', c: 'oklch(80% 0.15 62)', x: 88, y: 12 },
  { name: 'violet', c: 'oklch(42% 0.19 292)', x: 62, y: 92 },
  { name: 'aqua', c: 'oklch(76% 0.12 205)', x: 90, y: 72 },
];

export default term({
  hook: 'A gradient is a path between colours; choose a path that does not cross grey',
  explain: [
    'A linear gradient blends two or more colours along a line. How it blends depends on the colour space: by default CSS mixes in sRGB, where opposite hues like blue and yellow meet in a muddy grey. Writing `in oklch` takes the path around the colour wheel instead, so the middle stays vivid.',
    'A mesh gradient places several colour points on a surface and blends between all of them, like light from coloured lamps. On the web you layer soft `radial-gradient()`s, one per point, over a base colour.',
  ],
  why: 'A grey band in the middle of a hero gradient makes a premium brand look dusty, and most people cannot say why. Mesh gradients give backgrounds depth and movement without a photo, which is why so many product launch pages and app icons glow with them. Both are cheap to get right once you know where the grey comes from.',
  rules: [
    'Interpolate gradients `in oklch` (or `in oklab`) when the stops are far apart in hue.',
    'Use 3–5 points for a mesh; more turns to mud.',
    'Keep text over a gradient on its darkest or calmest region, and check contrast there.',
    'Let one colour dominate; the others are supporting light.',
  ],
  related: ['oklch-perceptual-uniformity', 'noise-grain', 'overlays-scrims', 'saturation-discipline'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .mesh { inline-size: 100%; block-size: 100%; border-radius: 14px; transition: background-position .8s var(--ease-out);
              background:
                radial-gradient(55% 70% at 18% 20%, oklch(66% 0.21 355), transparent),
                radial-gradient(55% 70% at 86% 16%, oklch(82% 0.14 62), transparent),
                radial-gradient(60% 75% at 82% 88%, oklch(76% 0.12 205), transparent),
                oklch(44% 0.17 292); }
      :host(:hover) .mesh, :host(:focus-within) .mesh { background-position: 8px 4px, -6px 6px, -8px -6px, 0 0; }
      .pt { fill: none; stroke: oklch(100% 0 0 / .9); stroke-width: 2; }
    </style>
    <foreignObject x="6" y="6" width="148" height="88"><div class="mesh"></div></foreignObject>
    <circle class="pt" cx="33" cy="24" r="5"/><circle class="pt" cx="133" cy="20" r="5"/><circle class="pt" cx="128" cy="83" r="5"/><circle class="pt" cx="27" cy="83" r="5"/>
  </svg>`,
  thumbAlt: 'A rectangle glowing with soft pink, peach, aqua and violet light, four small rings marking where each glow starts',

  controls: {
    style: choice({ label: 'Gradient', options: { srgb: 'sRGB', oklch: 'OKLCH', mesh: 'Mesh' }, value: 'mesh' }),
    points: toggle({ label: 'Show points', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .hero { position: relative; border-radius: var(--radius-4); min-block-size: 320px; padding: var(--space-6) var(--space-5); overflow: hidden;
                display: grid; align-content: end; gap: var(--space-3); color: oklch(99% 0 0);
                box-shadow: var(--shadow-2); isolation: isolate; }
        .txt { display: grid; gap: var(--space-3); }
        .hero:not(.mesh) .txt { max-inline-size: 46%; }
        .hero .over { font: 650 var(--step--2) / 1 var(--font-ui); letter-spacing: .12em; text-transform: uppercase; opacity: .9; }
        .hero h4 { margin: 0; font: 650 var(--step-4) / .95 var(--font-display); letter-spacing: -0.03em; max-inline-size: 11ch; text-shadow: 0 1px 12px oklch(20% 0.1 290 / .25); }
        .hero p { margin: 0; max-inline-size: 30ch; font-size: var(--step--1); opacity: .92; }
        .go { justify-self: start; margin-block-start: var(--space-2); padding: 10px 16px; border-radius: 99px; background: oklch(99% 0 0); color: oklch(30% 0.12 290); font-weight: 650; font-size: var(--step--1); }
        .pt { position: absolute; inline-size: 30px; block-size: 30px; translate: -50% -50%; border-radius: 99px; border: 0; padding: 0; cursor: grab; touch-action: none;
              background: var(--c); box-shadow: 0 0 0 3px oklch(100% 0 0), 0 4px 14px oklch(0% 0 0 / .3); z-index: 2;
              transition: scale var(--dur-2) var(--ease-out), opacity var(--dur-3) var(--ease-out); }
        .pt:hover { scale: 1.12; } .pt:active { cursor: grabbing; scale: 1.18; }
        .hero:not(.show-pts) .pt, .hero:not(.mesh) .pt { opacity: 0; pointer-events: none; visibility: hidden; }
        .probe { position: absolute; inset-block: var(--space-4); inline-size: 2px; left: 50%; translate: -1px 0; background: oklch(100% 0 0 / .7); z-index: 1;
                 transition: opacity var(--dur-3) var(--ease-out); }
        .probe b { position: absolute; inset-block-start: 0; left: 50%; translate: -50% 0; inline-size: 44px; block-size: 44px; border-radius: 99px;
                   background: var(--m); box-shadow: 0 0 0 3px oklch(100% 0 0), 0 6px 18px oklch(0% 0 0 / .25); transition: background-color var(--dur-4) var(--ease-out); }
        .probe span { position: absolute; inset-block-start: 12px; left: calc(50% + 32px); white-space: nowrap; font: 600 var(--step--2) var(--font-mono);
                      background: oklch(15% 0.02 280 / .72); color: oklch(98% 0 0); padding: 3px 8px; border-radius: 99px; }
        .hero.mesh .probe, .hero:not(.show-pts) .probe { opacity: 0; }
        .code { margin-block-start: var(--space-4); font: 500 var(--step--2) / 1.5 var(--font-mono); color: var(--ink-muted); background: var(--surface);
                border: 1px solid var(--line); border-radius: var(--radius-2); padding: var(--space-2) var(--space-3); overflow-wrap: anywhere; }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="hero">
        <i class="probe" aria-hidden="true"><b></b><span></span></i>
        <div class="txt">
          <span class="over">Spring release</span>
          <h4>Colour that moves</h4>
          <p>Four soft lights, layered. Drag them around.</p>
          <span class="go">See what’s new</span>
        </div>
      </div>
      <div class="code"></div>
      <p class="caption"></p>`;
    const hero = stage.querySelector('.hero');
    const probe = stage.querySelector('.probe');
    const code = stage.querySelector('.code');
    const caption = stage.querySelector('.caption');
    const pts = POINTS.map((p) => ({ ...p }));
    let mode = 'mesh';

    const paint = () => {
      if (mode !== 'mesh') return;
      hero.style.background = `${pts.map((p) => `radial-gradient(60% 70% at ${p.x}% ${p.y}%, ${p.c}, transparent)`).join(', ')}, oklch(40% 0.15 292)`;
      pts.forEach((p) => { p.el.style.left = `${p.x}%`; p.el.style.top = `${p.y}%`; });
    };
    for (const p of pts) {
      p.el = Object.assign(hero.ownerDocument.createElement('button'), { className: 'pt', type: 'button' });
      p.el.style.setProperty('--c', p.c);
      p.el.setAttribute('aria-label', `Move the ${p.name} light (arrow keys)`);
      hero.append(p.el);
      const move = (e) => {
        const r = hero.getBoundingClientRect();
        p.x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
        p.y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
        paint();
      };
      p.el.addEventListener('pointerdown', (e) => { p.el.setPointerCapture(e.pointerId); p.el.addEventListener('pointermove', move); });
      p.el.addEventListener('pointerup', () => p.el.removeEventListener('pointermove', move));
      p.el.addEventListener('lostpointercapture', () => p.el.removeEventListener('pointermove', move));
      p.el.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
        if (!d) return;
        e.preventDefault();
        p.x = Math.min(100, Math.max(0, p.x + d[0]));
        p.y = Math.min(100, Math.max(0, p.y + d[1]));
        paint();
        kit.announce(`${p.name} light at ${p.x}% across, ${p.y}% down`);
      });
    }

    return (s) => {
      mode = s.style;
      hero.classList.toggle('mesh', mode === 'mesh');
      hero.classList.toggle('show-pts', s.points);
      if (mode === 'mesh') {
        paint();
        code.textContent = 'background: radial-gradient(at 9% 9%, pink, transparent), …×3, violet;';
        caption.textContent = 'Each point is one soft radial glow; four of them layered over a base colour make a mesh. Drag a point, or focus it and use the arrow keys.';
        hero.querySelector('p').textContent = 'Four soft lights, layered. Drag them around.';
        return;
      }
      hero.style.background = `linear-gradient(to right in ${mode}, ${css(BLUE)}, ${css(YELLOW)})`;
      const mid = MID[mode];
      probe.style.setProperty('--m', css(mid));
      probe.querySelector('span').textContent = `50%: chroma ${mid[1].toFixed(2)}`;
      code.textContent = `background: linear-gradient(to right in ${mode}, blue, yellow);`;
      hero.querySelector('p').textContent = 'Same two colours. Watch the middle.';
      caption.textContent = mode === 'srgb'
        ? `sRGB mixes the red, green and blue channels in a straight line, and blue plus yellow averages to grey: chroma ${mid[1].toFixed(2)} at the midpoint. Now try OKLCH.`
        : `OKLCH travels around the hue wheel instead, through green, keeping chroma ${mid[1].toFixed(2)} at the midpoint. Same stops, one extra keyword.`;
    };
  },
});
