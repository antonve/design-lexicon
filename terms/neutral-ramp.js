import { term, range } from '../kit/term.js';

// An 11-step grey ramp (OKLCH lightness), denser at the light end where UI chrome lives.
const RAMP = [98.5, 96.5, 92.8, 87.2, 70.7, 55.1, 44.6, 37.3, 27.8, 21, 13];
const NAMES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
// The jobs a UI asks greys to do, and the lightness each job wants.
const ROLES = [
  ['bg', 'Page', 98.5],
  ['hover', 'Selected', 96.5],
  ['line', 'Border', 87.2],
  ['off', 'Disabled', 70.7],
  ['muted', 'Muted text', 55.1],
  ['text', 'Text', 21],
];
const grey = (l) => `oklch(${l}% 0 0)`;

export default term({
  hook: 'One grey is a colour; eleven greys are a system',
  explain: [
    'A neutral ramp is a fixed set of greys, usually 9 to 12 steps from near-white to near-black, named like `gray-50` to `gray-950`.',
    'Each job in the interface takes a step: page background, hover, borders, disabled, secondary text, body text. The steps crowd together at the light end because that is where most UI chrome lives.',
  ],
  why: 'Too few greys and jobs share: borders vanish into the page, disabled text looks like helper text. Too many ad-hoc greys and nothing quite matches. A ramp makes every grey a decision already made.',
  rules: [
    'Use 9–12 steps; put more of them above 85% lightness than below.',
    'Give each step a job and reuse it: borders always 200–300, muted text 500.',
    'Never pick a grey by eye in a component; pick a step.',
    'Check that muted text (around step 500) still passes 4.5:1 on your background.',
  ],
  related: ['tinted-neutrals', 'semantic-colour-tokens', 'contrast-ratio-wcag-aa', 'design-tokens'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .k { transition: transform .35s var(--ease-out); }
      :host(:hover) .k, :host(:focus-within) .k { transform: translateY(calc(var(--i) * -1.2px)); }
    </style>
    <g>
      <rect class="k" style="--i:9;fill:oklch(98% 0 0);stroke:oklch(80% 0 0)" x="10" y="12" width="13" height="66" rx="3" stroke-width=".8"/>
      <rect class="k" style="--i:8;fill:oklch(94% 0 0)" x="24" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:7;fill:oklch(88% 0 0)" x="38" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:6;fill:oklch(78% 0 0)" x="52" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:5;fill:oklch(66% 0 0)" x="66" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:4;fill:oklch(55% 0 0)" x="80" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:3;fill:oklch(44% 0 0)" x="94" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:2;fill:oklch(34% 0 0)" x="108" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:1;fill:oklch(24% 0 0)" x="122" y="12" width="13" height="66" rx="3"/>
      <rect class="k" style="--i:0;fill:oklch(15% 0 0)" x="136" y="12" width="13" height="66" rx="3"/>
    </g>
    <g class="fill-accent"><circle cx="16.5" cy="89" r="3.5"/><circle cx="58.5" cy="89" r="3.5"/><circle cx="86.5" cy="89" r="3.5"/><circle cx="142.5" cy="89" r="3.5"/></g>
  </svg>`,
  thumbAlt: 'A row of ten grey keys stepping evenly from near-white to near-black, four of them marked with a dot underneath',

  controls: {
    steps: range({ label: 'Greys in the ramp', min: 3, max: 11, step: 2, value: 11 }),
  },

  spot: {
    scene: 'An email inbox, and the greys it was built from',
    broken: { steps: 3 },
    answer: 'Three greys for six jobs: borders melt into the page and disabled text looks like muted text. A ramp of 9–12 steps gives every job its own grey.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        /* Neutral backing: the chapter tint on the stage would bias every grey judged here. */
        .wrap { display: grid; gap: var(--space-5); padding: var(--space-4); border-radius: var(--radius-4);
                background: light-dark(oklch(97% 0 0), oklch(14% 0 0)); }
        .shown { justify-self: end; margin-block-end: calc(var(--space-3) * -1); }
        .ramp { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; }
        .sw { display: grid; gap: 6px; justify-items: center; min-inline-size: 0; }
        .swatch { inline-size: 100%; block-size: clamp(40px, 9cqi, 64px); border-radius: var(--radius-2); background: var(--g);
                box-shadow: inset 0 0 0 1px oklch(50% 0 0 / .18); transition: background-color var(--dur-3) var(--ease-out); }
        .num { font: 500 var(--step--2) var(--font-mono); color: var(--ink-muted); }
        .mark { block-size: 14px; display: grid; place-items: center; }
        .mark i { inline-size: 7px; block-size: 7px; border-radius: 99px; background: var(--accent); }
        .mark b { font: 700 10px/1 var(--font-ui); color: var(--danger); }
        .jobs { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: var(--space-2); }
        .job { display: flex; align-items: center; gap: var(--space-2); font-size: var(--step--1); padding: 6px 10px; border-radius: var(--radius-2);
               background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); min-inline-size: 0; }
        .job i { inline-size: 14px; block-size: 14px; border-radius: 4px; background: var(--g); box-shadow: inset 0 0 0 1px oklch(50% 0 0 / .3); flex: none; }
        .job span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .job code { font: 500 var(--step--2) var(--font-mono); color: var(--ink-muted); }
        .job.clash { box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 55%, transparent); }
        .job.clash code { color: var(--danger); font-weight: 700; }
        .inbox { --t: background-color var(--dur-3) var(--ease-out), color var(--dur-3) var(--ease-out), border-color var(--dur-3) var(--ease-out);
                 background: var(--r-bg); border-radius: var(--radius-3); box-shadow: inset 0 0 0 1px var(--r-line), var(--shadow-1);
                 overflow: hidden; transition: var(--t); color: var(--r-text); max-inline-size: 560px; inline-size: 100%; margin-inline: auto; }
        .inbox * { transition: var(--t); }
        .bar { display: flex; justify-content: space-between; align-items: center; padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--r-line); }
        .bar b { font: 650 var(--step-0) var(--font-display); }
        .arch { font: 600 var(--step--1) var(--font-ui); color: var(--r-off); border: 1px solid var(--r-line); padding: 4px 10px; border-radius: var(--radius-2); }
        .row { display: grid; grid-template-columns: auto 1fr auto; gap: 2px var(--space-3); align-items: center; padding: var(--space-3) var(--space-4);
               border-block-end: 1px solid var(--r-line); }
        .row:last-child { border-block-end: 0; }
        .row.sel { background: var(--r-hover); }
        .av { inline-size: 28px; block-size: 28px; border-radius: 99px; background: var(--r-line); grid-row: span 2; }
        .from { font-weight: 650; font-size: var(--step--1); }
        .sub { grid-column: 2 / -1; font-size: var(--step--1); color: var(--r-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .when { font: 500 var(--step--2) var(--font-mono); color: var(--r-muted); }
        .caption { margin-block-start: var(--space-2); }
      </style>
      <div class="wrap">
        <div class="ramp" aria-hidden="true"></div>
        <div class="jobs"></div>
        <span class="label shown" aria-hidden="true">Light theme shown</span>
        <div class="inbox" role="img" aria-label="An inbox, light theme, drawn only with the greys in the ramp above">
          <div class="bar"><b>Inbox</b><span class="arch">Archive</span></div>
          <div class="row sel"><i class="av"></i><span class="from">Mara Ellis</span><span class="when">09:41</span><span class="sub">Final copy for the pricing page is attached</span></div>
          <div class="row"><i class="av"></i><span class="from">Build bot</span><span class="when">08:02</span><span class="sub">All 214 checks passed on main</span></div>
          <div class="row"><i class="av"></i><span class="from">Theo Park</span><span class="when">Mon</span><span class="sub">Can we move Thursday’s review to Friday?</span></div>
        </div>
      </div>
      <p class="caption"></p>`;
    const ramp = stage.querySelector('.ramp');
    const jobs = stage.querySelector('.jobs');
    const inbox = stage.querySelector('.inbox');
    const caption = stage.querySelector('.caption');

    return (s) => {
      const n = s.steps;
      const idx = Array.from({ length: n }, (_, i) => Math.round((i * (RAMP.length - 1)) / (n - 1)));
      const nearest = (l) => idx.reduce((a, b) => (Math.abs(RAMP[b] - l) < Math.abs(RAMP[a] - l) ? b : a));
      const use = new Map();
      const at = ROLES.map(([key, , l]) => {
        const i = nearest(l);
        inbox.style.setProperty(`--r-${key}`, grey(RAMP[i]));
        use.set(i, (use.get(i) ?? 0) + 1);
        return i;
      });
      const label = (i) => NAMES[i];
      ramp.innerHTML = idx.map((i) => `<div class="sw" style="--g:${grey(RAMP[i])}"><div class="swatch"></div><span class="num">${label(i)}</span>
        <span class="mark">${use.get(i) > 1 ? `<b>×${use.get(i)}</b>` : use.has(i) ? '<i></i>' : ''}</span></div>`).join('');
      jobs.innerHTML = ROLES.map(([, name], r) => `<div class="job${use.get(at[r]) > 1 ? ' clash' : ''}" style="--g:${grey(RAMP[at[r]])}">
        <i></i><span>${name}</span><code>${label(at[r])}</code></div>`).join('');
      const groups = new Map();
      ROLES.forEach(([, name], r) => groups.set(at[r], [...(groups.get(at[r]) ?? []), name.toLowerCase()]));
      const shared = [...groups.values()].filter((j) => j.length > 1);
      caption.textContent = shared.length
        ? `${n} greys for 6 jobs: ${shared.map((j) => j.join(' and ')).join('; ')} are forced to share. Watch the inbox lose its structure.`
        : `${n} greys, 6 jobs, no sharing: every border, hover and label has its own step, and the inbox reads at a glance.`;
    };
  },
});
