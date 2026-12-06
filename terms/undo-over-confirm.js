import { term, choice } from '../kit/term.js';

const FILES = [['Q3 report.pdf', '2.4 MB'], ['Team offsite.jpg', '840 KB'], ['Invoice 0412.pdf', '112 KB'], ['Brand guide v2.fig', '18 MB'], ['Notes.txt', '3 KB']];
const TOAST_MS = 5000;

export default term({
  hook: '"Are you sure?" asks every time; Undo only asks when you were wrong',
  explain: [
    'Undo over confirm means doing the action immediately and offering a short window to reverse it, instead of interrupting with a confirmation dialog before every action.',
    'Confirmations train people to click "Yes" without reading, so they fail at the one moment they matter. An Undo toast costs nothing when you meant it, and saves you when you did not.',
  ],
  why: 'Most deletions are intentional, so a dialog taxes every one to guard the rare mistake, and habit means people click Yes anyway. Gmail\'s "Undo send" and every trash folder work this way; keep confirms for the irreversible.',
  rules: [
    'Act immediately, then show Undo for 5–10 seconds.',
    'Put Undo in a toast near where the action happened, reachable by keyboard.',
    'Restore the item to exactly where it was.',
    'Reserve confirmation dialogs for truly irreversible or costly actions.',
  ],
  related: ['toasts-snackbars', 'error-prevention', 'optimistic-ui', 'modals-sheets-drawers-popovers', 'action-led-button-labels'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="14" y="12" width="64" height="40" rx="6" opacity=".55"/>
    <rect class="fill-surface" x="22" y="38" width="22" height="8" rx="4"/><rect class="fill-surface" x="48" y="38" width="22" height="8" rx="4"/>
    <path class="stroke-ink" stroke-width="3" stroke-linecap="round" d="M20 18L72 46M72 18L20 46"/>
    <rect class="fill-ink" x="38" y="66" width="108" height="24" rx="8"/>
    <rect class="fill-muted" x="48" y="75" width="40" height="6" rx="3"/>
    <path class="stroke-accent" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M128 82c4-8-2-14-9-12M116 66l3 4-4 3"/>
  </svg>`,
  thumbAlt: 'A small dialog crossed out above a dark bar with a curved back arrow at its end',

  controls: {
    mode: choice({ label: 'Deleting', options: { confirm: 'Asks first', undo: 'Offers undo' }, value: 'undo' }),
  },

  spot: {
    scene: 'Clearing out a downloads folder, one file at a time',
    broken: { mode: 'confirm' },
    answer: 'Every routine delete stops for "Are you sure?", so people learn to click Delete blind. Deleting at once with an Undo toast costs one click and still rescues the real mistake.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 360px) minmax(0, 1fr); align-items: center; } }
        .app { position: relative; block-size: 330px; overflow: clip; padding: var(--space-3); display: grid; grid-template-rows: auto 1fr; }
        .app h3 { font: 650 var(--step-1)/1.1 var(--font-display); padding: var(--space-2) var(--space-2) var(--space-3); }
        .list { display: grid; align-content: start; }
        .file { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2); border-block-end: 1px solid var(--line); overflow: clip; }
        .file[hidden] { display: none; }
        .file .ic { inline-size: 30px; block-size: 36px; border-radius: 4px 10px 4px 4px; background: var(--accent-soft); flex: none; }
        .file div { flex: 1; min-inline-size: 0; display: grid; }
        .file b { font: 550 var(--step--1)/1.3 var(--font-ui); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .file span { font-size: var(--step--2); color: var(--ink-muted); }
        .del { inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-2); background: none; color: var(--ink-muted); cursor: pointer; display: grid; place-items: center; flex: none; }
        .del:hover { background: color-mix(in oklch, var(--danger) 12%, transparent); color: var(--danger); }
        .del svg { inline-size: 18px; }
        .empty { display: grid; gap: var(--space-3); justify-items: center; padding: var(--space-6) 0; color: var(--ink-muted); }
        .empty:not(.on) { display: none; }
        .scrim { position: absolute; inset: 0; display: grid; place-items: center; padding: var(--space-4); background: oklch(18% 0.02 275 / .4); }
        .scrim:not(.on) { display: none; }
        .dlg { padding: var(--space-4); display: grid; gap: var(--space-3); inline-size: 100%; }
        .dlg b { font-weight: 650; }
        .dlg p { font-size: var(--step--1); color: var(--ink-muted); }
        .dlg .row2 { display: flex; justify-content: flex-end; gap: var(--space-2); }
        .dlg .btn { min-block-size: 40px; }
        .dlg .danger { background: var(--danger); }
        /* --act: the toast is an inverted surface, so its action colour inverts too (same recipe as toasts-snackbars). */
        .toast { --act: light-dark(oklch(82% 0.13 var(--h)), oklch(46% 0.15 var(--h))); position: absolute; left: var(--space-3); right: var(--space-3); bottom: var(--space-3); display: flex; align-items: center; gap: var(--space-3);
                 padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4); border-radius: var(--radius-3); background: var(--ink); color: var(--bg); box-shadow: var(--shadow-3);
                 overflow: clip; transition: translate var(--dur-3) var(--ease-out), opacity var(--dur-2); }
        .toast:not(.on) { translate: 0 calc(100% + var(--space-4)); opacity: 0; pointer-events: none; }
        .toast span { flex: 1; font-size: var(--step--1); min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .toast button { min-block-size: 36px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-2); background: transparent; color: var(--act); font-weight: 700; cursor: pointer; }
        .toast i { position: absolute; left: 0; bottom: 0; block-size: 3px; inline-size: 100%; background: var(--act); transform-origin: left; }
        .toast.on i { animation: drain ${TOAST_MS}ms linear forwards; }
        @keyframes drain { to { scale: 0 1; } }
        .tally { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: var(--space-2) var(--space-5); }
        .tally b { font: 650 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; display: block; }
        .tally span { font: var(--text-label); color: var(--ink-muted); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="app surface" data-overflow-ok>
          <h3>Downloads</h3>
          <div class="list"></div>
          <div class="empty"><span>All clear.</span><button class="btn secondary restore" type="button">Restore files</button></div>
          <div class="scrim"><div class="dlg raised" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
            <b id="dlg-t"></b><p>This can't be undone.</p>
            <div class="row2"><button class="btn secondary cancel" type="button">Cancel</button><button class="btn danger ok" type="button">Delete</button></div>
          </div></div>
          <div class="toast" role="status"><span></span><button class="undo" type="button">Undo</button><i aria-hidden="true"></i></div>
        </div>
        <div class="stack">
          <div class="tally">
            <div><b class="t-del">0</b><span>deleted</span></div>
            <div><b class="t-click">0</b><span>clicks</span></div>
            <div><b class="t-save">0</b><span>rescued</span></div>
          </div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const list = q('.list'), scrim = q('.scrim'), toast = q('.toast'), cap = q('.cap');
    let mode = 'undo', pending = null, last = null, token = 0;
    const t = { del: 0, click: 0, save: 0 };
    const tally = () => { q('.t-del').textContent = t.del; q('.t-click').textContent = t.click; q('.t-save').textContent = t.save; };
    const trash = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const render = () => {
      list.innerHTML = FILES.map(([n, size], i) => `<div class="file" data-i="${i}"><i class="ic" aria-hidden="true"></i><div><b>${n}</b><span>${size}</span></div>
        <button class="del" type="button" aria-label="Delete ${n}">${trash}</button></div>`).join('');
      q('.empty').classList.remove('on');
    };
    const empty = () => q('.empty').classList.toggle('on', !list.querySelector('.file:not([hidden])'));
    const remove = (row) => {
      t.del++; tally();
      row.dataset.gone = '1';
      const done = () => { if (!row.dataset.gone) return; row.hidden = true; row.style.blockSize = ''; empty(); }; // Undo may have landed first
      if (kit.reducedMotion) return done();
      row.animate([{ opacity: 1, blockSize: `${row.offsetHeight}px` }, { opacity: 0, blockSize: '0px', paddingBlock: '0px' }], { duration: 220, easing: 'ease-in' });
      kit.after(210, done);
    };

    list.addEventListener('click', (e) => {
      const b = e.target.closest('.del');
      if (!b) return;
      const row = b.closest('.file'), name = row.querySelector('b').textContent;
      t.click++; tally();
      if (mode === 'confirm') {
        ask(row);
        q('.cancel').focus({ preventScroll: true });
        return;
      }
      remove(row);
      last = row;
      const my = ++token;
      toast.classList.remove('on'); void toast.offsetWidth;
      toast.querySelector('span').textContent = `Deleted ${name}`;
      toast.classList.add('on');
      kit.announce(`Deleted ${name}. Undo available.`);
      kit.after(TOAST_MS, () => { if (my === token) { toast.classList.remove('on'); last = null; } });
    });
    const ask = (row) => {
      pending = row;
      q('#dlg-t').textContent = `Delete "${row.querySelector('b').textContent}"?`;
      scrim.classList.add('on');
    };
    // A dialog owes the keyboard two things: Esc cancels, and Tab stays inside.
    scrim.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); q('.cancel').click(); return; }
      if (e.key !== 'Tab') return;
      const [a, b] = [q('.cancel'), q('.ok')], at = stage.getRootNode().activeElement;
      if (e.shiftKey && at === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && at === b) { e.preventDefault(); a.focus(); }
    });
    q('.cancel').addEventListener('click', () => { t.click++; t.save++; tally(); scrim.classList.remove('on'); pending?.querySelector('.del').focus({ preventScroll: true }); pending = null; });
    q('.ok').addEventListener('click', () => { t.click++; tally(); scrim.classList.remove('on'); if (pending) remove(pending); pending = null; });
    q('.undo').addEventListener('click', () => {
      if (!last) return;
      t.click++; t.save++; t.del--; tally();
      delete last.dataset.gone; last.getAnimations().forEach((a) => a.cancel());
      last.hidden = false; empty();
      if (!kit.reducedMotion) last.animate([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      last.querySelector('.del').focus({ preventScroll: true });
      last = null; token++;
      toast.classList.remove('on');
      kit.announce('Restored.');
    });
    q('.restore').addEventListener('click', () => { render(); empty(); });
    render();

    return (s) => {
      mode = s.mode;
      scrim.classList.remove('on'); toast.classList.remove('on'); pending = null; last = null;
      if (kit.quiz && mode === 'confirm') ask(list.querySelector('.file:not([hidden])')); // Spot the problem: show the question mid-cleanup
      cap.textContent = mode === 'undo'
        ? 'Delete a few files. Each goes in one click, and the toast gives you five seconds to change your mind. Clicks per delete: 1.'
        : 'Delete a few files. Every single one stops you with the same question, so by the third you click Delete without reading. Clicks per delete: 2.';
    };
  },
});
