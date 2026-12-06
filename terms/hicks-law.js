import { term, range, choice } from '../kit/term.js';

const POOL = ['Copy', 'Rename', 'Delete', 'Share', 'Archive', 'Duplicate', 'Move', 'Export', 'Print', 'Pin', 'Lock', 'Tag',
  'Merge', 'Split', 'Rotate', 'Crop', 'Resize', 'Undo', 'Redo', 'Sort', 'Filter', 'Group', 'Align', 'Flip',
  'Zoom', 'Save', 'Mute', 'Star', 'Hide', 'Cut', 'Paste', 'Link'];
const predict = (n) => Math.round(200 + 150 * Math.log2(n + 1));
const W = 320, H = 150, PAD = { l: 34, r: 10, t: 12, b: 26 };

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default term({
  hook: 'Every doubling of the menu adds one more beat before people choose',
  explain: [
    'Hick\'s law says the time to choose grows with the number of options, but logarithmically: about `log2(n + 1)`. Going from 2 to 4 choices costs about as much as going from 16 to 32.',
    'It holds when options are equally likely and the person has to consider them. A long but well-ordered list (alphabetical countries, grouped menus) lets people skip most of it, so structure matters as much as count.',
  ],
  why: 'Good pricing pages show three plans, not seven, and remote controls hide rare buttons behind a flap. Every option is a pause, and enough pauses add up to "this app is hard", or to no decision at all.',
  rules: [
    'Cut options before you design around them; every one must earn its place.',
    'Highlight one recommended choice when people are unsure.',
    'Group long lists into categories of 5 to 9, or sort them so people can skip.',
    'Split complex decisions into steps with a few choices each.',
  ],
  related: ['progressive-disclosure', 'sensible-defaults', 'cognitive-load', 'fittss-law', 'millers-law'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .alt { transition: opacity .4s; }
      :host(:hover) .alt, :host(:focus-within) .alt { opacity: .25; }
    </style>
    <g class="stroke-muted" stroke-width="3" stroke-linecap="round">
      <path class="alt" d="M30 50 C70 50 80 12 126 12"/><path class="alt" d="M30 50 C70 50 80 23 126 23"/>
      <path class="alt" d="M30 50 C70 50 80 34 126 34"/><path class="alt" d="M30 50 C70 50 80 66 126 66"/>
      <path class="alt" d="M30 50 C70 50 80 77 126 77"/><path class="alt" d="M30 50 C70 50 80 88 126 88"/>
    </g>
    <path class="stroke-accent" stroke-width="4" stroke-linecap="round" d="M30 50 L126 50"/>
    <g class="fill-muted">
      <circle class="alt" cx="130" cy="12" r="5"/><circle class="alt" cx="130" cy="23" r="5"/><circle class="alt" cx="130" cy="34" r="5"/>
      <circle class="alt" cx="130" cy="66" r="5"/><circle class="alt" cx="130" cy="77" r="5"/><circle class="alt" cx="130" cy="88" r="5"/>
    </g>
    <circle class="fill-accent" cx="130" cy="50" r="7"/>
    <circle class="fill-ink" cx="26" cy="50" r="8"/>
  </svg>`,
  thumbAlt: 'One dot with seven paths fanning out to seven endpoints; a single path is highlighted',

  controls: {
    n: range({ label: 'Options', min: 2, max: 32, step: 1, value: 16 }),
    order: choice({ label: 'Order', options: { az: 'A–Z', shuffled: 'Shuffled' }, value: 'az' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3 { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); align-items: start; }
        @container (min-width: 720px) { .wrap { grid-template-columns: 1.15fr 1fr; } }
        .task { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; justify-content: space-between; }
        .ask { font-size: var(--step-0); }
        .ask b { font: 650 var(--step-2) / 1 var(--font-display); color: var(--accent-ink); }
        .go { min-block-size: 40px; }
        .menu { display: grid; gap: 6px; padding: var(--space-3); margin-block-start: var(--space-3);
                grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); }
        .opt { min-block-size: 34px; padding: 0 var(--space-2); border: 0; border-radius: var(--radius-1); background: var(--surface-2);
               color: var(--ink); font-size: var(--step--1); cursor: pointer; text-align: start;
               transition: background-color var(--dur-2), color var(--dur-2); }
        .opt:hover { background: var(--accent-tint); }
        .idle .opt { color: transparent; cursor: default; pointer-events: none; }
        .idle .opt::before { content: ''; display: block; block-size: 6px; inline-size: 60%; border-radius: 99px; background: var(--block); }
        .opt.wrong { background: color-mix(in oklch, var(--danger) 20%, transparent); }
        .opt.right { background: var(--accent); color: var(--on-accent); }
        .side { display: grid; gap: var(--space-3); }
        .big { display: flex; gap: var(--space-5); flex-wrap: wrap; }
        .big div { display: grid; }
        .big b { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .big span { font-size: var(--step--1); color: var(--ink-muted); }
        .chart { max-inline-size: 440px; }
        .chart .axis { stroke: var(--line-strong); fill: none; }
        .chart .curve { stroke: var(--accent); stroke-width: 2.5; fill: none; }
        .chart .now { stroke: var(--ink-faint); stroke-dasharray: 3 4; }
        .chart .pt { fill: var(--ink); }
        .chart .pt.last { fill: var(--accent); stroke: var(--surface); stroke-width: 2; }
        .chart text { fill: var(--ink-muted); font: 500 10px var(--font-ui); }
        .note { margin: 0; text-align: start; }
      </style>
      <div class="wrap">
        <div>
          <div class="task"><p class="ask"></p><button class="btn go" type="button">Go</button></div>
          <div class="menu surface idle" role="group" aria-label="Menu"></div>
        </div>
        <div class="side">
          <div class="big">
            <div><b class="pred">–</b><span>predicted decision time</span></div>
            <div><b class="mine">–</b><span>your last pick</span></div>
          </div>
          <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Decision time against number of options">
            <path class="axis" d="M${PAD.l} ${PAD.t} V${H - PAD.b} H${W - PAD.r}"/>
            <path class="curve"/><line class="now" y1="${PAD.t}" y2="${H - PAD.b}"/>
            <g class="pts"></g><g class="ticks"></g>
          </svg>
          <p class="note caption" aria-live="polite"></p>
        </div>
      </div>`;
    const menu = stage.querySelector('.menu');
    const ask = stage.querySelector('.ask');
    const go = stage.querySelector('.go');
    const [pred, mine, note] = stage.querySelectorAll('.pred, .mine, .note');
    const curve = stage.querySelector('.curve');
    const now = stage.querySelector('.now');
    const pts = stage.querySelector('.pts');
    const ticks = stage.querySelector('.ticks');
    let n = 16;
    let order = 'az';
    let goal = '';
    let t0 = 0;
    let wrong = 0;
    const runs = [];

    const plot = () => {
      const yMax = Math.max(1200, ...runs.map((r) => r.ms)) * 1.08;
      const x = (k) => PAD.l + ((k - 1) / 31) * (W - PAD.l - PAD.r);
      const y = (ms) => H - PAD.b - (ms / yMax) * (H - PAD.t - PAD.b);
      curve.setAttribute('d', Array.from({ length: 32 }, (_, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)} ${y(predict(i + 1)).toFixed(1)}`).join(''));
      now.setAttribute('x1', x(n)); now.setAttribute('x2', x(n));
      pts.innerHTML = runs.map((r, i) => `<circle class="pt${i === runs.length - 1 ? ' last' : ''}" r="${i === runs.length - 1 ? 5 : 3.5}" cx="${x(r.n)}" cy="${y(r.ms)}"/>`).join('');
      const tickMs = yMax > 2400 ? 1000 : 500;
      let t = '';
      for (const k of [2, 8, 16, 32]) t += `<text x="${x(k)}" y="${H - 8}" text-anchor="middle">${k}</text>`;
      t += `<text x="${x(24)}" y="${H - 8}" text-anchor="middle">options</text>`;
      for (let ms = tickMs; ms < yMax; ms += tickMs) t += `<text x="${PAD.l - 6}" y="${y(ms) + 3}" text-anchor="end">${ms / 1000}s</text>`;
      ticks.innerHTML = t;
    };

    const round = () => {
      // A–Z keeps every word in the same place round after round, so the reader chooses among options they know.
      // Shuffled turns each round into a visual search, which grows in a straight line, not a logarithm.
      const words = order === 'az' ? POOL.slice(0, n).sort() : shuffle(POOL.slice(0, n));
      goal = words[Math.floor(Math.random() * n)];
      t0 = 0; wrong = 0;
      menu.classList.add('idle');
      menu.innerHTML = words.map((w) => `<button class="opt" type="button" tabindex="-1">${w}</button>`).join('');
      ask.innerHTML = `Find <b>${goal}</b>`;
      go.hidden = false;
    };

    go.addEventListener('click', (e) => {
      menu.classList.remove('idle');
      for (const b of menu.children) b.removeAttribute('tabindex');
      go.hidden = true;
      t0 = e.timeStamp;
      note.textContent = `Pick "${goal}" from ${n} options.`;
      menu.firstElementChild.focus({ preventScroll: true });
    });
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('.opt');
      if (!b || !t0) return;
      if (b.textContent !== goal) { b.classList.add('wrong'); wrong += 1; return; }
      const ms = Math.round(e.timeStamp - t0);
      b.classList.add('right');
      runs.push({ n, ms });
      if (runs.length > 12) runs.shift();
      mine.textContent = `${ms} ms`;
      const fmt = (v) => v.toLocaleString('en-GB');
      const miss = wrong ? ` after ${wrong} wrong pick${wrong > 1 ? 's' : ''}` : '';
      note.textContent = order === 'az'
        ? `You: ${fmt(ms)} ms${miss}. Hick predicts ${fmt(predict(n))} ms for a menu you know. Play a few rounds; you get closer as the layout sticks.`
        : `You: ${fmt(ms)} ms${miss}. Hick predicts ${fmt(predict(n))} ms, but a shuffled menu is a search, and search time grows in a straight line.`;
      plot();
      t0 = 0;
      kit.after(700, round);
    });

    return (s) => {
      n = s.n;
      order = s.order;
      pred.textContent = `${predict(n)} ms`;
      note.textContent = `${n} options. Press Go, then find the word. Each doubling of the menu adds about 150 ms.`;
      plot();
      round();
    };
  },
});
