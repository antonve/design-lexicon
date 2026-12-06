import { term, choice } from '../kit/term.js';

const ICON = {
  none: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke-width="2.4" style="stroke: var(--ink-faint)"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c-6 7-6 17 0 24M16 4c6 7 6 17 0 24"/></g></svg>`,
  // A detailed logo: thin strokes, tiny lettering. Lovely at 180px, mush at 16px.
  logo: `<svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="15" stroke-width=".8" style="fill: var(--accent-soft); stroke: var(--accent)"/>
    <g fill="none" stroke-width=".7" stroke-linecap="round" style="stroke: var(--accent-ink)">
      <path d="M9 21 l4-7 3 4 2-3 5 6Z"/><path d="M8 23.5h16M10 25.5h12"/><circle cx="21" cy="10.5" r="1.6"/>
    </g>
    <text x="16" y="8.6" font-size="2.6" font-weight="600" text-anchor="middle" letter-spacing=".3" style="fill: var(--accent-ink); font-family: var(--font-ui)">FIELD NOTES</text>
  </svg>`,
  // A mark designed for 16px: one bold shape, full-bleed, high contrast.
  mark: `<svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" style="fill: var(--accent)"/>
    <path d="M9 24 C9 13 15 7 24 7 C24 17 18 23 9 24Z" style="fill: var(--on-accent)"/>
  </svg>`,
};
const OTHERS = [
  ['Inbox (3)', '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="oklch(60% 0.18 25)"/><path d="M7 11h18v11H7Z M7 11l9 7 9-7" fill="none" stroke="oklch(98% 0 0)" stroke-width="2.6" stroke-linejoin="round"/></svg>'],
  ['Q3 roadmap', '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="oklch(58% 0.15 255)"/><path d="M9 10h14M9 16h14M9 22h9" stroke="oklch(98% 0 0)" stroke-width="3" stroke-linecap="round"/></svg>'],
];

