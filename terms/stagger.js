import { term, range, action } from '../kit/term.js';

const ROWS = [
  ['MO', 'Maya Okafor', 'commented on Launch plan', '2m'],
  ['JL', 'Jun Li', 'shared Q3 roadmap with you', '9m'],
  ['RS', 'Rosa Silva', 'approved your expense report', '21m'],
  ['TK', 'Theo Kim', 'mentioned you in #design', '1h'],
  ['AN', 'Amara Nwosu', 'invited you to Weekly sync', '3h'],
  ['EB', 'Eli Brandt', 'replied: "Ship it on Friday"', '5h'],
];
const DUR = 250;
const SCALE = (ROWS.length - 1) * 150 + DUR; // timeline width = the slowest possible run

export default term({
  hook: 'Not all at once, not one by one: a quick cascade the eye can follow',
  explain: [
    'Stagger starts each item in a group a few milliseconds after the previous one, so a list arrives as a wave instead of a block. Each row runs the same animation; only the delay changes.',
    'The delay is small, usually 20–60ms per item, and the total is capped so the last item never makes anyone wait.',
  ],
  why: 'A wave gives the eye a start and a direction, so new content reads top to bottom. Push the delay too far and it becomes a queue: loaded rows sit hidden while you wait. Feed apps stagger the first load only.',
  rules: [
    'Use 20–60ms between items; above 100ms it feels like waiting.',
    'Cap the whole cascade at about 500ms, however long the list.',
    'Stagger only what is visible; rows below the fold appear instantly.',
    'Stagger in reading order: top to bottom, start to end.',
  ],
  related: ['enter-exit-choreography', 'duration-scale', 'loading-states-skeleton-screens', 'visual-rhythm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .r { transition: transform .5s var(--ease-out), opacity .5s; }
      :host(:hover) .r { transform: translateX(-14px); opacity: .25; }
      :host(:hover) .r:nth-child(2) { transition-delay: .08s; } :host(:hover) .r:nth-child(3) { transition-delay: .16s; }
      :host(:hover) .r:nth-child(4) { transition-delay: .24s; }
    </style>
    <g>
      <g class="r"><rect class="fill-accent" x="14" y="10" width="110" height="16" rx="5"/></g>
      <g class="r" opacity=".8"><rect class="fill-accent" x="26" y="32" width="110" height="16" rx="5"/></g>
      <g class="r" opacity=".55"><rect class="fill-accent" x="38" y="54" width="110" height="16" rx="5"/></g>
      <g class="r" opacity=".3"><rect class="fill-accent" x="50" y="76" width="96" height="16" rx="5"/></g>
    </g>
  </svg>`,
  thumbAlt: 'Four bars stepping down and to the right, each one fainter than the last, like a wave arriving',

  controls: {
    gap: range({ label: 'Delay per item', min: 0, max: 150, step: 10, value: 50, unit: 'ms' }),
    replay: action({ label: 'Replay' }),
  },

  spot: {
    scene: 'A notifications panel filling in as it opens',
    broken: { gap: 150 },
    answer: 'Each row waits 150ms for the one above, so the last of six appears after a second although all were ready. Keep 20–60ms between items and the whole cascade under about 500ms.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start; } }
        .feed { padding: var(--space-2); }
        .feed h3 { font: var(--text-label); padding: var(--space-2) var(--space-3); display: flex; justify-content: space-between; }
        .feed h3 span { color: var(--accent-ink); }
        .item { display: flex; gap: var(--space-3); align-items: center; padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); }
        .item + .item { border-block-start: 1px solid var(--line); }
        .avatar { display: grid; place-items: center; font: 650 var(--step--2)/1 var(--font-ui); color: var(--accent-ink); }
        .item p { flex: 1; min-inline-size: 0; font-size: var(--step--1); line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .item p b { font-weight: 650; }
        .item time { font-size: var(--step--2); color: var(--ink-muted); }
        .gantt { padding: var(--space-4); display: grid; gap: 8px; }
        .gantt .lane { position: relative; block-size: 14px; }
        .gantt .lane i { position: absolute; inset-block: 0; border-radius: 99px; background: var(--accent); }
        .gantt .lane i::before { content: ''; position: absolute; right: 100%; top: 50%; block-size: 1px; inline-size: var(--lead); background: var(--line-strong); }
        .axis { position: relative; display: flex; justify-content: space-between; font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); border-block-start: 1px solid var(--line); padding-block-start: 6px; }
        .axis .mid { position: absolute; left: calc(500 / ${SCALE} * 100%); translate: -50% 0; }
        .big { font: 650 var(--step-2)/1.1 var(--font-display); font-variant-numeric: tabular-nums; }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="feed raised">
          <h3><span>Notifications</span><span>6 new</span></h3>
          ${ROWS.map(([i, n, t, ago]) => `<div class="item"><span class="avatar">${i}</span><p><b>${n}</b> ${t}</p><time>${ago}</time></div>`).join('')}
        </div>
        <div class="stack">
          <div class="gantt surface" aria-hidden="true">
            ${ROWS.map(() => '<div class="lane"><i></i></div>').join('')}
            <div class="axis"><span>0</span><span class="mid">500</span><span>${SCALE}ms</span></div>
          </div>
          <div><span class="big"></span><p class="muted" style="font-size:var(--step--1)">until the last row has landed</p></div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const items = [...stage.querySelectorAll('.item')];
    const bars = [...stage.querySelectorAll('.gantt i')];
    const big = stage.querySelector('.big');
    const cap = stage.querySelector('.cap');

    const play = (gap) => {
      items.forEach((el, i) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: DUR, delay: i * gap, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
    };

    return (s, changed) => {
      const total = (ROWS.length - 1) * s.gap + DUR;
      bars.forEach((b, i) => {
        Object.assign(b.style, { left: `${((i * s.gap) / SCALE) * 100}%`, width: `${(DUR / SCALE) * 100}%` });
        b.style.setProperty('--lead', `${((i * s.gap) / DUR) * 100}%`);
      });
      big.textContent = `${total}ms`;
      cap.textContent = s.gap === 0 ? 'No stagger: six rows land as one block, and the eye has nowhere to start.'
        : s.gap <= 60 ? `${s.gap}ms apart: a quick wave that pulls your eye from the top row down.`
        : s.gap <= 100 ? `${s.gap}ms apart: still a wave, but the cascade now takes ${total}ms, past the 500ms cap.`
        : `${s.gap}ms apart: now it is a queue. The last row was ready from the start but waits ${(ROWS.length - 1) * s.gap}ms to appear.`;
      if (changed === null && !kit.quiz) return; // in Spot the problem there is no Replay button, so play once
      if (kit.reducedMotion) { cap.textContent = 'Reduce motion is on, so the rows appear instantly. Switch it off below to see the wave.'; return; }
      play(s.gap);
    };
  },
});
