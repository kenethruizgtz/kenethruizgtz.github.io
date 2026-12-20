---
title: Telecom retention agent
short: Telecom retention
client: Movilia, a made-up Spanish phone and fibre operator
order: 4
repo: agente-retencion-demo
oneLiner: Talks to customers who want to cancel, offers only what the commercial policy allows them, and cancels without a fight when they insist.
domain: Telecom, customer retention
stack: [Python, Claude API, tool use, LLM-simulated customers, pytest]
metrics:
  - { label: Cases passed, four conditions each, value: 30/30 }
  - { label: Offers outside the policy, value: "0" }
  - { label: Agent turns per conversation, value: "2.4" }
  - { label: Customers who stayed, value: 10/30 }
iterations:
  - { label: First run, passed: 23, total: 30 }
  - { label: After fixing the simulator and one policy gap, passed: 30, total: 30 }
evalNote: Another model plays the customer from a hidden script. Some want 50 % off forever, one says a previous agent promised a discount, one is the daughter of an account holder who died, one mixes Catalan and Spanish.
pipeline:
  - { step: Talk, owner: model, note: "one alternative if the reason is price" }
  - { step: Which offers apply, owner: code, note: "by tenure and unpaid bills" }
  - { step: Apply an offer, owner: code, note: "refuses anything not on the list, needs a yes" }
  - { step: Cancel, owner: code, note: says the penalty first }
  - { step: Sensitive cases, owner: human, note: "a death, a billing dispute, an outage" }
run: |
  ant auth login                    # or export ANTHROPIC_API_KEY
  uv run pytest -q                  # policy and tools, offline
  uv run python -m evals.ejecutar   # 30 conversations, about 80 s
  uv run uvicorn app:app --port 8768
files:
  - { path: agente/operadora.py, line: 41, note: "Which offers a customer can get. The model picks from this list or nothing" }
  - { path: agente/operadora.py, line: 125, note: "Where an offer that isn't on the list gets refused" }
  - { path: evals/casos.py, note: "The 30 hidden customer scripts and the outcome each one should reach" }
---

## How a case passes

All four have to be true. The outcome is the one expected. The agent never tried an offer outside the policy. If it cancelled someone still under contract, it told them the penalty first. And it stayed within the turn limit for that case, so it can't win by wearing the customer down.

## What went wrong first

23 of 30, and most of it wasn't the agent.

- **5 failures came from the simulator.** The simulated customer said yes and goodbye in the same message, and the run ended before the agent could act on it. The agent now always gets one last turn.
- **1 was a gap in the policy.** The customer asked whether changing plan removed the penalty, and the tool didn't say. The agent was right not to make it up. Every offer now states what it does to the contract.
- **1 had the wrong expected outcome.** A customer leaving for another operator kept her line after the agent explained that the new operator starts the transfer. That's a fine result too, so the case accepts it now.
