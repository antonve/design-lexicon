import { term, range, toggle } from '../kit/term.js';

const STATIC = [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold'], [800, 'Extrabold'], [900, 'Black']];

export default term({
  hook: 'One font file with sliders inside: every weight in between, not just the seven you bought',
  explain: [
    'A classic font family ships one file per style: Light, Regular, Bold, and so on. A variable font is a single file that contains the extremes of each design axis and lets you pick any point between them.',
    'Standard axes include weight (`wght`), width (`wdth`), slant and optical size (`opsz`). Fonts can add their own, like the softness (`SOFT`) and wonkiness (`WONK`) axes of Fraunces, the font on this page. In CSS you use `font-weight: 560` or `font-variation-settings`.',
  ],
  why: 'One request replaces a handful of font files, so pages load faster with more styles available. You can fine-tune a weight to 560 for small text on dark backgrounds, animate weight on hover, or let `opsz` track the font size, none of which a static family can do.',
  rules: [
    'Use the standard properties first (`font-weight`, `font-stretch`, `font-style`); reach for `font-variation-settings` only for custom axes.',
    'Subset the file to the characters and axes you actually use.',
    'Still pick a few named weights for your system; infinite choice is not a type scale.',
  ],
  related: ['optical-sizing', 'weight-contrast', 'font-pairing', 'type-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { font-family: var(--font-display); font-variation-settings: 'wght' 300, 'SOFT' 0; transition: font-variation-settings .6s var(--ease-out); }
      .k { transition: translate .6s var(--ease-out); }
      :host(:hover) .g, :host(:focus-within) .g { font-variation-settings: 'wght' 900, 'SOFT' 100; }
      :host(:hover) .k, :host(:focus-within) .k { translate: 84px 0; }
    </style>
    <text class="fill-ink g" x="80" y="62" font-size="56" text-anchor="middle">Rg</text>
    <rect class="fill-muted" x="30" y="80" width="100" height="5" rx="2.5"/>
    <rect class="fill-accent" x="30" y="80" width="30" height="5" rx="2.5"/>
    <g class="fill-muted"><rect x="37" y="88" width="2" height="5"/><rect x="53" y="88" width="2" height="5"/><rect x="70" y="88" width="2" height="5"/><rect x="87" y="88" width="2" height="5"/><rect x="104" y="88" width="2" height="5"/><rect x="121" y="88" width="2" height="5"/></g>
    <circle class="fill-accent k" cx="40" cy="82.5" r="7"/>
  </svg>`,
  thumbAlt: 'Two letters above a slider with a draggable knob and evenly spaced notches beneath it',

  controls: {
    wght: range({ label: 'Weight · wght', min: 300, max: 900, step: 10, value: 560 }),
    soft: range({ label: 'Softness · SOFT', min: 0, max: 100, value: 50 }),
    opsz: range({ label: 'Optical size · opsz', min: 9, max: 144, value: 144 }),
    wonk: toggle({ label: 'Wonky · WONK', value: false }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .spec { padding: var(--space-5) var(--space-5) var(--space-4); display: grid; gap: var(--space-4); }
        .word { margin: 0; font-family: var(--font-display); font-size: clamp(44px, 14cqi, 120px); line-height: 1; letter-spacing: -.01em;
                font-variation-settings: var(--fvs); transition: font-variation-settings var(--dur-3) var(--ease-out); }
        .word em { color: var(--accent); }
        code.css { display: block; padding: var(--space-3) var(--space-4); border-radius: var(--radius-2); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line);
                   font: 500 12.5px/1.6 var(--font-mono); color: var(--ink-muted); overflow-wrap: anywhere; }
        code.css b { color: var(--accent-ink); font-weight: 600; }
        .scale { position: relative; margin: var(--space-5) var(--space-3) 0; block-size: 64px; }
        .rail { position: absolute; inset-inline: 0; inset-block-start: 26px; block-size: 4px; border-radius: 2px; background: var(--block); }
        .stop { position: absolute; inset-block-start: 0; translate: -50% 0; display: grid; justify-items: center; gap: 6px; }
        .stop span { font: 500 10px/1 var(--font-ui); color: var(--ink-faint); white-space: nowrap; }
        .stop i { inline-size: 10px; block-size: 10px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 2px var(--line-strong); margin-block-start: 15px; }
        .stop:nth-child(even) span { translate: 0 44px; }
        .knob { position: absolute; inset-block-start: 19px; inline-size: 18px; block-size: 18px; margin-inline-start: -9px; border-radius: 99px;
                background: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklch, var(--accent) 25%, transparent); transition: inset-inline-start var(--dur-3) var(--ease-out); }
        .say { margin: var(--space-4) 0 0; }
        .say b { color: var(--ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="spec surface">
        <p class="word">Handmade <em>&amp;</em> honest</p>
        <code class="css"></code>
        <div class="scale" aria-hidden="true"><i class="rail"></i>
          ${STATIC.map(([w, n]) => `<div class="stop" style="inset-inline-start:${((w - 300) / 600) * 100}%"><span>${n}</span><i></i></div>`).join('')}
          <i class="knob"></i>
        </div>
      </div>
      <p class="say muted" aria-live="polite"></p>`;
    const spec = stage.querySelector('.spec');
    const css = stage.querySelector('code.css');
    const knob = stage.querySelector('.knob');
    const say = stage.querySelector('.say');

    return (s) => {
      const wonk = s.wonk ? 1 : 0;
      spec.style.setProperty('--fvs', `'wght' ${s.wght}, 'SOFT' ${s.soft}, 'WONK' ${wonk}, 'opsz' ${s.opsz}`);
      css.innerHTML = `font-variation-settings:<br>&nbsp;&nbsp;'wght' <b>${s.wght}</b>, 'SOFT' <b>${s.soft}</b>,<br>&nbsp;&nbsp;'WONK' <b>${wonk}</b>, 'opsz' <b>${s.opsz}</b>;`;
      knob.style.insetInlineStart = `${((s.wght - 300) / 600) * 100}%`;
      const named = STATIC.find(([w]) => w === s.wght);
      say.innerHTML = named
        ? `<b>${s.wght}</b> is ${named[1]}, one of the 7 weights a static family would ship as separate files.`
        : `<b>${s.wght}</b> falls between ${STATIC.filter(([w]) => w < s.wght).at(-1)?.[1] ?? 'Light'} and ${STATIC.find(([w]) => w > s.wght)?.[1] ?? 'Black'}: a static family has no file for it. This one file does, along with every softness, size and quirk setting.`;
    };
  },
});
