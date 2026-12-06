import { term, range } from '../kit/term.js';

const START = 44; // start button size in px
const predict = (id) => Math.round(100 + 150 * id); // a typical mouse: ~100 ms to react, ~150 ms per bit

export default term({
  hook: 'Big and close is fast; small and far is slow. Every click pays that toll',
  explain: [
    'Fitts\'s law says the time to hit a target grows with its distance and shrinks with its size. The difficulty is `log2(distance / width + 1)`, measured in bits; each extra bit costs a mouse user roughly 150 ms.',
    'Because it is a logarithm, doubling the size of a small target helps a lot, while making a big target bigger barely helps. Edges and corners of the screen act as infinitely deep targets, because the pointer stops there.',
  ],
  why: 'Menu bars sit on the screen edge and context menus open at the pointer for this reason. Tiny close buttons and far-off primary actions cost time and cause misses, worst on touch and for hands with a tremor.',
  rules: [
    'Make touch targets at least 44 × 44 CSS px, even when the icon inside is 20 px.',
    'Put the next action near where the pointer or thumb already is.',
    'Make frequent and primary actions bigger; make destructive ones smaller and farther away.',
    'Pad the clickable area, not just the visible shape.',
  ],
  related: ['touch-targets-44pt', 'thumb-zone', 'button-hierarchy', 'hicks-law', 'touch-vs-pointer-input'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bull { transform-box: fill-box; transform-origin: center; transition: transform .4s var(--ease-spring); }
      :host(:hover) .bull, :host(:focus-within) .bull { transform: scale(1.25); }
    </style>
    <path class="stroke-muted" d="M30 70 Q70 20 112 50" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
    <path class="fill-ink" d="M18 60 L18 84 L24 78.5 L28 88 L32.5 86 L28.5 76.7 L36 76 Z"/>
    <g class="bull">
      <circle class="fill-accent-soft" cx="124" cy="50" r="26"/>
      <circle class="fill-accent" cx="124" cy="50" r="16"/>
      <circle class="fill-surface" cx="124" cy="50" r="6"/>
    </g>
  </svg>`,
  thumbAlt: 'A mouse pointer with a dotted path arcing towards a large round bullseye',

  controls: {
    size: range({ label: 'Target size', min: 16, max: 96, step: 8, value: 24, unit: 'px' }),
    dist: range({ label: 'Distance', min: 10, max: 100, step: 10, value: 100, unit: '%' }),
  },

  spot: {
    scene: 'Press Start, then click the round button as fast as you can',
    broken: { size: 16, dist: 100 },
    fixed: { size: 72, dist: 20 },
    answer: 'The button is 16 px wide and the full lane away, so every click is slow and many miss. Make it bigger and put it closer to where the pointer already is.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, ol { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); inline-size: min(100%, 720px); margin-inline: auto; }
        .stats { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-6); align-items: baseline; }
        .stat { display: grid; }
        .stat b { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .stat span { font-size: var(--step--1); color: var(--ink-muted); }
        .formula { font-family: var(--font-mono); font-size: var(--step--1); color: var(--ink-muted); }
        .lane { position: relative; block-size: 160px; padding: 0; overflow: hidden;
                background-image: radial-gradient(var(--line) 1px, transparent 1.5px); background-size: 16px 16px; }
        .start, .target { position: absolute; top: 50%; translate: 0 -50%; border: 0; cursor: pointer; border-radius: 99px; }
        .start { inset-inline-start: var(--space-3); inline-size: ${START}px; block-size: ${START}px; background: var(--ink); color: var(--surface);
                 font: var(--text-label); font-size: var(--step--2); }
        .target { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent);
                  transition: inline-size var(--dur-3) var(--ease-out), block-size var(--dur-3) var(--ease-out),
                              left var(--dur-3) var(--ease-out), background-color var(--dur-2); }
        .armed .target { background: var(--accent); animation: beckon 1s var(--ease-in-out) infinite alternate; }
        @keyframes beckon { to { box-shadow: inset 0 0 0 2px var(--accent), 0 0 0 8px var(--accent-soft); } }
        .ruler { position: absolute; inset-block-end: 14px; block-size: 1px; background: var(--ink-faint); pointer-events: none;
                 transition: inline-size var(--dur-3) var(--ease-out), left var(--dur-3) var(--ease-out); }
        .ruler::before, .ruler::after { content: ''; position: absolute; inset-block: -4px; inline-size: 1px; background: var(--ink-faint); }
        .ruler::before { inset-inline-start: 0; } .ruler::after { inset-inline-end: 0; }
        .ruler span.left { inset-inline-start: 0; translate: 0 0; }
        .ruler span { position: absolute; inset-inline-start: 50%; inset-block-end: 4px; translate: -50% 0;
                      font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); background: var(--surface); padding-inline: 4px; white-space: nowrap; }
        .note { margin: 0; min-block-size: 2.6em; }
        .log { list-style: none; padding: 0; display: grid; gap: 6px; }
        .log li { display: grid; grid-template-columns: minmax(0, 11em) 1fr 4.5em; gap: var(--space-3); align-items: center;
                  font-size: var(--step--1); font-variant-numeric: tabular-nums; }
        .log .bar { block-size: 8px; border-radius: 99px; background: var(--accent); min-inline-size: 4px; }
        .log .ms { text-align: end; font-weight: 600; }
        .log .k { color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      </style>
      <div class="wrap">
        <div class="stats">
          <div class="stat"><b class="id">–</b><span>difficulty</span></div>
          <div class="stat"><b class="pred">–</b><span>predicted, typical mouse</span></div>
          <p class="formula"></p>
        </div>
        <div class="lane surface">
          <button class="start" type="button">Start</button>
          <button class="target" type="button" aria-label="Target"></button>
          <div class="ruler" aria-hidden="true"><span></span></div>
        </div>
        <p class="note caption" aria-live="polite">Press Start, then hit the target as fast as you can. Change the size and distance, then try again.</p>
        <ol class="log" aria-label="Your times"></ol>
      </div>`;
    const lane = stage.querySelector('.lane');
    const start = stage.querySelector('.start');
    const target = stage.querySelector('.target');
    const ruler = stage.querySelector('.ruler');
    const [idEl, predEl, formula, note, log] = stage.querySelectorAll('.id, .pred, .formula, .note, .log');
    let s = { size: 24, dist: 100 };
    let t0 = 0;
    let misses = 0;
    const trials = [];

    const geometry = () => {
      const w = lane.clientWidth;
      const from = 12 + START / 2;
      const span = Math.max(0, w - 12 - START - 24 - s.size);
      const left = 12 + START + 12 + (span * s.dist) / 100;
      const d = Math.round(left + s.size / 2 - from);
      return { left, d, from, id: Math.log2(d / s.size + 1) };
    };
    const layout = () => {
      const g = geometry();
      target.style.left = `${g.left}px`;
      target.style.inlineSize = target.style.blockSize = `${s.size}px`;
      ruler.style.left = `${g.from}px`;
      ruler.style.inlineSize = `${g.d}px`;
      const tag = ruler.firstElementChild;
      tag.textContent = `${g.d} px away · ${s.size} px wide`;
      tag.classList.toggle('left', g.d < tag.offsetWidth); // a short ruler would push a centred label out of the lane
      idEl.textContent = `${g.id.toFixed(1)} bits`;
      predEl.textContent = `${predict(g.id)} ms`;
      formula.textContent = `log₂(${g.d} ÷ ${s.size} + 1)`;
      return g;
    };
    const ro = new ResizeObserver(layout);
    ro.observe(lane);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    start.addEventListener('click', (e) => {
      t0 = e.timeStamp; misses = 0;
      lane.classList.add('armed');
      note.textContent = 'Go!';
    });
    lane.addEventListener('click', (e) => {
      if (!t0 || e.target !== lane) return;
      misses += 1;
      note.textContent = `Missed. That is the other cost of a small target: ${misses} miss${misses > 1 ? 'es' : ''} so far.`;
    });
    target.addEventListener('click', (e) => {
      if (!t0) { note.textContent = 'Press Start first, then come back here.'; return; }
      const ms = Math.round(e.timeStamp - t0);
      t0 = 0;
      lane.classList.remove('armed');
      const g = geometry();
      trials.unshift({ ms, id: g.id, label: `${s.size} px · ${g.d} px away` });
      trials.length = Math.min(trials.length, 4);
      const max = Math.max(...trials.map((t) => t.ms), 1);
      log.innerHTML = trials.map((t) => `<li><span class="k">${t.label}</span><i class="bar" style="inline-size:${(t.ms / max) * 100}%"></i><span class="ms">${t.ms} ms</span></li>`).join('');
      note.textContent = `${ms} ms${misses ? ` and ${misses} miss${misses > 1 ? 'es' : ''}` : ''}. The law predicts ${predict(g.id)} ms for ${g.id.toFixed(1)} bits. Now make the target bigger or closer.`;
    });

    return (next) => { s = next; layout(); };
  },
});
