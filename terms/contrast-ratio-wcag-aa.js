import { term, range } from '../kit/term.js';

// For a grey (chroma 0) OKLCH lightness L, relative luminance is exactly L³.
const Y = (pct) => (pct / 100) ** 3;
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
// Position on a log scale from 1:1 to 21:1.
const pos = (r) => (Math.log(r) / Math.log(21)) * 100;

export default term({
  hook: '4.5 to 1: the number between grey text that looks elegant and text people can read',
  explain: [
    'Contrast ratio compares the luminance of text and its background, from 1:1 (identical) to 21:1 (black on white). It is computed from measured light, not from how different the colours feel.',
    'WCAG level AA asks for at least 4.5:1 for body text and 3:1 for large text (about 24px, or 19px bold) and for icons and input borders. Level AAA raises body text to 7:1.',
  ],
  why: 'Light grey text looks refined on a calibrated studio monitor. On a cheap laptop, in sunlight, or with ageing eyes, it disappears. Failing 4.5:1 is among the most common audit findings, and in many countries a legal one.',
  rules: [
    'Body text: at least 4.5:1 against its actual background.',
    'Large text (24px, or 19px bold), icons and input borders: at least 3:1.',
    'Measure placeholder, disabled-looking and muted text too; they still need to be read.',
    'Check both themes: a grey that passes on white can fail on dark grey.',
  ],
  related: ['oklch-perceptual-uniformity', 'neutral-ramp', 'overlays-scrims', 'colour-never-the-only-signal'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .faint { opacity: .28; transition: opacity .4s var(--ease-out); }
      :host(:hover) .faint, :host(:focus-within) .faint { opacity: 1; }
      .glyph { font: 700 40px/1 var(--font-display); }
    </style>
    <rect class="fill-surface" x="8" y="14" width="68" height="72" rx="10"/>
    <rect class="fill-surface" x="84" y="14" width="68" height="72" rx="10"/>
    <text class="glyph fill-ink faint" x="42" y="62" text-anchor="middle">Aa</text>
    <text class="glyph fill-ink" x="118" y="62" text-anchor="middle">Aa</text>
    <circle class="fill-accent" cx="140" cy="24" r="7"/>
    <path d="M136.5 24 l2.4 2.4 4.6-4.8" style="stroke:var(--on-accent);fill:none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'Two cards with the letters Aa: on the left barely visible, on the right crisp and dark with a tick',

  controls: {
    text: range({ label: 'Text', min: 0, max: 100, value: 66, unit: '%' }),
    bg: range({ label: 'Background', min: 0, max: 100, value: 99, unit: '%' }),
  },

  spot: {
    scene: 'A blog card on a white page',
    broken: { text: 74, bg: 99 },
    fixed: { text: 35, bg: 99 },
    answer: 'The pale grey text sits at about 2.2:1 against white, so it fades on a dim laptop or in sunlight. Darken it until body text reaches at least 4.5:1.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        /* Neutral backing: the chapter tint on the stage would skew how light the specimen looks. */
        .wrap { display: grid; gap: var(--space-5); align-items: center; padding: var(--space-4); border-radius: var(--radius-4);
                background: light-dark(oklch(97% 0 0), oklch(14% 0 0)); }
        @container (min-width: 680px) { .wrap { grid-template-columns: 1.1fr 1fr; } }
        .spec { background: var(--bg-c); color: var(--fg-c); border-radius: var(--radius-4); padding: var(--space-6) var(--space-5);
                box-shadow: inset 0 0 0 1px oklch(50% 0 0 / .2); display: grid; gap: var(--space-3); }
        .spec .over { font: 600 var(--step--1) / 1.2 var(--font-ui); }
        .spec h4 { margin: 0; font: 650 var(--step-3) / 1.1 var(--font-display); letter-spacing: -0.01em; }
        .spec p { margin: 0; font-size: var(--step-0); line-height: 1.55; max-inline-size: 44ch; }
        .spec small { font-size: var(--step--1); }
        .read { display: grid; gap: var(--space-4); }
        .num { font: 650 clamp(3rem, 12cqi, 5rem) / .9 var(--font-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
        .num span { font-size: .45em; color: var(--ink-muted); letter-spacing: 0; margin-inline-start: .1em; }
        .scale { position: relative; block-size: 10px; border-radius: 99px; margin-block: var(--space-5) var(--space-4);
                 background: linear-gradient(90deg, color-mix(in oklch, var(--danger) 55%, transparent) 0 36%, color-mix(in oklch, var(--warning) 60%, transparent) 36% 49.4%, color-mix(in oklch, var(--success) 45%, transparent) 49.4% 63.9%, color-mix(in oklch, var(--success) 85%, transparent) 63.9%); }
        .tick { position: absolute; inset-block: -5px; inline-size: 2px; background: var(--ink); border-radius: 1px; }
        .tick b { position: absolute; inset-block-start: -18px; translate: -50% 0; font: 600 10px var(--font-mono); color: var(--ink-muted); white-space: nowrap; }
        .knob { position: absolute; inset-block-start: 50%; inline-size: 18px; block-size: 18px; border-radius: 99px; translate: -50% -50%;
                background: var(--surface-raised); box-shadow: 0 0 0 3px var(--ink), var(--shadow-2); transition: left var(--dur-2) var(--ease-out); }
        .badges { display: grid; gap: var(--space-2); }
        .badge { display: flex; justify-content: space-between; gap: var(--space-3); align-items: center; padding: 8px 12px;
                 border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font-size: var(--step--1); }
        .badge b { font: 650 var(--step--1) var(--font-ui); white-space: nowrap; }
        .badge.ok b { color: var(--success); } .badge.no b { color: var(--danger); }
        .badge .need { font-family: var(--font-mono); color: var(--ink-muted); white-space: nowrap; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="wrap">
        <div class="spec" role="img" aria-label="Sample card using the chosen text and background lightness">
          <span class="over">Field notes · 4 min read</span>
          <h4>Light grey is a whisper</h4>
          <p>On your monitor this paragraph might look calm and refined. On a phone in sunlight it is the first thing to disappear.</p>
          <small>Updated 2 days ago</small>
        </div>
        <div class="read">
          <div class="num" aria-live="polite"></div>
          <div class="scale" aria-hidden="true">
            <i class="tick" style="left:36%"><b>3</b></i><i class="tick" style="left:49.4%"><b>4.5</b></i><i class="tick" style="left:63.9%"><b>7</b></i>
            <i class="knob"></i>
          </div>
          <div class="badges"></div>
        </div>
      </div>
      <p class="caption"></p>`;
    const spec = stage.querySelector('.spec');
    const num = stage.querySelector('.num');
    const knob = stage.querySelector('.knob');
    const badges = stage.querySelector('.badges');
    const caption = stage.querySelector('.caption');
    // Quiz mode: the meter and pass/fail badges would name the answer.
    if (kit.quiz) stage.querySelector('.read').style.display = 'none';

    return (s) => {
      spec.style.setProperty('--fg-c', `oklch(${s.text}% 0 0)`);
      spec.style.setProperty('--bg-c', `oklch(${s.bg}% 0 0)`);
      const r = ratio(Y(s.text), Y(s.bg));
      const shown = Math.floor(r * 100) / 100; // never round up into a pass
      num.innerHTML = `${shown.toFixed(2)}<span>:1</span>`;
      knob.style.left = `${pos(r)}%`;
      const rows = [['Body text', 'AA', 4.5], ['Large text and icons', 'AA', 3], ['Body text', 'AAA', 7]];
      badges.innerHTML = rows.map(([what, lvl, need]) => `<div class="badge ${r >= need ? 'ok' : 'no'}">
        <span>${what} <span class="need">≥ ${need}:1</span></span><b>${r >= need ? '✓ Passes' : '✕ Fails'} ${lvl}</b></div>`).join('');
      caption.textContent = r < 3
        ? `${shown.toFixed(2)}:1 fails everything. Darken the text until the needle crosses 4.5.`
        : r < 4.5
          ? `${shown.toFixed(2)}:1: fine for a 24px heading, too faint for the paragraph. Body text needs 4.5:1.`
          : r < 7
            ? `${shown.toFixed(2)}:1 passes AA for every text size. That is the line to stay above.`
            : `${shown.toFixed(2)}:1: comfortably readable, even in sunlight.`;
    };
  },
});
