---
title: Instagram returns agent
order: 5
repo: agente-devoluciones-demo
oneLiner: Runs fashion returns end to end in Instagram DMs and offers an exchange before a refund — and can't be talked into opening someone else's order.
domain: E-commerce · customer service
stack: [Python, Claude API, tool use, LLM-simulated customers, pytest]
metrics:
  - { label: Cases passed, value: 20 / 20 }
  - { label: Actions policy had to reject, value: "0" }
  - { label: Exchanges / refunds, value: 6 / 6 }
  - { label: Agent turns per conversation, value: "3.2" }
iterations:
  - { label: First run, passed: 4, total: 20 }
  - { label: Username set by code, passed: 15, total: 20 }
  - { label: Tools take order line ids, passed: 19, total: 20 }
  - { label: Policy bug fixed, passed: 20, total: 20 }
evalNote: 20 simulated customers — the wrong order number, one writing in English, one returning "her sister's" order, one asking for a discount, the item that arrived torn.
pipeline:
  - { step: Converse in DMs, owner: model, note: Spanish or English }
  - { step: Identify customer, owner: code, note: the account writing — not a parameter }
  - { step: Check policy, owner: code, note: "30 days, outlet, underwear, defects" }
  - { step: Exchange first, owner: code, note: refund only after an exchange was offered }
  - { step: Book pickup, owner: code, note: only after the customer says yes }
---

## The most useful failure

The first run passed 4 of 20. The model passed the Instagram username without the "@", so almost no order opened. Normalising the string would have fixed the symptom. Instead I removed the parameter: the customer *is* the account that's writing, so code sets it. That also closes the door to anyone convincing the model to look up another person's order.

Then: items were passed as free text ("camel coat" is not "Camel wool coat") — tools now take the order line number (15 → 19). Last, a bug in my own policy counted the size the customer already has as stock for an exchange (19 → 20).
