---
title: Outbound program that can't invent facts
order: 8
repo: outbound-sanitario-demo
oneLiner: Scores 60 accounts by expected value, writes first-touch emails from each account's own signal, and blocks any email containing a number that isn't in the record.
domain: Go-to-market
stack: [Python, Claude API, Claude Code, structured outputs]
metrics:
  - { label: Accounts scored, value: "60" }
  - { label: Expected pipeline in top 15, value: 58 % }
  - { label: Emails passing checks first try, value: 15 / 15 }
  - { label: Average length, value: 63 words }
iterations:
  - { label: Run 2 — first-try passes, passed: 2, total: 15 }
  - { label: Call length declared as a parameter, passed: 15, total: 15 }
evalNote: Every email is checked in code — each number must exist in the account record, under 90 words, exactly one question. A failing email goes back once with the reason; if it fails again it is blocked.
pipeline:
  - { step: Score accounts, owner: code, note: "p(reply) × contract size = EV" }
  - { step: Write first touch, owner: model, note: "< 70 words, opens with their signal" }
  - { step: Fact check, owner: code, note: every number must be in the record }
  - { step: Retry once, owner: model, note: with the failing reason }
  - { step: Attribution sheet, owner: human, note: "replied / meeting / opportunity" }
---

## What failed first

Run 1 blocked one email — but my checker was wrong: the "3" in "in the last 3 months" was in the record, only inside the signal's text. Run 2 passed just 2 of 15 on the first try: thirteen emails asked for "15 minutes", and 15 isn't in any account record. That isn't an invented fact; it's the program's own ask. Declaring the call length as a parameter took first-try passes to 15/15 and halved the tokens spent on retries.

## Known limits

The number check doesn't see numbers written as words, and can't catch a wrong inference without a number. A second reviewer pass would be the real fix.
