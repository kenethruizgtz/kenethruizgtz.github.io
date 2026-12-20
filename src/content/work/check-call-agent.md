---
title: Freight check-call voice agent
short: Freight check calls
client: A made-up freight broker with loads on the road
order: 7
repo: check-calls-demo
oneLiner: Calls the driver of each load on the road, writes down where they are, when they'll arrive and whether anything went wrong, and escalates to a planner by rule.
domain: Logistics, voice
stack: [Python, Claude API, Web Speech API, SQLite, FastAPI]
metrics:
  - { label: Calls fully right, value: 20/20 }
  - { label: Arrival time within 15 min, value: 20/20 }
  - { label: Right escalation, value: 20/20 }
  - { label: Agent turns per call, value: "3.2" }
iterations:
  - { label: First run, passed: 19, total: 20 }
  - { label: Test case corrected, passed: 20, total: 20 }
evalNote: Another model plays the driver, with a situation the agent can't see. A flat tyre, a refrigerated trailer out of range, a wrong number, a driver who won't talk, Galician mixed with Spanish. The agent only knows what the driver says.
pipeline:
  - { step: Call the driver, owner: model, note: voice in the browser }
  - { step: Fill in the record, owner: model, note: "location, arrival time, incident" }
  - { step: Escalation rules, owner: code, note: "breakdown, reefer, over 60 min late" }
  - { step: Turn limit, owner: code, note: "8 turns, then fail and escalate" }
  - { step: Planner, owner: human, note: gets the escalated loads }
run: |
  ant auth login                       # or export ANTHROPIC_API_KEY
  uv run pytest -q                     # 7 tests, offline
  uv run python -m evals.simulacion    # 20 calls with simulated drivers
  uv run uvicorn app:app --port 8766
files:
  - { path: agente/llamada.py, line: 65, note: "The escalation rules, in 12 lines" }
  - { path: agente/base.py, note: "Loads on the road and the call log, in SQLite" }
  - { path: evals/simulacion.py, note: "The 20 simulated drivers and what each call should produce" }
---

## What I decided

**The model only talks.** Whether a load gets escalated is decided by `decidir_escalado`. No arrival time or no cooperation, a breakdown or accident, any incident on a refrigerated load, or more than 60 minutes late. Twelve lines a planner can read.

**Voice without a phone line.** The demo uses the browser's Web Speech API. Real calls need a SIP provider, and the agent logic wouldn't change.

## What went wrong first

19 of 20, and the bug was in my test. The rule escalates any incident on a refrigerated load, and the agent did exactly that. I had the wrong expected result. I fixed the case and left the agent alone.
