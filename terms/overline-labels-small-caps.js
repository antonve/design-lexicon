import { term, choice, toggle } from '../kit/term.js';

const LABELS = {
  none: 'No label: the reader has to work out from the headline alone what kind of story this is.',
  shout: 'Bold caps at full size: the label shouts as loud as the headline, so the two fight for first place.',
  overline: 'Overline: 12px, semibold, uppercase, tracked +0.14em, in the accent. It names the section, then gets out of the headline’s way.',
};

export default term({
  hook: 'A whisper above the headline: tiny, tracked capitals that name it without competing',
  explain: [
    'An overline (also called an eyebrow or kicker) is a short label set above a heading, usually small, uppercase, widely tracked and sometimes in the accent colour: "CASE STUDY", "STEP 2 OF 3", "PRICING".',
    'Small caps are capital letters drawn at about the height of lowercase letters. Use `font-variant-caps: all-small-caps` for acronyms like NASA or HTML inside running text, so they sit in the line instead of shouting out of it.',
  ],
  why: 'Full-size caps are the loudest thing in typography, and acronyms in a paragraph look like yelling. That is why magazine and SaaS sites put a tiny tracked label above section headings: clarity at a fraction of the volume.',
  rules: [
    'Overlines: 11–13px, weight 600, uppercase, letter-spacing +0.08em to +0.15em.',
    'Keep the overline to one to three words, and never let it outweigh the heading.',
    'Set acronyms in running text with `all-small-caps` and a touch of tracking.',
    'Use one overline per section at most; if every card has one, none of them help.',
  ],
  related: ['tracking-letter-spacing', 'type-scale', 'visual-hierarchy', 'weight-contrast'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ov rect { transition: translate .4s var(--ease-out); }
      :host(:hover) .ov rect:nth-child(2), :host(:focus-within) .ov rect:nth-child(2) { translate: 3px 0; }
      :host(:hover) .ov rect:nth-child(3), :host(:focus-within) .ov rect:nth-child(3) { translate: 6px 0; }
      :host(:hover) .ov rect:nth-child(4), :host(:focus-within) .ov rect:nth-child(4) { translate: 9px 0; }
    </style>
    <g class="fill-accent ov"><rect x="18" y="16" width="6" height="6" rx="1"/><rect x="28" y="16" width="6" height="6" rx="1"/><rect x="38" y="16" width="6" height="6" rx="1"/><rect x="48" y="16" width="6" height="6" rx="1"/></g>
    <rect class="fill-ink" x="18" y="30" width="124" height="16" rx="3"/>
    <rect class="fill-ink" x="18" y="51" width="84" height="16" rx="3"/>
    <g class="fill-muted"><rect x="18" y="76" width="124" height="5" rx="2.5"/><rect x="18" y="86" width="96" height="5" rx="2.5"/></g>
  </svg>`,
  thumbAlt: 'A row of tiny, widely spaced accent squares sitting above a thick two-row heading and some body copy',

  controls: {
    label: choice({ label: 'Label', options: { none: 'None', shout: 'Bold caps', overline: 'Overline' }, value: 'shout' }),
    smcp: toggle({ label: 'Small caps acronyms', value: false }),
  },

  spot: {
    scene: 'A feature article on a travel magazine site',
    broken: { label: 'shout', smcp: false },
    fixed: { label: 'overline', smcp: true },
    answer: 'A big bold all-caps label outshouts the headline, and full-size acronyms poke out of the paragraph. A small tracked overline and small-caps acronyms keep the capitals but drop the volume.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        article { max-inline-size: 40rem; margin-inline: auto; padding: clamp(var(--space-5), 5cqi, var(--space-6)); display: grid; gap: var(--space-3); }
        .lab { margin: 0; overflow: hidden; transition: font-size var(--dur-3) var(--ease-out), letter-spacing var(--dur-3) var(--ease-out), color var(--dur-3), opacity var(--dur-2); }
        .none .lab { opacity: 0; block-size: 0; margin-block-end: calc(-1 * var(--space-3)); }
        .shout .lab { font: 800 clamp(1.5rem, 1.1rem + 2cqi, 2rem)/1.1 var(--font-ui); text-transform: uppercase; letter-spacing: 0; color: var(--ink); }
        .overline .lab { font: 650 12px/1.3 var(--font-ui); text-transform: uppercase; letter-spacing: .14em; color: var(--accent-ink); }
        h3 { margin: 0; font: 620 clamp(1.6rem, 1.2rem + 2.2cqi, 2.2rem)/1.1 var(--font-display); letter-spacing: -.015em; text-wrap: balance; }
        p.body { margin: var(--space-2) 0 0; font: 400 17px/1.65 var(--font-display); font-variation-settings: 'opsz' 16; color: var(--ink); }
        abbr { text-decoration: none; transition: letter-spacing var(--dur-3) var(--ease-out); }
        .sc abbr { font-variant-caps: all-small-caps; letter-spacing: .05em; }
        .hit abbr { box-shadow: 0 2px 0 var(--accent-soft); }
        .spec { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-block-start: var(--space-3); }
        .spec code { font-size: 12px; }
        .say { margin: var(--space-4) 0 0; }
      </style>
      <article class="raised hit">
        <p class="lab">Field report</p>
        <h3>The slow, surprising comeback of the night train</h3>
        <p class="body">Sleeper lines that the <abbr>EU</abbr> wrote off in the 2000s are running full again. <abbr>SNCF</abbr>, <abbr>ÖBB</abbr> and <abbr>DB</abbr> have ordered new carriages, and <abbr>UNESCO</abbr> now lists one route as a cultural journey.</p>
      </article>
      <div class="spec" aria-label="Current styles"></div>
      <p class="say caption" aria-live="polite"></p>`;
    const art = stage.querySelector('article');
    const spec = stage.querySelector('.spec');
    const say = stage.querySelector('.say');

    return (s) => {
      art.className = `raised hit ${s.label}${s.smcp ? ' sc' : ''}`;
      spec.innerHTML = [
        s.label === 'overline' ? 'text-transform: uppercase' : null,
        s.label === 'overline' ? 'letter-spacing: 0.14em' : null,
        s.smcp ? 'font-variant-caps: all-small-caps' : null,
      ].filter(Boolean).map((c) => `<code>${c}</code>`).join('');
      say.textContent = `${LABELS[s.label]} ${s.smcp
        ? 'Small caps: the acronyms shrink to the height of lowercase, so the sentence reads evenly again.'
        : 'Full-size acronyms poke up out of the line like shouting; switch on small caps.'}`;
    };
  },
});
