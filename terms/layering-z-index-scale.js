import { term, choice, toggle } from '../kit/term.js';

// Same five layers, two ways of numbering them. The guessed numbers produce two classic bugs.
const Z = {
  scale: { page: 0, header: 10, scrim: 30, modal: 40, toast: 50 },
  adhoc: { page: 0, header: 1000, scrim: 500, modal: 501, toast: 50 },
};
const TOKEN = { page: 'base', header: 'sticky', scrim: 'overlay', modal: 'modal', toast: 'toast' };

export default term({
  hook: 'Decide the stacking order once, as named steps, instead of escalating to 9999',
  explain: [
    'Layering is the order in which overlapping things stack toward the viewer: page, sticky header, dropdowns, the dimmed backdrop (scrim), dialogs, toasts. In CSS the order comes from `z-index`.',
    'A z-index scale names those layers and spaces their numbers out (`--z-sticky: 10`, `--z-modal: 40`, `--z-toast: 50`). Components pick a name, never a number, so the order is decided in one place.',
  ],
  why: 'Without a scale, each fix bumps a number higher until someone writes 9999. The classic result: a sticky header floating above a modal\'s backdrop, or a "Saved" toast hidden under it.',
  rules: [
    'Define 5–7 named layers in tokens and use only those names in components.',
    'Space the values by 10 so a forgotten layer can slot in between.',
    'Toasts sit above dialogs; dialogs sit above their scrim; the scrim covers everything else.',
    'If a z-index fix needs a bigger number, check for a stacking context first (`transform`, `opacity`, `isolation`).',
  ],
  related: ['sticky-elements', 'overlays-scrims', 'modals-sheets-drawers-popovers', 'elevation-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .s { transition: transform .45s var(--ease-out); }
      :host(:hover) .s1, :host(:focus-within) .s1 { transform: translateY(6px); }
      :host(:hover) .s3, :host(:focus-within) .s3 { transform: translateY(-6px); }
    </style>
    <path class="s s1 fill-muted" d="M80 62 140 74 80 92 20 74Z"/>
    <path class="s s2 fill-accent-soft stroke-accent" stroke-width="1.5" d="M80 42 140 54 80 72 20 54Z"/>
    <path class="s s3 fill-accent" d="M80 18 140 30 80 48 20 30Z"/>
  </svg>`,
  thumbAlt: 'Three flat sheets floating one above another in perspective, the top one coloured',

  controls: {
    values: choice({ label: 'Z-index', options: { adhoc: 'Guessed', scale: 'Named scale' }, value: 'adhoc' }),
    explode: toggle({ label: 'Exploded 3D view', value: false }),
  },

  spot: {
    scene: 'A delete confirmation opening over a web app',
    broken: { values: 'adhoc', explode: false },
    fixed: { values: 'scale', explode: false },
    answer: 'The header (z-index 1000) floats above the dimmed backdrop (500) and the "saved" toast (50) sinks beneath it. A named z-index scale (sticky 10, overlay 30, modal 40, toast 50) fixes the order once.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .view { block-size: 340px; display: grid; place-items: center; perspective: 1400px; }
        .scene { position: relative; inline-size: min(100%, 520px); block-size: 300px; transform-style: preserve-3d;
                 transition: transform var(--dur-4) var(--ease-out); }
        .exploded .scene { transform: translateY(16%) rotateX(56deg) rotateZ(-32deg) scale(.62); }
        .layer { position: absolute; inset: 0; border-radius: var(--radius-3); transition: transform var(--dur-4) var(--ease-out), box-shadow var(--dur-3); }
        .exploded .layer { transform: translateZ(calc(var(--rank) * 46px)); box-shadow: inset 0 0 0 1.5px color-mix(in oklch, var(--accent) 55%, transparent); }
        .exploded .layer:not(.page):not(.scrim) { background: color-mix(in oklch, var(--accent-tint) 40%, transparent); }
        .exploded .layer.bug { box-shadow: inset 0 0 0 2px var(--danger); }

        .page { background: var(--surface); border: 1px solid var(--line); padding: 60px var(--space-4) var(--space-4); display: grid; gap: var(--space-3); grid-template-columns: repeat(3, 1fr); align-content: start; }
        .page .block { min-block-size: 70px; } .page .lines { grid-column: 1 / -1; }
        .header > .bar { position: absolute; inset: 0 0 auto; block-size: 44px; display: flex; align-items: center; justify-content: space-between; padding-inline: var(--space-4);
                         background: var(--surface-raised); border-block-end: 1px solid var(--line); border-radius: var(--radius-3) var(--radius-3) 0 0; }
        .bar b { font: 650 var(--step-0) / 1 var(--font-display); } .bar .links { display: flex; gap: var(--space-2); } .bar .links i { inline-size: 30px; block-size: 7px; border-radius: 99px; background: var(--block); }
        .scrim { background: oklch(16% 0.03 268 / .55); }
        .modal > .dialog { position: absolute; inset-block-start: 50%; inset-inline-start: 50%; translate: -50% -50%; inline-size: min(78%, 280px); padding: var(--space-4);
                           display: grid; gap: var(--space-3); background: var(--surface-raised); border-radius: var(--radius-3); box-shadow: var(--shadow-3); }
        .dialog b { font: 650 var(--step-1) / 1.1 var(--font-display); } .dialog p { font-size: var(--step--1); color: var(--ink-muted); line-height: 1.35; }
        .dialog .acts { display: flex; justify-content: flex-end; gap: var(--space-2); }
        .dialog .fake { min-block-size: 32px; font-size: var(--step--1); display: inline-flex; align-items: center; padding-inline: var(--space-3); }
        .dialog .danger { background: var(--danger); color: var(--surface); }
        .toast > .pill { position: absolute; inset-block-end: var(--space-4); inset-inline-start: var(--space-4); display: flex; align-items: center; gap: var(--space-2);
                         padding: 8px 14px; border-radius: 99px; background: var(--ink); color: var(--bg); font: 600 var(--step--1) / 1.2 var(--font-ui); box-shadow: var(--shadow-2); }
        .pill::before { content: '✓'; color: var(--success); }
        .tag { position: absolute; inset-block-start: 6px; inset-inline-end: 8px; font: 700 14px/1 var(--font-mono); padding: 5px 10px; border-radius: 99px; white-space: nowrap;
               background: var(--accent); color: var(--on-accent); opacity: 0; transition: opacity var(--dur-2); }
        .bug > .tag { background: var(--danger); color: var(--surface); }
        /* Exploded view: labels stay upright in a legend beside the stack instead of rotating with it. */
        .legend { list-style: none; margin: var(--space-2) auto 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }
        .legend[hidden] { display: none; }
        .legend li { font: 600 var(--step--2) / 1 var(--font-mono); padding: 5px 10px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .legend li.bug { color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 50%, transparent); }
        .legend li::before { content: attr(data-n) '. '; color: var(--ink-muted); }
        :host([data-quiz]) .flag { visibility: hidden; } /* the flags name the bugs */
        .page > .tag, .header > .tag { inset-block-start: auto; inset-block-end: 6px; }
        .flag { position: absolute; font: 700 11px/1 var(--font-ui); padding: 5px 9px; border-radius: 99px; background: var(--danger); color: var(--surface); box-shadow: var(--shadow-2);
                opacity: 0; transition: opacity var(--dur-2); white-space: nowrap; }
        .flag.h { inset-block-start: 52px; inset-inline-end: var(--space-3); } .flag.t { inset-block-end: 60px; inset-inline-start: var(--space-4); }
        .flat.adhoc .flag { opacity: 1; }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="view">
        <div class="scene">
          <div class="layer page" data-k="page"><div class="block"></div><div class="block"></div><div class="block"></div><div class="lines"><i></i><i></i><i style="--w:55%"></i></div><span class="tag"></span></div>
          <div class="layer header" data-k="header"><div class="bar"><b>Atlas</b><span class="links"><i></i><i></i><i></i></span></div><span class="tag"></span></div>
          <div class="layer scrim" data-k="scrim"><span class="tag"></span></div>
          <div class="layer modal" data-k="modal"><div class="dialog"><b>Delete project?</b><p>This removes 14 files for everyone on the team.</p><div class="acts"><span class="btn secondary fake">Cancel</span><span class="btn fake danger">Delete</span></div></div><span class="tag"></span></div>
          <div class="layer toast" data-k="toast"><div class="pill">Changes saved</div><span class="tag"></span></div>
          <span class="flag h" aria-hidden="true">✕ Header above the backdrop</span>
          <span class="flag t" aria-hidden="true">✕ Toast hidden under it</span>
        </div>
      </div>
      <ol class="legend" aria-label="Layers from top to bottom" hidden></ol>
      <p class="caption"></p>`;

    const view = stage.querySelector('.view');
    const layers = [...stage.querySelectorAll('.layer')];
    const flags = stage.querySelectorAll('.flag');
    const caption = stage.querySelector('.caption');
    const legend = stage.querySelector('.legend');

    return (s) => {
      const z = Z[s.values];
      const ranked = Object.keys(z).sort((a, b) => z[a] - z[b]);
      const right = Object.keys(Z.scale).sort((a, b) => Z.scale[a] - Z.scale[b]);
      for (const el of layers) {
        const k = el.dataset.k;
        el.style.zIndex = z[k];
        el.style.setProperty('--rank', ranked.indexOf(k));
        el.classList.toggle('bug', ranked.indexOf(k) !== right.indexOf(k));
        el.querySelector('.tag').textContent = s.values === 'scale' ? `--z-${TOKEN[k]}: ${z[k]}` : `${k} · z-index ${z[k]}`;
      }
      flags.forEach((f) => { f.style.zIndex = 2000; });
      legend.hidden = !s.explode;
      legend.innerHTML = [...ranked].reverse().map((k, i) => {
        const bug = ranked.indexOf(k) !== right.indexOf(k);
        return `<li data-n="${i + 1}" class="${bug ? 'bug' : ''}">${s.values === 'scale' ? `--z-${TOKEN[k]}: ${z[k]}` : `${k}: ${z[k]}`}${bug ? ' ✕' : ''}</li>`;
      }).join('');
      view.classList.toggle('exploded', s.explode);
      view.classList.toggle('flat', !s.explode);
      view.classList.toggle('adhoc', s.values === 'adhoc');
      caption.textContent = s.values === 'adhoc'
        ? 'Guessed numbers: the header (1000) beats the backdrop (500), and the toast (50) sinks beneath it. Two bugs, each "fixed" with a bigger number.'
        : 'Named scale: base 0, sticky 10, overlay 30, modal 40, toast 50. The order is decided once, so every screen stacks the same way.';
    };
  },
});
