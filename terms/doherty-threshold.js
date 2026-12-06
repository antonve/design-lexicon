import { term, range, action } from '../kit/term.js';

const CITIES = ['Lisbon, Portugal', 'Lille, France', 'Lima, Peru', 'Linz, Austria', 'Liverpool, UK', 'Ljubljana, Slovenia',
  'London, UK', 'Los Angeles, USA', 'Lyon, France', 'Leipzig, Germany', 'Lagos, Nigeria', 'La Paz, Bolivia',
  'Madrid, Spain', 'Milan, Italy', 'Munich, Germany', 'Montreal, Canada', 'Marseille, France', 'Melbourne, Australia',
  'Berlin, Germany', 'Bergen, Norway', 'Bern, Switzerland', 'Bilbao, Spain', 'Bologna, Italy', 'Bordeaux, France',
  'Porto, Portugal', 'Prague, Czechia', 'Paris, France', 'Perth, Australia', 'Oslo, Norway', 'Osaka, Japan'];
const ZONES = [
  { to: 100, name: 'Instant', say: 'feels like it happens in your hands' },
  { to: 400, name: 'Flow', say: 'fast enough that you keep typing without waiting' },
  { to: 1000, name: 'Noticeable', say: 'you see the lag and start typing in bursts' },
  { to: Infinity, name: 'Drifting', say: 'your attention wanders; you stop trusting the box' },
];
const MAX = 2000;

export default term({
  hook: 'Answer within 400 ms and people stay in flow; any slower and they start to wait',
  explain: [
    'The Doherty threshold comes from a 1982 IBM study: when a computer responds in under 400 ms, people work faster, make fewer mistakes and stay engaged. Above it, they start waiting for the machine instead of thinking about the task.',
    'Under about 100 ms feels instant. Around 1 s, people notice but keep their train of thought. Past that, they need a progress cue or they switch to something else.',
  ],
  why: 'Speed is a feature people feel before they can name it. A search box that answers as you type invites exploring; one that lags a second makes every keystroke a gamble. When the real work is slower, fake the speed: respond instantly with a pressed state, an optimistic update or a skeleton, and let the data catch up.',
  rules: [
    'Respond to every input within 100 ms, even if only with a pressed or loading state.',
    'Keep interactive results, like search and filters, under 400 ms.',
    'Past 1 s, show progress; past 10 s, show what is happening and allow cancel.',
    'Use optimistic updates and skeletons to hide unavoidable latency.',
  ],
  related: ['perceived-performance', 'optimistic-ui', 'loading-states-skeleton-screens', 'press-feedback-scale-on-tap', 'duration-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hand { transform-origin: 80px 60px; transform: rotate(-58deg); transition: transform .5s var(--ease-spring); }
      :host(:hover) .hand, :host(:focus-within) .hand { transform: rotate(-30deg); }
    </style>
    <path class="stroke-muted" d="M40 60 A40 40 0 0 1 120 60" stroke-width="10" stroke-linecap="round"/>
    <path class="stroke-accent" d="M40 60 A40 40 0 0 1 89.4 21.1" stroke-width="10" stroke-linecap="round"/>
    <path class="stroke-ink" d="M93 13 L87 29" stroke-width="3" stroke-linecap="round"/>
    <g class="hand"><path class="fill-ink" d="M78 60 L80 26 L82 60 Z"/></g>
    <circle class="fill-ink" cx="80" cy="60" r="5"/>
    <rect class="fill-muted" x="52" y="76" width="56" height="8" rx="4"/>
  </svg>`,
  thumbAlt: 'A speed gauge whose needle sits inside a short coloured arc, just before a tick mark',

  controls: {
    ms: range({ label: 'Response time', min: 0, max: MAX, step: 50, value: 1200, unit: ' ms' }),
    auto: action({ label: 'Type for me' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); inline-size: min(100%, 640px); margin-inline: auto; }
        .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-4); }
        .num { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .zone { font: 650 var(--step-1) / 1.2 var(--font-ui); }
        .say { inline-size: 100%; color: var(--ink-muted); font-size: var(--step--1); }
        .track { position: relative; display: grid; grid-template-columns: 100fr 300fr 600fr 1000fr; block-size: 30px; border-radius: var(--radius-2); overflow: hidden; }
        .track span { display: grid; align-items: center; padding-inline: 6px; font: var(--text-label); font-size: var(--step--2);
                      white-space: nowrap; overflow: hidden; color: var(--ink); }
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
        .log { font-size: var(--step--1); color: var(--ink-muted); min-block-size: 1.5em; }
      </style>
      <div class="wrap">
        <div class="head"><span class="num"></span><span class="zone"></span><span class="say"></span></div>
        <div>
          <div class="track" aria-hidden="true"><span></span><span>Flow</span><span>Noticeable</span><span>Drifting</span><i class="marker"></i></div>
          <div class="rule" aria-hidden="true"><i style="left:5%">100</i><i style="left:20%">400 ms</i><i style="left:50%">1 s</i><i style="left:100%;translate:-100% 0">2 s</i></div>
        </div>
        <div class="app surface">
          <div class="box">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <input type="search" aria-label="Search cities" placeholder="Type a city, e.g. lis" autocomplete="off">
          </div>
          <div class="bar" aria-hidden="true"></div>
          <ul class="res" aria-label="Results"></ul>
        </div>
        <p class="log" aria-live="polite"></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const [num, zoneEl, say, marker, input, app, res, log] = ['.num', '.zone', '.say', '.marker', 'input', '.app', '.res', '.log'].map($);
    let ms = 1200;
    let seq = 0;
    let typing = 0;

    const render = (q) => {
      const hits = q ? CITIES.filter((c) => c.toLowerCase().startsWith(q.toLowerCase())) : CITIES.slice(0, 5);
      res.innerHTML = hits.length
        ? hits.slice(0, 5).map((c) => { const [city, country] = c.split(', '); return `<li><span><b>${city.slice(0, q.length)}</b>${city.slice(q.length)}</span><span class="muted">${country}</span></li>`; }).join('')
        : '<li class="none">No cities match</li>';
    };
    const query = () => {
      const q = input.value.trim();
      const me = ++seq;
      app.style.setProperty('--wait', `${ms}ms`);
      app.classList.remove('waiting');
      if (ms === 0) { render(q); log.textContent = `"${q}": results arrived instantly.`; return; }
      void app.offsetWidth;
      app.classList.add('waiting');
      const wait = ms;
      kit.after(wait, () => {
        if (me !== seq) return;
        app.classList.remove('waiting');
        render(q);
        log.textContent = q ? `Results for "${q}" arrived ${wait} ms after your last keystroke.` : '';
      });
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
      const z = ZONES.find((zz) => ms < zz.to) ?? ZONES[3];
      num.textContent = `${ms} ms`;
      zoneEl.textContent = z.name;
      say.textContent = `${z.name === 'Instant' ? 'Under 100 ms' : z.name === 'Flow' ? 'Under the 400 ms line' : z.name === 'Noticeable' ? 'Over 400 ms' : 'Over a second'}: ${z.say}.`;
      marker.style.left = `${(Math.min(ms, MAX) / MAX) * 100}%`;
      if (changed === 'auto') typeFor('lisb');
    };
  },
});
