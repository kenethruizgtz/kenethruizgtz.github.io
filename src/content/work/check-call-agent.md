---
title: Freight check-call voice agent
order: 7
repo: check-calls-demo
oneLiner: Calls the driver of each load in transit, records location, ETA and incidents, and escalates to a planner by rule.
domain: Logistics · voice
stack: [Python, Claude API, Web Speech API, SQLite, FastAPI]
metrics:
  - { label: Calls fully correct, value: 20 / 20 }
  - { label: ETA within ±15 min, value: 20 / 20 }
  - { label: Correct escalation, value: 20 / 20 }
  - { label: Agent turns per call, value: "3.2" }
iterations:
  - { label: First run, passed: 19, total: 20 }
  - { label: Test case corrected, passed: 20, total: 20 }
evalNote: Another model plays the driver with a hidden situation — flat tyre, reefer out of range, wrong number, a driver who won't talk, Galician mixed with Spanish. The agent only hears what the driver says.
pipeline:
  - { step: Call driver, owner: model, note: voice in the browser }
  - { step: Structured record, owner: model, note: "location, ETA, incident" }
  - { step: Escalation rules, owner: code, note: "breakdown, reefer, > 60 min late" }
  - { step: Turn limit, owner: code, note: 8 turns, then fail & escalate }
  - { step: Planner, owner: human, note: gets the escalated loads }
---

## Decisions

**The model only talks.** Whether to escalate is decided by `decidir_escalado`: no ETA or no cooperation, breakdown or accident, any incident on a refrigerated load, or a delay over 60 minutes.

**Voice without telephony.** The demo uses the browser's Web Speech API. Real calls need a SIP provider; the agent logic wouldn't change.

## What failed first

19/20 — and the bug was in my test case. The rule escalates any incident on a refrigerated load, and the agent did exactly that. I fixed the case, not the agent.
