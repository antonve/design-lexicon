# Design Lexicon — content guide

Every term teaches one idea in under a minute and leaves one image in the reader's head.
The demo is the lesson; the copy only labels what the reader just saw.

## Voice
- Plain, confident, a little playful. Write for a smart developer who has never studied design.
- Second person, present tense, sentence case. No jargon without a gloss. No "simply", "just", "obviously".
- Concrete over abstract: name pixels, ratios, milliseconds, real products' patterns (never copy their branding).
- British English throughout (colour, behaviour, recognise, centre). CSS and code keep their own spelling (`color`, `center`).

## Fields (hard limits)
- **hook** — the memorable one-liner, ≤ 90 characters. A metaphor, contrast, or rule people repeat. E.g. *"Spacing is a sentence: related things whisper, unrelated things shout."*
- **what** — 1–2 sentences, ≤ 240 chars. What the term means.
- **why** — 1–2 sentences, ≤ 240 chars (the checker enforces it). What breaks without it / when to reach for it.
- **rules** — 2–3 rules of thumb, each ≤ 90 chars, actionable, with numbers where they exist ("Body text: 45–75 characters per line").
- **related** — 1–4 ids of other terms (any category) that a learner should visit next.
- **quiz distractors** come from the category automatically — don't write them.

## The demo (the main event)
Each demo must make the reader *feel* the difference. Pick the pattern that fits:
1. **Knob** — a slider/segmented control that sweeps the concept from bad → good (line length, leading, tracking, density, easing, duration).
2. **Before / after** — the same UI rendered wrong and right side by side with ✕ / ✓ labels (alignment, optical alignment, hierarchy, button labels).
3. **Toggle the principle** — one switch turns the concept on/off in a realistic mini UI (skeletons, optimistic UI, sticky header, focus rings).
4. **Try it** — a working mini-component the reader operates (combobox, command palette, drag and drop, undo toast, input mask).
5. **Measure** — live numbers next to the visual (contrast ratio, target size in px, characters per line, ms of delay).

Rules:
- Show a *realistic* mini interface (cards, forms, lists, a tiny app), not abstract boxes, whenever the concept lives in real UI.
- One idea per demo. A caption under the stage may say what to try ("Drag the slider until the paragraph feels calm").
- Default state should already be interesting; motion demos should replay on demand (a ▶ Replay button), not loop forever.
- Respect reduced motion for ambient motion; motion demos may still play when the reader presses Replay.
- Everything works with keyboard; controls have visible labels.
- Use the shared theme tokens so the demo looks right in light **and** dark mode. Never hard-code white/black backgrounds except when the concept requires it (e.g. contrast demo), then make it explicit.

## The thumbnail
- A static, glanceable mini illustration of the *concept* (not a shrunken screenshot of the demo controls).
- Must not contain the term's name as text (the random quiz shows thumbnails and asks for the name).
- Bold, simple shapes using the category accent; reads at ~300×200 px and in dark mode.
- No interactivity, no JS, no network images. Subtle CSS animation allowed only under `prefers-reduced-motion: no-preference`.

## Memorability devices (use at least one per term)
- A contrast pair the eye can't unsee (✕ vs ✓).
- A number to remember (8, 44, 4.5:1, 45–75, 100 ms, 400 ms).
- A metaphor in the hook.
- A real-world sighting in **why** ("That's why every checkout has a progress bar").

## Spot the problem (optional `spot`)
- **scene** — ≤ 80 chars, a concrete situation ("A checkout form on a phone"). Must not contain the title.
- **answer** — ≤ 220 chars: what is wrong and what fixes it.
- In quiz mode the controls and `.caption` are hidden. Nothing else visible in the broken stage may name the answer
  (the checker mounts it and fails on the title or its distinctive words; rule in `check/giveaway.js`).
