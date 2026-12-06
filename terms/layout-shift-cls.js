import { term, toggle, action } from '../kit/term.js';

export default term({
  hook: 'The page moved, so your tap landed on the wrong button',
  explain: [
    'Layout shift is content jumping after it first appears: a late image, ad, font or banner pushes everything below it down while you are reading or about to tap.',
    'Cumulative Layout Shift (CLS) is the browser metric for it. Each jump scores how much of the viewport moved times how far it moved, and the scores add up. Good is 0.1 or less; above 0.25 is poor.',
    'The fix is boring: reserve the space before the content arrives, with `width`/`height` on images, `aspect-ratio` on embeds and a fixed slot for anything injected later.',
  ],
  why: 'Everyone has tapped "Cancel" on a news site and hit an ad that slid in underneath. Layout shift loses people their place, triggers wrong taps and makes a fast page feel broken. Google uses CLS as a search ranking signal.',
  rules: [
    'Keep CLS at or under 0.1 for most visits.',
    'Give every image and video a width and height, or an aspect-ratio.',
    'Reserve a fixed-size slot for banners, ads and embeds before they load.',
    'Insert new content below the viewport or after a user action, never above what they are reading.',
  ],
  related: ['image-aspect-ratios-placeholders', 'loading-states-skeleton-screens', 'perceived-performance', 'fittss-law'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .push { transition: transform .5s var(--ease-out); }
      :host(:hover) .push { transform: translateY(-22px); }
    </style>
    <rect class="fill-surface stroke-muted" x="40" y="4" width="80" height="92" rx="8" stroke-width="1.5"/>
    <rect class="fill-muted" x="48" y="12" width="64" height="20" rx="3"/>
    <g class="push">
      <rect class="fill-ink" x="48" y="40" width="44" height="5" rx="2"/>
      <rect class="fill-muted" x="48" y="50" width="64" height="4" rx="2"/>
      <rect class="fill-accent" x="48" y="62" width="64" height="12" rx="3"/>
      <rect class="fill-muted" x="48" y="78" width="64" height="12" rx="3"/>
    </g>
    <path class="stroke-accent" d="M134 30v40m-6-8 6 8 6-8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="fill-accent-soft stroke-accent" cx="92" cy="68" r="8" stroke-width="2"/>
  </svg>`,
  thumbAlt: 'A phone screen where a block appears at the top and an arrow shows everything below being pushed down under a fingertip',

  controls: {
    reserve: toggle({ label: 'Reserve banner space', value: false }),
    replay: action({ label: 'Play it for me' }),
  },

  spot: {
    scene: 'A writing app on a phone, as a promo banner loads',
    broken: { reserve: false },
    fixed: { reserve: true },
    answer: 'The banner loads late with no space reserved, shoving the buttons down mid-tap, so Publish becomes Delete draft. Reserving the banner’s height up front keeps everything still.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .layout { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: center; }
        .phone { position: relative; inline-size: min(100%, 320px); block-size: 430px; margin-inline: auto; overflow: hidden;
                 border-radius: var(--radius-5); background: var(--surface); box-shadow: 0 0 0 6px var(--surface-2), 0 0 0 7px var(--line-strong), var(--shadow-2); }
        .top { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); font: var(--text-label); }
        .top i { inline-size: 18px; block-size: 18px; border-radius: 6px; background: var(--accent); }
        .feed { display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-4); }
        .slot { display: none; block-size: 96px; border-radius: var(--radius-3); overflow: hidden; position: relative; background: var(--block); }
        .phone.reserve .slot, .slot.loaded { display: block; }
        .banner { position: absolute; inset: 0; display: grid; align-content: center; gap: 2px; padding-inline: var(--space-4);
                  background: linear-gradient(120deg, var(--accent), color-mix(in oklch, var(--accent) 55%, var(--accent-soft)));
                  color: var(--on-accent); opacity: 0; transition: opacity var(--dur-3) var(--ease-out); }
        .banner b { font: 700 var(--step-1) / 1.1 var(--font-display); }
        .banner span { font-size: var(--step--1); }
        .slot.loaded .banner { opacity: 1; }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-display); margin-block-start: var(--space-1); }
        .meta { font-size: var(--step--1); color: var(--ink-muted); margin-block-end: var(--space-2); }
        .acts { display: grid; gap: var(--space-2); }
        .acts > button { block-size: 44px; border: 0; border-radius: var(--radius-2); display: grid; place-items: center; font-weight: 600; font-size: var(--step--1);
                         background: transparent; color: var(--ink); cursor: pointer; touch-action: manipulation; }
        .del { color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 45%, transparent); }
        .save { box-shadow: inset 0 0 0 1px var(--line-strong); }
        .acts > .pub { background: var(--accent); color: var(--on-accent); }
        .acts > .del { color: var(--danger); }
        .finger { position: absolute; inset: 0 auto auto 0; inline-size: 36px; block-size: 36px; margin: -18px 0 0 -18px; border-radius: 50%;
                  background: color-mix(in oklch, var(--ink) 18%, transparent); box-shadow: 0 0 0 2px var(--ink); opacity: 0;
                  translate: 200px 480px; transition: translate 700ms var(--ease-out), opacity var(--dur-2); pointer-events: none; }
        .finger.on { opacity: 1; }
        .finger.tap { animation: tap 360ms var(--ease-out); }
        @keyframes tap { 40% { scale: .7; } }
        .toast { position: absolute; inset: 52px var(--space-3) auto; padding: var(--space-2) var(--space-3); border-radius: var(--radius-2);
                 background: var(--ink); color: var(--surface); font: var(--text-label); text-align: center;
                 opacity: 0; translate: 0 -8px; transition: opacity var(--dur-2), translate var(--dur-3) var(--ease-out); }
        .toast.on { opacity: 1; translate: 0 0; }
        .side { display: grid; gap: var(--space-4); max-inline-size: 42ch; }
        .score { display: flex; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .score b { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .verdict { font: var(--text-label); padding: 3px 10px; border-radius: 99px; background: var(--surface-2); }
        .verdict.good { color: var(--success); } .verdict.mid { color: var(--warning); } .verdict.poor { color: var(--danger); }
        .meter { position: relative; block-size: 10px; border-radius: 99px;
                 background: linear-gradient(90deg, color-mix(in oklch, var(--success) 35%, transparent) 0 20%, color-mix(in oklch, var(--warning) 35%, transparent) 20% 50%, color-mix(in oklch, var(--danger) 35%, transparent) 50%); }
        .meter i { position: absolute; inset-block: -4px; inline-size: 4px; border-radius: 2px; background: var(--ink); inset-inline-start: calc(var(--v, 0) * 100% - 2px);
                   transition: inset-inline-start var(--dur-4) var(--ease-out); }
        .ticks { position: relative; block-size: 1.4em; margin-block-start: 6px; font: var(--text-label); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .ticks span { position: absolute; inset-inline-start: var(--at); translate: -50% 0; }
        .ticks span:first-child { translate: 0; }
        .cap { color: var(--ink-muted); text-wrap: pretty; text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="layout">
        <div class="phone">
          <div class="top"><i></i>Drafts</div>
          <div class="feed">
            <div class="slot"><div class="banner"><b>Spring sale</b><span>20% off every plan this week</span></div></div>
            <h3>Launch notes, v2</h3>
            <p class="meta">Edited 2 min ago · 418 words</p>
            <div class="acts"><button type="button" class="del">Delete draft</button><button type="button" class="save">Save copy</button><button type="button" class="pub">Publish</button></div>
          </div>
          <div class="finger" aria-hidden="true"></div>
          <div class="toast"></div>
        </div>
        <div class="side"${kit.quiz ? ' hidden' : ''}>
          <span class="label">Layout shift score</span>
          <div class="score"><b>0.00</b><span class="verdict good">Good</span></div>
          <div><div class="meter"><i></i></div><div class="ticks"><span style="--at: 0%">0</span><span style="--at: 20%">0.1</span><span style="--at: 50%">0.25</span></div></div>
          <p class="cap caption" aria-live="polite"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const phone = q('.phone'), slot = q('.slot'), finger = q('.finger'), toast = q('.toast');
    const del = q('.del'), pub = q('.pub'), head = q('h3');
    const scoreEl = q('.score b'), verdict = q('.verdict'), meter = q('.meter i'), cap = q('.cap');
    let run = 0;
    let reserve = false;

    const rel = (el) => {
      const r = el.getBoundingClientRect(), p = phone.getBoundingClientRect();
      return { x: r.left - p.left + r.width * 0.62, y: r.top - p.top + r.height / 2, top: r.top - p.top, bottom: r.bottom - p.top };
    };
    const show = (score) => {
      scoreEl.textContent = score.toFixed(2);
      const [cls, word] = score <= 0.1 ? ['good', 'Good'] : score <= 0.25 ? ['mid', 'Needs work'] : ['poor', 'Poor'];
      verdict.className = `verdict ${cls}`;
      verdict.textContent = word;
      meter.style.setProperty('--v', Math.min(score / 0.5, 1));
    };

    const INTRO = 'Tap Publish, the way you would on your phone. No pointer? Press “Play it for me”.';
    const arm = () => {
      run++;
      phone.classList.toggle('reserve', reserve);
      slot.classList.remove('loaded');
      finger.className = 'finger';
      finger.style.translate = '';
      toast.className = 'toast';
      armed = true;
    };
    // The banner lands, and the score is measured from the real shift.
    const land = () => {
      const before = rel(pub), h0 = rel(head).top;
      slot.classList.add('loaded');
      const d = rel(pub).top - before.top;
      shift = Math.round(d);
      const V = phone.clientHeight;
      const impact = (Math.min(V, before.bottom + d) - h0) / V;
      show(d > 0 ? impact * (d / V) : 0);
    };
    const result = (hit, who) => {
      toast.textContent = hit === del ? 'Draft deleted' : hit === pub ? 'Published ✓' : 'Copy saved';
      toast.classList.add('on');
      cap.innerHTML = shift > 0 && hit !== pub
        ? `<strong>The banner arrived as ${who} pressed and pushed everything down ${shift}px.</strong> The tap aimed at Publish landed on ${hit.textContent}.`
        : hit === pub
          ? `<strong>The slot held its 96px from the first frame.</strong> The banner filled it in place, nothing below moved, and Publish got the tap.`
          : 'Nothing moved, so the tap landed where it was aimed.';
      kit.announce(toast.textContent);
      const id = run;
      // Spot the problem plays the tap for the reader a few times, so the moment can't be missed.
      if (kit.quiz && loops++ < 3) { kit.after(2200, () => { if (id === run) play(); }); return; }
      kit.after(2600, () => { if (id === run) { arm(); cap.textContent = reserve ? INTRO : 'Try again, or turn on Reserve banner space.'; } });
    };
    let armed = true;
    let shift = 0;
    let loops = 0;

    // The reader's own tap: the banner arrives on pointerdown, so the release lands on whatever slid under it.
    pub.addEventListener('pointerdown', () => { if (armed) land(); });
    phone.addEventListener('pointerup', (e) => {
      if (!armed || !slot.classList.contains('loaded')) return;
      armed = false;
      const under = stage.getRootNode().elementFromPoint(e.clientX, e.clientY)?.closest('.acts > button');
      if (under) result(under, 'you');
      else armed = true;
    });
    // Keyboard presses go to the focused button, so a shift can't steal them; say so instead of faking it.
    for (const b of phone.querySelectorAll('.acts > button')) b.addEventListener('click', (e) => {
      if (e.detail !== 0) return;
      toast.textContent = b.textContent === 'Publish' ? 'Published ✓' : b.textContent === 'Delete draft' ? 'Draft deleted' : 'Copy saved';
      toast.classList.add('on');
      cap.textContent = 'A key press goes to the focused button, so moving layout can’t steal it. Press “Play it for me” to watch a tap get stolen.';
      kit.announce(toast.textContent);
    });

    const play = () => {
      arm();
      armed = false;
      const id = run;
      const live = (fn) => () => { if (id === run) fn(); };
      show(0);
      cap.textContent = 'Aiming for Publish…';
      kit.after(80, live(() => {
        const p = rel(pub);
        finger.style.translate = `${p.x}px ${p.y}px`;
        finger.classList.add('on');
      }));
      kit.after(1100, live(land));
      kit.after(1500, live(() => {
        const y = Number.parseFloat(finger.style.translate.split(' ')[1]);
        const hit = [del, q('.save'), pub].find((el) => { const r = rel(el); return y >= r.top && y <= r.bottom; }) ?? pub;
        finger.classList.add('tap');
        result(hit, 'the finger');
      }));
    };

    return (s, changed) => {
      reserve = s.reserve;
      if (changed === 'replay' || kit.quiz) { loops = 0; play(); return; }
      arm();
      show(0);
      cap.textContent = INTRO;
    };
  },
});