export default term({
  hook: 'Your brand at 16 pixels, and your page as a postcard when someone shares it',
  explain: [
    'The favicon is the tiny icon in browser tabs, bookmarks and history, and on home screens as a larger touch icon. The OG (Open Graph) image is the 1200×630 picture that chat apps and social sites show when someone pastes your link.',
    'Both live outside your page, in places you do not control, next to everyone else\'s. A favicon needs a bold, simple mark drawn for 16px, not your full logo shrunk. An OG image needs the page\'s message, big enough to read in a small preview card.',
  ],
  why: 'People with twenty tabs open find yours by its icon, and a default grey globe is invisible. A shared link with a strong preview card gets clicked; a bare URL gets scrolled past. These are often the first pixels of your product anyone sees.',
  rules: [
    'Design the favicon for 16×16 first: one shape, no text, full-bleed contrast.',
    'Ship an SVG favicon plus a 180×180 touch icon for home screens.',
    'Make OG images 1200×630, with the title large and inside a safe central area.',
    'Give every shareable page its own title, description and image, not one generic card.',
  ],
  related: ['icon-stroke-weight-icon-grid', 'deep-linking', 'reference-matching', 'design-qa'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .card { transition: transform .4s var(--ease-out); }
      :host(:hover) .card { transform: translateY(-4px); }
    </style>
    <path class="fill-muted" d="M10 26 v-8 a6 6 0 0 1 6-6 h52 a6 6 0 0 1 6 6 v8Z"/>
    <path class="fill-surface" d="M70 26 v-8 a6 6 0 0 1 6-6 h52 a6 6 0 0 1 6 6 v8Z"/>
    <rect class="fill-accent" x="78" y="15" width="9" height="9" rx="2.5"/>
    <rect class="fill-ink" x="91" y="17.5" width="30" height="4" rx="2"/>
    <circle class="fill-surface" cx="22" cy="19.5" r="4.5"/><rect class="fill-surface" x="30" y="17.5" width="28" height="4" rx="2"/>
    <rect class="fill-surface" x="4" y="26" width="152" height="2"/>
    <g class="card">
      <rect class="fill-surface stroke-muted" x="34" y="38" width="92" height="56" rx="6" stroke-width="1.5"/>
      <rect class="fill-accent" x="34" y="38" width="92" height="36" rx="6"/>
      <rect class="fill-accent" x="34" y="60" width="92" height="14"/>
      <rect class="fill-surface" x="42" y="47" width="46" height="7" rx="2"/><rect class="fill-accent-soft" x="42" y="58" width="30" height="5" rx="2"/>
      <rect class="fill-ink" x="40" y="80" width="54" height="4" rx="2"/><rect class="fill-muted" x="40" y="87" width="36" height="3" rx="1.5"/>
    </g>
  </svg>`,
  thumbAlt: 'A row of browser tabs where one carries a tiny bright square icon, above a link preview card with a big picture and a headline',

  controls: {
    icon: choice({ label: 'Icon and share card', options: { none: 'None', logo: 'Full logo', mark: 'Simple mark' }, value: 'logo' }),
  },

  spot: {
    scene: 'Your article, open in a busy browser and pasted into a chat',
    broken: { icon: 'none' },
    fixed: { icon: 'mark' },
    answer: 'No icon and no preview image: the tab is a grey globe and the shared link a bare URL. A bold mark drawn for 16px plus a 1200×630 card make both findable and clickable.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, h4, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 640px; margin-inline: auto; }
        .browser { border-radius: var(--radius-3); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; }
        .tabs { display: flex; gap: 2px; padding: var(--space-2) var(--space-2) 0; }
        .tab { display: flex; align-items: center; gap: 8px; min-inline-size: 0; flex: 1 1 0; padding: 8px 10px; border-radius: var(--radius-2) var(--radius-2) 0 0;
               font-size: var(--step--1); color: var(--ink-muted); }
        .tab.me { background: var(--surface); color: var(--ink); flex-grow: 1.4; }
        .tab span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .fav { inline-size: 16px; block-size: 16px; flex: none; }
        .fav svg, .sizes svg { inline-size: 100%; block-size: 100%; }
        .addr { background: var(--surface); padding: var(--space-2) var(--space-3) var(--space-3); }
        .addr div { padding: 6px 12px; border-radius: 99px; background: var(--surface-2); font-size: var(--step--1); color: var(--ink-muted);
                    overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .sizes { display: flex; align-items: end; gap: var(--space-4); flex-wrap: wrap; }
        .sizes figure { display: grid; justify-items: center; gap: 6px; font: var(--text-label); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .sizes .s16 { inline-size: 16px; block-size: 16px; } .sizes .s32 { inline-size: 32px; block-size: 32px; } .sizes .s64 { inline-size: 64px; block-size: 64px; }
        .chat { display: grid; gap: var(--space-2); justify-items: start; padding: var(--space-4); border-radius: var(--radius-4); background: var(--surface-2); }
        .who { display: flex; gap: var(--space-2); align-items: center; font: var(--text-label); }
        .who i { inline-size: 24px; block-size: 24px; border-radius: 50%; background: oklch(70% 0.12 300); }
        .bubble { display: grid; gap: var(--space-2); max-inline-size: min(100%, 380px); padding: var(--space-3); border-radius: 4px var(--radius-4) var(--radius-4) var(--radius-4);
                  background: var(--surface); box-shadow: var(--shadow-1); font-size: var(--step--1); }
        .url { color: var(--focus); text-decoration: underline; overflow-wrap: anywhere; }
        .og { display: none; border-radius: var(--radius-2); overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); border-inline-start: 3px solid var(--accent); }
        .on .og { display: block; }
        .art { position: relative; aspect-ratio: 1200 / 630; display: grid; align-content: end; gap: 4px; padding: 6%;
               background: radial-gradient(circle at 85% 20%, var(--accent) 0 18%, transparent 18.5%), var(--accent-soft); color: var(--ink); }
        .art b { font: 700 clamp(1.1rem, 6.5cqi, 1.9rem) / 1 var(--font-display); max-inline-size: 70%; }
        .art span { display: flex; align-items: center; gap: 6px; font: var(--text-label); color: var(--accent-ink); }
        .art .fav { inline-size: 18px; block-size: 18px; }
        .art em { position: absolute; inset: 8px 8px auto auto; font: 500 10px / 1 var(--font-mono); font-style: normal; color: var(--ink-muted);
                  background: var(--surface); padding: 3px 5px; border-radius: 4px; opacity: .85; }
        .meta { display: grid; gap: 2px; padding: var(--space-2) var(--space-3) var(--space-3); background: var(--surface); }
        .meta small { color: var(--ink-muted); }
        h4 { font: 600 var(--step-0) / 1.3 var(--font-ui); }
        .cap { color: var(--ink-muted); max-inline-size: 62ch; text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
        .label-row { display: flex; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; align-items: end; }
      </style>
      <div class="wrap">
        <div class="browser" aria-label="Browser tabs" role="group">
          <div class="tabs">
            ${OTHERS.map(([t, i]) => `<div class="tab"><span class="fav">${i}</span><span>${t}</span></div>`).join('')}
            <div class="tab me"><span class="fav mine"></span><span>Spacing, explained · Field Notes</span></div>
          </div>
          <div class="addr"><div>fieldnotes.app/guide/spacing</div></div>
        </div>
        <div class="label-row">
          <span class="label">Your icon, actual size</span>
          <div class="sizes">
            <figure><span class="s16 mine"></span>16</figure><figure><span class="s32 mine"></span>32</figure><figure><span class="s64 mine"></span>64</figure>
          </div>
        </div>
        <div class="chat">
          <div class="who"><i></i>Maya · 10:42</div>
          <div class="bubble">
            <p>this finally made spacing click for me, worth a read</p>
            <span class="url">fieldnotes.app/guide/spacing</span>
            <div class="og">
              <div class="art"><em>1200×630</em><span><span class="fav mine"></span>Field Notes</span><b>Spacing, explained</b></div>
              <div class="meta"><small>fieldnotes.app</small><h4>Spacing, explained in 8 pixels</h4><small>Why gaps carry meaning, with live demos.</small></div>
            </div>
          </div>
        </div>
        <p class="cap caption" aria-live="polite"></p>
      </div>`;
    const mine = [...stage.querySelectorAll('.mine')];
    const bubble = stage.querySelector('.bubble');
    const cap = stage.querySelector('.cap');

    return (s) => {
      const on = s.icon !== 'none';
      for (const el of mine) el.innerHTML = ICON[s.icon];
      bubble.classList.toggle('on', on);
      cap.innerHTML = !on
        ? '<strong>Nothing set:</strong> your tab is a grey globe between two bright icons, and the shared link is a bare URL that people scroll straight past.'
        : s.icon === 'logo'
          ? '<strong>Full logo, shrunk:</strong> the preview card now earns the click, but at 16px the thin lines and tiny lettering melt into a smudge. Compare the three sizes.'
          : '<strong>A mark drawn for 16px:</strong> one bold shape on a solid square, readable in a crowded tab bar, and the same mark anchors the share card.';
    };
  },
});
