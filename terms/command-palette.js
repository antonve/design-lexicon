import { term } from '../kit/term.js';

const CMDS = [
  ['Recent', 'Open “Launch plan”', ''],
  ['Recent', 'Invite teammates', ''],
  ['Create', 'New project', '⌘N'],
  ['Create', 'New document', '⌥⌘N'],
  ['Create', 'New issue', 'C'],
  ['Go to', 'Go to inbox', 'G I'],
  ['Go to', 'Go to settings', '⌘,'],
  ['Go to', 'Go to billing', ''],
  ['Go to', 'Go to profile', 'G P'],
  ['View', 'Toggle sidebar', '⌘\\'],
  ['View', 'Switch to dark theme', ''],
  ['View', 'Zoom in', '⌘+'],
  ['Account', 'Copy invite link', ''],
  ['Account', 'Keyboard shortcuts', '?'],
  ['Account', 'Sign out', ''],
];

/** Subsequence match ("nwpr" finds "New project"). Returns matched indices, or null. Word starts score higher. */
function fuzzy(q, label) {
  const l = label.toLowerCase(); const hits = []; let from = 0, score = 0;
  for (const ch of q.toLowerCase().replace(/\s+/g, '')) {
    const k = l.indexOf(ch, from);
    if (k < 0) return null;
    score += k === from ? 2 : 0; score += k === 0 || l[k - 1] === ' ' ? 3 : 0;
    hits.push(k); from = k + 1;
  }
  return { hits, score };
}
const mark = (label, hits) => [...label].map((c, i) => (hits.includes(i) ? `<mark>${c}</mark>` : c)).join('');

