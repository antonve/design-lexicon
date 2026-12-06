import { term, range, action } from '../kit/term.js';

const CITIES = ['Lisbon, Portugal', 'Lille, France', 'Lima, Peru', 'Linz, Austria', 'Liverpool, UK', 'Ljubljana, Slovenia',
  'London, UK', 'Los Angeles, USA', 'Lyon, France', 'Leipzig, Germany', 'Lagos, Nigeria', 'La Paz, Bolivia',
  'Madrid, Spain', 'Milan, Italy', 'Munich, Germany', 'Montreal, Canada', 'Marseille, France', 'Melbourne, Australia',
  'Berlin, Germany', 'Bergen, Norway', 'Bern, Switzerland', 'Bilbao, Spain', 'Bologna, Italy', 'Bordeaux, France',
  'Porto, Portugal', 'Prague, Czechia', 'Paris, France', 'Perth, Australia', 'Oslo, Norway', 'Osaka, Japan'];
const MAX = 2000;
// Inclusive upper bounds: exactly 400 ms is still "within 400 ms".
const ZONES = [
  { from: 0, to: 100, name: 'Instant', when: 'Up to 100 ms', say: 'feels like it happens in your hands' },
  { from: 100, to: 400, name: 'Flow', when: 'Within 400 ms', say: 'fast enough that you keep typing without waiting' },
  { from: 400, to: 1000, name: 'Noticeable', when: 'Over 400 ms', say: 'you see the lag and start typing in bursts' },
  { from: 1000, to: MAX, name: 'Drifting', when: 'Over a second', say: 'your attention wanders; you stop trusting the box' },
];
// The bar gives each zone a quarter of its width, so every zone is wide enough to name at 360px.
const pos = (ms) => {
  const i = ZONES.findIndex((z) => ms <= z.to);
  const z = ZONES[i];
  return ((i + (Math.min(ms, MAX) - z.from) / (z.to - z.from)) / ZONES.length) * 100;
};

