import { term, range, toggle } from '../kit/term.js';

const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const TOOLS = [
  ['Bold', '⌘B', '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>'],
  ['Italic', '⌘I', '<path d="M11 5h7M6 19h7M14 5l-4 14"/>'],
  ['Insert link', '⌘K', '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'],
  ['Add comment', '⌥⌘M', '<path d="M5 5h14v10H10l-4 4v-4H5z"/>'],
  ['Version history', '⌥⌘H', '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7M4 4v4.7h4.7M12 8v4l3 2"/>'],
  ['Delete page', '⌫', '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'],
];

export default term({
  hook: 'A name tag for things that have no words, shown only when you reach for them',
  explain: [
    'A tooltip is a tiny label that appears when you hover over or focus a control, and disappears when you move on. Its classic job is naming icon-only buttons and revealing their keyboard shortcut.',
    'Timing makes or breaks it. Show too fast and tooltips flicker across the screen as your mouse passes; too slow and they feel broken. Once one is open, its neighbours should appear instantly, because you are clearly exploring.',
  ],
  why: 'Toolbars in Figma, Google Docs and VS Code stay usable because every icon\'s name is one pause away. Touchscreens have no hover, so nothing a person needs to finish the task may live only in a tooltip.',
  rules: [
    'Wait about 300–500 ms before showing; show instantly while the user is moving between neighbours.',
    'Show on keyboard focus too, not only on mouse hover.',
    'Keep it to a few words plus the shortcut; never put links or buttons inside.',
    'Never hide essential information in a tooltip; touch users cannot hover.',
  ],
  related: ['contextual-help', 'hover-intent', 'keyboard-shortcuts', 'affordances-signifiers', 'touch-vs-pointer-input'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tip { opacity: .9; transform-origin: 80px 56px; transition: transform .35s var(--ease-spring); }
      :host(:hover) .tip { transform: translateY(-4px); }
    </style>
    <rect class="fill-surface" x="14" y="58" width="132" height="32" rx="8"/>
    <rect class="fill-muted" x="24" y="66" width="16" height="16" rx="4"/>
    <rect class="fill-muted" x="48" y="66" width="16" height="16" rx="4"/>
    <rect class="fill-accent" x="72" y="66" width="16" height="16" rx="4"/>
    <rect class="fill-muted" x="96" y="66" width="16" height="16" rx="4"/>
    <rect class="fill-muted" x="120" y="66" width="16" height="16" rx="4"/>
    <g class="tip">
      <rect class="fill-ink" x="48" y="22" width="64" height="24" rx="5"/>
      <path class="fill-ink" d="M74 45.5h12L80 52z"/>
      <rect class="fill-surface" x="56" y="31" width="30" height="6" rx="3"/>
      <rect class="fill-accent" x="91" y="30" width="13" height="8" rx="2"/>
    </g>
  </svg>`,
  thumbAlt: 'A row of small square buttons; above one of them floats a dark speech-bubble label pointing down at it',

  controls: {
    on: toggle({ label: 'Show tooltips', value: true }),
    delay: range({ label: 'Hover delay', min: 0, max: 1500, step: 100, value: 400, unit: ' ms' }),
  },

  spot: {
    scene: 'A document editor\'s toolbar as the mouse sweeps across it',
    broken: { delay: 0 },
    answer: 'With no delay every icon the mouse brushes flashes its label, like a slot machine. Wait 300–500ms before the first one, then show neighbours instantly while the user explores.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .doc { max-inline-size: 560px; margin-inline: auto; }
        .tools { position: relative; display: flex; flex-wrap: wrap; gap: 2px; padding: var(--space-2); border-block-end: 1px solid var(--line); background: var(--surface-2); border-radius: var(--radius-3) var(--radius-3) 0 0; }
        .tools .sep { inline-size: 1px; margin: 8px 4px; background: var(--line-strong); }
        .tools button { inline-size: 44px; block-size: 44px; display: grid; place-items: center; border: 0; border-radius: var(--radius-2);
                        background: transparent; color: var(--ink-muted); cursor: pointer; transition: background var(--dur-1), color var(--dur-1); }
        .tools button:hover, .tools button.hot { background: var(--surface); color: var(--ink); box-shadow: var(--shadow-1); }
        .tools svg { inline-size: 20px; block-size: 20px; }
        .sheet { padding: var(--space-6) var(--space-5) var(--space-5); display: grid; gap: var(--space-4); }
        .sheet h3 { margin: 0; font: 600 var(--step-2)/1.15 var(--font-display); }
        .tip { position: absolute; inset-block-end: calc(100% - 2px); inset-inline-start: 0; z-index: 2; display: flex; align-items: center; gap: var(--space-2);
               padding: 6px 6px 6px 10px; border-radius: var(--radius-2); background: var(--ink); color: var(--surface); white-space: nowrap;
               font: 500 var(--step--1)/1.2 var(--font-ui); box-shadow: var(--shadow-2); pointer-events: none;
               opacity: 0; translate: 0 4px; transition: opacity var(--dur-1) var(--ease-out), translate var(--dur-1) var(--ease-out); }
        .tip.show { opacity: 1; translate: 0 0; }
        .tip kbd { font: 600 var(--step--2)/1 var(--font-mono); padding: 3px 5px; border-radius: 4px; background: color-mix(in oklch, var(--surface) 18%, transparent); }
        .tip::after { content: ''; position: absolute; inset-block-start: 100%; inset-inline-start: var(--ax, 50%); translate: -50% 0;
                      border: 6px solid transparent; border-block-start-color: var(--ink); }
        .wrap { position: relative; padding-block-start: 52px; }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
        @container (inline-size < 440px) { .tools button { inline-size: 40px; } .tools .sep { margin-inline: 2px; } }
        .q { font-family: var(--font-display); font-size: var(--step-1); color: var(--accent-ink); }
      </style>
      <div class="wrap">
        <div class="doc surface">
          <div class="tools" role="toolbar" aria-label="Formatting">
            ${TOOLS.map(([name, , d], i) => `${i === 3 || i === 5 ? '<span class="sep"></span>' : ''}<button aria-label="${name}" data-i="${i}"><svg viewBox="0 0 24 24" ${P} aria-hidden="true">${d}</svg></button>`).join('')}
            <div class="tip" aria-hidden="true"><span class="name"></span><kbd></kbd></div>
          </div>
          <div class="sheet"><h3>Launch notes</h3><div class="lines"><i></i><i></i><i style="--w:64%"></i></div><div class="lines"><i></i><i style="--w:80%"></i></div></div>
        </div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const bar = $('.tools'), tip = $('.tip'), caption = $('.caption');
    const btns = [...bar.querySelectorAll('button')];
    let s = { on: true, delay: 400 }, token = 0, warm = false, shown = -1;

    const place = (i) => {
      const b = btns[i];
      tip.querySelector('.name').textContent = TOOLS[i][0];
      tip.querySelector('kbd').textContent = TOOLS[i][1];
      const bw = bar.clientWidth, tw = tip.offsetWidth, mid = b.offsetLeft + b.offsetWidth / 2;
      const x = Math.min(Math.max(mid - tw / 2, 4), bw - tw - 4);
      tip.style.translate = '';
      tip.style.insetInlineStart = `${x}px`;
      tip.style.insetBlockEnd = `${bar.clientHeight - b.offsetTop + 6}px`;
      tip.style.setProperty('--ax', `${mid - x}px`);
    };
    const show = (i, focus) => {
      shown = i; place(i); tip.classList.add('show');
      btns.forEach((b, k) => b.classList.toggle('hot', k === i));
      caption.textContent = focus ? 'Shown instantly on focus: a keyboard user has already chosen this control, so there is nothing to wait for.'
        : warm && s.delay
        ? `Neighbour shown instantly: you are already reading labels, so the ${s.delay} ms wait is skipped.`
        : s.delay < 200 ? `${s.delay} ms is twitchy: slide across the toolbar and labels flash at you like a slot machine.`
          : s.delay > 800 ? `${s.delay} ms feels broken: people give up and click to find out.`
            : `${s.delay} ms: long enough to ignore a passing mouse, short enough to feel instant when you stop.`;
      warm = true;
    };
    const hide = () => {
      token++; shown = -1; tip.classList.remove('show'); btns.forEach((b) => b.classList.remove('hot'));
      const t = token;
      kit.after(300, () => { if (t === token) warm = false; }); // the "warm" window
    };
    const want = (i, instant) => {
      if (!s.on) { caption.innerHTML = 'Six icons, zero words. <span class="q">Which one deletes the page?</span>'; return; }
      const t = ++token;
      if (instant || warm || s.delay === 0) return show(i, instant);
      kit.after(s.delay, () => { if (t === token) show(i); });
    };
    btns.forEach((b, i) => {
      b.addEventListener('pointerenter', () => want(i, false));
      b.addEventListener('pointerleave', hide);
      b.addEventListener('focus', () => want(i, true));
      b.addEventListener('blur', hide);
    });
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && shown >= 0) { hide(); return; }
      const at = btns.indexOf(stage.getRootNode().activeElement);
      if (at < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      btns[(at + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length].focus();
    });

    // Spot the problem: sweep a pretend mouse across the toolbar, then rest on the last icon.
    const sweep = () => btns.forEach((_, i) => kit.after(i * 90, () => { hide(); want(i, false); }));

    return (state, changed) => {
      s = state;
      if (kit.quiz && (changed === null || changed === 'delay')) { kit.after(600, sweep); kit.after(2600, sweep); }
      if (!s.on) { hide(); caption.innerHTML = 'Six icons, zero words. <span class="q">Which one deletes the page?</span>'; return; }
      if (changed === null || changed === 'on') { warm = false; show(4); warm = false; caption.textContent = 'Hover or tab across the toolbar. Each icon names itself, with its shortcut.'; }
      else if (changed === 'delay') { warm = false; caption.textContent = `Delay set to ${s.delay} ms. Now sweep the mouse quickly across the icons.`; }
    };
  },
});
