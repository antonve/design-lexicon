import { term, toggle, action } from '../kit/term.js';

const TASKS = [['Write release notes', 'Docs'], ['Final QA pass', 'QA'], ['Update pricing page', 'Web'], ['Email beta testers', 'Comms'], ['Tag v2.0', 'Eng']];

export default term({
  hook: 'Before, during, after: say it can move, show it is moving, show where it will land',
  explain: [
    'Drag and drop needs signals at every stage. Before: a grip handle and a grab cursor say "this moves". During: the item lifts with a shadow and follows your pointer, and its neighbours slide apart to open a gap. After: it settles into the gap instead of teleporting.',
    'Without those cues, people do not know they can drag, cannot tell whether they picked anything up, and only learn where it went after they let go.',
  ],
  why: 'Drag and drop is invisible by default: nothing on a plain list says you can reorder it. Affordances turn a hidden gesture into an obvious one and make the outcome predictable before release, which prevents the drop-it-in-the-wrong-place-and-try-again loop. Trello, Notion and every mail client with draggable rows use the same lift, gap and settle.',
  rules: [
    'Show a grip handle (⋮⋮) and a grab cursor on draggable items.',
    'Lift the dragged item: stronger shadow, scale about 1.03, follow the pointer 1:1.',
    'Open a gap where it will land; never make people guess.',
    'Offer a keyboard path: pick up with Space, move with arrows, drop with Space.',
  ],
  related: ['direct-manipulation', 'affordances-signifiers', 'layout-animation', 'elevation-scale', 'keyboard-navigation-tab-order'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="24" y="10" width="112" height="16" rx="5"/>
    <rect class="stroke-accent" stroke-width="2" stroke-dasharray="4 4" x="24" y="34" width="112" height="16" rx="5"/>
    <rect class="fill-muted" x="24" y="74" width="112" height="16" rx="5"/>
    <g transform="rotate(-4 84 60)">
      <rect class="fill-ink" opacity=".14" x="30" y="58" width="112" height="18" rx="6"/>
      <rect class="fill-accent" x="28" y="52" width="112" height="18" rx="6"/>
      <g class="fill-surface"><circle cx="38" cy="57" r="1.8"/><circle cx="44" cy="57" r="1.8"/><circle cx="38" cy="65" r="1.8"/><circle cx="44" cy="65" r="1.8"/></g>
    </g>
    <path class="stroke-ink" stroke-width="2" stroke-linecap="round" d="M150 62V40M146 44l4-4 4 4"/>
  </svg>`,
  thumbAlt: 'A tilted, lifted row with a dotted grip floats above a list, heading up to a dashed empty slot',

  controls: {
    on: toggle({ label: 'Affordances', value: true }),
    demo: action({ label: 'Show me a drag' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .card { padding: var(--space-4); max-inline-size: 460px; margin-inline: auto; }
        .card h3 { font: 650 var(--step-1)/1.1 var(--font-display); margin-block-end: var(--space-3); }
        .list { display: grid; gap: 8px; touch-action: none; }
        .item { display: flex; align-items: center; gap: var(--space-3); min-block-size: 52px; padding-inline: 6px var(--space-3); border-radius: var(--radius-2);
                background: var(--surface-raised); box-shadow: inset 0 0 0 1px var(--line); user-select: none; position: relative; }
        .item b { flex: 1; font-weight: 550; font-size: var(--step--1); }
        .item .chip { font-size: var(--step--2); }
        .tick { inline-size: 18px; block-size: 18px; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--line-strong); flex: none; }
        .handle { inline-size: 32px; block-size: 40px; border: 0; border-radius: var(--radius-1); background: none; color: var(--ink-faint); display: grid; place-items: center; cursor: grab; flex: none; }
        .handle svg { inline-size: 12px; }
        .on .item { cursor: grab; }
        .on .item:hover { box-shadow: inset 0 0 0 1px var(--line-strong); }
        .on .item:hover .handle { color: var(--ink); }
        .off .handle { opacity: 0; }
        .off .handle:focus-visible { opacity: 1; }
        .on .item.shift { transition: transform 200ms cubic-bezier(.2,.8,.2,1); }
        .on .item.lift { z-index: 2; cursor: grabbing; box-shadow: var(--shadow-3), inset 0 0 0 1.5px var(--accent); }
        .on .item.lift .handle { color: var(--accent); }
        .slot { position: absolute; inset-inline: 0; border-radius: var(--radius-2); border: 2px dashed var(--accent); background: var(--accent-tint); pointer-events: none; opacity: 0; transition: top 200ms cubic-bezier(.2,.8,.2,1), opacity 150ms; }
        .on .slot.on { opacity: 1; }
        .rel { position: relative; }
        p.cap { margin-block-start: var(--space-4); text-align: center; }
      </style>
      <div class="card surface on">
        <h3>Launch checklist</h3>
        <div class="rel"><i class="slot" aria-hidden="true"></i>
        <div class="list">${TASKS.map(([t, tag], i) => `
          <div class="item" data-i="${i}">
            <button class="handle" type="button" aria-label="Reorder ${t}. Space to pick up, arrows to move."><svg viewBox="0 0 12 20" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="4" r="1.6"/><circle cx="9" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16" r="1.6"/><circle cx="9" cy="16" r="1.6"/></g></svg></button>
            <i class="tick" aria-hidden="true"></i><b>${t}</b><span class="chip">${tag}</span>
          </div>`).join('')}
        </div></div>
      </div>
      <p class="caption cap"></p>`;
    const q = (s) => stage.querySelector(s);
    const card = q('.card'), list = q('.list'), slot = q('.slot'), cap = q('.cap');
    let on = true, drag = null, kb = null, scripted = false;
    const rows = () => [...list.children];
    const step = () => { const r = rows(); return r[1].offsetTop - r[0].offsetTop; };

    const begin = (row, y) => {
      const all = rows();
      drag = { row, from: all.indexOf(row), to: all.indexOf(row), y0: y, h: step() };
      if (on) {
        row.classList.add('lift');
        all.forEach((r) => r !== row && r.classList.add('shift'));
        Object.assign(slot.style, { top: `${row.offsetTop}px`, height: `${row.offsetHeight}px` });
        slot.classList.add('on');
        row.style.transform = 'scale(1.03) rotate(-1deg)';
      }
    };
    const follow = (y) => {
      const { row, from, h } = drag, all = rows();
      const dy = Math.max(-from * h - 8, Math.min((all.length - 1 - from) * h + 8, y - drag.y0));
      drag.dy = dy;
      drag.to = Math.max(0, Math.min(all.length - 1, Math.round(from + dy / h)));
      if (!on) return;
      row.style.transform = `translateY(${dy}px) scale(1.03) rotate(-1deg)`;
      all.forEach((r, i) => {
        if (r === row) return;
        const s = i > from && i <= drag.to ? -h : i < from && i >= drag.to ? h : 0;
        r.style.transform = s ? `translateY(${s}px)` : '';
      });
      slot.style.top = `${all[from].offsetTop + (drag.to - from) * h}px`;
    };
    const end = () => {
      if (!drag) return;
      const { row, from, to, dy = 0, h } = drag;
      drag = null;
      const all = rows();
      all.forEach((r) => { r.classList.remove('shift', 'lift'); r.style.transform = ''; });
      slot.classList.remove('on');
      if (to !== from) list.insertBefore(row, to > from ? all[to].nextSibling : all[to]);
      if (on && !kit.reducedMotion) row.animate([{ transform: `translateY(${dy - (to - from) * h}px) scale(1.03)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      if (to !== from) kit.announce(`${row.querySelector('b').textContent} moved to position ${to + 1} of ${all.length}`);
    };

    list.addEventListener('pointerdown', (e) => {
      const row = e.target.closest('.item');
      if (!row || scripted || kb) return;
      row.setPointerCapture(e.pointerId);
      begin(row, e.clientY);
    });
    list.addEventListener('pointermove', (e) => { if (drag && !scripted && !kb) follow(e.clientY); });
    list.addEventListener('pointerup', () => { if (!scripted && !kb) end(); });
    list.addEventListener('pointercancel', () => { if (!scripted && !kb) end(); });

    list.addEventListener('keydown', (e) => {
      const handle = e.target.closest('.handle');
      if (!handle) return;
      const row = handle.closest('.item');
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (kb) { row.classList.remove('lift'); kb = null; kit.announce('Dropped.'); }
        else { kb = row; if (on) row.classList.add('lift'); kit.announce(`Picked up ${row.querySelector('b').textContent}. Use arrow keys, Space to drop.`); }
      } else if (kb === row && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const all = rows(), i = all.indexOf(row), j = i + (e.key === 'ArrowUp' ? -1 : 1);
        if (j < 0 || j >= all.length) return;
        list.insertBefore(row, j > i ? all[j].nextSibling : all[j]);
        handle.focus();
        kit.announce(`Position ${j + 1} of ${all.length}`);
      } else if (e.key === 'Escape' && kb) { row.classList.remove('lift'); kb = null; }
    });

    const show = () => {
      if (drag || scripted) return;
      const row = rows()[0];
      begin(row, 0);
      const target = 3 * drag.h;
      if (kit.reducedMotion) { follow(target); end(); return; }
      scripted = true;
      let t = 0, pause = 0;
      kit.frame((dt) => {
        if (!drag) { scripted = false; return false; }
        if (pause < 250) { pause += dt; return; }
        t = Math.min(1, t + dt / 1100);
        follow(target * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2));
        if (t >= 1) { end(); scripted = false; return false; }
      });
    };

    return (s, changed) => {
      on = s.on;
      card.classList.toggle('on', on);
      card.classList.toggle('off', !on);
      cap.textContent = on
        ? 'Drag a row by its grip. It lifts, the others slide apart, and a dashed slot shows exactly where it will land.'
        : 'Same list, no affordances. Nothing says it can move, nothing lifts, and the row only jumps once you let go.';
      if (changed === 'demo') show();
    };
  },
});
