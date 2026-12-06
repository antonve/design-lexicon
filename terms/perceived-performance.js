import { term, range, action } from '../kit/term.js';

const T = 2.4; // seconds of network time, identical for both sides
const STEPS = { head: 0.25, text: 1.1, img: 1.8 };

const screen = (side) => `
  <figure class="side ${side}">
    <figcaption><span class="label">${side === 'wait' ? 'Wait, then show' : 'Show as it arrives'}</span></figcaption>
    <div class="app" aria-hidden="true">
      <div class="bar"><i></i></div>
      <div class="content">
        <div class="t title">Order 2841</div>
        <div class="t sub">Arriving Thursday, 9–11 am</div>
        ${[['Linen shirt', '$48'], ['Canvas tote', '$22'], ['Wool socks ×2', '$18']].map(([n, p], i) => `
          <div class="row"><span class="img" style="--k:${i}"></span><span class="t name">${n}</span><span class="t price">${p}</span></div>`).join('')}
        <div class="row total"><span class="t name">Total</span><span class="t price">$88</span></div>
      </div>
      <div class="spinner"></div>
    </div>
    <div class="tl"><div class="track"><i class="fill"></i><i class="mark"></i></div>
      <p><span class="useful"></span></p></div>
  </figure>`;

export default term({
  hook: 'Same 2.4 seconds. One feels instant, one feels broken',
  explain: [
    'Perceived performance is how fast something feels, which is only loosely tied to how fast it is. People judge speed by how soon they get a response and something to read, not by when the last byte lands.',
    'The tools are cheap: respond to a tap within 100ms, show the layout immediately (a skeleton), render what you already have (cached headers, the text) before what is slow (images), and show progress for anything over a second.',
  ],
  why: 'A blank screen with a spinner feels longer than the same wait spent reading, and people bail. Streaming the shell first is why a messaging app feels instant on a bad connection and video starts before it has buffered.',
  rules: [
    'Acknowledge every tap within 100ms, even if the work takes longer.',
    'Show the page structure first; fill in text, then images.',
    'Show progress for waits over 1 second; explain waits over 10 seconds.',
    'Measure time to first useful content, not only time to fully loaded.',
  ],
  related: ['loading-states-skeleton-screens', 'optimistic-ui', 'doherty-threshold', 'layout-shift-cls'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .grow { transform-origin: 92px 0; transform: scaleX(.35); transition: transform .8s var(--ease-out); }
      :host(:hover) .grow { transform: scaleX(1); }
    </style>
    <rect class="fill-surface stroke-muted" x="12" y="12" width="56" height="76" rx="6" stroke-width="1.5"/>
    <circle class="stroke-muted" cx="40" cy="50" r="10" stroke-width="4"/>
    <path class="stroke-accent" d="M40 40 a10 10 0 0 1 10 10" stroke-width="4" stroke-linecap="round"/>
    <rect class="fill-surface stroke-muted" x="92" y="12" width="56" height="76" rx="6" stroke-width="1.5"/>
    <rect class="fill-ink" x="100" y="22" width="30" height="6" rx="2"/>
    <rect class="fill-accent-soft" x="100" y="36" width="14" height="14" rx="3"/><rect class="fill-muted" x="118" y="40" width="22" height="5" rx="2"/>
    <rect class="fill-accent-soft" x="100" y="56" width="14" height="14" rx="3"/><rect class="fill-muted" x="118" y="60" width="22" height="5" rx="2"/>
    <rect class="fill-accent grow" x="92" y="6" width="56" height="3" rx="1.5"/>
    <path class="stroke-ink" d="M12 96 h56 M92 96 h56" stroke-width="2"/>
  </svg>`,
  thumbAlt: 'Two phones after the same wait: one shows only a spinner, the other already shows a header and list rows filling in',

  controls: {
    t: range({ label: 'Time since tap', min: 0, max: T, step: 0.1, value: 0.6, unit: 's' }),
    play: action({ label: 'Play from 0' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        figure, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .clock { display: flex; align-items: baseline; gap: var(--space-2); }
        .clock b { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
        .duo { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
        .side { display: grid; gap: var(--space-3); align-content: start; }
        .app { position: relative; min-block-size: 260px; overflow: hidden; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-4); }
        .bar { block-size: 3px; } .bar i { display: block; block-size: 100%; inline-size: calc(var(--p, 0) * 100%); background: var(--accent); transition: inline-size var(--dur-2) linear; }
        .content { display: grid; gap: var(--space-2); padding: var(--space-4); }
        .title { font: 650 var(--step-1) / 1.2 var(--font-display); justify-self: start; }
        .sub { font-size: var(--step--1); color: var(--success); justify-self: start; margin-block-end: var(--space-2); }
        .row { display: flex; align-items: center; gap: var(--space-3); padding-block: 2px; }
        .row .name { flex: 1; font-size: var(--step--1); }
        .row .price { font-size: var(--step--1); font-variant-numeric: tabular-nums; font-weight: 600; }
        .img { inline-size: 32px; block-size: 32px; border-radius: var(--radius-2); flex: none;
               background: oklch(from var(--accent) l c calc(h + var(--k) * 70)); transition: opacity var(--dur-3); }
        .total { border-block-start: 1px solid var(--line); padding-block-start: var(--space-2); margin-block-start: var(--space-1); }
        .total .name { font-weight: 600; }
        .t { transition: color var(--dur-2), background-color var(--dur-2); border-radius: 4px; }
        /* progressive side: skeleton -> header -> text -> images */
        .flow:not(.s-head) .title, .flow:not(.s-head) .sub, .flow:not(.s-text) .row .t {
          color: transparent; background: var(--block); }
        .flow:not(.s-img) .img { background: var(--block); }
        /* blocking side: nothing until done */
        .wait:not(.done) .content { visibility: hidden; }
        .spinner { position: absolute; inset: 0; margin: auto; inline-size: 32px; block-size: 32px; border-radius: 50%;
                   border: 3px solid var(--block); border-block-start-color: var(--accent); animation: spin .8s linear infinite; opacity: 0; }
        .wait.spin .spinner { opacity: 1; }
        .flow .spinner { display: none; }
        @keyframes spin { to { rotate: 1turn; } }
        .tl { display: grid; gap: var(--space-2); }
        .track { position: relative; block-size: 8px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .track .fill { position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: calc(var(--now) * 100%); border-radius: inherit; background: var(--line-strong); }
        .track .mark { position: absolute; inset-block: -5px; inline-size: 3px; border-radius: 2px; inset-inline-start: calc(var(--useful) * 100% - 1.5px); background: var(--accent); }
        .tl p { font-size: var(--step--1); color: var(--ink-muted); }
        .tl b { color: var(--ink); font-variant-numeric: tabular-nums; }
        .cap { color: var(--ink-muted); max-inline-size: 62ch; min-block-size: 3lh; text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="clock"><b>0.0 s</b><span class="muted">since the tap · network takes ${T} s on both</span></div>
        <div class="duo">${screen('wait')}${screen('flow')}</div>
        <p class="cap caption" aria-live="polite"></p>
      </div>`;
    const [block, grow] = ['.wait', '.flow'].map((s) => stage.querySelector(s));
    const clock = stage.querySelector('.clock b');
    const cap = stage.querySelector('.cap');
    block.style.setProperty('--useful', 1);
    grow.style.setProperty('--useful', STEPS.head / T);
    block.querySelector('.useful').innerHTML = `Something to read at <b>${T.toFixed(1)} s</b>`;
    grow.querySelector('.useful').innerHTML = `Something to read at <b>${STEPS.head.toFixed(2)} s</b>`;

    const render = (t) => {
      const done = t >= T;
      clock.textContent = `${t.toFixed(1)} s`;
      for (const el of [block, grow]) el.style.setProperty('--now', Math.min(t / T, 1));
      block.classList.toggle('spin', t > 0 && !done);
      block.classList.toggle('done', done);
      grow.classList.toggle('s-head', t >= STEPS.head);
      grow.classList.toggle('s-text', t >= STEPS.text);
      grow.classList.toggle('s-img', t >= STEPS.img || done);
      grow.querySelector('.bar').style.setProperty('--p', done ? 0 : Math.min(0.15 + t / T, 0.95));
      cap.innerHTML = done
        ? `<strong>Both finished at ${T} s.</strong> Only “Show as it arrives” felt like it. It answered the tap at once and let you read the order while the photos were still coming.`
        : t < STEPS.head
          ? '<strong>Right after the tap:</strong> “Show as it arrives” already has the shape of the page. “Wait, then show” has a spinner and nothing else.'
          : t < STEPS.text
            ? `<strong>${t.toFixed(1)} s:</strong> “Show as it arrives” has the order number and delivery date. “Wait, then show” is still a spinner.`
            : `<strong>${t.toFixed(1)} s:</strong> you could already check every item in “Show as it arrives”. “Wait, then show” has shown you nothing yet.`;
    };

    let run = 0;
    let rest = 0.6;
    const play = () => {
      const id = ++run;
      let t = 0;
      render(0);
      kit.frame((dt) => {
        if (id !== run) return false;
        t = Math.min(T, t + dt / 1000);
        render(t);
        if (t < T) return true;
        // Back to the slider's moment afterwards, so the stage and the slider readout agree at rest.
        kit.after(2500, () => { if (id === run) render(rest); });
        return false;
      });
    };

    return (s, changed) => {
      rest = s.t;
      if (changed === 'play') play();
      else { run++; render(s.t); }
    };
  },
});
