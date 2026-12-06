import { term, choice, toggle } from '../kit/term.js';

// The same page, built twice. Only the tag names differ; the CSS targets classes, so the pixels are identical.
const page = (sem) => {
  const t = (tag) => (sem ? tag : 'div');
  const a = sem ? 'a href="#"' : 'span';
  const aEnd = sem ? 'a' : 'span';
  return `
    <${t('header')} class="x site-head">
      <span class="logo"><i></i>Field notes</span>
      <${t('nav')} class="x nav"${sem ? ' aria-label="Field notes sections"' : ''}>
        <${a} class="x lnk">Trains</${aEnd}><${a} class="x lnk">Ferries</${aEnd}><${a} class="x lnk">Maps</${aEnd}>
      </${t('nav')}>
    </${t('header')}>
    <${t('main')} class="x body">
      <${t('h1')} class="x h">Night trains are back</${t('h1')}>
      <${t('p')} class="meta">6 min read · Travel</${t('p')}>
      <${t('p')} class="copy">The sleeper from Brussels to Prague runs three nights a week again. Book a couchette, wake up in another country.</${t('p')}>
      <${sem ? 'button type="button"' : 'div'} class="x cta">Subscribe</${t('button')}>
    </${t('main')}>
    <${t('footer')} class="x foot">© Field notes · Since 2019</${t('footer')}>`;
};

const LANDMARK = { HEADER: 'banner', NAV: 'navigation', MAIN: 'main', FOOTER: 'contentinfo' };

