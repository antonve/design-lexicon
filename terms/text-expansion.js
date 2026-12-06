import { term, choice, toggle } from '../kit/term.js';

const STR = {
  en: { title: 'Delete 3 files?', cancel: 'Cancel', del: 'Delete', notif: 'Notifications', save: 'Save changes', tabs: ['Home', 'Search', 'Library', 'Settings'] },
  de: { title: '3 Dateien löschen?', cancel: 'Abbrechen', del: 'Löschen', notif: 'Benachrichtigungen', save: 'Änderungen speichern', tabs: ['Startseite', 'Suche', 'Bibliothek', 'Einstellungen'] },
  ja: { title: '3 個のファイルを削除しますか?', cancel: 'キャンセル', del: '削除', notif: '通知', save: '変更を保存', tabs: ['ホーム', '検索', 'ライブラリ', '設定'] },
};
// Pseudo-localisation: accent every letter and pad by ~40%, so overflow shows up before any translator is involved.
const ACC = { a: 'å', e: 'é', i: 'î', o: 'ö', u: 'û', c: 'ç', n: 'ñ', s: 'š', y: 'ý', A: 'Å', E: 'É', I: 'Î', O: 'Ö', U: 'Û', S: 'Š', D: 'Ð', L: 'Ļ', H: 'Ĥ', C: 'Ç' };
const pseudo = (s) => `[${[...s].map((c) => ACC[c] ?? c).join('')} ${'·'.repeat(Math.ceil(s.length * 0.4))}]`;
STR.pseudo = Object.fromEntries(Object.entries(STR.en).map(([k, v]) => [k, Array.isArray(v) ? v.map(pseudo) : pseudo(v)]));
const LANG = { en: 'en', de: 'de', ja: 'ja', pseudo: 'en' };
const NAME = { en: 'English', de: 'German', ja: 'Japanese', pseudo: 'Pseudo-localised text' };
const flat = (o) => [o.title, o.cancel, o.del, o.notif, o.save, ...o.tabs];
const chars = (o) => flat(o).join('').length;

const ICONS = [
  '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  '<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 .8-3.6 14.4-3-.8"/>',
  '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
];

