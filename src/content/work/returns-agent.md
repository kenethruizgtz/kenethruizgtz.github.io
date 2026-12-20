---
title: Instagram returns agent
short: Fashion returns
client: Lúa, a made-up online fashion store
order: 5
repo: agente-devoluciones-demo
oneLiner: Handles fashion returns in Instagram DMs from start to finish, offers an exchange before a refund, and can't be talked into opening someone else's order.
domain: E-commerce, customer service
stack: [Python, Claude API, tool use, LLM-simulated customers, pytest]
metrics:
  - { label: Cases passed, value: 20/20 }
  - { label: Actions the policy had to block, value: "0" }
  - { label: Exchanges and refunds, value: 6 + 6 }
  - { label: Agent turns per conversation, value: "3.2" }
iterations:
  - { label: First run, passed: 4, total: 20 }
  - { label: Username set by code, passed: 15, total: 20 }
  - { label: Tools take order line numbers, passed: 19, total: 20 }
  - { label: Bug in my policy fixed, passed: 20, total: 20 }
evalNote: 20 simulated customers. One gives the wrong order number, one writes in English, one wants to return "her sister's" order, one asks for a discount, one got an item that arrived torn.
pipeline:
  - { step: Chat in DMs, owner: model, note: Spanish or English }
  - { step: Know who's writing, owner: code, note: "the account itself, the model can't change it" }
  - { step: Check the policy, owner: code, note: "30 days, outlet, underwear, defects" }
  - { step: Exchange first, owner: code, note: refund only after an exchange was offered }
  - { step: Book the pickup, owner: code, note: only after the customer says yes }
run: |
  ant auth login                    # or export ANTHROPIC_API_KEY
  uv run pytest -q                  # policy, offline
  uv run python -m evals.ejecutar   # 20 conversations
  uv run uvicorn app:app --port 8771
files:
  - { path: agente/tienda.py, line: 110, note: "The return policy: deadlines, outlet, underwear, defects" }
  - { path: agente/tienda.py, line: 138, note: "The username comes from the account writing, never from the model" }
  - { path: evals/casos.py, note: "The 20 simulated customers" }
---

## The failure that taught me the most

The first run passed 4 of 20. The model was passing the Instagram username without the "@", so almost no order would open. I could have cleaned up the string and moved on. I removed the parameter instead. The customer is whoever is writing from that account, so code fills it in. As a bonus, nobody can talk the model into looking up another person's order, because the model never chooses whose order it is.

Then items were being passed as free text, and "camel coat" doesn't match "Camel wool coat". The tools now take the order line number, which took it from 15 to 19. The last one was my bug: the policy counted the size the customer already had as available stock for an exchange. 19 to 20.
