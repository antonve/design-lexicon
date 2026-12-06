import { term, toggle } from '../kit/term.js';

export default term({
  hook: 'Open a dialog, move focus in, keep it there, and hand it back when you close',
  explain: [
    'Focus management means deciding where keyboard focus goes when the screen changes. When a modal opens, focus should move into it. While it’s open, Tab should cycle inside it: that loop is the focus trap. When it closes, focus should return to the button that opened it.',
    'The native `<dialog>` element with `showModal()` does all three for you, and `inert` switches off everything behind an overlay. Hand-rolled modals need to do it in script.',
  ],
  why: 'Without it, a keyboard user opens “Delete project?”, presses Tab and lands on a button hidden behind the overlay; Enter there does something they never saw. On close, focus resets to the top of the page.',
  rules: [
    'On open, move focus to the first useful control (often the safe one, like Cancel).',
    'Trap Tab and Shift+Tab inside the modal; make the page behind it `inert`.',
    'Close on Esc, and always return focus to the element that opened it.',
    'Prefer native `<dialog>`; it gets all three right out of the box.',
  ],
  related: ['modals-sheets-drawers-popovers', 'keyboard-navigation-tab-order', 'focus-rings', 'overlays-scrims', 'undo-over-confirm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .dg { fill: var(--surface-raised); stroke: var(--line-strong); }
      .ring { fill: none; stroke: var(--focus); }
      .loop { transform-origin: 80px 54px; transition: rotate .9s var(--ease-in-out); }
      :host(:hover) .loop, :host(:focus-within) .loop { rotate: 360deg; }
    </style>
    <rect class="fill-muted" x="8" y="8" width="144" height="84" rx="8" opacity=".6"/>
    <rect class="fill-muted" x="18" y="18" width="40" height="6" rx="3"/><rect class="fill-muted" x="18" y="80" width="56" height="6" rx="3"/>
    <rect class="dg" x="34" y="22" width="92" height="64" rx="8" stroke-width="1"/>
    <rect class="fill-ink" x="44" y="32" width="44" height="6" rx="3"/>
    <rect class="fill-muted" x="44" y="66" width="34" height="12" rx="4"/>
    <rect class="ring" x="41" y="63" width="40" height="18" rx="6" stroke-width="2"/>
    <rect class="fill-accent" x="82" y="66" width="34" height="12" rx="4"/>
    <g class="loop">
      <path class="stroke-accent" d="M62 50 a18 7 0 1 1 0 .1" stroke-width="2.2" stroke-linecap="round" transform="translate(18 2)"/>
      <path class="fill-accent" d="M79 45 l6 2.6 -6 2.8 Z"/>
    </g>
  </svg>`,
  thumbAlt: 'A small dialog over a dimmed page; a looping arrow circles inside the dialog and never leaves it',

  controls: {
    trap: toggle({ label: 'Manage focus', value: true }),
  },

  spot: {
    scene: 'A delete confirmation, one Tab press after it opened',
    broken: { trap: false },
    fixed: { trap: true },
    answer: 'Focus stayed on the page behind the dialog, so Tab lands on Save changes under the overlay. Moving focus into the dialog, trapping Tab there and returning it on close fixes it.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ol { margin: 0; } ol { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: start; }
        .app { position: relative; overflow: clip; min-block-size: 330px; }
        .bg { padding: var(--space-5); display: grid; gap: var(--space-4); }
        .crumb { font-size: var(--step--1); color: var(--ink-muted); }
        .bg h3 { font: 650 var(--step-2) / 1.1 var(--font-display); }
        .bg label { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        .bg input { block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--line-strong); border-radius: var(--radius-2);
                    background: var(--surface); color: var(--ink); font: var(--text-body); font-size: var(--step--1); }
        .bg a { justify-self: start; color: var(--accent-ink); font-size: var(--step--1); text-underline-offset: 3px; border-radius: 2px; }
        .zone { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; justify-content: space-between; padding: var(--space-3);
                border: 1px solid color-mix(in oklch, var(--danger) 35%, transparent); border-radius: var(--radius-2); font-size: var(--step--1); }
        .b { min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-2); font: 600 var(--step--1) / 1 var(--font-ui); cursor: pointer; }
        .b.danger { background: var(--danger); color: var(--surface); }
        .b.quiet { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .scrim { position: absolute; inset: 0; z-index: 2; background: oklch(18% 0.02 275 / .5); opacity: 0; visibility: hidden;
                 transition: opacity var(--dur-3) var(--ease-out), visibility var(--dur-3); }
        .dlg { position: absolute; z-index: 3; inset-inline: var(--space-4); inset-block-start: 50%; max-inline-size: 320px; margin-inline: auto;
               padding: var(--space-5); display: grid; gap: var(--space-3); translate: 0 -50%; scale: .96; opacity: 0; visibility: hidden;
               transition: opacity var(--dur-2) var(--ease-out), scale var(--dur-3) var(--ease-out), visibility var(--dur-2); }
        .dlg h4 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .dlg p { font-size: var(--step--1); color: var(--ink-muted); }
        .acts { display: flex; gap: var(--space-2); justify-content: flex-end; margin-block-start: var(--space-2); }
        .open .scrim { opacity: 1; visibility: visible; }
        .open .dlg { opacity: 1; scale: 1; visibility: visible; }
        .lost { position: relative; z-index: 4; }
        .lost-tag { position: absolute; z-index: 5; padding: 2px 8px; border-radius: 99px; background: var(--danger); color: var(--surface);
                    font: 600 11px / 1.5 var(--font-ui); white-space: nowrap; pointer-events: none; display: none; }
        .side { display: grid; gap: var(--space-3); }
        .side h4 { font: var(--text-label); color: var(--ink-muted); }
        .ring { box-shadow: 0 0 0 2px var(--surface-raised), 0 0 0 4px var(--focus); }
        .foot { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; justify-content: space-between; }
        .trail { display: grid; gap: var(--space-2); counter-reset: s; }
        .trail li { display: grid; grid-template-columns: 22px 1fr; gap: var(--space-2); align-items: start; font-size: var(--step--1); line-height: 1.4;
                    animation: in var(--dur-3) var(--ease-out); }
        .trail li i { inline-size: 22px; block-size: 22px; display: grid; place-items: center; border-radius: 99px; font: 700 12px / 1 var(--font-ui); font-style: normal; }
        .trail li.ok i { background: color-mix(in oklch, var(--success) 18%, transparent); color: var(--success); }
        .trail li.no i { background: color-mix(in oklch, var(--danger) 18%, transparent); color: var(--danger); }
        .trail li.info i { background: var(--surface-2); color: var(--ink-muted); }
        .trail .hint { color: var(--ink-muted); display: block; }
        kbd { font: 600 11px / 1 var(--font-mono); padding: 2px 5px; border: 1px solid var(--line-strong); border-block-end-width: 2px; border-radius: 4px; background: var(--surface); }
        @keyframes in { from { opacity: 0; translate: 0 4px; } }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="wrap">
        <div class="app surface">
          <div class="scrim"></div>
          <div class="dlg raised" role="dialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-d">
            <h4 id="dlg-t">Delete “Moonbase”?</h4>
            <p id="dlg-d">All 214 files go with it. This can’t be undone.</p>
            <div class="acts"><button type="button" class="b quiet cancel">Cancel</button><button type="button" class="b danger del">Delete</button></div>
          </div>
          <div class="bg">
            <span class="crumb">Moonbase · Settings</span>
            <h3>Project settings</h3>
            <label>Project name<input value="Moonbase" autocomplete="off"></label>
            <a href="#">Manage members</a>
            <div class="zone"><span>Delete this project and its 214 files.</span><button type="button" class="b danger open-btn">Delete project…</button></div>
            <div class="foot"><a href="#">Help</a><button type="button" class="b quiet">Save changes</button></div>
          </div>
          <span class="lost-tag" aria-hidden="true">Focus is here, behind the dialog</span>
        </div>
        <div class="side"${kit.quiz ? ' hidden' : ''}>
          <h4>Where focus went</h4>
          <ol class="trail" aria-live="polite"></ol>
        </div>
      </div>`;
    const app = stage.querySelector('.app');
    const bg = stage.querySelector('.bg');
    const dlg = stage.querySelector('.dlg');
    const opener = stage.querySelector('.open-btn');
    const trail = stage.querySelector('.trail');
    const tag = stage.querySelector('.lost-tag');
    const tabbables = () => [...dlg.querySelectorAll('button')];
    let managed = true;
    let isOpen = false;
    let lastKey = '';

    const nameOf = (el) => el.labels?.[0]?.firstChild.textContent.trim() || el.textContent.trim();
    const log = (kind, html) => {
      const li = Object.assign(trail.ownerDocument.createElement('li'), { className: kind });
      li.innerHTML = `<i aria-hidden="true">${kind === 'ok' ? '✓' : kind === 'no' ? '✕' : '•'}</i><span>${html}</span>`;
      trail.append(li);
      while (trail.children.length > 5) trail.firstElementChild.remove();
    };
    const intro = () => {
      trail.innerHTML = '';
      log('info', `Click <b>Delete project…</b> or reach it with <kbd>Tab</kbd> and press <kbd>Enter</kbd>.<span class="hint">Then try <kbd>Tab</kbd>, <kbd>Shift</kbd>+<kbd>Tab</kbd> and <kbd>Esc</kbd>.</span>`);
    };
    const clearLost = () => { for (const el of stage.querySelectorAll('.lost')) el.classList.remove('lost'); tag.style.display = 'none'; };

    const open = () => {
      if (isOpen) return;
      isOpen = true;
      lastKey = '';
      app.classList.add('open');
      if (managed) {
        bg.inert = true;
        dlg.querySelector('.cancel').focus();
      } else {
        log('no', 'Dialog opened, but focus stayed on <b>Delete project…</b>, under the overlay.');
      }
    };
    const reset = () => { isOpen = false; app.classList.remove('open'); bg.inert = false; clearLost(); };
    const close = (why) => {
      if (!isOpen) return;
      isOpen = false;
      app.classList.remove('open');
      bg.inert = false;
      clearLost();
      if (managed) {
        opener.focus();
        log('ok', `${why}. Focus returned to <b>Delete project…</b>, right where you left off.`);
      } else {
        stage.getRootNode().activeElement?.blur();
        log('no', `${why}. Focus was dropped; the next Tab starts again from the top of the page.`);
      }
    };

    opener.addEventListener('click', open);
    dlg.querySelector('.cancel').addEventListener('click', () => close('Cancelled'));
    dlg.querySelector('.del').addEventListener('click', () => close('Deleted (not really)'));
    bg.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
    app.addEventListener('keydown', (e) => {
      lastKey = e.key === 'Tab' ? (e.shiftKey ? 'Shift+Tab' : 'Tab') : e.key;
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close('Esc pressed'); return; }
      if (managed && e.key === 'Tab') {
        const t = tabbables();
        const i = t.indexOf(e.target);
        const next = e.shiftKey ? (i <= 0 ? t.at(-1) : t[i - 1]) : (i === t.length - 1 ? t[0] : t[i + 1]);
        e.preventDefault();
        lastKey += (e.shiftKey ? i <= 0 : i === t.length - 1) ? ' (wrapped)' : '';
        next.focus();
      }
    });
    app.addEventListener('focusin', (e) => {
      clearLost();
      if (!isOpen) return;
      const el = e.target;
      const via = lastKey ? `<kbd>${lastKey.split(' ')[0]}</kbd>${lastKey.includes('wrapped') ? ' (wrapped around)' : ''} → ` : 'Opened → ';
      if (dlg.contains(el)) {
        log('ok', `${via}<b>${nameOf(el)}</b>, inside the dialog.`);
      } else {
        el.classList.add('lost');
        const a = app.getBoundingClientRect(), r = el.getBoundingClientRect();
        Object.assign(tag.style, { display: 'block', insetBlockStart: `${r.bottom - a.top + 6}px`, insetInlineStart: `${Math.max(8, Math.min(r.left - a.left, a.width - 230))}px` });
        log('no', `${via}<b>${nameOf(el)}</b>, behind the overlay. You can’t see it, but Enter would activate it.`);
      }
      lastKey = '';
    });
    app.addEventListener('focusout', (e) => {
      if (isOpen && !app.contains(e.relatedTarget)) log('no', 'Focus left the dialog and the page entirely.');
    });

    intro();
    return (s, changed) => {
      managed = s.trap;
      if (kit.quiz) {
        // Spot the problem: show the moment after one Tab, drawn without moving the page's real focus.
        for (const el of stage.querySelectorAll('.ring')) el.classList.remove('ring', 'lost');
        app.classList.add('open');
        bg.inert = managed;
        const el = managed ? dlg.querySelector('.del') : bg.querySelector('.foot .b');
        el.classList.add('ring');
        if (!managed) el.classList.add('lost');
        return;
      }
      if (changed === 'trap') { reset(); intro(); }
    };
  },
});