export default term({
  hook: 'Design the button for German, not for English: translations grow by a third or more',
  explain: [
    'Translated text is rarely the same length as the English. German and Finnish run 30–40% longer on average, and short labels grow the most: “Save changes” becomes “Änderungen speichern”, almost twice as long. Chinese and Japanese are shorter in characters but taller and denser.',
    'Fixed-width buttons, tabs and table columns that fit the English perfectly will truncate, overlap or wrap mid-word. Developers catch this early with pseudo-localisation: a fake language that accents every letter and pads every string, so overflow shows up before a single word is translated.',
  ],
  why: 'Truncated labels aren’t cosmetic: “Änderungen s…” is a guess, and a cut-off “Abbrec…” beside “Löschen” is how people delete things by accident. Every app shipped in more than one language meets this.',
  rules: [
    'Leave room for 30–40% growth, and up to 200% for labels under 10 characters.',
    'Size buttons and tabs to their content, with a minimum, never a fixed width.',
    'Let labels wrap to two lines before you truncate them.',
    'Run the UI in pseudo-localisation before translations arrive.',
  ],
  related: ['rtl-localization', 'truncation-line-clamp', 'overflow-long-content-states', 'dynamic-type-text-scaling', 'microcopy'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .grow { transition: inline-size .5s var(--ease-out), width .5s var(--ease-out); }
      :host(:hover) .grow, :host(:focus-within) .grow { width: 92px; }
    </style>
    <rect class="fill-surface stroke-muted" x="20" y="16" width="64" height="22" rx="7" stroke-width="1.5"/>
    <rect class="fill-ink" x="32" y="24.5" width="40" height="5" rx="2.5"/>
    <rect class="fill-surface stroke-muted" x="20" y="60" width="64" height="22" rx="7" stroke-width="1.5"/>
    <rect class="grow fill-accent" x="32" y="68.5" width="76" height="5" rx="2.5"/>
    <path class="stroke-accent" d="M84 56 V86" stroke-width="2" stroke-dasharray="3 3"/>
    <path class="stroke-ink" d="M118 71 h22 m-6 -6 6 6 -6 6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'Two identical buttons: the top label fits; the bottom label runs far past the button’s right edge',

  controls: {
    lang: choice({ label: 'Language', options: { en: 'English', de: 'Deutsch', ja: '日本語', pseudo: 'Pseudo' }, value: 'de' }),
    flex: toggle({ label: 'Flexible layout', value: false }),
  },

  spot: {
    scene: 'A file manager, freshly translated into German',
    broken: { lang: 'de', flex: false },
    fixed: { lang: 'de', flex: true },
    answer: 'The buttons and tabs were sized for English, so the longer German labels end in “…”, even Cancel in a delete dialog. Sizing to content and letting rows wrap leaves room to grow.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); align-items: start; }
        .app { max-inline-size: 340px; inline-size: 100%; justify-self: center; overflow: clip; display: grid; grid-template-columns: minmax(0, 1fr); }
        .body { padding: var(--space-4); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
        .dlg { padding: var(--space-4); border-radius: var(--radius-3); background: var(--surface-2); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }
        .dlg h3 { font: 650 var(--step-1) / 1.25 var(--font-display); }
        .row { display: flex; gap: var(--space-2); justify-content: flex-end; }
        .b { min-block-size: 40px; display: inline-flex; align-items: center; justify-content: center; padding-inline: 12px; border-radius: var(--radius-2);
             font: 600 var(--step--1) / 1.2 var(--font-ui); background: var(--danger); color: var(--surface); }
        .b.q { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .b.p { background: var(--accent); color: var(--on-accent); }
        .set { display: flex; align-items: center; gap: var(--space-3); font-size: var(--step--1); }
        .set span { flex: 1; min-inline-size: 0; }
        .sw { flex: none; inline-size: 40px; block-size: 24px; border-radius: 99px; background: var(--accent); position: relative; }
        .sw::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-end: 3px; inline-size: 18px; block-size: 18px; border-radius: 99px; background: var(--surface-raised); }
        .tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-block-start: 1px solid var(--line); padding: 6px 4px 8px; }
        .tab { display: grid; justify-items: center; gap: 2px; padding: 4px 2px; font: 600 11px / 1.2 var(--font-ui); color: var(--ink-muted); text-align: center; min-inline-size: 0; }
        .tab:first-child { color: var(--accent-ink); }
        .tab svg { inline-size: 20px; block-size: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .tab span { inline-size: 100%; }

        /* Sized for English. */
        .fixed .b { display: inline-block; inline-size: 76px; padding-inline: 8px; line-height: 40px; text-align: center; }
        .fixed .b.p { inline-size: 120px; justify-self: start; }
        .fixed .t, .fixed .b, .fixed .set span, .fixed .tab span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .fixed .t { display: block; }
        /* Sized to content, allowed to wrap. */
        .flex .row { flex-wrap: wrap; }
        .flex .b { flex: 1 0 auto; }
        .flex .b.p { justify-self: stretch; }
        .flex .tab span, .flex .set span, .flex .t { hyphens: auto; overflow-wrap: anywhere; }
        .flex .tabs { grid-template-columns: repeat(4, minmax(0, auto)); justify-content: space-between; gap: 2px; }
        .flex .tab { padding-inline: 4px; }
        .cut { box-shadow: inset 0 -2px 0 var(--danger); }
        .fixed .tab span.cut, .fixed .set span.cut { box-shadow: none; text-decoration: underline wavy var(--danger); text-underline-offset: 3px; }

        .side { display: grid; gap: var(--space-4); align-content: start; }
        .stat { display: grid; gap: 2px; }
        .stat b { font: 650 var(--step-4) / 1 var(--font-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .stat span { font-size: var(--step--1); color: var(--ink-muted); }
        .stat.bad b { color: var(--danger); } .stat.good b { color: var(--success); }
        .cmp { display: grid; gap: 6px; font-size: var(--step--1); }
        .cmp div { display: grid; grid-template-columns: 4.2em 1fr; gap: var(--space-2); align-items: center; }
        .cmp i { block-size: 8px; border-radius: 99px; background: var(--block); transition: inline-size var(--dur-3) var(--ease-out); }
        .cmp .now i { background: var(--accent); }
        .caption { text-align: start; }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="wrap">
        <div class="app surface fixed" aria-hidden="true">
          <div class="body">
            <div class="dlg"><h3><span class="t" data-k="title"></span></h3>
              <div class="row"><span class="b q" data-k="cancel"></span><span class="b" data-k="del"></span></div>
            </div>
            <div class="set"><span data-k="notif"></span><i class="sw"></i></div>
            <span class="b p" data-k="save"></span>
          </div>
          <div class="tabs">${ICONS.map((d, i) => `<span class="tab"><svg viewBox="0 0 24 24">${d}</svg><span data-k="tab${i}"></span></span>`).join('')}</div>
        </div>
        <div class="side"${kit.quiz ? ' hidden' : ''}>
          <div class="stat"><b class="grow-n"></b><span class="grow-l"></span></div>
          <div class="stat cut-s"><b class="cut-n"></b><span>labels cut off</span></div>
          <div class="cmp">
            <div><span>English</span><i class="en"></i></div>
            <div class="now"><span class="nm"></span><i class="xx"></i></div>
          </div>
          <p class="caption" aria-live="polite"></p>
        </div>
      </div>`;
    const app = stage.querySelector('.app');
    const slots = [...stage.querySelectorAll('[data-k]')];
    const growN = stage.querySelector('.grow-n');
    const growL = stage.querySelector('.grow-l');
    const cutN = stage.querySelector('.cut-n');
    const cutS = stage.querySelector('.cut-s');
    const nm = stage.querySelector('.nm');
    const [barEn, barX] = ['.en', '.xx'].map((c) => stage.querySelector(c));
    const caption = stage.querySelector('.caption');

    let last = null;
    // Measured, not assumed: re-run when the width changes or the web fonts arrive, so the count matches what is cut.
    const measure = () => {
      if (!last) return;
      const s = last;
      const cut = slots.filter((el) => el.scrollWidth > el.clientWidth + 1);
      for (const el of slots) el.classList.toggle('cut', cut.includes(el));
      cutN.textContent = String(cut.length);
      cutS.classList.toggle('bad', cut.length > 0);
      cutS.classList.toggle('good', cut.length === 0);
      caption.textContent = cut.length
        ? `${NAME[s.lang]} in a layout sized for English: ${cut.length} ${cut.length === 1 ? 'label ends' : 'labels end'} in “…”${cut.some((el) => ['cancel', 'del'].includes(el.dataset.k)) ? ', including a button in the delete dialog' : ''}.`
        : s.flex
          ? `${NAME[s.lang]} fits: buttons and tabs size to their words, and rows wrap before anything is cut.`
          : s.lang === 'ja'
            ? 'Japanese is shorter in characters, so it fits, this time. The other languages don’t.'
            : 'English fits perfectly, because it’s the language the layout was designed in. Try German.';
    };
    const ro = new ResizeObserver(measure);
    ro.observe(app);
    kit.signal.addEventListener('abort', () => ro.disconnect());
    stage.ownerDocument.fonts?.ready.then(() => { if (!kit.signal.aborted) measure(); });

    return (s) => {
      last = s;
      const str = STR[s.lang];
      app.lang = LANG[s.lang];
      app.classList.toggle('fixed', !s.flex);
      app.classList.toggle('flex', s.flex);
      for (const el of slots) {
        const k = el.dataset.k;
        el.textContent = k.startsWith('tab') ? str.tabs[Number(k.slice(3))] : str[k];
      }
      const pct = Math.round((chars(str) / chars(STR.en) - 1) * 100);
      const max = Math.max(chars(str), chars(STR.en));
      growN.textContent = s.lang === 'en' ? '±0%' : `${pct > 0 ? '+' : '−'}${Math.abs(pct)}%`;
      growL.textContent = s.lang === 'en' ? 'the length every layout was designed for' : `characters compared with English`;
      nm.textContent = s.lang === 'pseudo' ? 'Pseudo' : NAME[s.lang];
      barEn.style.inlineSize = `${(chars(STR.en) / max) * 100}%`;
      barX.style.inlineSize = `${(chars(str) / max) * 100}%`;
      measure();
    };
  },
});