export default term({
  hook: 'Same pixels, different meaning: the tag is the label the machine reads',
  explain: [
    'Semantic HTML means picking the element that says what a thing is: `<button>` for buttons, `<nav>` for navigation, `<h1>` for the page title, `<main>` for the main content. A styled `<div>` can look identical, but it means nothing.',
    'Browsers turn those tags into an accessibility tree. Screen readers use it to list headings, jump between landmarks and find buttons; keyboards use it to know what can take focus.',
  ],
  why: 'In WebAIM’s survey about 70% of screen reader users start by skimming headings; a page of divs gives them nothing to scan. A real `<button>` brings focus, Enter and Space for free; a clickable `<div>` brings none.',
  rules: [
    'Reach for the native element first: `<button>`, `<a href>`, `<input>`, `<select>`.',
    'Use one `<h1>` per page and never skip heading levels for looks.',
    'Wrap regions in `<header>`, `<nav>`, `<main>` and `<footer>` so they become landmarks.',
    'If it navigates, it’s a link; if it does something, it’s a button.',
  ],
  related: ['aria-roles-labels', 'keyboard-navigation-tab-order', 'skip-links', 'visual-hierarchy', 'information-architecture'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tg { font: 600 7.5px var(--font-mono); }
      .bx { transition: stroke-dashoffset .5s var(--ease-out); stroke-dasharray: 3 2.5; }
      :host(:hover) .bx, :host(:focus-within) .bx { stroke-dashoffset: 11; }
    </style>
    <rect class="fill-surface stroke-muted" x="14" y="8" width="132" height="84" rx="6"/>
    <rect class="bx stroke-accent" x="20" y="14" width="120" height="16" rx="3" stroke-width="1.4"/>
    <rect class="fill-accent" x="22" y="10" width="28" height="9" rx="2"/><text class="tg fill-surface" x="25" y="17">header</text>
    <rect class="fill-muted" x="92" y="20" width="12" height="5" rx="2.5"/><rect class="fill-muted" x="108" y="20" width="12" height="5" rx="2.5"/><rect class="fill-muted" x="124" y="20" width="12" height="5" rx="2.5"/>
    <rect class="bx stroke-accent" x="20" y="38" width="120" height="48" rx="3" stroke-width="1.4"/>
    <rect class="fill-accent" x="22" y="34" width="22" height="9" rx="2"/><text class="tg fill-surface" x="25" y="41">main</text>
    <rect class="fill-ink" x="28" y="50" width="70" height="7" rx="2"/>
    <rect class="fill-muted" x="28" y="62" width="96" height="4" rx="2"/><rect class="fill-muted" x="28" y="69" width="80" height="4" rx="2"/>
    <rect class="fill-accent-soft stroke-accent" x="104" y="73" width="30" height="9" rx="4.5" stroke-width="1"/>
  </svg>`,
  thumbAlt: 'A page wireframe whose regions wear little name tags: header and main, outlined in accent',

  controls: {
    markup: choice({ label: 'Markup', options: { divs: 'Div soup', semantic: 'Meaningful tags' }, value: 'divs' }),
    xray: toggle({ label: 'Show tags', value: true }),
  },

  spot: {
    scene: 'A travel blog article, with its tag names showing',
    broken: { markup: 'divs', xray: true },
    fixed: { markup: 'semantic', xray: true },
    answer: 'Every region, even the button, is a plain div, so assistive tech finds no landmarks, headings or tab stops. Using header, nav, main, h1 and button gives all three for free.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h1, h3, p, ul { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: start; }
        .page { padding: var(--space-4); display: grid; gap: var(--space-4); }
        .site-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2) var(--space-4); padding: var(--space-2) var(--space-3); }
        .logo { display: flex; align-items: center; gap: var(--space-2); font: 650 var(--step-0) / 1 var(--font-display); }
        .logo i { inline-size: 14px; block-size: 14px; border-radius: 99px; background: var(--accent); }
        .nav { display: flex; gap: var(--space-1); padding: 2px; }
        .lnk { padding: 2px 6px; font-size: var(--step--1); color: var(--ink-muted); text-decoration: none; border-radius: var(--radius-1); }
        .body { display: grid; gap: var(--space-2); padding: var(--space-4) var(--space-3); }
        .h { font: 650 var(--step-2) / 1.1 var(--font-display); letter-spacing: -0.01em; }
        .meta { font-size: var(--step--1); color: var(--ink-muted); }
        .copy { font-size: var(--step--1); line-height: 1.5; max-inline-size: 46ch; }
        .cta { justify-self: start; margin-block-start: var(--space-2); padding: 8px var(--space-4); border: 0; border-radius: var(--radius-2);
               background: var(--accent); color: var(--on-accent); font: 600 var(--step--1) / 1.4 var(--font-ui); cursor: pointer; }
        .foot { padding: var(--space-2) var(--space-3); font-size: var(--step--2); color: var(--ink-muted); }

        .x { position: relative; }
        .xray .x { outline: 1.5px dashed var(--accent); outline-offset: 2px; }
        .xray .x::before { content: attr(data-tag); position: absolute; inset-block-start: -10px; inset-inline-start: 4px; z-index: 1; padding: 1px 5px;
          border-radius: 4px; background: var(--accent); color: var(--on-accent); font: 600 10px / 1.3 var(--font-mono); pointer-events: none; }
        .xray .x[data-tag="div"], .xray .x[data-tag="span"] { outline-color: var(--line-strong); }
        .xray .x[data-tag="div"]::before, .xray .x[data-tag="span"]::before { background: var(--block); color: var(--ink-muted); }
        .xray .lnk::before { inset-block-start: auto; inset-block-end: -13px; }
        /* Room for the tag chips, so they sit in the gaps instead of on the text. */
        .xray .site-head { row-gap: var(--space-5); padding-block-end: var(--space-4); }
        .xray .body { gap: var(--space-4); padding-block-start: var(--space-5); }
        .xray.page { gap: var(--space-5); }

        .tree { padding: var(--space-4); display: grid; gap: var(--space-4); background: var(--surface-2); border-radius: var(--radius-3); }
        .tree h3 { font: var(--text-label); color: var(--ink-muted); }
        .tree section { display: grid; gap: var(--space-2); }
        .tree .hd { display: flex; justify-content: space-between; align-items: baseline; }
        .tree .n { font: 650 var(--step-1) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .tree .n.zero { color: var(--danger); }
        .tree li { display: flex; gap: var(--space-2); align-items: baseline; font-size: var(--step--1); }
        .tree li b { flex: none; min-inline-size: 84px; padding: 1px 6px; border-radius: 4px; background: var(--accent-soft); color: var(--accent-ink);
                     font: 600 11px / 1.5 var(--font-mono); text-align: center; }
        .tree li.none { color: var(--ink-faint); font-style: italic; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="wrap">
        <div class="page surface" aria-hidden="true" inert></div>
        <aside class="tree" aria-label="What assistive technology finds">
          <h3>What a screen reader finds on this mock page</h3>
          <section data-k="landmarks"><div class="hd"><span>Landmarks</span><span class="n"></span></div><ul></ul></section>
          <section data-k="headings"><div class="hd"><span>Headings</span><span class="n"></span></div><ul></ul></section>
          <section data-k="controls"><div class="hd"><span>Tab stops</span><span class="n"></span></div><ul></ul></section>
        </aside>
      </div>
      <p class="caption"></p>`;
    const pageEl = stage.querySelector('.page');
    const caption = stage.querySelector('.caption');
    const sec = (k) => stage.querySelector(`[data-k="${k}"]`);
    // The mock is aria-hidden and inert: a real <main> and <h1> in it would otherwise join the app's own landmarks and
    // headings. The aside lists what a screen reader would find on it, read from the real DOM.

    const fill = (k, items) => {
      const s = sec(k);
      s.querySelector('.n').textContent = items.length;
      s.querySelector('.n').classList.toggle('zero', items.length === 0);
      s.querySelector('ul').innerHTML = items.length
        ? items.map(([role, name]) => `<li><b>${role}</b><span>${name}</span></li>`).join('')
        : '<li class="none">None found</li>';
    };

    let built = null;
    return (s) => {
      const sem = s.markup === 'semantic';
      if (built !== s.markup) {
        pageEl.innerHTML = page(sem);
        for (const el of pageEl.querySelectorAll('.x')) el.dataset.tag = el.tagName.toLowerCase();
        built = s.markup;
      }
      pageEl.classList.toggle('xray', s.xray);
      // Read the real DOM, the way the browser builds the accessibility tree.
      const landmarks = [...pageEl.querySelectorAll('header, nav, main, footer')].map((el) => [LANDMARK[el.tagName], el.tagName.toLowerCase()]);
      const headings = [...pageEl.querySelectorAll('h1, h2, h3')].map((el) => [el.tagName.toLowerCase(), el.textContent]);
      const controls = [...pageEl.querySelectorAll('a[href], button')].map((el) => [el.tagName === 'A' ? 'link' : 'button', el.textContent]);
      fill('landmarks', landmarks);
      fill('headings', headings);
      fill('controls', controls);
      caption.textContent = sem
        ? `Same pixels. ${landmarks.length} landmarks, ${headings.length} heading and ${controls.length} tab stops, all for free from choosing the right tags.`
        : 'Same pixels, zero structure. A screen reader hears one long run of text, and Tab skips the “button” entirely.';
    };
  },
});
