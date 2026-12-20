---
title: Outbound emails that can't make things up
short: Outbound sales
client: Made-up dental clinic groups across Spain
order: 8
repo: outbound-sanitario-demo
oneLiner: Ranks 60 accounts by expected value, writes each a first email that opens with something true about them, and blocks any email that contains a number not found in that account's record.
domain: Go-to-market
stack: [Python, Claude API, Claude Code, structured outputs]
metrics:
  - { label: Accounts scored, value: "60" }
  - { label: Expected pipeline in the top 15, value: 58 % }
  - { label: Emails passing every check first time, value: 15/15 }
  - { label: Average length, value: 63 words }
iterations:
  - { label: Second run, first-try passes, passed: 2, total: 15 }
  - { label: Call length passed in as a parameter, passed: 15, total: 15 }
evalNote: Every email is checked in code. Each number must appear in the account's record, the email must be under 90 words, and it must ask exactly one question. A failing email goes back once with the reason. If it fails again, it's blocked.
pipeline:
  - { step: Score accounts, owner: code, note: "chance of reply × contract size" }
  - { step: Write the first email, owner: model, note: "under 70 words, opens with their signal" }
  - { step: Check the facts, owner: code, note: every number must be in the record }
  - { step: One retry, owner: model, note: with the reason it failed }
  - { step: Attribution sheet, owner: human, note: "replied, meeting, opportunity" }
run: |
  ant auth login                  # or export ANTHROPIC_API_KEY
  uv run python -m datos.cuentas  # 60 made-up accounts
  uv run pytest -q                # scoring and checks, no network
  uv run python -m evals.ejecutar # scores, writes 15 emails, fills the attribution sheet
files:
  - { path: agente/programa.py, line: 61, note: "Expected value: chance of a reply times contract size" }
  - { path: agente/programa.py, line: 74, note: "The check that blocks any number not in the account's record" }
  - { path: evals/ejecutar.py, note: "Runs the whole program and writes the attribution sheet" }
---

## What went wrong first

The first run blocked one email, and the checker was the one at fault. The "3" in "in the last 3 months" was in the record, just inside the text of the signal, where my check didn't look. The second run passed only 2 of 15 on the first try. Thirteen emails asked for "15 minutes", and 15 isn't in any account's record. That's not an invented fact, it's the program's own request. Once the call length went in as a parameter, first-try passes went to 15/15 and the tokens spent on retries halved.

## Known limits

The number check doesn't catch numbers written as words, and it can't catch a wrong conclusion that has no number in it. A second review pass would be the real fix.
