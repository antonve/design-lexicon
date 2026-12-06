import { term, choice, action } from '../kit/term.js';

const CARDS = { blank: { size: 8, free: 0, done: 19 }, head: { size: 10, free: 2, done: 34 } };
const CUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.5 1 2.5M12 3.5c0 1 1 1.5 1 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default term({
  hook: 'The closer the finish line looks, the faster people run for it',
  explain: [
    'The goal gradient effect: people put in more effort as they get closer to a goal. Runners sprint at the end, and loyalty-card holders buy more often as the last stamps approach.',
    'It works on perceived distance, not real distance. A card that starts with two free stamps needs exactly as many purchases as a blank one, but it feels 20% done, so people commit.',
  ],
  why: 'In a 2006 coffee-card study, Kivetz, Urminsky and Zheng found customers came back sooner with each stamp as the free coffee got closer. That is why setup checklists show how few steps are left.',
  rules: [
    'Show progress toward the goal, not just the work remaining.',
    'Count the steps people have already done; never start a bar at 0%.',
    'Break long flows into a few visible steps so the next milestone is always close.',
    'Celebrate the finish, then show the next goal.',
  ],
  related: ['zeigarnik-effect', 'stepper-wizard', 'onboarding-ftue', 'peak-end-rule', 'success-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .flag { transform-box: fill-box; transform-origin: left bottom; transition: transform .4s var(--ease-spring); }
      :host(:hover) .flag, :host(:focus-within) .flag { transform: rotate(-8deg); }
    </style>
    <path class="stroke-muted" d="M10 64 H138" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/>
    <g class="fill-accent"><circle cx="14" cy="64" r="4"/><circle cx="46" cy="64" r="4.5"/><circle cx="72" cy="64" r="5"/>
      <circle cx="93" cy="64" r="5.5"/><circle cx="109" cy="64" r="6"/><circle cx="121" cy="64" r="6.5"/><circle cx="130" cy="64" r="7"/></g>
    <path class="stroke-ink" d="M142 76 V22" stroke-width="3" stroke-linecap="round"/>
    <path class="fill-accent flag" d="M143 22 h18 l-6 8 l6 8 h-18z"/>
  </svg>`,
  thumbAlt: 'A row of dots that grow larger and closer together as they approach a flag',

  controls: {
    card: choice({ label: 'Loyalty card', options: { blank: 'Blank 8', head: '10 with 2 free' }, value: 'head' }),
    buy: action({ label: 'Buy a coffee' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: center; max-inline-size: 760px; margin-inline: auto; }
        .card { position: relative; display: grid; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-4); overflow: clip;
                background: linear-gradient(150deg, var(--surface-raised), var(--accent-tint)); box-shadow: var(--shadow-3), inset 0 0 0 1px var(--line); }
        .brand { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); }
        .brand h3 { font: 600 var(--step-2) / 1 var(--font-display); letter-spacing: -.01em; }
        .brand span { font: var(--text-label); color: var(--ink-muted); white-space: nowrap; }
        .stamps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-2); }
        .stamp { position: relative; aspect-ratio: 1; display: grid; place-items: center; border-radius: 99px; border: 2px dashed var(--line-strong); color: var(--ink-faint); }
        .stamp svg { inline-size: 55%; block-size: 55%; opacity: .35; transition: opacity var(--dur-3); }
        .stamp.on { border: 0; background: var(--accent); color: var(--on-accent); animation: thud var(--dur-3) var(--ease-spring); }
        .stamp.on svg { opacity: 1; }
        .stamp.gift { background: var(--accent-soft); color: var(--accent-ink); animation: none; }
        .stamp.gift::after { content: 'on us'; position: absolute; inset-block-end: -2px; font: var(--text-label); font-size: .6rem; padding: 0 4px; border-radius: 99px; background: var(--surface); color: var(--accent-ink); }
        @keyframes thud { from { scale: 1.5; opacity: 0; } }
        .prog { display: grid; gap: 6px; }
        .prog-top { display: flex; justify-content: space-between; font: var(--text-label); font-variant-numeric: tabular-nums; }
        .prog-top b { color: var(--accent-ink); }
        .track { block-size: 8px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); overflow: clip; }
        .track i { display: block; block-size: 100%; inline-size: var(--p); border-radius: inherit; background: var(--accent); transition: inline-size var(--dur-4) var(--ease-out); }
        .free { position: absolute; inset: 0; display: grid; place-content: center; gap: var(--space-2); text-align: center; background: color-mix(in oklch, var(--accent) 92%, transparent);
                color: var(--on-accent); font: 650 var(--step-3) / 1.1 var(--font-display); opacity: 0; scale: .9; pointer-events: none;
                transition: opacity var(--dur-3), scale var(--dur-4) var(--ease-spring); }
        .free small { font: var(--text-label); }
        .card.won .free { opacity: 1; scale: 1; }
        .study { display: grid; gap: var(--space-3); }
        .study .label { font-size: var(--step--2); }
        .bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px var(--space-3); align-items: center; opacity: .5; transition: opacity var(--dur-3); }
        .bar.me { opacity: 1; }
        .bar span { grid-column: 1 / -1; font-size: var(--step--1); }
        .bar .track { block-size: 12px; }
        .bar .track i { background: var(--line-strong); }
        .bar.me .track i { background: var(--accent); }
        .bar b { font: 700 var(--step-1) / 1 var(--font-ui); font-variant-numeric: tabular-nums; text-align: end; }
        .note { margin: 0; text-align: start; min-block-size: 3em; }
        .gaps { display: grid; gap: 6px; }
        .gaps ol { display: flex; align-items: flex-end; gap: 4px; block-size: 64px; margin: 0; padding: 0; list-style: none; }
        .gaps li { flex: 1; max-inline-size: 28px; display: grid; align-content: end; justify-items: center; gap: 2px;
                   font: var(--text-label); font-size: var(--step--2); font-variant-numeric: tabular-nums; color: var(--ink-muted); }
        .gaps li i { inline-size: 100%; block-size: calc(var(--d) * 6px); border-radius: 3px 3px 0 0; background: var(--accent);
                     animation: grow var(--dur-3) var(--ease-out); transform-origin: bottom; }
        @keyframes grow { from { scale: 1 0; } }
        .gaps ol:empty::before { content: 'No visits yet'; align-self: center; font-size: var(--step--1); color: var(--ink-faint); }
      </style>
      <div class="wrap">
        <div class="card" role="group" aria-label="Coffee loyalty card">
          <div class="brand"><h3>Daybreak</h3><span class="kind"></span></div>
          <div class="stamps"></div>
          <div class="prog"><div class="prog-top"><span class="left"></span><b class="pct"></b></div><div class="track"><i></i></div></div>
          <div class="free" aria-hidden="true">Free coffee<small>Card complete</small></div>
        </div>
        <div class="study">
          <div class="gaps"><span class="label">Days between your visits</span><ol aria-label="Days between visits"></ol></div>
          <span class="label">A cousin effect, endowed progress: who finished the card (Nunes and Drèze car-wash study, 2006)</span>
          <div class="bar" data-k="blank"><span>8 stamps, none given</span><div class="track"><i style="--p:19%"></i></div><b>19%</b></div>
          <div class="bar" data-k="head"><span>10 stamps, 2 given</span><div class="track"><i style="--p:34%"></i></div><b>34%</b></div>
          <p class="note caption" aria-live="polite"></p>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const card = $('.card'), stampsEl = $('.stamps'), note = $('.note'), fill = $('.prog .track i');
    const bars = [...stage.querySelectorAll('.bar')];
    const gaps = $('.gaps ol');
    let kind = 'head', bought = 0;
    // Days since the previous coffee, shrinking as the free one gets closer (the shape Kivetz et al. measured).
    const gapFor = (remaining, size) => Math.max(1, Math.round(6 * (remaining / size) ** 0.6));

    const draw = () => {
      const c = CARDS[kind], have = c.free + bought, left = c.size - have;
      [...stampsEl.children].forEach((el, i) => {
        el.classList.toggle('gift', i < c.free);
        el.classList.toggle('on', i < have);
        el.setAttribute('aria-label', i < c.free ? 'Stamp given free' : i < have ? 'Stamped' : 'Empty');
      });
      const pct = Math.round((have / c.size) * 100);
      fill.style.setProperty('--p', `${pct}%`);
      $('.left').textContent = left ? `${left} coffee${left > 1 ? 's' : ''} to go` : 'Done';
      $('.pct').textContent = `${pct}% there`;
      card.classList.toggle('won', left === 0);
      note.textContent = left === 0
        ? 'Free coffee. A smart shop now hands you the next card with one stamp already on it.'
        : bought === 0
          ? (kind === 'head' ? 'Eight coffees to go, but you are already 20% there. Already started feels like worth finishing.' : 'Eight coffees to go and 0% done. Same distance, but nothing has started, so it is easy to drop.')
          : left <= 2 ? `Only ${left} left, and the visits are bunching up: the goal is close enough to taste.` : `${bought} bought. Watch the days between visits as you keep pressing “Buy a coffee”.`;
    };
    const build = () => {
      const c = CARDS[kind];
      stampsEl.innerHTML = `<span class="stamp" role="img">${CUP}</span>`.repeat(c.size);
      $('.kind').textContent = `${c.size} stamps`;
      gaps.innerHTML = '';
      bars.forEach((b) => b.classList.toggle('me', b.dataset.k === kind));
      draw();
    };

    return (s, changed) => {
      if (changed === 'buy') {
        const c = CARDS[kind];
        if (c.free + bought >= c.size) { bought = 0; gaps.innerHTML = ''; draw(); return; }
        const d = gapFor(c.size - c.free - bought, c.size);
        bought++;
        gaps.insertAdjacentHTML('beforeend', `<li><i style="--d:${d}"></i>${d}</li>`);
        draw();
        return;
      }
      kind = s.card;
      bought = 0;
      build();
    };
  },
});
