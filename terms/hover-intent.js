import { term, choice, action } from '../kit/term.js';

const MENU = {
  Women: ['New arrivals', 'Dresses', 'Knitwear', 'Coats', 'Shoes'],
  Men: ['New arrivals', 'Shirts', 'Trousers', 'Jackets', 'Boots'],
  Kids: ['Baby', 'Girls', 'Boys', 'School', 'Toys'],
  Home: ['Bedding', 'Lighting', 'Kitchen', 'Rugs', 'Plants'],
  Sale: ['Up to 30%', 'Up to 50%', 'Last sizes', 'Outlet', 'Gift cards'],
};
const DWELL = 160; // ms the pointer must rest on a new row while aiming at the submenu

const inTri = (p, a, b, c) => {
  const s = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

export default term({
  hook: 'Read where the pointer is heading, not just where it happens to be',
  explain: [
    'Hover intent is the logic that decides whether a hover is deliberate. The classic case is a menu with a flyout: on the way from "Women" to a link in its submenu, the pointer cuts diagonally across "Men" and "Kids".',
    'A naive menu switches on every row the pointer touches. An intent-aware one draws an invisible triangle from the pointer to the submenu; while you move inside it, other rows wait a beat before taking over.',
  ],
  why: 'Without hover intent, mega menus swap out from under you, so people learn awkward L-shaped paths. A short delay plus a sense of direction makes menus feel mind-reading; Amazon\'s old category menu made the triangle famous.',
  rules: [
    'Keep a safe triangle from the pointer to the open submenu.',
    'Wait about 100–300ms before switching when the pointer is aimed elsewhere.',
    'Delay tooltips 300–500ms on hover, but show them instantly on keyboard focus.',
    'Never make hover the only way in: clicks and focus must work too.',
  ],
  related: ['tooltips', 'fittss-law', 'touch-vs-pointer-input', 'progressive-disclosure', 'interaction-states-hover-focus-active-disabled'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="10" y="12" width="46" height="14" rx="4"/>
    <rect class="fill-accent" x="10" y="32" width="46" height="14" rx="4"/>
    <rect class="fill-muted" x="10" y="52" width="46" height="14" rx="4"/>
    <rect class="fill-muted" x="10" y="72" width="46" height="14" rx="4"/>
    <path class="fill-accent-soft" d="M44 39L88 10L88 92Z"/>
    <rect class="fill-surface stroke-muted" stroke-width="1.5" x="88" y="10" width="62" height="82" rx="6"/>
    <rect class="fill-ink" x="96" y="20" width="34" height="5" rx="2.5"/>
    <rect class="fill-muted" x="96" y="34" width="44" height="5" rx="2.5"/><rect class="fill-muted" x="96" y="46" width="38" height="5" rx="2.5"/>
    <rect class="fill-muted" x="96" y="58" width="44" height="5" rx="2.5"/><rect class="fill-muted" x="96" y="70" width="30" height="5" rx="2.5"/>
    <path class="stroke-ink" stroke-width="2" stroke-dasharray="3 3" d="M44 39L104 72"/>
    <path class="fill-ink" d="M104 72l0 13 3.5-3.5 3 6 2.5-1.2-3-6 5-.3z"/>
  </svg>`,
  thumbAlt: 'A pointer cuts diagonally across a list toward a flyout panel, inside a soft triangle fanning out to the panel edge',

  controls: {
    mode: choice({ label: 'Hover', options: { instant: 'Switch instantly', intent: 'Hover intent' }, value: 'intent' }),
    play: action({ label: 'Play diagonal path' }),
  },

  spot: {
    scene: 'A shop\'s mega menu, pointer heading for “Coats” under Women',
    broken: { mode: 'instant' },
    answer: 'Every row the pointer brushes on its diagonal steals the menu, so it lands in the wrong department. A safe triangle toward the submenu, plus a short delay, keeps “Women” open.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .app { position: relative; padding: var(--space-3); display: grid; grid-template-columns: minmax(0, 38%) minmax(0, 1fr); gap: var(--space-2); }
        .cats { display: grid; gap: 4px; align-content: start; padding-block: var(--space-2); }
        .cat { display: flex; justify-content: space-between; align-items: center; min-block-size: 44px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-2);
               background: none; text-align: start; font-weight: 550; cursor: pointer; }
        .cat::after { content: '›'; color: var(--ink-faint); }
        .cat.on { background: var(--accent); color: var(--on-accent); }
        .cat.on::after { color: inherit; }
        .sub { padding: var(--space-4); display: grid; gap: var(--space-2); align-content: start; min-block-size: 250px; }
        .sub h4 { font: 650 var(--step-1)/1.1 var(--font-display); margin-block-end: var(--space-1); }
        .sub span { padding-block: 4px; border-block-end: 1px solid var(--line); font-size: var(--step--1); }
        .sub .feat { margin-block-start: var(--space-2); block-size: 44px; border-radius: var(--radius-2); background: linear-gradient(120deg, var(--accent-soft), var(--block)); }
        .flash { animation: flash 300ms ease-out; }
        @keyframes flash { from { background: var(--accent-soft); } }
        .overlay { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; overflow: visible; }
        .tri { fill: color-mix(in oklch, var(--accent) 16%, transparent); stroke: var(--accent); stroke-width: 1; stroke-dasharray: 3 4; transition: opacity var(--dur-2); }
        .cursor { fill: var(--ink); stroke: var(--surface); stroke-width: 1.5; }
        .stats { display: flex; gap: var(--space-5); align-items: baseline; flex-wrap: wrap; margin-block-start: var(--space-4); }
        .stats b { font: 650 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        .stats span { font: var(--text-label); color: var(--ink-muted); }
        p.cap { text-align: start; margin-block-start: var(--space-2); }
      </style>
      <div class="app surface">
        <div class="cats" role="group" aria-label="Departments">${Object.keys(MENU).map((k) => `<button class="cat" type="button" data-k="${k}">${k}</button>`).join('')}</div>
        <div class="sub raised" aria-live="polite"></div>
        <svg class="overlay" aria-hidden="true"><polygon class="tri"/><path class="cursor" d="M0 0V17L4.5 12.5L8 20L11 18.6L7.6 11.4L13.5 11Z"/></svg>
      </div>
      <div class="stats"><b class="n">0</b><span>times the submenu switched on the way</span></div>
      <p class="caption cap"></p>`;
    const q = (s) => stage.querySelector(s);
    const app = q('.app'), sub = q('.sub'), tri = q('.tri'), cursor = q('.cursor'), n = q('.n'), cap = q('.cap');
    const cats = [...stage.querySelectorAll('.cat')];
    let mode = 'intent', active = null, hist = [], pending = 0, switches = 0, playing = false;

    const show = (k) => {
      if (k === active) return;
      active = k;
      switches++;
      cats.forEach((c) => c.classList.toggle('on', c.dataset.k === k));
      sub.innerHTML = `<h4>${k}</h4>${MENU[k].map((l) => `<span>${l}</span>`).join('')}<i class="feat"></i>`;
      sub.classList.remove('flash'); void sub.offsetWidth; sub.classList.add('flash');
    };
    const local = (e) => { const r = app.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const rowAt = (p) => {
      const r = app.getBoundingClientRect();
      return cats.find((c) => { const b = c.getBoundingClientRect(); return p.x >= b.left - r.left && p.x <= b.right - r.left && p.y >= b.top - r.top && p.y <= b.bottom - r.top; });
    };
    const corners = () => {
      const r = app.getBoundingClientRect(), s = sub.getBoundingClientRect();
      return [{ x: s.left - r.left, y: s.top - r.top }, { x: s.left - r.left, y: s.bottom - r.top }];
    };
    const drawTri = (apex) => {
      const [a, b] = corners();
      tri.setAttribute('points', `${apex.x},${apex.y} ${a.x},${a.y} ${b.x},${b.y}`);
      tri.style.opacity = mode === 'intent' ? '1' : '0';
    };

    const move = (p) => {
      cursor.setAttribute('transform', `translate(${p.x} ${p.y})`);
      hist.push(p); if (hist.length > 4) hist.shift();
      const row = rowAt(p);
      const apex = hist[0];
      if (mode === 'intent') drawTri(apex);
      if (!row || row.dataset.k === active) { pending++; return; }
      if (mode === 'instant' || !inTri(p, apex, ...corners())) { pending++; show(row.dataset.k); return; }
      const my = ++pending;
      kit.after(DWELL, () => { if (my === pending && rowAt(hist[hist.length - 1]) === row) show(row.dataset.k); });
    };

    app.addEventListener('pointermove', (e) => { if (!playing && e.pointerType === 'mouse') move(local(e)); });
    for (const c of cats) {
      c.addEventListener('focus', () => show(c.dataset.k));
      c.addEventListener('click', () => show(c.dataset.k));
    }

    const play = () => {
      if (playing) return;
      const r = app.getBoundingClientRect(), from = cats[0].getBoundingClientRect(), to = sub.querySelectorAll('span')[3]?.getBoundingClientRect();
      if (!to) return;
      const a = { x: from.left - r.left + from.width * 0.55, y: from.top - r.top + from.height / 2 };
      const b = { x: to.left - r.left + 30, y: to.top - r.top + to.height / 2 };
      show(cats[0].dataset.k); switches = 0; n.textContent = '0'; hist = [a];
      if (kit.reducedMotion) { move(a); cap.textContent = 'Reduce motion is on, so the pointer will not travel. Switch it off below to watch the path.'; return; }
      playing = true;
      let t = 0;
      kit.frame((dt) => {
        t = Math.min(1, t + dt / 1100);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        move({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e });
        n.textContent = String(switches);
        if (t >= 1) {
          playing = false;
          kit.after(DWELL + 40, () => { n.textContent = String(switches); caption(); });
          return false;
        }
      });
    };
    const caption = () => {
      cap.textContent = mode === 'instant'
        ? (switches ? `On a straight line to "Coats", the menu flipped ${switches} times and you landed in "${active}". Try it with a mouse.` : 'Move diagonally from "Women" toward its submenu, or press Play. Every row you brush steals the menu.')
        : 'The shaded triangle is the safe zone: while the pointer aims inside it, other rows wait. Rest on a row and it opens.';
    };

    return (s, changed) => {
      mode = s.mode;
      if (!active) {
        show('Women'); switches = 0;
        kit.after(30, () => { const f = cats[0].getBoundingClientRect(), r = app.getBoundingClientRect(); const p = { x: f.left - r.left + f.width * 0.35, y: f.top - r.top + f.height / 2 }; hist = [p]; move(p); });
      }
      if (changed === 'mode') { const p = hist[hist.length - 1]; if (p) drawTri(p); }
      caption();
      if (changed === 'play') play();
      // Spot the problem has no Play button, so run the diagonal on its own (and again when it flips to fixed).
      if (kit.quiz && (changed === null || changed === 'mode')) kit.after(700, play);
    };
  },
});
