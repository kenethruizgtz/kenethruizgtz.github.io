---
title: Accounts-payable digital worker
short: Supplier invoices
client: A made-up distributor with POs and goods-received notes
order: 2
repo: digital-worker-facturas
oneLiner: Reads supplier invoices, checks them against the purchase order and what the warehouse actually received, then approves them or sends them to a person with a note. It never approved one it shouldn't have.
domain: Finance operations
stack: [Python, Claude API, PDF extraction, structured outputs, FastAPI]
metrics:
  - { label: Fields read correctly, value: 240/240 }
  - { label: Correct decisions, value: 30/30 }
  - { label: Approved by mistake, value: "0" }
  - { label: 30 invoices in parallel, value: 18 s }
iterations:
  - { label: First run, passed: 21, total: 30 }
  - { label: After fixing my own PDF generator, passed: 30, total: 30 }
evalNote: 30 generated invoices in three layouts. 9 of them carry a planted problem. Price above the contract, more units than were received, no PO, a duplicate, a closed PO, totals that don't add up, a wrong tax ID.
pipeline:
  - { step: Read the invoice, owner: model, note: fields plus anything it wasn't sure of }
  - { step: Sums and duplicates, owner: code, note: "net + VAT = total, same number twice" }
  - { step: Three-way match, owner: code, note: "PO, agreed price, goods received" }
  - { step: Decide, owner: code, note: "approve, review or duplicate" }
  - { step: Note for the reviewer, owner: model, note: what to do about each flag }
  - { step: Review the exceptions, owner: human, note: only what the rules flagged }
run: |
  ant auth login                    # or export ANTHROPIC_API_KEY
  uv run python -m datos.generar    # 30 invoices, POs and the right answers
  uv run pytest -q                  # the rules alone reproduce the right answers
  uv run python -m evals.ejecutar   # full run with Claude
  uv run uvicorn app:app --port 8770
files:
  - { path: agente/trabajador.py, line: 41, note: "All the checks that decide whether an invoice gets paid" }
  - { path: docs/especificacion.md, note: "The written spec the rules come from" }
  - { path: tests/test_reglas.py, note: "Proves the rules get every decision right when the reading is perfect" }
---

## The problem

Accounts payable spends most of its day on invoices that are fine, and the few that aren't still slip through. So the goal isn't "read invoices with AI". It's to approve the boring 70 % safely and explain the rest well enough that a person can decide in a minute.

## What I decided

**The model reads. Rules decide what gets paid.** Claude extracts the fields and writes the reviewer's note. Whether an invoice gets paid comes from checks an AP team can read line by line: the sums, duplicates, PO status, tax ID, agreed price and quantity received.

**If the model isn't sure what it read, the invoice stops.** Any doubt about the reading sends it to review. I added that rule as a precaution and it mattered on the very first run.

## What went wrong first

21 of 30. On 9 invoices the extractor said it wasn't sure: the customer block was cut off at the page margin. It was right. My PDF generator had a layout bug in one of the three formats. Since doubts go to review, nothing got approved blind. I fixed the PDF generator and left the agent alone.

## What's missing

The invoices and POs are generated. A real deployment needs a connector to the ERP and an audit trail for approvals.
