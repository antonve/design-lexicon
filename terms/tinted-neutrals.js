import { term, choice } from '../kit/term.js';

const HUES = { brand: 355, ocean: 245, sand: 70 };
const LEVELS = { 0: 0, 12: 0.012, 45: 0.045 };

export default term({
  hook: 'Put a drop of your brand in the grey and the whole UI joins the family',
  explain: [
    'Tinted neutrals are greys with a tiny amount of colour mixed in, usually the hue of the brand accent. In OKLCH that means a chroma around 0.005–0.02 instead of 0.',
    'Nobody looks at the sidebar and thinks "pink". They think the interface feels warm, or calm, or of a piece. Pure grey next to a saturated accent feels cold and slightly unfinished.',
  ],
  why: 'Look closely at polished apps and their greys lean blue, warm or violet, almost never neutral. Pure grey beside a saturated accent feels cold; a shared hue ties the whole UI to the brand without getting louder.',
  rules: [
    'Tint toward your accent hue, or toward one deliberate warm or cool hue.',
    'Keep chroma under about 0.02; past 0.03 the grey starts to read as a colour.',
    'Tint the whole ramp consistently, including text and borders.',
    'Use plain grey only where colour accuracy matters, like photo editing.',
  ],
  related: ['neutral-ramp', 'oklch-perceptual-uniformity', 'saturation-discipline', 'accent-colour-60-30-10-rule'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .drop { transition: transform .5s var(--ease-out); }
      .tint { opacity: .85; transition: opacity .5s var(--ease-out); }
      :host(:hover) .drop, :host(:focus-within) .drop { transform: translateY(6px); }
      :host(:hover) .tint, :host(:focus-within) .tint { opacity: 1; }
    </style>
    <rect class="fill-muted" x="14" y="44" width="58" height="44" rx="8"/>
    <rect class="fill-accent-soft tint" x="88" y="44" width="58" height="44" rx="8"/>
    <path class="fill-accent drop" d="M117 8 C 117 8, 106 22, 106 29 a 11 11 0 0 0 22 0 C 128 22, 117 8, 117 8 Z"/>
  </svg>`,
  thumbAlt: 'A plain grey tile beside a matching tile warmed by a single falling drop of the accent colour',

  controls: {
    level: choice({ label: 'Tint', options: { 0: 'None', 12: 'Tinted', 45: 'Too much' }, value: '12' }),
    hue: choice({ label: 'Toward', options: { brand: 'Raspberry', ocean: 'Ocean', sand: 'Sand' }, value: 'brand' }),
  },

  spot: {
    scene: 'A music app sidebar and track list, next to a plain grey copy',
    broken: { level: '45' },
    answer: 'The greys carry so much hue that they have become a colour, and the accent no longer stands out. Keep tinted greys under about 0.02 chroma so they still read as grey.',
  },

  demo(stage, kit) {
    const ui = (cls) => `
      <div class="app ${cls}">
        <aside class="side">
          <span class="logo"></span>
          <span class="nav on">Library</span><span class="nav">Playlists</span><span class="nav">Radio</span>
        </aside>
        <div class="main">
          <div class="top"><b>Recent</b><span class="pill">See all</span></div>
          <div class="track"><i class="art"></i><span class="t">Low tide</span><span class="a">Marlowe Coast</span><span class="d">3:41</span></div>
          <div class="track"><i class="art"></i><span class="t">Paper lanterns</span><span class="a">Ines Okafor</span><span class="d">4:02</span></div>
          <div class="play"><i></i></div>
        </div>
      </div>`;
    stage.innerHTML = `
      <style>
        /* Neutral backing: the chapter tint on the stage would make the pure grey look green. */
        .compare { align-items: start; padding: var(--space-4); border-radius: var(--radius-4); background: light-dark(oklch(97% 0 0), oklch(14% 0 0)); }
        .app { --c: 0; --t: background-color var(--dur-4) var(--ease-out), color var(--dur-4) var(--ease-out), border-color var(--dur-4) var(--ease-out);
               --n-bg: light-dark(oklch(96.5% var(--c) var(--hue)), oklch(17% var(--c) var(--hue)));
               --n-side: light-dark(oklch(92.5% var(--c) var(--hue)), oklch(21% var(--c) var(--hue)));
               --n-card: light-dark(oklch(99.5% calc(var(--c) * .5) var(--hue)), oklch(24% var(--c) var(--hue)));
               --n-line: light-dark(oklch(88% var(--c) var(--hue)), oklch(31% var(--c) var(--hue)));
               --n-block: light-dark(oklch(84% calc(var(--c) * 1.3) var(--hue)), oklch(36% calc(var(--c) * 1.3) var(--hue)));
               --n-muted: light-dark(oklch(52% calc(var(--c) * 1.6) var(--hue)), oklch(70% var(--c) var(--hue)));
               --n-ink: light-dark(oklch(22% calc(var(--c) * 1.4) var(--hue)), oklch(95% calc(var(--c) * .6) var(--hue)));
               --acc: light-dark(oklch(58% 0.19 var(--hue)), oklch(72% 0.16 var(--hue)));
               display: grid; grid-template-columns: 34% 1fr; background: var(--n-bg); color: var(--n-ink); border-radius: var(--radius-3);
               overflow: hidden; box-shadow: inset 0 0 0 1px var(--n-line); min-block-size: 230px; transition: var(--t); }
        .app * { transition: var(--t); }
        .side { background: var(--n-side); padding: var(--space-4) var(--space-3); display: grid; gap: 4px; align-content: start;
                border-inline-end: 1px solid var(--n-line); }
        .logo { inline-size: 22px; block-size: 22px; border-radius: 7px; background: var(--acc); margin: 0 0 var(--space-3) 6px; }
        .nav { font-size: var(--step--1); color: var(--n-muted); padding: 5px 8px; border-radius: var(--radius-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .nav.on { color: var(--n-ink); font-weight: 600; background: var(--n-line); }
        .main { padding: var(--space-4); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); align-content: start; position: relative; min-inline-size: 0; }
        .top { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); margin-block-end: var(--space-1); }
        .top b { min-inline-size: 0; font: 650 var(--step-0) var(--font-display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pill { font-size: var(--step--2); font-weight: 600; color: var(--n-muted); border: 1px solid var(--n-line); border-radius: 99px; padding: 2px 8px; white-space: nowrap; flex: none; }
        .track { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 0 var(--space-3); align-items: center; padding: var(--space-2);
                 background: var(--n-card); border: 1px solid var(--n-line); border-radius: var(--radius-2); }
        .art { grid-row: span 2; inline-size: 34px; block-size: 34px; border-radius: 6px; background: var(--n-block); }
        .t { font-size: var(--step--1); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .a { font-size: var(--step--2); color: var(--n-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .d { grid-row: 1 / 3; grid-column: 3; font: 500 var(--step--2) var(--font-mono); color: var(--n-muted); }
        .play { justify-self: end; inline-size: 40px; block-size: 40px; border-radius: 99px; background: var(--acc); display: grid; place-items: center; margin-block-start: var(--space-2); }
        .play i { inline-size: 0; block-size: 0; border-block: 7px solid transparent; border-inline-start: 11px solid light-dark(oklch(99% 0 0), oklch(15% 0 0)); margin-inline-start: 3px; }
        .meta { font: 500 var(--step--2) var(--font-mono); color: var(--ink-muted); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="compare">
        <figure class="panel"><figcaption class="cap1">Pure grey</figcaption>${ui('pure')}<span class="meta">chroma 0</span></figure>
        <figure class="panel"><figcaption class="cap2">Tinted</figcaption>${ui('tinted')}<span class="meta m2"></span></figure>
      </div>
      <p class="caption"></p>`;
    const apps = stage.querySelectorAll('.app');
    const tinted = stage.querySelector('.app.tinted');
    const meta = stage.querySelector('.m2');
    const metas = stage.querySelectorAll('.meta');
    const cap1 = stage.querySelector('.cap1');
    const cap2 = stage.querySelector('.cap2');
    const caption = stage.querySelector('.caption');

    return (s) => {
      const c = LEVELS[s.level];
      for (const a of apps) a.style.setProperty('--hue', HUES[s.hue]);
      tinted.style.setProperty('--c', c);
      meta.textContent = `chroma ${c.toFixed(3)} · hue ${HUES[s.hue]}`;
      if (kit.quiz) for (const m of metas) m.style.visibility = 'hidden';
      // Quiz mode: neutral labels, since "tinted" or "pure grey" would name the answer.
      cap1.textContent = kit.quiz ? 'Version A' : 'Pure grey';
      cap2.textContent = kit.quiz ? 'Version B' : c === 0 ? 'Also pure grey' : c > 0.03 ? 'Too much' : 'Tinted';
      cap2.parentElement.dataset.verdict = c === 0 || kit.quiz ? '' : c > 0.03 ? 'bad' : 'good';
      caption.textContent = {
        0: 'Both sides are pure grey. The accent sits on top like a sticker.',
        12: 'Chroma 0.012: still reads as grey, yet the greys and the accent now feel like one family.',
        45: 'Chroma 0.045: the greys have become a colour. The accent no longer stands out from its own background.',
      }[s.level];
    };
  },
});
