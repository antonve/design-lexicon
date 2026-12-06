import { term, choice, toggle } from '../kit/term.js';

// A 6.1″ phone with a camera island, in CSS px (points). Insets are what env(safe-area-inset-*) reports.
const DEVICE = {
  portrait: { w: 393, h: 852, inset: { top: 59, right: 0, bottom: 34, left: 0 } },
  landscape: { w: 852, h: 393, inset: { top: 0, right: 59, bottom: 21, left: 59 } },
};
const BEZEL = 10, RADIUS = 55, MAX_SCALE = 0.62;
const PAD = { top: 16, left: 22 }; // the header's own padding, added on top of the inset

// A 21×21 QR-style code: three finder squares in the corners, deterministic noise elsewhere.
const QR = (() => {
  const finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  const ring = (x, y) => { const a = x > 13 ? x - 14 : x, b = y > 13 ? y - 14 : y; const m = Math.max(Math.abs(a - 3), Math.abs(b - 3)); return m === 3 || m <= 1; };
  let d = '';
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const on = finder(x, y) ? ring(x, y) : ((x === 7 || x === 13) && y < 8) || (y === 7 && (x < 8 || x > 12)) || (x === 7 && y > 12) || (y === 13 && x < 8) ? false : (((x * 73856093) ^ (y * 19349663)) >>> 3) % 7 < 3;
    if (on) d += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg viewBox="-1 -1 23 23" aria-hidden="true"><path d="${d}"/></svg>`;
})();

export default term({
  hook: 'Paint the background edge to edge; keep the words and buttons inside the lines',
  explain: [
    'Modern phones are not rectangles: rounded corners, a camera cutout at the top and a home indicator at the bottom all eat into the screen. The safe area is the rectangle left over, where nothing is covered.',
    'On the web you opt in to the full screen with `viewport-fit=cover` in the viewport meta tag, then pad content with `env(safe-area-inset-top)` and friends. Backgrounds still run edge to edge; only text and controls move in.',
  ],
  why: 'Ignore the insets and the title slides under the camera, the button sits on the home indicator, and in landscape the cutout eats the first letters. Respect them and the header colour fills the status bar like a native app.',
  rules: [
    'Add `viewport-fit=cover`, then pad every edge with `env(safe-area-inset-*)`.',
    'Let backgrounds bleed to the edges; inset only text, icons and controls.',
    'Combine insets with your own spacing: `calc(env(safe-area-inset-bottom) + 16px)`.',
    'Test in landscape too: the cutout moves to the side and adds left and right insets.',
  ],
  related: ['adaptive-navigation', 'thumb-zone', 'gutters-margins', 'sticky-elements', 'touch-targets-44pt'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { transition: opacity .3s var(--ease-out); opacity: .35; }
      :host(:hover) .g, :host(:focus-within) .g { opacity: .9; }
    </style>
    <rect class="fill-ink" x="49" y="2" width="62" height="96" rx="14"/>
    <rect class="fill-surface" x="53" y="6" width="54" height="88" rx="11"/>
    <rect class="fill-accent-soft g" x="53" y="6" width="54" height="14"/>
    <rect class="fill-accent-soft g" x="53" y="86" width="54" height="8"/>
    <rect class="stroke-accent" x="57" y="20" width="46" height="66" rx="3" stroke-width="2" stroke-dasharray="4 3"/>
    <rect class="fill-ink" x="70" y="9" width="20" height="6" rx="3"/>
    <rect class="fill-ink" x="68" y="89.5" width="24" height="2" rx="1" opacity=".6"/>
    <rect class="fill-accent" x="61" y="26" width="38" height="8" rx="2"/>
    <rect class="fill-muted" x="61" y="40" width="30" height="4" rx="2"/><rect class="fill-muted" x="61" y="48" width="36" height="4" rx="2"/>
    <rect class="fill-accent" x="61" y="72" width="38" height="9" rx="3"/>
  </svg>`,
  thumbAlt: 'A phone with a camera pill at the top and a dashed rectangle inset from the top and bottom edges, with all the content inside it',

  controls: {
    respect: toggle({ label: 'Respect insets', value: false }),
    orient: choice({ label: 'Orientation', options: { portrait: 'Portrait', landscape: 'Landscape' }, value: 'portrait' }),
    guides: toggle({ label: 'Show insets', value: true }),
  },

  spot: {
    scene: 'A boarding pass in an airline’s web app, on a new phone',
    broken: { respect: false, orient: 'portrait', guides: false },
    fixed: { respect: true, orient: 'portrait', guides: true },
    answer: 'The page ignores the camera island and home indicator, so the title sits under the clock and the button on the home bar. Padding with `env(safe-area-inset-*)` keeps content clear.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 720px) { .wrap { grid-template-columns: minmax(0, auto) minmax(220px, 300px); justify-content: center; align-items: center; gap: var(--space-7); } }
        .fit { inline-size: 100%; display: grid; justify-items: center; min-inline-size: 0; }
        @container (min-width: 720px) { .fit { inline-size: min(560px, 60cqi); } }
        .device { padding: ${BEZEL}px; background: oklch(17% 0.01 275); box-shadow: var(--shadow-3), inset 0 0 0 1px oklch(40% 0.01 275); }
        .vp { position: relative; overflow: clip; }
        .screen { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; background: var(--surface); font-size: 17px; line-height: 1.3;
                  --t: 0px; --r: 0px; --b: 0px; --l: 0px; }
        .respect .screen { --t: var(--it); --r: var(--ir); --b: var(--ib); --l: var(--il); }

        /* the app: backgrounds bleed to the edge, content is padded by the insets */
        .app { position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr auto; }
        .hdr { display: grid; gap: 6px; color: var(--on-accent); background: linear-gradient(160deg, var(--accent), color-mix(in oklab, var(--accent) 70%, var(--ink)));
               padding: calc(var(--t) + 16px) calc(var(--r) + 22px) 22px calc(var(--l) + 22px); transition: padding var(--dur-3) var(--ease-out); }
        .hdr small { font: 600 16px / 1 var(--font-ui); opacity: .85; }
        .hdr h3 { font: 650 46px / 1 var(--font-display); letter-spacing: -.02em; }
        .hdr span { font-size: 16px; opacity: .9; }
        .body { display: grid; align-content: start; gap: 14px; padding: 20px calc(var(--r) + 22px) 0 calc(var(--l) + 22px); transition: padding var(--dur-3) var(--ease-out); overflow: clip; }
        .facts { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 12px; }
        .facts div { display: grid; gap: 2px; }
        .facts b { font: 600 15px / 1 var(--font-ui); color: var(--ink-muted); }
        .facts span { font: 650 26px / 1.1 var(--font-display); }
        .pax { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-block: 14px; border-block: 1px solid var(--line); }
        .pax span { display: grid; gap: 4px; font: 650 20px / 1.1 var(--font-ui); }
        .pax b { font: 600 15px / 1 var(--font-ui); color: var(--ink-muted); }
        .pax em { font: 650 14px / 1 var(--font-ui); font-style: normal; padding: 8px 12px; border-radius: 99px; background: var(--accent-soft); color: var(--accent-ink); white-space: nowrap; }
        .landscape .pax { display: none; }
        .code { justify-self: center; margin-block-start: 10px; inline-size: 250px; aspect-ratio: 1; border-radius: 12px; padding: 10px; background: oklch(98% 0 0); }
        .code svg { inline-size: 100%; block-size: 100%; fill: oklch(15% 0 0); }
        .foot { padding: 12px calc(var(--r) + 22px) calc(var(--b) + 12px) calc(var(--l) + 22px); transition: padding var(--dur-3) var(--ease-out); background: var(--surface); }
        .foot u { display: grid; place-items: center; block-size: 54px; border-radius: 14px; background: var(--ink); color: var(--surface); text-decoration: none; font-weight: 650; }
        .landscape .body { grid-template-columns: 1fr auto; align-items: center; padding-block-start: 14px; }
        .landscape .hdr { grid-template-columns: auto 1fr auto; align-items: baseline; column-gap: 18px; padding-block-end: 16px; }
        .landscape .hdr h3 { font-size: 38px; }
        .landscape .code { inline-size: 120px; }
        .landscape .foot { padding-block-start: 8px; }

        /* the hardware, drawn on top */
        .status { position: absolute; inset: 0 0 auto; block-size: 54px; display: flex; align-items: center; justify-content: space-between; padding: 6px 36px 0 44px;
                  font: 650 17px / 1 var(--font-ui); color: var(--on-accent); z-index: 3; }
        .status i { display: flex; gap: 6px; }
        .status i::before, .status i::after { content: ''; inline-size: 18px; block-size: 11px; border-radius: 3px; background: currentColor; }
        .status i::before { inline-size: 16px; clip-path: polygon(0 100%, 100% 0, 100% 100%); border-radius: 1px; }
        .landscape .status { display: none; }
        .island { position: absolute; z-index: 4; background: oklch(6% 0 0); border-radius: 99px; inline-size: 126px; block-size: 37px; inset-block-start: 11px; inset-inline-start: calc(50% - 63px); }
        .landscape .island { inline-size: 37px; block-size: 126px; inset-block-start: calc(50% - 63px); inset-inline-start: 11px; }
        .home { position: absolute; z-index: 4; inline-size: 140px; block-size: 5px; border-radius: 99px; background: var(--ink); inset-block-end: 8px; inset-inline-start: calc(50% - 70px); }
        .landscape .home { inline-size: 200px; inset-inline-start: calc(50% - 100px); inset-block-end: 6px; }

        /* inset guides */
        .guide { position: absolute; inset: 0; z-index: 5; pointer-events: none; transition: opacity var(--dur-2); }
        .noguides .guide { opacity: 0; }
        .band { position: absolute; display: grid; place-items: center; font: 700 20px / 1 var(--font-mono); color: var(--danger);
                background: repeating-linear-gradient(135deg, color-mix(in oklab, var(--danger) 30%, transparent) 0 3px, color-mix(in oklab, var(--danger) 10%, transparent) 3px 12px); }
        .band.t { inset: 0 0 auto; block-size: var(--it); } .band.b { inset: auto 0 0; block-size: var(--ib); }
        .band.l { inset: 0 auto 0 0; inline-size: var(--il); } .band.r { inset: 0 0 0 auto; inline-size: var(--ir); }
        .safe { position: absolute; inset: var(--it) var(--ir) var(--ib) var(--il); border: 3px dashed var(--success); border-radius: 6px; }

        .read { display: grid; gap: var(--space-4); inline-size: min(100%, 300px); }
        .box { display: grid; grid-template: 'a a a' auto 'l c r' 64px 'b b b' auto / auto 1fr auto; gap: 6px; align-items: center; text-align: center;
               font: 600 var(--step--1) / 1 var(--font-mono); font-variant-numeric: tabular-nums; }
        .box .c { grid-area: c; border: 2px dashed var(--success); border-radius: var(--radius-2); display: grid; place-items: center; font: 600 var(--step--2) / 1.3 var(--font-mono); color: var(--ink-muted); }
        .box .t { grid-area: a; } .box .bt { grid-area: b; } .box .l { grid-area: l; min-inline-size: 3ch; } .box .r { grid-area: r; min-inline-size: 3ch; }
        .box .zero { color: var(--ink-faint); }
        .verdict { font-weight: 650; text-wrap: balance; }
        .verdict.bad { color: var(--danger); } .verdict.good { color: var(--success); }
        .note { text-align: start; text-wrap: pretty; min-block-size: 4.5em; }
        .css { padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font: 500 12px / 1.6 var(--font-mono); color: var(--ink-muted); }
        .css b { color: var(--accent-ink); font-weight: 600; }
      </style>
      <div class="wrap">
        <div class="fit">
          <div class="device" aria-hidden="true" data-overflow-ok>
            <div class="vp">
              <div class="screen">
                <div class="app">
                  <header class="hdr"><small>Boarding pass</small><h3>LIS → AMS</h3><span>Gate F12 · boards 18:40</span></header>
                  <div class="body">
                    <div class="facts"><div><b>Seat</b><span>14A</span></div><div><b>Group</b><span>2</span></div><div><b>Flight</b><span>TP 662</span></div></div>
                    <div class="pax"><span><b>Passenger</b>Ana Ferreira</span><em>Boarding in 25 min</em></div>
                    <div class="code">${QR}</div>
                  </div>
                  <div class="foot"><u>Add to wallet</u></div>
                </div>
                <div class="status"><span>9:41</span><i></i></div>
                <span class="island"></span><span class="home"></span>
                <div class="guide"><div class="band t"></div><div class="band r"></div><div class="band b"></div><div class="band l"></div><div class="safe"></div></div>
              </div>
            </div>
          </div>
        </div>
        <div class="read">
          <div class="box">
            <span class="t"></span><span class="l"></span><span class="c">safe<br>area</span><span class="r"></span><span class="bt"></span>
          </div>
          <code class="css"></code>
          <p class="verdict" aria-live="polite"></p>
          <p class="note caption"></p>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const wrap = $('.wrap'), fit = $('.fit'), device = $('.device'), vp = $('.vp'), screen = $('.screen');
    const box = { top: $('.box .t'), right: $('.box .r'), bottom: $('.box .bt'), left: $('.box .l') };
    const css = $('.css'), verdict = $('.verdict'), note = $('.note');
    // In a quiz the verdict and the "safe area" label would name the fault.
    if (kit.quiz) { verdict.style.display = 'none'; $('.box .c').textContent = ''; }

    let dev = DEVICE.portrait;
    const layout = () => {
      const maxH = dev.h > dev.w ? 440 : 300;
      const s = Math.min(MAX_SCALE, (fit.clientWidth - 2 * BEZEL) / dev.w, maxH / dev.h);
      vp.style.inlineSize = `${dev.w * s}px`;
      vp.style.blockSize = `${dev.h * s}px`;
      vp.style.borderRadius = `${RADIUS * s}px`;
      device.style.borderRadius = `${RADIUS * s + BEZEL}px`;
      screen.style.inlineSize = `${dev.w}px`;
      screen.style.blockSize = `${dev.h}px`;
      screen.style.scale = String(s);
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      dev = DEVICE[s.orient];
      const { inset } = dev;
      wrap.classList.toggle('respect', s.respect);
      wrap.classList.toggle('noguides', !s.guides);
      screen.classList.toggle('landscape', s.orient === 'landscape');
      for (const [side, v] of Object.entries(inset)) {
        screen.style.setProperty(`--i${side[0]}`, `${v}px`);
        box[side].textContent = v;
        box[side].className = `${box[side].className.split(' ')[0]}${v ? '' : ' zero'}`;
      }
      layout();
      const edge = s.orient === 'portrait' ? 'top' : 'left';
      css.innerHTML = s.respect
        ? `padding-${edge}: <b>calc(env(safe-area-inset-${edge}) + ${PAD[edge]}px)</b>`
        : `padding-${edge}: <b>${PAD[edge]}px</b>`;
      verdict.className = `verdict ${s.respect ? 'good' : 'bad'}`;
      verdict.textContent = s.respect
        ? 'Everything readable sits inside the dashed line.'
        : s.orient === 'portrait' ? 'The title collides with the clock and camera.' : 'The camera bites into the first letters.';
      note.textContent = s.respect
        ? `The header colour still fills the status bar, but the text starts ${inset[edge]}px lower${s.orient === 'portrait' ? '' : ' and further in'}. The button clears the home indicator by ${inset.bottom}px.`
        : s.orient === 'portrait'
          ? 'With no inset, the header text starts at the very top edge, under the status bar and camera, and the wallet button sits on top of the home indicator.'
          : 'Turned sideways, the cutout moves to the left edge: the airport codes, seat and button all start under it, and the rounded corners shave the edges.';
    };
  },
});
