import { term, range } from '../kit/term.js';

const page = (kind) => `
  <div class="mock ${kind}" aria-hidden="true">
    <nav><i class="logo"></i><span>Product</span><span>Pricing</span><span>Docs</span></nav>
    <h3>Ship invoices in one click</h3>
    <p>Send, track and chase payments without spreadsheets. Free for your first 20 clients.</p>
    <div class="ctas"><span class="b1">Start free trial</span><span class="b2">Book a demo</span><span class="b3">See pricing</span></div>
    <div class="feats">${['Auto reminders', 'Card and bank', 'Live dashboard'].map((f) => `<div><i></i><b>${f}</b></div>`).join('')}</div>
  </div>`;

export default term({
  hook: 'Blur your eyes. Whatever is still there is what people see first',
  explain: [
    'The squint test is a quick hierarchy check: squint at the screen (or blur a screenshot) until the words are unreadable. Detail disappears and only big, dark, high-contrast shapes survive.',
    'If one or two shapes stand out, and they are the headline and the main action, the hierarchy works. If the page turns into an even grey fog, every element is shouting at the same volume and nothing leads.',
  ],
  why: 'People do not read a screen, they scan it, and the first pass is roughly a blurred one. Designers have used this trick for decades because it is free, takes five seconds and catches "too many equal buttons" before anyone builds it.',
  rules: [
    'Blur a screenshot by 5–10px and name the first thing you see; it should be the primary action or headline.',
    'Aim for one dominant shape per screen, two at most.',
    'If everything survives the blur, demote something: lighter, smaller or quieter.',
    'Run it on every new screen and after every "can we make this bolder?" request.',
  ],
  related: ['visual-hierarchy', 'button-hierarchy', 'weight-contrast', 'von-restorff-effect', 'accent-colour-60-30-10-rule'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .fog { filter: blur(3.5px); transition: filter .5s var(--ease-out); }
      :host(:hover) .fog { filter: blur(0); }
    </style>
    <path class="stroke-ink" d="M52 22 Q80 4 108 22" stroke-width="4" stroke-linecap="round"/>
    <path class="stroke-ink" d="M58 22 l-4 6 M70 16 l-2 7 M80 14 v7 M90 16 l2 7 M102 22 l4 6" stroke-width="3" stroke-linecap="round"/>
    <g class="fog">
      <rect class="fill-ink" x="28" y="40" width="80" height="12" rx="3"/>
      <rect class="fill-muted" x="28" y="58" width="104" height="5" rx="2"/>
      <rect class="fill-muted" x="28" y="67" width="88" height="5" rx="2"/>
      <rect class="fill-accent" x="28" y="80" width="42" height="12" rx="4"/>
      <rect class="fill-muted" x="76" y="82" width="26" height="8" rx="3"/>
    </g>
  </svg>`,
  thumbAlt: 'A nearly closed eye looking at a fuzzy page where only a dark heading bar and one bright button remain distinct',

  controls: {
    blur: range({ label: 'Squint', min: 0, max: 12, step: 1, value: 6, unit: 'px' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .compare { align-items: start; }
        .frame { border-radius: var(--radius-3); overflow: hidden; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .mock { display: grid; gap: var(--space-3); padding: var(--space-4); filter: blur(var(--b, 0px)); transition: filter var(--dur-3) var(--ease-out); }
        nav { display: flex; gap: var(--space-3); align-items: center; font-size: var(--step--1); color: var(--ink-muted); }
        nav .logo { inline-size: 18px; block-size: 18px; border-radius: 5px; background: var(--ink); margin-inline-end: auto; }
        h3 { font: 650 var(--step-3) / 1.08 var(--font-display); max-inline-size: 14ch; }
        .mock p { font-size: var(--step--1); color: var(--ink-muted); max-inline-size: 38ch; }
        .ctas { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
        .ctas span { padding: 10px 14px; border-radius: var(--radius-2); font: var(--text-label); }
        .lead .b1 { background: var(--accent); color: var(--on-accent); }
        .lead .b2 { color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .lead .b3 { color: var(--ink-muted); padding-inline: 4px; }
        .feats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); margin-block-start: var(--space-2); }
        .feats div { display: grid; gap: 6px; font-size: var(--step--2); color: var(--ink-muted); }
        .feats i { block-size: 20px; inline-size: 20px; border-radius: 6px; background: var(--accent-soft); }
        .feats b { font-weight: 500; }
        /* Everything at one volume: same weight, same strength, all of it loud. */
        .flat nav { color: var(--ink); font-weight: 700; }
        .flat h3 { font: 700 var(--step-0) / 1.3 var(--font-ui); max-inline-size: none; }
        .flat p { color: var(--ink); font-weight: 600; }
        .flat .ctas span { background: var(--ink); color: var(--surface); }
        .flat .feats div { color: var(--ink); }
        .flat .feats i { background: var(--ink); }
        .flat .feats b { font-weight: 700; }
        .cap { color: var(--ink-muted); max-inline-size: 64ch; min-block-size: 3lh; text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="compare">
          <figure class="panel" data-verdict="bad"><figcaption>✕ Everything equally loud</figcaption><div class="frame">${page('flat')}</div></figure>
          <figure class="panel" data-verdict="good"><figcaption>✓ One thing leads</figcaption><div class="frame">${page('lead')}</div></figure>
        </div>
        <p class="cap caption" aria-live="polite"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const cap = stage.querySelector('.cap');
    return (s) => {
      wrap.style.setProperty('--b', `${s.blur}px`);
      cap.innerHTML = s.blur === 0
        ? '<strong>Sharp, both pages read fine.</strong> Same words, same layout. Drag the slider to squint.'
        : s.blur < 4
          ? `<strong>Blurred ${s.blur}px:</strong> the words are going. Keep going until you can't read anything.`
          : `<strong>Blurred ${s.blur}px:</strong> in “One thing leads”, a big heading and the accent button survive, so you know where to look and what to press. In “Everything equally loud”, a dozen dark shapes compete and nothing leads.`;
    };
  },
});
