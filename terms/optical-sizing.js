import { term, choice } from '../kit/term.js';

const MODES = {
  auto: { big: null, small: null, say: 'Auto: each size gets its own cut. The headline is crisp and high-contrast; the caption is sturdy, a little wider and more open, so it survives at 11px.' },
  text: { big: 9, small: 9, say: 'Text cut everywhere: the caption is fine, but the headline looks blunt and heavy, like small print photocopied at 1000%.' },
  display: { big: 144, small: 144, say: 'Display cut everywhere: the headline is fine, but the caption’s hairlines and tight spacing vanish at 11px. Look at the magnified letters.' },
};

export default term({
  hook: 'Small text needs sturdier letters than big text: one drawing can\u2019t serve every size',
  explain: [
    'Metal type was cut separately for each size: small sizes got thicker hairlines, larger counters and looser spacing, big sizes got delicate contrast and tight fits. Scaling one drawing up and down loses that.',
    'Variable fonts with an optical size axis (`opsz`) bring it back. With `font-optical-sizing: auto` (the default) the browser picks the matching design for every font size automatically.',
  ],
  why: 'A display face shrunk to caption size turns spindly; a text face blown up to a headline looks clumsy. That is why Apple’s system font switches from its Text to its Display cut at 20pt.',
  rules: [
    'Leave `font-optical-sizing: auto` on; never pin `opsz` in a global style.',
    'Prefer fonts with an `opsz` axis when one family has to cover 11px to 96px.',
    'Without one, give small text a little extra tracking and weight instead.',
  ],
  related: ['variable-fonts', 'type-scale', 'tracking-letter-spacing', 'weight-contrast'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { font-family: var(--font-display); }
      .thin { font-variation-settings: 'opsz' 144; font-weight: 400; }
      .thick { font-variation-settings: 'opsz' 9; font-weight: 400; }
      .lens { transition: scale .45s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .lens, :host(:focus-within) .lens { scale: 1.08; }
    </style>
    <text class="fill-ink g thin" x="8" y="80" font-size="80">a</text>
    <text class="fill-muted g thick" x="66" y="82" font-size="11">a</text>
    <g class="lens">
      <circle class="fill-surface" cx="116" cy="46" r="32"/>
      <text class="fill-accent g thick" x="116" y="66" font-size="54" text-anchor="middle">a</text>
      <circle class="stroke-accent" cx="116" cy="46" r="32" stroke-width="3"/>
    </g>
    <path class="stroke-accent" stroke-width="3" stroke-linecap="round" d="M93 69 L76 82"/>
  </svg>`,
  thumbAlt: 'A large elegant letter beside a tiny one; a magnifying lens shows the tiny one is drawn chunkier and wider',

  controls: {
    mode: choice({ label: 'Optical size', options: { auto: 'Auto', text: 'Text', display: 'Display' }, value: 'auto' }),
  },

  spot: {
    scene: 'A photo story: a big headline and a small photo caption from one font',
    broken: { mode: 'display' },
    fixed: { mode: 'auto' },
    answer: 'The caption uses the headline’s display cut, whose hairlines and tight spacing fall apart at 11px. Letting each size use its own optical size makes small text sturdier and keeps big text elegant.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-4); }
        @container (min-width: 700px) { .wrap { grid-template-columns: 1.25fr 1fr; } }
        .pane { padding: var(--space-4) var(--space-5) var(--space-5); display: grid; gap: var(--space-3); align-content: start; min-inline-size: 0; }
        .pane .top { display: flex; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap; }
        .opsz { font: 600 12px/1.2 var(--font-mono); color: var(--accent-ink); }
        .f { font-family: var(--font-display); font-weight: 400; font-variation-settings: 'SOFT' 0, 'WONK' 0; transition: font-variation-settings var(--dur-3) var(--ease-out); }
        .big { font-size: clamp(64px, 19cqi, 120px); line-height: .95; letter-spacing: -.01em; margin: 0; white-space: nowrap; }
        .small { font-size: 11px; line-height: 1.45; margin: 0; }
        .loupe { position: relative; block-size: 112px; border-radius: var(--radius-3); overflow: hidden; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .loupe .small { position: absolute; inset-inline-start: 14px; inset-block-start: 2px; white-space: nowrap; transform-origin: 0 0; scale: 6.5; }
        .loupe::after { content: '× 6.5'; position: absolute; inset-inline-end: 8px; inset-block-end: 8px; font: 600 11px/1 var(--font-mono); color: var(--ink-faint); }
        .say { margin: var(--space-4) 0 0; }
        :host([data-quiz]) .opsz { visibility: hidden; } /* the axis value names the concept */
      </style>
      <div class="wrap">
        <section class="pane surface" aria-label="Headline at display size">
          <div class="top"><span class="label lb">Headline</span><span class="opsz ob"></span></div>
          <p class="big f">Gather</p>
        </section>
        <section class="pane surface" aria-label="Caption at 11px, with a magnified copy">
          <div class="top"><span class="label">Caption · 11px</span><span class="opsz os"></span></div>
          <p class="small f">Photographed at dusk on the north ridge, after the rain.</p>
          <div class="loupe" aria-hidden="true"><p class="small f">at dusk</p></div>
        </section>
      </div>
      <p class="say caption" aria-live="polite"></p>`;
    const big = stage.querySelector('.big');
    const smalls = stage.querySelectorAll('.small');
    const ob = stage.querySelector('.ob');
    const os = stage.querySelector('.os');
    const say = stage.querySelector('.say');

    return (s) => {
      const m = MODES[s.mode];
      const set = (el, v) => { el.style.fontVariationSettings = `'SOFT' 0, 'WONK' 0${v ? `, 'opsz' ${v}` : ''}`; };
      set(big, m.big);
      for (const el of smalls) set(el, m.small);
      // In auto mode Fraunces' opsz tracks the font size, clamped to the axis range (9–144).
      const bigSize = Math.round(parseFloat(getComputedStyle(big).fontSize));
      stage.querySelector('.lb').textContent = `Headline · ${bigSize}px`;
      ob.textContent = `opsz ${m.big ?? Math.min(144, bigSize)}`;
      os.textContent = `opsz ${m.small ?? 11}`;
      say.textContent = m.say;
    };
  },
});
