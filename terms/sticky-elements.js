import { term, toggle } from '../kit/term.js';

const CONTACTS = {
  A: ['Aiko Tanaka', 'Amara Diallo', 'Arjun Mehta'],
  B: ['Beatriz Costa', 'Bo Lindqvist', 'Bruno Silva'],
  C: ['Camille Durand', 'Chen Wei', 'Cyrus Farahani'],
  D: ['Dalia Haddad', 'Diego Ramos', 'Dmitri Volkov'],
  E: ['Elena Moreau', 'Emeka Obi', 'Esther Cohen'],
  F: ['Farah Khan', 'Finn Larsen', 'Freya Olsen'],
};
const BAR = 56;

export default term({
  hook: 'Scrolls with the page until it hits the edge, then stays put',
  explain: [
    'A sticky element behaves normally until scrolling would push it out of view, then it pins to an edge of its scroll container. In CSS that is `position: sticky; top: 0`, and it only sticks while its parent is on screen.',
    'Use it for the things people need while moving through long content: the app bar with search, the current section label, a table header, a "Buy" bar on a product page.',
  ],
  why: 'Without it, people scroll to the bottom of a long list and then have to scroll all the way back to search or filter, or lose track of which section they are in. Contact lists, spreadsheets and checkout pages pin exactly those elements; the cost is screen space, so pin only what earns it.',
  rules: [
    'Pin only what people need mid-scroll: navigation, search, headers, the primary action.',
    'Keep pinned bars short; together they should take under ~20% of the viewport.',
    'Offset stacked sticky elements so they don\'t overlap (`top` = height of the bar above).',
    'Add a subtle shadow or border once content scrolls beneath the pinned element.',
  ],
  related: ['layering-z-index-scale', 'background-blur-glass', 'data-tables', 'above-the-fold', 'scroll-linked-animation'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .rows { animation: none; }
      @media (prefers-reduced-motion: no-preference) { :host(:hover) .rows, :host(:focus-within) .rows { animation: up 1.6s var(--ease-in-out) infinite alternate; } }
      @keyframes up { to { transform: translateY(-22px); } }
    </style>
    <rect class="fill-surface stroke-muted" x="44" y="4" width="72" height="92" rx="9" stroke-width="1.5"/>
    <g class="rows fill-muted">
      <rect x="52" y="34" width="56" height="8" rx="2"/><rect x="52" y="46" width="56" height="8" rx="2"/><rect x="52" y="58" width="56" height="8" rx="2"/>
      <rect x="52" y="70" width="56" height="8" rx="2"/><rect x="52" y="82" width="56" height="8" rx="2"/><rect x="52" y="94" width="56" height="8" rx="2"/>
      <rect x="52" y="106" width="56" height="8" rx="2"/>
    </g>
    <rect class="fill-surface" x="45" y="90" width="70" height="20"/>
    <rect class="fill-accent" x="48" y="8" width="64" height="20" rx="6"/>
    <path class="stroke-accent" stroke-width="2" stroke-linecap="round" d="M128 30V74M124 34l4-4 4 4M124 70l4 4 4-4"/>
  </svg>`,
  thumbAlt: 'A phone outline with a coloured bar pinned at its top while rows of list items slide upward underneath',

  controls: {
    bar: toggle({ label: 'Sticky app bar', value: true }),
    letters: toggle({ label: 'Sticky letters', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .layout { display: grid; gap: var(--space-5); align-items: center; justify-items: center; grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .layout { grid-template-columns: 340px minmax(0, 320px); justify-content: center; } }
        .phone { position: relative; inline-size: min(100%, 340px); block-size: 360px; overflow: auto; overscroll-behavior: contain; border-radius: var(--radius-5);
                 padding: 0; scrollbar-width: thin; --bar-h: ${BAR}px; }
        .appbar { position: relative; z-index: 2; block-size: ${BAR}px; display: flex; align-items: center; gap: var(--space-3); padding-inline: var(--space-4);
                  background: var(--surface); border-block-end: 1px solid transparent; transition: box-shadow var(--dur-2), border-color var(--dur-2); }
        .appbar b { font: 650 var(--step-1) / 1 var(--font-display); }
        .search { flex: 1; display: flex; align-items: center; gap: 6px; block-size: 32px; padding-inline: var(--space-3); border-radius: 99px; background: var(--surface-2);
                  color: var(--ink-faint); font-size: var(--step--1); }
        .search svg { inline-size: 14px; block-size: 14px; fill: none; stroke: currentColor; stroke-width: 2; }
        .letter { position: relative; z-index: 1; padding: 4px var(--space-4); font: 700 var(--step--1) / 1.4 var(--font-mono); color: var(--accent-ink);
                  background: color-mix(in oklch, var(--accent-tint) 92%, transparent); backdrop-filter: blur(8px); border-block: 1px solid var(--line); }
        .person { display: flex; align-items: center; gap: var(--space-3); block-size: 52px; padding-inline: var(--space-4); font-size: var(--step--1); }
        .person + .person { border-block-start: 1px solid var(--line); }
        .person .avatar { inline-size: 32px; block-size: 32px; }
        .end { padding: var(--space-6) var(--space-4); text-align: center; color: var(--ink-faint); font-size: var(--step--1); }
        .pin-bar .appbar { position: sticky; inset-block-start: 0; }
        .pin-bar.scrolled .appbar { box-shadow: var(--shadow-2); border-color: var(--line); }
        .pin-letters .letter { position: sticky; inset-block-start: 0; }
        .pin-bar.pin-letters .letter { inset-block-start: var(--bar-h); }
        .code { margin: 0; inline-size: min(100%, 340px); padding: var(--space-4); font: 500 12px / 1.8 var(--font-mono); white-space: pre; }
        .code span { display: block; transition: opacity var(--dur-2); }
        .code .off { opacity: .4; text-decoration: line-through; text-decoration-color: var(--ink-faint); }
        .code em { font-style: normal; color: var(--accent-ink); font-weight: 650; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="layout">
        <div class="phone surface pin-bar pin-letters" tabindex="0" role="region" aria-label="Contacts list, scrollable">
          <div class="appbar"><b>Contacts</b><span class="search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="m11 11 3.5 3.5"/></svg>Search</span></div>
          ${Object.entries(CONTACTS).map(([l, names]) => `<section data-l="${l}"><div class="letter">${l}</div>${names.map((n) => `<div class="person"><span class="avatar"></span>${n}</div>`).join('')}</section>`).join('')}
          <div class="end">18 contacts</div>
        </div>
        <pre class="code" aria-label="The CSS behind it"><span class="c-bar">.app-bar { position: <em>sticky</em>; top: 0 }</span><span class="c-letter">.letter  { position: <em>sticky</em>; top: <em class="t"></em> }</span></pre>
      </div>
      <p class="caption"></p>`;

    const phone = stage.querySelector('.phone');
    const sections = [...stage.querySelectorAll('section')];
    const cBar = stage.querySelector('.c-bar');
    const cLetter = stage.querySelector('.c-letter');
    const t = stage.querySelector('.code .t');
    const caption = stage.querySelector('.caption');
    let st = { bar: true, letters: true };

    const report = () => {
      const y = phone.scrollTop;
      phone.classList.toggle('scrolled', y > 2);
      const offset = st.bar ? BAR : 0;
      const current = sections.filter((s) => s.offsetTop - offset <= y + 1).pop()?.dataset.l ?? 'A';
      caption.textContent = y < 8 ? 'Scroll the list and watch what stays and what leaves.'
        : `${st.bar ? 'The app bar and search stay pinned' : 'The search box scrolled away, so searching means scrolling back up'}, ${st.letters ? `and the pinned "${current}" says where you are.` : `and nothing says you are in ${current}.`}`;
    };
    phone.addEventListener('scroll', report, { passive: true, signal: kit.signal });
    kit.after(80, () => { phone.scrollTop = 250; report(); });

    return (s) => {
      st = s;
      phone.classList.toggle('pin-bar', s.bar);
      phone.classList.toggle('pin-letters', s.letters);
      cBar.classList.toggle('off', !s.bar);
      cLetter.classList.toggle('off', !s.letters);
      t.textContent = s.bar ? `${BAR}px` : '0';
      report();
    };
  },
});
