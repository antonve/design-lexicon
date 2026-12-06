import { term, range } from '../kit/term.js';

const TEXT = 'Good paragraphs are built for the trip back. When your eye reaches the end of a line it has to swing all the way to the left edge and find the start of the next one. On a short line that jump is tiny and you barely notice it. On a very long line the jump is long, the target is vague, and every so often you land on the wrong row and read the same sentence twice. Very short lines have the opposite problem: you spend more time jumping than reading.';

export default term({
  hook: '45 to 75 characters a line: long enough to flow, short enough to find your way back',
  explain: [
    'Measure is the length of a line of text, counted in characters. The comfortable range for body copy is about 45–75 characters, with 66 often quoted as the ideal.',
    'In CSS, cap the text container with the `ch` unit, but mind what it measures: the width of a "0", which is wider than an average letter. In a typical sans `65ch` holds about 90 characters; `max-inline-size: 48ch` gives about 65.',
  ],
  why: 'Past about 80 characters readers lose their place on the sweep back and re-read lines; below about 40 the text feels choppy. That is why news sites leave wide margins on a big monitor instead of filling it.',
  rules: [
    'Cap body text at 45–75 characters; in a proportional face `max-inline-size: 48ch` gives about 65.',
    'Let the container stay narrow on wide screens; use the margins for whitespace.',
    'Captions and sidebars can go down to about 30–40 characters.',
    'Longer lines need a little more line height to help the return sweep.',
  ],
  related: ['content-max-width', 'line-height-leading', 'text-wrap-balance-pretty', 'whitespace-negative-space'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .eye { stroke-dasharray: 120; stroke-dashoffset: 0; }
      :host(:hover) .eye, :host(:focus-within) .eye { animation: sweep 1.1s var(--ease-in-out); }
      @keyframes sweep { from { stroke-dashoffset: 120; } }
    </style>
    <rect class="fill-accent-soft" x="30" y="10" width="100" height="80" rx="4"/>
    <g class="fill-ink"><rect x="38" y="22" width="84" height="7" rx="3.5"/><rect x="38" y="46" width="80" height="7" rx="3.5"/><rect x="38" y="70" width="56" height="7" rx="3.5"/></g>
    <path class="stroke-accent eye" stroke-width="2.5" stroke-linecap="round" fill="none" d="M124 33 C 118 42, 60 34, 40 41"/>
    <path class="stroke-accent" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M45 37 L40 41 L46 44"/>
    <path class="stroke-muted" stroke-width="2" d="M30 4 V0 M130 4 V0 M30 2 H130"/>
  </svg>`,
  thumbAlt: 'A narrow column of copy with a curved arrow sweeping from the right end of one row back to the start of the next',

  controls: {
    width: range({ label: 'Characters', min: 20, max: 120, value: 100 }),
  },

  spot: {
    scene: 'An article page on a laptop',
    broken: { width: 115 },
    fixed: { width: 65 },
    answer: 'Each line runs well past 100 characters, so the eye\'s trip back to the left edge is long and lands on the wrong row. Capping the column at 45–75 characters makes the return sweep easy.',
  },

  demo(stage, kit) {
    const LO = 20, HI = 120;
    const pct = (v) => `${((Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO)) * 100}%`;
    stage.innerHTML = `
      <style>
        .col { inline-size: var(--w); padding: var(--space-4) var(--space-5);
               box-shadow: inset -3px 0 0 var(--accent); }
        .col p { margin: 0; font-size: 17px; line-height: 1.6; }
        .probe { position: absolute; visibility: hidden; white-space: nowrap; font-size: 17px; }
        .read { display: grid; gap: var(--space-3); margin-block-start: var(--space-5); max-inline-size: 40rem; margin-inline: auto; }
        :host([data-quiz]) .read { visibility: hidden; } /* the count, verdict and meter all give the answer */
        .head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }
        .num { font: 650 var(--step-2)/1.1 var(--font-display); font-variant-numeric: tabular-nums; }
        .num b { color: var(--accent-ink); font-weight: inherit; }
        .meter { position: relative; block-size: 12px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); margin-block: 4px 18px; }
        .zone { position: absolute; inset-block: 0; inset-inline-start: ${pct(45)}; inline-size: calc(${pct(75)} - ${pct(45)});
                background: color-mix(in oklch, var(--success) 32%, transparent); border-radius: 99px; }
        .tick { position: absolute; inset-block-start: 16px; translate: -50% 0; font: 500 11px/1 var(--font-mono); color: var(--ink-faint); }
        .tick.z { color: var(--success); font-weight: 600; }
        .needle { position: absolute; inset-block: -5px; inline-size: 4px; margin-inline-start: -2px; border-radius: 2px; background: var(--accent);
                  box-shadow: 0 0 0 2px var(--surface); transition: inset-inline-start var(--dur-3) var(--ease-out); }
        .chip.bad { background: color-mix(in oklch, var(--danger) 16%, transparent); color: var(--danger); }
        .chip.good { background: color-mix(in oklch, var(--success) 16%, transparent); color: var(--success); }
        .why { margin: 0; }
        .head { justify-content: center; }
      </style>
      <div class="col surface"><p>${TEXT}</p></div>
      <span class="probe" aria-hidden="true" data-overflow-ok>${TEXT}</span>
      <div class="read">
        <div class="head"><span class="num"></span><span class="chip"></span></div>
        <div class="meter" aria-hidden="true"><i class="zone"></i>
          ${[20, 45, 75, 120].map((v) => `<span class="tick${v === 45 || v === 75 ? ' z' : ''}" style="inset-inline-start:${pct(v)}">${v}</span>`).join('')}
          <i class="needle"></i></div>
        <p class="why caption" aria-live="polite"></p>
      </div>`;
    const col = stage.querySelector('.col');
    const p = col.querySelector('p');
    const probe = stage.querySelector('.probe');
    const needle = stage.querySelector('.needle');
    const num = stage.querySelector('.num');
    const chip = stage.querySelector('.chip');
    const why = stage.querySelector('.why');
    let want = 100;
    let zoom = 1;

    // Characters per line = the text column's real width ÷ the font's real average character width.
    const read = () => {
      const avg = probe.getBoundingClientRect().width / TEXT.length;
      if (!avg) return;
      const cpl = Math.round(p.getBoundingClientRect().width / zoom / avg); // the column is zoomed; the probe is not
      needle.style.insetInlineStart = pct(cpl);
      const [k, word, line] = cpl < 45 ? ['bad', 'Choppy', 'Your eye jumps back every few words, and the rag gets ragged.']
        : cpl <= 75 ? ['good', 'Comfortable', 'Long enough to get into a rhythm, short enough to find the next line.']
        : ['bad', 'Too long', 'The trip back to the left edge is long enough to land on the wrong line.'];
      num.innerHTML = `<b>${cpl}</b> characters per line`;
      chip.className = `chip ${k}`;
      chip.textContent = `${k === 'good' ? '✓' : '✕'} ${word}`;
      why.textContent = line;
    };
    const size = () => {
      // Convert characters to pixels with the font's measured average character width (`ch` is only the width of "0").
      const avg = probe.getBoundingClientRect().width / TEXT.length || 8;
      const need = want * avg + 48; // text + the column's padding (2 × --space-5)
      col.style.setProperty('--w', `${need}px`);
      // Narrow screen: shrink the whole column rather than wrap it, so every line length stays reachable.
      zoom = Math.min(1, (stage.clientWidth - 48) / need) || 1;
      col.style.zoom = zoom;
    };
    const ro = new ResizeObserver(() => { size(); read(); });
    ro.observe(stage); ro.observe(probe);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      want = s.width;
      size();
      read();
    };
  },
});
