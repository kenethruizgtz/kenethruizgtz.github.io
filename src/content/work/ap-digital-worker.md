---
title: Accounts-payable digital worker
order: 2
repo: digital-worker-facturas
oneLiner: Reads supplier invoices, matches them against the purchase order and what the warehouse received, and approves, flags or rejects — with zero wrong approvals.
domain: Finance operations
stack: [Python, Claude API, PDF extraction, structured outputs, FastAPI]
metrics:
  - { label: Fields extracted correctly, value: 240 / 240 }
  - { label: Correct decisions, value: 30 / 30 }
  - { label: Wrongly approved, value: "0" }
  - { label: 30 invoices in parallel, value: 18 s }
iterations:
  - { label: First run, passed: 21, total: 30 }
  - { label: After fixing my PDF generator, passed: 30, total: 30 }
evalNote: 30 generated invoices in three layouts, 9 of them with planted problems — price above contract, more units than received, no PO, duplicate, closed PO, totals that don't add up, wrong tax ID.
pipeline:
  - { step: Extract invoice, owner: model, note: fields + reading doubts }
  - { step: Arithmetic & duplicates, owner: code, note: "net + VAT = total, same number twice" }
  - { step: 3-way match, owner: code, note: "PO, agreed price, goods received" }
  - { step: Decide, owner: code, note: "approve · review · duplicate" }
  - { step: Write reviewer note, owner: model, note: proposed action for each flag }
  - { step: Review exceptions, owner: human, note: only what the rules flagged }
---

## The problem

Accounts payable spends most of its time on invoices that are fine, and still lets through the few that aren't. The job of automation here is not to "read invoices with AI". It is to approve the boring 70 % safely and to explain the rest.

## Decisions

**The model reads; rules decide what gets paid.** Extraction and the reviewer's note come from Claude. Payment decisions come from checks the AP team can read line by line: arithmetic, duplicates, PO status, tax ID, agreed price and received quantity.

**A reading doubt is a reason to stop.** If the extractor isn't sure what it read, the invoice goes to review. That rule turned out to matter on the very first run.

## What failed first

21/30. On 9 invoices the extractor flagged a reading doubt: the customer block was clipped at the page margin. It was right — my PDF generator had a layout bug in one of the three formats. Because doubts route to review, nothing was approved blindly. I fixed the PDF, not the agent.

## Limits

Invoices and POs are generated. A real deployment needs an ERP connector and an approval audit trail.
