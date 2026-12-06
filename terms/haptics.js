import { term, toggle } from '../kit/term.js';

// pattern: alternating [on, off, on, ...] ms; amp: 0–1 strength of each "on" pulse (drawn, and used to scale the shake).
const FEEL = {
  tick: { name: 'Selection tick', when: 'a detent, a toggle', pattern: [8], amp: [0.35] },
  light: { name: 'Light impact', when: 'a switch snapping on', pattern: [14], amp: [0.55] },
  success: { name: 'Success', when: 'payment went through', pattern: [16, 70, 28], amp: [0.5, 0.9] },
  error: { name: 'Error', when: 'wrong passcode', pattern: [30, 45, 30, 45, 60], amp: [0.9, 0.9, 1] },
};

export default term({
  hook: 'A buzz is punctuation for the hand: a full stop for success, an exclamation for errors',
  explain: [
    'Haptics are small vibrations that confirm what happened on screen. A crisp tick when a picker snaps to the next value, a soft double tap when a payment succeeds, a heavier triple buzz when a passcode is wrong.',
    'Like sound design, the patterns form a vocabulary: short and light for routine moments, longer or repeated for outcomes that matter. On the web, `navigator.vibrate()` works on Android; native platforms offer richer, named feedback types.',
  ],
  why: 'Haptics let people feel an outcome without looking, which matters on a phone held at arm\'s length or in a pocket. Apple Pay\'s double tap and the detent clicks of an iOS time picker make software feel like hardware. Overused, they become noise and drain the battery, so reserve them for moments the user would want to feel.',
  rules: [
    'Match strength to meaning: light ticks for selection, distinct patterns for success and error.',
    'Fire on the moment of change (snap, commit), never continuously while dragging.',
    'Keep pulses under about 50ms; longer feels like an alarm.',
    'Never rely on haptics alone; pair every buzz with a visual change.',
    'Respect the system setting that turns haptics off.',
  ],
  related: ['microinteractions', 'press-feedback-scale-on-tap', 'gestures', 'success-states', 'colour-never-the-only-signal'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface stroke-ink" stroke-width="2.5" x="60" y="10" width="40" height="80" rx="9"/>
    <rect class="fill-accent" x="66" y="20" width="28" height="18" rx="4"/>
    <rect class="fill-muted" x="66" y="44" width="28" height="5" rx="2.5"/><rect class="fill-muted" x="66" y="54" width="20" height="5" rx="2.5"/>
    <path class="stroke-accent" stroke-width="3" stroke-linecap="round" d="M50 34Q44 50 50 66M40 28Q31 50 40 72M110 34Q116 50 110 66M120 28Q129 50 120 72"/>
    <path class="stroke-muted" stroke-width="2.5" stroke-linecap="round" d="M30 22Q18 50 30 78M130 22Q142 50 130 78"/>
  </svg>`,
  thumbAlt: 'A phone outline with curved vibration lines radiating from both sides',

  controls: {
    on: toggle({ label: 'Haptics', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 620px) { .wrap { grid-template-columns: minmax(0, 280px) minmax(0, 1fr); align-items: center; } }
        .phone { position: relative; inline-size: min(100%, 280px); justify-self: center; padding: var(--space-4); display: grid; gap: var(--space-3);
                 border-radius: 32px; box-shadow: var(--shadow-2), inset 0 0 0 6px var(--surface-2); }
        .phone::before, .phone::after { content: ''; position: absolute; inset-block: 30%; inline-size: 10px; border: 3px solid var(--accent); border-block: 0; border-radius: 50%; opacity: 0; }
        .phone::before { left: -16px; border-inline-end: 0; } .phone::after { right: -16px; border-inline-start: 0; }
        .phone.buzz::before, .phone.buzz::after { animation: ring 380ms ease-out; }
        @keyframes ring { 0% { opacity: 1; scale: .8; } 100% { opacity: 0; scale: 1.5; } }
        .set { display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); border-radius: var(--radius-3); background: var(--surface-2); gap: var(--space-2); }
        .set span { font-size: var(--step--1); font-weight: 550; }
        .sw { position: relative; inline-size: 50px; block-size: 30px; border: 0; border-radius: 99px; background: var(--line-strong); cursor: pointer; transition: background var(--dur-1); flex: none; }
        .sw::after { content: ''; position: absolute; top: 3px; left: 3px; inline-size: 24px; block-size: 24px; border-radius: 99px; background: var(--surface-raised); box-shadow: var(--shadow-1); transition: translate var(--dur-2) var(--ease-spring); }
        .sw[aria-checked="true"] { background: var(--accent); }
        .sw[aria-checked="true"]::after { translate: 20px 0; }
        .timer { display: grid; gap: 6px; }
        .timer output { font: 650 var(--step-1)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        .timer input { inline-size: 100%; accent-color: var(--accent); }
        .pay { inline-size: 100%; }
        .code { display: flex; justify-content: center; gap: 10px; padding-block: var(--space-1); }
        .code i { inline-size: 12px; block-size: 12px; border-radius: 99px; background: var(--ink); }
        .code.err i { background: var(--danger); }
        .code.shake { animation: shake 360ms cubic-bezier(.36,.07,.19,.97); }
        @keyframes shake { 20%, 60% { translate: -6px 0; } 40%, 80% { translate: 6px 0; } }
        .wave { padding: var(--space-4); display: grid; gap: var(--space-2); }
        .wave svg { block-size: 90px; overflow: visible; }
        .wave .base { stroke: var(--line-strong); vector-effect: non-scaling-stroke; }
        .wave .buzz { fill: none; stroke: var(--accent); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
        .wave h4 { font: 650 var(--step-1)/1.1 var(--font-display); }
        .wave small { color: var(--ink-muted); font-size: var(--step--1); }
        .legend { display: grid; gap: 4px; font-size: var(--step--1); }
        .legend div { display: grid; grid-template-columns: 7.5em 1fr; gap: var(--space-2); padding-block: 4px; border-block-end: 1px solid var(--line); }
        .legend div.on b { color: var(--accent-ink); }
        .legend span { color: var(--ink-muted); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="phone surface">
          <div class="set"><span id="dnd-l">Do not disturb</span><button class="sw" type="button" role="switch" aria-checked="false" aria-labelledby="dnd-l"></button></div>
          <label class="set timer"><span>Timer <output>15 min</output></span><input type="range" min="0" max="60" step="5" value="15"></label>
          <button class="btn pay" type="button">Pay $24.00</button>
          <div class="code" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <button class="btn secondary wrong" type="button">Unlock with wrong code</button>
        </div>
        <div class="stack">
          <div class="wave surface" aria-live="polite">
            <h4 class="w-name"></h4><small class="w-when"></small>
            <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path class="base" d="M0 50H200"/><path class="buzz"/></svg>
            <div class="legend">${Object.entries(FEEL).map(([k, f]) => `<div data-k="${k}"><b>${f.name}</b><span>${f.when}</span></div>`).join('')}</div>
          </div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const phone = q('.phone'), bars = q('.buzz'), cap = q('.cap');
    let on = true;

    const draw = (k) => {
      const f = FEEL[k];
      q('.w-name').textContent = on ? `${f.name} · ${f.pattern.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0)}ms of buzz` : 'Nothing. Haptics are off.';
      q('.w-when').textContent = on ? `Felt when ${f.when}.` : 'The same action, felt by no one.';
      // Draw each pulse as a fast oscillation whose height is its strength; gaps are flat. Time axis spans 260ms.
      let x = 0, d = 'M0 50';
      if (on) f.pattern.forEach((ms, i) => {
        const w = (ms / 260) * 200;
        if (i % 2) { x += w; d += `L${x} 50`; return; }
        const a = f.amp[i / 2] * 44, n = Math.max(2, Math.round(w / 3));
        for (let k = 1; k <= n; k++) d += `L${x + (w * k) / n} ${k === n ? 50 : 50 + (k % 2 ? -a : a)}`;
        x += w;
      });
      bars.setAttribute('d', `${d}L200 50`);
      for (const d of stage.querySelectorAll('.legend div')) d.classList.toggle('on', on && d.dataset.k === k);
    };
    const buzz = (k) => {
      draw(k);
      if (!on) return;
      try { navigator.vibrate?.(FEEL[k].pattern); } catch { /* unsupported: the visual is the fallback */ }
      if (kit.reducedMotion) return;
      phone.classList.remove('buzz'); void phone.offsetWidth; phone.classList.add('buzz');
      const amp = Math.max(...FEEL[k].amp) * 2;
      phone.animate([{ translate: '0 0' }, { translate: `${amp}px 0` }, { translate: `-${amp}px 0` }, { translate: '0 0' }],
        { duration: 60, iterations: Math.ceil(FEEL[k].pattern.length / 2) + 1 });
    };

    const sw = q('.sw');
    sw.addEventListener('click', () => { sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true')); buzz('light'); });
    const range = q('.timer input'), out = q('.timer output');
    range.addEventListener('input', () => { out.textContent = `${range.value} min`; buzz('tick'); });
    q('.pay').addEventListener('click', () => { q('.pay').textContent = 'Paid ✓'; buzz('success'); kit.after(1400, () => { q('.pay').textContent = 'Pay $24.00'; }); });
    q('.wrong').addEventListener('click', () => {
      const code = q('.code');
      code.classList.add('err');
      if (!kit.reducedMotion) { code.classList.remove('shake'); void code.offsetWidth; code.classList.add('shake'); }
      buzz('error');
      kit.after(900, () => code.classList.remove('err'));
    });

    return (s) => {
      on = s.on;
      draw('success');
      cap.textContent = on
        ? 'Flip the switch, drag the timer through its 5-minute detents, pay, then fail the passcode. Each moment has its own pattern; on an Android phone you will feel them.'
        : 'Haptics off: on a real phone, the switch now feels like tapping glass and the error only exists if you happen to be looking.';
    };
  },
});
