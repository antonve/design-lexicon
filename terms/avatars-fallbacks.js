import { term, range, choice } from '../kit/term.js';

// Illustrated "photos" (inline: no network). skin/hair are lightness+chroma+hue triples.
const PEOPLE = [
  { name: 'Ana Ruiz', role: 'Design lead', bg: 200, skin: '72% 0.08 55', hair: '30% 0.05 40', style: 'long' },
  { name: 'Ben Okafor', role: 'Engineer', bg: 95, skin: '48% 0.07 45', hair: '22% 0.02 40', style: 'short' },
  { name: 'Chloé Martin', role: 'Product', bg: 330, skin: '82% 0.05 60', hair: '62% 0.12 60', style: 'bob' },
  { name: 'Dev Patel', role: 'Engineer', bg: 260, skin: '60% 0.08 55', hair: '20% 0.02 30', style: 'short' },
  { name: 'Eun-ji Park', role: 'Research', bg: 150, skin: '80% 0.06 70', hair: '18% 0.01 270', style: 'bob' },
  { name: '', email: 'sam@studio.co', role: 'Invited, no profile' },
];
const FAIL_ORDER = [1, 3, 0, 4, 2];
const HAIR = {
  long: 'M9 21c0-8 4-13 11-13s11 5 11 13v12H9z',
  short: 'M11 17c0-6 4-9 9-9s9 3 9 9c-2-3-6-4-9-4s-7 1-9 4z',
  bob: 'M10 22c-1-9 3-14 10-14s11 5 10 14c-2 0-3-6-10-8-7 2-8 8-10 8z',
};
const hueOf = (name) => [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 7);
const initials = (name) => name.split(/[\s-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const photo = (p) => `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" style="fill: light-dark(oklch(86% 0.06 ${p.bg}), oklch(44% 0.07 ${p.bg}))"/>
  ${p.style === 'long' ? `<path d="${HAIR.long}" style="fill: oklch(${p.hair})"/>` : ''}
  <path d="M6 42c1-9 7-13 14-13s13 4 14 13z" style="fill: light-dark(oklch(58% 0.11 ${(p.bg + 160) % 360}), oklch(64% 0.1 ${(p.bg + 160) % 360}))"/>
  <circle cx="20" cy="19" r="8" style="fill: oklch(${p.skin})"/>
  <path d="${HAIR[p.style === 'long' ? 'short' : p.style]}" style="fill: oklch(${p.hair})"/></svg>`;
const SILHOUETTE = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="7" fill="currentColor"/><path d="M7 38c1-8 6-12 13-12s12 4 13 12z" fill="currentColor"/></svg>';
const BROKEN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h12v7l-3-2-3 3-2-1-4 3z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="m2 14 4-3 2 1M10 12l4 2" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

export default term({
  hook: 'Every avatar needs a plan B: photo, then initials, then a silhouette, never a broken image',
  explain: [
    'An avatar is a small picture that stands for a person. Photos fail all the time: the user never uploaded one, the URL expired, the network is slow. A fallback chain decides what shows instead: first the photo, then the person\'s initials, then a generic silhouette when there is not even a name.',
    'Good initials get a background colour derived from the name (a hash), so Ben is always the same colour on every screen. The eye learns it, and people stay recognisable without a photo.',
  ],
  why: 'In Slack, Google Workspace or GitHub most avatars you see are fallbacks. A broken-image icon in a 40px circle makes the whole product look broken; grey initials for everyone make a team list hard to scan.',
  rules: [
    'Chain them: photo → initials → silhouette, decided before the image even finishes loading.',
    'Use 1–2 initials and pick the colour by hashing the name, so it never changes.',
    'Keep every fallback the same size and shape as the photo, so nothing shifts when it loads.',
    'Stack groups with a 2px ring in the surface colour, and end long stacks with "+N".',
  ],
  related: ['empty-states', 'image-aspect-ratios-placeholders', 'layout-shift-cls', 'alt-text', 'error-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .a, .b, .c { transition: transform .4s var(--ease-out); }
      :host(:hover) .a { transform: translateX(-8px); } :host(:hover) .c { transform: translateX(8px); }
    </style>
    <g class="c"><circle class="fill-surface" cx="112" cy="50" r="27"/><circle class="fill-muted" cx="112" cy="50" r="24"/>
      <circle class="fill-surface" cx="112" cy="44" r="8"/><path class="fill-surface" d="M98 66c1-8 7-11 14-11s13 3 14 11a24 24 0 0 1-28 0z"/></g>
    <g class="a"><circle class="fill-surface" cx="48" cy="50" r="27"/><circle class="fill-accent-soft" cx="48" cy="50" r="24"/>
      <circle class="fill-ink" cx="48" cy="45" r="8" opacity=".75"/><path class="fill-ink" d="M34 66c1-8 7-11 14-11s13 3 14 11a24 24 0 0 1-28 0z" opacity=".5"/></g>
    <g class="b"><circle class="fill-surface" cx="80" cy="50" r="27"/><circle class="fill-accent" cx="80" cy="50" r="24"/>
      <path d="M67 58l5.5-16 5.5 16M69.5 52.5h6M83 58V42h5.5a4 4 0 0 1 0 8H83m5 0 5 8" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--on-accent)"/></g>
  </svg>`,
  thumbAlt: 'Three overlapping circles: a portrait, a solid circle with two letters, and a plain grey silhouette',

  controls: {
    failed: range({ label: 'Failed photos', min: 0, max: 5, value: 2, unit: ' of 5' }),
    mode: choice({ label: 'Fallback', options: { none: 'None', grey: 'Grey', colour: 'Coloured' }, value: 'colour' }),
  },

  spot: {
    scene: 'The member list of a team project',
    broken: { mode: 'none', failed: 3 },
    answer: 'When a photo fails there is no plan B, so the list shows broken-image icons and clipped alt text. Fall back to coloured initials, then a silhouette, at the same size.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 520px; margin-inline: auto; overflow: clip; }
        .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .head b { font: 600 var(--step-1)/1.2 var(--font-display); }
        .group { display: flex; align-items: center; }
        .group > * { margin-inline-start: -8px; box-shadow: 0 0 0 2px var(--surface); }
        .group .more { display: grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: 99px; background: var(--surface-2); font: 700 11px/1 var(--font-ui); color: var(--ink-muted); }
        ul { list-style: none; margin: 0; padding: var(--space-2) 0; }
        li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-4); }
        li .who { flex: 1; min-inline-size: 0; line-height: 1.3; }
        li .who b { display: block; font-weight: 600; font-size: var(--step--1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        li .who small { color: var(--ink-muted); font-size: var(--step--2); }
        .layer { flex: none; font: 600 var(--step--2)/1 var(--font-mono); padding: 4px 6px; border-radius: var(--radius-1); background: var(--surface-2); color: var(--ink-muted); }
        .layer.photo { color: var(--success); } .layer.broken { color: var(--danger); }
        .av { position: relative; flex: none; inline-size: var(--s); block-size: var(--s); border-radius: 99px; overflow: hidden; display: grid; place-items: center;
              font: 650 calc(var(--s) * .38)/1 var(--font-ui); letter-spacing: .02em; }
        .av svg { inline-size: 100%; block-size: 100%; }
        .av.ini { background: var(--block); color: var(--ink-muted); }
        .av.col { background: light-dark(oklch(88% 0.07 var(--hh)), oklch(40% 0.09 var(--hh))); color: light-dark(oklch(38% 0.12 var(--hh)), oklch(92% 0.06 var(--hh))); }
        .av.sil { background: var(--surface-2); color: var(--ink-faint); box-shadow: inset 0 0 0 1px var(--line); }
        .av.sil svg { inline-size: 100%; translate: 0 8%; }
        .av.broken { border-radius: 2px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); display: block; padding: 3px; overflow: hidden;
                     font: 400 10px/1.2 var(--font-ui); color: var(--ink-muted); text-align: start; letter-spacing: 0; }
        .av.broken svg { inline-size: 14px; block-size: 14px; float: inline-start; margin-inline-end: 2px; }
        .chain { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--line); background: var(--surface-2); font-size: var(--step--1); }
        .chain span { font-variant-numeric: tabular-nums; }
        .chain b { font-weight: 700; }
        .chain i { color: var(--ink-faint); font-style: normal; }
        .quiz .layer, .quiz .chain { display: none; }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
      </style>
      <div class="card surface">
        <div class="head"><b>Project Atlas</b><div class="group"></div></div>
        <ul></ul>
        <div class="chain"></div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const list = $('ul'), group = $('.group'), chain = $('.chain'), caption = $('.caption');
    $('.card').classList.toggle('quiz', kit.quiz); // the layer labels would name the answer

    const avatar = (p, failed, mode, size) => {
      const label = p.name || p.email;
      if (p.name && !failed) return { layer: 'photo', html: `<span class="av" style="--s:${size}px" role="img" aria-label="${label}">${photo(p)}</span>` };
      if (mode === 'none') return { layer: 'broken', html: `<span class="av broken" style="--s:${size}px" role="img" aria-label="${label}">${BROKEN}${p.name || 'User'} profile photo</span>` };
      if (!p.name) return { layer: 'silhouette', html: `<span class="av sil" style="--s:${size}px" role="img" aria-label="${label}">${SILHOUETTE}</span>` };
      const cls = mode === 'grey' ? 'ini' : 'col';
      return { layer: 'initials', html: `<span class="av ${cls}" style="--s:${size}px;--hh:${hueOf(p.name)}" role="img" aria-label="${label}">${initials(p.name)}</span>` };
    };

    return (s) => {
      const failedSet = new Set(FAIL_ORDER.slice(0, s.failed));
      const all = PEOPLE.map((p, i) => ({ p, a: avatar(p, failedSet.has(i), s.mode, 40) }));
      list.innerHTML = all.map(({ p, a }) => `<li>${a.html}<span class="who"><b>${p.name || p.email}</b><small>${p.role}</small></span><span class="layer ${a.layer}">${a.layer}</span></li>`).join('');
      group.innerHTML = PEOPLE.slice(0, 4).map((p, i) => avatar(p, failedSet.has(i), s.mode, 32).html).join('') + '<span class="more" role="img" aria-label="2 more people">+2</span>';
      const n = (l) => all.filter((x) => x.a.layer === l).length;
      chain.innerHTML = s.mode === 'none'
        ? `<span><b>${n('photo')}</b> photo</span><i>›</i><span class="bad"><b>${n('broken')}</b> broken</span>`
        : `<span><b>${n('photo')}</b> photo</span><i>›</i><span><b>${n('initials')}</b> initials</span><i>›</i><span><b>${n('silhouette')}</b> silhouette</span>`;
      const first = PEOPLE[FAIL_ORDER[0]];
      caption.textContent = s.mode === 'none'
        ? `No plan B: ${s.failed + 1} broken image${s.failed ? 's' : ''} with clipped alt text. The product looks broken, even though only the photos are.`
        : s.failed === 0 ? 'Every photo loaded. Only Sam, who has no name on file, falls through to the silhouette. Now break a few photos.'
          : s.mode === 'grey' ? `${s.failed} of 5 photos failed. Grey initials are tidy, but everyone blends into one grey crowd.`
            : `${s.failed} of 5 photos failed. Each gets initials on a colour hashed from the name: ${first.name.split(' ')[0]} is hue ${hueOf(first.name)}, today and every day.`;
    };
  },
});
