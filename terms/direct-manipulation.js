import { term, choice } from '../kit/term.js';

const START = 9 * 60, END = 15 * 60, HOUR = 46; // px per hour
const PX = HOUR / 60;
const fmt = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const snap = (m) => Math.round(m / 15) * 15;
const OPTS = Array.from({ length: (END - START) / 15 + 1 }, (_, i) => START + i * 15);

export default term({
  hook: 'Grab the thing itself, not a form that describes it',
  explain: [
    'Direct manipulation means acting on the object you see: drag a calendar event to move it, pull its edge to make it longer, pinch a photo to zoom. The result updates continuously while you act, and you can see the outcome before you let go.',
    'The alternative is indirect: describe the change in fields and dropdowns, press Save, and then look to see if it did what you meant.',
  ],
  why: 'When the object responds under your hand, there is no translation step between intent and result, so people make fewer mistakes and learn the tool by playing with it. That is why calendars, design tools, maps and kanban boards all let you drag the real thing. Keep a precise keyboard or form path alongside it for accessibility and exact values.',
  rules: [
    'Update the object live while the user drags, not on release.',
    'Snap to meaningful steps (15 minutes, 8px, whole columns).',
    'Show the exact value next to the object while it moves.',
    'Always offer a keyboard path: arrow keys to move, Shift+arrows to resize.',
  ],
  related: ['drag-and-drop-affordances', 'gestures', 'affordances-signifiers', 'spring-physics', 'mental-models'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <path class="stroke-muted" stroke-width="1" d="M14 20H150M14 44H150M14 68H150M14 92H150"/>
    <rect class="stroke-muted" stroke-width="1.5" stroke-dasharray="3 3" x="40" y="22" width="80" height="30" rx="6"/>
    <rect class="fill-accent" x="40" y="40" width="80" height="40" rx="6"/>
    <rect class="fill-surface" x="70" y="74" width="20" height="3" rx="1.5"/>
    <path class="stroke-ink" stroke-width="2" stroke-linecap="round" d="M80 22v12M76 30l4 4 4-4"/>
    <path class="fill-ink" d="M98 52c0-3 4-3 4 0v-4c0-3 4-3 4 0v2c0-3 4-3 4 0v2c0-3 4-3 4 0v10c0 6-4 9-9 9h-2c-4 0-6-2-8-5l-5-8c-1.5-2.5 1.5-4 3.5-2l3.5 4z"/>
  </svg>`,
  thumbAlt: 'A hand drags a coloured block down a set of horizontal lines, leaving a dashed outline where it used to be',

  controls: {
    mode: choice({ label: 'Edit by', options: { direct: 'Dragging the event', form: 'Filling in a form' }, value: 'direct' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 600px) { .wrap { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: start; } }
        .cal { padding: var(--space-3) var(--space-3) var(--space-3) 0; }
        .cal h3 { font: var(--text-label); padding-inline-start: var(--space-4); margin-block-end: var(--space-2); color: var(--ink-muted); }
        .day { position: relative; block-size: ${((END - START) / 60) * HOUR}px; margin-inline-start: 52px; touch-action: none; }
        .hour { position: absolute; left: -52px; right: 0; border-block-start: 1px solid var(--line); font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); }
        .hour span { display: inline-block; inline-size: 44px; text-align: end; translate: 0 -50%; background: var(--surface); padding-inline-end: 6px; }
        .ghost { position: absolute; left: 4px; right: 4px; border-radius: var(--radius-2); border: 1.5px dashed var(--line-strong); display: none; }
        .ghost.on { display: block; }
        .ev { position: absolute; left: 4px; right: 4px; padding: 6px 10px; border: 0; border-radius: var(--radius-2); text-align: start;
              background: var(--accent); color: var(--on-accent); display: grid; align-content: start; gap: 2px; overflow: clip; box-shadow: var(--shadow-1); }
        .ev b { font: 650 var(--step--1)/1.2 var(--font-ui); }
        .ev span { font: 500 var(--step--2)/1.2 var(--font-mono); opacity: .9; }
        .direct .ev { cursor: grab; }
        .direct .ev.drag { cursor: grabbing; box-shadow: var(--shadow-3); scale: 1.02; }
        .grip { position: absolute; left: 0; right: 0; bottom: 0; block-size: 12px; cursor: ns-resize; display: grid; place-items: center; }
        .grip::after { content: ''; inline-size: 24px; block-size: 3px; border-radius: 9px; background: currentColor; opacity: .7; }
        .form .grip { display: none; }
        .panel-form, .panel-tip { padding: var(--space-4); display: grid; gap: var(--space-3); align-content: start; }
        .wrap.direct .panel-form, .wrap.form .panel-tip { display: none; }
        label { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        select { min-block-size: 40px; padding-inline: var(--space-2); border: 1px solid var(--line-strong); border-radius: var(--radius-2); background: var(--surface); color: var(--ink); font: 500 var(--step-0)/1 var(--font-mono); }
        .two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
        .big { font: 650 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        kbd { font: 600 var(--step--2)/1 var(--font-mono); padding: 2px 6px; border: 1px solid var(--line-strong); border-block-end-width: 2px; border-radius: 4px; }
        .tipline { font-size: var(--step--1); color: var(--ink-muted); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap direct">
        <div class="cal surface">
          <h3>Thursday</h3>
          <div class="day">
            ${Array.from({ length: (END - START) / 60 + 1 }, (_, i) => `<div class="hour" style="top:${i * HOUR}px"><span>${9 + i}:00</span></div>`).join('')}
            <i class="ghost" aria-hidden="true"></i>
            <button class="ev" type="button"><b>Design review</b><span class="t"></span><i class="grip" aria-hidden="true"></i></button>
          </div>
        </div>
        <div class="stack">
          <div class="panel-tip surface">
            <div class="big t2"></div>
            <p class="tipline">Drag the event to move it. Drag its bottom edge to change the length. Keyboard: <kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Shift</kbd>+<kbd>↑</kbd> <kbd>↓</kbd> to resize.</p>
          </div>
          <form class="panel-form surface">
            <b>Edit event</b>
            <div class="two">
              <label>Starts<select class="s"></select></label>
              <label>Ends<select class="e"></select></label>
            </div>
            <button class="btn" type="submit">Save changes</button>
          </form>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const wrap = q('.wrap'), ev = q('.ev'), ghost = q('.ghost'), selS = q('.s'), selE = q('.e'), cap = q('.cap');
    let start = 10 * 60, end = 11 * 60 + 30, mode = 'direct', drag = null;
    const options = OPTS.map((m) => `<option value="${m}">${fmt(m)}</option>`).join('');
    selS.innerHTML = options; selE.innerHTML = options;

    const place = (el, a, b) => Object.assign(el.style, { top: `${(a - START) * PX}px`, height: `${(b - a) * PX}px` });
    const render = () => {
      place(ev, start, end);
      const label = `${fmt(start)} – ${fmt(end)}`;
      q('.t').textContent = label;
      q('.t2').textContent = label;
      ev.setAttribute('aria-label', `Design review, ${label}${mode === 'direct' ? '. Arrow keys move it, Shift plus arrows resize it.' : ''}`);
      if (!drag) { selS.value = start; selE.value = end; }
    };
    const move = (ds, de) => {
      const len = end - start;
      let s2 = start + ds, e2 = end + de;
      if (ds && de) { s2 = Math.max(START, Math.min(END - len, s2)); e2 = s2 + len; }
      else e2 = Math.max(start + 15, Math.min(END, e2));
      start = s2; end = e2; render();
    };

    ev.addEventListener('pointerdown', (e) => {
      if (mode !== 'direct') return;
      ev.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, s: start, e: end, resize: e.target.classList.contains('grip') };
      place(ghost, start, end); ghost.classList.add('on'); ev.classList.add('drag');
    });
    ev.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dm = snap((e.clientY - drag.y) / PX);
      start = drag.s; end = drag.e;
      if (drag.resize) move(0, dm); else move(dm, dm);
    });
    const up = () => { if (!drag) return; drag = null; ghost.classList.remove('on'); ev.classList.remove('drag'); render(); };
    ev.addEventListener('pointerup', up);
    ev.addEventListener('pointercancel', up);
    ev.addEventListener('keydown', (e) => {
      if (mode !== 'direct' || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault();
      const d = e.key === 'ArrowUp' ? -15 : 15;
      if (e.shiftKey) move(0, d); else move(d, d);
      kit.announce(`${fmt(start)} to ${fmt(end)}`);
    });
    q('.panel-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const s2 = Number(selS.value), e2 = Number(selE.value);
      if (e2 <= s2) { cap.textContent = 'End is before start. Fix the form and save again: you only find out after pressing Save.'; return; }
      start = s2; end = e2; render();
      if (!kit.reducedMotion) ev.animate([{ boxShadow: '0 0 0 4px var(--accent-soft)' }, { boxShadow: 'none' }], { duration: 500 });
      kit.announce(`Saved: ${fmt(start)} to ${fmt(end)}`);
    });

    return (s) => {
      mode = s.mode;
      wrap.classList.toggle('direct', mode === 'direct');
      wrap.classList.toggle('form', mode === 'form');
      render();
      cap.textContent = mode === 'direct'
        ? 'One gesture, live result: the time updates under your hand and the dashed outline shows where it started.'
        : 'Now move it to 11:00 with the form: open Starts, pick, open Ends, pick, Save, then look at the calendar to check. Five steps for one idea.';
    };
  },
});
