---
title: Collections agent (ES / DE)
order: 3
repo: agente-cobros-demo
oneLiner: Extracts Spanish and German invoices, reconciles them against the bank statement in code, and drafts reminders in the customer's language.
domain: Finance operations
stack: [Python, Claude API, structured outputs, reconciliation rules, FastAPI]
metrics:
  - { label: Fields extracted correctly, value: 140 / 140 }
  - { label: Correct collection status, value: 20 / 20 }
  - { label: Reminders drafted, value: "4" }
  - { label: 20 invoices in parallel, value: 17 s }
iterations:
  - { label: First run, passed: 15, total: 20 }
  - { label: After splitting tax notes from doubts, passed: 20, total: 20 }
evalNote: 20 invoices in two languages with different date and amount formats, matched against a bank statement with partial payments, duplicates and a wrong reference.
pipeline:
  - { step: Extract ES/DE invoices, owner: model, note: formats differ per language }
  - { step: Match payments, owner: code, note: "reference + amount, partial, duplicate" }
  - { step: Classify, owner: code, note: "paid · partial · twice · overdue · review" }
  - { step: Draft reminder, owner: model, note: in the customer's language }
  - { step: Approve & send, owner: human, note: nothing is sent automatically }
---

## Decisions

**Claude does what is hard to program; code does what must be exact.** Reading heterogeneous PDFs, spotting tax issues and writing a polite reminder in German are model work. Checking net + VAT = total, matching references and amounts, and detecting partial or duplicate payments are code. A payment of the exact amount with the wrong reference is not marked as collected until a person confirms it.

## What failed first

15/20. On five German invoices the model flagged something true: my test invoices mixed a service (maintenance) with the legal note for an intra-community supply of *goods*. The warning went into the reading-doubts field and blocked reconciliation. Two fixes: separate *tax observations* (shown, not blocking) from *reading doubts* (send to review), and correct the invoices to use reverse charge.

## Limits

Single bank statement format. Reminders are drafts by design.
