# Authoring guide

Everything the site shows comes from `content/`. Run `npm run build` after any change; it validates the content and regenerates `site/data/content.js` and `site/index.html`.

## Files

| Path | What it holds |
| --- | --- |
| `content/config.json` | Site name, KaTeX macros, route names |
| `content/modules.json` | The 8 roadmap modules (bilingual titles and summaries) |
| `content/lessons/<module>/<NN>-<slug>.md` | One lesson, both languages |
| `content/glossary/<category>.md` | Glossary entries, both languages |
| `content/library.json` | Verified external sources |
| `src/shell.html` | Page markup; `<!-- @BODY -->` splits head from body |
| `site/app.css`, `site/app.js` | Styles and app logic (no build step) |

## Lesson file

```
---
id: stats-correlation          # unique, ASCII letters/digits/hyphens; also the URL hash
module: m2
order: 5
minutes: 25
terms: pearson-correlation, spearman-correlation   # glossary ids; added to review deck on completion
labs: correlation                                   # optional
vi.title: ...
en.title: ...
vi.summary: ...
en.summary: ...
---
::: vi
## 1. Bản chất
...
::: en
## 1. Core idea
...
```

Section order used by every lesson (mirrors the daily-lesson format):
Core idea → How it works → Mathematics → Python → BRAIN connection → Pitfalls → Quiz → Further reading.

## Markdown extensions

- Inline math `$...$` (opening `$` followed by non-space, closing `$` preceded by non-space and not followed by a digit). Write money as `USD 2,000`, not with `$`.
- Display math `$$...$$` on its own lines. Tag a formula so right-click opens its explanation: `$$[[f-pearson]] r = ...$$`. The id must exist in the glossary.
- `\(...\)` and `\[...\]` also work (pasted chat text uses them).
- Code fences: `python` (must run standalone with numpy, pandas, scipy, scikit-learn, statsmodels; checked by `npm run check:py`), `brain` (BRAIN fast expression), `text`, `bash`.
- Callouts: a blockquote whose first line is `[!tip]`, `[!warn]`, `[!brain]`, `[!note]` or `[!source]`.
- Links: `[text](#lesson-id)` opens a lesson, `[text](#term-<glossary-id>)` opens the explanation drawer.
- Quiz block:

```quiz
? Question text
- wrong option
+ correct option (exactly one)
- wrong option
> Explanation shown after answering

? Next question
...
```

- Lab block: a fence with language `lab` whose body is the lab name (`correlation`, `ic`, `overfit`, `stationarity`, `decay`, `fitness`).

## Glossary entry

```
## pearson-correlation
cat: stats
aliases: pearson, pearson r, hệ số pearson
related: covariance, spearman-correlation
links: Wikipedia|https://en.wikipedia.org/wiki/Pearson_correlation_coefficient
tex: r_{XY}=\frac{\Cov(X,Y)}{\sigma_X\sigma_Y}
vi.title: Hệ số tương quan Pearson
en.title: Pearson correlation coefficient
vi.short: one sentence
en.short: one sentence
::: vi
body (use ####, never ## inside bodies)
::: en
body
```

Categories: `python`, `math`, `stats`, `ml`, `ts`, `fin`, `brain`, `eval`, `formula`. Formula entries use ids starting with `f-` and explain each symbol.
Titles and the id (hyphens as spaces) are aliases automatically. `links` entries are `Label|https://...` separated by ` ; `.

## Truth rules for content

- Standard math, statistics and ML facts: write them; cite a verified textbook in "Further reading".
- BRAIN-specific settings, thresholds and operator signatures come from secondary sources (BRAIN Learn needs a login). Mark them with a `[!warn]` callout telling the reader to confirm in BRAIN Learn.
- Only URLs listed in `content/library.json` (checked 2026-12-22) or already verified may be linked.
