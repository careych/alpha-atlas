# Alpha Atlas

Bilingual (Vietnamese / English) study site for the road to WorldQuant BRAIN alpha research:
Python → math → machine learning → time series → financial data → alpha generation → advanced ML → evaluation and portfolio construction.
It follows the same 8-phase roadmap as the daily-lesson chat and is meant to be used next to it.

## Features

- 8 modules of lessons, each with core idea, intuition, math, runnable Python, BRAIN connection, pitfalls, quiz and further reading.
- Right-click any word or formula for an explanation drawer (glossary entry, symbol-by-symbol formula breakdown, related lessons, external look-ups, a ready-to-paste question for an AI assistant). Select text and press `E` or the Explain pill on touch screens.
- Glossary of 200+ terms and formulas, interactive labs (correlation, IC and breadth, overfitting, stationarity, decay and turnover, Fitness), spaced-review flashcards, a journal for pasting each day's lesson, a source library with checked links.
- Progress, quiz scores, cards and journal are stored in the browser (localStorage). An optional host adapter (`window.AtlasHost`) can mirror them to per-user cloud storage.

## Run

```bash
npm install            # dev only: katex + marked for the build-time checks
npm run build          # validates content/ and writes site/data/content.js + site/index.html
npm run serve          # http://127.0.0.1:8774/
npm run check:py       # runs every python block in the lessons (needs uv)
```

Opening `site/index.html` directly also works; double-click `Open Alpha Atlas.command` to serve it locally.

## Layout

- `content/` lessons, glossary, modules, library (see `docs/AUTHORING.md`)
- `src/shell.html` page markup
- `site/` the static site (app.js, app.css, vendored KaTeX, marked, highlight.js)
- `scripts/` build and Python-block checker

## Deploy to GitHub Pages

The site is static and already built in `site/` (including `site/data/content.js`). Pages serves the `gh-pages` branch:

```bash
npm run build && git add -A && git commit -m "Update content"
git push origin main
git subtree push --prefix site origin gh-pages
```

## Third-party code

Vendored in `site/vendor/`, unmodified: [KaTeX](https://github.com/KaTeX/KaTeX) 0.16.21 (MIT), [marked](https://github.com/markedjs/marked) 15.0.6 (MIT), [highlight.js](https://github.com/highlightjs/highlight.js) 11.11.1 (BSD-3-Clause). Fonts load from Google Fonts: Be Vietnam Pro, Fraunces, JetBrains Mono (SIL Open Font License).

## Notes

Not affiliated with WorldQuant. BRAIN-specific settings, thresholds and operator signatures come from public and community sources and are flagged for checking in BRAIN Learn. Not investment advice.
