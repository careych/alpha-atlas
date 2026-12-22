# Progress

Last updated: 2026-12-22

## Status

- Done: engine (`site/app.js`, `site/app.css`, `src/shell.html`), build + validation (`scripts/build.mjs`), Python checker (`npm run check:py`).
- Done: 43 lessons in both languages (~62,000 words), 218 glossary entries, 6 labs, 55 sources with links checked on 2026-12-22.
- A private hosted copy with per-user cloud sync exists; its link and publish steps are kept outside the repo (local `docs/PUBLISH.md`, Obsidian note).

## Evidence (2026-12-22)

- `npm run build`: OK, no errors (one warning: glossary term `short-selling` not used in a lesson).
- `npm run check:py`: 44/44 Python blocks run; numbers quoted in lesson text were compared with real outputs and corrected where they differed.
- Headless Chrome (CDP script): right-click menu on terms, formulas and code operators; term and formula drawers; quiz; accent-insensitive search; selection pill on a 390 px viewport; no horizontal overflow; no console errors; light and dark themes.
- Hosted copy storage: wrote the per-user state document (daily-lesson chat link preference) and read it back.

## Lesson plan (ids are URL hashes; labs reference some of them)

| # | id | topic | status |
| --- | --- | --- | --- |
| 1.1 | py-research-setup | uv, Jupyter, research project layout, vectorized thinking | done |
| 1.2 | py-numpy | arrays, axis, broadcasting, NaN | done |
| 1.3 | py-pandas-panel | date × stock panels, shift, rolling, alignment | done |
| 1.4 | py-cross-section | rank, zscore, group demean in pandas (= BRAIN operators) | done |
| 1.5 | py-mini-backtest | weights → PnL → turnover → Sharpe; a mini BRAIN | done |
| 2.1 | math-vectors | vectors, dot product, norm, cosine | done |
| 2.2 | math-matrices | matrices, inverse, eigen, covariance matrix | done |
| 2.3 | math-calculus | derivative, gradient, chain rule, gradient descent | done |
| 2.4 | stats-variance-covariance | mean, variance, std, covariance | done |
| 2.5 | stats-correlation | Pearson, Spearman, IC bridge (lab correlation) | done |
| 2.6 | prob-distributions | random variables, normal, fat tails, LLN, CLT | done |
| 2.7 | stats-inference | SE, CI, tests, t-stat, p-value, multiple testing | done |
| 3.1 | ml-supervised | framework, loss, splits, generalization | done |
| 3.2 | ml-linear-regression | OLS, R², cross-sectional regression | done |
| 3.3 | ml-regularization | bias–variance, ridge, lasso (lab overfit) | done |
| 3.4 | ml-classification | logistic regression, log loss, metrics | done |
| 3.5 | ml-trees-ensembles | trees, random forest, boosting | done |
| 3.6 | ml-cross-validation | k-fold, leakage, time-series CV | done |
| 4.1 | ts-returns | simple vs log returns, annualization | done |
| 4.2 | ts-stationarity | stationarity, random walk, ADF (lab stationarity) | done |
| 4.3 | ts-autocorrelation | ACF, AR(1), reversal vs momentum | done |
| 4.4 | ts-volatility | rolling/EWMA vol, clustering, GARCH | done |
| 4.5 | ts-biases | look-ahead, survivorship, point-in-time, snooping | done |
| 5.1 | fin-price-volume | OHLCV, VWAP, adjustments, cap, ADV, universe | done |
| 5.2 | fin-fundamentals | statements, ratios, reporting lag | done |
| 5.3 | fin-cross-section | cross-sectional stats, winsorize, rank vs z | done |
| 5.4 | fin-factor-models | CAPM, beta, Fama–French, residuals | done |
| 5.5 | fin-brain-data | BRAIN data fields and how to read them | done |
| 6.1 | alpha-what-is | definition, weights, long–short, delay | done |
| 6.2 | alpha-simulation-settings | region, universe, delay, decay, neutralization, truncation | done |
| 6.3 | alpha-fast-expressions | operator families, writing expressions | done |
| 6.4 | alpha-ideas | hypotheses → expressions, 101 Alphas examples | done |
| 6.5 | alpha-research-workflow | workflow, checklist, logging trials | done |
| 7.1 | aml-feature-engineering | features, normalization, targets | done |
| 7.2 | aml-cross-sectional-models | panel ML, LightGBM-style, Qlib Alpha158 | done |
| 7.3 | aml-purged-cv | purging, embargo, walk-forward | done |
| 7.4 | aml-pca-factors | PCA, statistical factors, residuals | done |
| 7.5 | aml-alpha-mining | GP / search, data-mining risk | done |
| 8.1 | eval-performance-metrics | Sharpe, returns, turnover, drawdown, margin, fitness (lab fitness) | done |
| 8.2 | eval-ic-analysis | IC, ICIR, decay, quantiles, Fundamental Law (lab ic) | done |
| 8.3 | eval-robustness | multiple testing, DSR, PBO, OOS, sub-universe | done |
| 8.4 | eval-turnover-decay | costs, decay, trade_when (lab decay) | done |
| 8.5 | eval-portfolio | combining alphas, mean–variance, SuperAlpha | done |

## Not done / open

- BRAIN Learn needs a login, so BRAIN-specific facts (operator signatures, default settings, submission thresholds, Fitness) are flagged `[!warn]` in lessons and still need checking against BRAIN Learn.
- Done: public repo https://github.com/careych/alpha-atlas; GitHub Pages serves the `gh-pages` branch at https://careych.github.io/alpha-atlas/ (update with `git subtree push --prefix site origin gh-pages`).
- Real browser right-click and touch long-press on an actual phone were not tested; only headless Chrome with synthetic events.

## Next step

Open the hosted copy, mark lesson 1.1 as learned, and confirm the sync dot turns teal (cloud). Then paste the next daily lesson into the Journal.
