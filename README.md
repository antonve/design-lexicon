# Design Lexicon

170 UI/UX design terms, each explained with a visual you can play with. Browse the index, follow the guided
path (progress and "internalized" check-offs live in your browser), or test yourself in random mode.

Live: https://antonve.github.io/design-lexicon/

## Run

No build step and no dependencies.

```sh
python3 -m http.server 4173   # then open http://127.0.0.1:4173
```

## Check

```sh
node check/check.mjs              # every term: static rules + headless-Chromium runtime checks + contact sheets
node check/check.mjs layout       # one chapter
node check/check.mjs --static     # fast, Node only
node check/check.mjs --complete   # release gate: also fails on catalog terms without a file
```

Artifacts land in `check/out/` (report.json and light/dark × 360/1024 contact sheets). It needs Node 24 and a `chromium` binary.

## Layout

- `app/`: the shell. `catalog.js` is the single list of terms and the learning order. `host.js` is the sandbox (shadow roots, kit, controls). Views and progress live here too.
- `kit/`: the content contract (`term.d.ts`) and the shared demo stylesheet.
- `terms/<slug>.js`: one module per term (copy, thumbnail, demo).
- `check/`: the zero-dependency checker.
- `docs/DESIGN.md`: the architecture and why. `docs/CONTENT.md`: the voice and demo guidelines. `BRIEF.md`: the content-agent brief template.
