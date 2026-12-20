# kenethruizgtz.github.io

Source for **[kenethruizgtz.github.io](https://kenethruizgtz.github.io)** — case studies of the LLM agents I build, with every eval case and transcript browsable.

[![Deploy](https://github.com/kenethruizgtz/kenethruizgtz.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/kenethruizgtz/kenethruizgtz.github.io/actions/workflows/deploy.yml)
[![Sync eval results](https://github.com/kenethruizgtz/kenethruizgtz.github.io/actions/workflows/sync-evals.yml/badge.svg)](https://github.com/kenethruizgtz/kenethruizgtz.github.io/actions/workflows/sync-evals.yml)

## How the numbers get here

No number on the site is typed in by hand.

```
agent repo                      this repo                         site
resultados/*.json  ──fetch──▶  scripts/sync-evals.mjs  ──▶  src/data/evals/<slug>.json  ──▶  /work/<slug>/#evals
(written by the eval suite)     normalises 8 result shapes
```

`sync-evals.yml` runs weekly and commits only when a project's results changed. Case-study prose lives in `src/content/work/*.md`; the first-run → final iterations there come from each repo's README.

## Stack

Astro (static, zero client JS), content collections with a Zod schema, Instrument Serif / Inter / JetBrains Mono, deployed with GitHub Actions to Pages.

```bash
npm install
npm run dev        # http://localhost:4321
node scripts/sync-evals.mjs
```
