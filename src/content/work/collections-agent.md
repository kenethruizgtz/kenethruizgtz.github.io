---
title: Collections agent, Spanish and German
short: Collections
client: A made-up company billing customers in Spain and Germany
order: 3
repo: agente-cobros-demo
oneLiner: Reads Spanish and German invoices, matches them against the bank statement in code, and drafts payment reminders in the customer's own language. A person sends them.
domain: Finance operations
stack: [Python, Claude API, structured outputs, reconciliation rules, FastAPI]
metrics:
  - { label: Fields read correctly, value: 140/140 }
  - { label: Right payment status, value: 20/20 }
  - { label: Reminders drafted, value: "4" }
  - { label: 20 invoices in parallel, value: 17 s }
iterations:
  - { label: First run, passed: 15, total: 20 }
  - { label: After splitting tax notes from reading doubts, passed: 20, total: 20 }
evalNote: 20 invoices in two languages, with different date and number formats, matched against a bank statement that has partial payments, a payment made twice and a wrong reference.
pipeline:
  - { step: Read ES and DE invoices, owner: model, note: each language formats things differently }
  - { step: Match payments, owner: code, note: "reference and amount, partial, duplicate" }
  - { step: Set the status, owner: code, note: "paid, partial, paid twice, overdue, review" }
  - { step: Draft the reminder, owner: model, note: in the customer's language }
  - { step: Approve and send, owner: human, note: nothing goes out on its own }
run: |
  ant auth login                    # or export ANTHROPIC_API_KEY
  uv run pytest -q                  # matching rules against the right answers, offline
  uv run python -m evals.ejecutar   # full run with Claude
  uv run uvicorn app:app --port 8767
files:
  - { path: agente/cobros.py, line: 91, note: "Matches each invoice to bank movements: exact, partial, twice, or not at all" }
  - { path: agente/cobros.py, line: 134, note: "Checks the extracted numbers add up before anything is matched" }
  - { path: tests/test_conciliacion.py, note: "Matching rules tested without calling the model" }
---

## What I decided

Claude does the parts that are hard to program: reading PDFs that all look different, noticing tax issues, writing a polite reminder in German. Code does the parts that must be exact: net plus VAT equals total, matching references and amounts, spotting partial and duplicate payments. If a payment has the exact amount but the wrong reference, it isn't marked as paid until a person confirms it.

## What went wrong first

15 of 20. On five German invoices the model pointed out something true. My test invoices mixed a service (maintenance) with the legal note for an intra-EU supply of *goods*. That warning landed in the "reading doubts" field, which blocks matching. I made two changes. Tax observations now get their own field, which is shown but doesn't block. And I fixed the invoices to use reverse charge, which is what they should have said.

## What's missing

It only knows one bank statement format. Reminders are drafts on purpose.
