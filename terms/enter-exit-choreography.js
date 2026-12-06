import { term, choice } from '../kit/term.js';

const OUT = 'cubic-bezier(.2,.8,.2,1)', IN = 'cubic-bezier(.4,0,1,1)';
// Each track: [delay, duration, easing]. "content" is staggered 40ms per row on top of its delay.
const PLANS = {
  good: {
    enter: { backdrop: [0, 200, OUT], dialog: [60, 320, OUT], content: [160, 240, OUT] },
    exit: { backdrop: [40, 180, IN], dialog: [0, 160, IN], content: [0, 160, IN] },
  },
  flat: {
    enter: { backdrop: [0, 300, 'linear'], dialog: [0, 300, 'linear'], content: [0, 300, 'linear'] },
    exit: { backdrop: [0, 300, 'linear'], dialog: [0, 300, 'linear'], content: [0, 300, 'linear'] },
  },
};
const STAG = { good: 40, flat: 0 };
const SCALE = 500;
const FRAMES = {
  enter: {
    backdrop: [{ opacity: 0 }, { opacity: 1 }],
    dialog: { good: [{ opacity: 0, transform: 'translateY(28px) scale(.96)' }, { opacity: 1, transform: 'none' }], flat: [{ opacity: 0 }, { opacity: 1 }] },
    content: { good: [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], flat: [{ opacity: 0 }, { opacity: 1 }] },
  },
  exit: {
    backdrop: [{ opacity: 1 }, { opacity: 0 }],
    dialog: { good: [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.98)' }], flat: [{ opacity: 1 }, { opacity: 0 }] },
    content: { good: [{ opacity: 1 }, { opacity: 1 }], flat: [{ opacity: 1 }, { opacity: 0 }] },
  },
};
const end = (dir, mode) => Math.max(...Object.entries(PLANS[mode][dir]).map(([k, [d, ms]]) => d + ms + (k === 'content' ? 2 * STAG[mode] : 0)));

export default term({
  hook: 'Entrances lead the eye in a sequence; exits get out of the way, fast',
  explain: [
    'Choreography is the order and timing of the pieces when something appears or leaves. A dialog is three pieces: the backdrop dims first, the panel rises into place, then its contents settle.',
    'Exits are not entrances played backwards. The user has already decided to leave, so everything goes together, a little faster, with an accelerating curve.',
  ],
  why: 'A sequenced entrance tells the eye where to look and in what order, so the dialog is understood before it finishes moving. A quick exit returns control without making anyone watch a goodbye. When everything fades at once in both directions, nothing leads and closing feels as heavy as opening. You see this split in every good OS sheet and menu.',
  rules: [
    'Bring in the container first, then its content, 30–60ms apart.',
    'Make exits 20–40% shorter than entrances.',
    'Ease out on the way in, ease in on the way out.',
    'Leave in the direction you came from, or simply fade.',
    'Keep the whole entrance under about 500ms.',
  ],
  related: ['stagger', 'duration-scale', 'easing-curves', 'modals-sheets-drawers-popovers', 'overlays-scrims'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="8" y="12" width="40" height="10" rx="5"/>
    <rect class="fill-accent" x="22" y="30" width="62" height="10" rx="5"/>
    <rect class="fill-accent" x="40" y="48" width="44" height="10" rx="5" opacity=".6"/>
    <rect class="fill-accent" x="48" y="66" width="44" height="10" rx="5" opacity=".35"/>
    <path class="stroke-muted" stroke-width="1.5" stroke-dasharray="3 3" d="M100 8V92"/>
    <rect class="fill-ink" x="108" y="30" width="30" height="10" rx="5"/>
    <rect class="fill-ink" x="108" y="48" width="30" height="10" rx="5" opacity=".6"/>
    <rect class="fill-muted" x="114" y="12" width="32" height="10" rx="5"/>
    <path class="stroke-ink" stroke-width="2" stroke-linecap="round" d="M14 88h76M84 84l6 4-6 4M108 88h38M140 84l6 4-6 4"/>
  </svg>`,
  thumbAlt: 'Two timelines: on the left four staggered bars spread out over a long span; on the right fewer bars packed into a short one',

  controls: {
    mode: choice({ label: 'Timing', options: { good: 'Choreographed', flat: 'All at once' }, value: 'good' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(260px, 1fr) 1fr; align-items: center; } }
        .app { position: relative; block-size: 300px; overflow: clip; padding: var(--space-4); display: grid; gap: var(--space-3); align-content: start; }
        .bar { display: flex; justify-content: space-between; align-items: center; }
        .bar b { font: 650 var(--step-1)/1.1 var(--font-display); }
        .bar .btn { min-block-size: 36px; padding-inline: var(--space-3); font-size: var(--step--1); }
        .photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
        .photos i { aspect-ratio: 1; border-radius: 6px; background: linear-gradient(160deg, var(--accent-soft), var(--block)); }
        .photos i:nth-child(3n+2) { background: linear-gradient(200deg, var(--block), var(--accent-soft)); }
        .overlay { position: absolute; inset: 0; display: grid; place-items: end center; padding: var(--space-3); }
        .overlay:not(.open) { display: none; }
        .backdrop { position: absolute; inset: 0; background: oklch(18% 0.02 275 / .45); }
        .dialog { position: relative; inline-size: 100%; padding: var(--space-4); display: grid; gap: var(--space-3); }
        .dialog h3 { font: 650 var(--step-0)/1.2 var(--font-ui); }
        .person { display: flex; align-items: center; gap: var(--space-3); font-size: var(--step--1); }
        .person .avatar { inline-size: 28px; block-size: 28px; }
        .person span:last-child { margin-inline-start: auto; color: var(--ink-muted); }
        .dialog .btn { min-block-size: 40px; }
        .tl { padding: var(--space-4); display: grid; gap: var(--space-4); }
        .side { display: grid; gap: 6px; }
        .side h4 { font: var(--text-label); display: flex; justify-content: space-between; }
        .side h4 span { color: var(--accent-ink); font-family: var(--font-mono); }
        .track { display: grid; grid-template-columns: 5.2em 1fr; align-items: center; gap: var(--space-2); font-size: var(--step--2); color: var(--ink-muted); }
        .lane { position: relative; block-size: 12px; border-radius: 99px; background: var(--surface-2); }
        .lane i { position: absolute; inset-block: 0; border-radius: 99px; background: var(--accent); }
        .exit .lane i { background: var(--ink-muted); }
        .rail { position: relative; }
        .head { position: absolute; top: -4px; bottom: -4px; left: calc(5.2em + var(--space-2)); right: 0; pointer-events: none; }
        .head b { position: absolute; top: 0; bottom: 0; left: 0; inline-size: 2px; background: var(--ink); border-radius: 2px; opacity: 0; }
        .axis { display: flex; justify-content: space-between; margin-inline-start: calc(5.2em + var(--space-2)); font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-muted); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="app surface">
          <div class="bar"><b>Lisbon, May</b><button class="btn open-btn" type="button">Share album</button></div>
          <div class="photos" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
          <div class="overlay open">
            <i class="backdrop" aria-hidden="true"></i>
            <div class="dialog raised" role="dialog" aria-label="Share album">
              <h3 class="c">Share with</h3>
              <div class="person c"><span class="avatar"></span><span>Maya Okafor</span><span>Can edit</span></div>
              <div class="person c"><span class="avatar"></span><span>Jun Li</span><span>Can view</span></div>
              <button class="btn done c" type="button">Done</button>
            </div>
          </div>
        </div>
        <div class="stack">
          <div class="tl surface" aria-hidden="true">
            <div class="side enter"><h4>Enter <span class="te"></span></h4><div class="rail"></div></div>
            <div class="side exit"><h4>Exit <span class="tx"></span></h4><div class="rail"></div></div>
            <div class="axis"><span>0</span><span>250</span><span>${SCALE}ms</span></div>
          </div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const overlay = q('.overlay'), backdrop = q('.backdrop'), dialog = q('.dialog'), content = [...stage.querySelectorAll('.c')];
    const openBtn = q('.open-btn'), done = q('.done'), cap = q('.cap');
    let mode = 'good', token = 0;

    const drawTimeline = () => {
      for (const dir of ['enter', 'exit']) {
        const plan = PLANS[mode][dir];
        q(`.${dir} .rail`).innerHTML = Object.entries(plan).map(([k, [d, ms]]) => {
          const bars = k === 'content'
            ? [0, 1, 2].map((i) => `<i style="left:${((d + i * STAG[mode]) / SCALE) * 100}%;width:${(ms / SCALE) * 100}%;opacity:${1 - i * 0.25}"></i>`).join('')
            : `<i style="left:${(d / SCALE) * 100}%;width:${(ms / SCALE) * 100}%"></i>`;
          return `<div class="track"><span>${k[0].toUpperCase() + k.slice(1)}</span><div class="lane">${bars}</div></div>`;
        }).join('') + '<div class="head"><b></b></div>';
        q(dir === 'enter' ? '.te' : '.tx').textContent = `${end(dir, mode)}ms`;
      }
    };
    const playhead = (dir, total) => {
      const b = q(`.${dir} .head b`);
      b.animate([{ left: '0%', opacity: 1 }, { left: `${(total / SCALE) * 100}%`, opacity: 1 }], { duration: total, easing: 'linear' });
    };
    const run = (dir) => {
      const my = ++token;
      [backdrop, dialog, ...content].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      overlay.classList.add('open');
      if (dir === 'enter') done.focus({ preventScroll: true }); else openBtn.focus({ preventScroll: true });
      const total = end(dir, mode);
      if (kit.reducedMotion) { overlay.classList.toggle('open', dir === 'enter'); return; }
      const plan = PLANS[mode][dir], f = FRAMES[dir];
      const go = (el, frames, [d, ms, easing]) => el.animate(frames, { duration: ms, delay: d, easing, fill: 'both' });
      go(backdrop, f.backdrop, plan.backdrop);
      go(dialog, f.dialog[mode], plan.dialog);
      content.forEach((el, i) => { const [d, ms, e] = plan.content; go(el, f.content[mode], [d + Math.min(i, 2) * STAG[mode], ms, e]); });
      playhead(dir, total);
      if (dir === 'exit') kit.after(total + 20, () => {
        if (my !== token) return;
        overlay.classList.remove('open');
        [backdrop, dialog, ...content].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      });
    };
    openBtn.addEventListener('click', () => run('enter'));
    done.addEventListener('click', () => run('exit'));

    return (s) => {
      mode = s.mode;
      drawTimeline();
      cap.textContent = mode === 'good'
        ? `Open and close the dialog. In: backdrop, then panel, then contents (${end('enter', 'good')}ms). Out: all together and faster (${end('exit', 'good')}ms).`
        : 'Open and close it now. Everything fades at once, both ways, 300ms: nothing leads the eye, and closing feels as slow as opening.';
    };
  },
});
