import { term, choice, range, action } from '../kit/term.js';

const POSTS = [
  { who: 'Mara Lind', when: '2h', text: 'Shipped the new onboarding flow. Activation is up 18% week over week. Thank you, everyone who tested it.', img: true },
  { who: 'Theo Park', when: '5h', text: 'Design crit moved to Thursday 3pm. Bring one thing you’re stuck on.', img: false },
];

export default term({
  hook: 'Show the shape of the page before its content: the wait feels shorter and nothing jumps',
  explain: [
    'A loading state is what people see between asking and getting. A skeleton screen draws grey placeholders in the exact shape of the content that’s coming: avatar circles, text bars, image boxes.',
    'Because the layout is already there, your eye starts reading the structure, and when real content arrives it slots into place instead of shoving everything down.',
  ],
  why: 'A spinner says “wait”; a skeleton says “here’s what’s coming”. The same 1.5 seconds feels shorter, and the page doesn’t jump under your thumb when it finishes. That’s why social feeds, video sites and dashboards all paint grey bars first.',
  rules: [
    'Under about 300ms, show nothing at all; a flash of loader feels slower.',
    'Match the skeleton to the real layout, line count and image sizes included.',
    'Keep the shimmer slow and subtle, and still under reduced motion.',
    'Load in place: never let arriving content push the page down.',
  ],
  related: ['perceived-performance', 'layout-shift-cls', 'optimistic-ui', 'doherty-threshold', 'empty-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .sh { transform: translateX(40px); }
      :host(:hover) .sh, :host(:focus-within) .sh { transition: transform 1.1s var(--ease-in-out); transform: translateX(150px); }
    </style>
    <rect class="fill-surface" x="16" y="10" width="128" height="80" rx="8"/>
    <g class="fill-muted">
      <circle cx="34" cy="28" r="9"/><rect x="50" y="21" width="52" height="6" rx="3"/><rect x="50" y="31" width="30" height="5" rx="2.5"/>
      <rect x="26" y="46" width="108" height="6" rx="3"/><rect x="26" y="57" width="90" height="6" rx="3"/>
      <rect x="26" y="68" width="108" height="14" rx="4"/>
    </g>
    <rect class="fill-accent sh" x="16" y="10" width="26" height="80" opacity=".35"/>
  </svg>`,
  thumbAlt: 'A card made only of grey bars and a grey circle, with a soft band of light sliding across it',

  controls: {
    style: choice({ label: 'While waiting', options: { none: 'Nothing', spinner: 'Spinner', skeleton: 'Skeleton' }, value: 'skeleton' }),
    wait: range({ label: 'Response time', min: 0.2, max: 4, step: 0.1, value: 1.6, unit: 's' }),
    reload: action({ label: 'Reload feed' }),
  },

  spot: {
    scene: 'A team feed loading on a slow connection',
    broken: { style: 'spinner', wait: 2.5 },
    fixed: { style: 'skeleton', wait: 2.5 },
    answer: 'A lone spinner gives no hint of what is coming, then the posts land at once and shove the page down. A skeleton in the exact shape of the posts fills in place with zero shift.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .app { overflow: hidden; }
        .bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .bar h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .clock { font: 500 var(--step--1) / 1 var(--font-mono); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .feed { display: grid; }
        .post { display: grid; gap: var(--space-3); padding: var(--space-4); border-block-end: 1px solid var(--line); animation: in var(--dur-3) var(--ease-out); }
        @keyframes in { from { opacity: .3; } }
        .who { display: flex; align-items: center; gap: var(--space-3); }
        .avatar { inline-size: 40px; block-size: 40px; background: linear-gradient(135deg, var(--accent), var(--accent-soft)); }
        .name { font-weight: 650; } .when { color: var(--ink-muted); font-size: var(--step--1); }
        .who > span { display: grid; justify-items: start; gap: 4px; }
        .text { max-inline-size: 60ch; }
        .img { block-size: 120px; border-radius: var(--radius-2); background:
               radial-gradient(circle at 75% 35%, var(--accent-soft) 0 14%, transparent 15%),
               linear-gradient(160deg, transparent 55%, color-mix(in oklab, var(--accent) 55%, var(--surface)) 56%), var(--accent-tint); }

        /* Skeleton = the real post with its ink removed: same boxes, same line breaks, zero shift. */
        .loading .avatar, .loading .img, .loading .t { background: var(--block); color: transparent; border-radius: 6px; }
        .loading .avatar { border-radius: 99px; }
        .loading .t { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
        .loading .post { animation: none; position: relative; overflow: hidden; }
        .loading .post::after { content: ''; position: absolute; inset: 0; translate: -100% 0;
          background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--surface) 55%, transparent), transparent);
          animation: shimmer 1.4s var(--ease-in-out) infinite; }
        @keyframes shimmer { to { translate: 100% 0; } }

        .spin { display: none; place-items: center; block-size: 88px; }
        .spin i { inline-size: 26px; block-size: 26px; border-radius: 99px; border: 3px solid var(--block); border-block-start-color: var(--accent); animation: rot .8s linear infinite; }
        @keyframes rot { to { rotate: 1turn; } }
        .app.wait-spinner .spin { display: grid; }
        .app.wait-spinner .feed, .app.wait-none .feed { display: none; }
        .app.wait-none .pad { block-size: 88px; }
        .result { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-4); font-variant-numeric: tabular-nums; }
        .result b.bad { color: var(--danger); } .result b.good { color: var(--success); }
      </style>
      <div class="app surface">
        <div class="bar"><h3>Team feed</h3><span class="clock" aria-hidden="true"></span></div>
        <div class="spin" role="status" aria-label="Loading"><i></i></div>
        <div class="pad"></div>
        <div class="feed">${POSTS.map((p) => `
          <article class="post">
            <div class="who"><div class="avatar"></div><span><span class="t name">${p.who}</span><span class="t when">${p.when} ago</span></span></div>
            <p class="text"><span class="t">${p.text}</span></p>
            ${p.img ? '<div class="img"></div>' : ''}
          </article>`).join('')}</div>
      </div>
      <div class="result" aria-live="polite"></div>`;
    const app = stage.querySelector('.app');
    const feed = stage.querySelector('.feed');
    const clock = stage.querySelector('.clock');
    const result = stage.querySelector('.result');
    let gen = 0;
    let s = null;

    const load = () => {
      const my = ++gen;
      const style = s.style;
      const ms = s.wait * 1000;
      if (ms < 300) {
        // Rule 1: a response this fast gets no loader at all; a flash of placeholder would only feel slower.
        app.className = 'app surface';
        feed.classList.remove('loading');
        clock.textContent = `${s.wait.toFixed(1)} s`;
        result.innerHTML = '<span>Under 0.3 s: no loader shown at all. A flash of placeholder would only feel slower.</span><span>Layout shift: <b class="good">0px</b></span>';
        return;
      }
      app.className = `app surface wait-${style}`;
      feed.classList.toggle('loading', style === 'skeleton');
      const before = app.offsetHeight;
      result.innerHTML = '<span class="muted">Loading…</span>';
      let t = 0;
      kit.frame((dt) => {
        if (my !== gen || !app.className.includes('wait-')) return false;
        t = Math.min(ms, t + dt);
        clock.textContent = `${(t / 1000).toFixed(1)} s`;
        return t < ms;
      });
      kit.after(ms, () => {
        if (my !== gen) return;
        app.className = 'app surface';
        feed.classList.remove('loading');
        clock.textContent = `${s.wait.toFixed(1)} s`;
        const jump = app.offsetHeight - before;
        const verdict = style === 'skeleton' ? 'Content slid into place.' : style === 'spinner' ? 'A spinner, then everything at once.' : 'A blank box, then everything at once.';
        result.innerHTML = `<span>${verdict}</span><span>Layout shift: <b class="${jump > 4 ? 'bad' : 'good'}">${Math.max(0, jump)}px</b></span>`;
        kit.announce('Feed loaded');
      });
    };

    return (state, changed) => {
      s = state;
      if (changed === 'wait') {
        result.innerHTML = `<span class="muted">Response time ${state.wait.toFixed(1)} s: now press Reload feed.</span>`;
        return;
      }
      load();
    };
  },
});