export default term({
  hook: 'Answer within 400 ms and people stay in flow; any slower and they start to wait',
  explain: [
    'The Doherty threshold comes from a 1982 IBM study: when a computer responds in under 400 ms, people work faster, make fewer mistakes and stay engaged. Above it, they start waiting for the machine instead of thinking about the task.',
    'Under about 100 ms feels instant. Around 1 s, people notice but keep their train of thought. Past that, they need a progress cue or they switch to something else.',
  ],
  why: 'A search box that answers as you type invites exploring; one that lags a second makes every keystroke a gamble. When the real work is slower, respond at once with a pressed state or a skeleton and let the data catch up.',
  rules: [
    'Respond to every input within 100 ms, even if only with a pressed or loading state.',
    'Keep interactive results, like search and filters, under 400 ms.',
    'Past 1 s, show progress; past 10 s, show what is happening and allow cancel.',
    'Use optimistic updates and skeletons to hide unavoidable latency.',
  ],
  related: ['perceived-performance', 'optimistic-ui', 'loading-states-skeleton-screens', 'press-feedback-scale-on-tap', 'duration-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .num { font: 700 44px / 1 var(--font-display); font-variant-numeric: tabular-nums; }
      .fill { transform-box: fill-box; transform-origin: left center; transition: transform .5s var(--ease-out); }
      :host(:hover) .fill, :host(:focus-within) .fill { transform: scaleX(.55); }
    </style>
    <text class="fill-ink num" x="80" y="54" text-anchor="middle">400</text>
    <rect class="fill-muted" x="20" y="68" width="120" height="10" rx="5"/>
    <rect class="fill-accent fill" x="20" y="68" width="66" height="10" rx="5"/>
    <path class="stroke-ink" d="M86 62 V84" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  thumbAlt: 'A large number 400 above a progress bar whose coloured fill stops exactly at a tick mark',

  controls: {
    ms: range({ label: 'Response time', min: 0, max: MAX, step: 50, value: 1200, unit: ' ms' }),
    auto: action({ label: 'Type for me' }),
  },

  spot: {
    scene: 'A city search box that updates its results as you type',
    broken: { ms: 1500 },
    fixed: { ms: 300 },
    answer: 'Each keystroke takes 1.5 s to answer, so people stop exploring and type in bursts. Get results back within 400 ms, or show instant feedback while they load.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); inline-size: min(100%, 640px); margin-inline: auto; }
        .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-4); }
        .num { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .zone { font: 650 var(--step-1) / 1.2 var(--font-ui); }
        .say { inline-size: 100%; margin: 0; text-align: start; }
        .names { display: grid; grid-template-columns: repeat(4, 1fr); margin-block-end: 4px; text-align: center;
                 font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); }
        .names span.on { color: var(--ink); font-weight: 700; }
        .track { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); block-size: 22px; border-radius: var(--radius-2); }
        .track span:first-child { border-start-start-radius: inherit; border-end-start-radius: inherit; }
        .track span:nth-child(4) { border-start-end-radius: inherit; border-end-end-radius: inherit; }
        .track span:nth-child(1) { background: color-mix(in oklch, var(--success) 30%, transparent); }
        .track span:nth-child(2) { background: color-mix(in oklch, var(--success) 14%, transparent); }
        .track span:nth-child(3) { background: color-mix(in oklch, var(--warning) 22%, transparent); }
        .track span:nth-child(4) { background: color-mix(in oklch, var(--danger) 18%, transparent); }
        .marker { position: absolute; inset-block: -4px; inline-size: 3px; border-radius: 2px; background: var(--ink); translate: -50% 0;
                  transition: left var(--dur-2) var(--ease-out); box-shadow: 0 0 0 2px var(--surface); }
        .rule { position: relative; block-size: 14px; font: 500 10px / 1 var(--font-ui); color: var(--ink-faint); font-variant-numeric: tabular-nums; }
        .rule i { position: absolute; translate: -50% 0; font-style: normal; white-space: nowrap; }
        .app { padding: var(--space-3); display: grid; gap: var(--space-2); }
        .box { position: relative; }
        .box input { inline-size: 100%; min-block-size: 44px; padding-inline: 40px var(--space-3); border-radius: var(--radius-2);
                     border: 1px solid var(--line-strong); background: var(--surface); }
        .box svg { position: absolute; inset: 12px auto auto 12px; inline-size: 20px; block-size: 20px; color: var(--ink-muted); }
        .bar { block-size: 2px; border-radius: 2px; background: var(--accent); transform-origin: left; scale: 0 1; opacity: 0; }
        .waiting .bar { opacity: 1; animation: load var(--wait) linear forwards; }
        @keyframes load { to { scale: 1 1; } }
        .res { list-style: none; padding: 0; display: grid; min-block-size: 168px; align-content: start; transition: opacity var(--dur-1); }
        .waiting .res { opacity: .4; }
        .res li { padding: 8px var(--space-2); border-radius: var(--radius-1); font-size: var(--step--1); display: flex; justify-content: space-between; }
        .res li:first-child { background: var(--accent-tint); }
        .res li b { font-weight: 650; color: var(--accent-ink); }
        .res .none { color: var(--ink-faint); }
        .log { margin: 0; min-block-size: 1.5em; }
      </style>
      <div class="wrap">
        <div class="head"><span class="num"></span><span class="zone"></span><span class="say caption"></span></div>
        <div>
          <div class="names" aria-hidden="true">${ZONES.map((z) => `<span>${z.name}</span>`).join('')}</div>
          <div class="track" aria-hidden="true"><span></span><span></span><span></span><span></span><i class="marker"></i></div>
          <div class="rule" aria-hidden="true"><i style="left:25%">100</i><i style="left:50%">400 ms</i><i style="left:75%">1 s</i><i style="left:100%;translate:-100% 0">2 s</i></div>
        </div>
        <div class="app surface">
          <div class="box">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <input type="search" aria-label="Search cities" placeholder="Type a city, e.g. lis" autocomplete="off">
          </div>
          <div class="bar" aria-hidden="true"></div>
          <ul class="res" aria-label="Results"></ul>
        </div>
        <p class="log caption" aria-live="polite"></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const [num, zoneEl, say, marker, input, app, res, log] = ['.num', '.zone', '.say', '.marker', 'input', '.app', '.res', '.log'].map($);
    const names = [...stage.querySelectorAll('.names span')];
    let ms = 1200;
    let sent = 0; // keystrokes sent
    let shown = 0; // newest keystroke whose results are on screen
    let typing = 0;

    const render = (q) => {
      const hits = q ? CITIES.filter((c) => c.toLowerCase().startsWith(q.toLowerCase())) : CITIES.slice(0, 5);
      res.innerHTML = hits.length
        ? hits.slice(0, 5).map((c) => { const [city, country] = c.split(', '); return `<li><span><b>${city.slice(0, q.length)}</b>${city.slice(q.length)}</span><span class="muted">${country}</span></li>`; }).join('')
        : '<li class="none">No cities match</li>';
    };
    // Every keystroke gets its own answer, `ms` later, like a real server. Nothing is cancelled, so at 400 ms the list
    // keeps up while you type and at 1500 ms it trails behind you.
    const arrive = (me, q, wait) => {
      if (me < shown) return; // an older answer arriving late never overwrites a newer one
      shown = me;
      if (me === sent) app.classList.remove('waiting');
      render(q);
      log.textContent = !q ? '' : wait ? `Results for "${q}" arrived ${wait} ms after that keystroke.` : `"${q}": results arrived instantly.`;
    };
    const query = () => {
      const q = input.value.trim();
      const me = ++sent;
      const wait = ms;
      if (wait === 0) { app.classList.remove('waiting'); arrive(me, q, 0); return; }
      app.style.setProperty('--wait', `${wait}ms`);
      app.classList.remove('waiting');
      void app.offsetWidth;
      app.classList.add('waiting');
      kit.after(wait, () => arrive(me, q, wait));
    };
    input.addEventListener('input', query);
    render('');

    const typeFor = (word) => {
      const me = ++typing;
      input.value = '';
      query();
      [...word].forEach((ch, i) => kit.after(160 * (i + 1), () => {
        if (me !== typing) return;
        input.value += ch;
        query();
      }));
    };

    return (s, changed) => {
      ms = s.ms;
      const z = ZONES.find((zz) => ms <= zz.to) ?? ZONES[3];
      num.textContent = `${ms} ms`;
      zoneEl.textContent = z.name;
      say.textContent = `${z.when}: ${z.say}.`;
      names.forEach((n, i) => n.classList.toggle('on', ZONES[i] === z));
      marker.style.left = `${pos(ms)}%`;
      if (changed === 'auto') typeFor('lisb');
    };
  },
});
