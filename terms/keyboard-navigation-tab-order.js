import { term, choice, action } from '../kit/term.js';

// Visual position is fixed by grid-area; only the DOM order (which is the Tab order) changes.
const FIELDS = [
  { k: 'name', area: 'a', label: 'Full name', value: 'Ana Lima' },
  { k: 'email', area: 'b', label: 'Email', value: 'ana@studio.io' },
  { k: 'card', area: 'c', label: 'Card number', value: '4242 4242 4242 4242' },
  { k: 'exp', area: 'd', label: 'Expiry', value: '08 / 29' },
  { k: 'cvc', area: 'e', label: 'CVC', value: '123' },
  { k: 'pay', area: 'f', label: 'Pay €48.00' },
];
const ORDER = {
  dom: ['name', 'email', 'card', 'exp', 'cvc', 'pay'],
  css: ['email', 'card', 'name', 'cvc', 'pay', 'exp'],
};

export default term({
  hook: 'Tab should trace the page the way your eyes read it, not the way the code was written',
  explain: [
    'Keyboard users move through a page with Tab (forward) and Shift+Tab (back). The order they visit is the order of the elements in the HTML, not where CSS happens to place them on screen.',
    'Grid areas, `order`, floats and absolute positioning can move things visually while the DOM stays put. The result looks fine and tabs like a pinball. A positive `tabindex` makes it worse by pulling one element to the front of the whole page.',
  ],
  why: 'Keyboard users, people filling a form at speed and anyone on a TV remote or switch walk this path. When focus jumps backwards they lose their place and type into the wrong field: a common WCAG “focus order” failure.',
  rules: [
    'Write the HTML in reading order; let CSS do layout, not sequencing.',
    'Never use `tabindex` greater than 0. Use 0 to add an element, −1 to skip it.',
    'Every action a mouse can do must be reachable with Tab, Enter, Space and arrows.',
    'Test each new screen with your hands off the mouse for 60 seconds.',
  ],
  related: ['focus-rings', 'focus-management-focus-trap', 'skip-links', 'semantic-html', 'keyboard-shortcuts'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .p { stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset .8s var(--ease-out); }
      :host(:hover) .p, :host(:focus-within) .p { stroke-dashoffset: 1; }
      .n { font: 700 8px var(--font-ui); }
    </style>
    <g class="fill-muted">
      <rect x="16" y="12" width="60" height="20" rx="4"/><rect x="84" y="12" width="60" height="20" rx="4"/>
      <rect x="16" y="40" width="128" height="20" rx="4"/>
      <rect x="16" y="68" width="60" height="20" rx="4"/><rect x="84" y="68" width="60" height="20" rx="4"/>
    </g>
    <path class="p stroke-accent" pathLength="1" d="M30 22 H98 L30 50 L30 78 H98" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="fill-accent"><circle cx="30" cy="22" r="6"/><circle cx="98" cy="22" r="6"/><circle cx="30" cy="50" r="6"/><circle cx="30" cy="78" r="6"/><circle cx="98" cy="78" r="6"/></g>
    <g class="n fill-surface" text-anchor="middle"><text x="30" y="25">1</text><text x="98" y="25">2</text><text x="30" y="53">3</text><text x="30" y="81">4</text><text x="98" y="81">5</text></g>
  </svg>`,
  thumbAlt: 'Five form fields numbered one to five, joined by a single line that zigzags left to right, top to bottom',

  controls: {
    order: choice({ label: 'HTML order', options: { dom: 'Matches layout', css: 'Reordered' }, value: 'css' }),
    tab: action({ label: 'Press Tab' }),
  },

  spot: {
    scene: 'A checkout form on a laptop, numbered in the order it is visited',
    broken: { order: 'css' },
    fixed: { order: 'dom' },
    answer: 'The HTML order differs from the visual layout, so Tab zigzags: email, card, then back up to name. Writing the HTML in reading order makes Tab follow the eye.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { max-inline-size: 460px; margin-inline: auto; display: grid; gap: var(--space-4); }
        .form { position: relative; padding: var(--space-5); display: grid; gap: var(--space-4) var(--space-3);
                grid-template-columns: 1fr 1fr; grid-template-areas: "h h" "a b" "c c" "d e" "f f"; }
        .form h3 { grid-area: h; font: 650 var(--step-1) / 1.2 var(--font-display); }
        .fld { position: relative; display: grid; gap: 4px; min-inline-size: 0; font: var(--text-label); color: var(--ink-muted); }
        .fld input { min-inline-size: 0; inline-size: 100%; block-size: 42px; padding-inline: var(--space-3); border: 1px solid var(--line-strong);
                     border-radius: var(--radius-2); background: var(--surface); color: var(--ink); font: var(--text-body); font-size: var(--step--1);
                     position: relative; z-index: 2; }
        .pay { position: relative; z-index: 2; block-size: 46px; border: 0; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; cursor: pointer; }
        .fld.vf input, .pay.vf { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
        .num { position: absolute; z-index: 2; inset-block-start: -3px; inset-inline-end: 0; inline-size: 22px; block-size: 22px; display: grid; place-items: center;
               border-radius: 99px; background: var(--accent); color: var(--on-accent); font: 700 11px / 1 var(--font-ui); box-shadow: 0 0 0 2px var(--surface); }
        .vf > .num, .vf.num { background: var(--focus); }
        .trace { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; z-index: 1; overflow: visible; }
        .trace path { fill: none; stroke: var(--accent); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; opacity: .75;
                      stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset var(--dur-4) var(--ease-in-out); }
        .trace path.pre { stroke-dashoffset: 1; transition: none; }
        .stat { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); font-size: var(--step--1); color: var(--ink-muted); }
        .stat b { font: 650 var(--step-2) / 1 var(--font-display); color: var(--success); font-variant-numeric: tabular-nums; }
        .stat b.bad { color: var(--danger); }
        .caption { text-align: start; min-block-size: 2.8em; }
      </style>
      <div class="wrap">
        <div class="form surface">
          <h3>Checkout</h3>
          ${FIELDS.map((f) => `<div class="fld" data-k="${f.k}" style="grid-area: ${f.area}">${f.k === 'pay'
            ? `<button type="button" class="pay">${f.label}</button>`
            : `<label>${f.label}<input value="${f.value}" autocomplete="off"></label>`}<span class="num" aria-hidden="true"></span></div>`).join('')}
          <svg class="trace" aria-hidden="true"><path pathLength="1"/></svg>
        </div>
        <div class="stat"><span>Times focus jumps backwards</span><b></b></div>
        <p class="caption" aria-live="polite"></p>
      </div>`;
    const form = stage.querySelector('.form');
    const svg = stage.querySelector('.trace');
    const path = svg.querySelector('path');
    const stat = stage.querySelector('.stat b');
    const caption = stage.querySelector('.caption');
    const els = Object.fromEntries([...form.querySelectorAll('.fld')].map((el) => [el.dataset.k, el]));

    let order = ORDER.css;
    let at = -1;

    const draw = (animate) => {
      const box = form.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const pts = order.map((k) => {
        const r = els[k].querySelector('.num').getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
      path.setAttribute('d', `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L')}`);
      if (animate && !kit.reducedMotion) {
        path.classList.add('pre');
        path.getBoundingClientRect();
        path.classList.remove('pre');
      }
      let back = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        if (y1 < y0 - 4 || (Math.abs(y1 - y0) <= 4 && x1 < x0)) back++;
      }
      return back;
    };

    const ro = new ResizeObserver(() => draw(false));
    ro.observe(form);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    const mark = () => {
      order.forEach((k, i) => {
        els[k].classList.toggle('vf', i === at);
        els[k].querySelector('.num').textContent = i + 1;
      });
    };
    form.addEventListener('focusin', (e) => {
      const i = order.findIndex((k) => els[k].contains(e.target));
      if (i >= 0) { at = i; mark(); say(); }
    });

    let back = 0;
    const say = () => {
      const name = FIELDS.find((f) => f.k === order[at])?.label;
      const where = at >= 0 ? `Tab ${at + 1} of ${order.length}: ${name}. ` : '';
      caption.textContent = where + (back === 0
        ? 'Focus moves the way you read: left to right, top to bottom.'
        : `Same layout, different HTML order. Focus zigzags ${back} times against the reading direction.`);
    };

    return (s, changed) => {
      if (changed === 'tab') { at = (at + 1) % order.length; mark(); say(); return; }
      order = ORDER[s.order];
      for (const k of order) form.append(els[k]);
      form.append(svg);
      if (changed) at = -1;
      mark();
      back = draw(changed === 'order') ?? 0;
      stat.textContent = back;
      stat.classList.toggle('bad', back > 0);
      say();
    };
  },
});
