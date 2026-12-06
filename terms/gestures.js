import { term, range, action } from '../kit/term.js';

const MAIL = [
  ['Northwind Air', 'Your boarding pass for Friday'],
  ['Priya (Design)', 'Updated mocks for onboarding'],
  ['Bank alerts', 'Statement ready for November'],
  ['Kai', 'Climbing on Saturday?'],
  ['Figma', 'You were mentioned in Checkout v3'],
];

export default term({
  hook: 'Gestures are invisible buttons: they need a threshold, feedback and a visible twin',
  explain: [
    'A gesture is an action performed by a movement: swipe a row to archive it, pull down to refresh, pinch to zoom, long-press for more. The content tracks your finger, and a threshold decides when the movement counts as a command.',
    'Good gestures give continuous feedback (the row follows 1:1, an icon grows as you approach the threshold) and a clear point of no return. Let go before it and everything springs back.',
  ],
  why: 'Nothing on screen says "swipe me", so a gesture must be a shortcut for a visible button. Every mail app tunes the threshold: too low and people archive mail while scrolling, too high and the swipe feels like hard work.',
  rules: [
    'Make every gesture a shortcut; keep a visible button for the same action.',
    'Track the finger 1:1, then commit around 40–50% of the width.',
    'Signal the point of no return: change colour, grow the icon, add a haptic tick.',
    'Spring back if released early; make committed actions undoable.',
  ],
  related: ['direct-manipulation', 'haptics', 'spring-physics', 'thumb-zone', 'undo-over-confirm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .sw { transition: transform .5s var(--ease-out); }
      :host(:hover) .sw { transform: translateX(-28px); }
    </style>
    <rect class="fill-muted" x="14" y="10" width="132" height="18" rx="5"/>
    <rect class="fill-accent" x="14" y="38" width="132" height="24" rx="6"/>
    <path style="stroke: var(--on-accent)" stroke-width="2.5" fill="none" stroke-linejoin="round" d="M124 45h12v10h-12zM124 49h12"/>
    <g class="sw"><rect class="fill-surface stroke-muted" x="-6" y="38" width="118" height="24" rx="6"/>
    <rect class="fill-muted" x="4" y="45" width="56" height="4" rx="2"/><rect class="fill-muted" x="4" y="53" width="80" height="3" rx="1.5"/></g>
    <rect class="fill-muted" x="14" y="72" width="132" height="18" rx="5"/>
    <circle class="fill-ink" opacity=".18" cx="96" cy="50" r="11"/><circle class="fill-ink" cx="96" cy="50" r="5"/>
    <path class="stroke-ink" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round" d="M106 50h22"/>
  </svg>`,
  thumbAlt: 'A fingertip drags a list row sideways, revealing a coloured strip with an archive box underneath',

  controls: {
    threshold: range({ label: 'Commit at', min: 15, max: 85, step: 5, value: 40, unit: '%' }),
    hint: action({ label: 'Show the swipe' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .phone { inline-size: min(100%, 360px); margin-inline: auto; border-radius: var(--radius-4); overflow: clip; padding-block-end: var(--space-2); }
        .bar { display: flex; justify-content: space-between; align-items: baseline; padding: var(--space-4) var(--space-4) var(--space-2); }
        .bar b { font: 650 var(--step-2)/1 var(--font-display); }
        .bar span { font: var(--text-label); color: var(--ink-muted); }
        .rows { position: relative; }
        .mrow { position: relative; overflow: clip; border-block-end: 1px solid var(--line); }
        .under { position: absolute; inset: 0; display: flex; align-items: center; justify-content: flex-end; padding-inline: var(--space-5);
                 background: var(--block); color: var(--ink-muted); transition: background var(--dur-1), color var(--dur-1); }
        .under svg { inline-size: 24px; transition: scale var(--dur-2) var(--ease-spring); scale: .8; }
        .mrow.armed .under { background: var(--accent); color: var(--on-accent); }
        .mrow.armed .under svg { scale: 1.15; }
        .face { position: relative; display: grid; gap: 2px; padding: var(--space-3) var(--space-4); background: var(--surface); touch-action: pan-y; cursor: grab; user-select: none; }
        .face:focus-visible { outline-offset: -3px; }
        .face b { font-weight: 650; font-size: var(--step--1); }
        .face span { font-size: var(--step--1); color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .mark { position: absolute; top: 0; bottom: 0; inline-size: 0; border-inline-start: 2px dashed var(--accent); z-index: 1; pointer-events: none; opacity: 0; transition: opacity var(--dur-1); }
        .rows.live .mark { opacity: .5; }
        .mark::after { content: attr(data-l); position: absolute; top: 2px; left: 4px; font: 600 var(--step--2)/1 var(--font-mono); color: var(--accent-ink); white-space: nowrap; }
        .empty { padding: var(--space-6) var(--space-4); text-align: center; display: grid; gap: var(--space-3); justify-items: center; }
        .empty:not(.on) { display: none; }
        .meter { display: flex; justify-content: space-between; padding: var(--space-2) var(--space-4) 0; font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); }
        p.cap { margin-block-start: var(--space-4); }
      </style>
      <div class="phone surface">
        <div class="bar"><b>Inbox</b><span class="count"></span></div>
        <div class="rows" data-overflow-ok>
          <i class="mark" aria-hidden="true"></i>
          ${MAIL.map(([f, s]) => `<div class="mrow"><div class="under" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 8h16v11H4zM3 4h18v4H3zM10 12h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
            <div class="face" tabindex="0" role="group" aria-label="${f}: ${s}. Press Delete to archive."><b>${f}</b><span>${s}</span></div></div>`).join('')}
          <div class="empty"><b>Inbox zero</b><button class="btn secondary restore" type="button">Bring them back</button></div>
        </div>
        <div class="meter"><span class="pull">pulled 0%</span><span class="th"></span></div>
      </div>
      <p class="caption cap"></p>`;
    const q = (s) => stage.querySelector(s);
    const rowsEl = q('.rows'), mark = q('.mark'), pull = q('.pull'), cap = q('.cap');
    let th = 0.4, drag = null, busy = false;

    const count = () => {
      const n = rowsEl.querySelectorAll('.mrow:not([hidden])').length;
      q('.count').textContent = `${n} unread`;
      q('.empty').classList.toggle('on', n === 0);
    };
    const setX = (row, x) => {
      row.querySelector('.face').style.transform = `translateX(${x}px)`;
      const p = Math.min(1, -x / row.offsetWidth);
      row.classList.toggle('armed', p >= th);
      pull.textContent = `pulled ${Math.round(p * 100)}%`;
    };
    const archive = (row) => {
      const face = row.querySelector('.face');
      const done = () => { row.hidden = true; face.style.transform = ''; row.classList.remove('armed'); count(); kit.announce('Archived'); };
      if (kit.reducedMotion) return done();
      face.animate([{ transform: face.style.transform || 'none' }, { transform: `translateX(-${row.offsetWidth}px)` }], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      row.animate([{ blockSize: `${row.offsetHeight}px` }, { blockSize: '0px' }], { duration: 200, delay: 160, easing: 'ease-in', fill: 'forwards' });
      kit.after(370, () => { row.getAnimations().forEach((a) => a.cancel()); face.getAnimations().forEach((a) => a.cancel()); done(); });
    };
    const release = (row, x) => {
      if (-x / row.offsetWidth >= th) return archive(row);
      const face = row.querySelector('.face');
      face.style.transform = '';
      row.classList.remove('armed');
      pull.textContent = 'pulled 0%';
      if (!kit.reducedMotion) face.animate([{ transform: `translateX(${x}px)` }, { transform: 'none' }], { duration: 420, easing: 'linear(0, .35 8%, .78 20%, 1.04 35%, 1.02 50%, 1)' });
    };

    rowsEl.addEventListener('pointerdown', (e) => {
      const face = e.target.closest('.face');
      if (!face || busy) return;
      face.setPointerCapture(e.pointerId);
      drag = { row: face.parentElement, x0: e.clientX, x: 0 };
      rowsEl.classList.add('live');
    });
    rowsEl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.x = Math.min(0, e.clientX - drag.x0);
      setX(drag.row, drag.x);
    });
    const up = () => { if (!drag) return; const d = drag; drag = null; rowsEl.classList.remove('live'); release(d.row, d.x); };
    rowsEl.addEventListener('pointerup', up);
    rowsEl.addEventListener('pointercancel', up);
    rowsEl.addEventListener('keydown', (e) => {
      const face = e.target.closest('.face');
      if (face && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); const next = face.parentElement.nextElementSibling?.querySelector('.face'); archive(face.parentElement); next?.focus(); }
    });
    q('.restore').addEventListener('click', () => { rowsEl.querySelectorAll('.mrow').forEach((r) => { r.hidden = false; }); count(); });

    const hint = () => {
      const row = rowsEl.querySelector('.mrow:not([hidden])');
      if (!row || busy) return;
      if (kit.reducedMotion) { cap.textContent = 'Reduce motion is on, so the hint will not play. Switch it off below, or drag a row left.'; return; }
      busy = true;
      rowsEl.classList.add('live');
      const w = row.offsetWidth, peak = -w * Math.min(0.95, th + 0.1);
      let t = 0;
      kit.frame((dt) => {
        t = Math.min(1, t + dt / 1300);
        const k = t < 0.5 ? Math.sin(t * Math.PI) : Math.sin(t * Math.PI) ** 3;
        setX(row, peak * k);
        if (t >= 1) { setX(row, 0); row.querySelector('.face').style.transform = ''; rowsEl.classList.remove('live'); busy = false; return false; }
      });
    };

    return (s, changed) => {
      th = s.threshold / 100;
      mark.style.left = `${100 - s.threshold}%`;
      mark.dataset.l = `${s.threshold}%`;
      q('.th').textContent = `commits at ${s.threshold}%`;
      count();
      cap.textContent = s.threshold <= 25 ? `Commit at ${s.threshold}%: a sideways wobble while scrolling archives mail by accident.`
        : s.threshold >= 70 ? `Commit at ${s.threshold}%: you have to drag almost the whole row. It feels like hard work, so people stop using it.`
        : `Drag a row left. Past the dashed line (${s.threshold}%) the strip turns solid and the icon pops: let go to archive, or come back to cancel.`;
      if (changed === 'hint') hint();
    };
  },
});
