import { term, choice, action } from '../kit/term.js';

const ICON = {
  emoji: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  attach: '<path d="M20 11.5 12.6 19a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z"/>',
};
const LABEL = { emoji: 'Add emoji', attach: 'Attach file', mic: 'Record voice message', send: 'Send message' };
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

export default term({
  hook: 'Your eyes read the icon. A screen reader reads the label, and “button” isn’t one',
  explain: [
    'ARIA is a set of HTML attributes that tell assistive technology what an element is and what it’s called. `aria-label="Attach file"` gives an icon-only button a name; `role="switch"` with `aria-checked="true"` says a custom toggle is a switch, and that it’s on.',
    'A screen reader announces every element as name, role, state: “Mute, switch, off”. If any part is missing, the person has to guess. ARIA only changes what is announced, never how anything looks or behaves.',
  ],
  why: 'Unlabelled icon toolbars (chat, editors, players) read as “button, button, button”. WebAIM’s scan of a million home pages finds empty links on nearly half of them and empty buttons on more than a quarter.',
  rules: [
    'Give every icon-only button an `aria-label` that names the action.',
    'Prefer native elements; add a `role` only when you build a custom control.',
    'Pair every custom role with its states, like `aria-checked` or `aria-expanded`.',
    'Point `aria-labelledby` at visible text instead of repeating it.',
  ],
  related: ['semantic-html', 'screen-reader-announcements', 'alt-text', 'icon-stroke-weight-icon-grid', 'keyboard-navigation-tab-order'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tag { transform-origin: 96px 46px; transition: rotate .5s var(--ease-spring); }
      :host(:hover) .tag, :host(:focus-within) .tag { rotate: -8deg; }
    </style>
    <rect class="fill-accent" x="28" y="30" width="40" height="40" rx="12"/>
    <path d="M38 42 58 50 38 58 41 50Z" class="fill-surface"/>
    <path class="stroke-ink" d="M68 46 C80 42 88 44 96 46" stroke-width="1.5" stroke-linecap="round"/>
    <g class="tag">
      <path class="fill-surface stroke-ink" d="M96 46 104 34 H140 a4 4 0 0 1 4 4 V54 a4 4 0 0 1-4 4 H104 Z" stroke-width="1.5" stroke-linejoin="round"/>
      <circle class="fill-ink" cx="104" cy="46" r="2"/>
      <rect class="fill-ink" x="111" y="42" width="26" height="4" rx="2"/>
      <rect class="fill-muted" x="111" y="49" width="18" height="3" rx="1.5"/>
    </g>
  </svg>`,
  thumbAlt: 'An icon button with a paper-plane glyph, a luggage tag tied to it by a string',

  controls: {
    markup: choice({ label: 'Markup', options: { bare: 'Icons only', aria: 'With ARIA' }, value: 'bare' }),
    swipe: action({ label: 'Next element' }),
  },

  spot: {
    scene: 'A group chat composer, heard through a screen reader',
    broken: { markup: 'bare' },
    fixed: { markup: 'aria' },
    answer: 'The icon buttons have no names and the toggle has no role, so the ear gets “button, button” and silence. An aria-label per icon and role="switch" with aria-checked fix it.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p { margin: 0; }
        .wrap { max-inline-size: 440px; margin-inline: auto; display: grid; gap: var(--space-4); }
        .chat { padding: var(--space-4); display: grid; gap: var(--space-4); }
        .head { display: flex; align-items: center; gap: var(--space-3); }
        .head .who { flex: 1; min-inline-size: 0; display: grid; }
        .head b { font-weight: 650; }
        .head small { color: var(--ink-muted); font-size: var(--step--1); }
        .mute { display: flex; align-items: center; gap: var(--space-2); font-size: var(--step--1); color: var(--ink-muted); }
        .sw { position: relative; inline-size: 40px; block-size: 24px; border-radius: 99px; background: var(--block); cursor: pointer;
              transition: background-color var(--dur-2) var(--ease-out); flex: none; }
        .sw::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 18px; block-size: 18px; border-radius: 99px;
                     background: var(--surface-raised); box-shadow: var(--shadow-1); transition: translate var(--dur-2) var(--ease-out); }
        .sw.on { background: var(--accent); } .sw.on::after { translate: 16px; }
        .draft { padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface-2); color: var(--ink); }
        .tools { display: flex; gap: var(--space-1); align-items: center; }
        .tools .sp { flex: 1; }
        .ib { inline-size: 44px; block-size: 44px; display: grid; place-items: center; border: 0; border-radius: var(--radius-2);
              background: transparent; color: var(--ink-muted); cursor: pointer; }
        .ib:hover { background: var(--surface-2); color: var(--ink); }
        .ib svg { inline-size: 22px; block-size: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .ib.send { background: var(--accent); color: var(--on-accent); }
        .vo { box-shadow: 0 0 0 3px var(--surface), 0 0 0 6px var(--ink); border-radius: var(--radius-2); }
        .sw.vo { border-radius: 99px; }
        .say { display: flex; gap: var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3);
               background: var(--ink); color: var(--bg); min-block-size: 64px; }
        .say svg { inline-size: 22px; block-size: 22px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; opacity: .7; }
        .say q { font: 500 var(--step-1) / 1.3 var(--font-display); quotes: "“" "”"; }
        .say q.silent { font-style: italic; opacity: .6; quotes: none; }
        .meter { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); font-size: var(--step--1); color: var(--ink-muted); }
        .meter b { white-space: nowrap; font: 650 var(--step-1) / 1 var(--font-display); color: var(--ink); font-variant-numeric: tabular-nums; }
        .meter b.zero { color: var(--danger); }
        .caption { text-align: start; }
      </style>
      <div class="wrap">
        <div class="chat surface">
          <div class="head">
            <span class="avatar"></span>
            <span class="who"><b>Design crit</b><small>4 people</small></span>
            <span class="mute"><span id="mute-l">Mute</span><span class="sw" data-k="mute"></span></span>
          </div>
          <p class="draft">Lunch on Friday? I’ll book the noodle place.</p>
          <div class="tools">
            <button type="button" class="ib" data-k="emoji">${svg('emoji')}</button>
            <button type="button" class="ib" data-k="attach">${svg('attach')}</button>
            <button type="button" class="ib" data-k="mic">${svg('mic')}</button>
            <span class="sp"></span>
            <button type="button" class="ib send" data-k="send">${svg('send')}</button>
          </div>
        </div>
        <div class="say" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>
          <q></q>
        </div>
        <div class="meter"><span>Controls a screen reader can identify</span><b></b></div>
        <p class="caption"></p>
      </div>`;
    const items = [...stage.querySelectorAll('[data-k]')];
    const order = ['emoji', 'attach', 'mic', 'send', 'mute'].map((k) => items.find((el) => el.dataset.k === k));
    const sw = stage.querySelector('.sw');
    const q = stage.querySelector('.say q');
    const meter = stage.querySelector('.meter b');
    const caption = stage.querySelector('.caption');
    let at = 3;
    let aria = false;
    // The real buttons always carry their label, so this page stays usable with a screen reader. The bubble speaks
    // what the chosen markup would give: with "Icons only", the icon buttons have no name at all.
    for (const el of stage.querySelectorAll('.ib')) el.setAttribute('aria-label', LABEL[el.dataset.k]);

    // Name, role, state, assembled the way a screen reader builds its sentence (icon names follow the chosen markup).
    const spoken = (el) => {
      const role = el.getAttribute('role') || (el.tagName === 'BUTTON' ? 'button' : '');
      const by = el.getAttribute('aria-labelledby');
      const name = el.classList.contains('ib') ? (aria ? LABEL[el.dataset.k] : '')
        : el.getAttribute('aria-label') || (by ? stage.querySelector(`#${by}`).textContent : el.textContent.trim());
      const st = el.hasAttribute('aria-checked') ? (el.getAttribute('aria-checked') === 'true' ? 'on' : 'off') : '';
      return [name, role, st].filter(Boolean).join(', ');
    };
    const show = () => {
      order.forEach((el, i) => el.classList.toggle('vo', i === at));
      const text = spoken(order[at]);
      q.textContent = text || 'Silence. Without a role or name, the switch isn’t there.';
      q.classList.toggle('silent', !text);
    };
    const toggleSw = () => {
      sw.classList.toggle('on');
      if (sw.hasAttribute('role')) sw.setAttribute('aria-checked', String(sw.classList.contains('on')));
      show();
    };
    sw.addEventListener('click', toggleSw);
    sw.addEventListener('keydown', (e) => {
      if (sw.hasAttribute('role') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); toggleSw(); }
    });
    for (const [i, el] of order.entries()) {
      const go = () => { at = i; show(); };
      el.addEventListener('focus', go);
      el.addEventListener('pointerenter', go);
    }

    return (s, changed) => {
      aria = s.markup === 'aria';
      if (aria) {
        Object.entries({ role: 'switch', tabindex: '0', 'aria-labelledby': 'mute-l', 'aria-checked': String(sw.classList.contains('on')) })
          .forEach(([k, v]) => sw.setAttribute(k, v));
      } else for (const k of ['role', 'tabindex', 'aria-labelledby', 'aria-checked']) sw.removeAttribute(k);
      if (changed === 'swipe') at = (at + 1) % order.length;
      show();
      const known = order.filter((el) => { const t = spoken(el); return t && t !== 'button'; }).length;
      meter.textContent = `${known} of ${order.length}`;
      meter.classList.toggle('zero', known === 0);
      caption.textContent = aria
        ? 'Each icon has an aria-label, and the toggle says what it is (switch) and where it is (on or off). Hover, Tab or press Next element.'
        : 'The eye sees a smiley, a paperclip, a mic and a paper plane. The ear hears “button, button, button, button”, and the switch not at all.';
    };
  },
});
