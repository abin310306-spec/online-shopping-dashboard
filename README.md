# Why do online shoppers leave without buying?

A dashboard built from 12,330 sessions of one online store, covering ten months of one year. Analysis in base R, page in plain HTML, CSS and JavaScript.

**Live dashboard:** https://abin310306-spec.github.io/online-shopping-dashboard/

## Findings

- 15.5% of sessions end in a purchase.
- Returning visitors make up 85.6% of sessions and buy in 13.9% of them. New visitors buy in 24.9%.
- November has 24.3% of sessions and 39.8% of purchases.
- Sessions with a bounce rate over 5% buy 1.3% of the time.

These are associations. The data cannot show what causes a purchase.

## Run it

```
Rscript run_all.R
```

Then open `docs/index.html`. R 4.0 or newer, no packages needed.

## Layout

| Path | Contents |
|---|---|
| `run_all.R` | Runs the two scripts below |
| `scripts/01_clean.R` | Checks and tidies the raw file |
| `scripts/02_analyze.R` | Writes `outputs/summary.md` and `docs/data.js` |
| `data/raw/` | Original dataset |
| `docs/` | The dashboard (GitHub Pages serves this folder) |

## Method notes

- 125 rows are exact copies of another row. I kept them, since two visits can look identical.
- I left out `PageValues` because the store calculates it from transactions.
- There is no data for January or April. February has only 184 sessions.

## Data

Sakar, C. and Kastro, Y. (2018). [Online Shoppers Purchasing Intention Dataset](https://archive.ics.uci.edu/dataset/468/online+shoppers+purchasing+intention+dataset). UCI Machine Learning Repository. Licensed under CC BY 4.0.
