import { term, choice, toggle } from '../kit/term.js';

const SCREENS = {
  phone: { w: 300, fold: 440, name: 'phone' },
  laptop: { w: 640, fold: 350, name: 'laptop' },
  desktop: { w: 960, fold: 400, name: 'desktop' },
};
const PEEK = 110; // how much of the page below the fold stays faintly visible
const MAX_H = 380; // the device is scaled (never reflowed) to fit this height and the stage width

export default term({
  hook: 'What people see before they scroll decides whether they scroll',
  explain: [
    'Above the fold is the part of a page visible on load, before any scrolling. The term comes from newspapers, where only the top half of the front page showed on the newsstand.',
    'There is no single fold: it moves with every screen size. Treat it as a budget on the smallest likely screen, and spend it on what the page is for: a clear statement of value and the main action.',
  ],
  why: 'People do scroll, but only if the first screen convinces them. A huge hero image that pushes the headline and button out of view on a phone costs sign-ups, so good landing pages check the first screen on a small phone.',
  rules: [
    'Show what this is and the main action within the first screen on a small phone (~640px tall).',
    'Don\'t let decoration push the headline or primary button below the fold.',
    'Leave a visual cue that more follows: a cut-off card or partial section invites scrolling.',
    'Test the fold at several heights; there is no single fold line.',
  ],
  related: ['f-pattern-z-pattern-scanning', 'visual-hierarchy', 'mobile-first', 'sticky-elements', 'perceived-performance'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface stroke-muted" x="42" y="4" width="76" height="104" rx="6" stroke-width="1.5"/>
    <rect class="fill-ink" x="52" y="14" width="48" height="7" rx="2"/>
    <rect class="fill-muted" x="52" y="26" width="56" height="4" rx="2"/>
    <rect class="fill-accent" x="52" y="36" width="32" height="10" rx="3"/>
    <g opacity=".35"><rect class="fill-muted" x="52" y="68" width="56" height="12" rx="2"/><rect class="fill-muted" x="52" y="84" width="56" height="12" rx="2"/></g>
    <rect class="fill-accent-soft" x="0" y="57" width="160" height="43" opacity=".55"/>
    <path class="stroke-accent" stroke-width="2" stroke-dasharray="6 4" d="M4 57H156"/>
  </svg>`,
  thumbAlt: 'A tall page with a dashed horizontal line across it; headline and button sit crisp over the line, faded cards under it',

  controls: {
    screen: choice({ label: 'Screen', options: { phone: 'Phone', laptop: 'Laptop', desktop: 'Desktop' }, value: 'phone' }),
    imageFirst: toggle({ label: 'Hero image first', value: true }),
  },

  spot: {
    scene: 'A travel app landing page, seen on a phone',
    broken: { screen: 'phone', imageFirst: true },
    fixed: { screen: 'phone', imageFirst: false },
    answer: 'A decorative image fills the first screen and pushes the headline and button below the fold, so visitors must scroll to learn what to do. Leading with the headline and button puts value and action on screen one.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .fit { display: grid; justify-items: center; margin-block-end: var(--space-4); }
        /* The device keeps its real width and fold; zoom shrinks it as a whole so every screen keeps its proportions. */
        .device { --dw: 300px; --fold: 440px; position: relative; container-type: inline-size; inline-size: var(--dw); }
        .site { position: relative; overflow: hidden; block-size: calc(var(--fold) + ${PEEK}px); border-radius: var(--radius-4) var(--radius-4) 0 0; background: var(--surface);
                -webkit-mask-image: linear-gradient(black var(--fold), oklch(0% 0 0 / .28) var(--fold), transparent 100%);
                mask-image: linear-gradient(black var(--fold), oklch(0% 0 0 / .28) var(--fold), transparent 100%); }
        .nav { display: flex; align-items: center; justify-content: space-between; block-size: 48px; padding-inline: var(--space-4); border-block-end: 1px solid var(--line); }
        .nav b { font: 650 var(--step-0) / 1 var(--font-display); } .nav i { inline-size: 22px; block-size: 3px; border-radius: 2px; background: var(--ink); box-shadow: 0 6px 0 var(--ink), 0 -6px 0 var(--ink); }
        .hero { display: grid; gap: var(--space-4); padding: var(--space-4); }
        @container (min-width: 560px) { .hero { grid-template-columns: 1.1fr 1fr; align-items: center; padding: var(--space-6) var(--space-5); gap: var(--space-5); } .hero .img { order: 2; } }
        .img { aspect-ratio: 4 / 3.4; border-radius: var(--radius-3); background: linear-gradient(160deg, var(--accent-soft), color-mix(in oklch, var(--accent) 45%, var(--accent-soft)));
               display: grid; place-items: end start; padding: var(--space-3); overflow: hidden; order: 1; }
        .img svg { inline-size: 60%; opacity: .7; }
        .first .img { order: -1; }
        .text { display: grid; gap: var(--space-3); justify-items: start; }
        h2 { font: 650 clamp(1.45rem, 6.5cqi, 2.3rem) / 1.05 var(--font-display); letter-spacing: -0.025em; }
        .text p { font-size: var(--step--1); color: var(--ink-muted); line-height: 1.45; }
        .cta { display: inline-flex; align-items: center; min-block-size: 44px; font-size: var(--step--1); transition: box-shadow var(--dur-2); }
        .ok .cta { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--success); }
        .miss .cta { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--danger); }
        .small { font-size: var(--step--2); color: var(--ink-faint); }
        .feats { display: grid; gap: var(--space-3); padding: var(--space-2) var(--space-4) var(--space-4); grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
        .feats > div { display: grid; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-3); background: var(--surface-2); }
        .feats .dot { inline-size: 24px; block-size: 24px; border-radius: var(--radius-2); background: var(--accent-soft); }
        .screen { position: absolute; inset: 0 0 auto; block-size: var(--fold); border-radius: var(--radius-4) var(--radius-4) 0 0; pointer-events: none;
                  box-shadow: 0 0 0 2px var(--line-strong); }
        .fold { position: absolute; inset-inline: 0; inset-block-start: var(--fold); border-block-start: 2px dashed var(--accent); pointer-events: none; }
        .fold span { position: absolute; inset-inline-end: 8px; translate: 0 -50%; padding: 3px 10px; border-radius: 99px; font: 700 11px/1.2 var(--font-mono);
                     background: var(--accent); color: var(--on-accent); white-space: nowrap; }
        .miss .fold { border-color: var(--danger); } .miss .fold span { background: var(--danger); color: var(--surface); }
        :host([data-quiz]) .fold span { visibility: hidden; } /* the tag names the concept */
      </style>
      <div class="fit"><div class="device first">
        <div class="site">
          <div class="nav" aria-hidden="true"><b>Wayfare</b><i></i></div>
          <section class="hero">
            <div class="img" aria-hidden="true"><svg viewBox="0 0 100 50"><path class="stroke-accent" stroke-width="3" fill="none" stroke-linecap="round" d="M4 44 30 16l16 16 14-12 36 24"/></svg></div>
            <div class="text">
              <span class="chip">Group trips</span>
              <h2>Plan trips with friends, not spreadsheets</h2>
              <p>Vote on dates, split costs and keep every booking in one shared itinerary.</p>
              <span class="btn cta">Start planning, free</span>
              <span class="small">No card needed</span>
            </div>
          </section>
          <div class="feats" aria-hidden="true">
            <div><span class="dot"></span><div class="lines"><i></i><i style="--w:70%"></i></div></div>
            <div><span class="dot"></span><div class="lines"><i></i><i style="--w:60%"></i></div></div>
            <div><span class="dot"></span><div class="lines"><i></i><i style="--w:75%"></i></div></div>
          </div>
        </div>
        <div class="screen" aria-hidden="true"></div>
        <div class="fold" aria-hidden="true"><span></span></div>
      </div></div>
      <p class="caption"></p>`;

    const fitBox = stage.querySelector('.fit');
    const device = stage.querySelector('.device');
    const site = stage.querySelector('.site');
    const cta = stage.querySelector('.cta');
    const tag = stage.querySelector('.fold span');
    const caption = stage.querySelector('.caption');
    let scr = SCREENS.phone;
    let zoom = 1;
    const fit = () => {
      const avail = fitBox.clientWidth;
      if (!avail) return;
      zoom = Math.min(1, avail / scr.w, MAX_H / (scr.fold + PEEK));
      device.style.zoom = zoom;
    };
    const measure = () => {
      const top = site.getBoundingClientRect().top;
      const bottom = Math.round((cta.getBoundingClientRect().bottom - top) / zoom); // back to the device's own pixels
      if (!bottom) return;
      const miss = bottom > scr.fold;
      device.classList.toggle('miss', miss);
      device.classList.toggle('ok', !miss);
      tag.textContent = `fold · ${scr.fold}px`;
      caption.textContent = miss
        ? `On this ${scr.name} the button ends ${bottom - scr.fold}px below the fold. Visitors see a picture and have to scroll to find out what to do.`
        : `On this ${scr.name} the headline and button land ${scr.fold - bottom}px above the fold: value and action, no scrolling needed.`;
    };
    const ro = new ResizeObserver(() => { fit(); measure(); });
    ro.observe(fitBox);
    ro.observe(site);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      scr = SCREENS[s.screen];
      device.style.setProperty('--dw', `${scr.w}px`);
      device.style.setProperty('--fold', `${scr.fold}px`);
      device.classList.toggle('first', s.imageFirst);
      fit();
      measure();
      kit.after(360, measure);
    };
  },
});
