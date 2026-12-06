import { term, range, action } from '../kit/term.js';

export default term({
  hook: 'Buttons should give a little under your finger, like real keys do',
  explain: [
    'Press feedback is the instant visual response when a finger or cursor goes down on something. The most common form is a tiny scale-down, to about `scale(0.97)`, that springs back on release.',
    'It must start the moment the pointer goes down, not when the click completes, and it should be subtle: a few pixels at the edges, no more.',
  ],
  why: 'A touchscreen has no click sound or key travel, so without a visible response people are never sure a tap landed, and tap again. A quick squeeze on press confirms contact in under 100ms, as on every iOS button.',
  rules: [
    'Scale to 0.95–0.98 on press; under 0.9 it looks like it is collapsing.',
    'Respond on pointer-down within 100ms, not on click.',
    'Release a little slower than the press, ideally with a soft spring.',
    'Scale large cards less than small buttons; their edges travel further.',
  ],
  related: ['microinteractions', 'interaction-states-hover-focus-active-disabled', 'haptics', 'touch-targets-44pt'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .b { transform-box: fill-box; transform-origin: center; transition: transform .25s var(--ease-spring); }
      :host(:hover) .b { transform: scale(.94); }
    </style>
    <rect class="stroke-muted" stroke-width="1.5" stroke-dasharray="4 4" x="22" y="28" width="116" height="40" rx="12"/>
    <rect class="b fill-accent" x="27" y="32" width="106" height="32" rx="10"/>
    <path class="stroke-ink" stroke-width="2.5" stroke-linecap="round" d="M12 48h8M16 44l4 4-4 4M148 48h-8M144 44l-4 4 4 4M80 12v8M76 16l4 4 4-4M80 86v-8M76 82l4-4 4 4"/>
  </svg>`,
  thumbAlt: 'A pill shape sitting slightly inside a dashed outline of itself, with arrows pressing in from every side',

  controls: {
    scale: range({ label: 'Pressed scale', min: 0.8, max: 1, step: 0.01, value: 0.97 }),
    press: action({ label: 'Press all' }),
  },

  spot: {
    scene: 'A shop\'s product card and buttons, pressed by a thumb',
    broken: { scale: 0.8 },
    answer: 'At 0.8 everything collapses by a fifth on press, so buttons look crushed and the card lurches. A press should give a few pixels, about 0.97, fast on the way in and soft on release.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .shop { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 620px) { .shop { grid-template-columns: minmax(0, 300px) minmax(0, 1fr); align-items: center; } }
        .p { transition: transform 220ms var(--ease-spring); }
        .card { --s: var(--sc); } /* large cards scale less: same pixel travel as the button */
        .p:active, .shop.pressed .p { transform: scale(var(--s)); transition: transform 90ms cubic-bezier(.2,.8,.2,1); }
        .card { display: grid; gap: var(--space-3); padding: var(--space-3); border: 0; text-align: start; cursor: pointer; inline-size: 100%; max-inline-size: 320px; justify-self: center; }
        .card .img { display: block; aspect-ratio: 16 / 10; border-radius: var(--radius-2); background: linear-gradient(160deg, var(--accent-tint), var(--accent-soft)); }
        .card .img svg { block-size: 100%; }
        .card b { font: 650 var(--step-0)/1.2 var(--font-ui); display: flex; justify-content: space-between; }
        .card span { color: var(--ink-muted); font-size: var(--step--1); }
        .side { display: grid; gap: var(--space-4); justify-items: start; }
        .icons { display: flex; gap: var(--space-2); }
        .icon { inline-size: 48px; block-size: 48px; border-radius: 99px; border: 0; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong);
                display: grid; place-items: center; color: var(--ink); cursor: pointer; }
        .icon svg { inline-size: 22px; }
        .cta { min-block-size: 52px; padding-inline: var(--space-6); font-size: var(--step-0); border-radius: 99px; }
        .num { font: 650 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        .num small { font: 500 var(--step--1)/1 var(--font-ui); color: var(--ink-muted); margin-inline-start: var(--space-2); }
      </style>
      <div class="shop">
        <button class="card raised p" type="button" aria-label="Open Field jacket, 128 dollars">
          <span class="img" aria-hidden="true"><svg viewBox="0 0 160 100"><path class="fill-accent" d="M62 14L80 22L98 14L122 26L136 66L122 71L112 48V90H48V48L38 71L24 66L38 26Z"/>
            <path d="M80 22V90M62 14L80 34L98 14" fill="none" style="stroke: var(--on-accent)" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>
            <path d="M56 64H70M90 64H104" style="stroke: var(--on-accent)" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg></span>
          <b>Field jacket <span>$128</span></b>
          <span>Waxed cotton · 4 colours</span>
        </button>
        <div class="side">
          <div class="icons">
            <button class="icon p" type="button" aria-label="Save"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>
            <button class="icon p" type="button" aria-label="Share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7 9l5-5 5 5M5 14v5h14v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <button class="icon p" type="button" aria-label="Compare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h13M14 4l3 3-3 3M20 17H7M10 14l-3 3 3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </div>
          <button class="btn cta p" type="button">Add to bag</button>
          <div class="num"></div>
          <p class="caption cap" style="text-align:start"></p>
        </div>
      </div>`;
    const shop = stage.querySelector('.shop'), num = stage.querySelector('.num'), cap = stage.querySelector('.cap');
    let token = 0;

    return (s, changed) => {
      shop.style.setProperty('--s', s.scale);
      const w = stage.querySelector('.card').offsetWidth || 300, bw = stage.querySelector('.cta').offsetWidth || 180;
      const edge = ((bw * (1 - s.scale)) / 2).toFixed(1);
      shop.style.setProperty('--sc', String(1 - ((1 - s.scale) * bw) / w));
      num.innerHTML = `${s.scale.toFixed(2)}<small>edges move ${edge}px, card included</small>`;
      cap.textContent = s.scale >= 0.995 ? 'No give at all. Press and hold anything: did it register? On a phone, people tap again to make sure.'
        : s.scale >= 0.94 ? 'Press and hold any of these. A few pixels of give, instant on press, soft on release: it feels like a real key.'
        : 'Too much: the button looks like it is being crushed, and the card visibly lurches.';
      const press = () => {
        const my = ++token;
        shop.classList.add('pressed');
        kit.after(450, () => { if (my === token) shop.classList.remove('pressed'); });
      };
      if (changed === 'press') press();
      // Spot the problem hides the Press button, so press for the reader, twice.
      if (kit.quiz && changed !== 'press') { kit.after(700, press); kit.after(1900, press); }
    };
  },
});
