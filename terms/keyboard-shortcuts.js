import { term, toggle } from '../kit/term.js';

const MAIL = [
  ['Rosa Kim', 'Venue is confirmed'], ['Deploy bot', 'Build 1824 passed'], ['Omar Haddad', 'Draft for Thursday'],
  ['Lena Ortiz', 'Quick question about tables'], ['Team calendar', 'Planning moved to 3 pm'], ['Priya Nair', 'Photos from Saturday'],
  ['Billing', 'Your receipt for December'],
];
const KEYS = [['J', 'Next message'], ['K', 'Previous message'], ['E', 'Archive'], ['S', 'Star'], ['/', 'Search'], ['?', 'All shortcuts'], ['Esc', 'Leave search']];

export default term({
  hook: 'The mouse is for finding things; the keyboard is for doing them a hundred times',
  explain: [
    'Keyboard shortcuts let frequent users trigger actions without reaching for the pointer: J and K to move through a list, E to archive, / to jump into search, ? to see them all. One keystroke replaces a hand trip, an aim and a click.',
    'They only pay off if people discover them. Good apps print the key next to the command (in buttons, menus and tooltips), keep a ? cheat sheet one keystroke away, and never fire single-letter shortcuts while someone is typing in a field.',
  ],
  why: 'In a mail inbox or a bug tracker, shortcuts turn minutes into seconds and keep power users loyal. Hidden ones help nobody, and ones that fire while typing destroy work: type "see you" in search and two emails vanish.',
  rules: [
    'Show the key beside every command that has one, in buttons, menus and tooltips.',
    'Make ? open a list of every shortcut; make Esc always back out.',
    'Ignore single-key shortcuts while focus is in a text field.',
    'Follow conventions people know: J/K, / for search, ⌘K or Ctrl+K for commands.',
  ],
  related: ['command-palette', 'keyboard-navigation-tab-order', 'recognition-over-recall', 'fittss-law', 'focus-rings'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .cap { transition: translate .15s var(--ease-out); }
      :host(:hover) .press { translate: 0 3px; }
      .k { font: 700 15px var(--font-mono); }
    </style>
    <g class="cap"><rect class="fill-muted" x="14" y="38" width="34" height="34" rx="7"/><rect class="fill-surface stroke-muted" x="14" y="34" width="34" height="32" rx="7" stroke-width="1.5"/>
      <text class="k fill-ink" x="31" y="55" text-anchor="middle">J</text></g>
    <g class="cap"><rect class="fill-muted" x="54" y="38" width="34" height="34" rx="7"/><rect class="fill-surface stroke-muted" x="54" y="34" width="34" height="32" rx="7" stroke-width="1.5"/>
      <text class="k fill-ink" x="71" y="55" text-anchor="middle">K</text></g>
    <g class="cap press"><rect class="fill-accent" x="102" y="38" width="44" height="34" rx="7" opacity=".55"/><rect class="fill-accent" x="102" y="34" width="44" height="32" rx="7"/>
      <text class="k" x="124" y="55" text-anchor="middle" fill="var(--on-accent)">E</text></g>
    <path class="stroke-muted" stroke-width="2" stroke-linecap="round" d="M14 84 H146" stroke-dasharray="2 6"/>
  </svg>`,
  thumbAlt: 'Three keycaps, J, K and a highlighted E being pressed',

  controls: {
    hints: toggle({ label: 'Show key hints', value: true }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, h4, ul, dl, dd { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .app { position: relative; display: grid; grid-template-rows: auto 1fr; min-block-size: 300px; overflow: hidden;
               border-radius: var(--radius-4); border: 1px solid var(--line-strong); background: var(--surface); box-shadow: var(--shadow-2); }
        .tools { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; padding: var(--space-2) var(--space-3); border-block-end: 1px solid var(--line); background: var(--surface-2); }
        .find { flex: 1 1 140px; display: flex; align-items: center; gap: var(--space-2); min-block-size: 36px; padding-inline: var(--space-3); border-radius: 99px;
                border: 1px solid var(--line-strong); background: var(--surface); }
        .find:focus-within { border-color: var(--accent); }
        .find input { flex: 1; inline-size: 0; min-inline-size: 0; border: 0; background: none; font-size: var(--step--1); }
        .tb { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px; padding-inline: var(--space-3); border-radius: var(--radius-2);
              border: 1px solid var(--line-strong); background: var(--surface); font: 600 var(--step--1) / 1 var(--font-ui); cursor: pointer; }
        kbd { display: inline-grid; place-items: center; min-inline-size: 22px; block-size: 22px; padding-inline: 5px; border-radius: 5px;
              border: 1px solid var(--line-strong); border-block-end-width: 2px; background: var(--surface); color: var(--ink-muted);
              font: 700 var(--step--2) / 1 var(--font-mono); transition: opacity var(--dur-2), scale var(--dur-2); }
        .nohints .tools kbd, .nohints .tip { opacity: 0; scale: .8; }
        .nohints .tools kbd { position: absolute; }
        ul { list-style: none; padding: var(--space-2) var(--space-2) 52px; display: grid; align-content: start; }
        ul:focus-visible { outline-offset: -3px; border-radius: var(--radius-3); }
        li { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-3); }
        li > div { overflow: hidden; min-block-size: 0; display: grid; grid-template-columns: 18px 8.5em 1fr; gap: var(--space-2); align-items: center;
                   padding: 7px var(--space-2); border-radius: var(--radius-2); font-size: var(--step--1); cursor: pointer; position: relative; }
        li.gone { grid-template-rows: 0fr; opacity: 0; }
        li b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        li span { color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        li i { font-style: normal; color: var(--line-strong); font-size: var(--step-0); line-height: 1; }
        li.star i { color: var(--warning); }
        li[aria-selected="true"] > div { background: var(--accent-soft); }
        li[aria-selected="true"] > div::before { content: ''; position: absolute; inset-inline-start: 0; inset-block: 6px; inline-size: 3px; border-radius: 3px; background: var(--accent); }
        .zero { padding: var(--space-6) var(--space-4); text-align: center; color: var(--ink-muted); font-size: var(--step--1); }
        .zero b { display: block; color: var(--ink); font: 650 var(--step-2) / 1.2 var(--font-display); }
        .tip { position: absolute; inset-block-end: var(--space-3); inset-inline-end: var(--space-3); display: flex; gap: 6px; align-items: center;
               padding: 6px 10px; border-radius: 99px; background: var(--surface-raised); box-shadow: var(--shadow-2); font-size: var(--step--2); color: var(--ink-muted);
               transition: opacity var(--dur-2), scale var(--dur-2); }
        .sheet { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; padding: var(--space-4); background: oklch(20% 0.02 260 / .4);
                 opacity: 0; visibility: hidden; transition: opacity var(--dur-2), visibility var(--dur-2); }
        .sheet.open { opacity: 1; visibility: visible; }
        .sheet > div { inline-size: min(100%, 320px); padding: var(--space-4); border-radius: var(--radius-4); background: var(--surface-raised); box-shadow: var(--shadow-3); display: grid; gap: var(--space-3); }
        .sheet h4 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .sheet dl { display: grid; grid-template-columns: auto 1fr; gap: 6px var(--space-3); align-items: center; font-size: var(--step--1); }
        .hud { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); }
        .last { display: flex; align-items: center; gap: var(--space-3); min-block-size: 48px; }
        .last kbd { min-inline-size: 44px; block-size: 44px; font-size: var(--step-1); color: var(--ink); border-radius: var(--radius-2); }
        .last kbd.hit { animation: hit var(--dur-3) var(--ease-out); background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
        .last span { font-size: var(--step--1); color: var(--ink-muted); }
        .last b { color: var(--ink); }
        .tally { display: flex; gap: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); }
        .tally b { font: 650 var(--step-2) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; margin-inline-end: 4px; }
        .tally .kb b { color: var(--accent-ink); }
        @keyframes hit { from { translate: 0 2px; scale: .94; } }
        /* No keyboard on a phone: an on-screen row of the same keys, shown on narrow stages and touch screens. */
        .pad { display: none; flex-wrap: wrap; justify-content: center; gap: var(--space-1); }
        .pad button { min-inline-size: 40px; min-block-size: 44px; padding-inline: var(--space-2); border-radius: var(--radius-2);
                      border: 1px solid var(--line-strong); border-block-end-width: 3px; background: var(--surface);
                      font: 700 var(--step-0) / 1 var(--font-mono); cursor: pointer; }
        @container (inline-size < 560px) { .pad { display: flex; } .find { flex-basis: 100%; } }
        @media (pointer: coarse) { .pad { display: flex; } }
      </style>
      <div class="wrap">
        <div class="app">
          <div class="tools">
            <label class="find"><input type="search" aria-label="Search mail" placeholder="Search mail"><kbd>/</kbd></label>
            <button class="tb" type="button" data-act="archive">Archive <kbd>E</kbd></button>
            <button class="tb" type="button" data-act="star">Star <kbd>S</kbd></button>
          </div>
          <ul role="listbox" tabindex="0" aria-label="Inbox. J and K move, E archives, S stars, question mark lists every shortcut"></ul>
          <p class="tip"><kbd>?</kbd> all shortcuts</p>
          <div class="sheet" role="dialog" aria-label="Keyboard shortcuts"><div><h4>Shortcuts</h4>
            <dl>${KEYS.map(([k, d]) => `<dt><kbd>${k}</kbd></dt><dd>${d}</dd>`).join('')}</dl></div></div>
        </div>
        <div class="pad" role="group" aria-label="On-screen keys">${[['j', 'J', 'Next message'], ['k', 'K', 'Previous message'], ['e', 'E', 'Archive'], ['s', 'S', 'Star'], ['/', '/', 'Search'], ['?', '?', 'All shortcuts']]
          .map(([k, l, d]) => `<button type="button" data-key="${k}" aria-label="${l}: ${d}">${l}</button>`).join('')}</div>
        <div class="hud">
          <div class="last"><kbd aria-hidden="true">J</kbd><span aria-live="polite">Click the inbox, then press <b>J</b>.</span></div>
          <div class="tally"><span class="kb"><b class="nk">0</b>by key</span><span><b class="nm">0</b>by mouse</span></div>
        </div>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const app = $('.app');
    const list = $('ul');
    const search = $('.find input');
    const sheet = $('.sheet');
    const lastKey = $('.last kbd');
    const lastSay = $('.last span');
    let rows = [];
    let cur = 0;
    let byKey = 0;
    let byMouse = 0;

    function fill() {
      list.innerHTML = MAIL.map(([from, subj], i) => `<li role="option" id="m${i}" aria-selected="false"><div><i aria-hidden="true">★</i><b>${from}</b><span>${subj}</span></div></li>`).join('');
      rows = [...list.children];
      cur = 0;
      select(0);
    }
    function select(i) {
      if (!rows.length) return;
      cur = Math.max(0, Math.min(rows.length - 1, i));
      rows.forEach((r, k) => r.setAttribute('aria-selected', String(k === cur)));
      list.setAttribute('aria-activedescendant', rows[cur].id);
    }
    function act(what) {
      if (!rows.length) return '';
      const row = rows[cur];
      if (what === 'star') { row.classList.toggle('star'); return row.classList.contains('star') ? 'Starred' : 'Unstarred'; }
      rows.splice(cur, 1);
      row.classList.add('gone');
      row.addEventListener('transitionend', () => row.remove(), { once: true });
      if (!rows.length) {
        list.removeAttribute('aria-activedescendant');
        list.insertAdjacentHTML('beforeend', '<li class="zero"><b>Inbox zero</b>Press any key to refill.</li>');
      } else select(cur);
      return 'Archived';
    }
    function show(key, text) {
      lastKey.textContent = key;
      lastKey.classList.remove('hit'); lastKey.offsetWidth; lastKey.classList.add('hit');
      lastSay.innerHTML = text;
    }
    const tally = () => { $('.nk').textContent = String(byKey); $('.nm').textContent = String(byMouse); };

    app.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target === search) {
        if (e.key === 'Escape') { search.blur(); list.focus(); show('Esc', 'Left search. Shortcuts are live again.'); }
        else if (e.key.length === 1 && 'jkes?'.includes(e.key.toLowerCase())) show(e.key.toUpperCase(), `Typing “${e.key}” in search. <b>No shortcut fired</b>, as it should be.`);
        return;
      }
      if (press(e.key)) e.preventDefault();
    });

    const MAP = {
      j: () => (select(cur + 1), 'Next message'), ArrowDown: () => (select(cur + 1), 'Next message'),
      k: () => (select(cur - 1), 'Previous message'), ArrowUp: () => (select(cur - 1), 'Previous message'),
      e: () => act('archive'), s: () => act('star'),
      '/': () => (search.focus(), 'Jumped to search. Try typing “e” here.'),
      '?': () => (sheet.classList.add('open'), 'Every shortcut, one key away.'),
    };
    const label = (key) => (key.length === 1 ? key.toUpperCase() : key.replace('Arrow', ''));
    /** One path for real keys and the on-screen pad. Returns true when the key did something. */
    function press(key) {
      const k = key.length === 1 ? key.toLowerCase() : key;
      if (sheet.classList.contains('open')) {
        // The cheat sheet is modal: only Esc and ? (close) act; list shortcuts must not fire behind it.
        if (k === 'Escape' || k === '?') { sheet.classList.remove('open'); show(k === '?' ? '?' : 'Esc', 'Closed the cheat sheet.'); return true; }
        if (MAP[k]) { show(label(key), 'The cheat sheet is open, so nothing fired. <b>Esc</b> closes it.'); return true; }
        return false;
      }
      if (!rows.length && k.length === 1) { list.innerHTML = ''; fill(); show(label(key), 'Refilled the inbox.'); return true; }
      const fn = MAP[k];
      if (!fn) return false;
      byKey++;
      const did = fn();
      show(label(key), `<b>${did}</b> · no hand off the keyboard.`);
      tally();
      return true;
    }
    $('.pad').addEventListener('click', (e) => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key); });
    list.addEventListener('click', (e) => {
      const li = e.target.closest('li[role="option"]');
      if (li) select(rows.indexOf(li));
    });
    $('.tools').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || !rows.length) return; // nothing to archive or star in an empty inbox
      byMouse++;
      const label = act(b.dataset.act);
      show(b.dataset.act === 'star' ? 'S' : 'E', `<b>${label}</b> by mouse: travel, aim, click. The key does it in one stroke.`);
      tally();
    });

    fill();
    return (s) => {
      app.classList.toggle('nohints', !s.hints);
      if (!s.hints) lastSay.innerHTML = 'Hints off. The shortcuts still work, but how would anyone find out?';
      else if (!byKey && !byMouse) lastSay.innerHTML = 'Click the inbox, then press <b>J</b>.';
    };
  },
});