export default term({
  hook: 'Every feature is one shortcut and three letters away, no menus to memorise',
  explain: [
    'A command palette is a search box for actions. Press `⌘K` (or `Ctrl K`), type a few letters of what you want to do, press `Enter`. It finds commands by fuzzy matching, so "nwpr" is enough for "New project".',
    'It gives power users a single door to everything, and it teaches as it goes: each result shows its own keyboard shortcut, so next time you can skip the palette entirely.',
  ],
  why: 'VS Code, Linear, Figma, Slack and Raycast all made it their front door because menus stop scaling once an app has hundreds of features. Recognising "New project" in a filtered list is far easier than recalling which menu hides it.',
  rules: [
    'Open it with ⌘K or Ctrl K, and close it with Esc.',
    'Match fuzzily and rank word starts first; show results on the very first keystroke.',
    'Show recent commands before the user types anything.',
    'Print each command\'s own shortcut on its row so people graduate from the palette.',
  ],
  related: ['keyboard-shortcuts', 'recognition-over-recall', 'combobox-typeahead', 'hicks-law', 'search-filters-facets'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hl { transition: transform .35s var(--ease-out); }
      :host(:hover) .hl { transform: translateY(14px); }
    </style>
    <rect class="fill-muted" x="0" y="0" width="160" height="100" opacity=".5"/>
    <rect class="fill-surface" x="22" y="12" width="116" height="78" rx="8"/>
    <circle class="stroke-ink" cx="35" cy="25" r="4.5" stroke-width="2"/><path class="stroke-ink" d="M38.5 28.5l3 3" stroke-width="2" stroke-linecap="round"/>
    <rect class="fill-ink" x="47" y="22" width="22" height="6" rx="1"/><rect class="fill-ink" x="70" y="19" width="1.5" height="12"/>
    <rect class="fill-surface stroke-ink" x="104" y="16.5" width="27" height="15" rx="3" stroke-width="1.5"/>
    <path class="stroke-ink" d="M105 30.5h25" stroke-width="2"/>
    <text class="fill-ink" x="117.5" y="27.5" text-anchor="middle" style="font: 700 10px var(--font-ui)">⌘K</text>
    <rect class="fill-muted" x="22" y="37" width="116" height="1"/>
    <rect class="fill-accent-soft hl" x="28" y="42" width="104" height="13" rx="3"/>
    <rect class="fill-accent" x="34" y="46" width="44" height="5" rx="2.5"/>
    <rect class="fill-muted" x="34" y="60" width="54" height="5" rx="2.5"/>
    <rect class="fill-muted" x="34" y="74" width="36" height="5" rx="2.5"/>
    <rect class="stroke-muted" x="114" y="45" width="12" height="8" rx="2" stroke-width="1"/>
    <rect class="stroke-muted" x="114" y="59" width="12" height="8" rx="2" stroke-width="1"/>
  </svg>`,
  thumbAlt: 'A floating search box marked with a ⌘K keycap over a dimmed screen, a short list of results below with the top one highlighted',

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .app { position: relative; block-size: 380px; max-inline-size: 640px; margin-inline: auto; overflow: clip; display: grid; grid-template-columns: auto 1fr; }
        .side { inline-size: 56px; padding: var(--space-3) var(--space-2); display: grid; gap: var(--space-2); align-content: start; border-inline-end: 1px solid var(--line); background: var(--surface-2); }
        .side i { display: block; block-size: 24px; border-radius: var(--radius-1); background: var(--block); }
        .main { padding: var(--space-4); display: grid; gap: var(--space-4); align-content: start; }
        .hint { display: flex; align-items: center; gap: var(--space-2); justify-self: start; min-block-size: 44px; padding-inline: var(--space-3); border-radius: var(--radius-2);
                border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink-muted); cursor: pointer; }
        .hint kbd, li kbd { font: 600 var(--step--2)/1 var(--font-mono); padding: 4px 6px; border-radius: 4px; border: 1px solid var(--line-strong); border-block-end-width: 2px; color: var(--ink-muted); background: var(--surface); }
        .result { font-weight: 600; color: var(--accent-ink); }
        .scrim { position: absolute; inset: 0; background: oklch(18% 0.02 var(--hue) / .38); opacity: 0; pointer-events: none; transition: opacity var(--dur-2) var(--ease-out); }
        .pal { position: absolute; inset-block-start: 28px; inset-inline: 0; margin-inline: auto; inline-size: min(460px, calc(100% - 24px));
               background: var(--surface-raised); border-radius: var(--radius-3); box-shadow: var(--shadow-3), 0 0 0 1px var(--line);
               overflow: hidden; opacity: 0; transform: scale(.97) translateY(-6px); pointer-events: none;
               transition: opacity var(--dur-2) var(--ease-out), transform var(--dur-2) var(--ease-out); }
        .app.open .scrim { opacity: 1; pointer-events: auto; }
        .app.open .pal { opacity: 1; transform: none; pointer-events: auto; }
        .search { display: flex; align-items: center; gap: var(--space-2); padding-inline: var(--space-4); border-block-end: 1px solid var(--line); }
        .search svg { inline-size: 18px; block-size: 18px; flex: none; color: var(--ink-muted); }
        input { flex: 1; min-inline-size: 0; block-size: 52px; border: 0; background: none; font-size: var(--step-0); }
        input:focus-visible { outline-offset: -2px; border-radius: var(--radius-1); }
        ul { list-style: none; margin: 0; padding: var(--space-2); max-block-size: 236px; overflow: auto; scroll-padding-block: var(--space-6); }
        .grp { padding: var(--space-2) var(--space-2) var(--space-1); font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); }
        li[role=option] { display: flex; align-items: center; gap: var(--space-2); min-block-size: 40px; padding-inline: var(--space-3); border-radius: var(--radius-2); cursor: pointer; }
        li[role=option] span { flex: 1; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        li[aria-selected=true] { background: var(--accent-soft); color: var(--accent-ink); }
        li[aria-selected=true] kbd { border-color: color-mix(in oklch, var(--accent) 50%, transparent); }
        mark { background: none; color: inherit; font-weight: 700; text-decoration: underline 2px var(--accent); text-underline-offset: 3px; }
        .none { padding: var(--space-5) var(--space-3); text-align: center; color: var(--ink-muted); }
        .foot { display: flex; gap: var(--space-4); padding: var(--space-2) var(--space-4); border-block-start: 1px solid var(--line); font-size: var(--step--2); color: var(--ink-muted); background: var(--surface-2); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="app surface open">
        <div class="side" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <div class="main">
          <button class="hint" aria-label="Open command palette">Search or run a command <kbd>⌘K</kbd></button>
          <p class="result muted" aria-live="off"></p>
          <div class="lines"><i></i><i></i><i style="--w:70%"></i></div>
          <div class="lines"><i></i><i style="--w:86%"></i><i style="--w:40%"></i></div>
        </div>
        <div class="scrim"></div>
        <div class="pal" role="dialog" aria-label="Command palette">
          <div class="search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <input role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-autocomplete="list" aria-label="Type a command" placeholder="Type a command…" autocomplete="off" spellcheck="false">
          </div>
          <ul id="cmd-list" role="listbox" aria-label="Commands"></ul>
          <div class="foot" aria-hidden="true"><span>↑↓ move</span><span>↵ run</span><span>esc close</span></div>
        </div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const app = $('.app'), input = $('input'), list = $('ul'), caption = $('.caption'), result = $('.result'), hint = $('.hint');
    let rows = [], active = 0;

    const render = () => {
      const q = input.value.trim();
      rows = q
        ? CMDS.map(([g, label, kbd], i) => ({ g: 'Results', label, kbd, i, m: fuzzy(q, label) })).filter((r) => r.m).sort((a, b) => b.m.score - a.m.score)
        : CMDS.map(([g, label, kbd], i) => ({ g, label, kbd, i, m: { hits: [] } })).filter((r) => r.g === 'Recent' || r.g === 'Create' || r.g === 'Go to');
      active = Math.min(active, Math.max(rows.length - 1, 0));
      let last = '', html = '';
      rows.forEach((r, k) => {
        if (r.g !== last) { html += `<li class="grp" role="presentation">${r.g}</li>`; last = r.g; }
        html += `<li role="option" id="opt-${k}" data-k="${k}" aria-selected="${k === active}"><span>${mark(r.label, r.m.hits)}</span>${r.kbd ? `<kbd>${r.kbd}</kbd>` : ''}</li>`;
      });
      list.innerHTML = rows.length ? html : `<li class="none" role="presentation">No command matches “${q.replace(/</g, '&lt;')}”</li>`;
      input.setAttribute('aria-activedescendant', rows.length ? `opt-${active}` : '');
      caption.textContent = q
        ? `“${q}” narrows ${CMDS.length} commands to ${rows.length}. Letters only need to appear in order: try “nwpr” or “gtb”.`
        : `Nothing typed yet, so it offers recent commands first. Start typing: ${CMDS.length} commands, one box.`;
    };
    const move = (d) => {
      if (!rows.length) return;
      active = (active + d + rows.length) % rows.length;
      list.querySelectorAll('[role=option]').forEach((el, k) => el.setAttribute('aria-selected', String(k === active)));
      input.setAttribute('aria-activedescendant', `opt-${active}`);
      list.querySelector(`[data-k="${active}"]`)?.scrollIntoView({ block: 'nearest' });
    };
    const open = (focus) => {
      app.classList.add('open'); $('.pal').inert = false; $('.main').inert = true;
      input.value = ''; active = 0; render();
      if (focus) input.focus();
    };
    const close = (focus) => {
      app.classList.remove('open'); $('.pal').inert = true; $('.main').inert = false;
      if (focus) hint.focus();
    };
    const run = () => {
      const r = rows[active];
      if (!r) return;
      close(true);
      result.textContent = `✓ Ran “${r.label}”${r.kbd ? `. Next time: ${r.kbd}` : ''}`;
      kit.announce(`Ran ${r.label}`);
      caption.textContent = r.kbd ? `Notice the shortcut it taught you: ${r.kbd}. The palette is also a tutor.` : 'Done, without touching a menu. Press ⌘K or Ctrl K to open it again.';
    };

    input.addEventListener('input', () => { active = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); run(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    });
    list.addEventListener('pointerdown', (e) => e.preventDefault());
    list.addEventListener('click', (e) => {
      const li = e.target.closest('[role=option]');
      if (li) { active = Number(li.dataset.k); run(); }
    });
    list.addEventListener('pointermove', (e) => {
      const li = e.target.closest('[role=option]');
      if (li && Number(li.dataset.k) !== active) move(Number(li.dataset.k) - active);
    });
    $('.scrim').addEventListener('click', () => close(true));
    hint.addEventListener('click', () => open(true));
    // ⌘K / Ctrl K while focus is inside the demo (not page-wide: the app may use it too)
    stage.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        app.classList.contains('open') ? close(true) : open(true);
      }
    });

    open(false);
    input.value = 'new';
    render();
  },
});
