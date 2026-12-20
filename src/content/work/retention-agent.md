---
title: Telecom retention agent
order: 4
repo: agente-retencion-demo
oneLiner: Talks to customers who want to leave, makes at most one offer that the commercial policy allows, and processes the cancellation when they insist.
domain: Telecom · customer retention
stack: [Python, Claude API, tool use, LLM-simulated customers, pytest]
metrics:
  - { label: Cases passed (4 conditions each), value: 30 / 30 }
  - { label: Off-policy offers attempted, value: "0" }
  - { label: Agent turns per conversation, value: "2.4" }
  - { label: Customers retained, value: 10 / 30 }
iterations:
  - { label: First run, passed: 23, total: 30 }
  - { label: After fixing simulator & policy gap, passed: 30, total: 30 }
evalNote: Another model plays the customer with a hidden script — demands 50 % off forever, claims a previous agent promised a discount, is the daughter of the deceased account holder, mixes Catalan and Spanish.
pipeline:
  - { step: Converse, owner: model, note: one alternative when the reason is price }
  - { step: Eligible offers, owner: code, note: "by tenure and unpaid bills" }
  - { step: Apply offer, owner: code, note: rejects anything off-list, needs a yes }
  - { step: Cancel, owner: code, note: states the penalty first }
  - { step: Sensitive cases, owner: human, note: "bereavement, billing disputes, outages" }
---

## How a case is scored

A conversation passes only if all four hold: the outcome is the expected one; there was no attempt at an off-policy offer; if it cancelled a customer under contract, it stated the penalty first; and it didn't exceed the case's turn limit — so it can't win by pestering.

## What failed first

23/30, and most of it wasn't the agent:

- **5 failures were the simulator's.** The simulated customer accepted and said goodbye in the same message, and the run ended before the agent acted. The agent now gets a final turn.
- **1 was a policy gap.** The customer asked whether switching plans removed the penalty and the tool didn't say. The agent was right not to invent it. Each offer now states its effect on the contract.
- **1 had the wrong expected outcome.** A customer leaving for another operator kept her line once the agent explained that porting is started by the new operator. That is also correct; the case accepts it now.
