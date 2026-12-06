import { term, choice } from '../kit/term.js';

// Surface lightness per elevation level. Dark mode is the subject, so the colours are explicit.
const L = {
  light: [96, 100, 100, 100],
  shadow: [17, 17, 17, 17],
  tone: [16, 21, 26, 31],
};
const CAPTIONS = {
  light: 'Light mode: every layer is white, and shadows of growing size tell you what sits on top.',
  shadow: 'Shadows only: black on near-black barely shows, so the menu melts into the card behind it.',
  tone: 'Dark, tonal: higher means lighter, about +5% lightness per level. The menu floats again without any visible shadow.',
};

export default term({
  hook: 'In the dark, closer things catch more light: raise a surface by lightening it',
  explain: [
    'In light mode, elevation is shown with shadows: a menu casts a bigger shadow than the card under it. On a dark background a shadow has almost nothing to darken, so that signal vanishes.',
    'Dark themes show elevation with tone instead. Each level up gets a slightly lighter surface, as if it were nearer a light source: page, then card, then menu, then dialog.',
  ],
  why: 'Without it, a dark UI flattens into one black slab: menus look painted on and dialogs blur into the page. Material’s dark theme and Apple’s elevated backgrounds both lighten surfaces as they rise.',
  rules: [
    'Step surface lightness up about 3–6% per elevation level in dark mode.',
    'Keep 4–6 levels: page, card, menu, dialog, and a toast or two on top.',
    'Never use pure black for the page; start around 12–18% so shadows still have room.',
    'Keep the shadows too; they still help at the edges, they just cannot do the job alone.',
  ],
  related: ['elevation-scale', 'dark-mode-parity', 'layered-shadows', 'semantic-colour-tokens'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .lv { transition: transform .45s var(--ease-spring); }
      :host(:hover) .l2, :host(:focus-within) .l2 { transform: translate(-3px, -3px); }
      :host(:hover) .l3, :host(:focus-within) .l3 { transform: translate(-7px, -7px); }
    </style>
    <rect x="6" y="6" width="148" height="88" rx="10" style="fill:oklch(15% 0.012 275)"/>
    <rect class="lv l1" x="20" y="20" width="84" height="60" rx="8" style="fill:oklch(23% 0.014 275)"/>
    <rect class="lv l2" x="48" y="34" width="72" height="48" rx="7" style="fill:oklch(32% 0.016 275)"/>
    <rect class="lv l3" x="78" y="48" width="62" height="36" rx="6" style="fill:oklch(42% 0.018 275)"/>
    <rect class="lv l3" x="88" y="58" width="30" height="5" rx="2.5" style="fill:oklch(85% 0.01 275)"/>
    <rect class="lv l3 fill-accent" x="88" y="69" width="18" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'Three charcoal panels stacked on a near-black page, each one nearer the front a little lighter',

  controls: {
    mode: choice({ label: 'Theme', options: { light: 'Light', shadow: 'Dark, shadow', tone: 'Dark, tonal' }, value: 'tone' }),
  },

  spot: {
    scene: 'A project list with an open menu and a toast, in a dark theme',
    broken: { mode: 'shadow' },
    answer: 'Every layer is the same near-black and leans on shadows that cannot show on a dark page, so the menu melts into the card. Lighten each surface a few percent per level instead.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .app { --t: background-color var(--dur-4) var(--ease-out), color var(--dur-4) var(--ease-out), box-shadow var(--dur-4) var(--ease-out);
               position: relative; border-radius: var(--radius-4); padding: var(--space-5) var(--space-5) 92px; min-block-size: 380px; background: var(--l0); color: var(--fg);
               transition: var(--t); overflow: hidden; box-shadow: inset 0 0 0 1px oklch(50% 0.01 275 / .2); }
        .app * { transition: var(--t); }
        .sh1 { box-shadow: 0 1px 2px oklch(0% 0 0 / .18), 0 2px 6px oklch(0% 0 0 / .08); }
        .sh2 { box-shadow: 0 2px 4px oklch(0% 0 0 / .16), 0 10px 24px oklch(0% 0 0 / .18); }
        .sh3 { box-shadow: 0 4px 8px oklch(0% 0 0 / .18), 0 18px 40px oklch(0% 0 0 / .26); }
        .top { display: flex; justify-content: space-between; align-items: baseline; margin-block-end: var(--space-4); gap: var(--space-3); }
        .top b { font: 650 var(--step-1) var(--font-display); }
        .lvl { font: 500 var(--step--2) var(--font-mono); color: var(--fg2); white-space: nowrap; }
        .card { background: var(--l1); border-radius: var(--radius-3); padding: var(--space-2); max-inline-size: 560px; position: relative; }
        .card .lvl { position: absolute; inset-block-end: 8px; inset-inline-start: 14px; }
        .row { display: grid; grid-template-columns: auto 1fr auto; gap: 0 var(--space-3); align-items: center; padding: var(--space-3); border-radius: var(--radius-2); }
        .row + .row { box-shadow: inset 0 1px 0 var(--line-c); }
        .sq { inline-size: 30px; block-size: 30px; border-radius: 8px; grid-row: span 2; background: var(--chip); }
        .row strong { font-size: var(--step--1); }
        .row small { font-size: var(--step--2); color: var(--fg2); }
        .more { grid-row: span 2; inline-size: 30px; block-size: 30px; border-radius: 8px; display: grid; place-items: center; color: var(--fg2); font-weight: 700; letter-spacing: 1px; }
        .row:first-child .more { background: var(--chip); color: var(--fg); }
        .pad { block-size: 28px; }
        .menu { position: absolute; inset-block-start: 126px; inset-inline-end: max(var(--space-5), calc(100% - 590px)); inline-size: min(176px, 54%); background: var(--l2);
                border-radius: var(--radius-3); padding: 6px; display: grid; }
        .menu span { padding: 8px 10px; font-size: var(--step--1); border-radius: var(--radius-2); }
        .menu span:first-child { background: var(--chip); }
        .menu .lvl { padding: 6px 10px 2px; }
        .toast { position: absolute; inset-block-end: var(--space-4); inset-inline: var(--space-4); margin-inline: auto; max-inline-size: 340px; background: var(--l3);
                 border-radius: var(--radius-3); padding: 12px 14px; display: flex; gap: var(--space-3); align-items: center; font-size: var(--step--1); }
        .toast b { color: var(--acc); margin-inline-start: auto; }
        .lvl .s { display: none; }
        @container (max-width: 420px) { .lvl .l { display: none; } .lvl .s { display: inline; } }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="app" role="img" aria-label="A project list with an open menu and a toast, at three elevation levels">
        <div class="top"><b>Projects</b><span class="lvl lv0"></span></div>
        <div class="card sh1">
          <div class="row"><i class="sq"></i><strong>Atlas redesign</strong><span class="more">···</span><small>Edited 2h ago</small></div>
          <div class="row"><i class="sq"></i><strong>Onboarding v3</strong><span class="more">···</span><small>Edited yesterday</small></div>
          <div class="row"><i class="sq"></i><strong>Pricing page</strong><span class="more">···</span><small>Edited Monday</small></div>
          <div class="pad"></div><span class="lvl lv1"></span>
        </div>
        <div class="menu sh2"><span>Rename</span><span>Duplicate</span><span>Archive</span><span class="lvl lv2"></span></div>
        <div class="toast sh3"><span>Project duplicated</span><b>Undo</b><span class="lvl lv3"></span></div>
      </div>
      <p class="caption"></p>`;
    const app = stage.querySelector('.app');
    const tags = [0, 1, 2, 3].map((i) => stage.querySelector(`.lv${i}`));
    const caption = stage.querySelector('.caption');

    return (s) => {
      const dark = s.mode !== 'light';
      const ls = L[s.mode];
      ls.forEach((l, i) => app.style.setProperty(`--l${i}`, `oklch(${l}% ${l === 100 ? 0 : 0.014} 275)`));
      app.style.setProperty('--fg', dark ? 'oklch(94% 0.008 275)' : 'oklch(22% 0.02 275)');
      app.style.setProperty('--fg2', dark ? 'oklch(70% 0.014 275)' : 'oklch(48% 0.02 275)');
      app.style.setProperty('--line-c', dark ? 'oklch(100% 0 0 / .06)' : 'oklch(0% 0 0 / .07)');
      app.style.setProperty('--chip', dark ? 'oklch(100% 0 0 / .07)' : 'oklch(94% 0.01 275)');
      app.style.setProperty('--acc', dark ? 'oklch(76% 0.13 355)' : 'oklch(54% 0.19 355)');
      // Quiz mode: identical L values on every level would give the answer away.
      tags.forEach((t, i) => { t.innerHTML = kit.quiz ? '' : `<span class="l">level ${i} · L ${ls[i]}%</span><span class="s">L${i} · ${ls[i]}%</span>`; });
      caption.textContent = CAPTIONS[s.mode];
    };
  },
});
