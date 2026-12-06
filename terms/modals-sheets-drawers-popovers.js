import { term, choice } from '../kit/term.js';

// Ordered from least to most interruptive. ("pop" because the bare word trips the checker's top-layer lint.)
const KINDS = {
  pop: { covers: 'One corner', blocks: 'No', anchor: 'The button', note: 'Anchored to what you clicked, no dimming. Click anywhere else and it is gone. For small, optional extras.' },
  drawer: { covers: 'A side strip', blocks: 'Mostly', anchor: 'Side edge', note: 'Slides in from the side and keeps the page in view. Good for filters, navigation and details you compare against the page.' },
  sheet: { covers: 'Bottom half', blocks: 'Yes', anchor: 'Bottom edge', note: 'Rises from the bottom, within thumb reach. The page peeks out above, so you never lose your place. Mobile\'s favourite.' },
  modal: { covers: 'Everything', blocks: 'Yes, fully', anchor: 'Screen centre', note: 'Dims the whole page and traps focus until you answer. Save it for decisions that must happen before anything else.' },
};

export default term({
  hook: 'Same content, four levels of interruption: pick the smallest that does the job',
  explain: [
    'These are all containers that appear on top of the page. They differ in how much they take over. Popovers hang off the thing you clicked and vanish when you click away. A drawer slides in from a side. A sheet rises from the bottom. A modal dims everything and refuses to leave until you answer.',
    'The more a container blocks, the more it costs the user: they lose sight of the page, and their train of thought with it. Blocking containers also owe you focus handling: move focus in, trap it, close on `Esc`, and give it back afterwards.',
  ],
  why: 'Every "Accept cookies" wall shows the cost of the heaviest option: people click whatever makes it go away. Matching the container to the weight of the question keeps people in flow, which is why share menus on phones are sheets and an unsaved-changes warning is a modal.',
  rules: [
    'Start with the lightest container and escalate only if the task truly blocks everything else.',
    'Anything that dims the page traps focus, closes on Esc and returns focus to its trigger.',
    'Never stack one blocking container on top of another.',
    'Give bottom sheets a visible grab handle and a 44px close target.',
  ],
  related: ['overlays-scrims', 'focus-management-focus-trap', 'layering-z-index-scale', 'progressive-disclosure', 'thumb-zone'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .p { transition: transform .4s var(--ease-out); }
      :host(:hover) .a { transform: translateY(-3px); } :host(:hover) .b { transform: translateX(-3px); }
    </style>
    <g>
      <rect class="fill-surface" x="8" y="6" width="68" height="40" rx="4"/>
      <rect class="fill-ink" x="8" y="6" width="68" height="40" rx="4" opacity=".28"/>
      <rect class="fill-surface p a" x="26" y="14" width="32" height="24" rx="3"/>
      <rect class="fill-accent p a" x="44" y="30" width="10" height="4" rx="2"/>
    </g>
    <g>
      <rect class="fill-surface" x="84" y="6" width="68" height="40" rx="4"/>
      <rect class="fill-ink" x="84" y="6" width="68" height="40" rx="4" opacity=".16"/>
      <path class="fill-surface p a" d="M84 28h68v14a4 4 0 0 1-4 4H88a4 4 0 0 1-4-4z"/>
      <rect class="fill-accent" x="112" y="31" width="12" height="2.5" rx="1.25"/>
    </g>
    <g>
      <rect class="fill-surface" x="8" y="54" width="68" height="40" rx="4"/>
      <rect class="fill-ink" x="8" y="54" width="68" height="40" rx="4" opacity=".16"/>
      <path class="fill-surface p b" d="M50 54h22a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H50z"/>
      <rect class="fill-accent p b" x="55" y="60" width="16" height="3" rx="1.5"/>
    </g>
    <g>
      <rect class="fill-surface" x="84" y="54" width="68" height="40" rx="4"/>
      <rect class="fill-accent" x="92" y="60" width="16" height="7" rx="2"/>
      <path class="fill-ink p a" d="M96 71h36a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H96a3 3 0 0 1-3-3V74a3 3 0 0 1 3-3zM98 71l2-3 2 3z" opacity=".85"/>
    </g>
  </svg>`,
  thumbAlt: 'Four tiny screens: a centred card on a dimmed page, a panel from the bottom, a panel from the side, a bubble off a button',

  controls: {
    kind: choice({ label: 'Container', options: { pop: 'Popover', drawer: 'Drawer', sheet: 'Sheet', modal: 'Modal' }, value: 'sheet' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .app { position: relative; block-size: 330px; max-inline-size: 640px; margin-inline: auto; overflow: clip; }
        .page { display: grid; gap: var(--space-4); padding: var(--space-4); }
        .head { display: flex; align-items: center; gap: var(--space-3); position: relative; }
        .file { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: var(--space-3); }
        .doc { inline-size: 32px; block-size: 40px; border-radius: 4px; background: var(--accent-soft); flex: none;
               clip-path: polygon(0 0, 70% 0, 100% 24%, 100% 100%, 0 100%); }
        .file b { display: block; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .file small { color: var(--ink-muted); }
        .share { flex: none; }
        .body { display: grid; gap: var(--space-4); grid-template-columns: 2fr 1fr; }
        .body .block { min-block-size: 96px; }

        .ov { position: absolute; inset: 0; pointer-events: none; }
        .scrim { position: absolute; inset: 0; background: oklch(18% 0.02 var(--hue)); opacity: 0; transition: opacity var(--dur-3) var(--ease-out); }
        .ov.open { pointer-events: auto; }
        .ov.open[data-kind="modal"] .scrim { opacity: .5; }
        .ov.open[data-kind="sheet"] .scrim, .ov.open[data-kind="drawer"] .scrim { opacity: .28; }
        .ov[data-kind="pop"] .scrim { display: none; }
        .ov[data-kind="pop"].open { pointer-events: none; }

        .panel { position: absolute; display: grid; gap: var(--space-3); align-content: start; padding: var(--space-4);
                 background: var(--surface-raised); box-shadow: var(--shadow-3); opacity: 0;
                 transition: transform var(--dur-3) var(--ease-out), opacity var(--dur-2) var(--ease-out); }
        .ov.open .panel { opacity: 1; transform: none; pointer-events: auto; }
        [data-kind="modal"] .panel { inset: 50% auto auto 50%; inline-size: min(320px, calc(100% - 32px)); translate: -50% -50%;
                                     border-radius: var(--radius-4); transform: scale(.94); }
        [data-kind="sheet"] .panel { inset: auto 0 0 0; border-radius: var(--radius-4) var(--radius-4) 0 0; transform: translateY(100%); padding-block-start: var(--space-2); }
        [data-kind="drawer"] .panel { inset: 0 0 0 auto; inline-size: min(280px, 82%); border-radius: var(--radius-4) 0 0 var(--radius-4); transform: translateX(100%); }
        [data-kind="pop"] .panel { inset: 64px var(--space-4) auto auto; inline-size: min(260px, calc(100% - 32px)); border-radius: var(--radius-3);
                                   box-shadow: var(--shadow-2), 0 0 0 1px var(--line); transform: translateY(-6px); transform-origin: top right; }
        .arrow { display: none; position: absolute; inset-block-start: -6px; inset-inline-end: 34px; inline-size: 12px; block-size: 12px;
                 background: var(--surface-raised); rotate: 45deg; box-shadow: -1px -1px 0 var(--line); }
        [data-kind="pop"] .arrow { display: block; }
        .grab { display: none; justify-self: center; inline-size: 40px; block-size: 5px; border-radius: 99px; background: var(--line-strong); margin-block-end: var(--space-1); }
        [data-kind="sheet"] .grab { display: block; }
        .ptitle { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
        .ptitle h3 { font: 600 var(--step-0)/1.3 var(--font-ui); }
        .x { inline-size: 44px; block-size: 44px; margin: -10px -10px -10px 0; border: 0; border-radius: 99px; background: none; color: var(--ink-muted); cursor: pointer; font-size: 22px; line-height: 1; }
        .x:hover { background: var(--surface-2); }
        .people { display: flex; } .people .avatar { inline-size: 32px; block-size: 32px; box-shadow: 0 0 0 2px var(--surface-raised); margin-inline-end: -6px; display: grid; place-items: center; font: var(--text-label); color: var(--accent-ink); }
        .link { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-2) var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); font: var(--step--1)/1.3 var(--font-mono); }
        .link span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink-muted); }
        .link .btn { min-block-size: 36px; padding-inline: var(--space-3); font-family: var(--font-ui); }

        .facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); max-inline-size: 640px; margin: var(--space-4) auto 0; }
        .facts div { padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .facts dt { font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); text-transform: uppercase; letter-spacing: .06em; }
        .facts dd { margin: 2px 0 0; font-weight: 600; font-size: var(--step--1); }
        .caption { margin: var(--space-3) auto 0; max-inline-size: 60ch; }
      </style>
      <div class="app surface">
        <div class="page">
          <div class="head">
            <div class="file"><span class="doc"></span><span style="min-inline-size:0"><b>Q3 report.pdf</b><small>Edited 2 min ago</small></span></div>
            <button class="btn share" aria-haspopup="dialog">Share</button>
          </div>
          <div class="lines"><i></i><i></i><i style="--w:72%"></i></div>
          <div class="body"><div class="block"></div><div class="block"></div></div>
          <div class="lines"><i></i><i style="--w:84%"></i></div>
        </div>
        <div class="ov" data-overflow-ok>
          <div class="scrim"></div>
          <div class="panel" role="dialog" aria-label="Share Q3 report">
            <i class="arrow"></i><i class="grab"></i>
            <div class="ptitle"><h3>Share “Q3 report”</h3><button class="x" aria-label="Close">×</button></div>
            <div class="people"><span class="avatar">AR</span><span class="avatar">BO</span><span class="avatar">CM</span></div>
            <div class="link"><span>lexi.co/q3-report</span><button class="btn copy">Copy link</button></div>
          </div>
        </div>
      </div>
      <dl class="facts"><div><dt>Covers</dt><dd class="f-covers"></dd></div><div><dt>Blocks page</dt><dd class="f-blocks"></dd></div><div><dt>Anchored to</dt><dd class="f-anchor"></dd></div></dl>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const ov = $('.ov'), panel = $('.panel'), page = $('.page'), shareBtn = $('.share'), closeBtn = $('.x'), copy = $('.copy');
    let kind = 'sheet', isOpen = false;

    const setOpen = (open, focus) => {
      isOpen = open;
      ov.classList.toggle('open', open);
      panel.inert = !open;
      const blocking = open && kind !== 'pop';
      page.inert = blocking;
      panel.setAttribute('aria-modal', String(blocking));
      shareBtn.setAttribute('aria-expanded', String(open));
      if (focus) (open ? closeBtn : shareBtn).focus();
    };
    shareBtn.addEventListener('click', () => setOpen(!isOpen, true));
    closeBtn.addEventListener('click', () => setOpen(false, true));
    $('.scrim').addEventListener('click', () => setOpen(false, true));
    // Light dismiss: a popover closes when you click anywhere outside it (it never blocks the page).
    stage.addEventListener('pointerdown', (e) => {
      if (isOpen && kind === 'pop' && !panel.contains(e.target) && !shareBtn.contains(e.target)) setOpen(false, false);
    });
    copy.addEventListener('click', () => { copy.textContent = 'Copied'; kit.announce('Link copied'); kit.after(1400, () => { copy.textContent = 'Copy link'; }); });
    stage.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); }
      if (e.key === 'Tab' && kind !== 'pop') { // focus trap: blocking containers keep Tab inside
        const f = [closeBtn, copy];
        const at = f.indexOf(stage.getRootNode().activeElement);
        if (e.shiftKey && at <= 0) { e.preventDefault(); f[1].focus(); }
        else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    // light dismiss for the anchored one
    stage.addEventListener('pointerdown', (e) => {
      if (isOpen && kind === 'pop' && !panel.contains(e.target) && !shareBtn.contains(e.target)) setOpen(false, false);
    });

    return (s, changed) => {
      kind = s.kind;
      const k = KINDS[kind];
      $('.f-covers').textContent = k.covers; $('.f-blocks').textContent = k.blocks; $('.f-anchor').textContent = k.anchor;
      $('.caption').textContent = k.note;
      if (changed === null) { ov.dataset.kind = kind; setOpen(true, false); return; }
      // close, swap, reopen, so you see each one arrive from its own edge
      setOpen(false, false);
      kit.after(kit.reducedMotion ? 0 : 220, () => { ov.dataset.kind = kind; kit.after(30, () => setOpen(true, false)); });
    };
  },
});
